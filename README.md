# Secure MERN Authentication System

Full-stack authentication system using Node.js, Express, MongoDB, React, and JWT with access/refresh token flow.

## Features

### Backend
- User signup/login with bcrypt password hashing
- JWT access token + rotating refresh token
- HTTP-only secure cookie refresh token storage
- Protected routes and role-based authorization
- Logout with refresh token revocation
- Email verification flow
- Forgot/reset password flow
- Account lockout after repeated failed login attempts
- Rate limiting, Helmet, CORS, sanitization middleware
- Session/device listing and revocation

### Frontend
- React + Vite + Tailwind CSS
- Responsive mobile-first auth UI
- Context API auth state management
- Axios interceptors with automatic refresh retry
- Protected routes and role-based UI rendering
- Login, signup, verify email, forgot/reset password, dashboard
- Profile page with update profile, change password, session management
- Dark/light mode toggle
- Accessible forms, keyboard focus styles, loading states, toasts

## Project Structure

- backend/: Express API and MongoDB models
- frontend/: React app

## Prerequisites
- Node.js 20+
- MongoDB running locally or remotely

## Setup

1. Install dependencies:

```bash
cd backend
npm install
cd ../frontend
npm install
```

2. Configure environment variables:

- Copy `backend/.env.example` to `backend/.env`
- Copy `frontend/.env.example` to `frontend/.env`

3. Start backend:

```bash
cd backend
npm run dev
```

4. Start frontend:

```bash
cd frontend
npm run dev
```

## Default URLs
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## Important Security Notes
- Use long random secrets in production
- Set `NODE_ENV=production` behind HTTPS so secure cookies are enabled
- Configure `CORS_ORIGINS` to your production frontend domains
- Configure SMTP values for real email delivery
