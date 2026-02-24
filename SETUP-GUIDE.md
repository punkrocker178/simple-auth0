# 🎯 Complete Setup Guide - Backend + Frontend

## ✅ What We've Built

You now have a **complete MFA enrollment system** with:
- ✅ Vue.js frontend with Auth0 authentication
- ✅ Express backend API for enrollment tickets
- ✅ Proper separation of concerns (security best practice)

---

## 🚀 Quick Start (5 Steps)

### Step 1: Create M2M Application in Auth0

1. Go to **Auth0 Dashboard** → **Applications** → **Create Application**
2. Name: **"MFA Enrollment Backend"**
3. Type: **Machine to Machine Applications**
4. Click **Create**
5. Select **Auth0 Management API**
6. Authorize these scopes:
   - ✅ `create:guardian_enrollment_tickets`
   - ✅ `read:users`
7. Click **Authorize**
8. Copy the **Client ID** and **Client Secret**

### Step 2: Configure Backend

```bash
cd mfa-backend
cp .env.example .env
```

Edit `mfa-backend/.env` with your M2M credentials:

```env
AUTH0_DOMAIN=dev-6zspd2rdjv7tn3qo.us.auth0.com
M2M_CLIENT_ID=paste_your_m2m_client_id_here
M2M_CLIENT_SECRET=paste_your_m2m_client_secret_here
MANAGEMENT_API_AUDIENCE=https://dev-6zspd2rdjv7tn3qo.us.auth0.com/api/v2/
ALLOWED_ORIGIN=http://localhost:5173
PORT=3000
```

### Step 3: Start Backend Server

```bash
cd mfa-backend
node server.js
```

You should see:
```
🚀 MFA Backend API running on http://localhost:3000
📋 Endpoints:
   GET  /health
   POST /api/create-enrollment-ticket
```

**Leave this terminal running!**

### Step 4: Start Frontend (New Terminal)

```bash
# In the project root
npm run dev
```

### Step 5: Test It!

1. Open `http://localhost:5173`
2. Click **"Log In"**
3. After login, go to **"MFA Manager"** tab
4. Click **"🎫 Enroll via Ticket"**
5. You should see the enrollment ticket created
6. You'll be redirected to Auth0's enrollment page

---

## 🔍 Troubleshooting

### Backend won't start
- Make sure you created `.env` file in `mfa-backend/` directory
- Check that M2M Client ID and Secret are correct
- Port 3000 might be in use, try changing PORT in `.env`

### "Failed to create enrollment ticket" error
**Check backend console logs:**

```bash
# Backend should show:
🔄 Fetching new M2M token...
✅ M2M token obtained
🎫 Creating enrollment ticket for user: auth0|...
✅ Enrollment ticket created: abc123...
```

**Common issues:**
- M2M app not authorized for Management API
- Wrong Client ID/Secret
- Backend not running

### CORS error
- Make sure `ALLOWED_ORIGIN` in backend `.env` matches your frontend URL
- Make sure backend is running on port 3000

### "Connection refused" error
- Backend is not running
- Check backend is on http://localhost:3000
- Try: `curl http://localhost:3000/health`

---

## 📊 Architecture

```
┌─────────────────┐
│   Vue Frontend  │  (SPA - Cannot get Management API tokens)
│  localhost:5173 │
└────────┬────────┘
         │
         │ POST /api/create-enrollment-ticket
         │ { userId, email, factor }
         │
         v
┌─────────────────┐
│  Express Backend│  (Has M2M credentials)
│  localhost:3000 │
└────────┬────────┘
         │
         │ Client Credentials Grant
         │ + Management API Token
         │
         v
┌─────────────────┐
│   Auth0 API     │
│  Management API │
└─────────────────┘
```

---

## ✅ Why This Approach?

**Problem:** SPAs cannot get Management API tokens with custom scopes
**Solution:** Backend server with M2M credentials handles Management API calls

**Benefits:**
- ✅ Secure (M2M credentials never exposed to browser)
- ✅ Production-ready architecture
- ✅ Follows Auth0 best practices
- ✅ Scalable and maintainable

---

## 🎉 Success Criteria

You'll know it's working when:

1. Backend starts without errors
2. Frontend can connect to backend
3. Clicking "🎫 Enroll via Ticket" creates a ticket
4. You're redirected to Auth0 enrollment page
5. You can scan QR code with authenticator app
6. MFA is enrolled successfully

---

## 📝 Next Steps (Optional)

For production deployment:

1. **Secure the backend endpoint** - Add JWT verification
2. **Deploy backend** - Heroku, Vercel, AWS, etc.
3. **Update CORS** - Use production frontend URL
4. **Use HTTPS** - Required for production
5. **Add rate limiting** - Prevent abuse
6. **Environment variables** - Different for dev/staging/prod

See `mfa-backend/README.md` for more details!
