
# Implementation Plan

- [x] 1. Set up backend project structure and dependencies

  - Initialize Node.js project with TypeScript
  - Install Express.js 4.18+, @types/express
  - Install MongoDB/Mongoose 7.x+, @types/mongoose
  - Install bcrypt, @types/bcrypt for password hashing
  - Install jsonwebtoken, @types/jsonwebtoken for JWT
  - Install googleapis for Google OAuth
  - Install nodemailer or email service client for OTP emails
  - Install fast-check for property-based testing
  - Install dotenv for environment variables
  - Install cors, @types/cors
  - Install express-validator for input validation
  - Configure TypeScript with strict mode (tsconfig.json)
  - Set up testing framework (Jest or Vitest with TypeScript support)
  - Create backend directory structure: src/models, src/services, src/repositories, src/routes, src/middleware, src/utils, src/config, src/types
  - Create separate folders: server/ and client/ (monorepo structure)
  - Set up nodemon for development
  - _Requirements: All_

- [x] 2. Set up MongoDB connection and configuration


  - [x] 2.1 Create database connection utility

    - Configure MongoDB connection with Mongoose
    - Set up connection error handling and retry logic
    - Create database configuration file in src/config/database.ts
    - Add connection pooling configuration
    - _Requirements: All_




- [x] 3. Implement Mongoose models and schemas

  - [x] 3.1 Create User model with Mongoose schema

    - Define User TypeScript interface in src/types/user.types.ts
    - Create Mongoose schema in src/models/User.model.ts
    - Add fields: email, firstName, lastName, phoneNumber, passwordHash, authProvider, googleId, createdAt, updatedAt, lastLoginAt
    - Add unique index on email field
    - Add compound index on email + authProvider

    - Add schema validation rules
    - _Requirements: 1.1, 2.3_
  

  - [x] 3.2 Create OTP record model with Mongoose schema



    - Define OTPRecord TypeScript interface in src/types/otp.types.ts
    - Create Mongoose schema in src/models/OTP.model.ts
    - Add fields: email, otp, expiresAt, attempts, createdAt, lastAttemptAt

    - Add TTL index on expiresAt field (automatic expiry after 5 minutes)
    - Add index on email field
    - _Requirements: 7.1_




  
  - [ ] 3.3 Create token blacklist model with Mongoose schema
    - Define BlacklistedToken TypeScript interface in src/types/token.types.ts
    - Create Mongoose schema in src/models/BlacklistedToken.model.ts

    - Add fields: token, userId, blacklistedAt, expiresAt

    - Add TTL index on expiresAt field
    - Add index on token field for fast lookups

    - _Requirements: 9.5_
  
  - [x] 3.4 Create rate limit model with Mongoose schema


    - Define RateLimit TypeScript interface in src/types/rateLimit.types.ts

    - Create Mongoose schema in src/models/RateLimit.model.ts
    - Add fields: ip, endpoint, requestCount, windowStart, expiresAt
    - Add TTL index on expiresAt field (15 minutes)

    - Add compound index on ip + endpoint
    - _Requirements: 11.5_
  
  - [x] 3.5 Create Admin model with Mongoose schema



    - Define Admin TypeScript interface in src/types/admin.types.ts
    - Create Mongoose schema in src/models/Admin.model.ts
    - Add fields: email, passwordHash, role (super_admin, admin), permissions, createdAt, updatedAt, lastLoginAt
    - Add unique index on email field
    - Add default permissions based on role
    - _Requirements: Admin functionality_


- [x] 4. Implement validation service

  - [x] 4.1 Create input validation and sanitization functions

    - Create src/services/validation.service.ts
    - Implement sanitizeInput function to remove malicious content (XSS protection)
    - Create validateEmail function with regex pattern matching
    - Create validatePhoneNumber function supporting international formats
    - Create validateName function for firstName/lastName
    - Export ValidationResult type
    - _Requirements: 11.1, 11.2, 11.3_
  
  - [ ]* 4.2 Write property test for input sanitization
    - **Feature: user-authentication, Property 25: Input sanitization**
    - **Validates: Requirements 11.1**
  
  - [ ]* 4.3 Write property test for email validation
    - **Feature: user-authentication, Property 26: Email format validation**
    - **Validates: Requirements 11.2**
  
  - [ ]* 4.4 Write property test for phone validation
    - **Feature: user-authentication, Property 27: Phone number format validation**
    - **Validates: Requirements 11.3**
  
  - [ ]* 4.5 Write property test for registration input validation
    - **Feature: user-authentication, Property 1: Registration input validation**
    - **Validates: Requirements 1.1**


