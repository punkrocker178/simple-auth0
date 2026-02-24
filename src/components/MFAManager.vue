<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuth0 } from '@auth0/auth0-vue'

const { isAuthenticated, getAccessTokenSilently, loginWithRedirect, user } = useAuth0()

const mfaToken = ref<string>('')
const authenticators = ref<any[]>([])
const loading = ref(false)
const error = ref<string>('')
const enrollmentResult = ref<any>(null)
const enrollmentTicket = ref<any>(null)

const MFA_AUDIENCE = import.meta.env.VITE_AUTH0_DOMAIN 
  ? `https://${import.meta.env.VITE_AUTH0_DOMAIN}/mfa/`
  : ''

const MANAGEMENT_API_AUDIENCE = import.meta.env.VITE_AUTH0_DOMAIN
  ? `https://${import.meta.env.VITE_AUTH0_DOMAIN}/api/v2/`
  : ''

// Get MFA token by redirecting to /authorize
async function getMFAToken() {
  try {
    loading.value = true
    error.value = ''
    
    // First, try to get token from cache (if redirect already happened)
    try {
      const token = await getAccessTokenSilently({
        authorizationParams: {
          audience: MFA_AUDIENCE,
          scope: 'enroll read:authenticators remove:authenticators'
        }
      })
      
      // Got token from cache! Display it
      mfaToken.value = token
      console.log('MFA Token obtained from cache:', token.substring(0, 20) + '...')
      return token
    } catch (cacheError: any) {
      // Token not in cache, need to redirect to get it
      if (cacheError.error === 'consent_required' || cacheError.error === 'login_required') {
        console.log('Token not in cache, redirecting to Auth0...')
        
        // This will cause a full page redirect
        await loginWithRedirect({
          authorizationParams: {
            audience: MFA_AUDIENCE,
            scope: 'enroll read:authenticators remove:authenticators',
            redirect_uri: window.location.origin
          },
          appState: {
            returnTo: window.location.pathname  // Return to current page
          }
        })
        
        // Code after this won't execute - page redirects away
        return
      }
      throw cacheError
    }
  } catch (err: any) {
    error.value = `Failed to get MFA token: ${err.message}`
    console.error('Error getting MFA token:', err)
    throw err
  } finally {
    loading.value = false
  }
}

