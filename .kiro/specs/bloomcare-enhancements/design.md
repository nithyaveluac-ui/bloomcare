# Design Document: BloomCare Enhancements

## Overview

BloomCare is a client-side-only women's healthcare web application. This design covers making all existing features fully functional using only HTML, CSS, and vanilla JavaScript with localStorage for persistence. No backend, no new files, no build tools.

The enhancements span nine functional areas: authentication, dashboard, pregnancy tracker, period tracker, nutrition calculator, wellness/yoga module, AI chat widget, emergency button, and UI consistency. All logic lives in the existing JS files; all styling extends the existing CSS files.

---

## Architecture

The application follows a flat, single-page-per-feature architecture with shared utilities in `script.js`.

```mermaid
graph TD
    A[auth.html] -->|login success| B[dashboard.html]
    C[signup.html] -->|signup success| B
    B --> D[pregnancy.html]
    B --> E[period.html]
    B --> F[nutrition.html]
    B --> G[wellness.html]
    H[script.js] -->|checkSession + Emergency Button| B
    H -->|checkSession + Emergency Button| D
    H -->|checkSession + Emergency Button| E
    H -->|checkSession + Emergency Button| F
    H -->|checkSession + Emergency Button| G
    I[ai-chat.js] -->|floating widget| B
    I -->|floating widget| D
    I -->|floating widget| E
    I -->|floating widget| F
    I -->|floating widget| G
```

**Data flow**: Every protected page calls `checkSession()` on load. If no `currentUser` key exists in localStorage, the browser is redirected to `auth.html`. All feature data is read/written to localStorage using feature-specific keys.

---

## Components and Interfaces

### auth.js — Authentication

Handles signup, login, and logout. Operates on `auth.html` and `signup.html`.

```
signupUser(name, email, password, emergencyContact) → void
loginUser(email, password) → void
logoutUser() → void
```

localStorage keys:
- `user_<email>` — serialised user record `{ name, email, password, emergencyContact }`
- `currentUser` — session object `{ name, email }`

### script.js — Shared Utilities + Emergency Button

```
checkSession() → void   // redirects to auth.html if no currentUser
initEmergencyButton() → void  // injects floating button + popup DOM
```

Called at the top of every protected page's inline `<script>` block.

### pregnancy.html (inline script)

```
showPregnancyInfo(week: number) → void
getTrimester(week: number) → 1 | 2 | 3
```

No external persistence needed; data is static lookup tables embedded in the script.

### period.html (inline script)

```
calculateCycle(lastPeriod: Date, cycleLength: number) → { nextPeriod: Date, ovulation: Date }
saveCycleData(lastPeriod: string, cycleLength: number) → void
loadCycleData() → { lastPeriod: string, cycleLength: number } | null
```

localStorage key: `periodData` — `{ lastPeriod: "YYYY-MM-DD", cycleLength: number }`

### nutrition.js — Nutrition Calculator

```
calculateCalories(age, weight, height, activityLevel) → number  // Mifflin-St Jeor (female)
calculateMacros(calories, goal) → { protein: number, carbs: number, fat: number }
renderResults(calories, macros) → void
```

### wellness.js — Wellness Module

```
showYogaPoses(mood: string) → void
initBreathingAnimation() → void
generateDailyRoutine() → void
submitCheckIn(answers: string[]) → void
updateStreak() → void
getStreak() → number
```

localStorage keys:
- `wellnessStreak` — `{ count: number, lastVisit: "YYYY-MM-DD" }`

### ai-chat.js — Floating Chat Widget

```
initAIChat() → void   // creates and appends widget DOM, binds toggle events
toggleChat() → void
sendMessage(text: string) → void
```

The widget is a `<div>` injected into `<body>` with `position: fixed; bottom: 24px; right: 24px`.

### script.js — Emergency Button

The emergency button is a `<div>` injected into `<body>` with `position: fixed`. It reads `currentUser.emergencyContact` (stored during signup) from the user record in localStorage.

---

## Data Models

### User Record (localStorage key: `user_<email>`)

```json
{
  "name": "string",
  "email": "string",
  "password": "string",
  "emergencyContact": "string"
}
```

### Session (localStorage key: `currentUser`)

```json
{
  "name": "string",
  "email": "string"
}
```

### Period Data (localStorage key: `periodData`)

```json
{
  "lastPeriod": "YYYY-MM-DD",
  "cycleLength": 28
}
```

### Wellness Streak (localStorage key: `wellnessStreak`)

```json
{
  "count": 5,
  "lastVisit": "YYYY-MM-DD"
}
```

### Pregnancy Data

Static lookup table (no localStorage). Keyed by week number 1–40. Each entry:

