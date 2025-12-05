# Frontend Spec Example - Registration Page

This is a **sample spec** showing what a full frontend specification would look like.

---

## 📋 Part 1: Requirements (What to Build)

### User Story
As a new user, I want to register for an account using Google, Facebook, or email, so that I can access the PPC platform.

### Acceptance Criteria

#### 1. Registration Page Layout
- WHEN a user visits `/register`, THEN the system SHALL display a registration form
- WHEN the page loads, THEN the system SHALL show a "Continue with Google" button at the top
- WHEN the page loads, THEN the system SHALL show a "Continue with Facebook" button below Google
- WHEN the page loads, THEN the system SHALL show an "OR" divider
- WHEN the page loads, THEN the system SHALL show email registration form fields below

#### 2. Google Registration
- WHEN a user clicks "Continue with Google", THEN the system SHALL open Google OAuth popup
- WHEN Google returns user data, THEN the system SHALL automatically create account
- WHEN account is created, THEN the system SHALL redirect to dashboard
- WHEN Google OAuth fails, THEN the system SHALL display error message

#### 2.1. Facebook Registration
- WHEN a user clicks "Continue with Facebook", THEN the system SHALL open Facebook OAuth popup
- WHEN Facebook returns user data, THEN the system SHALL automatically create account
- WHEN account is created, THEN the system SHALL redirect to dashboard
- WHEN Facebook OAuth fails, THEN the system SHALL display error message
- WHEN Facebook user hasn't granted email permission, THEN the system SHALL show error requesting email access

#### 3. Email Registration - Step 1 (Send OTP)
- WHEN a user enters first name, last name, email, and optional phone, THEN the system SHALL validate all fields
- WHEN validation passes and user clicks "Continue", THEN the system SHALL call API to send OTP
- WHEN OTP is sent successfully, THEN the system SHALL show OTP verification modal
- WHEN API returns error, THEN the system SHALL display error message below form

#### 4. Email Registration - Step 2 (Verify OTP)
- WHEN OTP modal opens, THEN the system SHALL display 6 input boxes for OTP digits
- WHEN user enters 6 digits, THEN the system SHALL automatically call verification API
- WHEN OTP is correct, THEN the system SHALL show password creation form
- WHEN OTP is incorrect, THEN the system SHALL display error and allow retry (max 3 attempts)
- WHEN OTP expires, THEN the system SHALL show "Resend OTP" button

#### 5. Email Registration - Step 3 (Create Password)
- WHEN password form opens, THEN the system SHALL show password and confirm password fields
- WHEN user types password, THEN the system SHALL show password strength indicator
- WHEN user types password, THEN the system SHALL show password requirements checklist
- WHEN passwords match and meet requirements, THEN the system SHALL enable submit button
- WHEN user submits, THEN the system SHALL create account and redirect to dashboard

#### 6. Form Validation
- WHEN user enters invalid email, THEN the system SHALL show "Invalid email format" error
- WHEN user leaves required field empty, THEN the system SHALL show "This field is required" error
- WHEN user enters weak password, THEN the system SHALL show specific requirement errors
- WHEN passwords don't match, THEN the system SHALL show "Passwords do not match" error

#### 7. Loading States
- WHEN API call is in progress, THEN the system SHALL disable submit button
- WHEN API call is in progress, THEN the system SHALL show loading spinner
- WHEN API call is in progress, THEN the system SHALL prevent form submission

#### 8. Navigation
- WHEN user is already logged in, THEN the system SHALL redirect to dashboard
- WHEN user clicks "Already have account? Login", THEN the system SHALL navigate to login page

---

## 🎨 Part 2: Design (How to Build)

### Component Architecture

```
RegistrationPage/
├── SocialAuthButtons/
│   ├── GoogleOAuthButton
│   └── FacebookOAuthButton
├── Divider ("OR")
├── EmailRegistrationForm
│   ├── FormInput (firstName)
│   ├── FormInput (lastName)
│   ├── FormInput (email)
│   ├── FormInput (phone)
│   └── SubmitButton
├── OTPVerificationModal
│   ├── OTPInput (6 boxes)
│   ├── CountdownTimer
│   └── ResendButton
└── PasswordCreationForm
    ├── PasswordInput
    ├── PasswordStrengthIndicator
    ├── PasswordRequirements
    └── SubmitButton
```

### State Management

```typescript
// Registration Page State
interface RegistrationState {
  // Current step in registration flow
  step: 'form' | 'otp' | 'password';
  
  // Form data
  formData: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  
  // OTP data
  otp: string;
  otpExpiry: Date | null;
  otpAttempts: number;
  
  // Password data
  password: string;
  confirmPassword: string;
  
  // UI state
  loading: boolean;
  errors: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    otp?: string;
    password?: string;
    confirmPassword?: string;
    general?: string;
  };
}
```

### API Integration

