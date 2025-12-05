# 🔐 MERN Authentication System

Complete authentication system with Email (OTP), Google OAuth, and Facebook OAuth support.

## 🚀 Features

### Authentication Methods
- ✅ **Email + Password** with OTP verification
- ✅ **Google OAuth** (One-click login)
- ✅ **Facebook OAuth** (One-click login)

### Security Features
- ✅ JWT token-based authentication
- ✅ Password hashing with bcrypt (10+ salt rounds)
- ✅ OTP verification (6-digit, 5-minute expiry)
- ✅ Rate limiting (100 requests/15 minutes)
- ✅ Token blacklisting on logout
- ✅ Input validation & sanitization
- ✅ Provider mismatch protection

### User Management
- ✅ User registration & login
- ✅ Password reset via OTP
- ✅ Password change from profile
- ✅ User profile management
- ✅ Admin dashboard with user management

## 📊 Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** MongoDB (Mongoose)
- **Authentication:** JWT, bcrypt
- **Email:** Nodemailer (Gmail)
- **OAuth:** Google & Facebook APIs

### Frontend
- **Library:** React 18+
- **Build Tool:** Vite 5.x
- **Language:** TypeScript
- **UI Components:** shadcn/ui
- **Styling:** Tailwind CSS 3.x

## 📁 Project Structure

```
├── server/                 # Backend (Node.js + Express)
│   ├── src/
│   │   ├── controllers/   # Request handlers
│   │   ├── models/        # MongoDB models
│   │   ├── services/      # Business logic
│   │   ├── repositories/  # Data access layer
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Auth, rate limiting, etc.
│   │   ├── utils/         # Helper functions
│   │   ├── config/        # Configuration
│   │   └── types/         # TypeScript types
│   ├── .env.example       # Environment variables template
│   └── package.json
│
├── client/                # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── hooks/        # Custom hooks
│   │   ├── contexts/     # React contexts
│   │   ├── api/          # API integration
│   │   └── utils/        # Helper functions
│   └── package.json
│
└── admin-dashboard/       # Admin panel
    └── (similar structure)
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js 18+ installed
- MongoDB Atlas account (or local MongoDB)
- Google OAuth credentials
- Facebook App credentials
- Gmail account with App Password

### Backend Setup

1. **Navigate to server folder:**
```bash
cd server
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment variables:**
```bash
cp .env.example .env
```

4. **Update `.env` file with your credentials:**
```env
# MongoDB
MONGODB_URI=your_mongodb_connection_string

# JWT
JWT_SECRET=your_super_secret_jwt_key_min_32_chars

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Facebook OAuth
FACEBOOK_APP_ID=your_facebook_app_id
FACEBOOK_APP_SECRET=your_facebook_app_secret

# Email (Gmail)
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_16_char_app_password
```

5. **Start development server:**
```bash
npm run dev
```

Server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to client folder:**
```bash
cd client
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start development server:**
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## 📡 API Endpoints

### Authentication (25 endpoints)

#### Registration
- `POST /api/auth/register/email` - Start email registration
- `POST /api/auth/register/verify-otp` - Verify OTP & complete registration
- `POST /api/auth/register/google` - Register with Google
- `POST /api/auth/register/facebook` - Register with Facebook
- `POST /api/auth/otp/resend` - Resend OTP

#### Login
- `POST /api/auth/login/email` - Login with email/password
- `POST /api/auth/login/google` - Login with Google
- `POST /api/auth/login/facebook` - Login with Facebook
- `POST /api/auth/refresh` - Refresh access token

#### Password Management
- `POST /api/auth/password/reset-request` - Request password reset
- `POST /api/auth/password/reset-complete` - Complete password reset
- `POST /api/auth/password/change` - Change password (authenticated)

#### User Profile
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/me` - Update profile
- `POST /api/auth/logout` - Logout

#### Admin
- `POST /api/admin/login` - Admin login
- `GET /api/admin/users` - Get all users
- `GET /api/admin/users/:id` - Get user by ID
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/users/search` - Search users
- `GET /api/admin/stats` - User statistics
- `GET /api/admin/logs` - Authentication logs
- `GET /api/admin/active-users` - Active users

See `API_TESTING.md` for detailed API documentation.

## 🔑 Admin Credentials

Default admin account:
- **Email:** admin@politikos.com
- **Password:** Admin123!
- **Role:** super_admin

## 🧪 Testing

### Test with Postman
1. Import `API_TESTING.md` examples
2. Start with health check: `GET http://localhost:5000/health`
3. Test admin login
4. Test user registration flow

### Create Admin User
```bash
cd server
npm run create-admin
```

## 📝 Environment Variables

See `server/.env.example` for all required environment variables.

### Critical Variables:
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT (min 32 chars)
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`
- `FACEBOOK_APP_ID` & `FACEBOOK_APP_SECRET`
- `EMAIL_USER` & `EMAIL_PASSWORD`

## 🔒 Security Best Practices

- ✅ Never commit `.env` file
- ✅ Use strong JWT secret (32+ characters)
- ✅ Enable 2FA for MongoDB Atlas
- ✅ Use Gmail App Password (not regular password)
- ✅ Rotate secrets regularly
- ✅ Enable HTTPS in production
- ✅ Set appropriate CORS origins

## 🚀 Deployment

### Backend Deployment (Heroku/Railway/Render)
1. Set environment variables
2. Deploy from GitHub
3. Run database migrations if needed

### Frontend Deployment (Vercel/Netlify)
1. Connect GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Add environment variables

## 📚 Documentation

- `API_TESTING.md` - Complete API testing guide
- `FACEBOOK_AUTH_IMPLEMENTATION.md` - Facebook OAuth setup
- `FRONTEND_SPEC_EXAMPLE.md` - Frontend development guide
- `.kiro/specs/` - Detailed specifications

## 🤝 Contributing

This is a template project. Feel free to:
1. Fork the repository
2. Copy for your own projects
3. Customize for your clients
4. Add new features

## 📄 License

MIT License - Free to use for personal and commercial projects

## 🆘 Support

For issues or questions:
1. Check `API_TESTING.md` for API examples
2. Review `.env.example` for configuration
3. Check server logs for errors

## ✅ Checklist for New Projects

When copying this template for a new client:

### Backend
- [ ] Copy `server/` folder
- [ ] Update `.env` with new credentials
- [ ] Change MongoDB database name
- [ ] Update CORS origins
- [ ] Generate new JWT secret
- [ ] Configure OAuth apps for new domain
- [ ] Run `npm install`
- [ ] Test all endpoints

### Frontend
- [ ] Copy `client/` folder
- [ ] Update branding (colors, logo)
- [ ] Update API URL
- [ ] Update app name
- [ ] Run `npm install`
- [ ] Test all flows

---

**Built with ❤️ using MERN Stack**

**Status:** ✅ Backend Complete | ⏳ Frontend In Progress
