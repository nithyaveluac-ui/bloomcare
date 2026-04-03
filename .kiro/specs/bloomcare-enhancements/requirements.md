# Requirements Document

## Introduction

BloomCare is an existing women's healthcare web application built with HTML, CSS, and JavaScript. This spec covers enhancements to make all existing features fully functional, connected, and production-ready. The work includes: a complete authentication system with session management, a pregnancy tracker, a period/cycle tracker, a nutrition calculator, a wellness and yoga module, a floating AI chat widget, a global emergency call feature, and UI consistency improvements. All changes must preserve the existing design theme and file structure.

## Glossary

- **Auth_System**: The authentication module spanning auth.html, signup.html, and auth.js
- **Session**: A logged-in user's active state, stored in localStorage under the key `currentUser`
- **Dashboard**: The main landing page after login (dashboard.html or index.html)
- **Pregnancy_Tracker**: The pregnancy module in pregnancy.html
- **Period_Tracker**: The menstrual cycle tracking module in period.html
- **Nutrition_Guide**: The nutrition calculator module in nutrition.html and nutrition.js
- **Wellness_Module**: The wellness and yoga module in wellness.html and wellness.js
- **AI_Chat**: The floating chat widget powered by ai-chat.js
- **Emergency_Button**: A globally visible floating button for emergency contact or emergency services
- **localStorage**: The browser's Web Storage API used for all client-side persistence
- **Protected_Page**: Any page other than auth.html and signup.html that requires an active Session to view

---

## Requirements

### Requirement 1: User Registration

**User Story:** As a new visitor, I want to create an account with my personal details, so that I can access BloomCare's features securely.

#### Acceptance Criteria

1. THE Auth_System SHALL provide a signup form with fields for full name, email address, password, and emergency contact phone number.
2. WHEN the signup form is submitted, THE Auth_System SHALL validate that all four fields are non-empty before saving.
3. WHEN the signup form is submitted with a valid email format, THE Auth_System SHALL accept the email; IF the email format is invalid, THEN THE Auth_System SHALL display an inline error message.
4. WHEN a valid signup form is submitted, THE Auth_System SHALL store the user record as a JSON object in localStorage under a key derived from the user's email.
5. WHEN registration succeeds, THE Auth_System SHALL redirect the user to dashboard.html.
6. IF a submitted email already exists in localStorage, THEN THE Auth_System SHALL display an error message stating the account already exists and SHALL NOT create a duplicate record.

---

### Requirement 2: User Login

**User Story:** As a registered user, I want to log in with my email and password, so that I can access my personal health data.

#### Acceptance Criteria

1. THE Auth_System SHALL provide a login form with fields for email address and password.
2. WHEN the login form is submitted, THE Auth_System SHALL look up the stored user record matching the provided email.
3. IF no matching user record is found, THEN THE Auth_System SHALL display an error message stating the credentials are invalid.
4. IF the provided password does not match the stored password, THEN THE Auth_System SHALL display an error message stating the credentials are invalid.
5. WHEN credentials are valid, THE Auth_System SHALL write a session object containing the user's name and email to localStorage under the key `currentUser`.
6. WHEN a session is created, THE Auth_System SHALL redirect the user to dashboard.html.

---

### Requirement 3: Session Management and Page Protection

**User Story:** As a user, I want my session to persist across page loads, so that I do not have to log in repeatedly; and I want unauthenticated users to be blocked from protected pages.

#### Acceptance Criteria

1. WHILE a valid `currentUser` entry exists in localStorage, THE Auth_System SHALL treat the user as authenticated on all pages.
2. WHEN any Protected_Page loads, THE Auth_System SHALL check for a valid `currentUser` entry in localStorage.
3. IF no valid `currentUser` entry is found on a Protected_Page, THEN THE Auth_System SHALL redirect the browser to auth.html immediately.
4. WHEN a logged-in user clicks a logout control, THE Auth_System SHALL remove the `currentUser` entry from localStorage and redirect to auth.html.
5. THE Auth_System SHALL expose a shared `checkSession()` function in script.js that all Protected_Pages call on load.