```typescript
// API Service Functions
class AuthAPI {
  // Step 1: Send OTP
  static async registerEmail(data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  }): Promise<{ success: boolean; message: string }> {
    return axios.post('/api/auth/register/email', data);
  }
  
  // Step 2: Verify OTP
  static async verifyOTP(data: {
    email: string;
    otp: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }): Promise<{ accessToken: string; user: User }> {
    return axios.post('/api/auth/register/verify-otp', data);
  }
  
  // Google OAuth
  static async registerGoogle(googleToken: string): Promise<{ accessToken: string; user: User }> {
    return axios.post('/api/auth/register/google', { googleToken });
  }
  
  // Facebook OAuth
  static async registerFacebook(facebookToken: string): Promise<{ accessToken: string; user: User }> {
    return axios.post('/api/auth/register/facebook', { facebookToken });
  }
  
  // Resend OTP
  static async resendOTP(email: string): Promise<{ success: boolean }> {
    return axios.post('/api/auth/otp/resend', { email });
  }
}
```

### Routing

```typescript
// React Router Setup
<Routes>
  <Route path="/register" element={<RegistrationPage />} />
  <Route path="/login" element={<LoginPage />} />
  <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
</Routes>
```

### Form Validation Rules

```typescript
// Client-side validation
const validationRules = {
  firstName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s]+$/,
    message: 'First name must be 2-50 characters and contain only letters'
  },
  
  lastName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s]+$/,
    message: 'Last name must be 2-50 characters and contain only letters'
  },
  
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Please enter a valid email address'
  },
  
  phone: {
    required: false,
    pattern: /^\+?[1-9]\d{1,14}$/,
    message: 'Please enter a valid phone number'
  },
  
  password: {
    required: true,
    minLength: 8,
    requireUppercase: true,
    requireNumber: true,
    requireSpecialChar: true,
    message: 'Password must be at least 8 characters with uppercase, number, and special character'
  }
};
```

### Error Handling

```typescript
// Error handling strategy
const handleAPIError = (error: any) => {
  if (error.response) {
    // Backend returned error
    const message = error.response.data.message || 'Something went wrong';
    
    // Handle provider-specific errors
    if (message.includes('Google')) {
      showError(message, 'google');
    } else if (message.includes('Facebook')) {
      showError(message, 'facebook');
    } else {
      showError(message);
    }
  } else if (error.request) {
    // Network error
    showError('Network error. Please check your connection.');
  } else {
    // Other error
    showError('An unexpected error occurred.');
  }
};
```

### Facebook SDK Integration

```typescript
// Initialize Facebook SDK
window.fbAsyncInit = function() {
  FB.init({
    appId: 'YOUR_FACEBOOK_APP_ID',
    cookie: true,
    xfbml: true,
    version: 'v18.0'
  });
};

// Facebook Login Handler
const handleFacebookLogin = () => {
  FB.login(function(response) {
    if (response.authResponse) {
      const accessToken = response.authResponse.accessToken;
      // Send token to backend
      AuthAPI.registerFacebook(accessToken)
        .then(handleSuccess)
        .catch(handleError);
    } else {
      showError('Facebook login cancelled');
    }
  }, {scope: 'email,public_profile'});
};
```

### UI/UX Specifications

**Colors:**
- Primary: #4285F4 (Google Blue)
- Success: #34A853 (Green)
- Error: #EA4335 (Red)
- Text: #202124 (Dark Gray)
- Border: #DADCE0 (Light Gray)

**Typography:**
- Heading: 24px, Bold
- Body: 16px, Regular
- Label: 14px, Medium
- Error: 12px, Regular

**Spacing:**
- Form fields: 16px gap
- Sections: 24px gap
- Button padding: 12px 24px

**Animations:**
- Button hover: 0.2s ease
- Modal open: 0.3s slide-up
- Error shake: 0.5s

---

## ✅ Part 3: Tasks (Step-by-Step Implementation)

### Phase 1: Project Setup
- [ ] 1.1 Create React component file: `RegistrationPage.tsx`
- [ ] 1.2 Create API service file: `authAPI.ts`
- [ ] 1.3 Create types file: `auth.types.ts`
- [ ] 1.4 Install dependencies: `react-google-login`, `axios`, `react-router-dom`

### Phase 2: Basic Layout
- [ ] 2.1 Create page container with centered form
- [ ] 2.2 Add page title "Create Your Account"
- [ ] 2.3 Add "Already have account? Login" link at bottom
- [ ] 2.4 Add responsive design (mobile-friendly)

### Phase 3: Social OAuth Buttons
- [ ] 3.1 Create `GoogleOAuthButton` component
- [ ] 3.2 Integrate Google OAuth library
- [ ] 3.3 Handle Google OAuth success callback
- [ ] 3.4 Call backend API with Google token
- [ ] 3.5 Store access token in localStorage
- [ ] 3.6 Redirect to dashboard on success
- [ ] 3.7 Display error message on failure
- [ ] 3.8 Create `FacebookOAuthButton` component
- [ ] 3.9 Integrate Facebook SDK
- [ ] 3.10 Handle Facebook OAuth success callback
- [ ] 3.11 Call backend API with Facebook token
- [ ] 3.12 Handle Facebook email permission error
- [ ] 3.13 Display provider-specific error messages

