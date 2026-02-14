# Universal Login MFA Implementation Guide

This guide shows how to use the Universal Login method (via Auth0 SDK) to manage MFA in your Vue.js application.

## 🎉 What's Been Created

I've created a complete MFA management interface for your Vue app using the Universal Login method:

### Files Created:
- **`src/components/MFAManager.vue`** - Full-featured MFA management component

### Files Updated:
- **`src/App.vue`** - Added navigation tabs to switch between Profile and MFA Manager

## 🚀 How It Works

The `MFAManager` component uses the Auth0 Vue SDK's `getAccessTokenSilently()` method to obtain MFA tokens with the MFA audience. This is the **Universal Login** approach.

### Key Features:

1. **Get MFA Token** - Uses `getAccessTokenSilently()` with MFA audience
2. **List Authenticators** - Shows all enrolled MFA methods
3. **Enroll OTP** - Add new authenticator apps (Google Authenticator, Authy, etc.)
4. **Delete Authenticators** - Remove enrolled MFA methods
5. **QR Code Display** - Shows QR code for easy setup
6. **Recovery Codes** - Displays backup codes

## 📋 How to Use

### Step 1: Start Your Dev Server

```bash
npm run dev
```

### Step 2: Login to Your App

1. Open http://localhost:5173
2. Click "Log In"
3. Complete authentication

### Step 3: Access MFA Manager

1. After logging in, you'll see two tabs:
   - **👤 Profile** - Your user profile
   - **🔐 MFA Manager** - MFA management interface

2. Click **🔐 MFA Manager**

### Step 4: Test MFA Operations

**Get MFA Token:**
```
Click "🔑 Get MFA Token" button
→ Uses Auth0 SDK to get token with MFA audience
→ Token displayed (expires in 10 minutes)
```

**List Authenticators:**
```
Click "🔄 Refresh Authenticators" button
→ Automatically gets MFA token
→ Calls GET /mfa/authenticators
→ Shows all enrolled MFA methods
```

**Enroll OTP Authenticator:**
```
Click "➕ Enroll OTP Authenticator" button
→ Gets MFA token
→ Calls POST /mfa/associate
→ Shows QR code to scan with your authenticator app
→ Displays recovery codes (save these!)
```

**Delete Authenticator:**
```
Click "🗑️ Remove" on any authenticator card
→ Confirms deletion
→ Calls DELETE /mfa/authenticators/:id
→ Refreshes the list
```

## 🔧 How the Universal Login Method Works

### Behind the Scenes:

```javascript
// 1. Component calls getMFAToken()
async function getMFAToken() {
  const token = await getAccessTokenSilently({
    authorizationParams: {
      audience: 'https://YOUR-DOMAIN.auth0.com/mfa/',
      scope: 'enroll read:authenticators remove:authenticators'
    },
    cacheMode: 'off'  // Force fresh token
  })
  return token
}

// 2. SDK handles the token request automatically:
//    - If user has valid session: Returns token silently
//    - If session expired: Redirects to Auth0 login
//    - If MFA required: User completes MFA challenge
//    - Returns fresh MFA token

// 3. Use token to call MFA API
const response = await fetch(
  'https://YOUR-DOMAIN.auth0.com/mfa/authenticators',
  {
    headers: { 'Authorization': `Bearer ${token}` }
  }
)
```

### Why Universal Login?

✅ **Automatic token refresh** - SDK handles expiration
✅ **Silent authentication** - No user interaction if session valid
✅ **Security** - Tokens never exposed in URLs
✅ **Best practice** - Recommended by Auth0 for SPAs

## 🎯 Testing the Flow

### Test 1: List Authenticators (User with no MFA)

1. Login to app
2. Go to MFA Manager tab
3. Click "🔄 Refresh Authenticators"
4. Should see: "No authenticators enrolled yet"

### Test 2: Enroll OTP Authenticator

1. Click "➕ Enroll OTP Authenticator"
2. Should see:
   - QR code image
   - Secret key
   - Recovery codes
3. Scan QR code with Google Authenticator app
4. Save recovery codes!
5. Close enrollment dialog
6. Should see new authenticator in list

### Test 3: Delete Authenticator

