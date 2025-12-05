# Requirements Document

## Introduction

The User Authentication System provides secure user registration and login functionality for the PPC (Politikos People Center) website. The system supports two authentication methods: Google OAuth for quick registration and email-based registration with OTP verification. This dual approach balances convenience with security while maintaining PPC's data privacy standards and accessibility requirements.

## Glossary

- **System**: The PPC User Authentication System
- **User**: A person registering or logging into the PPC website
- **OTP**: One-Time Password, a 6-digit numeric code sent via email for verification
- **JWT**: JSON Web Token used for maintaining authenticated sessions
- **Auth Provider**: The authentication method used (either "email" or "google")
- **Email User**: A user who registered using email and password
- **Google User**: A user who registered using Google OAuth
- **Session**: An authenticated user session maintained via JWT tokens

## Requirements

### Requirement 1: User Registration via Email

**User Story:** As a new user, I want to register using my email address, so that I can create an account and access PPC services.

#### Acceptance Criteria

1. WHEN a user submits the registration form with first name, last name, email, and optional phone number, THEN the System SHALL validate all required fields are present and properly formatted
2. WHEN the System receives valid registration data, THEN the System SHALL generate a 6-digit numeric OTP and send it to the provided email address
3. WHEN a user enters the OTP within 5 minutes of generation, THEN the System SHALL verify the OTP matches the stored value for that email
4. WHEN OTP verification succeeds, THEN the System SHALL prompt the user to create a password meeting security requirements
5. WHEN a user submits a valid password, THEN the System SHALL hash the password using bcrypt with minimum 10 salt rounds and create the user account with authProvider set to "email"

### Requirement 2: User Registration via Google OAuth

**User Story:** As a new user, I want to register using my Google account, so that I can quickly create an account without entering personal details manually.

#### Acceptance Criteria

1. WHEN a user clicks "Continue with Google", THEN the System SHALL initiate the Google OAuth flow and redirect to Google's authentication page
2. WHEN Google returns user profile data including name and email, THEN the System SHALL check if an account with that email already exists
3. WHEN the email is not registered, THEN the System SHALL create a new user account with the Google profile data and set authProvider to "google"
4. WHEN the email is already registered with authProvider "google", THEN the System SHALL authenticate the user and generate a JWT token
5. WHEN the email is already registered with authProvider "email", THEN the System SHALL reject the registration and display an error message indicating the email is already registered

### Requirement 3: User Login via Email and Password

**User Story:** As an email-registered user, I want to login using my email and password, so that I can access my account securely.

#### Acceptance Criteria

1. WHEN a user submits email and password credentials, THEN the System SHALL verify the email exists and authProvider is "email"
2. WHEN the email exists with authProvider "google", THEN the System SHALL reject the login and display a message directing the user to login with Google
3. WHEN the email and password are correct, THEN the System SHALL generate a JWT token with 24-hour expiry and return it to the user
4. WHEN the password is incorrect, THEN the System SHALL reject the login and display a generic error message
5. WHEN the user selects "Remember Me", THEN the System SHALL generate a refresh token with 7-day expiry

### Requirement 4: User Login via Google OAuth

**User Story:** As a Google-registered user, I want to login using my Google account, so that I can access my account quickly without entering credentials.

#### Acceptance Criteria

1. WHEN a user clicks "Continue with Google" on the login page, THEN the System SHALL initiate the Google OAuth flow
2. WHEN Google returns user profile data, THEN the System SHALL verify an account exists with that email and authProvider is "google"
3. WHEN the account exists and authProvider matches, THEN the System SHALL generate a JWT token and authenticate the user
4. WHEN the email is not registered, THEN the System SHALL redirect to the registration completion flow
5. WHEN the email exists with authProvider "email", THEN the System SHALL reject the login and display an error message

### Requirement 5: Password Reset via Email OTP

**User Story:** As an email-registered user, I want to reset my password if I forget it, so that I can regain access to my account.

#### Acceptance Criteria

1. WHEN a user requests password reset with an email address, THEN the System SHALL verify the email exists and authProvider is "email"
2. WHEN the email exists with authProvider "google", THEN the System SHALL reject the request and display a message that Google users cannot reset passwords
3. WHEN the email is valid for password reset, THEN the System SHALL generate a 6-digit OTP and send it to the email address
4. WHEN the user enters the correct OTP within 5 minutes, THEN the System SHALL allow the user to create a new password
5. WHEN the new password meets security requirements, THEN the System SHALL hash and store the new password and invalidate all existing sessions

### Requirement 6: Password Change from Profile