---

### Requirement 4: Dashboard and Navigation

**User Story:** As a logged-in user, I want the dashboard to display my name and provide working navigation to all modules, so that I can reach any feature in one click.

#### Acceptance Criteria

1. WHEN the Dashboard loads, THE Dashboard SHALL read the user's name from the `currentUser` session and display a personalised greeting.
2. THE Dashboard SHALL render navigation links or feature cards for: Pregnancy Tracker, Period Tracker, Nutrition Guide, Wellness & Yoga, and AI Chat.
3. WHEN a feature card or navigation link is clicked, THE Dashboard SHALL navigate to the corresponding module page.
4. THE Dashboard SHALL display the Emergency_Button on every page load.

---

### Requirement 5: Pregnancy Tracker

**User Story:** As a pregnant user, I want to enter my current week of pregnancy and receive relevant information, so that I can track my baby's development and stay healthy.

#### Acceptance Criteria

1. THE Pregnancy_Tracker SHALL provide an input for the user to enter the current week of pregnancy (weeks 1–40).
2. WHEN a valid week number is submitted, THE Pregnancy_Tracker SHALL display the corresponding baby size description and developmental milestone for that week.
3. WHEN a valid week number is submitted, THE Pregnancy_Tracker SHALL display diet suggestions appropriate for the trimester containing that week.
4. WHEN a valid week number is submitted, THE Pregnancy_Tracker SHALL display at least three health tips relevant to the trimester containing that week.
5. IF the entered week is outside the range 1–40, THEN THE Pregnancy_Tracker SHALL display a validation error and SHALL NOT display tracker results.
6. THE Pregnancy_Tracker SHALL determine the trimester as: weeks 1–13 = first trimester, weeks 14–26 = second trimester, weeks 27–40 = third trimester.

---

### Requirement 6: Period and Cycle Tracker

**User Story:** As a user, I want to log my menstrual cycle dates and receive predictions, so that I can plan around my cycle and understand my fertility window.

#### Acceptance Criteria

1. THE Period_Tracker SHALL provide an input for the user to enter the date of their last period start.
2. THE Period_Tracker SHALL provide an input for the user to enter their average cycle length in days (default 28).
3. WHEN cycle data is submitted, THE Period_Tracker SHALL calculate and display the predicted next period start date.
4. WHEN cycle data is submitted, THE Period_Tracker SHALL calculate and display the estimated ovulation date as (last period date + cycle length − 14) days.
5. WHEN cycle data is submitted, THE Period_Tracker SHALL store the last period date and cycle length in localStorage.
6. WHEN the Period_Tracker page loads and stored cycle data exists in localStorage, THE Period_Tracker SHALL pre-populate the inputs with the stored values.
7. THE Period_Tracker SHALL display a list of at least four pain relief tips for menstrual discomfort.

---

### Requirement 7: Nutrition Calculator

**User Story:** As a user, I want to enter my physical details and activity level, so that I can receive personalised daily nutrition targets.

#### Acceptance Criteria

1. THE Nutrition_Guide SHALL provide a form with inputs for age, weight (kg), height (cm), activity level, and health goal.
2. WHEN the nutrition form is submitted with all fields filled, THE Nutrition_Guide SHALL calculate the user's estimated daily calorie requirement using the Mifflin-St Jeor equation adjusted for the selected activity level.
3. WHEN calorie calculation is complete, THE Nutrition_Guide SHALL derive and display daily protein target (grams), carbohydrate target (grams), and fat target (grams) based on the selected health goal.
4. THE Nutrition_Guide SHALL display the calculated results in styled result cards without altering the existing page layout.
5. IF any required form field is empty when the form is submitted, THEN THE Nutrition_Guide SHALL display a validation error and SHALL NOT display results.

---

### Requirement 8: Wellness and Yoga Module

**User Story:** As a user, I want mood-based yoga suggestions, breathing exercises, and wellness tools, so that I can manage stress and maintain mental and physical health.