1. Find enrolled authenticator in list
2. Click "🗑️ Remove"
3. Confirm deletion
4. Authenticator removed from list

### Test 4: Token Expiration

1. Get MFA token (note the time)
2. Wait 10+ minutes
3. Try to list authenticators again
4. SDK automatically gets fresh token!

## 🔍 Technical Details

### MFA Token Characteristics

```javascript
{
  audience: "https://YOUR-DOMAIN.auth0.com/mfa/",
  scopes: ["enroll", "read:authenticators", "remove:authenticators"],
  expiration: 600,  // 10 minutes
  token_type: "Bearer"
}
```

### API Endpoints Used

```
GET  /mfa/authenticators              - List enrolled authenticators
POST /mfa/associate                    - Enroll new authenticator
DELETE /mfa/authenticators/:id         - Remove authenticator
```

### Authenticator Types Displayed

- **🔐 OTP** - One-Time Password (TOTP apps)
- **📱 SMS** - SMS-based authentication
- **🔑 Recovery Codes** - Backup codes
- **🛡️ Other** - Push, Email, etc.

## 🎨 UI Features

- **Dark themed** - Matches your app's design
- **Responsive** - Works on mobile and desktop
- **Real-time updates** - Lists refresh after operations
- **Error handling** - Shows clear error messages
- **Loading states** - Spinners during operations
- **Animations** - Smooth transitions

## 📱 Mobile Responsive

The interface is fully responsive:
- Stacks buttons vertically on mobile
- QR codes scale appropriately
- Touch-friendly button sizes
- Readable on all screen sizes

## ⚠️ Important Notes

### Token Expiration
- MFA tokens expire in **10 minutes** (fixed by Auth0)
- SDK automatically refreshes them
- If you see errors, token likely expired

### User Session Required
- User must be logged in to Auth0
- If session expires, user redirected to login
- SDK handles this automatically

### Scopes Required
```javascript
scopes: [
  'enroll',              // Enroll new authenticators
  'read:authenticators', // List authenticators
  'remove:authenticators' // Delete authenticators
]
```

### Browser Console
Check browser console for:
- MFA token (first 20 chars)
- API responses
- Error details

## 🐛 Troubleshooting

### Error: "Failed to get MFA token"
**Cause:** User session expired or invalid
**Solution:** User needs to login again

### Error: "HTTP 401: Unauthorized"
**Cause:** MFA token expired
**Solution:** SDK should auto-refresh, if not click "Get MFA Token" again

### Error: "HTTP 403: Forbidden"
**Cause:** Missing scopes or permissions
**Solution:** Check that scopes are requested in `getMFAToken()`

### QR Code doesn't load
**Cause:** enrollment API call failed
**Solution:** Check console for error details

### Authenticators list empty but you have MFA
**Cause:** Token might not have correct audience
**Solution:** Click "Get MFA Token" then "Refresh Authenticators"

## 🎓 Next Steps

### 1. Customize the UI
- Modify colors in `<style scoped>`
- Add your branding
- Adjust layout

### 2. Add More Features
- SMS enrollment
- Email enrollment
- Push notification setup
- Recovery code regeneration

### 3. Error Handling
- Add retry logic
- Show user-friendly error messages
- Log errors to monitoring service

### 4. Testing
- Test on different devices
- Test with real authenticator apps
- Test token expiration scenarios

## 📚 Related Documentation

- [Auth0 MFA API](https://auth0.com/docs/secure/multi-factor-authentication/manage-mfa-auth0-apis/manage-authenticator-factors-mfa-api)
- [Auth0 Vue SDK](https://auth0.com/docs/quickstart/spa/vuejs)
- [Universal Login](https://auth0.com/docs/authenticate/login/auth0-universal-login)

## ✅ What You Get

With this implementation, you now have:

✅ **Production-ready MFA management UI**
✅ **Universal Login integration**
✅ **Automatic token management**
✅ **Complete CRUD operations for authenticators**
✅ **Beautiful, modern interface**
✅ **Mobile responsive design**
✅ **Error handling and loading states**
✅ **QR code enrollment flow**
✅ **Recovery codes display**

**Your app is now ready to manage MFA using the Universal Login method!** 🎉
