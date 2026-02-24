# 🎯 Solution: Backend API for Enrollment Tickets

## The Problem

You were getting `"insufficient_scope"` error because:

1. **Your application is a Single Page Application (SPA)**
2. **SPAs cannot get Management API tokens** with custom scopes like `create:guardian_enrollment_tickets`
3. This is a **security restriction by Auth0** - it's by design, not a bug

Even though your application was authorized for the scope in the Auth0 Dashboard, the token you received only had 3 standard scopes (`openid`, `profile`, `email`) and not the Management API scope.

## The Solution

**Use a backend API with Machine-to-Machine (M2M) credentials.**

This is the **proper production approach** recommended by Auth0.

---

## What We Built

### 1. Backend API (`mfa-backend/`)
- Express.js server
- Uses M2M credentials to get Management API tokens
- Exposes endpoint: `POST /api/create-enrollment-ticket`
- Handles all Auth0 Management API calls

### 2. Updated Frontend
- Removed attempts to get Management API tokens from frontend
- Now calls backend API at `http://localhost:3000/api/create-enrollment-ticket`
- Simplified login (no need for Management API audience)

---

## How to Set It Up

### Quick Start:

1. **Create M2M app in Auth0** with `create:guardian_enrollment_tickets` scope
2. **Configure backend** `.env` with M2M credentials
3. **Start backend**: `cd mfa-backend && node server.js`
4. **Start frontend**: `npm run dev`
5. **Test**: Login → MFA Manager → Click "🎫 Enroll via Ticket"

See `SETUP-GUIDE.md` for detailed step-by-step instructions.

---

## Files Changed

### Backend (New):
- ✅ `mfa-backend/server.js` - Express API server
- ✅ `mfa-backend/.env.example` - Environment template
- ✅ `mfa-backend/package.json` - Dependencies
- ✅ `mfa-backend/README.md` - Backend documentation

### Frontend (Modified):
- ✅ `src/components/MFAManager.vue` - Now calls backend API instead of Auth0 directly
- ✅ `src/components/LoginButton.vue` - Simplified (no Management API audience needed)

### Documentation (New):
- ✅ `SETUP-GUIDE.md` - Complete setup instructions
- ✅ `DEBUG-INSUFFICIENT-SCOPE.md` - Debugging guide
- ✅ `BACKEND-ENROLLMENT-API.md` - Backend API documentation

---

## Architecture

**Before (Didn't Work):**
```
Frontend (SPA) → Auth0 Management API ❌
                 (SPAs can't get Management API tokens)
```

**After (Works):**
```
Frontend (SPA) → Backend (M2M) → Auth0 Management API ✅
```

---

## Why This Is Better

1. **Security**: M2M credentials never exposed to browser
2. **Reliable**: No SPA token scope limitations
3. **Production-Ready**: Follows Auth0 best practices
4. **Scalable**: Can add authentication, rate limiting, etc.

---

## Testing

1. **Start backend** (in one terminal):
   ```bash
   cd mfa-backend
   node server.js
   ```

2. **Start frontend** (in another terminal):
   ```bash
   npm run dev
   ```

3. **Test enrollment ticket**:
   - Go to http://localhost:5173
   - Login
   - Click "MFA Manager" tab
   - Click "🎫 Enroll via Ticket"
   - Should redirect to Auth0 enrollment page

---

## What You Need to Do Now

1. **Create M2M Application** in Auth0 Dashboard
   - Applications → Create → Machine to Machine
   - Authorize for Management API
   - Get Client ID and Secret

2. **Configure Backend**
   - Create `mfa-backend/.env`
   - Add M2M credentials

3. **Start Both Servers**
   - Backend on port 3000
   - Frontend on port 5173

4. **Test the flow!**

See `SETUP-GUIDE.md` for detailed instructions.

---

## Questions?

- Backend won't start? → Check `.env` file exists and has correct values
- CORS error? → Make sure backend `ALLOWED_ORIGIN` matches frontend URL
- Still getting "insufficient scope"? → Make sure backend is running and frontend is calling `http://localhost:3000`

Good luck! 🚀
