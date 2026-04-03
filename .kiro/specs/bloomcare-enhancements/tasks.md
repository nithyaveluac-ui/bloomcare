# Implementation Plan: BloomCare Enhancements

## Overview

Incremental updates to existing files only. All logic is vanilla JS with localStorage persistence. No new files, no build tools. Each task targets a specific existing file and wires into the broader app by the end.

## Tasks

- [x] 1. Implement authentication logic in auth.js
  - [x] 1.1 Implement `signupUser(name, email, password, emergencyContact)` — validate all four fields non-empty, validate email format, check for duplicate `user_<email>` key, write user record to localStorage, redirect to dashboard.html on success
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 1.6_
  - [x]* 1.2 Write property test for signup field validation (Property 1)
    - **Property 1: Signup rejects any submission with an empty field**
    - **Validates: Requirements 1.2**
  - [x]* 1.3 Write property test for email format validation (Property 2)
    - **Property 2: Email format validation is consistent**
    - **Validates: Requirements 1.3**
  - [ ]* 1.4 Write property test for signup localStorage round-trip (Property 3)
    - **Property 3: Signup stores a retrievable user record**
    - **Validates: Requirements 1.4**
  - [ ]* 1.5 Write property test for duplicate email rejection (Property 4)
    - **Property 4: Duplicate email is always rejected**
    - **Validates: Requirements 1.6**
  - [x] 1.6 Implement `loginUser(email, password)` — look up `user_<email>`, compare password, write `currentUser` session to localStorage, redirect to dashboard.html; show generic error on mismatch
    - _Requirements: 2.2, 2.3, 2.4, 2.5, 2.6_
  - [ ]* 1.7 Write property test for login with unregistered email (Property 5)
    - **Property 5: Login fails for any unregistered email**
    - **Validates: Requirements 2.3**
  - [ ]* 1.8 Write property test for login with wrong password (Property 6)
    - **Property 6: Login fails for any wrong password**
    - **Validates: Requirements 2.4**
  - [ ]* 1.9 Write property test for valid login session (Property 7)
    - **Property 7: Valid login produces a correct session**
    - **Validates: Requirements 2.5**
  - [x] 1.10 Implement `logoutUser()` — remove `currentUser` from localStorage, redirect to auth.html
    - _Requirements: 3.4_
  - [ ]* 1.11 Write property test for logout clears session (Property 9)
    - **Property 9: Logout always removes the session**
    - **Validates: Requirements 3.4**

- [x] 2. Build signup form in signup.html
  - [x] 2.1 Add form fields for full name, email, password, and emergency contact phone number; wire submit handler to `signupUser()` from auth.js; display inline error messages for validation failures
    - _Requirements: 1.1, 1.2, 1.3, 1.6, 11.1_

- [x] 3. Build login form in auth.html
  - [x] 3.1 Add email and password fields; wire submit handler to `loginUser()` from auth.js; display inline error on invalid credentials; include link to signup.html
    - _Requirements: 2.1, 2.3, 2.4, 11.1_

- [x] 4. Implement shared utilities in script.js
  - [x] 4.1 Implement `checkSession()` — read `currentUser` from localStorage; if absent, redirect to auth.html
    - _Requirements: 3.1, 3.2, 3.3, 3.5_
  - [ ]* 4.2 Write property test for checkSession redirect (Property 8)
    - **Property 8: Protected pages redirect when session is absent**
    - **Validates: Requirements 3.2, 3.3**
  - [x] 4.3 Implement `initEmergencyButton()` — inject fixed floating button and popup DOM into `<body>`; popup shows "Call emergency contact" and "Call 112" options plus a dismiss button; read emergency contact from `user_<email>` in localStorage; use `window.location.href = "tel:<number>"` for calls; show prompt message if no contact stored
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 11.5_
  - [ ]* 4.4 Write property test for emergency contact tel: href (Property 21)
    - **Property 21: Emergency contact call uses the exact stored number**
    - **Validates: Requirements 10.3**
  - [x] 4.5 Add logout click handler that calls `logoutUser()` from auth.js
    - _Requirements: 3.4_

- [x] 5. Checkpoint — Ensure auth flow and session guard work end-to-end
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Update index.html and dashboard.html
  - [x] 6.1 Add `<script src="script.js">` and call `checkSession()` and `initEmergencyButton()` on page load; read `currentUser.name` from localStorage and render a personalised greeting; ensure navigation cards link to pregnancy.html, period.html, nutrition.html, wellness.html, and the AI chat widget
    - _Requirements: 3.2, 4.1, 4.2, 4.3, 4.4, 11.2, 11.3_
  - [ ]* 6.2 Write property test for dashboard greeting (Property 10)
    - **Property 10: Dashboard greeting contains the stored user name**
    - **Validates: Requirements 4.1**