```json
{
  "week": 12,
  "size": "lime",
  "milestone": "Reflexes developing",
  "trimester": 1
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

**Property Reflection**: Before listing properties, redundancies were eliminated:
- Requirements 5.2, 5.3, 5.4 all read from the same static lookup table for a given week — combined into one property.
- Requirements 6.3 and 6.4 are both date arithmetic on the same inputs — combined into one property.
- Requirements 6.5 and 6.6 are a localStorage round-trip pair — combined into one property.
- Requirements 8.7 and 8.8 describe two sides of the same streak update rule — combined into one property.

---

### Property 1: Signup rejects any submission with an empty field

*For any* signup form submission where at least one of the four fields (name, email, password, emergencyContact) is empty or whitespace-only, the system shall not create a user record in localStorage and shall not redirect.

**Validates: Requirements 1.2**

---

### Property 2: Email format validation is consistent

*For any* string, the email validation function shall accept it if and only if it matches a standard email pattern (contains exactly one `@` with non-empty local and domain parts).

**Validates: Requirements 1.3**

---

### Property 3: Signup stores a retrievable user record

*For any* valid signup submission (name, email, password, emergencyContact), after the signup completes, reading `localStorage.getItem("user_" + email)` and parsing the JSON shall return an object whose name, email, and emergencyContact fields equal the submitted values.

**Validates: Requirements 1.4**

---

### Property 4: Duplicate email is always rejected

*For any* email that already has a corresponding key in localStorage, a signup attempt with that same email shall be rejected and no existing record shall be overwritten.

**Validates: Requirements 1.6**

---

### Property 5: Login fails for any unregistered email

*For any* email string that has no corresponding key in localStorage, calling the login function shall not write a `currentUser` entry to localStorage.

**Validates: Requirements 2.3**

---

### Property 6: Login fails for any wrong password

*For any* registered user, calling the login function with a password that does not equal the stored password shall not write a `currentUser` entry to localStorage.

**Validates: Requirements 2.4**

---

### Property 7: Valid login produces a correct session

*For any* registered user, calling the login function with the correct password shall write a `currentUser` entry to localStorage whose `name` and `email` fields equal the stored user record's values.

**Validates: Requirements 2.5**

---

### Property 8: Protected pages redirect when session is absent

*For any* protected page, if `localStorage.getItem("currentUser")` returns null or is absent when `checkSession()` is called, the function shall set `window.location` to `auth.html`.

**Validates: Requirements 3.2, 3.3**

---

### Property 9: Logout always removes the session

*For any* state where `currentUser` exists in localStorage, calling `logoutUser()` shall result in `localStorage.getItem("currentUser")` returning null.

**Validates: Requirements 3.4**

---

### Property 10: Dashboard greeting contains the stored user name

*For any* session object stored under `currentUser`, the greeting text rendered on the dashboard shall contain the `name` field from that session object.

**Validates: Requirements 4.1**

---

### Property 11: Pregnancy lookup returns correct data for every valid week

*For any* week number in the range 1–40, calling `showPregnancyInfo(week)` shall display a non-empty size description, a non-empty milestone, at least one diet suggestion, and at least three health tips corresponding to that week's trimester.

**Validates: Requirements 5.2, 5.3, 5.4**

---

### Property 12: Out-of-range week always produces a validation error

*For any* integer outside the range 1–40 (including 0, negative numbers, and numbers > 40), the pregnancy tracker shall display an error message and shall not render any tracker results.

**Validates: Requirements 5.5**

---

### Property 13: Trimester boundaries are always correct

*For any* week w in 1–40, `getTrimester(w)` shall return 1 if w ≤ 13, 2 if 14 ≤ w ≤ 26, and 3 if w ≥ 27.

**Validates: Requirements 5.6**

---

### Property 14: Cycle date calculations are arithmetically correct

*For any* last period date D and cycle length L (positive integer), the calculated next period date shall equal D + L days, and the calculated ovulation date shall equal D + (L − 14) days.

**Validates: Requirements 6.3, 6.4**

---

### Property 15: Period data round-trips through localStorage

*For any* last period date and cycle length submitted via the period tracker, reading `localStorage.getItem("periodData")` and parsing the JSON shall return an object whose `lastPeriod` and `cycleLength` fields equal the submitted values; and on a subsequent page load, those values shall pre-populate the form inputs.

**Validates: Requirements 6.5, 6.6**

---

### Property 16: Mifflin-St Jeor calculation is always correct

*For any* combination of age (years), weight (kg), height (cm), and activity multiplier, `calculateCalories` shall return a value equal to `(10 × weight + 6.25 × height − 5 × age − 161) × activityMultiplier` (female formula), within floating-point rounding tolerance.

**Validates: Requirements 7.2**

---

### Property 17: Macro targets are consistent with calories and goal

*For any* calorie value and health goal, the sum of calories from the returned macros (protein × 4 + carbs × 4 + fat × 9) shall equal the input calorie value within a 5% tolerance, and each macro's proportion shall match the goal's defined ratio.

**Validates: Requirements 7.3**

---

### Property 18: Nutrition form rejects any partial submission

*For any* nutrition form submission where at least one required field is empty, the system shall not display results.

**Validates: Requirements 7.5**

---

### Property 19: Mood selection always yields at least three yoga poses

*For any* mood value in the defined mood set, calling `showYogaPoses(mood)` shall render at least three pose entries in the DOM.

**Validates: Requirements 8.2**

---

### Property 20: Streak update rule is always applied correctly

*For any* stored streak state `{ count, lastVisit }` and current date D:
- If D equals lastVisit, the streak count shall remain unchanged.
- If D is exactly one calendar day after lastVisit, the streak count shall increment by 1 and lastVisit shall be updated to D.
- If D is more than one calendar day after lastVisit, the streak count shall reset to 1 and lastVisit shall be updated to D.

**Validates: Requirements 8.7, 8.8**

---

### Property 21: Emergency contact call uses the exact stored number

*For any* emergency contact number string stored in localStorage, when the "call emergency contact" option is selected, the `href` set on `window.location` shall equal `"tel:" + storedNumber` exactly.

**Validates: Requirements 10.3**

---

## Error Handling

| Scenario | Behaviour |
|---|---|
| Signup with empty/whitespace field | Inline error message; no localStorage write |
| Signup with invalid email format | Inline error on email field |
| Signup with duplicate email | Inline error; existing record untouched |
| Login with unknown email or wrong password | Generic "invalid credentials" message (no detail about which is wrong) |
| Protected page load without session | Immediate redirect to auth.html |
| Pregnancy week out of range | Inline validation error; results hidden |
| Nutrition form partially filled | Inline validation error; results hidden |
| Emergency button with no stored contact | Popup message prompting user to add contact; no tel: call attempted |
| localStorage unavailable (private browsing) | Graceful degradation: show a banner warning that data will not persist |

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. They are complementary:
- Unit tests cover specific examples, integration points, and edge cases.
- Property tests verify universal correctness across randomised inputs.

### Unit Tests (specific examples and edge cases)

- Signup form renders all four fields (Req 1.1)
- Successful signup redirects to dashboard.html (Req 1.5)
- Login form renders email and password fields (Req 2.1)
- Successful login redirects to dashboard.html (Req 2.6)
- `checkSession()` function is exported from script.js (Req 3.5)
- Dashboard renders links for all five modules (Req 4.2, 4.3)
- Emergency button is present in the DOM on protected pages (Req 4.4, 10.1)
- Emergency popup contains both call options (Req 10.2)
- No emergency contact stored → prompt shown, no tel: call (Req 10.4)
- Mood selector renders at least five options (Req 8.1)
- Period pain relief section contains at least three poses (Req 8.4)
- Pain relief tips list contains at least four items (Req 6.7)
- Pregnancy week input is present (Req 5.1)

### Property-Based Tests

Use a property-based testing library appropriate for the target language. For vanilla JS, use **fast-check**.

Each property test must run a minimum of **100 iterations**.

Each test must be tagged with a comment in the format:
`// Feature: bloomcare-enhancements, Property <N>: <property_text>`

