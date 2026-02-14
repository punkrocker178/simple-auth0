# Fix MFA API Access - Step by Step

## 🎯 Your Error
```json
{
  "error": "access_denied",
  "error_description": "Client \"mwGcWMKq6kt3SRkjmIY1cGJknFvujLBk\" is not authorized to access resource server \"https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/\". You need to create a \"client-grant\" associated to this API."
}
```

## ✅ Solution: Create a Client Grant

You have 3 options to fix this:

---

## Option 1: Use Management API to Create Client Grant (Recommended)

### Step 1: Get Management API Token First

Use your M2M app to get a Management API token:

**Postman Request:**
```json
POST https://dev-6zspd2rdjv7tn3qo.us.auth0.com/oauth/token
{
  "client_id": "mwGcWMKq6kt3SRkjmIY1cGJknFvujLBk",
  "client_secret": "YOUR_CLIENT_SECRET",
  "audience": "https://dev-6zspd2rdjv7tn3qo.us.auth0.com/api/v2/",
  "grant_type": "client_credentials"
}
```

Save the `access_token` from the response.

### Step 2: Create Client Grant for MFA API

**Postman Request:**
```json
POST https://dev-6zspd2rdjv7tn3qo.us.auth0.com/api/v2/client-grants
Authorization: Bearer YOUR_MANAGEMENT_API_TOKEN

{
  "client_id": "mwGcWMKq6kt3SRkjmIY1cGJknFvujLBk",
  "audience": "https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/",
  "scope": ["enroll", "read:authenticators", "remove:authenticators"]
}
```

### Step 3: Test MFA Token Request

Now try your MFA token request again:

```json
POST https://dev-6zspd2rdjv7tn3qo.us.auth0.com/oauth/token
{
  "client_id": "mwGcWMKq6kt3SRkjmIY1cGJknFvujLBk",
  "client_secret": "YOUR_CLIENT_SECRET",
  "audience": "https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/",
  "grant_type": "client_credentials"
}
```

It should work now! ✅

---

## Option 2: Use Auth0 Dashboard (If Available)

### Step 1: Check if MFA API is Listed

1. Go to https://manage.auth0.com/dashboard/
2. Navigate to **Applications** → **APIs**
3. Look for an API with identifier: `https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/`

### Step 2: Authorize Your M2M App

1. Go to **Applications** → **Applications**
2. Select your M2M application (client ID: `mwGcWMKq6kt3SRkjmIY1cGJknFvujLBk`)
3. Click the **APIs** tab
4. Look for the MFA API
5. Click **Authorize**
6. Select scopes: `enroll`, `read:authenticators`, `remove:authenticators`
7. Click **Save**

**Note:** The MFA API might not be visible in the dashboard. If so, use Option 1.

---

## Option 3: Use cURL Command

### Complete cURL Script

