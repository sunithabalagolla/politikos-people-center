# User Authentication System Design

## Overview

The User Authentication System provides secure user registration and login functionality for the PPC website using two authentication methods: email-based registration with OTP verification and Google OAuth. The system is built with a focus on security, maintainability, and user experience, implementing JWT-based session management and comprehensive input validation.

## Architecture

The system follows a layered architecture pattern:

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│  (API Routes/Controllers)               │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Service Layer                   │
│  (Business Logic)                       │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Data Access Layer               │
│  (Repositories/Models)                  │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Database Layer                  │
│  (PostgreSQL/MongoDB)                   │
└─────────────────────────────────────────┘
```

### Key Architectural Decisions

1. **Separation of Concerns**: Clear boundaries between API routes, business logic, and data access
2. **Dependency Injection**: Services and repositories are injected to enable testing and flexibility
3. **Stateless Authentication**: JWT tokens for scalable session management
4. **Provider Pattern**: Unified interface for multiple authentication providers (email, Google)

## Components and Interfaces

### 1. Authentication Service

**Responsibilities:**
- Coordinate authentication flows
- Validate user credentials
- Generate and validate JWT tokens
- Manage authentication state

**Interface:**
```typescript
interface IAuthService {
  registerWithEmail(data: EmailRegistrationData): Promise<{ otpSent: boolean }>;
  verifyOTP(email: string, otp: string): Promise<{ verified: boolean }>;
  completeEmailRegistration(email: string, password: string): Promise<User>;
  registerWithGoogle(googleToken: string): Promise<AuthResult>;
  loginWithEmail(email: string, password: string, rememberMe: boolean): Promise<AuthResult>;
  loginWithGoogle(googleToken: string): Promise<AuthResult>;
  logout(userId: string, token: string): Promise<void>;
  refreshToken(refreshToken: string): Promise<AuthResult>;
}
```

### 2. OTP Service

**Responsibilities:**
- Generate secure OTPs
- Store and validate OTPs
- Manage OTP expiry and rate limiting
- Send OTP emails

**Interface:**
```typescript
interface IOTPService {
  generateOTP(email: string): Promise<string>;
  validateOTP(email: string, otp: string): Promise<boolean>;
  resendOTP(email: string): Promise<void>;
  invalidateOTP(email: string): Promise<void>;
}
```

### 3. Password Service

**Responsibilities:**
- Hash passwords securely
- Validate password strength
- Compare passwords
- Handle password reset flows

**Interface:**
```typescript
interface IPasswordService {
  hashPassword(password: string): Promise<string>;
  comparePassword(password: string, hash: string): Promise<boolean>;
  validatePasswordStrength(password: string): ValidationResult;
  initiatePasswordReset(email: string): Promise<void>;
  resetPassword(email: string, otp: string, newPassword: string): Promise<void>;
  changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void>;
}
```

### 4. Token Service

**Responsibilities:**
- Generate JWT access and refresh tokens
- Validate token signatures and expiry
- Manage token blacklist for logout
- Extract user data from tokens

**Interface:**
```typescript
interface ITokenService {
  generateAccessToken(user: User): string;
  generateRefreshToken(user: User): string;
  validateToken(token: string): TokenPayload | null;
  blacklistToken(token: string): Promise<void>;
  isTokenBlacklisted(token: string): Promise<boolean>;
}
```

### 5. User Repository

**Responsibilities:**
- CRUD operations for users
- Query users by email, ID, or provider
- Update user authentication data

**Interface:**
```typescript
interface IUserRepository {
  create(userData: CreateUserData): Promise<User>;
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  updatePassword(userId: string, passwordHash: string): Promise<void>;
  delete(userId: string): Promise<void>;
}
```

### 6. Google OAuth Provider

**Responsibilities:**
- Handle Google OAuth flow
- Verify Google tokens
- Extract user profile data

**Interface:**
```typescript
interface IGoogleOAuthProvider {
  getAuthUrl(): string;
  verifyToken(token: string): Promise<GoogleProfile>;
  exchangeCodeForToken(code: string): Promise<string>;
}
```

### 7. Email Service

**Responsibilities:**
- Send OTP emails
- Send password reset emails
- Format email templates

**Interface:**
```typescript
interface IEmailService {
  sendOTP(email: string, otp: string): Promise<void>;
  sendPasswordResetOTP(email: string, otp: string): Promise<void>;
  sendWelcomeEmail(email: string, name: string): Promise<void>;
}
```

### 8. Validation Service

**Responsibilities:**
- Validate and sanitize user inputs
- Check email format
- Validate phone numbers
- Rate limiting

**Interface:**
```typescript
interface IValidationService {
  validateEmail(email: string): ValidationResult;
  validatePhoneNumber(phone: string): ValidationResult;
  sanitizeInput(input: string): string;
  checkRateLimit(ip: string): Promise<boolean>;
}
```

## Data Models

### User Model

```typescript
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  passwordHash?: string;  // Only for email users
  authProvider: 'email' | 'google';
  googleId?: string;      // Only for Google users
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}
```

### OTP Record Model

```typescript
interface OTPRecord {
  email: string;
  otp: string;
  expiresAt: Date;
  attempts: number;
  createdAt: Date;
}
```

### Token Blacklist Model

```typescript
interface BlacklistedToken {
  token: string;
  userId: string;
  blacklistedAt: Date;
  expiresAt: Date;
}
```

### Rate Limit Model

```typescript
interface RateLimit {
  ip: string;
  endpoint: string;
  requestCount: number;
  windowStart: Date;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property Reflection

After reviewing all testable properties from the prework analysis, I've identified several areas of redundancy:

1. **JWT Generation Properties**: Properties 3.3, 4.3, and 9.1 all test JWT generation with 24-hour expiry - these can be consolidated
2. **Refresh Token Properties**: Properties 3.5 and 9.2 are identical - one is redundant
3. **Token Invalidation Properties**: Properties 9.5 and 10.1 are identical - one is redundant
4. **Provider Mismatch Properties**: Properties 3.2 and 4.5 test similar provider mismatch scenarios - can be combined
5. **OTP Format Properties**: Properties 1.2, 5.3, and 7.1 all test 6-digit OTP generation - can be consolidated
6. **Password Hashing Properties**: Properties 1.5 and 8.5 both test bcrypt hashing - can be consolidated

After consolidation, we have the following unique, non-redundant properties:

### Correctness Properties

**Property 1: Registration input validation**
*For any* registration data, the system should correctly validate that all required fields (firstName, lastName, email) are present and properly formatted, and optional fields (phoneNumber) are validated when present.
**Validates: Requirements 1.1**

**Property 2: OTP format consistency**
*For any* OTP generation request (registration, password reset), the system should always generate a 6-digit numeric code with a 5-minute expiry timestamp.
**Validates: Requirements 1.2, 5.3, 7.1**

**Property 3: OTP validation correctness**
*For any* email and OTP combination, the system should return true only when the OTP matches the stored value for that email and has not expired.
**Validates: Requirements 1.3**

**Property 4: Password hashing with bcrypt**
*For any* password being stored (registration, password change, password reset), the system should hash it using bcrypt with minimum 10 salt rounds before database storage.
**Validates: Requirements 1.5, 8.5**

**Property 5: User creation with correct authProvider**
*For any* new user registration, the system should create a user account with authProvider set to "email" for email registrations and "google" for Google registrations.
**Validates: Requirements 2.3**

**Property 6: Existing account detection**
*For any* Google OAuth attempt, the system should correctly identify whether an account with that email already exists and check the authProvider.
**Validates: Requirements 2.2**

**Property 7: Provider mismatch rejection**
*For any* authentication attempt, if the email exists but the authProvider doesn't match the authentication method (email user trying Google login or vice versa), the system should reject the attempt.
**Validates: Requirements 2.5, 3.2, 4.5, 5.2**

**Property 8: JWT token generation**
*For any* successful authentication (email or Google), the system should generate a JWT access token with 24-hour expiry containing user ID and email.
**Validates: Requirements 3.3, 4.3, 9.1**

**Property 9: Refresh token generation**
*For any* authentication with "Remember Me" selected, the system should generate a refresh token with 7-day expiry.
**Validates: Requirements 3.5, 9.2**

**Property 10: Authentication failure for incorrect credentials**
*For any* login attempt with incorrect password, the system should reject the authentication without revealing whether the email exists.
**Validates: Requirements 3.4, 12.2**

**Property 11: JWT validation**
*For any* protected endpoint request, the system should validate the JWT token signature and expiry, rejecting expired or invalid tokens.
**Validates: Requirements 9.3, 9.4**

**Property 12: Token blacklisting on logout**
*For any* logout request, the system should add the token to a blacklist and reject subsequent requests using that token.
**Validates: Requirements 9.5, 10.1, 10.4**

**Property 13: Graceful logout with invalid tokens**
*For any* logout request with an invalid or expired token, the system should complete the logout process without throwing errors.
**Validates: Requirements 10.5**

**Property 14: Password reset eligibility**
*For any* password reset request, the system should only allow it if the email exists and authProvider is "email".
**Validates: Requirements 5.1**

**Property 15: Session invalidation on password reset**
*For any* successful password reset, the system should invalidate all existing sessions for that user.
**Validates: Requirements 5.5**

**Property 16: Password change validation**
*For any* password change request, the system should verify the current password is correct before allowing the change.
**Validates: Requirements 6.2**

**Property 17: Password confirmation matching**
*For any* password change or creation, if a confirmation field is provided, the system should reject the request if password and confirmation don't match.
**Validates: Requirements 6.4**

**Property 18: Session maintenance on password change**
*For any* password change from profile, the system should maintain the current session (not log the user out).
**Validates: Requirements 6.5**

**Property 19: OTP resend rate limiting**
*For any* OTP resend request, the system should enforce a 30-second cooldown period before generating a new OTP.
**Validates: Requirements 7.2**

**Property 20: OTP attempt limiting**
*For any* series of OTP verification attempts, the system should allow up to 3 incorrect attempts before locking the verification.
**Validates: Requirements 7.3**

**Property 21: OTP expiry enforcement**
*For any* OTP verification attempt, the system should reject OTPs that are older than 5 minutes.
**Validates: Requirements 7.4**

**Property 22: OTP cleanup on success**
*For any* successful OTP verification, the system should delete the OTP record from the database.
**Validates: Requirements 7.5**

**Property 23: Password length validation**
*For any* password creation or change, the system should require at least 8 characters.
**Validates: Requirements 8.1**

**Property 24: Password complexity validation**
*For any* password creation or change, the system should require at least one uppercase letter, one numeric digit, and one special character.
**Validates: Requirements 8.2, 8.3, 8.4**

**Property 25: Input sanitization**
*For any* user input, the system should sanitize it to remove potentially malicious content before processing.
**Validates: Requirements 11.1**

**Property 26: Email format validation**
*For any* email input, the system should validate it matches standard email patterns.
**Validates: Requirements 11.2**

**Property 27: Phone number format validation**
*For any* phone number input, the system should accept international formats with optional country codes.
**Validates: Requirements 11.3**

**Property 28: Rate limiting enforcement**
*For any* IP address, the system should limit authentication requests to 100 per 15-minute window.
**Validates: Requirements 11.5**

## Error Handling

### Error Categories

1. **Validation Errors** (400 Bad Request)
   - Invalid email format
   - Weak password
   - Missing required fields
   - Invalid phone number format

2. **Authentication Errors** (401 Unauthorized)
   - Invalid credentials
   - Expired token
   - Blacklisted token
   - Provider mismatch

3. **Authorization Errors** (403 Forbidden)
   - Rate limit exceeded
   - OTP attempts exceeded
   - Account locked

4. **Not Found Errors** (404 Not Found)
   - User not found
   - Resource not found

5. **Conflict Errors** (409 Conflict)
   - Email already registered
   - Duplicate registration attempt

6. **Server Errors** (500 Internal Server Error)
   - Database connection failure
   - Email service failure
   - Unexpected errors

### Error Response Format

```typescript
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}
```

### Security Considerations

1. **Generic Error Messages**: Never reveal whether an email exists in the system
2. **No Stack Traces**: Never expose stack traces or internal error details to clients
3. **Logging**: Log all errors server-side with full context for debugging
4. **Rate Limiting**: Apply rate limiting to prevent brute force attacks

## Testing Strategy

### Unit Testing

Unit tests will verify specific examples, edge cases, and error conditions:

- **Service Layer Tests**: Test individual service methods with specific inputs
- **Repository Tests**: Test database operations with mock data
- **Validation Tests**: Test input validation with edge cases (empty strings, special characters, etc.)
- **Error Handling Tests**: Test error scenarios and error message formatting

Example unit tests:
- Test OTP generation creates exactly 6 digits
- Test password hashing with a known password
- Test JWT token decoding with a specific token
- Test email validation with invalid formats
- Test rate limiting with exactly 100 requests

### Property-Based Testing

Property-based tests will verify universal properties across all inputs using **fast-check** (JavaScript/TypeScript property-based testing library).

Each property-based test will:
- Run a minimum of 100 iterations with randomly generated inputs
- Be tagged with a comment referencing the correctness property from this design document
- Use the format: `**Feature: user-authentication, Property {number}: {property_text}**`
- Each correctness property will be implemented by a SINGLE property-based test

Example property-based tests:
- Generate random passwords and verify all are hashed with bcrypt
- Generate random registration data and verify validation logic
- Generate random JWT tokens and verify validation behavior
- Generate random OTP attempts and verify attempt counting
- Generate random authentication requests and verify rate limiting

### Integration Testing

Integration tests will verify component interactions:
- Complete registration flow (email → OTP → password → user creation)
- Complete login flow (credentials → JWT generation)
- Password reset flow (request → OTP → new password)
- Google OAuth flow (token → user lookup → JWT generation)

### Test Coverage Goals

- Unit test coverage: 80%+ for service and repository layers
- Property-based tests: One test per correctness property (28 properties)
- Integration tests: Cover all major user flows (4-6 flows)

## Security Considerations

### Password Security
- Bcrypt hashing with minimum 10 salt rounds
- Strong password requirements enforced
- No password storage in logs or error messages

### Token Security
- JWT tokens signed with secure secret
- Short-lived access tokens (24 hours)
- Refresh tokens for extended sessions
- Token blacklisting on logout

### OTP Security
- 6-digit numeric codes (1 million combinations)
- 5-minute expiry window
- 30-second resend cooldown
- 3-attempt limit before lockout
- Secure random generation

### Rate Limiting
- 100 requests per 15 minutes per IP
- Prevents brute force attacks
- Applied to all authentication endpoints

### Input Validation
- All inputs sanitized before processing
- Email and phone format validation
- Protection against injection attacks
- CORS configuration for allowed origins

### OAuth Security
- Google OAuth tokens verified server-side
- State parameter for CSRF protection
- Secure token exchange flow

## Performance Considerations

### Database Optimization
- Indexes on email field for fast lookups
- Indexes on token fields for blacklist checks
- TTL indexes for OTP and rate limit cleanup

### Caching Strategy
- Cache user data after authentication
- Cache rate limit counters in Redis
- Cache blacklisted tokens in Redis

### Scalability
- Stateless JWT authentication enables horizontal scaling
- Redis for distributed rate limiting and caching
- Database connection pooling

## Deployment Considerations

### Environment Variables
```
DATABASE_URL=<database_connection_string>
JWT_SECRET=<secure_random_secret>
JWT_EXPIRY=24h
REFRESH_TOKEN_EXPIRY=7d
GOOGLE_CLIENT_ID=<google_oauth_client_id>
GOOGLE_CLIENT_SECRET=<google_oauth_client_secret>
EMAIL_SERVICE_API_KEY=<email_service_key>
RATE_LIMIT_WINDOW=15m
RATE_LIMIT_MAX_REQUESTS=100
OTP_EXPIRY=5m
OTP_RESEND_COOLDOWN=30s
BCRYPT_SALT_ROUNDS=10
```

### Database Migrations
- User table with indexes
- OTP records table with TTL
- Token blacklist table with TTL
- Rate limit table with TTL

### Monitoring and Logging
- Log all authentication attempts
- Monitor rate limit violations
- Track OTP generation and validation
- Alert on unusual patterns (high failure rates)

## Future Enhancements

1. **Multi-Factor Authentication (MFA)**
   - TOTP-based 2FA
   - SMS-based verification
   - Backup codes

2. **Social Login Providers**
   - Facebook OAuth
   - GitHub OAuth
   - Apple Sign In

3. **Account Recovery**
   - Security questions
   - Backup email
   - Account recovery codes

4. **Session Management**
   - View active sessions
   - Revoke specific sessions
   - Device tracking

5. **Advanced Security**
   - Biometric authentication
   - Risk-based authentication
   - Anomaly detection