// List user's MFA authenticators
async function listAuthenticators() {
  try {
    loading.value = true
    error.value = ''
    
    // Get MFA token silently (already obtained via redirect)
    const token = await getAccessTokenSilently({
      authorizationParams: {
        audience: MFA_AUDIENCE,
        scope: 'enroll read:authenticators remove:authenticators'
      }
    })
    
    const response = await fetch(
      `https://${import.meta.env.VITE_AUTH0_DOMAIN}/mfa/authenticators`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    )
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`)
    }
    
    const data = await response.json()
    authenticators.value = data
    console.log('Authenticators:', data)
  } catch (err: any) {
    error.value = `Failed to list authenticators: ${err.message}`
    console.error('Error listing authenticators:', err)
  } finally {
    loading.value = false
  }
}

// Enroll OTP authenticator
async function enrollOTP() {
  try {
    loading.value = true
    error.value = ''
    enrollmentResult.value = null
    
    // Get MFA token silently (already obtained via redirect)
    const token = await getAccessTokenSilently({
      authorizationParams: {
        audience: MFA_AUDIENCE,
        scope: 'enroll read:authenticators remove:authenticators'
      }
    })
    
    const response = await fetch(
      `https://${import.meta.env.VITE_AUTH0_DOMAIN}/mfa/associate`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          authenticator_types: ['otp']
        })
      }
    )
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`)
    }
    
    const data = await response.json()
    enrollmentResult.value = data
    console.log('OTP Enrollment result:', data)
    
    // Refresh the list
    await listAuthenticators()
  } catch (err: any) {
    error.value = `Failed to enroll OTP: ${err.message}`
    console.error('Error enrolling OTP:', err)
  } finally {
    loading.value = false
  }
}

// Create Custom Enrollment Ticket (via backend API)
async function createEnrollmentTicket(factor: string = 'otp') {
  try {
    loading.value = true
    error.value = ''
    enrollmentTicket.value = null
    
    if (!user.value?.sub || !user.value?.email) {
      throw new Error('User information not available')
    }
    
    console.log('🎫 Creating enrollment ticket via backend API...')
    console.log('User ID:', user.value.sub)
    console.log('Email:', user.value.email)
    
    // Call YOUR backend API (not Auth0 directly)
    const response = await fetch('http://localhost:3000/api/create-enrollment-ticket', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId: user.value.sub,
        email: user.value.email,
        factor: factor
      })
    })
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: response.statusText }))
      throw new Error(errorData.error || `Backend API error: ${response.status}`)
    }
    
    const data = await response.json()
    enrollmentTicket.value = data
    console.log('✅ Enrollment ticket created successfully:', data)
    
    // Automatically redirect to the enrollment page after 2 seconds
    if (data.ticket_url) {
      console.log('🔄 Will redirect to enrollment page in 2 seconds:', data.ticket_url)
      setTimeout(() => {
        window.location.href = data.ticket_url
      }, 2000)
    }
  } catch (err: any) {
    error.value = `Failed to create enrollment ticket: ${err.message}`
    console.error('❌ Error:', err)
  } finally {
    loading.value = false
  }
}

// Delete an authenticator
async function deleteAuthenticator(authenticatorId: string) {
  if (!confirm('Are you sure you want to remove this authenticator?')) {
    return
  }
  
  try {
    loading.value = true
    error.value = ''
    
    // Get MFA token silently (already obtained via redirect)
    const token = await getAccessTokenSilently({
      authorizationParams: {
        audience: MFA_AUDIENCE,
        scope: 'enroll read:authenticators remove:authenticators'
      }
    })
    
    const response = await fetch(
      `https://${import.meta.env.VITE_AUTH0_DOMAIN}/mfa/authenticators/${authenticatorId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    )
    
    if (!response.ok && response.status !== 204) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`)
    }
    
    console.log('Authenticator deleted:', authenticatorId)
    
    // Refresh the list
    await listAuthenticators()
  } catch (err: any) {
    error.value = `Failed to delete authenticator: ${err.message}`
    console.error('Error deleting authenticator:', err)
  } finally {
    loading.value = false
  }
}

function formatAuthType(type: string): string {
  const types: Record<string, string> = {
    'otp': 'One-Time Password (OTP)',
    'oob': 'Out-of-Band',
    'sms': 'SMS',
    'recovery-code': 'Recovery Codes',
    'push': 'Push Notification'
  }
  return types[type] || type
}

// Helper functions for clipboard and navigation
function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text)
}

function redirectTo(url: string) {
  window.location.href = url
}

// Auto-load authenticators on mount
onMounted(async () => {
  if (isAuthenticated.value) {
    // Try to get MFA token from cache on load
    try {
      // await getMFAToken()
    } catch (err) {
      console.log('MFA token not yet available, will need to get it')
    }
  }
})
</script>

<template>
  <div class="mfa-manager">
    <div class="mfa-header">
      <h2>Multi-Factor Authentication</h2>
      <p class="subtitle">Manage your security authenticators</p>
    </div>
    
    <div v-if="!isAuthenticated" class="auth-required">
      <p>Please log in to manage your MFA settings.</p>
    </div>
    
    <div v-else class="mfa-content">
      <!-- Error Display -->
      <div v-if="error" class="error-banner">
        <span class="error-icon">⚠️</span>
        <span>{{ error }}</span>
        <button @click="error = ''" class="close-btn">×</button>
      </div>
      
      <!-- Loading Indicator -->
      <div v-if="loading" class="loading-overlay">
        <div class="spinner"></div>
        <p>Loading...</p>
      </div>
      
      <!-- Actions -->
      <div class="actions-section">
        <h3>Actions</h3>
        <div class="action-buttons">
          <button 
            @click="getMFAToken" 
            class="btn btn-primary"
            :disabled="loading"
          >
            🔑 Get MFA Token
          </button>
          
          <button 
            @click="listAuthenticators" 
            class="btn btn-primary"
            :disabled="loading"
          >
            🔄 Refresh Authenticators
          </button>
          
          <button 
            @click="enrollOTP" 
            class="btn btn-success"
            :disabled="loading"
          >
            ➕ Enroll OTP Authenticator
          </button>
          
          <button 
            @click="createEnrollmentTicket('otp')" 
            class="btn btn-info"
            :disabled="loading"
          >
            🎫 Enroll via Ticket
          </button>
        </div>
      </div>
      
      <!-- MFA Token Display -->
      <div v-if="mfaToken" class="token-display">
        <h3>MFA Token</h3>
        <div class="token-box">
          <code>{{ mfaToken.substring(0, 50) }}...</code>
          <button 
            @click="copyToClipboard(mfaToken)"
            class="copy-btn"
            title="Copy to clipboard"
          >
            📋
          </button>
        </div>
        <p class="token-info">Token expires in 10 minutes</p>
      </div>
      
      <!-- Enrollment Result -->
      <div v-if="enrollmentResult" class="enrollment-result">
        <h3>✅ OTP Enrollment Successful!</h3>
        <div class="enrollment-details">
          <div class="qr-section">
            <h4>Scan this QR code with your authenticator app:</h4>
            <img 
              :src="enrollmentResult.barcode_uri" 
              alt="QR Code"
              class="qr-code"
            />
          </div>
          
          <div class="secret-section">
            <h4>Or enter this secret manually:</h4>
            <div class="secret-box">
              <code>{{ enrollmentResult.secret }}</code>
              <button 
                @click="copyToClipboard(enrollmentResult.secret)"
                class="copy-btn"
              >
                📋 Copy
              </button>
            </div>
          </div>
          
          <div v-if="enrollmentResult.recovery_codes" class="recovery-codes">
            <h4>⚠️ Save these recovery codes:</h4>
            <div class="codes-list">
              <code v-for="code in enrollmentResult.recovery_codes" :key="code">
                {{ code }}
              </code>
            </div>
            <p class="warning">Store these codes in a safe place. You'll need them if you lose access to your authenticator.</p>
          </div>
        </div>
        
        <button 
          @click="enrollmentResult = null" 
          class="btn btn-secondary"
        >
          Close
        </button>
      </div>
      
      <!-- Enrollment Ticket Display -->
      <div v-if="enrollmentTicket" class="enrollment-ticket">
        <h3>🎫 Enrollment Ticket Created!</h3>
        <div class="ticket-details">
          <p class="success-message">
            ✅ Your MFA enrollment ticket has been generated successfully.
          </p>
          
          <div class="ticket-info">
            <h4>Ticket URL:</h4>
            <div class="ticket-url-box">
              <a 
                :href="enrollmentTicket.ticket_url" 
                target="_blank" 
                rel="noopener noreferrer"
                class="ticket-link"
              >
                {{ enrollmentTicket.ticket_url }}
              </a>
              <button 
                @click="copyToClipboard(enrollmentTicket.ticket_url)"
                class="copy-btn"
              >
                📋
              </button>
            </div>
          </div>
          
          <div class="ticket-actions">
            <p class="redirect-message">
              🔄 You will be redirected to the enrollment page in 2 seconds...
            </p>
            <button 
              @click="redirectTo(enrollmentTicket.ticket_url)" 
              class="btn btn-primary"
            >
              🚀 Go to Enrollment Page Now
            </button>
          </div>
          
          <div class="ticket-metadata">
            <p><strong>Ticket ID:</strong> {{ enrollmentTicket.ticket_id }}</p>
            <p><strong>Factor:</strong> {{ enrollmentTicket.factor || 'totp' }}</p>
          </div>
        </div>
        
        <button 
          @click="enrollmentTicket = null" 
          class="btn btn-secondary"
        >
          Close
        </button>
      </div>
      
      <!-- Authenticators List -->
      <div class="authenticators-section">
        <h3>Your Authenticators ({{ authenticators.length }})</h3>
        
        <div v-if="authenticators.length === 0" class="empty-state">
          <p>No authenticators enrolled yet.</p>
          <p class="hint">Click "Enroll OTP Authenticator" to add one.</p>
        </div>
        
        <div v-else class="authenticators-list">
          <div 
            v-for="auth in authenticators" 
            :key="auth.id"
            class="authenticator-card"
            :class="{ inactive: !auth.active }"
          >
            <div class="auth-icon">
              <span v-if="auth.authenticator_type === 'otp'">🔐</span>
              <span v-else-if="auth.authenticator_type === 'oob' && auth.oob_channel === 'sms'">📱</span>
              <span v-else-if="auth.authenticator_type === 'recovery-code'">🔑</span>
              <span v-else>🛡️</span>
            </div>
            
            <div class="auth-details">
              <h4>{{ formatAuthType(auth.authenticator_type) }}</h4>
              <p class="auth-id">ID: {{ auth.id }}</p>
              <p v-if="auth.name" class="auth-name">{{ auth.name }}</p>
              <p v-if="auth.oob_channel" class="auth-channel">
                Channel: {{ auth.oob_channel }}
              </p>
              <span 
                class="status-badge" 
                :class="auth.active ? 'active' : 'inactive'"
              >
                {{ auth.active ? 'Active' : 'Inactive' }}
              </span>
            </div>
            
            <button 
              v-if="auth.authenticator_type !== 'recovery-code'"
              @click="deleteAuthenticator(auth.id)"
              class="btn btn-danger btn-sm"
              :disabled="loading"
            >
              🗑️ Remove
            </button>
          </div>
        </div>
      </div>
      
      <!-- User Info -->
      <div class="user-info">
        <h4>Logged in as:</h4>
        <p>{{ user?.email || user?.name }}</p>
        <p class="user-id">User ID: {{ user?.sub }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mfa-manager {
  max-width: 900px;
  margin: 2rem auto;
  padding: 2rem;
}

.mfa-header {
  text-align: center;
  margin-bottom: 2rem;
}

.mfa-header h2 {
  font-size: 2.5rem;
  color: #f7fafc;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: #a0aec0;
  font-size: 1.1rem;
}

.auth-required {
  background-color: #2d313c;
  padding: 3rem;
  border-radius: 15px;
  text-align: center;
  color: #cbd5e0;
}

.mfa-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.error-banner {
  background-color: #fc8181;
  color: #1a1e27;
  padding: 1rem 1.5rem;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 1rem;
  animation: slideIn 0.3s ease-out;
}

.error-icon {
  font-size: 1.5rem;
}

.close-btn {
  margin-left: auto;
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #1a1e27;
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(26, 30, 39, 0.9);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #2d313c;
  border-top-color: #63b3ed;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.actions-section,
.token-display,
.enrollment-result,
.authenticators-section,
.user-info {
  background-color: #262a33;
  padding: 2rem;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.actions-section h3,
.token-display h3,
.enrollment-result h3,
.authenticators-section h3 {
  font-size: 1.5rem;
  color: #f7fafc;
  margin-bottom: 1.5rem;
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background-color: #63b3ed;
  color: #1a1e27;
}

.btn-primary:hover:not(:disabled) {
  background-color: #4299e1;
  transform: translateY(-2px);
}

.btn-success {
  background-color: #68d391;
  color: #1a1e27;
}

.btn-success:hover:not(:disabled) {
  background-color: #48bb78;
  transform: translateY(-2px);
}

.btn-secondary {
  background-color: #718096;
  color: #f7fafc;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #4a5568;
  transform: translateY(-2px);
}

.btn-danger {
  background-color: #fc8181;
  color: #1a1e27;
}

.btn-danger:hover:not(:disabled) {
  background-color: #e53e3e;
  transform: translateY(-2px);
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}

.token-box,
.secret-box {
  background-color: #1a1e27;
  padding: 1rem;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: 1rem;
}

.token-box code,
.secret-box code {
  flex: 1;
  color: #63b3ed;
  font-family: 'Courier New', monospace;
  word-break: break-all;
}

.copy-btn {
  background-color: #2d313c;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.copy-btn:hover {
  background-color: #3d4250;
  transform: scale(1.05);
}

.token-info {
  margin-top: 0.5rem;
  color: #a0aec0;
  font-size: 0.9rem;
}

.enrollment-result {
  border: 2px solid #68d391;
}

.enrollment-details {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  margin: 2rem 0;
}

.qr-code {
  max-width: 300px;
  border: 2px solid #2d313c;
  border-radius: 8px;
  padding: 1rem;
  background-color: white;
  margin-top: 1rem;
}

.recovery-codes {
  background-color: #2d313c;
  padding: 1.5rem;
  border-radius: 10px;
}

.codes-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.5rem;
  margin: 1rem 0;
}

.codes-list code {
  background-color: #1a1e27;
  padding: 0.5rem;
  border-radius: 4px;
  color: #68d391;
  font-family: 'Courier New', monospace;
}

.warning {
  color: #fc8181;
  font-weight: 600;
  margin-top: 1rem;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: #a0aec0;
}

.hint {
  color: #718096;
  font-size: 0.9rem;
  margin-top: 0.5rem;
}

.authenticators-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.authenticator-card {
  background-color: #2d313c;
  padding: 1.5rem;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  transition: transform 0.2s;
}

.authenticator-card:hover {
  transform: translateY(-2px);
}

.authenticator-card.inactive {
  opacity: 0.6;
}

.auth-icon {
  font-size: 2.5rem;
}

.auth-details {
  flex: 1;
}

.auth-details h4 {
  color: #f7fafc;
  margin-bottom: 0.5rem;
}

.auth-id,
.auth-name,
.auth-channel {
  color: #a0aec0;
  font-size: 0.9rem;
  margin: 0.25rem 0;
}

.status-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  margin-top: 0.5rem;
}

.status-badge.active {
  background-color: #68d391;
  color: #1a1e27;
}

.status-badge.inactive {
  background-color: #718096;
  color: #f7fafc;
}

.user-info {
  background-color: #2d313c;
  padding: 1rem;
}

.user-info h4 {
  color: #a0aec0;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.user-info p {
  color: #f7fafc;
  margin: 0.25rem 0;
}

.user-id {
  color: #718096;
  font-size: 0.8rem;
}

/* Enrollment Ticket Styles */
.enrollment-ticket {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  padding: 2rem;
  margin-top: 2rem;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
  animation: slideIn 0.3s ease-out;
}

.enrollment-ticket h3 {
  color: #ffffff;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
}

.ticket-details {
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1rem;
}

.success-message {
  color: #ffffff;
  font-size: 1.1rem;
  margin-bottom: 1.5rem;
  text-align: center;
}

.ticket-info h4 {
  color: #e2e8f0;
  margin-bottom: 0.75rem;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.ticket-url-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: rgba(0, 0, 0, 0.2);
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  word-break: break-all;
}

.ticket-link {
  flex: 1;
  color: #ffd700;
  text-decoration: none;
  font-family: 'Monaco', 'Courier New', monospace;
  font-size: 0.9rem;
}

.ticket-link:hover {
  color: #ffed4e;
  text-decoration: underline;
}

.ticket-actions {
  text-align: center;
  padding: 1.5rem 0;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  margin: 1.5rem 0;
}

.redirect-message {
  color: #e2e8f0;
  margin-bottom: 1rem;
  font-size: 1rem;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.ticket-metadata {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.ticket-metadata p {
  color: #e2e8f0;
  margin: 0.5rem 0;
  font-size: 0.9rem;
}

.ticket-metadata strong {
  color: #ffffff;
}

.btn-info {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-info:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

@keyframes slideIn {
  from {
    transform: translateY(-20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .mfa-manager {
    padding: 1rem;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
  }
  
  .authenticator-card {
    flex-direction: column;
    text-align: center;
  }
}
</style>