| Property | Test Description |
|---|---|
| P1 | Generate partial signup inputs; assert no localStorage write |
| P2 | Generate valid/invalid email strings; assert acceptance/rejection |
| P3 | Generate valid signup data; assert localStorage round-trip |
| P4 | Register a user; attempt duplicate signup; assert rejection |
| P5 | Generate unregistered emails; assert login fails |
| P6 | Register user; generate wrong passwords; assert login fails |
| P7 | Register user; login with correct password; assert session fields |
| P8 | Call checkSession() with no currentUser; assert redirect |
| P9 | Set currentUser; call logout; assert currentUser is null |
| P10 | Generate session objects; render greeting; assert name present |
| P11 | Generate weeks 1–40; assert all lookup fields non-empty |
| P12 | Generate integers outside 1–40; assert error shown, no results |
| P13 | Generate weeks 1–40; assert getTrimester returns correct value |
| P14 | Generate dates and cycle lengths; assert date arithmetic |
| P15 | Generate period data; submit; reload; assert pre-population |
| P16 | Generate age/weight/height/activity; assert formula result |
| P17 | Generate calories and goals; assert macro sum and ratios |
| P18 | Generate partial nutrition inputs; assert no results rendered |
| P19 | For each mood; assert at least three poses rendered |
| P20 | Generate streak states and dates; assert all three streak rules |
| P21 | Generate phone number strings; assert tel: href construction |