- [x] 7. Implement pregnancy tracker in pregnancy.html
  - [x] 7.1 Add week number input (1–40) and a submit button; embed a static lookup table (weeks 1–40) with size description, milestone, trimester, diet suggestions, and health tips; implement `getTrimester(week)` returning 1/2/3; implement `showPregnancyInfo(week)` that validates range, looks up the table, and renders results; show inline error for out-of-range input
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_
  - [ ]* 7.2 Write property test for pregnancy lookup completeness (Property 11)
    - **Property 11: Pregnancy lookup returns correct data for every valid week**
    - **Validates: Requirements 5.2, 5.3, 5.4**
  - [ ]* 7.3 Write property test for out-of-range week validation (Property 12)
    - **Property 12: Out-of-range week always produces a validation error**
    - **Validates: Requirements 5.5**
  - [ ]* 7.4 Write property test for trimester boundary logic (Property 13)
    - **Property 13: Trimester boundaries are always correct**
    - **Validates: Requirements 5.6**

- [x] 8. Implement period tracker in period.html
  - [x] 8.1 Add last period date input and cycle length input (default 28); implement `calculateCycle(lastPeriod, cycleLength)` returning `{ nextPeriod, ovulation }` using D+L and D+(L-14) arithmetic; implement `saveCycleData` and `loadCycleData` using localStorage key `periodData`; pre-populate inputs on page load if stored data exists; display at least four pain relief tips
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_
  - [ ]* 8.2 Write property test for cycle date arithmetic (Property 14)
    - **Property 14: Cycle date calculations are arithmetically correct**
    - **Validates: Requirements 6.3, 6.4**
  - [ ]* 8.3 Write property test for period data localStorage round-trip (Property 15)
    - **Property 15: Period data round-trips through localStorage**
    - **Validates: Requirements 6.5, 6.6**

- [x] 9. Implement nutrition calculator in nutrition.js and nutrition.html
  - [x] 9.1 Implement `calculateCalories(age, weight, height, activityLevel)` using the female Mifflin-St Jeor formula: `(10 × weight + 6.25 × height − 5 × age − 161) × activityMultiplier`
    - _Requirements: 7.2_
  - [ ]* 9.2 Write property test for Mifflin-St Jeor formula (Property 16)
    - **Property 16: Mifflin-St Jeor calculation is always correct**
    - **Validates: Requirements 7.2**
  - [x] 9.3 Implement `calculateMacros(calories, goal)` returning `{ protein, carbs, fat }` with goal-based ratios; implement `renderResults(calories, macros)` to display styled result cards
    - _Requirements: 7.3, 7.4_
  - [ ]* 9.4 Write property test for macro consistency (Property 17)
    - **Property 17: Macro targets are consistent with calories and goal**
    - **Validates: Requirements 7.3**
  - [x] 9.5 Update nutrition.html to add form fields for age, weight (kg), height (cm), activity level (select), and health goal (select); wire submit to validation then `calculateCalories` + `calculateMacros` + `renderResults`; show inline error if any field is empty
    - _Requirements: 7.1, 7.5_
  - [ ]* 9.6 Write property test for nutrition form partial submission rejection (Property 18)
    - **Property 18: Nutrition form rejects any partial submission**
    - **Validates: Requirements 7.5**

- [x] 10. Checkpoint — Ensure tracker and calculator features work end-to-end
  - Ensure all tests pass, ask the user if questions arise.

- [x] 11. Implement wellness module in wellness.js and wellness.html
  - [x] 11.1 Implement `showYogaPoses(mood)` — define a map of at least five moods each with at least three pose entries; render poses into the DOM when a mood is selected
    - _Requirements: 8.1, 8.2_
  - [ ]* 11.2 Write property test for mood yoga poses (Property 19)
    - **Property 19: Mood selection always yields at least three yoga poses**
    - **Validates: Requirements 8.2**
  - [x] 11.3 Implement `initBreathingAnimation()` — CSS-driven animation cycling through inhale, hold, exhale phases with visible state label
    - _Requirements: 8.3_
  - [x] 11.4 Implement `generateDailyRoutine()` — output morning, afternoon, and evening activity lists into the DOM
    - _Requirements: 8.5_
  - [x] 11.5 Implement `submitCheckIn(answers)` — accept at least three question answers and render a summary response
    - _Requirements: 8.6_
  - [x] 11.6 Implement `updateStreak()` and `getStreak()` — read/write `wellnessStreak` from localStorage; increment if last visit was yesterday, reset to 1 if gap > 1 day, leave unchanged if same day; display streak count on page
    - _Requirements: 8.7, 8.8, 8.9_
  - [ ]* 11.7 Write property test for streak update rule (Property 20)
    - **Property 20: Streak update rule is always applied correctly**
    - **Validates: Requirements 8.7, 8.8**
  - [x] 11.8 Update wellness.html to include: mood selector with at least five options, breathing exercise section, period pain relief section with at least three poses, daily routine section, mental wellness check-in form with at least three questions, and streak display; wire all controls to wellness.js functions
    - _Requirements: 8.1, 8.3, 8.4, 8.5, 8.6, 8.9, 8.10_

