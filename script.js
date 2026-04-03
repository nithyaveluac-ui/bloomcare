/**
 * BloomCare — Shared Utilities
 * Provides session guard, emergency button, and logout wiring.
 * Include this script on every protected page.
 */

/**
 * Checks whether a valid session exists in localStorage.
 * If `currentUser` is absent, redirects immediately to auth.html.
 * Call this at the top of every protected page's script block.
 */
function checkSession() {
  var raw = localStorage.getItem('currentUser');
  if (raw === null) {
    window.location.href = 'auth.html';
  }
}

/**
 * Injects a floating emergency button and its popup into <body>.
 * Positioned at bottom: 80px, right: 24px to avoid overlapping
 * the AI chat widget (bottom: 24px, right: 24px).
 *
 * Popup options:
 *   - Call emergency contact (reads from user_<email> in localStorage)
 *   - Call 112
 *   - Dismiss / cancel
 *
 * If no emergency contact is stored, shows a prompt message instead
 * of attempting a call.
 */
function initEmergencyButton() {
  /* ── Overlay backdrop ── */
  var overlay = document.createElement('div');
  overlay.id = 'emergency-overlay';
  overlay.style.cssText = [
    'display:none',
    'position:fixed',
    'inset:0',
    'background:rgba(0,0,0,0.45)',
    'z-index:9998',
    'align-items:center',
    'justify-content:center'
  ].join(';');

  /* ── Popup card ── */
  var popup = document.createElement('div');
  popup.id = 'emergency-popup';
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-modal', 'true');
  popup.setAttribute('aria-label', 'Emergency options');
  popup.style.cssText = [
    'background:#fff',
    'border-radius:12px',
    'box-shadow:0 8px 32px rgba(233,30,140,0.18)',
    'padding:28px 24px',
    'width:min(320px,90vw)',
    'font-family:Segoe UI,system-ui,-apple-system,sans-serif',
    'text-align:center'
  ].join(';');

  /* Popup heading */
  var heading = document.createElement('h2');
  heading.textContent = 'Emergency';
  heading.style.cssText = 'color:#e91e8c;font-size:1.25rem;margin-bottom:8px;';

  /* Message area (used when no contact stored) */
  var msgEl = document.createElement('p');
  msgEl.id = 'emergency-msg';
  msgEl.style.cssText = [
    'font-size:0.875rem',
    'color:#7a5068',
    'margin-bottom:16px',
    'min-height:20px'
  ].join(';');

  /* ── Button factory ── */
  function makeBtn(label, bgColor, textColor, onClick) {
    var btn = document.createElement('button');
    btn.textContent = label;
    btn.style.cssText = [
      'display:block',
      'width:100%',
      'padding:12px',
      'margin-bottom:10px',
      'background:' + bgColor,
      'color:' + textColor,
      'border:none',
      'border-radius:8px',
      'font-size:1rem',
      'font-weight:600',
      'cursor:pointer',
      'font-family:inherit',
      'transition:opacity 0.2s'
    ].join(';');
    btn.addEventListener('mouseover', function () { btn.style.opacity = '0.88'; });
    btn.addEventListener('mouseout', function () { btn.style.opacity = '1'; });
    btn.addEventListener('click', onClick);
    return btn;
  }

  /* Call emergency contact button */
  var callContactBtn = makeBtn('Call emergency contact', '#e91e8c', '#fff', function () {
    var contactNumber = _getEmergencyContact();
    if (!contactNumber) {
      msgEl.textContent = 'Please add an emergency contact in your profile.';
      return;
    }
    window.location.href = 'tel:' + contactNumber;
  });

  /* Call 112 button */
  var call112Btn = makeBtn('Call 112', '#9c27b0', '#fff', function () {
    window.location.href = 'tel:112';
  });

  /* Dismiss button */
  var dismissBtn = makeBtn('Cancel', '#f0d0e8', '#3d1a2e', function () {
    _closeEmergencyPopup();
  });
  dismissBtn.style.marginBottom = '0';

  /* Assemble popup */
  popup.appendChild(heading);
  popup.appendChild(msgEl);
  popup.appendChild(callContactBtn);
  popup.appendChild(call112Btn);
  popup.appendChild(dismissBtn);
  overlay.appendChild(popup);

  /* Close on backdrop click */
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) {
      _closeEmergencyPopup();
    }
  });

  /* ── Floating trigger button ── */
  var triggerBtn = document.createElement('button');
  triggerBtn.id = 'emergency-btn';
  triggerBtn.setAttribute('aria-label', 'Open emergency options');
  triggerBtn.textContent = '🆘';
  triggerBtn.style.cssText = [
    'position:fixed',
    'bottom:80px',
    'right:24px',
    'z-index:9997',
    'width:52px',
    'height:52px',
    'border-radius:50%',
    'background:#e91e8c',
    'color:#fff',
    'border:none',
    'font-size:1.5rem',
    'cursor:pointer',
    'box-shadow:0 4px 16px rgba(233,30,140,0.35)',
    'display:flex',
    'align-items:center',
    'justify-content:center',
    'transition:transform 0.2s,box-shadow 0.2s'
  ].join(';');

  triggerBtn.addEventListener('mouseover', function () {
    triggerBtn.style.transform = 'scale(1.08)';
    triggerBtn.style.boxShadow = '0 6px 20px rgba(233,30,140,0.45)';
  });
  triggerBtn.addEventListener('mouseout', function () {
    triggerBtn.style.transform = 'scale(1)';
    triggerBtn.style.boxShadow = '0 4px 16px rgba(233,30,140,0.35)';
  });
  triggerBtn.addEventListener('click', function () {
    msgEl.textContent = '';
    overlay.style.display = 'flex';
  });

  document.body.appendChild(overlay);
  document.body.appendChild(triggerBtn);
}

/**
 * Reads the emergency contact number for the current session user.
 * Returns the contact string, or null if not found.
 * @returns {string|null}
 */
function _getEmergencyContact() {
  var sessionRaw = localStorage.getItem('currentUser');
  if (!sessionRaw) return null;

  var session;
  try {
    session = JSON.parse(sessionRaw);
  } catch (e) {
    return null;
  }

  if (!session.email) return null;

  var userRaw = localStorage.getItem('user_' + session.email);
  if (!userRaw) return null;

  var user;
  try {
    user = JSON.parse(userRaw);
  } catch (e) {
    return null;
  }

  return (user.emergencyContact && user.emergencyContact.trim()) || null;
}

/**
 * Closes the emergency popup overlay.
 */
function _closeEmergencyPopup() {
  var overlay = document.getElementById('emergency-overlay');
  if (overlay) {
    overlay.style.display = 'none';
  }
}

/**
 * Wires up any element with id="logout-btn" or class="logout-btn"
 * to call logoutUser() from auth.js when clicked.
 * Safe to call even if no such element exists on the page.
 */
function _initLogoutHandlers() {
  /* By id */
  var byId = document.getElementById('logout-btn');
  if (byId) {
    byId.addEventListener('click', function (e) {
      e.preventDefault();
      logoutUser();
    });
  }

  /* By class (may be multiple elements) */
  var byClass = document.querySelectorAll('.logout-btn');
  byClass.forEach(function (el) {
    /* Skip if already handled via id to avoid double-binding */
    if (el === byId) return;
    el.addEventListener('click', function (e) {
      e.preventDefault();
      logoutUser();
    });
  });
}

/* Auto-wire logout handlers once the DOM is ready */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', _initLogoutHandlers);
} else {
  _initLogoutHandlers();
}