- [x] 5. Implement password service


  - [x] 5.1 Create password hashing and comparison functions

    - Create src/services/password.service.ts
    - Implement hashPassword using bcrypt with 10+ salt rounds
    - Implement comparePassword for verification
    - Add error handling for bcrypt operations
    - _Requirements: 1.5, 8.5_
  
  - [x] 5.2 Create password strength validation

    - Implement validatePasswordStrength checking length (8+ chars)
    - Check for at least one uppercase letter
    - Check for at least one numeric digit
    - Check for at least one special character
    - Return detailed ValidationResult with specific error messages
    - _Requirements: 8.1, 8.2, 8.3, 8.4_
  
  - [ ]* 5.3 Write property test for password hashing
    - **Feature: user-authentication, Property 4: Password hashing with bcrypt**
    - **Validates: Requirements 1.5, 8.5**
  
  - [ ]* 5.4 Write property test for password length validation
    - **Feature: user-authentication, Property 23: Password length validation**
    - **Validates: Requirements 8.1**
  
  - [ ]* 5.5 Write property test for password complexity validation
    - **Feature: user-authentication, Property 24: Password complexity validation**
    - **Validates: Requirements 8.2, 8.3, 8.4**

- [x] 6. Implement OTP service








  - [x] 6.1 Create OTP generation and storage


    - Create src/services/otp.service.ts
    - Implement generateOTP creating 6-digit numeric codes using crypto.randomInt

    - Store OTP in database with email, expiry timestamp (5 minutes), and attempt counter

    - Return OTP for email sending
    - _Requirements: 1.2, 7.1_


  
  - [ ] 6.2 Create OTP validation logic
    - Implement validateOTP checking code match, expiry, and attempt limit
    - Increment attempt counter on failure

    - Lock verification after 3 failed attempts

    - Delete OTP record on successful validation
    - Return detailed error messages for different failure scenarios



    - _Requirements: 1.3, 7.3, 7.4, 7.5_
  
  - [ ] 6.3 Implement OTP resend with rate limiting
    - Implement resendOTP checking 30-second cooldown
    - Invalidate previous OTP when generating new one
    - Reset attempt counter on resend
    - _Requirements: 7.2_
  
  - [ ]* 6.4 Write property test for OTP format
    - **Feature: user-authentication, Property 2: OTP format consistency**
    - **Validates: Requirements 1.2, 5.3, 7.1**
  
  - [ ]* 6.5 Write property test for OTP validation
    - **Feature: user-authentication, Property 3: OTP validation correctness**
    - **Validates: Requirements 1.3**
  
  - [ ]* 6.6 Write property test for OTP resend rate limiting
    - **Feature: user-authentication, Property 19: OTP resend rate limiting**
    - **Validates: Requirements 7.2**
  
  - [ ]* 6.7 Write property test for OTP attempt limiting
    - **Feature: user-authentication, Property 20: OTP attempt limiting**
    - **Validates: Requirements 7.3**
  
  - [ ]* 6.8 Write property test for OTP expiry
    - **Feature: user-authentication, Property 21: OTP expiry enforcement**
    - **Validates: Requirements 7.4**
  
  - [ ]* 6.9 Write property test for OTP cleanup
    - **Feature: user-authentication, Property 22: OTP cleanup on success**
    - **Validates: Requirements 7.5**

