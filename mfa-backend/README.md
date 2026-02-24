# MFA Backend API

Backend API for creating Auth0 MFA enrollment tickets.

## Why This Backend?

Single Page Applications (SPAs) cannot directly request Management API tokens with custom scopes like `create:guardian_enrollment_tickets` in Auth0. This is a security restriction by design.

This backend uses Machine-to-Machine (M2M) credentials to securely create enrollment tickets on behalf of users.

## Setup

### 1. Create M2M Application in Auth0

1. Go to Auth0 Dashboard → **Applications** → **Create Application**
2. Name: "MFA Enrollment Backend"
3. Type: **Machine to Machine Applications**
4. Select: **Auth0 Management API**
5. Authorize these scopes:
   - ✅ `create:guardian_enrollment_tickets`
   - ✅ `read:users`
6. Save the **Client ID** and **Client Secret**

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and add your M2M credentials:

```env
AUTH0_DOMAIN=dev-6zspd2rdjv7tn3qo.us.auth0.com
M2M_CLIENT_ID=your_m2m_client_id_from_auth0
M2M_CLIENT_SECRET=your_m2m_client_secret_from_auth0
MANAGEMENT_API_AUDIENCE=https://dev-6zspd2rdjv7tn3qo.us.auth0.com/api/v2/
ALLOWED_ORIGIN=http://localhost:5173
PORT=3000
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run the Server

```bash
node server.js
```

You should see:
```
🚀 MFA Backend API running on http://localhost:3000
📋 Endpoints:
   GET  /health
   POST /api/create-enrollment-ticket
```

## API Endpoints

### POST /api/create-enrollment-ticket

Creates an MFA enrollment ticket for a user.

**Request:**
```json
{
  "userId": "auth0|123456789",
  "email": "user@example.com",
  "factor": "totp"
}
```

**Response:**
```json
{
  "ticket_id": "abc123...",
  "ticket_url": "https://dev-6zspd2rdjv7tn3qo.us.auth0.com/lo/ticket/abc123..."
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/create-enrollment-ticket \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "auth0|123456789",
    "email": "user@example.com",
    "factor": "totp"
  }'
```

## Security Notes

- M2M credentials are kept server-side only
- CORS is configured to only allow requests from your frontend origin
- Token caching reduces Auth0 API calls
- For production: Add JWT verification to secure the endpoint

## Production Deployment

For production, consider:

1. **Secure the endpoint** with JWT verification (require valid user token)
2. **Use environment-specific variables** (different Auth0 tenants)
3. **Add rate limiting** to prevent abuse
4. **Enable HTTPS** (required for production)
5. **Add logging** and monitoring
6. **Deploy to a proper hosting service** (Vercel, Heroku, AWS, etc.)
