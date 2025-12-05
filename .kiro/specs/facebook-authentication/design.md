# Facebook Authentication Design

## Overview

This design extends the existing authentication system to support Facebook OAuth as a third authentication provider alongside email and Google OAuth. The implementation follows the same patterns established for Google OAuth, ensuring consistency and maintainability.

## Architecture

The Facebook authentication feature integrates into the existing layered architecture:

```
┌─────────────────────────────────────────┐
│    API Routes/Controllers               │
│    - /auth/register/facebook            │
│    - /auth/login/facebook               │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│    Auth Service                         │
│    - registerWithFacebook()             │
│    - loginWithFacebook()                │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│    Facebook OAuth Service               │
│    - verifyToken()                      │
│    - getUserProfile()                   │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│    Facebook Graph API                   │
└─────────────────────────────────────────┘
```

## Components and Interfaces

### 1. Facebook OAuth Service

**Responsibilities:**
- Verify Facebook access tokens
- Retrieve user profile data from Facebook
- Handle Facebook API errors
- Manage Facebook API rate limits

**Interface:**
```typescript
interface IFacebookOAuthService {
  verifyToken(accessToken: string): Promise<FacebookProfile>;
  getUserProfile(accessToken: string): Promise<FacebookProfile>;
}

interface FacebookProfile {
  id: string;           // Facebook user ID
  email: string;        // User's email
  first_name: string;   // First name
  last_name: string;    // Last name
  name: string;         // Full name
  picture?: {
    data: {
      url: string;
    }
  };
}
```

### 2. Auth Service Extensions

**New Methods:**
```typescript
interface IAuthService {
  // ... existing methods ...
  registerWithFacebook(facebookToken: string): Promise<AuthResult>;
  loginWithFacebook(facebookToken: string): Promise<AuthResult>;
}
```

### 3. User Model Updates

**Updated User Interface:**
```typescript
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  passwordHash?: string;      // Only for email users
  authProvider: 'email' | 'google' | 'facebook';  // Updated
  googleId?: string;          // Only for Google users
  facebookId?: string;        // Only for Facebook users (NEW)
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}
```

## Data Models

### Updated User Schema

```typescript
const UserSchema = new Schema({
  email: { type: String, required: true, unique: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  phoneNumber: { type: String },
  passwordHash: { type: String },  // Only for email auth
  authProvider: { 
    type: String, 
    enum: ['email', 'google', 'facebook'],  // Updated
    required: true 
  },
  googleId: { type: String, unique: true, sparse: true },
  facebookId: { type: String, unique: true, sparse: true },  // NEW
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  lastLoginAt: { type: Date }
});

// Indexes
UserSchema.index({ email: 1 });
UserSchema.index({ googleId: 1 });
UserSchema.index({ facebookId: 1 });  // NEW
UserSchema.index({ authProvider: 1 });
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After reviewing the requirements, the following properties are identified as unique and non-redundant:

**Property 1: Facebook token verification**
*For any* Facebook access token, the system should verify it with Facebook's Graph API and return user profile data only if the token is valid.
**Validates: Requirements 3.1, 3.2, 3.3**

**Property 2: Facebook user creation with correct authProvider**
*For any* new Facebook registration, the system should create a user account with authProvider set to "facebook" and store the facebookId.
**Validates: Requirements 1.3, 4.1, 4.2**

**Property 3: Facebook existing account detection**
*For any* Facebook OAuth attempt, the system should correctly identify whether an account with that email already exists and check the authProvider.
**Validates: Requirements 1.2, 2.2**

**Property 4: Facebook provider mismatch rejection**
*For any* Facebook authentication attempt, if the email exists but the authProvider is not "facebook", the system should reject the attempt with a clear error message.
**Validates: Requirements 1.5, 2.5, 5.1, 5.2, 5.3, 5.4, 5.5**

**Property 5: Facebook JWT token generation**
*For any* successful Facebook authentication, the system should generate a JWT access token with 24-hour expiry containing user ID, email, and authProvider.
**Validates: Requirements 1.4, 2.3**

**Property 6: Facebook email requirement**
*For any* Facebook profile without an email address, the system should reject the authentication and return an error requesting email permission.
**Validates: Requirements 3.5, 7.2**

**Property 7: Facebook user query by provider**
*For any* user query filtering by authProvider "facebook", the system should return only users who registered via Facebook.
**Validates: Requirements 4.4, 8.2**

**Property 8: Facebook profile immutability**
*For any* Facebook user profile update, the system should maintain the authProvider as "facebook" and preserve the facebookId.
**Validates: Requirements 4.5**

## Error Handling

### Facebook-Specific Error Categories

1. **Invalid Token Errors** (401 Unauthorized)
   - Expired Facebook token
   - Invalid Facebook token
   - Revoked Facebook token

2. **Missing Permission Errors** (400 Bad Request)
   - Email permission not granted
   - Required profile fields missing

3. **Provider Mismatch Errors** (409 Conflict)
   - Email registered with email provider
   - Email registered with Google provider

4. **Facebook API Errors** (503 Service Unavailable)
   - Facebook API down
   - Rate limit exceeded
   - Network timeout

### Error Response Examples

```typescript
// Invalid token
{
  "error": {
    "code": "INVALID_FACEBOOK_TOKEN",
    "message": "Facebook authentication failed. Please try again."
  }
}

