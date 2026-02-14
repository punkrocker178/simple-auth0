# Quick Test Scripts for Auth0 oauth/token

## Test 1: Client Credentials Flow (M2M)

### Setup
Replace these values with your M2M application credentials:
- YOUR_DOMAIN: Your Auth0 domain (e.g., dev-abc123.us.auth0.com)
- YOUR_CLIENT_ID: Your M2M application client ID
- YOUR_CLIENT_SECRET: Your M2M application client secret
- YOUR_AUDIENCE: Usually https://YOUR_DOMAIN/api/v2/

### cURL Command

```bash
curl --request POST \
  --url https://YOUR_DOMAIN/oauth/token \
  --header 'content-type: application/json' \
  --data '{
    "client_id": "YOUR_CLIENT_ID",
    "client_secret": "YOUR_CLIENT_SECRET",
    "audience": "YOUR_AUDIENCE",
    "grant_type": "client_credentials"
  }'
```

### Expected Success Response

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6...",
  "token_type": "Bearer",
  "expires_in": 86400
}
```

---

## Test 2: Password Grant Flow (If Enabled)

⚠️ **Requires Password Grant to be enabled in Auth0 Application settings**

### Setup
Replace these values:
- YOUR_DOMAIN: Your Auth0 domain
- YOUR_CLIENT_ID: Your application client ID
- YOUR_CLIENT_SECRET: Your application client secret (if applicable)
- USER_EMAIL: A test user's email
- USER_PASSWORD: The test user's password
- YOUR_AUDIENCE: Your API audience (optional)

### cURL Command

```bash
curl --request POST \
  --url https://YOUR_DOMAIN/oauth/token \
  --header 'content-type: application/json' \
  --data '{
    "grant_type": "password",
    "client_id": "YOUR_CLIENT_ID",
    "client_secret": "YOUR_CLIENT_SECRET",
    "username": "USER_EMAIL",
    "password": "USER_PASSWORD",
    "audience": "YOUR_AUDIENCE",
    "scope": "openid profile email"
  }'
```

### Expected Success Response

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6...",
  "id_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6...",
  "scope": "openid profile email",
  "expires_in": 86400,
  "token_type": "Bearer"
}
```

---

## Test 3: Get User Info (After Getting Token)

### Setup
Replace ACCESS_TOKEN with the token you received from Test 1 or Test 2

### cURL Command

```bash
curl --request GET \
  --url https://YOUR_DOMAIN/userinfo \
  --header 'authorization: Bearer ACCESS_TOKEN'
```

### Expected Success Response

```json
{
  "sub": "auth0|123456789",
  "name": "John Doe",
  "email": "john.doe@example.com",
  "email_verified": true,
  "picture": "https://s.gravatar.com/avatar/..."
}
```

---

## Common Errors and Solutions

### Error: "unauthorized_client"
**Problem:** Grant type not allowed for the client
**Solution:** 
- For Password Grant: Enable it in Application Settings → Advanced → Grant Types
- Use Client Credentials flow with M2M application instead (recommended)

### Error: "access_denied"
**Problem:** Client credentials are invalid or audience is wrong
**Solution:**
- Double-check client_id and client_secret
- Verify the audience matches your API identifier
- For Management API, ensure M2M app is authorized

### Error: "invalid_grant" (Password Grant)
**Problem:** Username/password is incorrect or connection not enabled
**Solution:**
- Verify user credentials are correct
- Check that the database connection is enabled
- Ensure user exists in Auth0

### Error: "Forbidden" (403)
**Problem:** Token doesn't have required permissions
**Solution:**
- For Management API: Check M2M application has correct scopes
- Re-authorize the M2M application with needed permissions

---

## Testing Checklist

### For Client Credentials Flow (M2M):
- [ ] Created M2M application in Auth0
- [ ] Authorized Auth0 Management API
- [ ] Selected required permissions/scopes
- [ ] Copied Domain, Client ID, and Client Secret
- [ ] Set audience to `https://YOUR_DOMAIN/api/v2/`
- [ ] Tested oauth/token endpoint
- [ ] Received access_token successfully

### For Password Grant Flow:
- [ ] Enabled Password grant in Application settings
- [ ] Have valid test user credentials
- [ ] Database connection is enabled
- [ ] Application type supports password grant
- [ ] Tested oauth/token endpoint
- [ ] Received access_token and id_token

---

## Next Steps After Getting Token

Once you have an access token, you can:

1. **Test User Info endpoint:**
   ```bash
   curl --url https://YOUR_DOMAIN/userinfo \
        --header 'authorization: Bearer YOUR_ACCESS_TOKEN'
   ```

2. **Test Management API (with M2M token):**
   ```bash
   curl --url https://YOUR_DOMAIN/api/v2/users \
        --header 'authorization: Bearer YOUR_ACCESS_TOKEN'
   ```

3. **Decode your JWT token:**
   - Go to https://jwt.io
   - Paste your access_token
   - View the claims and expiration

4. **Use in Postman:**
   - The collection auto-saves tokens
   - Other requests will use the saved token automatically
