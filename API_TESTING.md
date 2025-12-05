# API Testing Guide

## Server Information
- **Base URL**: http://localhost:5000
- **Health Check**: http://localhost:5000/health
- **Auth API**: http://localhost:5000/api/auth
- **Admin API**: http://localhost:5000/api/admin

## Admin Credentials
- **Email**: admin@politikos.com
- **Password**: Admin123!
- **Role**: super_admin

---

## Authentication Endpoints

### 1. Email Registration Flow

#### Step 1: Register with Email
```bash
POST http://localhost:5000/api/auth/register/email
Content-Type: application/json

{
  "email": "test@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "OTP sent to email",
  "data": {
    "email": "test@example.com",
    "otpSent": true
  }
}
```

#### Step 2: Verify OTP
```bash
POST http://localhost:5000/api/auth/register/verify-otp
Content-Type: application/json

{
  "email": "test@example.com",
  "otp": "123456"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "OTP verified successfully"
}
```

#### Step 3: Complete Registration (Set Password)
```bash
POST http://localhost:5000/api/auth/register/complete
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Registration completed successfully",
  "data": {
    "user": {
      "id": "...",
      "email": "test@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "authProvider": "email"
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

#### Resend OTP
```bash
POST http://localhost:5000/api/auth/otp/resend
Content-Type: application/json

{
  "email": "test@example.com"
}
```

---

### 2. Email Login

```bash
POST http://localhost:5000/api/auth/login/email
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "SecurePass123!",
  "rememberMe": true
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "...",
      "email": "test@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "authProvider": "email"
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

---

### 3. Google OAuth Registration

```bash
POST http://localhost:5000/api/auth/register/google
Content-Type: application/json

{
  "googleToken": "ya29.a0AfH6SMB..."
}
```

---

### 4. Google OAuth Login

```bash
POST http://localhost:5000/api/auth/login/google
Content-Type: application/json

{
  "googleToken": "ya29.a0AfH6SMB..."
}
```

---

### 5. Password Reset Flow

#### Step 1: Request Password Reset
```bash
POST http://localhost:5000/api/auth/password/reset-request
Content-Type: application/json

{
  "email": "test@example.com"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Password reset OTP sent to email"
}
```

#### Step 2: Complete Password Reset
```bash
POST http://localhost:5000/api/auth/password/reset-complete
Content-Type: application/json

{
  "email": "test@example.com",
  "otp": "123456",
  "newPassword": "NewSecurePass123!",
  "confirmPassword": "NewSecurePass123!"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Password reset successful"
}
```

---

### 6. Change Password (Authenticated)

```bash
POST http://localhost:5000/api/auth/password/change
Content-Type: application/json
Authorization: Bearer <access_token>

{
  "currentPassword": "SecurePass123!",
  "newPassword": "NewSecurePass456!",
  "confirmPassword": "NewSecurePass456!"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

### 7. Get Current User Profile

```bash
GET http://localhost:5000/api/auth/me
Authorization: Bearer <access_token>
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "...",
      "email": "test@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "phoneNumber": "+1234567890",
      "authProvider": "email",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "lastLoginAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

---

### 8. Update User Profile

```bash
PUT http://localhost:5000/api/auth/me
Content-Type: application/json
Authorization: Bearer <access_token>

{
  "firstName": "Jane",
  "lastName": "Smith",
  "phoneNumber": "+9876543210"
}
```

---

### 9. Logout

```bash
POST http://localhost:5000/api/auth/logout
Authorization: Bearer <access_token>
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

### 10. Refresh Token

```bash
POST http://localhost:5000/api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

---

## Admin Endpoints

### 1. Admin Login

```bash
POST http://localhost:5000/api/admin/login
Content-Type: application/json

{
  "email": "admin@politikos.com",
  "password": "Admin123!"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Admin login successful",
  "data": {
    "admin": {
      "id": "...",
      "email": "admin@politikos.com",
      "role": "super_admin",
      "permissions": [...]
    },
    "accessToken": "eyJhbGc..."
  }
}
```

---

### 2. Get All Users (Paginated)

```bash
GET http://localhost:5000/api/admin/users?page=1&limit=10
Authorization: Bearer <admin_access_token>
```

---

### 3. Get User by ID

```bash
GET http://localhost:5000/api/admin/users/:userId
Authorization: Bearer <admin_access_token>
```

---

### 4. Update User

```bash
PUT http://localhost:5000/api/admin/users/:userId
Content-Type: application/json
Authorization: Bearer <admin_access_token>

{
  "firstName": "Updated",
  "lastName": "Name",
  "email": "newemail@example.com"
}
```

---

### 5. Delete User

```bash
DELETE http://localhost:5000/api/admin/users/:userId
Authorization: Bearer <admin_access_token>
```

---

### 6. Search Users

```bash
GET http://localhost:5000/api/admin/users/search?query=john&page=1&limit=10
Authorization: Bearer <admin_access_token>
```

---

### 7. Get User Statistics

```bash
GET http://localhost:5000/api/admin/stats
Authorization: Bearer <admin_access_token>
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 100,
    "emailUsers": 60,
    "googleUsers": 40,
    "activeUsers": 75,
    "newUsersToday": 5
  }
}
```

---

### 8. Get Authentication Logs

```bash
GET http://localhost:5000/api/admin/logs?page=1&limit=20
Authorization: Bearer <admin_access_token>
```

---

## Testing with cURL

### Test Email Registration
```bash
curl -X POST http://localhost:5000/api/auth/register/email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "+1234567890"
  }'
```

### Test Admin Login
```bash
curl -X POST http://localhost:5000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@politikos.com",
    "password": "Admin123!"
  }'
```

---

## Error Responses

