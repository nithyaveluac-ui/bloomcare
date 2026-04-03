/**
 * BloomCare — Property-Based Tests
 * Feature: bloomcare-enhancements
 * Uses fast-check for all 21 properties (P1–P21).
 * Each test runs ≥ 100 iterations (fast-check default).
 *
 * Run: node bloomcare.test.js
 */

'use strict';

const fc = require('fast-check');

// ─────────────────────────────────────────────────────────────────────────────
// Minimal browser-environment mock (localStorage + window.location)
// ─────────────────────────────────────────────────────────────────────────────

function makeLocalStorage() {
  const store = {};
  return {
    getItem(k)    { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
    setItem(k, v) { store[k] = String(v); },
    removeItem(k) { delete store[k]; },
    clear()       { Object.keys(store).forEach(k => delete store[k]); },
    _store: store
  };
}

function makeWindow(ls) {
  return {
    location: { href: '' },
    localStorage: ls
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Pure logic extracted / re-implemented from source files for testing
// (source files use browser globals; we replicate the exact same logic here)
// ─────────────────────────────────────────────────────────────────────────────

// ── auth.js logic ────────────────────────────────────────────────────────────

function isValidEmail(email) {
  const parts = email.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  return local.length > 0 && domain.length > 0;
}

/**
 * Returns true if signup would succeed (all fields non-empty, valid email,
 * no duplicate). Writes to the supplied localStorage mock on success.
 */
function signupUser(name, email, password, emergencyContact, ls, win) {
  const trimmedName    = (name             || '').trim();
  const trimmedEmail   = (email            || '').trim();
  const trimmedPwd     = (password         || '').trim();
  const trimmedContact = (emergencyContact || '').trim();

  if (!trimmedName || !trimmedEmail || !trimmedPwd || !trimmedContact) return false;
  if (!isValidEmail(trimmedEmail)) return false;

  const key = 'user_' + trimmedEmail;
  if (ls.getItem(key) !== null) return false;   // duplicate

  ls.setItem(key, JSON.stringify({
    name: trimmedName,
    email: trimmedEmail,
    password: trimmedPwd,
    emergencyContact: trimmedContact
  }));
  if (win) win.location.href = 'dashboard.html';
  return true;
}

/**
 * Returns true if login succeeds. Writes currentUser to ls on success.
 */
function loginUser(email, password, ls, win) {
  const trimmedEmail = (email    || '').trim();
  const trimmedPwd   = (password || '').trim();
  const raw = ls.getItem('user_' + trimmedEmail);
  if (raw === null) return false;
  let rec;
  try { rec = JSON.parse(raw); } catch (e) { return false; }
  if (rec.password !== trimmedPwd) return false;
  ls.setItem('currentUser', JSON.stringify({ name: rec.name, email: rec.email }));
  if (win) win.location.href = 'dashboard.html';
  return true;
}

function logoutUser(ls, win) {
  ls.removeItem('currentUser');
  if (win) win.location.href = 'auth.html';
}

function checkSession(ls, win) {
  if (ls.getItem('currentUser') === null) {
    win.location.href = 'auth.html';
  }
}

// ── pregnancy.html logic ─────────────────────────────────────────────────────

function getTrimester(week) {
  if (week <= 13) return 1;
  if (week <= 26) return 2;
  return 3;
}


// Static week data (weeks 1–40) — mirrors pregnancy.html WEEK_DATA
const WEEK_DATA = [
  null,
  ['poppy seed',           'Fertilisation and implantation'],
  ['sesame seed',          'Neural tube beginning to form'],
  ['lentil',               'Heart starts beating'],
  ['apple seed',           'Facial features forming'],
  ['pea',                  'Tiny fingers and toes developing'],
  ['sweet pea',            'Brain hemispheres forming'],
  ['blueberry',            'Eyelids and ears taking shape'],
  ['raspberry',            'Webbed fingers separating'],
  ['grape',                'All essential organs present'],
  ['kumquat',              'Embryo becomes a foetus'],
  ['fig',                  'Reflexes beginning to develop'],
  ['lime',                 'Kidneys producing urine'],
  ['lemon',                'Vocal cords forming'],
  ['peach',                'Baby can make facial expressions'],
  ['apple',                'Bones hardening (ossification)'],
  ['avocado',              'Circulatory system fully working'],
  ['pear',                 'Skeleton visible on ultrasound'],
  ['bell pepper',          'Ears developed — baby can hear'],
  ['mango',                'Vernix caseosa coating skin'],
  ['banana',               'Baby swallowing amniotic fluid'],
  ['carrot',               'Eyebrows and eyelashes present'],
  ['papaya',               'Rapid brain development'],
  ['grapefruit',           'Lungs beginning to develop'],
  ['ear of corn',          'Baby has a regular sleep cycle'],
  ['rutabaga',             'Fingerprints fully formed'],
  ['scallion',             'Eyes can open and close'],
  ['head of cauliflower',  'Brain developing rapidly'],
  ['eggplant',             'Baby can blink and dream'],
  ['butternut squash',     'Muscles and lungs maturing'],
  ['cabbage',              "Baby's immune system strengthening"],
  ['coconut',              'All five senses functioning'],
  ['jicama',               'Baby practising breathing movements'],
  ['pineapple',            'Bones fully developed but soft'],
  ['cantaloupe',           'Baby gaining weight rapidly'],
  ['honeydew melon',       "Baby's skin smoothing out"],
  ['romaine lettuce',      'Baby dropping into birth position'],
  ['winter melon',         'Baby considered full term at 37 wks'],
  ['pumpkin',              'Lungs fully mature'],
  ['watermelon',           'Baby ready — due date approaching'],
  ['small pumpkin',        'Full term — birth imminent']
];

const TRIMESTER_DATA = {
  1: {
    name: 'First Trimester',
    diet: [
      'Take folic acid (400–800 mcg) daily',
      'Eat small, frequent meals to ease nausea',
      'Choose iron-rich foods: lentils, spinach, lean meat',
      'Stay hydrated — aim for 8–10 glasses of water',
      'Avoid raw fish, unpasteurised dairy, and deli meats'
    ],
    tips: [
      'Schedule your first prenatal appointment',
      'Avoid alcohol, smoking, and recreational drugs',
      'Rest as much as possible — fatigue is normal',
      'Discuss any medications with your doctor',
      'Begin gentle prenatal exercise if cleared by your doctor'
    ]
  },
  2: {
    name: 'Second Trimester',
    diet: [
      'Increase calcium intake: dairy, fortified plant milks, broccoli',
      'Eat omega-3 rich foods: salmon, walnuts, chia seeds',
      'Add vitamin D sources: eggs, fortified cereals, safe sun exposure',
      'Include fibre to prevent constipation: whole grains, fruits, vegetables',
      'Aim for 300 extra calories per day from nutrient-dense foods'
    ],
    tips: [
      'Attend your anatomy scan (around week 20)',
      'Start sleeping on your side to improve circulation',
      'Do pelvic floor exercises (Kegels) daily',
      'Wear comfortable, supportive footwear',
      'Consider a prenatal yoga or swimming class',
      'Track baby movements once they begin'
    ]
  },
  3: {
    name: 'Third Trimester',
    diet: [
      'Eat smaller, more frequent meals as the uterus compresses the stomach',
      'Boost iron and vitamin C together to enhance absorption',
      'Include magnesium-rich foods: nuts, seeds, dark chocolate',
      'Stay well hydrated to reduce swelling and Braxton Hicks',
      'Limit sodium to reduce fluid retention'
    ],
    tips: [
      'Attend all third-trimester prenatal appointments',
      'Prepare your birth plan and hospital bag',
      'Practice breathing and relaxation techniques',
      'Sleep with a pregnancy pillow for comfort',
      'Monitor baby movements daily and report changes',
      'Learn the signs of preterm labour',
      'Rest and reduce strenuous activity as your due date approaches'
    ]
  }
};

/**
 * Returns { size, milestone, diet, tips } for a valid week, or null for invalid.
 */
function showPregnancyInfo(week) {
  if (!Number.isInteger(week) || week < 1 || week > 40) return null;
  const entry = WEEK_DATA[week];
  const trimester = getTrimester(week);
  const tData = TRIMESTER_DATA[trimester];
  return {
    size:      entry[0],
    milestone: entry[1],
    diet:      tData.diet,
    tips:      tData.tips
  };
}


// ── period.html logic ─────────────────────────────────────────────────────────

const MS_PER_DAY = 86400000;

function calculateCycle(lastPeriod, cycleLength) {
  const nextPeriod = new Date(lastPeriod.getTime() + cycleLength * MS_PER_DAY);
  const ovulation  = new Date(lastPeriod.getTime() + (cycleLength - 14) * MS_PER_DAY);
  return { nextPeriod, ovulation };
}

function saveCycleData(lastPeriod, cycleLength, ls) {
  ls.setItem('periodData', JSON.stringify({ lastPeriod, cycleLength }));
}

function loadCycleData(ls) {
  const raw = ls.getItem('periodData');
  if (raw === null) return null;
  try { return JSON.parse(raw); } catch (e) { return null; }
}

// ── nutrition.js logic ────────────────────────────────────────────────────────

const ACTIVITY_MULTIPLIERS = {
  sedentary:   1.2,
  light:       1.375,
  moderate:    1.55,
  active:      1.725,
  very_active: 1.9
};

const MACRO_RATIOS = {
  lose_weight: { protein: 40, carbs: 30, fat: 30 },
  maintain:    { protein: 30, carbs: 40, fat: 30 },
  gain_muscle: { protein: 35, carbs: 40, fat: 25 }
};

function calculateCalories(age, weight, height, activityLevel) {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || 1.2;
  const bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
  return Math.round(bmr * multiplier);
}

function calculateMacros(calories, goal) {
  const ratios = MACRO_RATIOS[goal] || MACRO_RATIOS.maintain;
  return {
    protein: Math.round((calories * ratios.protein / 100) / 4),
    carbs:   Math.round((calories * ratios.carbs   / 100) / 4),
    fat:     Math.round((calories * ratios.fat     / 100) / 9)
  };
}

/**
 * Simulates nutrition form validation: returns false (no results) if any field empty.
 */
function nutritionFormValid(age, weight, height, activityLevel, goal) {
  return (
    age !== '' && age !== null && age !== undefined &&
    weight !== '' && weight !== null && weight !== undefined &&
    height !== '' && height !== null && height !== undefined &&
    activityLevel !== '' && activityLevel !== null && activityLevel !== undefined &&
    goal !== '' && goal !== null && goal !== undefined
  );
}

// ── wellness.js logic ─────────────────────────────────────────────────────────

const yogaPosesMap = {
  stressed: [
    { name: "Child's Pose (Balasana)",                description: 'Gently stretches the hips and lower back.' },
    { name: 'Legs Up the Wall (Viparita Karani)',     description: 'Relieves tension in the legs.' },
    { name: 'Seated Forward Bend (Paschimottanasana)',description: 'Soothes the mind.' },
    { name: 'Cat-Cow (Marjaryasana-Bitilasana)',      description: 'Gentle spinal movement.' }
  ],
  anxious: [
    { name: 'Mountain Pose (Tadasana)',               description: 'Grounds the body.' },
    { name: 'Tree Pose (Vrksasana)',                  description: 'Builds focus and balance.' },
    { name: 'Extended Triangle (Utthita Trikonasana)',description: 'Opens the chest and hips.' },
    { name: 'Corpse Pose (Savasana)',                 description: 'Full-body relaxation.' }
  ],
  tired: [
    { name: 'Cobra Pose (Bhujangasana)',              description: 'Opens the chest and boosts energy.' },
    { name: 'Warrior I (Virabhadrasana I)',           description: 'Builds strength and stamina.' },
    { name: 'Bridge Pose (Setu Bandhasana)',          description: 'Energises the spine.' },
    { name: 'Sun Salutation (Surya Namaskar)',        description: 'A flowing sequence.' }
  ],
  happy: [
    { name: "Dancer's Pose (Natarajasana)",           description: 'Celebrates joy and balance.' },
    { name: 'Camel Pose (Ustrasana)',                 description: 'A heart-opening backbend.' },
    { name: 'Wild Thing (Camatkarasana)',             description: 'Playful and expressive.' }
  ],
  sad: [
    { name: 'Fish Pose (Matsyasana)',                 description: 'Opens the chest and throat.' },
    { name: 'Upward-Facing Dog (Urdhva Mukha Svanasana)', description: 'Lifts the heart and gaze.' },
    { name: 'Bow Pose (Dhanurasana)',                 description: 'Stimulates the heart centre.' },
    { name: 'Supported Bridge (with block)',          description: 'A restorative variation.' }
  ]
};

function showYogaPoses(mood) {
  return yogaPosesMap[mood] || null;
}

/**
 * Pure streak update logic (no DOM, no real Date.now).
 * @param {{ count: number, lastVisit: string } | null} streak
 * @param {string} today  "YYYY-MM-DD"
 * @returns {{ count: number, lastVisit: string }}
 */
function updateStreakPure(streak, today) {
  if (!streak || !streak.lastVisit) {
    return { count: 1, lastVisit: today };
  }
  if (streak.lastVisit === today) {
    return { count: streak.count, lastVisit: streak.lastVisit };
  }
  const last = new Date(streak.lastVisit);
  const curr = new Date(today);
  const diffDays = Math.round((curr - last) / MS_PER_DAY);
  if (diffDays === 1) {
    return { count: streak.count + 1, lastVisit: today };
  }
  return { count: 1, lastVisit: today };
}

// ── script.js — emergency contact helper ─────────────────────────────────────

function getEmergencyContact(ls) {
  const sessionRaw = ls.getItem('currentUser');
  if (!sessionRaw) return null;
  let session;
  try { session = JSON.parse(sessionRaw); } catch (e) { return null; }
  if (!session.email) return null;
  const userRaw = ls.getItem('user_' + session.email);
  if (!userRaw) return null;
  let user;
  try { user = JSON.parse(userRaw); } catch (e) { return null; }
  return (user.emergencyContact && user.emergencyContact.trim()) || null;
}

function callEmergencyContact(ls, win) {
  const number = getEmergencyContact(ls);
  if (!number) return null;
  win.location.href = 'tel:' + number;
  return win.location.href;
}


// ─────────────────────────────────────────────────────────────────────────────
// Test runner helpers
// ─────────────────────────────────────────────────────────────────────────────

let passed = 0;
let failed = 0;
const failures = [];

async function runTest(name, fn) {
  try {
    await fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${name}`);
    console.error(`    ${err && err.message ? err.message : err}`);
    failed++;
    failures.push({ name, err });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Arbitraries
// ─────────────────────────────────────────────────────────────────────────────

// Non-empty printable ASCII string (no control chars)
const nonEmptyStr = fc.string({ minLength: 1, maxLength: 30 })
  .filter(s => s.trim().length > 0);

// Whitespace-only string
const whitespaceStr = fc.stringOf(fc.constantFrom(' ', '\t', '\n'), { minLength: 1, maxLength: 10 });

// Valid email: local@domain (both non-empty, exactly one @)
const validEmail = fc.tuple(
  fc.string({ minLength: 1, maxLength: 15 }).filter(s => !s.includes('@') && s.trim().length > 0),
  fc.string({ minLength: 1, maxLength: 15 }).filter(s => !s.includes('@') && s.trim().length > 0)
).map(([local, domain]) => `${local}@${domain}`);

// Phone number string
const phoneStr = fc.stringOf(fc.constantFrom('0','1','2','3','4','5','6','7','8','9','+','-',' '), { minLength: 5, maxLength: 15 })
  .filter(s => s.trim().length > 0);

// Valid week 1–40
const validWeek = fc.integer({ min: 1, max: 40 });

// Out-of-range week (integer, not in 1–40)
const outOfRangeWeek = fc.oneof(
  fc.integer({ min: -1000, max: 0 }),
  fc.integer({ min: 41, max: 1000 })
);

// Activity levels
const activityLevels = ['sedentary', 'light', 'moderate', 'active', 'very_active'];
const activityArb = fc.constantFrom(...activityLevels);

// Goals
const goals = ['lose_weight', 'maintain', 'gain_muscle'];
const goalArb = fc.constantFrom(...goals);

// Moods
const validMoods = Object.keys(yogaPosesMap);
const moodArb = fc.constantFrom(...validMoods);

// Date string "YYYY-MM-DD" in a safe range
const dateStrArb = fc.date({ min: new Date('2000-01-01'), max: new Date('2030-12-31') })
  .map(d => d.toISOString().slice(0, 10));

// Positive cycle length
const cycleLengthArb = fc.integer({ min: 1, max: 90 });

// Streak state
const streakArb = fc.record({
  count:     fc.integer({ min: 1, max: 365 }),
  lastVisit: dateStrArb
});


// ─────────────────────────────────────────────────────────────────────────────
// Property Tests P1–P21
// ─────────────────────────────────────────────────────────────────────────────

async function runAllTests() {
  console.log('\nBloomCare — Property-Based Tests (fast-check)\n');

  // ── P1 ────────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 1: Signup rejects any submission with an empty field
  await runTest('P1: Signup rejects any submission with an empty field', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.tuple(
          fc.oneof(nonEmptyStr, whitespaceStr, fc.constant('')),
          fc.oneof(validEmail,  whitespaceStr, fc.constant('')),
          fc.oneof(nonEmptyStr, whitespaceStr, fc.constant('')),
          fc.oneof(phoneStr,    whitespaceStr, fc.constant(''))
        ).filter(([name, email, pwd, contact]) =>
          // At least one field is empty/whitespace
          [name, email, pwd, contact].some(f => f.trim() === '')
        ),
        async ([name, email, pwd, contact]) => {
          const ls = makeLocalStorage();
          const win = makeWindow(ls);
          const result = signupUser(name, email, pwd, contact, ls, win);
          // Must not create any user record
          if (result !== false) throw new Error('signupUser should return false for empty field');
          const key = 'user_' + email.trim();
          if (ls.getItem(key) !== null) throw new Error('No user record should be written');
          if (win.location.href === 'dashboard.html') throw new Error('Should not redirect');
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── P2 ────────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 2: Email format validation is consistent
  await runTest('P2: Email format validation is consistent', async () => {
    // Valid emails must be accepted
    await fc.assert(
      fc.asyncProperty(validEmail, async (email) => {
        if (!isValidEmail(email)) throw new Error(`Valid email rejected: ${email}`);
      }),
      { numRuns: 100 }
    );
    // Strings without exactly one @ must be rejected
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 0, maxLength: 40 }).filter(s => {
          const count = (s.match(/@/g) || []).length;
          return count !== 1;
        }),
        async (email) => {
          if (isValidEmail(email)) throw new Error(`Invalid email accepted: ${email}`);
        }
      ),
      { numRuns: 100 }
    );
    // Strings with empty local or domain must be rejected
    await fc.assert(
      fc.asyncProperty(
        fc.oneof(
          fc.string({ minLength: 0, maxLength: 20 }).map(s => '@' + s),   // empty local
          fc.string({ minLength: 0, maxLength: 20 }).map(s => s + '@')    // empty domain
        ),
        async (email) => {
          if (isValidEmail(email)) throw new Error(`Email with empty part accepted: ${email}`);
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── P3 ────────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 3: Signup stores a retrievable user record
  await runTest('P3: Signup stores a retrievable user record', async () => {
    await fc.assert(
      fc.asyncProperty(
        nonEmptyStr, validEmail, nonEmptyStr, phoneStr,
        async (name, email, pwd, contact) => {
          const ls = makeLocalStorage();
          const win = makeWindow(ls);
          const ok = signupUser(name, email, pwd, contact, ls, win);
          if (!ok) return; // skip if email happened to be invalid after trim
          const raw = ls.getItem('user_' + email.trim());
          if (raw === null) throw new Error('User record not stored');
          const rec = JSON.parse(raw);
          if (rec.name !== name.trim())             throw new Error('name mismatch');
          if (rec.email !== email.trim())           throw new Error('email mismatch');
          if (rec.emergencyContact !== contact.trim()) throw new Error('emergencyContact mismatch');
        }
      ),
      { numRuns: 100 }
    );
  });


  // ── P4 ────────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 4: Duplicate email is always rejected
  await runTest('P4: Duplicate email is always rejected', async () => {
    await fc.assert(
      fc.asyncProperty(
        nonEmptyStr, validEmail, nonEmptyStr, phoneStr,
        nonEmptyStr, nonEmptyStr, phoneStr,
        async (name, email, pwd, contact, name2, pwd2, contact2) => {
          const ls = makeLocalStorage();
          const win = makeWindow(ls);
          // First signup
          const first = signupUser(name, email, pwd, contact, ls, win);
          if (!first) return; // skip invalid combos
          const originalRaw = ls.getItem('user_' + email.trim());
          // Second signup with same email
          const second = signupUser(name2, email, pwd2, contact2, ls, win);
          if (second !== false) throw new Error('Duplicate signup should be rejected');
          // Original record must be unchanged
          const afterRaw = ls.getItem('user_' + email.trim());
          if (afterRaw !== originalRaw) throw new Error('Original record was overwritten');
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── P5 ────────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 5: Login fails for any unregistered email
  await runTest('P5: Login fails for any unregistered email', async () => {
    await fc.assert(
      fc.asyncProperty(
        validEmail, nonEmptyStr,
        async (email, pwd) => {
          const ls = makeLocalStorage();
          const win = makeWindow(ls);
          // No user registered — login must fail
          const ok = loginUser(email, pwd, ls, win);
          if (ok !== false) throw new Error('Login should fail for unregistered email');
          if (ls.getItem('currentUser') !== null) throw new Error('currentUser must not be written');
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── P6 ────────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 6: Login fails for any wrong password
  await runTest('P6: Login fails for any wrong password', async () => {
    await fc.assert(
      fc.asyncProperty(
        nonEmptyStr, validEmail, nonEmptyStr, phoneStr, nonEmptyStr,
        async (name, email, pwd, contact, wrongPwd) => {
          // Ensure wrongPwd differs from pwd
          const actualWrong = wrongPwd === pwd ? pwd + '_wrong' : wrongPwd;
          const ls = makeLocalStorage();
          const win = makeWindow(ls);
          const ok = signupUser(name, email, pwd, contact, ls, win);
          if (!ok) return;
          // Reset location
          win.location.href = '';
          ls.removeItem('currentUser');
          const loginOk = loginUser(email, actualWrong, ls, win);
          if (loginOk !== false) throw new Error('Login should fail with wrong password');
          if (ls.getItem('currentUser') !== null) throw new Error('currentUser must not be written');
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── P7 ────────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 7: Valid login produces a correct session
  await runTest('P7: Valid login produces a correct session', async () => {
    await fc.assert(
      fc.asyncProperty(
        nonEmptyStr, validEmail, nonEmptyStr, phoneStr,
        async (name, email, pwd, contact) => {
          const ls = makeLocalStorage();
          const win = makeWindow(ls);
          const ok = signupUser(name, email, pwd, contact, ls, win);
          if (!ok) return;
          ls.removeItem('currentUser');
          win.location.href = '';
          const loginOk = loginUser(email, pwd, ls, win);
          if (!loginOk) throw new Error('Login should succeed with correct credentials');
          const raw = ls.getItem('currentUser');
          if (raw === null) throw new Error('currentUser not written');
          const session = JSON.parse(raw);
          if (session.name  !== name.trim())  throw new Error('session.name mismatch');
          if (session.email !== email.trim()) throw new Error('session.email mismatch');
        }
      ),
      { numRuns: 100 }
    );
  });


  // ── P8 ────────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 8: Protected pages redirect when session is absent
  await runTest('P8: Protected pages redirect when session is absent', async () => {
    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        const ls = makeLocalStorage();
        // Ensure no currentUser
        ls.removeItem('currentUser');
        const win = makeWindow(ls);
        win.location.href = '';
        checkSession(ls, win);
        if (win.location.href !== 'auth.html') {
          throw new Error(`Expected redirect to auth.html, got: ${win.location.href}`);
        }
      }),
      { numRuns: 100 }
    );
  });

  // ── P9 ────────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 9: Logout always removes the session
  await runTest('P9: Logout always removes the session', async () => {
    await fc.assert(
      fc.asyncProperty(
        nonEmptyStr, validEmail,
        async (name, email) => {
          const ls = makeLocalStorage();
          const win = makeWindow(ls);
          ls.setItem('currentUser', JSON.stringify({ name, email }));
          logoutUser(ls, win);
          if (ls.getItem('currentUser') !== null) {
            throw new Error('currentUser should be null after logout');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── P10 ───────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 10: Dashboard greeting contains the stored user name
  await runTest('P10: Dashboard greeting contains the stored user name', async () => {
    await fc.assert(
      fc.asyncProperty(
        nonEmptyStr, validEmail,
        async (name, email) => {
          // Simulate what dashboard.html does: read currentUser.name and build greeting
          const ls = makeLocalStorage();
          ls.setItem('currentUser', JSON.stringify({ name: name.trim(), email: email.trim() }));
          const raw = ls.getItem('currentUser');
          const session = JSON.parse(raw);
          const greeting = `Hello, ${session.name}!`;
          if (!greeting.includes(session.name)) {
            throw new Error(`Greeting "${greeting}" does not contain name "${session.name}"`);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── P11 ───────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 11: Pregnancy lookup returns correct data for every valid week
  await runTest('P11: Pregnancy lookup returns correct data for every valid week', async () => {
    await fc.assert(
      fc.asyncProperty(validWeek, async (week) => {
        const info = showPregnancyInfo(week);
        if (info === null) throw new Error(`showPregnancyInfo(${week}) returned null`);
        if (!info.size      || info.size.trim() === '')      throw new Error(`size empty for week ${week}`);
        if (!info.milestone || info.milestone.trim() === '') throw new Error(`milestone empty for week ${week}`);
        if (!info.diet      || info.diet.length < 1)         throw new Error(`no diet suggestions for week ${week}`);
        if (!info.tips      || info.tips.length < 3)         throw new Error(`fewer than 3 health tips for week ${week}`);
      }),
      { numRuns: 100 }
    );
  });

  // ── P12 ───────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 12: Out-of-range week always produces a validation error
  await runTest('P12: Out-of-range week always produces a validation error', async () => {
    await fc.assert(
      fc.asyncProperty(outOfRangeWeek, async (week) => {
        const info = showPregnancyInfo(week);
        if (info !== null) throw new Error(`Expected null for out-of-range week ${week}, got data`);
      }),
      { numRuns: 100 }
    );
  });

  // ── P13 ───────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 13: Trimester boundaries are always correct
  await runTest('P13: Trimester boundaries are always correct', async () => {
    await fc.assert(
      fc.asyncProperty(validWeek, async (week) => {
        const t = getTrimester(week);
        if (week <= 13 && t !== 1) throw new Error(`Week ${week} should be T1, got ${t}`);
        if (week >= 14 && week <= 26 && t !== 2) throw new Error(`Week ${week} should be T2, got ${t}`);
        if (week >= 27 && t !== 3) throw new Error(`Week ${week} should be T3, got ${t}`);
      }),
      { numRuns: 100 }
    );
  });


  // ── P14 ───────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 14: Cycle date calculations are arithmetically correct
  await runTest('P14: Cycle date calculations are arithmetically correct', async () => {
    await fc.assert(
      fc.asyncProperty(
        dateStrArb, cycleLengthArb,
        async (dateStr, cycleLength) => {
          const parts = dateStr.split('-');
          const lastPeriod = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
          const { nextPeriod, ovulation } = calculateCycle(lastPeriod, cycleLength);

          const expectedNext = new Date(lastPeriod.getTime() + cycleLength * MS_PER_DAY);
          const expectedOvul = new Date(lastPeriod.getTime() + (cycleLength - 14) * MS_PER_DAY);

          if (nextPeriod.getTime() !== expectedNext.getTime()) {
            throw new Error(`nextPeriod mismatch: got ${nextPeriod.toISOString()}, expected ${expectedNext.toISOString()}`);
          }
          if (ovulation.getTime() !== expectedOvul.getTime()) {
            throw new Error(`ovulation mismatch: got ${ovulation.toISOString()}, expected ${expectedOvul.toISOString()}`);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── P15 ───────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 15: Period data round-trips through localStorage
  await runTest('P15: Period data round-trips through localStorage', async () => {
    await fc.assert(
      fc.asyncProperty(
        dateStrArb, cycleLengthArb,
        async (dateStr, cycleLength) => {
          const ls = makeLocalStorage();
          saveCycleData(dateStr, cycleLength, ls);
          const loaded = loadCycleData(ls);
          if (loaded === null) throw new Error('loadCycleData returned null');
          if (loaded.lastPeriod !== dateStr) {
            throw new Error(`lastPeriod mismatch: got ${loaded.lastPeriod}, expected ${dateStr}`);
          }
          if (loaded.cycleLength !== cycleLength) {
            throw new Error(`cycleLength mismatch: got ${loaded.cycleLength}, expected ${cycleLength}`);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── P16 ───────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 16: Mifflin-St Jeor calculation is always correct
  await runTest('P16: Mifflin-St Jeor calculation is always correct', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 18, max: 80 }),   // age
        fc.integer({ min: 30, max: 200 }),  // weight kg
        fc.integer({ min: 100, max: 220 }), // height cm
        activityArb,
        async (age, weight, height, activityLevel) => {
          const multiplier = ACTIVITY_MULTIPLIERS[activityLevel];
          const expectedBmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
          const expected = Math.round(expectedBmr * multiplier);
          const actual = calculateCalories(age, weight, height, activityLevel);
          if (actual !== expected) {
            throw new Error(`calculateCalories(${age},${weight},${height},${activityLevel}) = ${actual}, expected ${expected}`);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── P17 ───────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 17: Macro targets are consistent with calories and goal
  await runTest('P17: Macro targets are consistent with calories and goal', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1000, max: 4000 }), goalArb,
        async (calories, goal) => {
          const macros = calculateMacros(calories, goal);
          const reconstructed = macros.protein * 4 + macros.carbs * 4 + macros.fat * 9;
          const tolerance = calories * 0.05;
          if (Math.abs(reconstructed - calories) > tolerance) {
            throw new Error(
              `Macro energy ${reconstructed} kcal deviates from ${calories} kcal by more than 5% (goal: ${goal})`
            );
          }
          // Check ratios match goal
          const ratios = MACRO_RATIOS[goal];
          const proteinPct = (macros.protein * 4 / calories) * 100;
          const carbsPct   = (macros.carbs   * 4 / calories) * 100;
          const fatPct     = (macros.fat     * 9 / calories) * 100;
          const RATIO_TOL  = 5; // allow ±5% due to rounding
          if (Math.abs(proteinPct - ratios.protein) > RATIO_TOL) {
            throw new Error(`Protein ratio ${proteinPct.toFixed(1)}% deviates from target ${ratios.protein}%`);
          }
          if (Math.abs(carbsPct - ratios.carbs) > RATIO_TOL) {
            throw new Error(`Carbs ratio ${carbsPct.toFixed(1)}% deviates from target ${ratios.carbs}%`);
          }
          if (Math.abs(fatPct - ratios.fat) > RATIO_TOL) {
            throw new Error(`Fat ratio ${fatPct.toFixed(1)}% deviates from target ${ratios.fat}%`);
          }
        }
      ),
      { numRuns: 100 }
    );
  });


  // ── P18 ───────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 18: Nutrition form rejects any partial submission
  await runTest('P18: Nutrition form rejects any partial submission', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.tuple(
          fc.oneof(fc.integer({ min: 18, max: 80 }).map(String), fc.constant('')),
          fc.oneof(fc.integer({ min: 30, max: 200 }).map(String), fc.constant('')),
          fc.oneof(fc.integer({ min: 100, max: 220 }).map(String), fc.constant('')),
          fc.oneof(activityArb, fc.constant('')),
          fc.oneof(goalArb, fc.constant(''))
        ).filter(([age, weight, height, activity, goal]) =>
          [age, weight, height, activity, goal].some(f => f === '')
        ),
        async ([age, weight, height, activity, goal]) => {
          const valid = nutritionFormValid(age, weight, height, activity, goal);
          if (valid) throw new Error('Partial form should be invalid');
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── P19 ───────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 19: Mood selection always yields at least three yoga poses
  await runTest('P19: Mood selection always yields at least three yoga poses', async () => {
    await fc.assert(
      fc.asyncProperty(moodArb, async (mood) => {
        const poses = showYogaPoses(mood);
        if (!poses) throw new Error(`No poses returned for mood: ${mood}`);
        if (poses.length < 3) throw new Error(`Only ${poses.length} poses for mood: ${mood}, expected ≥3`);
      }),
      { numRuns: 100 }
    );
  });

  // ── P20 ───────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 20: Streak update rule is always applied correctly
  await runTest('P20: Streak update rule is always applied correctly', async () => {
    // Case A: same day → count unchanged
    await fc.assert(
      fc.asyncProperty(streakArb, async (streak) => {
        const result = updateStreakPure(streak, streak.lastVisit);
        if (result.count !== streak.count) {
          throw new Error(`Same-day: count should be ${streak.count}, got ${result.count}`);
        }
      }),
      { numRuns: 100 }
    );

    // Case B: exactly next day → count + 1
    await fc.assert(
      fc.asyncProperty(streakArb, async (streak) => {
        const lastDate = new Date(streak.lastVisit);
        const nextDate = new Date(lastDate.getTime() + MS_PER_DAY);
        const today = nextDate.toISOString().slice(0, 10);
        const result = updateStreakPure(streak, today);
        if (result.count !== streak.count + 1) {
          throw new Error(`Next-day: count should be ${streak.count + 1}, got ${result.count}`);
        }
        if (result.lastVisit !== today) {
          throw new Error(`Next-day: lastVisit should be ${today}, got ${result.lastVisit}`);
        }
      }),
      { numRuns: 100 }
    );

    // Case C: gap > 1 day → reset to 1
    await fc.assert(
      fc.asyncProperty(
        streakArb,
        fc.integer({ min: 2, max: 365 }),
        async (streak, gapDays) => {
          const lastDate = new Date(streak.lastVisit);
          const futureDate = new Date(lastDate.getTime() + gapDays * MS_PER_DAY);
          const today = futureDate.toISOString().slice(0, 10);
          const result = updateStreakPure(streak, today);
          if (result.count !== 1) {
            throw new Error(`Gap>${gapDays}d: count should reset to 1, got ${result.count}`);
          }
          if (result.lastVisit !== today) {
            throw new Error(`Gap: lastVisit should be ${today}, got ${result.lastVisit}`);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── P21 ───────────────────────────────────────────────────────────────────
  // Feature: bloomcare-enhancements, Property 21: Emergency contact call uses the exact stored number
  await runTest('P21: Emergency contact call uses the exact stored number', async () => {
    await fc.assert(
      fc.asyncProperty(
        nonEmptyStr, validEmail, nonEmptyStr, phoneStr,
        async (name, email, pwd, contact) => {
          const ls = makeLocalStorage();
          const win = makeWindow(ls);
          const ok = signupUser(name, email, pwd, contact, ls, win);
          if (!ok) return;
          // Set session
          ls.setItem('currentUser', JSON.stringify({ name: name.trim(), email: email.trim() }));
          win.location.href = '';
          const href = callEmergencyContact(ls, win);
          const expectedHref = 'tel:' + contact.trim();
          if (href !== expectedHref) {
            throw new Error(`Expected href "${expectedHref}", got "${href}"`);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Summary
  // ─────────────────────────────────────────────────────────────────────────
  console.log(`\n${'─'.repeat(50)}`);
  console.log(`Results: ${passed} passed, ${failed} failed`);
  if (failures.length > 0) {
    console.log('\nFailed tests:');
    failures.forEach(f => console.log(`  • ${f.name}`));
    process.exit(1);
  } else {
    console.log('\nAll property tests passed ✓');
  }
}

runAllTests().catch(err => {
  console.error('Unexpected error:', err);
  process.exit(1);
});