- [x] 7. Implement token service



  - [x] 7.1 Create JWT token generation

    - Create src/services/token.service.ts

    - Implement generateAccessToken with 24-hour expiry
    - Implement generateRefreshToken with 7-day expiry
    - Include user ID, email, and authProvider in token payload

    - Use environment variable for JWT secret
    - _Requirements: 3.3, 9.1, 9.2_
  



  - [x] 7.2 Create JWT token validation

    - Implement validateToken checking signature and expiry
    - Extract and return token payload (TokenPayload type)
    - Handle expired tokens gracefully
    - Handle invalid/malformed tokens
    - _Requirements: 9.3, 9.4_

  
  - [x] 7.3 Implement token blacklisting

    - Implement blacklistToken adding to BlacklistedToken collection
    - Implement isTokenBlacklisted for checking
    - Set expiry time matching token expiry for automatic cleanup
    - _Requirements: 9.5, 10.1_
  
  - [ ]* 7.4 Write property test for JWT generation
    - **Feature: user-authentication, Property 8: JWT token generation**
    - **Validates: Requirements 3.3, 4.3, 9.1**
  
  - [ ]* 7.5 Write property test for refresh token generation
    - **Feature: user-authentication, Property 9: Refresh token generation**
    - **Validates: Requirements 3.5, 9.2**
  
  - [ ]* 7.6 Write property test for JWT validation
    - **Feature: user-authentication, Property 11: JWT validation**
    - **Validates: Requirements 9.3, 9.4**
  




  - [ ]* 7.7 Write property test for token blacklisting
    - **Feature: user-authentication, Property 12: Token blacklisting on logout**
    - **Validates: Requirements 9.5, 10.1, 10.4**

- [x] 8. Implement user repository


  - [x] 8.1 Create user CRUD operations

    - Create src/repositories/user.repository.ts
    - Implement createUser with validation
    - Implement findByEmail for lookups
    - Implement findById for authenticated requests
    - Implement updatePassword for password changes
    - Implement updateLastLogin for tracking
    - Add proper error handling
    - _Requirements: 1.5, 2.3_

  
  - [ ]* 8.2 Write unit tests for user repository
    - Test user creation with email and Google providers
    - Test findByEmail with existing and non-existing emails
    - Test updatePassword operation
    - Test duplicate email handling
    - _Requirements: 1.5, 2.3_

- [x] 9. Implement email service


  - [x] 9.1 Create email sending functions

    - Create src/services/email.service.ts
    - Implement sendOTP with HTML email template
    - Implement sendPasswordResetOTP with HTML template
    - Implement sendWelcomeEmail with HTML template
    - Configure nodemailer or email service client (SendGrid, AWS SES, etc.)
    - Add email templates in src/templates/email/
    - Handle email sending errors gracefully
    - _Requirements: 1.2, 5.3_
  
  - [ ]* 9.2 Write unit tests for email service
    - Test email formatting and content
    - Mock email service API calls
    - Test error handling




    - _Requirements: 1.2, 5.3_

- [x] 10. Implement Google OAuth provider





  - [x] 10.1 Create Google OAuth integration

    - Create src/services/googleOAuth.service.ts
    - Implement getAuthUrl for OAuth flow initiation
    - Implement verifyToken for Google token verification using googleapis
    - Implement exchangeCodeForToken for authorization code exchange
    - Extract user profile data (name, email, googleId)
    - Handle Google API errors
    - _Requirements: 2.1, 4.1_
  

  - [ ]* 10.2 Write unit tests for Google OAuth
    - Test token verification with mock Google responses
    - Test profile data extraction
    - Test error handling for invalid tokens
    - _Requirements: 2.1, 4.1_

- [x] 11. Implement rate limiting middleware


  - [x] 11.1 Create rate limiting logic

    - Create src/middleware/rateLimit.middleware.ts
    - Track requests per IP address using RateLimit model
    - Implement 100 requests per 15-minute window
    - Return 429 Too Many Requests with Retry-After header when limit exceeded
    - Clean up expired rate limit records
    - _Requirements: 11.5_
  
  - [ ]* 11.2 Write property test for rate limiting
    - **Feature: user-authentication, Property 28: Rate limiting enforcement**



    - **Validates: Requirements 11.5**