- [x] 12. Convert AI chat to floating widget in ai-chat.js
  - [x] 12.1 Implement `initAIChat()` — inject a `<div>` with `position: fixed; bottom: 24px; right: 24px` into `<body>` containing a small toggle button and a collapsible chat panel; implement `toggleChat()` with smooth CSS transition; ensure widget does not obscure content when closed; match existing BloomCare colour palette
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 11.6_

- [x] 13. Write all property-based tests using fast-check
  - [x]* 13.1 Create test file (or inline test block) importing fast-check; write P1–P21 property tests, each running ≥ 100 iterations, each tagged with `// Feature: bloomcare-enhancements, Property <N>: <property_text>`
    - Covers all 21 properties from the design document
    - _Requirements: 1.2, 1.3, 1.4, 1.6, 2.3, 2.4, 2.5, 3.2, 3.3, 3.4, 4.1, 5.2–5.6, 6.3–6.6, 7.2, 7.3, 7.5, 8.2, 8.7, 8.8, 10.3_

- [x] 14. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [*] 15. Generate code for additional color themes
  - [x] 15.1 Create new theme classes in `style.css` (`.theme-dark`, `.theme-light`, `.theme-blue`, `.theme-green`)
  - [x] 15.2 Ensure existing styles remain unchanged
  - [x] 15.3 Add a JS toggle function in `dashboard.html` to switch between themes dynamically
  - [x] 15.4 Output complete CSS and JS code snippets for integration
  - [x] 15.5 Tag each addition with `// Feature: bloomcare-enhancements, Theme <N>: theme_description`

- [x]* 16. Generate Nutrition Guide page code
  - [x] 16.1 Create or update `nutrition.html` with full layout including: notification panel, navbar with links, page hero section, calculator form (age, gender, height, weight, activity level, pregnancy status), results panel (calories, protein, carbs, fats, chart, food suggestions), and chatbot window
  - [x] 16.2 Ensure existing files (`style.css`, `script.js`, `nutrition.js`) remain unchanged
  - [x] 16.3 Tag each major section with `// Feature: bloomcare-enhancements, Section <N>: section_description`

- [x]* 17. Generate new index file with full homepage layout
  - [x] 17.1 Create `index.html` as the public-facing homepage with: loading screen, notification banner, navbar, hero section with onboarding modal, stats bar, features section, how-it-works section, testimonials section, CTA section, footer, and floating chatbot/FAB
  - [x] 17.2 Ensure existing files (`style.css`, `script.js`, `ai-chat.js`) remain unchanged
  - [x] 17.3 Tag each major section with `<!-- Feature: bloomcare-enhancements, Index <N>: section_description -->`

- [x]* 19. Generate interactive flipping UI for Features
  - [x] 19.1 Replace the Features section in `index.html` with 3D flip-card UI (front: icon + title, back: description + link)
  - [x] 19.2 Add smooth CSS 3D flip transitions, responsive layout, and touch/tap support
  - [x] 19.3 Tag each addition with `<!-- Feature: bloomcare-enhancements, FlipUI <N>: flip_feature_description -->`

- [x]* 20. Add flipping feature cards to Dashboard
  - [x] 20.1 Replace feature cards in `dashboard.html` with 3D flip-card UI (front: icon + title, back: description + quick link)
  - [x] 20.2 Add smooth CSS 3D flip transitions, responsive layout, and touch/tap + keyboard support
  - [x] 20.3 Tag each addition with `<!-- Feature: bloomcare-enhancements, FlipUI <N>: flip_feature_description -->`