**User Story:** As an email-registered user, I want to change my password from my profile, so that I can update my credentials for security reasons.

#### Acceptance Criteria

1. WHEN an authenticated user with authProvider "email" requests password change, THEN the System SHALL prompt for current password, new password, and confirmation
2. WHEN the current password is incorrect, THEN the System SHALL reject the request and display an error message
3. WHEN the new password does not meet security requirements, THEN the System SHALL reject the request and display validation errors
4. WHEN the new password and confirmation do not match, THEN the System SHALL reject the request and display an error message
5. WHEN all validations pass, THEN the System SHALL hash and store the new password and maintain the current session

### Requirement 7: OTP Generation and Validation

**User Story:** As the system, I want to generate and validate OTPs securely, so that email verification is reliable and secure.

#### Acceptance Criteria

1. WHEN the System generates an OTP, THEN the System SHALL create a 6-digit numeric code and store it with the associated email and 5-minute expiry timestamp
2. WHEN a user requests OTP resend, THEN the System SHALL enforce a 30-second cooldown period before generating a new OTP
3. WHEN a user enters an incorrect OTP, THEN the System SHALL increment the attempt counter and allow up to 3 attempts before locking the verification
4. WHEN an OTP expires, THEN the System SHALL reject verification attempts and prompt the user to request a new OTP
5. WHEN OTP verification succeeds, THEN the System SHALL delete the OTP record from the database

### Requirement 8: Password Security Requirements

**User Story:** As the system, I want to enforce strong password requirements, so that user accounts are protected from unauthorized access.

#### Acceptance Criteria

1. WHEN a user creates or changes a password, THEN the System SHALL validate the password contains at least 8 characters
2. WHEN validating password strength, THEN the System SHALL require at least one uppercase letter
3. WHEN validating password strength, THEN the System SHALL require at least one numeric digit
4. WHEN validating password strength, THEN the System SHALL require at least one special character
5. WHEN storing a password, THEN the System SHALL hash it using bcrypt with minimum 10 salt rounds before database storage

### Requirement 9: JWT Token Management

**User Story:** As the system, I want to manage JWT tokens securely, so that user sessions are authenticated and protected.

#### Acceptance Criteria

1. WHEN a user successfully authenticates, THEN the System SHALL generate a JWT access token with 24-hour expiry containing user ID and email
2. WHEN a user selects "Remember Me", THEN the System SHALL generate a refresh token with 7-day expiry
3. WHEN a protected endpoint receives a request, THEN the System SHALL validate the JWT token signature and expiry
4. WHEN a JWT token is expired, THEN the System SHALL reject the request and return an authentication error
5. WHEN a user logs out, THEN the System SHALL invalidate the current session token

### Requirement 10: User Logout

**User Story:** As an authenticated user, I want to logout of my account, so that my session is terminated securely.

#### Acceptance Criteria

1. WHEN a user initiates logout, THEN the System SHALL invalidate the current JWT token
2. WHEN logout completes, THEN the System SHALL clear all authentication data from the client
3. WHEN logout completes, THEN the System SHALL redirect the user to the login page
4. WHEN a logged-out user attempts to access protected resources, THEN the System SHALL reject the request and require re-authentication
5. WHEN logout is requested with an invalid or expired token, THEN the System SHALL complete the logout process without error

### Requirement 11: Input Validation and Security

**User Story:** As the system, I want to validate all user inputs, so that the application is protected from malicious data and injection attacks.

#### Acceptance Criteria

1. WHEN the System receives user input, THEN the System SHALL validate and sanitize all fields before processing
2. WHEN validating email addresses, THEN the System SHALL verify the format matches standard email patterns
3. WHEN validating phone numbers, THEN the System SHALL accept international formats and optional country codes
4. WHEN detecting invalid input, THEN the System SHALL return clear, non-technical error messages to the user
5. WHEN processing authentication requests, THEN the System SHALL implement rate limiting of 100 requests per 15 minutes per IP address

### Requirement 12: Error Handling and User Feedback

**User Story:** As a user, I want to receive clear error messages when something goes wrong, so that I understand what action to take.

#### Acceptance Criteria

1. WHEN an error occurs during registration or login, THEN the System SHALL display a user-friendly error message without exposing system details
2. WHEN a user enters incorrect credentials, THEN the System SHALL display a generic message without revealing whether the email exists
3. WHEN an OTP expires or is invalid, THEN the System SHALL display a clear message and offer to resend the OTP
4. WHEN network or server errors occur, THEN the System SHALL display a message asking the user to try again later
5. WHEN validation fails, THEN the System SHALL highlight the specific fields with errors and provide correction guidance