#### Acceptance Criteria

1. THE Wellness_Module SHALL provide a mood selector with at least five mood options (e.g., stressed, anxious, tired, happy, sad).
2. WHEN a mood is selected, THE Wellness_Module SHALL display at least three yoga pose suggestions relevant to that mood.
3. THE Wellness_Module SHALL provide a guided breathing exercise with a visible animation that cycles through inhale, hold, and exhale phases.
4. THE Wellness_Module SHALL provide a period pain relief section with at least three recommended yoga poses or stretches.
5. THE Wellness_Module SHALL provide a daily routine generator that outputs a morning, afternoon, and evening wellness activity list.
6. THE Wellness_Module SHALL provide a mental wellness check-in form with at least three questions and display a summary response based on the answers.
7. THE Wellness_Module SHALL track a daily engagement streak: WHEN the user visits the Wellness_Module on a new calendar day, THE Wellness_Module SHALL increment the streak counter stored in localStorage.
8. IF the user misses a calendar day, THEN THE Wellness_Module SHALL reset the streak counter to 1 on the next visit.
9. THE Wellness_Module SHALL display the current streak count on the page.
10. WHERE a relaxation audio control is present, THE Wellness_Module SHALL allow the user to play and pause ambient audio.

---

### Requirement 9: AI Chat Widget

**User Story:** As a user, I want a floating chat assistant I can open from the dashboard, so that I can ask health-related questions without leaving the current page.

#### Acceptance Criteria

1. THE AI_Chat SHALL render as a floating widget anchored to the bottom-right corner of the viewport on every page where it is active.
2. WHEN the "Chat now" card or button is clicked, THE AI_Chat SHALL open the chat panel with a smooth CSS transition animation.
3. WHEN the close control inside the chat panel is clicked, THE AI_Chat SHALL close the panel with a smooth CSS transition animation.
4. THE AI_Chat SHALL match the existing BloomCare colour palette and typography.
5. THE AI_Chat SHALL NOT render as a full-screen overlay.
6. WHILE the chat panel is closed, THE AI_Chat SHALL display only a small floating toggle button and SHALL NOT obscure page content.

---

### Requirement 10: Emergency Call Feature

**User Story:** As a user in distress, I want a one-tap emergency button available on every page, so that I can quickly call my saved emergency contact or emergency services.

#### Acceptance Criteria

1. THE Emergency_Button SHALL be visible as a floating button on every Protected_Page at all times.
2. WHEN the Emergency_Button is clicked, THE Emergency_Button SHALL display a popup with two options: call the saved emergency contact number and call 112.
3. WHEN the "call emergency contact" option is selected, THE Emergency_Button SHALL read the emergency contact number from localStorage and initiate a call using `window.location.href = "tel:<number>"`.
4. IF no emergency contact number is stored in localStorage, THEN THE Emergency_Button SHALL display a message prompting the user to add an emergency contact in their profile and SHALL NOT attempt to initiate a call.
5. WHEN the "call 112" option is selected, THE Emergency_Button SHALL initiate a call using `window.location.href = "tel:112"`.
6. THE Emergency_Button SHALL provide a dismiss/cancel option in the popup to close it without making a call.

---

### Requirement 11: UI Consistency and Responsiveness

**User Story:** As a user on any device, I want all pages to look consistent and be usable on mobile and desktop, so that I have a seamless experience throughout the app.

#### Acceptance Criteria

1. THE Auth_System SHALL use colour values, font families, and spacing defined in style.css for all auth page elements.
2. THE Dashboard SHALL use colour values, font families, and spacing defined in style.css for all elements.
3. WHEN the viewport width is 768px or below, THE Dashboard SHALL reflow navigation and feature cards into a single-column layout.
4. WHEN the viewport width is 768px or below, all module pages SHALL reflow their content into a single-column layout.
5. THE Emergency_Button SHALL remain visible and accessible at all viewport widths.
6. THE AI_Chat floating widget SHALL remain anchored to the bottom-right corner at all viewport widths.