- [*] 52. Build BloomCare Website with Pregnancy + Reminder Features
  - [x] 52.1 Create `reminder.js` — Smart Reminder System with CRUD, localStorage (`bloomReminders`), repeat options, browser notifications, toast notifications, and SOS emergency call system
  - [x] 52.2 Update `dashboard.html` — add "Add Reminder" quick action and "Reminders" sidebar link that open the reminder modal
  - [x] 52.3 Update `index.html` — wire "Smart Reminders" feature card to open reminder modal
  - [x] 52.4 Tag each major section with `<!-- Feature: bloomcare-enhancements, PregnancyReminderUI <N>: section_description -->`

- [*] 44. Finalize Pregnancy Care Module
  - [x] 44.1 Rewrite `pregnancy.html` with navbar, notification panel, hero section, two-column layout (left: LMP/due date input + week display card + due date card; right: trimester tabs + weekly timeline)
  - [x] 44.2 Add health alert card, info cards grid (diet, exercise, supplements, doctor visits), and reminders section (form + list with delete + localStorage)
  - [x] 44.3 Add chatbot window + FAB with period-relevant suggestions; keep `style.css`, `script.js` unchanged
  - [x] 44.4 Tag each major section with `<!-- Feature: bloomcare-enhancements, PregnancyUI <N>: section_description -->`

- [*] 42. Finalize BloomCare Website Styling
  - [x] 42.1 Append additional CSS modules to `style.css`: loading screen, scrollbar, dashboard layout, pregnancy page, period tracker, chatbot, theme switcher, SOS emergency system
  - [x] 42.2 Ensure CSS variable tokens and theme classes are defined first, followed by layout modules, feature modules, interactive modules, then responsive queries
  - [x] 42.3 Tag each major section with `/* Feature: bloomcare-enhancements, StyleUI <N>: section_description */`

- [*] 41. Finalize AI Chat Assistant integration
  - [x] 41.1 Update `ai-chat.js` with overlay drawer UI: header with avatar, status dot, close button; message bubbles (bot/user); typing indicator animation
  - [x] 41.2 Add suggestion chips (Period cramps relief, Pregnancy symptoms, Ovulation signs, Nutrition tips, Exercise during pregnancy, Irregular periods)
  - [x] 41.3 Add input area with text field and send button; wire send button, Enter key, suggestion chips, Escape key, close overlay
  - [x] 41.4 Response logic for greetings, period, pregnancy, nutrition, exercise, ovulation, and default fallback
  - [x] 41.5 Attach assistant to "Chat now" card on index.html; keep `style.css` unchanged; tag with `// Feature: bloomcare-enhancements, AIChatUI <N>: section_description`

- [*] 38. Finalize Auth (Login/Signup) module
  - [x] 38.1 Update `auth.html` with full UI: ambient orb backgrounds, back link, central auth card with tab switcher (Sign In / Create Account)
  - [x] 38.2 Login panel: email + password fields with icons, eye toggle, forgot password, submit with spinner, guest mode
  - [x] 38.3 Signup panel: full name, email, password, confirm password, password strength bar, terms checkbox, submit with spinner, guest mode
  - [x] 38.4 Footer privacy note, toast notifications, responsive + accessible (ARIA roles/labels/live regions)
  - [x] 38.5 Keep `style.css` and `auth.js` unchanged; tag sections with `<!-- Feature: bloomcare-enhancements, AuthUI <N>: section_description -->`

- [*] 40. Generate Period Tracker calendar UI (same design)
  - [x] 40.1 Update calendar day highlighting colours: fertile window = green, predicted days = orange
  - [x] 40.2 Tag additions with `<!-- Feature: bloomcare-enhancements, PeriodCalendarUI <N>: section_description -->`

- [*] 33. Update Period Tracker full page
  - [x] 33.1 Update `period.html` with navbar, hero section, and notification panel
  - [x] 33.2 Add calendar card with month navigation, day grid, and legend (Period, Ovulation, Fertile, Predicted)
  - [x] 33.3 Add cycle logging form (start/end dates, flow intensity, save button) and predictions section (Next Period, Ovulation Day, Fertile Window, Avg Cycle Length)
  - [x] 33.4 Add cycle history list with delete option
  - [x] 33.5 Add mood tracker section with emoji buttons and feedback message
  - [x] 33.6 Add tips section with animated cards (Heat Therapy, Gentle Yoga, Hydration, Iron-Rich Foods, Rest, Dark Chocolate)
  - [x] 33.7 Integrate chatbot window and floating action button; keep `style.css`, `script.js` unchanged
  - [x] 33.8 Tag each major section with `<!-- Feature: bloomcare-enhancements, PeriodUI <N>: section_description -->`

