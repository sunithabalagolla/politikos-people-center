# Implementation Plan - Facebook Authentication

- [ ] 1. Update User model to support Facebook authentication
  - [x] 1.1 Add facebookId field to User schema


    - Update User TypeScript interface in src/types/user.types.ts
    - Add facebookId field (string, optional, unique)
    - Update authProvider enum to include 'facebook'
    - Add index on facebookId field
    - _Requirements: 4.1, 4.2_
  
  - [ ]* 1.2 Write property test for Facebook user creation
    - **Feature: facebook-authentication, Property 2: Facebook user creation with correct authProvider**
    - **Validates: Requirements 1.3, 4.1, 4.2**

- [x] 2. Create Facebook OAuth service


  - [ ] 2.1 Implement Facebook OAuth integration
    - Create src/services/facebookOAuth.service.ts
    - Implement verifyToken for Facebook token verification
    - Implement getUserProfile to fetch user data from Facebook Graph API
    - Extract user profile data (name, email, facebookId)
    - Handle Facebook API errors and rate limits

    - _Requirements: 3.1, 3.2, 3.3, 3.4_
  
  - [ ] 2.2 Add Facebook API error handling
    - Handle invalid token errors
    - Handle missing email permission errors
    - Handle network timeout errors
    - Handle Facebook API rate limit errors
    - Return user-friendly error messages
    - _Requirements: 3.3, 3.4, 3.5, 7.1, 7.2, 7.3, 7.5_
  
  - [ ]* 2.3 Write property test for Facebook token verification
    - **Feature: facebook-authentication, Property 1: Facebook token verification**
    - **Validates: Requirements 3.1, 3.2, 3.3**
  
  - [ ]* 2.4 Write property test for email requirement
    - **Feature: facebook-authentication, Property 6: Facebook email requirement**


    - **Validates: Requirements 3.5, 7.2**

- [ ] 3. Extend authentication service for Facebook
  - [ ] 3.1 Implement Facebook registration flow
    - Add registerWithFacebook method to auth.service.ts
    - Verify Facebook token using Facebook OAuth service
    - Check for existing account by email
    - Handle provider mismatch (email already registered with email/Google)

    - Create new user with Facebook profile data and authProvider "facebook"
    - Generate JWT tokens
    - Send welcome email
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_
  
  - [ ] 3.2 Implement Facebook login flow
    - Add loginWithFacebook method to auth.service.ts
    - Verify Facebook token
    - Check account exists with matching authProvider
    - Handle provider mismatch (email registered with email/Google)
    - Handle non-existent accounts (redirect to registration)
    - Generate JWT tokens on success
    - Update lastLoginAt timestamp
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_
  
  - [ ]* 3.3 Write property test for existing account detection
    - **Feature: facebook-authentication, Property 3: Facebook existing account detection**
    - **Validates: Requirements 1.2, 2.2**
  
  - [ ]* 3.4 Write property test for provider mismatch rejection
    - **Feature: facebook-authentication, Property 4: Facebook provider mismatch rejection**
    - **Validates: Requirements 1.5, 2.5, 5.1, 5.2, 5.3, 5.4, 5.5**


  
  - [ ]* 3.5 Write property test for JWT generation
    - **Feature: facebook-authentication, Property 5: Facebook JWT token generation**
    - **Validates: Requirements 1.4, 2.3**

- [ ] 4. Create API routes and controllers
  - [ ] 4.1 Add Facebook authentication endpoints
    - Add POST /api/auth/register/facebook to auth.routes.ts

    - Add POST /api/auth/login/facebook to auth.routes.ts
    - Create registerWithFacebook controller in auth.controller.ts
    - Create loginWithFacebook controller in auth.controller.ts
    - Add request validation middleware
    - Apply rate limiting middleware
    - _Requirements: 1.1, 2.1_


  
  - [ ] 4.2 Add error handling for Facebook endpoints
    - Handle invalid token errors with appropriate status codes
    - Handle provider mismatch errors
    - Handle missing email permission errors
    - Return standardized error responses
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [ ] 5. Update environment configuration
  - [ ] 5.1 Add Facebook OAuth configuration
    - Add FACEBOOK_APP_ID to environment variables
    - Add FACEBOOK_APP_SECRET to environment variables
    - Add FACEBOOK_GRAPH_API_VERSION to environment variables
    - Update .env.example with Facebook variables
    - Update env.config.ts to load Facebook configuration
    - Add validation for Facebook credentials
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ] 6. Update admin functionality
  - [x] 6.1 Extend admin user management for Facebook users


    - Update getUserStats to include Facebook user count


    - Update searchUsers to filter by authProvider "facebook"
    - Update user profile display to show facebookId
    - Update authentication logs to indicate Facebook logins
    - Update reports to include Facebook users in provider breakdown
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  
  - [ ]* 6.2 Write property test for Facebook user queries
    - **Feature: facebook-authentication, Property 7: Facebook user query by provider**
    - **Validates: Requirements 4.4, 8.2**

- [ ] 7. Update user repository
  - [ ] 7.1 Add Facebook user operations
    - Update createUser to support facebookId
    - Add findByFacebookId method
    - Update user queries to handle authProvider "facebook"
    - Ensure facebookId uniqueness validation
    - _Requirements: 4.1, 4.2, 4.4_
  
  - [ ]* 7.2 Write property test for profile immutability
    - **Feature: facebook-authentication, Property 8: Facebook profile immutability**
    - **Validates: Requirements 4.5**

- [x] 8. Install dependencies


  - [ ] 8.1 Install Facebook SDK or HTTP client
    - Install axios or node-fetch for Facebook Graph API calls
    - Update package.json
    - _Requirements: 3.1_

- [ ]* 9. Integration testing
  - [ ]* 9.1 Write integration test for Facebook registration flow
    - Test: Facebook token → profile fetch → user creation → JWT generation
    - _Requirements: 1.1, 1.2, 1.3, 1.4_
  
  - [ ]* 9.2 Write integration test for Facebook login flow
    - Test: Facebook token → user lookup → JWT generation
    - _Requirements: 2.1, 2.2, 2.3_
  
  - [ ]* 9.3 Write integration test for provider mismatch scenarios
    - Test: Facebook token with email account → rejection
    - Test: Facebook token with Google account → rejection
    - _Requirements: 1.5, 2.5, 5.1, 5.2, 5.3, 5.4_
  
  - [ ]* 9.4 Write integration test for error scenarios
    - Test: Invalid Facebook token → error response
    - Test: Missing email permission → error response
    - Test: Facebook API failure → graceful error handling
    - _Requirements: 3.3, 3.4, 3.5, 7.1, 7.2, 7.3_

- [ ] 10. Update API documentation
  - [ ]* 10.1 Document Facebook authentication endpoints
    - Add Facebook registration endpoint to API_TESTING.md
    - Add Facebook login endpoint to API_TESTING.md
    - Document request/response formats
    - Document error responses
    - Add example requests
    - _Requirements: All_

- [ ] 11. Final checkpoint - Ensure all tests pass
  - Run all unit tests, property-based tests, and integration tests
  - Ensure all tests pass
  - Fix any failing tests
  - Test Facebook OAuth flow end-to-end
  - Ask the user if questions arise
