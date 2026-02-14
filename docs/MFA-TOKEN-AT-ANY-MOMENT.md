# How to Get MFA Token "At Any Moment"

This guide explains all the methods to obtain Auth0 MFA tokens for managing authenticators, based on the [official Auth0 documentation](https://auth0.com/docs/secure/multi-factor-authentication/manage-mfa-auth0-apis/manage-authenticator-factors-mfa-api).

## 🎯 What "At Any Moment" Means

When Auth0 says you can get an MFA token "at any moment," they mean you can obtain a token to manage MFA authenticators **without requiring a full authentication flow every time**. The key is using **refresh tokens**.

## 🔑 MFA Token Characteristics

- **Audience:** `https://YOUR-DOMAIN.auth0.com/mfa/`
- **Expiration:** 10 minutes (fixed, cannot be changed)
- **Required Scopes:**
  - `enroll` - Enroll new authenticators
  - `read:authenticators` - List enrolled authenticators  
  - `remove:authenticators` - Delete authenticators

---

## Method 1: Refresh Tokens ⭐ (Best for "At Any Moment")

This is the **primary method** for getting MFA tokens "at any moment" without user re-authentication.

### Step 1: Get Initial MFA Token with Refresh Token

**Request:**
```bash
POST https://dev-6zspd2rdjv7tn3qo.us.auth0.com/oauth/token
Content-Type: application/json

{
  "grant_type": "password",
  "username": "user@example.com",
  "password": "UserPassword123!",
  "client_id": "YOUR_SPA_CLIENT_ID",
  "audience": "https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/",
  "scope": "openid profile email offline_access enroll read:authenticators remove:authenticators"
}
```

**Key:** Include `offline_access` scope to get a refresh token!

**Response:**
```json
{
  "access_token": "eyJhbGc...",     // MFA token (valid 10 min)
  "refresh_token": "v1.MRr...",     // Save this for later!
  "id_token": "eyJhbGc...",
  "scope": "openid profile email offline_access enroll read:authenticators remove:authenticators",
  "expires_in": 600,
  "token_type": "Bearer"
}
```

### Step 2: Refresh MFA Token Anytime

**Now you can get a fresh MFA token anytime without user credentials:**

```bash
POST https://dev-6zspd2rdjv7tn3qo.us.auth0.com/oauth/token
Content-Type: application/json

{
  "grant_type": "refresh_token",
  "client_id": "YOUR_SPA_CLIENT_ID",
  "refresh_token": "v1.MRr...",
  "scope": "enroll read:authenticators remove:authenticators"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGc...",  // Fresh MFA token!
  "token_type": "Bearer",
  "expires_in": 600
}
```

**✅ This is "at any moment"!** No user interaction needed, just use the refresh token.

### Workflow Example:

```
User Login → Get MFA Token + Refresh Token → Save Refresh Token
                                               ↓
User wants to manage MFA (10 minutes later) → Use Refresh Token → Get Fresh MFA Token
                                               ↓
MFA Token expires (10 minutes later) → Use Refresh Token → Get Fresh MFA Token
                                        ↓
                                   (Repeat as needed)
```

---

## Method 2: Universal Login (For SPAs)

Best for your Vue.js application with the Auth0 SDK.

### Implementation in Vue App:

**Step 1: Login with MFA Audience**

```javascript
// In your Vue component
import { useAuth0 } from '@auth0/auth0-vue'

const { loginWithRedirect } = useAuth0()

// Redirect to login with MFA audience
await loginWithRedirect({
  authorizationParams: {
    audience: 'https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/',
    scope: 'openid profile email enroll read:authenticators remove:authenticators'
  }
})
```

**Step 2: Get MFA Token After Login**

```javascript
// After user is redirected back and authenticated
const { getAccessTokenSilently } = useAuth0()

const mfaToken = await getAccessTokenSilently({
  authorizationParams: {
    audience: 'https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/'
  }
})

console.log('MFA Token:', mfaToken)
```

**Step 3: Get MFA Token "At Any Moment"**

```javascript
// Later, when you need to manage MFA (user still logged in)
const { getAccessTokenSilently } = useAuth0()

try {
  const mfaToken = await getAccessTokenSilently({
    authorizationParams: {
      audience: 'https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/',
      scope: 'enroll read:authenticators remove:authenticators'
    },
    cacheMode: 'off'  // Force fresh token
  })
  
  // Use mfaToken to call MFA endpoints
  await manageMFA(mfaToken)
} catch (error) {
  console.error('Failed to get MFA token:', error)
  // User needs to re-authenticate
}
```

**Behind the scenes:** `getAccessTokenSilently()` uses a refresh token automatically!

---

## Method 3: Authorization Code Flow (Manual/Testing)

For testing in browser or Postman.

### Step 1: Authorize URL

Open this in your browser (replace values):
```
https://dev-6zspd2rdjv7tn3qo.us.auth0.com/authorize?
  response_type=code&
  client_id=YOUR_CLIENT_ID&
  redirect_uri=http://localhost:5173&
  audience=https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/&
  scope=openid%20profile%20email%20offline_access%20enroll%20read:authenticators%20remove:authenticators
```

### Step 2: Get Authorization Code

After login, you'll be redirected to:
```
http://localhost:5173?code=AUTHORIZATION_CODE
```

Copy the `code` parameter.

### Step 3: Exchange Code for MFA Token

```bash
POST https://dev-6zspd2rdjv7tn3qo.us.auth0.com/oauth/token
Content-Type: application/json

{
  "grant_type": "authorization_code",
  "client_id": "YOUR_CLIENT_ID",
  "code": "AUTHORIZATION_CODE",
  "redirect_uri": "http://localhost:5173"
}
```

**Response includes MFA token and refresh token!**

### Step 4: Use Refresh Token (same as Method 1)

---

## Method 4: Get mfa_token from Error (Read-Only)

This method only allows **listing** authenticators, not enrolling or deleting.

### Step 1: Authenticate Without MFA Audience

```bash
POST https://dev-6zspd2rdjv7tn3qo.us.auth0.com/oauth/token
Content-Type: application/json

{
  "grant_type": "password",
  "username": "user@example.com",
  "password": "UserPassword123!",
  "client_id": "YOUR_CLIENT_ID",
  "scope": "openid profile email"
}
```

### Step 2: Get mfa_token from Error

If MFA is enabled, you'll get:
```json
{
  "error": "mfa_required",
  "error_description": "Multifactor authentication required",
  "mfa_token": "Fe26.2*1*..."
}
```

### Step 3: List Authenticators with mfa_token

```bash
GET https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/authenticators
Authorization: Bearer Fe26.2*1*...
```

**Limitation:** `mfa_token` can **only list** authenticators, not manage them.

---

## 📊 Comparison Matrix

| Method | User Interaction | Best For | Can Enroll/Delete? | "At Any Moment"? |
|--------|-----------------|----------|-------------------|------------------|
| **Refresh Token** | Once, then none | Production apps | ✅ Yes | ✅ Yes |
| **Universal Login** | Each time* | SPAs with Auth0 SDK | ✅ Yes | ✅ Yes* |
| **Auth Code Flow** | Each time | Testing, web apps | ✅ Yes | ❌ No |
| **mfa_token** | Each time | Read-only operations | ❌ No | ❌ No |

*With Auth0 SDK, silent authentication works if session exists

---

## 🎯 Recommended Approach for Your Vue App

### For Production:

**Use the Auth0 Vue SDK with silent authentication:**

```javascript
// Create a composable for MFA management
// composables/useMFA.ts
import { useAuth0 } from '@auth0/auth0-vue'

export function useMFA() {
  const { getAccessTokenSilently } = useAuth0()
  const mfaAudience = 'https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/'
  
  async function getMFAToken() {
    return await getAccessTokenSilently({
      authorizationParams: {
        audience: mfaAudience,
        scope: 'enroll read:authenticators remove:authenticators'
      }
    })
  }
  
  async function listAuthenticators() {
    const token = await getMFAToken()
    const response = await fetch(
      `https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/authenticators`,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    )
    return await response.json()
  }
  
  async function enrollOTP() {
    const token = await getMFAToken()
    const response = await fetch(
      `https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/associate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ authenticator_types: ['otp'] })
      }
    )
    return await response.json()
  }
  
  return {
    getMFAToken,
    listAuthenticators,
    enrollOTP
  }
}
```

**Usage in components:**
```vue
<script setup>
import { useMFA } from '@/composables/useMFA'