- [x] 12. Implement authentication service

  - [x] 12.1 Create email registration flow

    - Create src/services/auth.service.ts
    - Implement registerWithEmail validating inputs using validation service
    - Check if email already exists

    - Generate and send OTP using OTP service
    - Return success response
    - _Requirements: 1.1, 1.2_
  

  - [ ] 12.2 Create OTP verification and registration completion
    - Implement verifyOTP checking code validity using OTP service
    - Implement completeEmailRegistration creating user with hashed password
    - Set authProvider to "email"
    - Generate JWT tokens
    - Send welcome email
    - _Requirements: 1.3, 1.4, 1.5_

  
  - [ ]* 12.3 Write property test for user creation with authProvider
    - **Feature: user-authentication, Property 5: User creation with correct authProvider**
    - **Validates: Requirements 2.3**

  
  - [ ] 12.4 Create Google registration flow
    - Implement registerWithGoogle verifying Google token
    - Check for existing account by email
    - Handle provider mismatch (email already registered with email provider)
    - Create new user with Google profile data and authProvider "google"
    - Generate JWT tokens
    - Send welcome email
    - _Requirements: 2.1, 2.2, 2.3, 2.5_
  
  - [x]* 12.5 Write property test for existing account detection


    - **Feature: user-authentication, Property 6: Existing account detection**
    - **Validates: Requirements 2.2**

  
  - [ ]* 12.6 Write property test for provider mismatch rejection
    - **Feature: user-authentication, Property 7: Provider mismatch rejection**
    - **Validates: Requirements 2.5, 3.2, 4.5, 5.2**

