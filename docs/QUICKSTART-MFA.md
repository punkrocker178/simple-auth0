# Quick Start: Universal Login MFA

## ✅ What's Ready

Your Vue app now has a complete MFA Manager using Universal Login! 

## 🚀 Run the App

```bash
cd /home/hieuln/projects/simple-auth0
npm run dev
```

Open: http://localhost:5173

## 📱 How to Use

### 1. Login
- Click "Log In" button
- Authenticate with Auth0
- You'll be redirected back

### 2. Access MFA Manager
- After login, you'll see two tabs:
  - **👤 Profile** - Your user info
  - **🔐 MFA Manager** - MFA management (click this!)

### 3. Manage MFA

**Get MFA Token:**
```
Click: "🔑 Get MFA Token"
→ Gets token with MFA audience
→ Token shown on screen
→ Expires in 10 minutes
```

**View Authenticators:**
```
Click: "🔄 Refresh Authenticators"
→ Shows all enrolled MFA methods
→ Auto-fetches MFA token if needed
```

**Enroll New Authenticator:**
```
Click: "➕ Enroll OTP Authenticator"
→ Shows QR code
→ Scan with Google Authenticator or Authy
→ Get recovery codes (SAVE THESE!)
```

**Remove Authenticator:**
```
Click: "🗑️ Remove" on any authenticator
→ Confirms deletion
→ Authenticator removed
```

## 🔍 What Happens Behind the Scenes

```javascript
// When you click any MFA button:

1. App calls: getAccessTokenSilently({
     audience: 'https://YOUR-DOMAIN/mfa/',
     scope: 'enroll read:authenticators remove:authenticators'
   })

2. Auth0 SDK:
   ✓ Checks if user has valid session
   ✓ Gets MFA token automatically
   ✓ Handles token refresh if needed
   ✓ Returns fresh token

3. App uses token to call MFA API:
   GET  /mfa/authenticators         - List
   POST /mfa/associate               - Enroll
   DELETE /mfa/authenticators/:id    - Remove
```

## 💡 Key Features

✅ **Automatic token management** - SDK handles everything
✅ **Silent authentication** - No redirects if session valid
✅ **Token auto-refresh** - Never worry about expiration
✅ **Beautiful UI** - Modern, responsive, dark-themed
✅ **QR code enrollment** - Easy authenticator setup
✅ **Recovery codes** - Backup access method
✅ **Real-time updates** - List refreshes after changes

## 📋 Testing Checklist

- [ ] Login successfully
- [ ] Navigate to MFA Manager tab
- [ ] Click "Get MFA Token" - see token displayed
- [ ] Click "Refresh Authenticators" - see list (may be empty)
- [ ] Click "Enroll OTP" - see QR code
- [ ] Scan QR with authenticator app
- [ ] Save recovery codes
- [ ] See new authenticator in list
- [ ] Click "Remove" - authenticator deleted
- [ ] Logout and login again - still works!

## 🎯 Files You Can Customize

**`src/components/MFAManager.vue`**
- Main MFA management component
- Modify UI, add features, change styling

**`src/App.vue`**
- Navigation between Profile and MFA Manager
- Adjust tab styling

**`src/assets/main.css`**
- Overall app styling
- Colors, fonts, animations

## ⚡ Quick Troubleshooting

### "Failed to get MFA token"
→ User needs to login again (session expired)

### Authenticators list is empty
→ Normal if no MFA enrolled yet
→ Click "Enroll OTP" to add one

### Token expired error
→ Click "Get MFA Token" again
→ SDK should auto-refresh normally

### QR code doesn't show
→ Check browser console for errors
→ May need to enable MFA in Auth0 dashboard

## 📞 Need Help?

Check these files:
- `UNIVERSAL-LOGIN-MFA-GUIDE.md` - Detailed implementation guide
- `MFA-TOKEN-AT-ANY-MOMENT.md` - How MFA tokens work
- `MFA-API-EXPLAINED.md` - Complete MFA API reference

## 🎉 You're Ready!

Your app now has production-ready MFA management using the Universal Login method recommended by Auth0!

**Next Steps:**
1. Run `npm run dev`
2. Login to your app
3. Click "🔐 MFA Manager" tab
4. Start managing MFA!

Enjoy! 🚀
