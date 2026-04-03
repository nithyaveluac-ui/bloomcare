// wellness.js — BloomCare Wellness Module

const yogaPosesMap = {
  stressed: [
    { name: 'Child\'s Pose (Balasana)', description: 'Gently stretches the hips and lower back, calming the nervous system.' },
    { name: 'Legs Up the Wall (Viparita Karani)', description: 'Relieves tension in the legs and promotes deep relaxation.' },
    { name: 'Seated Forward Bend (Paschimottanasana)', description: 'Soothes the mind and releases tightness in the spine.' },
    { name: 'Cat-Cow (Marjaryasana-Bitilasana)', description: 'Gentle spinal movement that eases stress and improves breath awareness.' }
  ],
  anxious: [
    { name: 'Mountain Pose (Tadasana)', description: 'Grounds the body and encourages steady, mindful breathing.' },
    { name: 'Tree Pose (Vrksasana)', description: 'Builds focus and balance, redirecting anxious energy.' },
    { name: 'Extended Triangle (Utthita Trikonasana)', description: 'Opens the chest and hips, releasing stored tension.' },
    { name: 'Corpse Pose (Savasana)', description: 'Full-body relaxation that quiets an overactive mind.' }
  ],
  tired: [
    { name: 'Cobra Pose (Bhujangasana)', description: 'Opens the chest and boosts energy by stimulating the adrenal glands.' },
    { name: 'Warrior I (Virabhadrasana I)', description: 'Builds strength and stamina, reviving a fatigued body.' },
    { name: 'Bridge Pose (Setu Bandhasana)', description: 'Energises the spine and counteracts the slump of tiredness.' },
    { name: 'Sun Salutation (Surya Namaskar)', description: 'A flowing sequence that warms the whole body and lifts energy levels.' }
  ],
  happy: [
    { name: 'Dancer\'s Pose (Natarajasana)', description: 'Celebrates joy and balance while opening the heart.' },
    { name: 'Camel Pose (Ustrasana)', description: 'A heart-opening backbend that amplifies positive emotions.' },
    { name: 'Wild Thing (Camatkarasana)', description: 'Playful and expressive, perfect for channelling a happy mood.' }
  ],
  sad: [
    { name: 'Fish Pose (Matsyasana)', description: 'Opens the chest and throat, counteracting the inward collapse of sadness.' },
    { name: 'Upward-Facing Dog (Urdhva Mukha Svanasana)', description: 'Lifts the heart and gaze, encouraging a more positive outlook.' },
    { name: 'Bow Pose (Dhanurasana)', description: 'Stimulates the heart centre and helps release emotional heaviness.' },
    { name: 'Supported Bridge (with block)', description: 'A restorative variation that gently opens the chest and soothes low mood.' }
  ]
};

/**
 * Renders yoga pose suggestions for the given mood into #yoga-poses-output.
 * @param {string} mood - One of the keys in yogaPosesMap.
 */
function showYogaPoses(mood) {
  const container = document.getElementById('yoga-poses-output');
  if (!container) return;

  const poses = yogaPosesMap[mood];
  if (!poses) {
    container.innerHTML = '<p class="field-error" style="display:block;">No poses found for the selected mood.</p>';
    return;
  }

  const items = poses.map(pose => `
    <div class="pose-card">
      <h4>${pose.name}</h4>
      <p>${pose.description}</p>
    </div>
  `).join('');

  container.innerHTML = `
    <h3>Yoga poses for <em>${mood}</em></h3>
    <div class="pose-list">${items}</div>
  `;
}

/**
 * Initialises the guided breathing animation inside #breathing-animation.
 * Cycles through inhale (4s) → hold (4s) → exhale (4s) using CSS class transitions
 * and updates a visible phase label on each step.
 */
function initBreathingAnimation() {
  const container = document.getElementById('breathing-animation');
  if (!container) return;

  // Inject markup if not already present
  if (!container.querySelector('.breath-circle')) {
    container.innerHTML = `
      <div class="breath-circle"></div>
      <p class="breath-label">Press Start to begin</p>
      <button class="btn-primary breath-start-btn" style="width:auto;padding:10px 28px;margin-top:12px;">Start</button>
    `;
  }

  const circle = container.querySelector('.breath-circle');
  const label  = container.querySelector('.breath-label');
  const btn    = container.querySelector('.breath-start-btn');

  const phases = [
    { name: 'Inhale',  cls: 'breath-inhale',  duration: 4000 },
    { name: 'Hold',    cls: 'breath-hold',     duration: 4000 },
    { name: 'Exhale',  cls: 'breath-exhale',   duration: 4000 }
  ];

  let phaseIndex = 0;
  let intervalId = null;

  function runPhase() {
    // Remove all phase classes
    phases.forEach(p => circle.classList.remove(p.cls));

    const phase = phases[phaseIndex];
    circle.classList.add(phase.cls);
    label.textContent = phase.name;

    phaseIndex = (phaseIndex + 1) % phases.length;
  }

  function stop() {
    clearInterval(intervalId);
    intervalId = null;
    phases.forEach(p => circle.classList.remove(p.cls));
    label.textContent = 'Press Start to begin';
    btn.textContent = 'Start';
  }

  btn.addEventListener('click', function () {
    if (intervalId) {
      stop();
      return;
    }
    btn.textContent = 'Stop';
    runPhase(); // run first phase immediately
    intervalId = setInterval(runPhase, 4000);
  });
}

