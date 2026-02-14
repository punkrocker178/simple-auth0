# Auth0 Grant Types - Quick Reference

## 🔑 Understanding the Error

**Error:** "Authorization server not configured with default connection"

**Why it happens:** 
You're trying to use **Password Grant** with an **M2M application**, but:
- M2M apps don't support Password Grant
- Password Grant requires a database connection with users
- M2M apps are designed for Client Credentials flow only

---

## 📋 Grant Type Decision Matrix

### Use Client Credentials ✅ (What you should use now)

**When:**
- Testing Auth0 Management API
- Machine-to-machine communication
- Backend services calling APIs
- No user interaction needed

**Requirements:**
- ✅ M2M Application (you have this!)
- ✅ Client Secret
- ✅ No user credentials needed

**Postman Request:**
```json
POST https://YOUR-DOMAIN/oauth/token
{
  "client_id": "YOUR_M2M_CLIENT_ID",
  "client_secret": "YOUR_M2M_CLIENT_SECRET", 
  "audience": "https://YOUR-DOMAIN/api/v2/",
  "grant_type": "client_credentials"
}
```

**Response:**
```json
{
  "access_token": "eyJ...",
  "token_type": "Bearer",
  "expires_in": 86400
}
```

---

### Use Password Grant 🔐 (If you need user context)

**When:**
- Testing with specific user credentials
- Quick testing/prototyping
- Backend services that need user context
- **NOT recommended for production**

**Requirements:**
- ❌ NOT an M2M app
- ✅ Regular Web App or SPA
- ✅ Database connection enabled
- ✅ Password Grant enabled in app settings
- ✅ Test user created

**Setup Steps:**
1. Use your SPA application (from .env file)
2. Auth0 Dashboard → Authentication → Database
   - Ensure database connection exists and is enabled
3. Your SPA App → Connections tab
   - Enable the database connection
4. Your SPA App → Advanced Settings → Grant Types
   - Enable ✅ Password
5. Create a test user in User Management

**Postman Request:**
```json
POST https://YOUR-DOMAIN/oauth/token
{
  "client_id": "YOUR_SPA_CLIENT_ID",
  "username": "user@example.com",
  "password": "UserPassword123!",
  "audience": "https://YOUR-DOMAIN/api/v2/",
  "grant_type": "password",
  "scope": "openid profile email"
}
```

---

### Use Authorization Code (What your Vue app uses) 🌐

**When:**
- Production SPAs
- Web applications with user login
- Most secure for user authentication

**Requirements:**
- ✅ SPA or Regular Web App
- ✅ Browser-based flow
- ✅ Your Vue app already uses this!

**Flow:**
1. Redirect user to Auth0 login page
2. User authenticates
3. Auth0 redirects back with code
4. Exchange code for tokens

**Your Vue app handles this automatically with the SDK!**

---

## 🎯 Your Current Situation

### What You Have:
- ✅ M2M Application created
- ✅ SPA Application (Vue app)
- ❌ Trying to use Password Grant with M2M app (won't work)

### What You Should Do:

**Option A: Test Management API (Recommended) ⭐**
1. Use your **M2M application**
2. Use **Client Credentials** flow in Postman
3. Request: "Get Access Token (Client Credentials)"
4. This will work immediately!

**Option B: Test with User Credentials**
1. Use your **SPA application** (not M2M)
2. Enable database connection
3. Enable Password Grant
4. Create test user
5. Use Password Grant in Postman

---

## 🐛 Troubleshooting

### "Authorization server not configured with default connection"
- **Problem:** Using Password Grant without database connection
- **Solution:** Use Client Credentials OR setup database connection

### "unauthorized_client: Grant type 'password' not allowed"
- **Problem:** Password Grant not enabled
- **Solution:** Enable in App Settings → Advanced → Grant Types

### "access_denied"
- **Problem:** Wrong credentials or audience
- **Solution:** Double-check client_id, client_secret, and audience

### "invalid_grant" (Password Grant)
- **Problem:** Wrong username/password or user doesn't exist
- **Solution:** Verify user exists and credentials are correct

---

## ✅ Working Configuration for M2M

**Your M2M Application:**
```json
Type: Machine to Machine
Grant Types: ✅ Client Credentials
Authorized APIs: ✅ Auth0 Management API
Scopes: read:users, read:user_idp_tokens, etc.
```

**Postman Environment:**
```json
auth0_domain: "your-domain.auth0.com"
client_id: "your-m2m-client-id"  
client_secret: "your-m2m-client-secret"
audience: "https://your-domain.auth0.com/api/v2/"
```

**Test Request:**
Use "Get Access Token (Client Credentials)" - this will work!

---

## 📖 More Information

- [Auth0 Grant Types Documentation](https://auth0.com/docs/get-started/applications/application-grant-types)
- [Client Credentials Flow](https://auth0.com/docs/get-started/authentication-and-authorization-flow/client-credentials-flow)
- [Resource Owner Password Flow](https://auth0.com/docs/get-started/authentication-and-authorization-flow/resource-owner-password-flow)