### Validation Error (400)
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "email": ["Invalid email format"],
      "password": ["Password must be at least 8 characters"]
    }
  }
}
```

### Authentication Error (401)
```json
{
  "error": {
    "code": "AUTHENTICATION_ERROR",
    "message": "Invalid credentials"
  }
}
```

### Authorization Error (403)
```json
{
  "error": {
    "code": "AUTHORIZATION_ERROR",
    "message": "Insufficient permissions"
  }
}
```

### Rate Limit Error (429)
```json
{
  "error": {
    "code": "RATE_LIMIT_ERROR",
    "message": "Too many requests. Please try again later."
  }
}
```

---

## Notes

1. **OTP Codes**: Check server console logs for OTP codes during testing (they're logged with ✅ emoji)
2. **Rate Limiting**: 100 requests per 15 minutes per IP address
3. **Token Expiry**: Access tokens expire in 24 hours, refresh tokens in 7 days
4. **OTP Expiry**: OTPs expire in 5 minutes
5. **OTP Attempts**: Maximum 3 attempts before lockout
6. **OTP Resend**: 30-second cooldown between resend requests


---

## Facebook OAuth Endpoints

### 1. Facebook Registration

```bash
POST http://localhost:5000/api/auth/register/facebook
Content-Type: application/json

{
  "facebookToken": "EAABwzLixnjYBO..."
}
```

**Expected Response (201 Created for new user):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": "...",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "authProvider": "facebook",
      "facebookId": "1234567890"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "isNewUser": true
  }
}
```

**Expected Response (200 OK for existing user):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "...",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "authProvider": "facebook"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "isNewUser": false
  }
}
```

---

### 2. Facebook Login

```bash
POST http://localhost:5000/api/auth/login/facebook
Content-Type: application/json

{
  "facebookToken": "EAABwzLixnjYBO..."
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "...",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "authProvider": "facebook"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## Facebook OAuth Setup

### Prerequisites

Before testing Facebook OAuth, you need to:

1. **Create a Facebook App**
   - Go to https://developers.facebook.com/apps
   - Click "Create App"
   - Select "Consumer" as app type
   - Fill in app details

2. **Configure OAuth Settings**
   - Go to Facebook Login → Settings
   - Add OAuth Redirect URIs:
     - `http://localhost:5173` (for local development)
     - Your production URL
   - Enable "Client OAuth Login"
   - Enable "Web OAuth Login"

3. **Get App Credentials**
   - Go to Settings → Basic
   - Copy "App ID" and "App Secret"
   - Add to `.env` file:
     ```
     FACEBOOK_APP_ID=your-app-id
     FACEBOOK_APP_SECRET=your-app-secret
     ```

4. **Request Permissions**
   - The app requests these permissions:
     - `email` - Required to get user's email
     - `public_profile` - Required to get name and profile picture

### Testing Facebook OAuth

**Option 1: Using Facebook SDK (Frontend)**
```javascript
// In your React/Vue/Angular app
FB.login(function(response) {
  if (response.authResponse) {
    const accessToken = response.authResponse.accessToken;
    // Send this token to your backend
    fetch('http://localhost:5000/api/auth/register/facebook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ facebookToken: accessToken })
    });
  }
}, {scope: 'email,public_profile'});
```

**Option 2: Using Facebook Graph API Explorer**
1. Go to https://developers.facebook.com/tools/explorer
2. Select your app
3. Click "Generate Access Token"
4. Grant permissions: `email`, `public_profile`
5. Copy the access token
6. Use it in Postman to test the endpoints

**Option 3: Manual Testing Flow**
1. Get Facebook access token from Graph API Explorer
2. Test registration: `POST /api/auth/register/facebook`
3. Test login: `POST /api/auth/login/facebook`

---

## Facebook OAuth Error Responses

### Invalid Token (401)
```json
{
  "success": false,
  "message": "Facebook authentication failed. Please try again."
}
```

### Missing Email Permission (400)
```json
{
  "success": false,
  "message": "Email permission is required. Please grant access to your email address."
}
```

### Provider Mismatch (400)
```json
{
  "success": false,
  "message": "This email is already registered with email and password. Please login with email and password instead."
}
```

### Account Not Found (400)
```json
{
  "success": false,
  "message": "No account found with this email. Please register first."
}
```

### Rate Limit Exceeded (400)
```json
{
  "success": false,
  "message": "Too many requests. Please try again later."
}
```

---

## Updated API Count

**Total APIs: 25** (was 23)

### New Facebook APIs (2)
- `POST /api/auth/register/facebook` - Register/Login with Facebook
- `POST /api/auth/login/facebook` - Login with Facebook

### All Authentication Providers
- **Email**: Registration (3 steps), Login, Password Reset, Password Change
- **Google**: Registration/Login (combined)
- **Facebook**: Registration/Login (combined)

---

## Testing with cURL

### Test Facebook Registration
```bash
curl -X POST http://localhost:5000/api/auth/register/facebook \
  -H "Content-Type: application/json" \
  -d '{
    "facebookToken": "YOUR_FACEBOOK_ACCESS_TOKEN"
  }'
```

### Test Facebook Login
```bash
curl -X POST http://localhost:5000/api/auth/login/facebook \
  -H "Content-Type: application/json" \
  -d '{
    "facebookToken": "YOUR_FACEBOOK_ACCESS_TOKEN"
  }'
```

---

## Notes

- **Facebook Tokens**: Get from Facebook Graph API Explorer or Facebook SDK
- **Token Expiry**: Facebook access tokens typically expire in 1-2 hours
- **Email Required**: Users must grant email permission for registration
- **Provider Locking**: Once registered with one provider, users must use that provider
- **Testing**: Use Facebook's test users for development (Settings → Roles → Test Users)