/**
 * Generates a daily wellness routine and renders it into #daily-routine-output.
 * Outputs morning, afternoon, and evening activity lists.
 */
function generateDailyRoutine() {
  const container = document.getElementById('daily-routine-output');
  if (!container) return;

  const routine = {
    morning: [
      'Sun Salutation (10 minutes) — wake up the body with gentle movement',
      'Mindful breathing exercise (5 minutes) — set a calm intention for the day',
      'Hydrate with a glass of warm lemon water'
    ],
    afternoon: [
      'Short walk or light stretching (10 minutes) — break up prolonged sitting',
      'Body scan meditation (5 minutes) — check in with how you are feeling',
      'Healthy snack and hydration break'
    ],
    evening: [
      'Gentle yoga or restorative stretches (15 minutes) — release the day\'s tension',
      'Gratitude journaling (5 minutes) — note three positive moments',
      'Wind-down breathing: 4-7-8 technique before sleep'
    ]
  };

  const renderList = (items) =>
    `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;

  container.innerHTML = `
    <div class="routine-section">
      <h4>🌅 Morning</h4>
      ${renderList(routine.morning)}
    </div>
    <div class="routine-section">
      <h4>☀️ Afternoon</h4>
      ${renderList(routine.afternoon)}
    </div>
    <div class="routine-section">
      <h4>🌙 Evening</h4>
      ${renderList(routine.evening)}
    </div>
  `;
}

/**
 * Accepts an array of at least three check-in answers and renders a supportive
 * summary response into #checkin-output.
 * @param {string[]} answers - Array of string answers (minimum three).
 */
function submitCheckIn(answers) {
  const container = document.getElementById('checkin-output');
  if (!container) return;

  if (!Array.isArray(answers) || answers.length < 3) {
    container.innerHTML = '<p class="field-error" style="display:block;">Please answer at least three questions before submitting.</p>';
    return;
  }

  const positiveKeywords = ['good', 'great', 'happy', 'calm', 'relaxed', 'energised', 'energized', 'positive', 'well', 'fine', 'better', 'wonderful', 'peaceful', 'motivated', 'rested'];
  const negativeKeywords = ['bad', 'sad', 'tired', 'stressed', 'anxious', 'overwhelmed', 'exhausted', 'low', 'down', 'worried', 'pain', 'hurt', 'difficult', 'hard', 'struggling'];

  let positiveCount = 0;
  let negativeCount = 0;

  answers.forEach(answer => {
    const lower = answer.toLowerCase();
    if (positiveKeywords.some(kw => lower.includes(kw))) positiveCount++;
    if (negativeKeywords.some(kw => lower.includes(kw))) negativeCount++;
  });

  let tone, message;

  if (positiveCount > negativeCount) {
    tone = 'positive';
    message = "It sounds like you're in a good place today — that's wonderful to hear. Keep nurturing those positive feelings with gentle movement and moments of gratitude.";
  } else if (negativeCount > positiveCount) {
    tone = 'gentle';
    message = "Thank you for sharing how you're feeling. It's okay to have tough days. Be kind to yourself — try a short breathing exercise or a calming yoga pose to help ease the tension.";
  } else {
    tone = 'neutral';
    message = "Thanks for checking in. Every day is different, and simply taking a moment to reflect is a meaningful act of self-care. You're doing great.";
  }

  const answerItems = answers
    .map((a, i) => `<li><strong>Q${i + 1}:</strong> ${a}</li>`)
    .join('');

  container.innerHTML = `
    <div class="checkin-summary checkin-${tone}">
      <h4>Your Check-In Summary</h4>
      <ul class="checkin-answers">${answerItems}</ul>
      <p class="checkin-message">${message}</p>
    </div>
  `;
}

/**
 * Reads the wellnessStreak from localStorage, applies the streak rules,
 * writes the updated streak back, and updates the #streak-count element.
 *
 * Rules:
 *  - Same calendar day as lastVisit → count unchanged
 *  - Exactly one calendar day after lastVisit → count + 1, update lastVisit
 *  - More than one calendar day after lastVisit → reset count to 1, update lastVisit
 */
function updateStreak() {
  const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
  const raw = localStorage.getItem('wellnessStreak');
  let streak = raw ? JSON.parse(raw) : null;

  if (!streak || !streak.lastVisit) {
    // First ever visit
    streak = { count: 1, lastVisit: today };
  } else if (streak.lastVisit === today) {
    // Same day — leave count unchanged
  } else {
    const last = new Date(streak.lastVisit);
    const curr = new Date(today);
    const diffDays = Math.round((curr - last) / 86400000);

    if (diffDays === 1) {
      streak.count += 1;
      streak.lastVisit = today;
    } else {
      streak.count = 1;
      streak.lastVisit = today;
    }
  }

  localStorage.setItem('wellnessStreak', JSON.stringify(streak));

  const el = document.getElementById('streak-count');
  if (el) el.textContent = streak.count;
}

/**
 * Returns the current streak count from localStorage, or 0 if none exists.
 * @returns {number}
 */
function getStreak() {
  const raw = localStorage.getItem('wellnessStreak');
  if (!raw) return 0;
  const streak = JSON.parse(raw);
  return streak.count || 0;
}