- [*] 30. Finalize Nutrition Guide full UI
  - [x] 30.1 Ensure `nutrition.html` has two-column layout: left "Your Details" panel + right "Your Daily Nutrient Targets" panel
  - [x] 30.2 Wire all form fields to `nutrition.js` functions (validation, calculateCalories, calculateMacros, renderResults)
  - [x] 30.3 Add activity level buttons (Sedentary, Light, Moderate, Active, Very Active) as toggle button group
  - [x] 30.4 Ensure donut chart, bar chart, food suggestions, reset button, and localStorage restore all work
  - [x] 30.5 Apply consistent styling matching existing BloomCare palette; keep `style.css`, `script.js`, `nutrition.js` unchanged
  - [x] 30.6 Tag each major section with `<!-- Feature: bloomcare-enhancements, NutritionUI <N>: section_description -->`

- [*] 28. Generate Nutrition Guide full UI (same design)
  - [x] 28.1 Update `nutrition.html` with two-column layout: left panel "Your Details" (Age, Gender, Height, Weight, Activity Level, Pregnancy/Breastfeeding Status) + "Calculate My Nutrients" button
  - [x] 28.2 Right panel "Your Daily Nutrient Targets" showing Calories, Protein, Carbohydrates, Healthy Fats result cards
  - [x] 28.3 Add Macronutrient Split chart with percentages and legend
  - [x] 28.4 Add Recommended Foods section (Eggs, Chicken breast, Brown rice, Oats, Avocado, Olive oil) with short descriptions
  - [x] 28.5 Keep existing files (`style.css`, `script.js`, `nutrition.js`) unchanged
  - [x] 28.6 Tag each major section with `<!-- Feature: bloomcare-enhancements, NutritionUI <N>: section_description -->`

- [*] 23. Generate Nutrition Guide interactive UI
  - [x] 23.1 Create or update `nutrition.html` with full interactive layout including navbar, hero section, calculator form (age, gender, height, weight, activity level, pregnancy status)
  - [x] 23.2 Display results panel with nutrient cards (Calories, Protein, Carbohydrates, Healthy Fats), macronutrient split chart, and food suggestions
  - [x] 23.3 Add attractive UI styling with animations and responsive design
  - [x] 23.4 Integrate chatbot window and floating action button
  - [x] 23.5 Ensure existing files (`style.css`, `script.js`, `nutrition.js`) remain unchanged except for incremental updates
  - [x] 23.6 Tag each major section with `<!-- Feature: bloomcare-enhancements, NutritionUI <N>: section_description -->`

- [x]* 22. Add flipping feature cards to Nutrition Guide
  - [x] 22.1 Update `nutrition.html` to include interactive flip-card UI for nutrient results
  - [x] 22.2 Each nutrient card (Calories, Protein, Carbohydrates, Healthy Fats) flips on hover/tap to reveal detailed info, tips, or food suggestions
  - [x] 22.3 Smooth animations (3D flip effect, responsive design, attractive transitions)
  - [x] 22.4 Existing calculator form, results panel, and chatbot intact
  - [x] 22.5 Existing files (`style.css`, `script.js`, `nutrition.js`) unchanged
  - [x] 22.6 Tagged with `<!-- Feature: bloomcare-enhancements, FlipUI <N>: flip_feature_description -->`

- [*] 21. Enhance Nutrition Guide page with interactive UI
  - [x] 21.1 Update `nutrition.html` to include interactive and attractive UI elements
  - [x] 21.2 Add flipping feature cards for nutrient results (Calories, Protein, Carbs, Fats) so each card flips to show detailed info or tips
  - [x] 21.3 Ensure smooth animations (3D flip effect, responsive design, attractive transitions)
  - [x] 21.4 Keep existing calculator form, results panel, and chatbot intact
  - [x] 21.5 Ensure existing files (`style.css`, `script.js`, `nutrition.js`) remain unchanged except for incremental updates
  - [x] 21.6 Tag each addition with `<!-- Feature: bloomcare-enhancements, FlipUI <N>: flip_feature_description -->`

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- All changes are incremental updates to existing files only — no new files, no renames, no deletions
- Each task references specific requirements for traceability
- Property tests use fast-check with a minimum of 100 iterations each
- `checkSession()` and `initEmergencyButton()` must be called on every protected page load


## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- All changes are incremental updates to existing files only — no new files, no renames, no deletions
- Each task references specific requirements for traceability
- Property tests use fast-check with a minimum of 100 iterations each
- `checkSession()` and `initEmergencyButton()` must be called on every protected page load
