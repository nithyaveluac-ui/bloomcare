/**
 * BloomCare — Authentication Module
 * Handles signup, login, and logout logic.
 * All persistence uses localStorage.
 */

/**
 * Validates email format: must contain exactly one '@' with
 * non-empty local and domain parts.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  const parts = email.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  return local.length > 0 && domain.length > 0;
}

/**
 * Shows an inline error message for a given field.
 * Looks for an element with id `<fieldId>-error`.
 * @param {string} fieldId
 * @param {string} message
 */
function showFieldError(fieldId, message) {
  const el = document.getElementById(fieldId + '-error');
  if (el) {
    el.textContent = message;
    el.style.display = 'block';
  }
}

/**
 * Clears all inline error messages on the signup form.
 */
function clearSignupErrors() {
  ['name', 'email', 'password', 'emergencyContact'].forEach(function (field) {
    const el = document.getElementById(field + '-error');
    if (el) {
      el.textContent = '';
      el.style.display = 'none';
    }
  });
}

/**
 * Registers a new user.
 * Validates all four fields, checks for duplicate email,
 * writes the user record to localStorage, and redirects to dashboard.html.
 *
 * @param {string} name
 * @param {string} email
 * @param {string} password
 * @param {string} emergencyContact
 */
function signupUser(name, email, password, emergencyContact) {
  clearSignupErrors();

  var trimmedName = (name || '').trim();
  var trimmedEmail = (email || '').trim();
  var trimmedPassword = (password || '').trim();
  var trimmedContact = (emergencyContact || '').trim();

  var hasError = false;

  if (!trimmedName) {
    showFieldError('name', 'Full name is required.');
    hasError = true;
  }

  if (!trimmedEmail) {
    showFieldError('email', 'Email address is required.');
    hasError = true;
  } else if (!isValidEmail(trimmedEmail)) {
    showFieldError('email', 'Please enter a valid email address.');
    hasError = true;
  }

  if (!trimmedPassword) {
    showFieldError('password', 'Password is required.');
    hasError = true;
  }

  if (!trimmedContact) {
    showFieldError('emergencyContact', 'Emergency contact phone number is required.');
    hasError = true;
  }

  if (hasError) return;

  var storageKey = 'user_' + trimmedEmail;

  if (localStorage.getItem(storageKey) !== null) {
    showFieldError('email', 'An account with this email already exists.');
    return;
  }

  var userRecord = {
    name: trimmedName,
    email: trimmedEmail,
    password: trimmedPassword,
    emergencyContact: trimmedContact
  };

  localStorage.setItem(storageKey, JSON.stringify(userRecord));

  window.location.href = 'dashboard.html';
}

/**
 * Authenticates an existing user.
 * Looks up the user record by email, compares the password,
 * writes a session object to localStorage, and redirects to dashboard.html.
 * Shows a generic error message on any credential mismatch.
 *
 * @param {string} email
 * @param {string} password
 */
function loginUser(email, password) {
  var errorEl = document.getElementById('login-error');

  function showLoginError(message) {
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.style.display = 'block';
    }
  }

  function clearLoginError() {
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.style.display = 'none';
    }
  }

  clearLoginError();

  var trimmedEmail = (email || '').trim();
  var trimmedPassword = (password || '').trim();

  var storageKey = 'user_' + trimmedEmail;
  var raw = localStorage.getItem(storageKey);

  if (raw === null) {
    showLoginError('Invalid email or password.');
    return;
  }

  var userRecord;
  try {
    userRecord = JSON.parse(raw);
  } catch (e) {
    showLoginError('Invalid email or password.');
    return;
  }

  if (userRecord.password !== trimmedPassword) {
    showLoginError('Invalid email or password.');
    return;
  }

  var session = {
    name: userRecord.name,
    email: userRecord.email
  };

  localStorage.setItem('currentUser', JSON.stringify(session));

  window.location.href = 'dashboard.html';
}

/**
 * Logs out the current user.
 * Removes the `currentUser` session entry from localStorage
 * and redirects to auth.html.
 */
function logoutUser() {
  localStorage.removeItem('currentUser');
  window.location.href = 'auth.html';
}
