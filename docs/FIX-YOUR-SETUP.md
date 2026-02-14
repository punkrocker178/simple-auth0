# 🔧 Quick Fix for Your Auth0 Setup

## Your Configuration

From your `.env` file:
- **Domain:** `dev-6zspd2rdjv7tn3qo.us.auth0.com`
- **Client ID:** `l2O01MXXZzlu4FMddurlV2UFcBbLCQQa`

## ✅ Follow These Exact Steps

### 1. Open Auth0 Dashboard

Go to: https://manage.auth0.com/dashboard/

### 2. Find Your Application

1. Click **Applications** → **Applications** (left sidebar)
2. Find the application with Client ID: `l2O01MXXZzlu4FMddurlV2UFcBbLCQQa`
3. Click on it to open settings

### 3. Add These URLs

Scroll down to **Application URIs** section and add exactly:

```
Allowed Callback URLs:
http://localhost:5173
```

```
Allowed Logout URLs:
http://localhost:5173
```

```
Allowed Web Origins:
http://localhost:5173
```

### 4. Check Advanced Settings (Optional but Recommended)

1. Click **Advanced Settings** tab
2. Go to **OAuth** section
3. Add to **Allowed Origins (CORS)**:
```
http://localhost:5173
```

### 5. Save Everything

- Scroll to the bottom
- Click **"Save Changes"**
- Wait for "Application updated successfully" message

### 6. Restart Your App

```bash
# In your terminal, stop the dev server (Ctrl+C)
# Then start it again:
npm run dev
```

### 7. Clear Browser Cache

- Press `Ctrl+Shift+R` (or `Cmd+Shift+R` on Mac)
- Or use incognito/private window

### 8. Test It!

1. Go to http://localhost:5173
2. Login
3. Click "🔐 MFA Manager" tab
4. Click "🔑 Get MFA Token"
5. Should work! ✅

## 🎯 Visual Checklist

Mark these off as you complete them:

- [ ] Opened Auth0 Dashboard
- [ ] Found application `l2O01MXXZzlu4FMddurlV2UFcBbLCQQa`
- [ ] Added `http://localhost:5173` to Allowed Callback URLs
- [ ] Added `http://localhost:5173` to Allowed Logout URLs
- [ ] Added `http://localhost:5173` to Allowed Web Origins
- [ ] Clicked "Save Changes" button
- [ ] Saw "Application updated successfully" message
- [ ] Stopped dev server (Ctrl+C)
- [ ] Started dev server (`npm run dev`)
- [ ] Cleared browser cache (Ctrl+Shift+R)
- [ ] Tested in browser - NO MORE ERRORS! 🎉

## 📸 What It Should Look Like

Your Auth0 application settings should show:

```
Application: [Your App Name]
Client ID: l2O01MXXZzlu4FMddurlV2UFcBbLCQQa
Domain: dev-6zspd2rdjv7tn3qo.us.auth0.com

Application URIs:
├─ Allowed Callback URLs:    http://localhost:5173
├─ Allowed Logout URLs:       http://localhost:5173
└─ Allowed Web Origins:       http://localhost:5173
```

## ⚠️ Important Notes

1. **Don't add extra spaces** - Just `http://localhost:5173`
2. **No trailing slash needed** - `http://localhost:5173` not `http://localhost:5173/`
3. **Must be exact port** - Vite uses 5173, not 3000 or 8080
4. **Must save** - Click "Save Changes" at the bottom!

## 🆘 Still Getting Errors?

### Double-check:

1. **Right application?** - Client ID matches?
2. **Saved changes?** - Green success message appeared?
3. **Restarted app?** - Stopped and started `npm run dev`?
4. **Cleared cache?** - Try incognito window

### Check Auth0 Logs:

1. Go to **Monitoring** → **Logs**
2. Look for errors with your tracking ID
3. See what Auth0 says went wrong

## 🎊 Expected Result

After fixing this, your MFA Manager should work perfectly:

✅ No more HTML error pages
✅ MFA token requests succeed
✅ Can list authenticators
✅ Can enroll OTP
✅ Can delete authenticators

**This is the most common Auth0 setup issue - you're almost there!** 🚀