const { listAuthenticators, enrollOTP } = useMFA()

async function handleListMFA() {
  try {
    const authenticators = await listAuthenticators()
    console.log('User authenticators:', authenticators)
  } catch (error) {
    console.error('Failed to list MFA:', error)
  }
}

async function handleEnrollMFA() {
  try {
    const result = await enrollOTP()
    console.log('OTP enrolled:', result)
  } catch (error) {
    console.error('Failed to enroll MFA:', error)
  }
}
</script>
```

---

## 🧪 For Testing in Postman:

### Quick Test Flow:

1. **Use "Get MFA Token (Password Grant)" request**
   - Gets MFA token + refresh token
   - Tokens saved automatically

2. **Test MFA endpoints with the token**
   - "List User's MFA Authenticators"
   - "Enroll OTP Authenticator"
   - etc.

3. **When token expires (10 min), use "Refresh MFA Token"**
   - Gets fresh MFA token instantly
   - No user credentials needed!

---

## 💡 Key Takeaways

1. **"At any moment"** primarily means using **refresh tokens**
2. **MFA tokens expire in 10 minutes** - plan accordingly
3. **Always request `offline_access` scope** to get refresh tokens
4. **For SPAs**, Auth0 SDK handles refresh automatically
5. **For testing**, use Password Grant + Refresh Token flow
6. **`mfa_token` from errors** is read-only and limited

---

## 🔗 References

- [Auth0 MFA API Documentation](https://auth0.com/docs/secure/multi-factor-authentication/manage-mfa-auth0-apis/manage-authenticator-factors-mfa-api)
- [Refresh Tokens](https://auth0.com/docs/secure/tokens/refresh-tokens)
- [Resource Owner Password Grant with MFA](https://auth0.com/docs/secure/multi-factor-authentication/authenticate-using-ropg-flow-with-mfa)