```bash
#!/bin/bash

# Your credentials
AUTH0_DOMAIN="dev-6zspd2rdjv7tn3qo.us.auth0.com"
CLIENT_ID="mwGcWMKq6kt3SRkjmIY1cGJknFvujLBk"
CLIENT_SECRET="YOUR_CLIENT_SECRET"  # Replace with your actual secret

echo "Step 1: Getting Management API token..."
MGMT_RESPONSE=$(curl -s --request POST \
  --url "https://$AUTH0_DOMAIN/oauth/token" \
  --header 'content-type: application/json' \
  --data "{
    \"client_id\": \"$CLIENT_ID\",
    \"client_secret\": \"$CLIENT_SECRET\",
    \"audience\": \"https://$AUTH0_DOMAIN/api/v2/\",
    \"grant_type\": \"client_credentials\"
  }")

MGMT_TOKEN=$(echo $MGMT_RESPONSE | jq -r '.access_token')

if [ "$MGMT_TOKEN" = "null" ] || [ -z "$MGMT_TOKEN" ]; then
  echo "❌ Failed to get Management API token"
  echo $MGMT_RESPONSE | jq '.'
  exit 1
fi

echo "✅ Got Management API token"
echo ""

echo "Step 2: Creating client grant for MFA API..."
GRANT_RESPONSE=$(curl -s --request POST \
  --url "https://$AUTH0_DOMAIN/api/v2/client-grants" \
  --header "authorization: Bearer $MGMT_TOKEN" \
  --header 'content-type: application/json' \
  --data "{
    \"client_id\": \"$CLIENT_ID\",
    \"audience\": \"https://$AUTH0_DOMAIN/mfa/\",
    \"scope\": [\"enroll\", \"read:authenticators\", \"remove:authenticators\"]
  }")

echo $GRANT_RESPONSE | jq '.'

if echo $GRANT_RESPONSE | grep -q '"id"'; then
  echo "✅ Client grant created successfully!"
else
  echo "⚠️ Note: Grant might already exist or there was an issue"
fi

echo ""
echo "Step 3: Testing MFA token request..."
MFA_RESPONSE=$(curl -s --request POST \
  --url "https://$AUTH0_DOMAIN/oauth/token" \
  --header 'content-type: application/json' \
  --data "{
    \"client_id\": \"$CLIENT_ID\",
    \"client_secret\": \"$CLIENT_SECRET\",
    \"audience\": \"https://$AUTH0_DOMAIN/mfa/\",
    \"grant_type\": \"client_credentials\"
  }")

echo $MFA_RESPONSE | jq '.'

if echo $MFA_RESPONSE | grep -q 'access_token'; then
  echo ""
  echo "✅✅✅ SUCCESS! You can now access the MFA API!"
else
  echo ""
  echo "❌ Still having issues. Check the error above."
fi
```

Save this as `fix-mfa-access.sh`, update `CLIENT_SECRET`, and run:
```bash
chmod +x fix-mfa-access.sh
./fix-mfa-access.sh
```

---

## 🔍 Verify Client Grant Was Created

Check if the client grant exists:

```bash
GET https://dev-6zspd2rdjv7tn3qo.us.auth0.com/api/v2/client-grants
Authorization: Bearer YOUR_MANAGEMENT_API_TOKEN
```

Look for an entry with:
- `client_id`: `mwGcWMKq6kt3SRkjmIY1cGJknFvujLBk`
- `audience`: `https://dev-6zspd2rdjv7tn3qo.us.auth0.com/mfa/`

---

## ⚠️ Important Notes About MFA API

### MFA API Limitations with M2M

1. **User Context Required for Most Operations:**
   - Most MFA endpoints need a user access token
   - M2M tokens have limited access
   - Consider if you really need M2M access to MFA

2. **What M2M Can Do:**
   - ✅ Administrative MFA operations
   - ✅ Read MFA enrollments (if granted)
   - ✅ Remove MFA enrollments (if granted)

3. **What Needs User Token:**
   - ❌ User MFA enrollment
   - ❌ MFA challenges during login
   - ❌ User-initiated MFA changes

### Recommended Approach

**For most MFA testing:**
1. Use your Vue app to authenticate a user
2. Get the user's access token
3. Use that token to call MFA endpoints

**For administrative MFA operations:**
1. Use M2M token (after creating client grant)
2. Call admin MFA endpoints

---

## 📋 Checklist

After following Option 1, 2, or 3:

- [ ] Client grant created successfully
- [ ] MFA token request returns access_token (not error)
- [ ] Can verify client grant exists via Management API
- [ ] Ready to make MFA API calls

---

## 🐛 Still Not Working?

### Check Required Management API Scopes

Your M2M app needs these scopes to create client grants:
- `create:client_grants`
- `read:client_grants`

**To verify:**
1. Go to Applications → Your M2M App → APIs tab
2. Find Auth0 Management API
3. Check if `create:client_grants` is in the authorized scopes
4. If not, add it and try again

### Alternative: Create Another M2M App

If you can't modify existing app:
1. Create a new M2M app specifically for MFA testing
2. Authorize it for both Management API and MFA API
3. Use that for your tests

---

## 📞 Need More Help?

Check the comprehensive guide: `AUTH0-AUDIENCES-GUIDE.md`

Or Auth0 docs:
- [Client Grants](https://auth0.com/docs/get-started/apis/api-authorization)
- [MFA API](https://auth0.com/docs/secure/multi-factor-authentication/multi-factor-authentication-api)
