const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// Cache for M2M token
let cachedToken = null;
let tokenExpiry = 0;

// Get M2M token using Client Credentials
async function getM2MToken() {
  // Return cached token if still valid
  if (cachedToken && Date.now() < tokenExpiry) {
    console.log('✅ Using cached M2M token');
    return cachedToken;
  }

  console.log('🔄 Fetching new M2M token...');

  const response = await fetch(
    `https://${process.env.AUTH0_DOMAIN}/oauth/token`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: process.env.M2M_CLIENT_ID,
        client_secret: process.env.M2M_CLIENT_SECRET,
        audience: process.env.MANAGEMENT_API_AUDIENCE,
        grant_type: 'client_credentials'
      })
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to get M2M token: ${error}`);
  }

  const data = await response.json();
  cachedToken = data.access_token;
  tokenExpiry = Date.now() + (data.expires_in - 60) * 1000; // Refresh 1 min early
  
  console.log('✅ M2M token obtained, expires in', data.expires_in, 'seconds');
  return cachedToken;
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'MFA Backend API is running' });
});

// Endpoint to create enrollment ticket
app.post('/api/create-enrollment-ticket', async (req, res) => {
  try {
    const { userId, email, factor = 'totp' } = req.body;

    if (!userId || !email) {
      return res.status(400).json({ error: 'userId and email required' });
    }

    console.log(`🎫 Creating enrollment ticket for user: ${userId}`);

    // Get M2M token with Management API access
    const token = await getM2MToken();

    // Create enrollment ticket via Auth0 Management API
    const response = await fetch(
      `https://${process.env.AUTH0_DOMAIN}/api/v2/guardian/enrollments/ticket`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: userId,
          email: email,
          send_mail: false,
          factor: factor,
          allow_multiple_enrollments: true
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Auth0 API error:', errorText);
      return res.status(response.status).json({ error: errorText });
    }

    const ticket = await response.json();
    console.log('✅ Enrollment ticket created:', ticket.ticket_id);

    res.json(ticket);
  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 MFA Backend API running on http://localhost:${PORT}`);
  console.log(`📋 Endpoints:`);
  console.log(`   GET  /health`);
  console.log(`   POST /api/create-enrollment-ticket`);
});
