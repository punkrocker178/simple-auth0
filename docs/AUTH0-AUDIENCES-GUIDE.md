# Auth0 APIs and Audiences - Complete Guide

## 🎯 Understanding Auth0 audiences

An **audience** is the API identifier that the access token is intended for. Auth0 has several built-in APIs, and you can also create custom APIs.

---

## 🔑 Built-in Auth0 APIs

### 1. Auth0 Management API ⭐ (Most Common)

**Audience:** `https://YOUR-DOMAIN.auth0.com/api/v2/`

**Purpose:** Manage users, applications, connections, rules, and more

**Common Scopes:**
- `read:users` - Read user data
- `update:users` - Update user data
- `create:users` - Create new users
- `delete:users` - Delete users
- `read:user_idp_tokens` - Read social provider tokens
- `read:clients` - Read application data
- `read:connections` - Read connections

**Example Token Request:**
```json
POST https://YOUR-DOMAIN.auth0.com/oauth/token
{
  "client_id": "YOUR_M2M_CLIENT_ID",
  "client_secret": "YOUR_M2M_CLIENT_SECRET",
  "audience": "https://YOUR-DOMAIN.auth0.com/api/v2/",
  "grant_type": "client_credentials"
}
```

**How to Authorize:**
1. Go to Applications → Your M2M App
2. Click APIs tab
3. Find "Auth0 Management API"
4. Click Authorize
5. Select required scopes
6. Save

---

### 2. MFA API 🔐

**Audience:** `https://YOUR-DOMAIN.auth0.com/mfa/`

**Purpose:** Manage Multi-Factor Authentication for users

**Common Operations:**
- Enroll authenticators
- Challenge users for MFA
- Remove MFA enrollments
- List available authenticators

**Common Scopes:**
- `enroll` - Enroll new authenticators
- `read:authenticators` - List authenticators
- `remove:authenticators` - Remove authenticators

**Example Token Request:**
```json
POST https://YOUR-DOMAIN.auth0.com/oauth/token
{
  "client_id": "YOUR_M2M_CLIENT_ID",
  "client_secret": "YOUR_M2M_CLIENT_SECRET",
  "audience": "https://YOUR-DOMAIN.auth0.com/mfa/",
  "grant_type": "client_credentials"
}
```

**How to Authorize:**
1. Go to Security → Multi-factor Auth
2. Ensure MFA is enabled
3. Go to Applications → Your M2M App → APIs tab
4. If MFA API is listed, click Authorize
5. If not visible, you may need to enable it first or use user tokens

**⚠️ Important Notes:**
- MFA API typically requires user context (user access token)
- M2M apps may have limited access to MFA endpoints
- Most MFA operations require the user to be authenticated first

---

### 3. Custom APIs 🛠️

**Audience:** Your custom API identifier (e.g., `https://my-api.example.com`)

**Purpose:** Your own backend APIs that need Auth0 authentication

**How to Create:**
1. Go to Applications → APIs
2. Click "Create API"
3. Set Name, Identifier (audience), and Signing Algorithm
4. Define custom permissions/scopes

**Example Token Request:**
```json
POST https://YOUR-DOMAIN.auth0.com/oauth/token
{
  "client_id": "YOUR_M2M_CLIENT_ID",
  "client_secret": "YOUR_M2M_CLIENT_SECRET",
  "audience": "https://my-api.example.com",
  "grant_type": "client_credentials"
}
```

---

## 🐛 Troubleshooting Audience Errors

### Error: "Client is not authorized to access resource server"

**Problem:** Your M2M app doesn't have permission for that API

**Solutions:**

1. **Check Authorization:**
   ```bash
   Applications → Your M2M App → APIs tab
   → Should see the API listed
   → Click "Authorize" if not already authorized
   ```