### Phase 4: Email Registration Form
- [ ] 4.1 Create form with firstName, lastName, email, phone fields
- [ ] 4.2 Add form validation on blur
- [ ] 4.3 Add form validation on submit
- [ ] 4.4 Display validation errors below each field
- [ ] 4.5 Disable submit button when form is invalid
- [ ] 4.6 Add loading state during API call
- [ ] 4.7 Call `/api/auth/register/email` on submit
- [ ] 4.8 Handle API success (show OTP modal)
- [ ] 4.9 Handle API error (display error message)

### Phase 5: OTP Verification Modal
- [ ] 5.1 Create `OTPModal` component
- [ ] 5.2 Create 6 input boxes for OTP digits
- [ ] 5.3 Auto-focus next input on digit entry
- [ ] 5.4 Auto-submit when 6 digits entered
- [ ] 5.5 Add countdown timer (5 minutes)
- [ ] 5.6 Add "Resend OTP" button (enabled after 30 seconds)
- [ ] 5.7 Call `/api/auth/register/verify-otp` on submit
- [ ] 5.8 Handle success (show password form)
- [ ] 5.9 Handle error (show error, allow retry)
- [ ] 5.10 Track attempt count (max 3)

### Phase 6: Password Creation Form
- [ ] 6.1 Create password and confirm password fields
- [ ] 6.2 Add "show/hide password" toggle (eye icon)
- [ ] 6.3 Create password strength indicator
- [ ] 6.4 Create password requirements checklist
- [ ] 6.5 Validate password strength in real-time
- [ ] 6.6 Validate password match in real-time
- [ ] 6.7 Disable submit until all requirements met
- [ ] 6.8 Call `/api/auth/register/verify-otp` with password
- [ ] 6.9 Store access token on success
- [ ] 6.10 Redirect to dashboard

### Phase 7: Error Handling
- [ ] 7.1 Create error display component
- [ ] 7.2 Handle network errors
- [ ] 7.3 Handle validation errors
- [ ] 7.4 Handle API errors
- [ ] 7.5 Add error animations (shake effect)

### Phase 8: Loading States
- [ ] 8.1 Add loading spinner component
- [ ] 8.2 Disable buttons during API calls
- [ ] 8.3 Show loading overlay on form
- [ ] 8.4 Prevent multiple submissions

### Phase 9: Testing
- [ ] 9.1 Test Google OAuth flow
- [ ] 9.2 Test Facebook OAuth flow
- [ ] 9.3 Test email registration flow (all 3 steps)
- [ ] 9.4 Test form validation
- [ ] 9.5 Test error scenarios
- [ ] 9.6 Test OTP expiry
- [ ] 9.7 Test OTP resend
- [ ] 9.8 Test password strength indicator
- [ ] 9.9 Test provider mismatch errors
- [ ] 9.10 Test responsive design

### Phase 10: Polish
- [ ] 10.1 Add smooth transitions
- [ ] 10.2 Add loading animations
- [ ] 10.3 Add success animations
- [ ] 10.4 Optimize performance
- [ ] 10.5 Add accessibility (ARIA labels)

---

## 📊 Estimated Time

- **Phase 1-2:** 1 hour (Setup + Layout)
- **Phase 3:** 3 hours (Google + Facebook OAuth)
- **Phase 4:** 3 hours (Email Form)
- **Phase 5:** 4 hours (OTP Modal)
- **Phase 6:** 3 hours (Password Form)
- **Phase 7-8:** 2 hours (Error + Loading)
- **Phase 9-10:** 2 hours (Testing + Polish)

**Total: ~18 hours** for complete registration page

---

## 🎯 This is Just ONE Page!

This example shows the spec for **just the Registration Page**.

A **full frontend spec** would include:
- ✅ Registration Page (shown above)
- ✅ Login Page
- ✅ Forgot Password Flow
- ✅ Dashboard Page
- ✅ Profile Page
- ✅ Change Password Modal
- ✅ Admin Dashboard
- ✅ Shared Components (Header, Footer, etc.)
- ✅ Routing & Navigation
- ✅ State Management (Context/Redux)
- ✅ API Integration Layer
- ✅ Authentication Guards

---

## 💡 Key Takeaways

### With This Spec, You Get:
✅ **Clear requirements** - Know exactly what to build
✅ **Detailed design** - Know exactly how to build it
✅ **Step-by-step tasks** - Know exactly what to do next
✅ **Time estimates** - Know how long it will take
✅ **Nothing forgotten** - All edge cases covered

### Without This Spec:
❌ Start coding blindly
❌ Forget important features
❌ Waste time on wrong approach
❌ Miss edge cases
❌ Inconsistent code

---

## 🤔 What Do You Think?

Now that you've seen what a frontend spec looks like, do you want me to:

**Option A:** Create the **full frontend spec** for all pages (like this example)
- Takes ~1 hour to create
- But saves 10+ hours of confusion
- Very organized approach

**Option B:** Skip the spec and **start coding directly**
- Faster to start
- But might get messy
- Learn as we go

**Option C:** Create spec for **just 1-2 pages** first, then code those
- Balanced approach
- See if spec helps
- Then decide on rest

Which option do you prefer? 🚀