- [x] 13. Implement login flows

  - [x] 13.1 Create email login

    - Implement loginWithEmail in auth.service.ts
    - Validate credentials using validation service
    - Check email exists and authProvider is "email"
    - Verify password using password service
    - Generate JWT access token and optional refresh token
    - Update lastLoginAt timestamp

    - Return generic error for incorrect credentials (don't reveal if email exists)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_
  
  - [ ]* 13.2 Write property test for authentication failure
    - **Feature: user-authentication, Property 10: Authentication failure for incorrect credentials**




    - **Validates: Requirements 3.4, 12.2**
  

  - [x] 13.3 Create Google login

    - Implement loginWithGoogle verifying Google token
    - Check account exists with matching authProvider
    - Handle provider mismatch (email registered with email provider)
    - Handle non-existent accounts (redirect to registration)
    - Generate JWT tokens on success
    - Update lastLoginAt timestamp

    - _Requirements: 4.1, 4.2, 4.3, 4.5_

- [x] 14. Implement password reset flow

  - [x] 14.1 Create password reset request

    - Implement initiatePasswordReset in auth.service.ts
    - Check email exists and authProvider is "email"
    - Reject Google users attempting password reset
    - Generate and send OTP for valid requests
    - _Requirements: 5.1, 5.2, 5.3_

  

  - [ ]* 14.2 Write property test for password reset eligibility
    - **Feature: user-authentication, Property 14: Password reset eligibility**
    - **Validates: Requirements 5.1**

  
  - [x] 14.3 Create password reset completion

    - Implement resetPassword verifying OTP
    - Validate new password strength
    - Hash and store new password
    - Blacklist all existing tokens for the user (invalidate sessions)
    - _Requirements: 5.4, 5.5_
  
  - [ ]* 14.4 Write property test for session invalidation on reset
    - **Feature: user-authentication, Property 15: Session invalidation on password reset**
    - **Validates: Requirements 5.5**

- [x] 15. Implement password change from profile

  - [x] 15.1 Create password change logic

    - Implement changePassword in auth.service.ts for authenticated users
    - Verify current password is correct


    - Validate new password strength

    - Check password and confirmation match
    - Hash and store new password
    - Maintain current session (don't logout or blacklist current token)
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_
  
  - [ ]* 15.2 Write property test for password change validation
    - **Feature: user-authentication, Property 16: Password change validation**
    - **Validates: Requirements 6.2**





  
  - [ ]* 15.3 Write property test for password confirmation matching
    - **Feature: user-authentication, Property 17: Password confirmation matching**
    - **Validates: Requirements 6.4**
  
  - [x]* 15.4 Write property test for session maintenance


    - **Feature: user-authentication, Property 18: Session maintenance on password change**
    - **Validates: Requirements 6.5**

- [x] 16. Implement logout functionality

  - [x] 16.1 Create logout logic

    - Implement logout in auth.service.ts


    - Add token to blacklist using token service
    - Handle invalid/expired tokens gracefully (don't throw errors)
    - Return success response
    - _Requirements: 10.1, 10.5_
  
  - [ ]* 16.2 Write property test for graceful logout
    - **Feature: user-authentication, Property 13: Graceful logout with invalid tokens**
    - **Validates: Requirements 10.5**

- [ ] 17. Implement admin authentication service
  - [x] 17.1 Create admin login functionality

    - Create src/services/admin.service.ts
    - Implement adminLogin with email and password
    - Verify admin credentials
    - Generate JWT with admin role in payload
    - Update lastLoginAt timestamp
    - _Requirements: Admin functionality_
  
  - [x] 17.2 Create admin user management functions

    - Implement getAllUsers with pagination
    - Implement getUserById for viewing user details
    - Implement updateUser for editing user information
    - Implement deleteUser for removing users
    - Implement searchUsers by email or name
    - _Requirements: Admin functionality_
  
  - [x] 17.3 Create admin analytics functions

    - Implement getUserStats (total users, email vs Google users, etc.)
    - Implement getAuthenticationLogs (recent logins, failed attempts)
    - Implement getActiveUsers (users logged in within timeframe)
    - _Requirements: Admin functionality_

- [-] 18. Create API routes and controllers


  - [x] 18.1 Create registration endpoints

    - Create src/routes/auth.routes.ts
    - Create src/controllers/auth.controller.ts
    - POST /api/auth/register/email - initiate email registration
    - POST /api/auth/register/verify-otp - verify OTP and complete registration
    - POST /api/auth/register/google - Google OAuth registration
    - POST /api/auth/otp/resend - resend OTP
    - Add request validation middleware
    - _Requirements: 1.1, 1.2, 1.3, 2.1_
  

  - [x] 18.2 Create login endpoints

    - POST /api/auth/login/email - email/password login
    - POST /api/auth/login/google - Google OAuth login
    - POST /api/auth/refresh - refresh access token using refresh token
    - Add request validation middleware
    - _Requirements: 3.1, 4.1_

  
  - [x] 18.3 Create password management endpoints

    - POST /api/auth/password/reset-request - initiate password reset
    - POST /api/auth/password/reset-complete - complete password reset with OTP
    - POST /api/auth/password/change - change password from profile (requires authentication)
    - Add authentication middleware for password change

    - _Requirements: 5.1, 5.3, 6.1_
  
  - [x] 18.4 Create logout endpoint

    - POST /api/auth/logout - logout and blacklist token

    - Add authentication middleware
    - _Requirements: 10.1_
  
  - [x] 18.5 Create user profile endpoints

    - GET /api/auth/me - get current user profile

    - PUT /api/auth/me - update current user profile
    - Add authentication middleware
    - _Requirements: User profile management_
  
  - [x] 18.6 Create admin endpoints

    - Create src/routes/admin.routes.ts
    - Create src/controllers/admin.controller.ts
    - POST /api/admin/login - admin login
    - GET /api/admin/users - get all users with pagination
    - GET /api/admin/users/:id - get user by ID
    - PUT /api/admin/users/:id - update user
    - DELETE /api/admin/users/:id - delete user
    - GET /api/admin/users/search - search users
    - GET /api/admin/stats - get user statistics
    - GET /api/admin/logs - get authentication logs
    - Add admin authentication middleware
    - _Requirements: Admin functionality_

- [x] 19. Create authentication middleware



  - [x] 19.1 Create JWT authentication middleware


    - Create src/middleware/auth.middleware.ts
    - Extract JWT from Authorization header (Bearer token)
    - Validate token using token service
    - Check if token is blacklisted
    - Attach user data to request object (req.user)
    - Return 401 for invalid/expired/blacklisted tokens
    - _Requirements: 9.3, 9.4, 10.4_
  

  - [x] 19.2 Create admin authentication middleware

    - Create src/middleware/adminAuth.middleware.ts
    - Extend JWT authentication middleware
    - Verify user has admin role
    - Return 403 for non-admin users
    - _Requirements: Admin functionality_

  
  - [x] 19.3 Apply rate limiting middleware

    - Apply rate limiting to all auth endpoints
    - Track requests by IP address
    - Configure different limits for different endpoint groups if needed
    - _Requirements: 11.5_

- [x] 20. Implement error handling




  - [x] 20.1 Create custom error classes

    - Create src/utils/errors.ts
    - Define ValidationError, AuthenticationError, AuthorizationError, NotFoundError, ConflictError, RateLimitError
    - Each error class should have statusCode and message
    - _Requirements: 12.1_
  

  - [x] 20.2 Create error response formatter

    - Create src/utils/errorFormatter.ts
    - Implement standardized error response format
    - Map error types to HTTP status codes
    - Ensure generic messages for authentication failures
    - Never expose system details or stack traces in production
    - _Requirements: 12.1, 12.2_

  
  - [x] 20.3 Create global error handler middleware

    - Create src/middleware/errorHandler.middleware.ts
    - Catch all unhandled errors
    - Log errors server-side with full details
    - Return user-friendly error messages using error formatter
    - Handle Mongoose validation errors
    - Handle JWT errors
    - _Requirements: 12.1, 12.4_

- [x] 21. Set up environment configuration


  - [x] 21.1 Create environment configuration


    - Create src/config/env.config.ts
    - Define all required environment variables with types
    - Create .env.example file with all variables
    - Implement configuration loader with validation
    - Variables: PORT, MONGODB_URI, JWT_SECRET, JWT_EXPIRY, REFRESH_TOKEN_EXPIRY, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, EMAIL_SERVICE_API_KEY, OTP_EXPIRY, BCRYPT_SALT_ROUNDS, RATE_LIMIT_WINDOW, RATE_LIMIT_MAX_REQUESTS, NODE_ENV
    - _Requirements: All_

- [x] 22. Create Express server setup




  - [x] 22.1 Create main server file

    - Create src/server.ts
    - Initialize Express app
    - Configure middleware (cors, express.json, express.urlencoded)
    - Connect to MongoDB
    - Register routes
    - Register error handler middleware
    - Start server on configured port
    - Add graceful shutdown handling
    - _Requirements: All_
  


  - [x] 22.2 Create app configuration file

    - Create src/app.ts
    - Export configured Express app for testing
    - Separate app configuration from server startup
    - _Requirements: All_

- [ ] 23. Integration testing
  - [ ]* 23.1 Write integration test for complete email registration flow
    - Test: register → receive OTP → verify OTP → create password → user created → JWT returned
    - _Requirements: 1.1, 1.2, 1.3, 1.5_
  
  - [ ]* 23.2 Write integration test for email login flow
    - Test: login with credentials → JWT generated → access protected endpoint with JWT
    - _Requirements: 3.1, 3.3, 9.3_
  
  - [ ]* 23.3 Write integration test for password reset flow
    - Test: request reset → receive OTP → verify OTP → set new password → old token rejected
    - _Requirements: 5.1, 5.3, 5.5_
  
  - [ ]* 23.4 Write integration test for Google OAuth flow
    - Test: Google token → user lookup → JWT generated → access protected endpoint
    - _Requirements: 2.1, 2.2, 4.3_
  
  - [ ]* 23.5 Write integration test for logout flow
    - Test: login → logout → token blacklisted → protected endpoint rejects token
    - _Requirements: 10.1, 10.4_
  
  - [ ]* 23.6 Write integration test for admin user management
    - Test: admin login → get users → update user → delete user
    - _Requirements: Admin functionality_

- [ ] 24. Create API documentation
  - [ ]* 24.1 Document all API endpoints
    - Create API documentation using Postman collection or Swagger/OpenAPI
    - Document request/response formats
    - Document authentication requirements
    - Document error responses
    - _Requirements: All_

- [ ] 25. Final checkpoint - Ensure all tests pass
  - Run all unit tests, property-based tests, and integration tests
  - Ensure all tests pass
  - Fix any failing tests
  - Ask the user if questions arise