// Missing email permission
{
  "error": {
    "code": "FACEBOOK_EMAIL_REQUIRED",
    "message": "Email permission is required. Please grant access to your email address."
  }
}

// Provider mismatch
{
  "error": {
    "code": "PROVIDER_MISMATCH",
    "message": "This email is already registered with Google. Please login with Google."
  }
}
```

## Testing Strategy

### Unit Testing

- Test Facebook token verification with mock responses
- Test profile data extraction from Facebook API
- Test error handling for invalid tokens
- Test provider mismatch detection
- Test user creation with Facebook data

### Property-Based Testing

Using **fast-check** library:

- **Property 1**: Generate random Facebook tokens and verify validation logic
- **Property 2**: Generate random Facebook profiles and verify user creation
- **Property 3**: Generate random email addresses and verify existing account detection
- **Property 4**: Generate random provider combinations and verify mismatch rejection
- **Property 5**: Generate random Facebook authentications and verify JWT generation
- **Property 6**: Generate Facebook profiles with/without email and verify rejection logic
- **Property 7**: Generate random user queries and verify filtering by provider
- **Property 8**: Generate random profile updates and verify immutability

Each test will run a minimum of 100 iterations and be tagged with:
`**Feature: facebook-authentication, Property {number}: {property_text}**`

### Integration Testing

- Complete Facebook registration flow (token → profile → user creation → JWT)
- Complete Facebook login flow (token → user lookup → JWT)
- Provider mismatch scenarios (Facebook token with email/Google account)
- Error scenarios (invalid token, missing email, API failures)

## Implementation Details

### Facebook Graph API Integration

**Endpoint:** `https://graph.facebook.com/v18.0/me`

**Required Permissions:**
- `email` - To retrieve user's email address
- `public_profile` - To retrieve name and profile picture

**API Request:**
```typescript
GET https://graph.facebook.com/v18.0/me?fields=id,email,first_name,last_name,name,picture&access_token={token}
```

**Response:**
```json
{
  "id": "1234567890",
  "email": "user@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "name": "John Doe",
  "picture": {
    "data": {
      "url": "https://..."
    }
  }
}
```

### Environment Configuration

**New Environment Variables:**
```
FACEBOOK_APP_ID=<facebook_app_id>
FACEBOOK_APP_SECRET=<facebook_app_secret>
FACEBOOK_GRAPH_API_VERSION=v18.0
```

### API Endpoints

**New Routes:**
```
POST /api/auth/register/facebook
POST /api/auth/login/facebook
```

**Request Format:**
```json
{
  "facebookToken": "EAABwzLixnjYBO..."
}
```

**Response Format:**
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
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

## Security Considerations

### Token Verification
- Always verify Facebook tokens server-side
- Never trust client-provided profile data
- Validate token expiry and permissions

### Rate Limiting
- Apply same rate limiting as other auth endpoints
- Handle Facebook API rate limits gracefully
- Implement exponential backoff for retries

### Data Privacy
- Only request necessary Facebook permissions
- Store minimal Facebook data (ID, email, name)
- Comply with Facebook Platform Policy
- Provide clear privacy policy to users

### Provider Isolation
- Maintain strict separation between providers
- Prevent cross-provider account takeover
- Validate authProvider on every authentication

## Migration Strategy

### Database Migration

1. Add `facebookId` field to User model
2. Update `authProvider` enum to include "facebook"
3. Create index on `facebookId` field
4. No data migration needed (new field)

### Backward Compatibility

- Existing email and Google users unaffected
- All existing APIs remain functional
- New endpoints are additive only
- No breaking changes to existing code

## Deployment Checklist

- [ ] Create Facebook App in Facebook Developers Console
- [ ] Configure OAuth redirect URLs
- [ ] Add Facebook App ID and Secret to environment variables
- [ ] Deploy updated User model with facebookId field
- [ ] Deploy Facebook OAuth service
- [ ] Deploy updated auth service and controllers
- [ ] Deploy new API routes
- [ ] Update frontend to include Facebook login button
- [ ] Test Facebook OAuth flow end-to-end
- [ ] Monitor Facebook API usage and rate limits
- [ ] Update API documentation
- [ ] Update user-facing documentation

## Future Enhancements

1. **Profile Picture Sync**
   - Store Facebook profile picture URL
   - Update picture when user logs in
   - Provide option to use Facebook picture

2. **Friend Connections**
   - Import Facebook friends who use the app
   - Social features based on Facebook connections

3. **Facebook Login Analytics**
   - Track Facebook login success/failure rates
   - Monitor Facebook API performance
   - Analyze user preferences for auth providers

4. **Account Linking**
   - Allow users to link Facebook to existing email account
   - Provide unified profile across providers
   - Enable switching between providers
