/* ai-chat.js — BloomCare Floating AI Chat Widget */

(function () {
  'use strict';

  var widget = null;
  var panel = null;
  var messagesEl = null;
  var inputEl = null;
  var isOpen = false;

  // Feature: bloomcare-enhancements, AIChatUI 4: response-logic
  var RESPONSES = {
    greet: ['Hello! 👋 How can I help you today?', 'Hi there! 🌸 What health question can I answer?', 'Hey! I\'m your BloomCare assistant. What\'s on your mind?'],
    period: ['For period cramps, try a heating pad on your lower abdomen, gentle yoga (Child\'s Pose), and staying hydrated. Over-the-counter NSAIDs like ibuprofen work best when taken at the first sign of cramps. 💊', 'A normal cycle is 21–35 days. Tracking your cycle helps spot patterns. If you have very irregular periods, it\'s worth discussing with your doctor. 📅', 'Iron-rich foods like spinach, lentils, and lean meat help replenish what you lose during your period. Pair with vitamin C for better absorption! 🥩'],
    pregnancy: ['Common early pregnancy symptoms include nausea, fatigue, breast tenderness, and frequent urination. These usually ease after the first trimester. 🤰', 'During pregnancy, focus on folate (leafy greens), iron (lean meat), calcium (dairy), and omega-3s (salmon). Avoid raw fish and unpasteurised cheese. 🥗', 'Gentle exercise like walking, swimming, and prenatal yoga is generally safe during pregnancy. Always check with your midwife or doctor first. 🏊'],
    nutrition: ['Your daily calorie needs depend on age, weight, height, and activity level. Use the BloomCare Nutrition Guide for a personalised calculation! 🔢', 'A balanced diet includes protein (meat, legumes), complex carbs (whole grains), healthy fats (avocado, olive oil), and plenty of vegetables. 🥦', 'Staying hydrated is key — aim for 8–10 glasses of water daily. Herbal teas and water-rich foods like cucumber also count! 💧'],
    exercise: ['During pregnancy, low-impact exercise like walking, swimming, and prenatal yoga is recommended. Avoid contact sports and heavy lifting. 🧘', 'Regular exercise supports hormone balance, reduces period pain, and boosts mood. Even 20 minutes of walking daily makes a difference! 🚶', 'For PMS, gentle aerobic exercise can reduce prostaglandin levels and ease cramps. Try a short walk or light yoga session. 🌿'],
    ovulation: ['Ovulation typically occurs around day 14 of a 28-day cycle, but varies. Signs include a slight rise in basal body temperature and changes in cervical mucus. 🌡️', 'Your fertile window is roughly 5 days before ovulation plus the day of ovulation itself. The BloomCare Period Tracker can help you predict this! 📅', 'Ovulation pain (mittelschmerz) is a mild, one-sided cramp that some women feel mid-cycle. It\'s normal and usually brief. 💙'],
    fallback: ['That\'s a great question! For personalised advice, please consult your healthcare provider. I can help with general health information. 🌸', 'I\'m here to help with general women\'s health questions. For specific medical concerns, always speak with a qualified healthcare professional. 💙', 'BloomCare is always here for you! Try asking about periods, pregnancy, nutrition, exercise, or ovulation. 🌺']
  };

  function getSmartResponse(text) {
    var t = text.toLowerCase();
    if (/hello|hi|hey|good morning|good evening/.test(t)) return pick(RESPONSES.greet);
    if (/period|cramp|menstrual|flow|bleed|pms|irregular/.test(t)) return pick(RESPONSES.period);
    if (/pregnan|trimester|baby|fetal|morning sick|nausea/.test(t)) return pick(RESPONSES.pregnancy);
    if (/nutri|calorie|protein|carb|fat|diet|food|eat|weight/.test(t)) return pick(RESPONSES.nutrition);
    if (/exercise|workout|yoga|walk|swim|sport|active/.test(t)) return pick(RESPONSES.exercise);
    if (/ovulat|fertile|fertility|conception|cycle/.test(t)) return pick(RESPONSES.ovulation);
    return pick(RESPONSES.fallback);
  }

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function appendMessage(text, sender) {
    var msg = document.createElement('div');
    msg.className = 'bc-chat-msg bc-chat-msg--' + sender;
    msg.textContent = text;
    messagesEl.appendChild(msg);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  // Feature: bloomcare-enhancements, AIChatUI 1: typing-indicator
  function showTyping() {
    var typing = document.createElement('div');
    typing.className = 'bc-chat-msg bc-chat-msg--bot bc-typing';
    typing.id = 'bc-typing-indicator';
    typing.innerHTML = '<span></span><span></span><span></span>';
    messagesEl.appendChild(typing);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function hideTyping() {
    var t = document.getElementById('bc-typing-indicator');
    if (t) t.remove();
  }

  function sendMessage(text) {
    text = (text || '').trim();
    if (!text) return;
    appendMessage(text, 'user');
    inputEl.value = '';
    showTyping();
    setTimeout(function() {
      hideTyping();
      appendMessage(getSmartResponse(text), 'bot');
    }, 900);
  }

  function toggleChat() {
    if (!widget) return;
    isOpen = !isOpen;
    if (isOpen) {
      panel.style.maxHeight = '420px';
      panel.style.opacity = '1';
      panel.style.pointerEvents = 'auto';
      panel.setAttribute('aria-hidden', 'false');
      inputEl.focus();
    } else {
      panel.style.maxHeight = '0';
      panel.style.opacity = '0';
      panel.style.pointerEvents = 'none';
      panel.setAttribute('aria-hidden', 'true');
    }
  }

  function initAIChat() {
    if (widget) return; // already initialised

    // ── Inject styles ──
    var style = document.createElement('style');
    style.textContent = [
      '#bc-chat-widget {',
      '  position: fixed;',
      '  bottom: 24px;',
      '  right: 24px;',
      '  z-index: 9999;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: flex-end;',
      '  font-family: "Segoe UI", system-ui, -apple-system, sans-serif;',
      '}',

      /* Chat panel */
      '#bc-chat-panel {',
      '  width: 320px;',
      '  background: #ffffff;',
      '  border: 1.5px solid #f0d0e8;',
      '  border-radius: 12px;',
      '  box-shadow: 0 4px 20px rgba(233,30,140,0.15);',
      '  overflow: hidden;',
      '  display: flex;',
      '  flex-direction: column;',
      '  max-height: 0;',
      '  opacity: 0;',
      '  pointer-events: none;',
      '  transition: max-height 0.35s ease, opacity 0.25s ease;',
      '  margin-bottom: 12px;',
      '}',

      /* Panel header */
      '#bc-chat-header {',
      '  background: #e91e8c;',
      '  color: #fff;',
      '  padding: 12px 16px;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  flex-shrink: 0;',
      '}',
      '#bc-chat-header span {',
      '  font-weight: 700;',
      '  font-size: 0.95rem;',
      '}',
      '#bc-chat-close {',
      '  background: transparent;',
      '  border: none;',
      '  color: #fff;',
      '  font-size: 1.2rem;',
      '  cursor: pointer;',
      '  line-height: 1;',
      '  padding: 0 2px;',
      '  opacity: 0.85;',
      '  transition: opacity 0.2s ease;',
      '}',
      '#bc-chat-close:hover { opacity: 1; }',

      /* Messages area */
      '#bc-chat-messages {',
      '  flex: 1;',
      '  overflow-y: auto;',
      '  padding: 12px 14px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 8px;',
      '  min-height: 180px;',
      '  max-height: 260px;',
      '  background: #fdf4f9;',
      '}',

      /* Individual messages */
      '.bc-chat-msg {',
      '  max-width: 85%;',
      '  padding: 8px 12px;',
      '  border-radius: 10px;',
      '  font-size: 0.875rem;',
      '  line-height: 1.45;',
      '  word-break: break-word;',
      '}',
      '.bc-chat-msg--user {',
      '  background: #e91e8c;',
      '  color: #fff;',
      '  align-self: flex-end;',
      '  border-bottom-right-radius: 3px;',
      '}',
      '.bc-chat-msg--bot {',
      '  background: #fff;',
      '  color: #3d1a2e;',
      '  border: 1px solid #f0d0e8;',
      '  align-self: flex-start;',
      '  border-bottom-left-radius: 3px;',
      '}',

      /* Typing indicator */
      '.bc-typing { display: flex; gap: 4px; align-items: center; padding: 10px 14px; }',
      '.bc-typing span { width: 7px; height: 7px; border-radius: 50%; background: #e91e8c; animation: bcDot 1.2s infinite; }',
      '.bc-typing span:nth-child(2) { animation-delay: 0.2s; }',
      '.bc-typing span:nth-child(3) { animation-delay: 0.4s; }',
      '@keyframes bcDot { 0%,80%,100% { transform: scale(0.6); opacity: 0.4; } 40% { transform: scale(1); opacity: 1; } }',

      /* Suggestion chips */
      '#bc-chat-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 4px 0; }',
      '.bc-chip { padding: 5px 11px; background: #fff; border: 1.5px solid #f0d0e8; border-radius: 16px; font-size: 0.78rem; font-weight: 600; color: #e91e8c; cursor: pointer; font-family: inherit; transition: background 0.2s, color 0.2s; }',
      '.bc-chip:hover { background: #e91e8c; color: #fff; border-color: #e91e8c; }',

      /* Input row */
      '#bc-chat-input-row {',
      '  display: flex;',
      '  gap: 8px;',
      '  padding: 10px 12px;',
      '  border-top: 1px solid #f0d0e8;',
      '  background: #fff;',
      '  flex-shrink: 0;',
      '}',
      '#bc-chat-input {',
      '  flex: 1;',
      '  padding: 8px 12px;',
      '  border: 1.5px solid #f0d0e8;',
      '  border-radius: 8px;',
      '  font-family: inherit;',
      '  font-size: 0.875rem;',
      '  color: #3d1a2e;',
      '  outline: none;',
      '  transition: border-color 0.2s ease;',
      '}',
      '#bc-chat-input:focus { border-color: #e91e8c; }',
      '#bc-chat-send {',
      '  padding: 8px 14px;',
      '  background: #e91e8c;',
      '  color: #fff;',
      '  border: none;',
      '  border-radius: 8px;',
      '  font-family: inherit;',
      '  font-size: 0.875rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  transition: background 0.2s ease;',
      '}',
      '#bc-chat-send:hover { background: #c2177a; }',

      /* Toggle button */
      '#bc-chat-toggle {',
      '  width: 52px;',
      '  height: 52px;',
      '  border-radius: 50%;',
      '  background: #e91e8c;',
      '  color: #fff;',
      '  border: none;',
      '  font-size: 1.5rem;',
      '  cursor: pointer;',
      '  box-shadow: 0 4px 14px rgba(233,30,140,0.35);',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  transition: background 0.2s ease, transform 0.2s ease;',
      '  flex-shrink: 0;',
      '}',
      '#bc-chat-toggle:hover {',
      '  background: #c2177a;',
      '  transform: scale(1.08);',
      '}',

      /* Responsive: keep widget anchored at all widths */
      '@media (max-width: 400px) {',
      '  #bc-chat-panel { width: calc(100vw - 48px); }',
      '}'
    ].join('\n');
    document.head.appendChild(style);

    // ── Build DOM ──
    widget = document.createElement('div');
    widget.id = 'bc-chat-widget';
    widget.setAttribute('role', 'region');
    widget.setAttribute('aria-label', 'AI Chat');

    // Panel
    panel = document.createElement('div');
    panel.id = 'bc-chat-panel';
    panel.setAttribute('aria-hidden', 'true');

    // Header with avatar + status dot
    var header = document.createElement('div');
    header.id = 'bc-chat-header';

    var closeBtn = document.createElement('button');
    closeBtn.id = 'bc-chat-close';
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close chat');
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', toggleChat);

    var headerLeft = document.createElement('div');
    headerLeft.style.cssText = 'display:flex;align-items:center;gap:10px;';

    var avatar = document.createElement('div');
    avatar.style.cssText = 'width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.25);display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0;position:relative;';
    avatar.textContent = '🌸';

    var statusDot = document.createElement('span');
    statusDot.style.cssText = 'position:absolute;bottom:1px;right:1px;width:9px;height:9px;border-radius:50%;background:#22c55e;border:2px solid #e91e8c;';
    avatar.appendChild(statusDot);

    var titleWrap = document.createElement('div');
    var titleEl = document.createElement('div');
    titleEl.style.cssText = 'font-weight:700;font-size:0.9rem;';
    titleEl.textContent = 'BloomCare Assistant';
    var subtitleEl = document.createElement('div');
    subtitleEl.style.cssText = 'font-size:0.7rem;opacity:0.85;';
    subtitleEl.textContent = '● Online';
    titleWrap.appendChild(titleEl);
    titleWrap.appendChild(subtitleEl);

    headerLeft.appendChild(avatar);
    headerLeft.appendChild(titleWrap);
    header.appendChild(headerLeft);
    header.appendChild(closeBtn);

    // Messages
    messagesEl = document.createElement('div');
    messagesEl.id = 'bc-chat-messages';
    messagesEl.setAttribute('aria-live', 'polite');
    messagesEl.setAttribute('aria-atomic', 'false');

    // Welcome message
    var welcome = document.createElement('div');
    welcome.className = 'bc-chat-msg bc-chat-msg--bot';
    welcome.textContent = 'Hi there! 👋 I\'m your BloomCare assistant. How can I help you today?';
    messagesEl.appendChild(welcome);

    // Feature: bloomcare-enhancements, AIChatUI 2: suggestion-chips
    var chips = [
      'Period cramps relief',
      'Pregnancy symptoms',
      'Ovulation signs',
      'Nutrition tips',
      'Exercise during pregnancy',
      'Irregular periods'
    ];
    var chipsEl = document.createElement('div');
    chipsEl.id = 'bc-chat-chips';
    chips.forEach(function(chip) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bc-chip';
      btn.textContent = chip;
      btn.addEventListener('click', function() {
        sendMessage(chip);
        chipsEl.style.display = 'none'; // hide chips after first use
      });
      chipsEl.appendChild(btn);
    });
    messagesEl.appendChild(chipsEl);

    // Input row
    var inputRow = document.createElement('div');
    inputRow.id = 'bc-chat-input-row';

    inputEl = document.createElement('input');
    inputEl.id = 'bc-chat-input';
    inputEl.type = 'text';
    inputEl.placeholder = 'Type a message…';
    inputEl.setAttribute('aria-label', 'Chat message input');
    inputEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') sendMessage(inputEl.value);
    });

    var sendBtn = document.createElement('button');
    sendBtn.id = 'bc-chat-send';
    sendBtn.type = 'button';
    sendBtn.textContent = 'Send';
    sendBtn.setAttribute('aria-label', 'Send message');
    sendBtn.addEventListener('click', function () {
      sendMessage(inputEl.value);
    });

    inputRow.appendChild(inputEl);
    inputRow.appendChild(sendBtn);

    panel.appendChild(header);
    panel.appendChild(messagesEl);
    panel.appendChild(inputRow);

    // Toggle button
    var toggleBtn = document.createElement('button');
    toggleBtn.id = 'bc-chat-toggle';
    toggleBtn.type = 'button';
    toggleBtn.setAttribute('aria-label', 'Open chat assistant');
    toggleBtn.textContent = '💬';
    toggleBtn.addEventListener('click', toggleChat);

    widget.appendChild(panel);
    widget.appendChild(toggleBtn);

    document.body.appendChild(widget);

    // Feature: bloomcare-enhancements, AIChatUI 3: keyboard-events
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && isOpen) toggleChat();
    });
  }

  // Expose to global scope
  window.initAIChat = initAIChat;
  window.toggleChat = toggleChat;
  window.sendMessage = sendMessage;

  // Auto-init when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAIChat);
  } else {
    initAIChat();
  }
}());