2. **Verify Audience Format:**
   - ✅ Correct: `https://dev-abc123.us.auth0.com/api/v2/`
   - ✅ Correct: `https://dev-abc123.us.auth0.com/mfa/`
   - ❌ Wrong: `dev-abc123.us.auth0.com/api/v2/` (missing https://)
   - ❌ Wrong: `mydomain/mfa` (not a valid URL)

3. **For MFA API Specifically:**
   - MFA API is special and may not appear in the APIs list
   - Some MFA endpoints require user tokens, not M2M tokens
   - Check Auth0 docs for specific MFA endpoint requirements

4. **Create Client Grant via Management API:**
   ```bash
   POST https://YOUR-DOMAIN.auth0.com/api/v2/client-grants
   Authorization: Bearer MANAGEMENT_API_TOKEN
   {
     "client_id": "YOUR_M2M_CLIENT_ID",
     "audience": "https://YOUR-DOMAIN.auth0.com/mfa/",
     "scope": ["enroll", "read:authenticators"]
   }
   ```

---

## 📊 Audience Comparison Table

| API | Audience | Token Type | Common Use Case |
|-----|----------|------------|-----------------|
| **Management API** | `https://DOMAIN/api/v2/` | M2M | User/app management, backend operations |
| **MFA API** | `https://DOMAIN/mfa/` | User or M2M* | MFA enrollment, challenges |
| **UserInfo** | Not required | User | Get authenticated user info |
| **Custom API** | Your identifier | M2M or User | Your backend services |

*Note: MFA API has limited M2M support - most operations need user context

---

## 🎯 Your Current Situation

Based on your error, here's what's happening:

**Your Request:**
```json
{
  "client_id": "mwGcWMKq6kt3SRkjmIY1cGJknFvujLBk",
  "audience": "https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/",
  "grant_type": "client_credentials"
}
```

**Error:** "Client is not authorized to access resource server"

**What You Need to Do:**

### Option 1: Authorize via Dashboard (Easiest)
1. Go to Applications → Applications
2. Find client `mwGcWMKq6kt3SRkjmIY1cGJknFvujLBk`
3. Click APIs tab
4. Look for MFA API or any way to authorize it
5. If not available, proceed to Option 2

### Option 2: Create Client Grant via Management API

First, get a Management API token, then:

```bash
curl --request POST \
  --url https://dev-6zspd2rdjv7tn3qo.us.auth0.com/api/v2/client-grants \
  --header 'authorization: Bearer YOUR_MANAGEMENT_API_TOKEN' \
  --header 'content-type: application/json' \
  --data '{
    "client_id": "mwGcWMKq6kt3SRkjmIY1cGJknFvujLBk",
    "audience": "https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/",
    "scope": ["enroll", "read:authenticators", "remove:authenticators"]
  }'
```

### Option 3: Use User Token for MFA

MFA operations typically require a user access token, not an M2M token:

1. Authenticate a user first (get user access token)
2. Use that token to call MFA endpoints
3. This is the recommended approach for most MFA operations

---

## 🔐 MFA API Specifics

### Understanding MFA in Auth0

**MFA typically works with user tokens because:**
- MFA is tied to specific users
- Enrolling/removing authenticators requires user consent
- MFA challenges need user interaction

**Typical MFA Flow:**

1. **User authenticates** → Gets access token
2. **Enroll MFA** using user token:
   ```bash
   POST https://YOUR-DOMAIN.auth0.com/mfa/associate
   Authorization: Bearer USER_ACCESS_TOKEN
   ```
3. **Challenge MFA:**
   ```bash
   POST https://YOUR-DOMAIN.auth0.com/mfa/challenge
   Authorization: Bearer USER_ACCESS_TOKEN
   ```

**When M2M can access MFA:**
- Administrative MFA operations
- Reading MFA enrollment status
- Removing MFA for users (with proper permissions)

---

## ✅ Recommended Approach

**For your current setup:**

1. **For Management API (user management, etc.):**
   - ✅ Use M2M app with Client Credentials
   - ✅ Audience: `https://dev-6zspd2rdjv7tn3qo.us.auth0.com/api/v2/`
   - ✅ This should already work!

2. **For MFA operations:**
   - ⚠️ Consider if you really need M2M access
   - 👤 Most MFA operations need user tokens
   - 🔧 If you need M2M access, create client grant via Management API
   - 📖 Check [Auth0 MFA API docs](https://auth0.com/docs/secure/multi-factor-authentication/multi-factor-authentication-api) for specific requirements

3. **For user context operations:**
   - Use your Vue app to get user tokens
   - Or use Password Grant (if enabled) to test with user credentials

---

## 📚 Additional Resources

- [Auth0 Management API v2](https://auth0.com/docs/api/management/v2)
- [MFA API Documentation](https://auth0.com/docs/secure/multi-factor-authentication/multi-factor-authentication-api)
- [Client Credentials Flow](https://auth0.com/docs/get-started/authentication-and-authorization-flow/client-credentials-flow)
- [API Authorization](https://auth0.com/docs/get-started/apis/api-authorization)
