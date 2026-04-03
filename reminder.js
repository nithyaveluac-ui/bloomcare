/* reminder.js — BloomCare Smart Reminder System + SOS Emergency */
/* Feature: bloomcare-enhancements, PregnancyReminderUI 1: reminder-system-init */
(function () {
  'use strict';

  var STORAGE_KEY = 'bloomReminders';
  var SOS_KEY = 'bloomEmergencyContact';
  var activeFilter = 'all';
  var countdownInterval = null;

  var TYPES = {
    period:    { icon: '📅', label: 'Period',    color: '#fce4ec', text: '#c2177a' },
    ovulation: { icon: '🌡️', label: 'Ovulation', color: '#e8eaf6', text: '#3949ab' },
    medicine:  { icon: '💊', label: 'Medicine',  color: '#e8f5e9', text: '#2e7d32' },
    water:     { icon: '💧', label: 'Water',     color: '#e3f2fd', text: '#1565c0' },
    doctor:    { icon: '👩‍⚕️', label: 'Doctor',   color: '#f3e5f5', text: '#6a1b9a' }
  };

  var REPEAT_LABELS = { once: 'Once', daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };

  // Feature: bloomcare-enhancements, PregnancyReminderUI 2: storage-helpers
  /* ── Storage ── */
  function loadReminders() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch(e) { return []; } }
  function saveReminders(a) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(a)); } catch(e) {} }
  function loadContact() { return localStorage.getItem(SOS_KEY) || ''; }
  function saveContact(v) { try { localStorage.setItem(SOS_KEY, v); } catch(e) {} }

  // Feature: bloomcare-enhancements, PregnancyReminderUI 3: toast-notification
  /* ── Toast ── */
  function showToast(msg, type) {
    var c = document.getElementById('rm-toast-container');
    if (!c) return;
    var t = document.createElement('div');
    t.className = 'rm-toast rm-toast-' + (type || 'success');
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(function() { t.remove(); }, 3200);
  }

  // Feature: bloomcare-enhancements, PregnancyReminderUI 4: countdown-timer
  /* ── Countdown ── */
  function getCountdown(date, time) {
    if (!date) return '';
    var dt = new Date(date + 'T' + (time || '09:00')).getTime();
    var diff = dt - Date.now();
    if (diff <= 0) return 'Past due';
    var h = Math.floor(diff / 3600000);
    var m = Math.floor((diff % 3600000) / 60000);
    if (h >= 24) { var d = Math.floor(h / 24); return 'In ' + d + 'd ' + (h % 24) + 'h'; }
    return 'In ' + h + 'h ' + m + 'm';
  }

  function startCountdownTick() {
    if (countdownInterval) clearInterval(countdownInterval);
    countdownInterval = setInterval(function() {
      document.querySelectorAll('.rm-countdown[data-date]').forEach(function(el) {
        var v = getCountdown(el.dataset.date, el.dataset.time);
        if (v) el.textContent = '⏱ ' + v;
      });
    }, 30000);
  }

  // Feature: bloomcare-enhancements, PregnancyReminderUI 5: stats-and-filter
  /* ── Stats ── */
  function updateStats() {
    var arr = loadReminders();
    var done = arr.filter(function(r) { return r.done; }).length;
    var today = new Date().toISOString().slice(0, 10);
    var todayCount = arr.filter(function(r) { return r.date === today && !r.done; }).length;
    var set = function(id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    set('rm-stat-total', arr.length);
    set('rm-stat-active', arr.length - done);
    set('rm-stat-done', done);
    set('rm-stat-today', todayCount);
  }

  /* ── Filter ── */
  function setFilter(f, btn) {
    activeFilter = f;
    document.querySelectorAll('.rm-filter-btn').forEach(function(b) { b.classList.remove('active'); });
    if (btn) btn.classList.add('active');
    renderList();
  }

  // Feature: bloomcare-enhancements, PregnancyReminderUI 6: reminder-list-render
  /* ── Render list ── */
  function renderList() {
    var listEl = document.getElementById('rm-list');
    if (!listEl) return;
    var arr = loadReminders();
    var today = new Date().toISOString().slice(0, 10);
    var filtered = arr.filter(function(r) {
      if (activeFilter === 'today')    return r.date === today && !r.done;
      if (activeFilter === 'upcoming') return r.date > today && !r.done;
      if (activeFilter === 'done')     return r.done;
      return true;
    });
    updateStats();
    if (!filtered.length) {
      listEl.innerHTML = '<div class="rm-empty"><div style="font-size:2.5rem;margin-bottom:10px">🔔</div><div>No reminders here.</div><div style="font-size:0.8rem;margin-top:4px;opacity:0.7">Tap "Add Reminder" to get started.</div></div>';
      return;
    }
    listEl.innerHTML = filtered.map(function(r) {
      var t = TYPES[r.type] || TYPES.period;
      var doneClass = r.done ? ' rm-item-done' : '';
      var cd = r.done ? '' : getCountdown(r.date, r.time);
      return '<div class="rm-item' + doneClass + '" data-id="' + r.id + '" style="animation:rmCardIn 0.35s ease both">' +
        '<div class="rm-item-top">' +
          '<div class="rm-type-icon" style="background:' + t.color + '">' + t.icon + '</div>' +
          '<div class="rm-item-info">' +
            '<div class="rm-item-title">' + r.title + '</div>' +
            '<div class="rm-item-meta">' +
              '<span class="rm-badge" style="background:' + t.color + ';color:' + t.text + '">' + t.label + '</span>' +
              (r.date ? '<span class="rm-meta-date">📅 ' + r.date + (r.time ? ' · ' + r.time : '') + '</span>' : '') +
              '<span class="rm-meta-repeat">🔁 ' + (REPEAT_LABELS[r.repeat] || 'Once') + '</span>' +
            '</div>' +
            (r.notes ? '<div class="rm-item-notes">' + r.notes + '</div>' : '') +
            (cd ? '<div class="rm-countdown" data-date="' + (r.date||'') + '" data-time="' + (r.time||'') + '">⏱ ' + cd + '</div>' : '') +
          '</div>' +
        '</div>' +
        '<div class="rm-item-bottom">' +
          '<button class="rm-checkbox-wrap' + (r.done ? ' rm-checked' : '') + '" onclick="window.rmToggleDone(\'' + r.id + '\')" aria-label="Toggle complete">' +
            '<span class="rm-checkmark">' + (r.done ? '✓' : '') + '</span>' +
            '<span style="font-size:0.72rem;margin-left:4px">' + (r.done ? 'Done' : 'Mark done') + '</span>' +
          '</button>' +
          '<div class="rm-item-actions">' +
            '<button class="rm-btn-edit" onclick="window.rmOpenEdit(\'' + r.id + '\')" aria-label="Edit">✏️ Edit</button>' +
            '<button class="rm-btn-delete" onclick="window.rmDeleteAnimated(\'' + r.id + '\')" aria-label="Delete">🗑️</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
    startCountdownTick();
  }

  // Feature: bloomcare-enhancements, PregnancyReminderUI 7: modal-ui
  /* ── Modal ── */
  var editingId = null;

  function openModal(id) {
    editingId = id || null;
    var overlay = document.getElementById('rm-overlay');
    if (!overlay) { injectUI(); overlay = document.getElementById('rm-overlay'); }
    if (id) {
      var r = loadReminders().find(function(x) { return x.id === id; });
      if (r) populateForm(r);
      document.getElementById('rm-title').textContent = 'Edit Reminder';
      document.getElementById('rm-cancel-edit-btn').style.display = 'inline-block';
    } else {
      clearForm();
      document.getElementById('rm-title').textContent = 'Add Reminder';
      document.getElementById('rm-cancel-edit-btn').style.display = 'none';
    }
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    var overlay = document.getElementById('rm-overlay');
    if (overlay) overlay.classList.remove('open');
    document.body.style.overflow = '';
    editingId = null;
  }

  function clearForm() {
    ['rm-input-title','rm-input-date','rm-input-time','rm-input-notes'].forEach(function(id) {
      var el = document.getElementById(id); if (el) el.value = '';
    });
    var t = document.getElementById('rm-input-type'); if (t) t.value = 'period';
    var r = document.getElementById('rm-input-repeat'); if (r) r.value = 'once';
  }

  function populateForm(r) {
    var set = function(id, v) { var el = document.getElementById(id); if (el) el.value = v || ''; };
    set('rm-input-title', r.title); set('rm-input-date', r.date); set('rm-input-time', r.time);
    set('rm-input-type', r.type); set('rm-input-repeat', r.repeat); set('rm-input-notes', r.notes);
  }

  // Feature: bloomcare-enhancements, PregnancyReminderUI 8: crud-functions
  /* ── CRUD ── */
  function saveReminder() {
    var title = (document.getElementById('rm-input-title').value || '').trim();
    var date  = document.getElementById('rm-input-date').value;
    var time  = document.getElementById('rm-input-time').value;
    var type  = document.getElementById('rm-input-type').value;
    var repeat = document.getElementById('rm-input-repeat').value;
    var notes = (document.getElementById('rm-input-notes').value || '').trim();
    var errEl = document.getElementById('rm-error');
    if (!title) { if (errEl) { errEl.textContent = 'Please enter a reminder title.'; errEl.style.display = 'block'; } return; }
    if (errEl) { errEl.textContent = ''; errEl.style.display = 'none'; }
    var arr = loadReminders();
    if (editingId) {
      arr = arr.map(function(r) { return r.id === editingId ? Object.assign({}, r, {title:title,date:date,time:time,type:type,repeat:repeat,notes:notes}) : r; });
      showToast('Reminder updated! ✅', 'success');
    } else {
      arr.push({id: Date.now().toString(), title:title, date:date, time:time, type:type, repeat:repeat, notes:notes, done:false});
      showToast('Reminder saved! 🔔', 'success');
    }
    saveReminders(arr);
    renderList();
    closeModal();
    scheduleAlerts();
  }

  function deleteReminder(id) {
    saveReminders(loadReminders().filter(function(r) { return r.id !== id; }));
    renderList();
    showToast('Reminder deleted.', 'alert');
  }

  function deleteReminderAnimated(id) {
    var el = document.querySelector('.rm-item[data-id="' + id + '"]');
    if (el) {
      el.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      el.style.opacity = '0'; el.style.transform = 'translateX(40px)';
      setTimeout(function() { deleteReminder(id); }, 320);
    } else { deleteReminder(id); }
  }

  function toggleDone(id) {
    saveReminders(loadReminders().map(function(r) { return r.id === id ? Object.assign({}, r, {done: !r.done}) : r; }));
    renderList();
  }

  // Feature: bloomcare-enhancements, PregnancyReminderUI 9: browser-notifications
  /* ── Browser notifications ── */
  function scheduleAlerts() {
    if (!('Notification' in window)) return;
    var now = Date.now();
    loadReminders().forEach(function(r) {
      if (r.done || !r.date) return;
      var dt = new Date(r.date + (r.time ? 'T' + r.time : 'T09:00')).getTime();
      var diff = dt - now;
      if (diff > 0 && diff <= 86400000) {
        if (Notification.permission === 'granted') {
          setTimeout(function() { new Notification('BloomCare Reminder 🌸', {body: r.title}); }, diff);
        } else if (Notification.permission !== 'denied') { Notification.requestPermission(); }
      }
    });
  }

  // Feature: bloomcare-enhancements, PregnancyReminderUI 10: sos-system
  /* ── SOS ── */
  function openSOS() { var o = document.getElementById('sosOverlay'); if (!o) { injectSOS(); o = document.getElementById('sosOverlay'); } o.classList.add('open'); }
  function closeSOS() { var o = document.getElementById('sosOverlay'); if (o) o.classList.remove('open'); }
  function callContact() {
    var c = loadContact();
    if (!c) { showToast('No emergency contact saved.', 'alert'); openEditContact(); return; }
    window.location.href = 'tel:' + c; closeSOS();
  }
  function call112() { window.location.href = 'tel:112'; closeSOS(); }
  function openEditContact() { var o = document.getElementById('sosEditOverlay'); if (!o) { injectEditContact(); o = document.getElementById('sosEditOverlay'); } var i = document.getElementById('sos-contact-input'); if (i) i.value = loadContact(); o.classList.add('open'); }
  function closeEditContact() { var o = document.getElementById('sosEditOverlay'); if (o) o.classList.remove('open'); }
  function saveContactFn() { var i = document.getElementById('sos-contact-input'); var v = (i ? i.value : '').trim(); if (!v) { showToast('Please enter a phone number.', 'alert'); return; } saveContact(v); showToast('Emergency contact saved! 📞', 'success'); closeEditContact(); }

  // Feature: bloomcare-enhancements, PregnancyReminderUI 11: injected-styles
  /* ── Inject premium styles ── */
  function injectStyles() {
    if (document.getElementById('rm-styles')) return;
    var s = document.createElement('style');
    s.id = 'rm-styles';
    s.textContent = [
      '@keyframes rmToastIn{from{opacity:0;transform:translateY(12px) scale(0.95)}to{opacity:1;transform:translateY(0) scale(1)}}',
      '@keyframes rmSlideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}',
      '@keyframes rmFadeIn{from{opacity:0}to{opacity:1}}',
      '@keyframes rmCardIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}',
      '@keyframes rmCheckPop{0%{transform:scale(1)}50%{transform:scale(1.4)}100%{transform:scale(1)}}',
      '@keyframes sosPulse{0%{transform:scale(1);opacity:0.8}100%{transform:scale(1.8);opacity:0}}',
      /* Toast */
      '#rm-toast-container{position:fixed;bottom:28px;right:20px;z-index:99999;display:flex;flex-direction:column;gap:8px;pointer-events:none;}',
      '.rm-toast{padding:13px 20px;border-radius:14px;font-size:0.875rem;font-weight:600;color:#fff;animation:rmToastIn 0.35s cubic-bezier(0.34,1.56,0.64,1);max-width:300px;box-shadow:0 8px 24px rgba(0,0,0,0.18);}',
      '.rm-toast-success{background:linear-gradient(135deg,#22c55e,#16a34a);}',
      '.rm-toast-alert{background:linear-gradient(135deg,#ef4444,#dc2626);}',
      /* Overlay */
      '#rm-overlay{position:fixed;inset:0;background:rgba(30,0,40,0.6);backdrop-filter:blur(4px);z-index:9990;display:none;align-items:flex-end;justify-content:center;}',
      '#rm-overlay.open{display:flex;animation:rmFadeIn 0.25s ease;}',
      /* Slide-up panel */
      '.rm-modal{background:linear-gradient(160deg,rgba(255,255,255,0.97) 0%,rgba(253,244,249,0.97) 100%);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);border:1.5px solid rgba(255,255,255,0.8);border-radius:28px 28px 0 0;box-shadow:0 -8px 48px rgba(233,30,140,0.18);width:100%;max-width:560px;max-height:92vh;overflow-y:auto;padding:0;animation:rmSlideUp 0.38s cubic-bezier(0.34,1.2,0.64,1);}',
      '.rm-modal-drag{width:40px;height:4px;background:rgba(233,30,140,0.25);border-radius:2px;margin:12px auto 0;}',
      '.rm-modal-inner{padding:20px 24px 32px;}',
      '.rm-modal-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;}',
      '#rm-title{font-size:1.25rem;font-weight:800;background:linear-gradient(135deg,#e91e8c,#9c27b0);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}',
      '.rm-close-btn{width:32px;height:32px;border-radius:50%;background:rgba(233,30,140,0.1);border:none;font-size:1rem;cursor:pointer;color:#e91e8c;display:flex;align-items:center;justify-content:center;transition:background 0.2s,transform 0.2s;}',
      '.rm-close-btn:hover{background:rgba(233,30,140,0.2);transform:scale(1.1);}',
      /* Stat cards */
      '.rm-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px;}',
      '.rm-stat-card{background:linear-gradient(135deg,rgba(233,30,140,0.08),rgba(156,39,176,0.08));border:1.5px solid rgba(233,30,140,0.15);border-radius:16px;padding:12px 8px;text-align:center;}',
      '.rm-stat-num{font-size:1.6rem;font-weight:800;background:linear-gradient(135deg,#e91e8c,#9c27b0);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;line-height:1;}',
      '.rm-stat-label{font-size:0.65rem;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:#7a5068;margin-top:3px;}',
      /* Filter tabs */
      '.rm-filters{display:flex;gap:6px;margin-bottom:18px;background:rgba(233,30,140,0.06);border-radius:14px;padding:4px;}',
      '.rm-filter-btn{flex:1;padding:8px 4px;border:none;background:transparent;border-radius:10px;font-family:inherit;font-size:0.78rem;font-weight:700;color:#7a5068;cursor:pointer;transition:background 0.2s,color 0.2s,box-shadow 0.2s;white-space:nowrap;}',
      '.rm-filter-btn.active{background:#fff;color:#e91e8c;box-shadow:0 2px 10px rgba(233,30,140,0.15);}',
      /* Form */
      '.rm-form-group{margin-bottom:14px;}',
      '.rm-form-group label{display:block;font-size:0.82rem;font-weight:700;color:#3d1a2e;margin-bottom:5px;}',
      '.rm-form-group input,.rm-form-group select,.rm-form-group textarea{width:100%;padding:11px 14px;border:1.5px solid rgba(233,30,140,0.2);border-radius:12px;font-family:inherit;font-size:0.9rem;color:#3d1a2e;background:rgba(255,255,255,0.8);outline:none;transition:border-color 0.2s,box-shadow 0.2s;}',
      '.rm-form-group input:focus,.rm-form-group select:focus,.rm-form-group textarea:focus{border-color:#e91e8c;box-shadow:0 0 0 3px rgba(233,30,140,0.12);}',
      '.rm-form-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;}',
      '.rm-error{display:none;font-size:0.8rem;color:#c0392b;background:#fdecea;padding:6px 10px;border-radius:8px;margin-bottom:10px;}',
      /* Buttons */
      '.rm-actions{display:flex;gap:10px;margin-top:18px;}',
      '.rm-save-btn{flex:1;padding:13px;background:linear-gradient(135deg,#e91e8c 0%,#9c27b0 100%);color:#fff;border:none;border-radius:14px;font-family:inherit;font-size:1rem;font-weight:700;cursor:pointer;box-shadow:0 4px 16px rgba(233,30,140,0.3);transition:box-shadow 0.2s,transform 0.2s;}',
      '.rm-save-btn:hover{box-shadow:0 8px 24px rgba(233,30,140,0.45);transform:translateY(-2px);}',
      '.rm-save-btn:active{transform:scale(0.97);}',
      '.rm-cancel-edit-btn{padding:13px 18px;background:rgba(233,30,140,0.08);color:#e91e8c;border:1.5px solid rgba(233,30,140,0.2);border-radius:14px;font-family:inherit;font-size:0.9rem;font-weight:700;cursor:pointer;transition:background 0.2s;}',
      '.rm-cancel-edit-btn:hover{background:rgba(233,30,140,0.15);}',
      /* List */
      '#rm-list-section{margin-top:4px;}',
      '#rm-list-section h3{font-size:0.95rem;font-weight:700;color:#3d1a2e;margin-bottom:12px;}',
      '.rm-empty{color:#7a5068;font-size:0.875rem;text-align:center;padding:28px 0;}',
      /* Reminder cards */
      '.rm-item{background:rgba(255,255,255,0.7);backdrop-filter:blur(12px);border:1.5px solid rgba(233,30,140,0.12);border-radius:18px;padding:16px;margin-bottom:12px;box-shadow:0 4px 16px rgba(233,30,140,0.07);transition:transform 0.2s,box-shadow 0.2s;}',
      '.rm-item:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(233,30,140,0.14);}',
      '.rm-item-done{opacity:0.6;}',
      '.rm-item-done .rm-item-title{text-decoration:line-through;color:#7a5068;}',
      '.rm-item-top{display:flex;gap:14px;align-items:flex-start;margin-bottom:12px;}',
      '.rm-item-bottom{display:flex;align-items:center;justify-content:space-between;border-top:1px solid rgba(233,30,140,0.08);padding-top:10px;}',
      '.rm-type-icon{width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:1.5rem;flex-shrink:0;}',
      '.rm-item-title{font-size:0.95rem;font-weight:700;color:#3d1a2e;margin-bottom:5px;}',
      '.rm-item-meta{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:4px;}',
      '.rm-badge{padding:3px 10px;border-radius:20px;font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.3px;}',
      '.rm-meta-date,.rm-meta-repeat{font-size:0.75rem;color:#7a5068;}',
      '.rm-item-notes{font-size:0.78rem;color:#7a5068;font-style:italic;margin-top:4px;padding:6px 10px;background:rgba(233,30,140,0.04);border-radius:8px;}',
      '.rm-countdown{display:inline-flex;align-items:center;gap:4px;margin-top:6px;font-size:0.75rem;font-weight:700;color:#e91e8c;background:rgba(233,30,140,0.08);padding:3px 10px;border-radius:20px;}',
      '.rm-checkbox-wrap{display:inline-flex;align-items:center;gap:4px;padding:6px 12px;border-radius:20px;border:1.5px solid rgba(233,30,140,0.25);background:transparent;cursor:pointer;font-family:inherit;font-size:0.78rem;font-weight:600;color:#7a5068;transition:background 0.2s,border-color 0.2s,color 0.2s;}',
      '.rm-checkbox-wrap:hover{background:rgba(233,30,140,0.08);border-color:#e91e8c;color:#e91e8c;}',
      '.rm-checkbox-wrap.rm-checked{background:linear-gradient(135deg,rgba(233,30,140,0.12),rgba(156,39,176,0.12));border-color:#e91e8c;color:#e91e8c;}',
      '.rm-checkmark{width:18px;height:18px;border-radius:50%;border:2px solid currentColor;display:inline-flex;align-items:center;justify-content:center;font-size:0.7rem;transition:background 0.2s;}',
      '.rm-checked .rm-checkmark{background:#e91e8c;border-color:#e91e8c;color:#fff;animation:rmCheckPop 0.3s ease;}',
      '.rm-item-actions{display:flex;gap:6px;}',
      '.rm-btn-edit{padding:6px 12px;background:rgba(233,30,140,0.08);border:1.5px solid rgba(233,30,140,0.2);border-radius:20px;cursor:pointer;font-family:inherit;font-size:0.75rem;font-weight:600;color:#e91e8c;transition:background 0.2s;}',
      '.rm-btn-edit:hover{background:rgba(233,30,140,0.18);}',
      '.rm-btn-delete{width:32px;height:32px;border-radius:50%;background:rgba(239,68,68,0.08);border:1.5px solid rgba(239,68,68,0.2);cursor:pointer;font-size:0.9rem;color:#ef4444;display:flex;align-items:center;justify-content:center;transition:background 0.2s;}',
      '.rm-btn-delete:hover{background:rgba(239,68,68,0.18);}',
      /* SOS */
      '#sosOverlay,#sosEditOverlay{position:fixed;inset:0;background:rgba(30,0,40,0.65);backdrop-filter:blur(4px);z-index:9995;display:none;align-items:center;justify-content:center;padding:16px;}',
      '#sosOverlay.open,#sosEditOverlay.open{display:flex;animation:rmFadeIn 0.25s ease;}',
      '.sos-modal,.sos-edit-modal{background:rgba(255,255,255,0.97);backdrop-filter:blur(20px);border-radius:24px;box-shadow:0 12px 48px rgba(0,0,0,0.25);padding:32px 28px;width:100%;max-width:380px;text-align:center;animation:rmCardIn 0.3s ease;}',
      '.sos-pulse-ring{width:64px;height:64px;border-radius:50%;border:3px solid #ef4444;margin:0 auto 16px;animation:sosPulse 1.5s ease-out infinite;}',
      '.sos-icon{font-size:2.5rem;margin-bottom:8px;}',
      '.sos-modal h2{font-size:1.3rem;color:#ef4444;margin-bottom:6px;}',
      '.sos-modal p{font-size:0.875rem;color:#7a5068;margin-bottom:20px;}',
      '.sos-actions{display:flex;flex-direction:column;gap:10px;}',
      '.sos-btn{padding:13px;border:none;border-radius:14px;font-family:inherit;font-size:1rem;font-weight:700;cursor:pointer;transition:transform 0.15s,box-shadow 0.15s;}',
      '.sos-btn:hover{transform:translateY(-1px);}',
      '.sos-btn-contact{background:linear-gradient(135deg,#e91e8c,#9c27b0);color:#fff;box-shadow:0 4px 14px rgba(233,30,140,0.3);}',
      '.sos-btn-112{background:linear-gradient(135deg,#ef4444,#dc2626);color:#fff;box-shadow:0 4px 14px rgba(239,68,68,0.3);}',
      '.sos-btn-cancel{background:transparent;color:#7a5068;border:1.5px solid #f0d0e8;}',
      '.sos-btn-cancel:hover{border-color:#e91e8c;color:#e91e8c;}',
      '.sos-btn-edit-contact{background:transparent;color:#e91e8c;border:none;font-size:0.8rem;font-weight:600;cursor:pointer;margin-top:4px;font-family:inherit;}',
      '#sos-fab{position:fixed;bottom:24px;left:24px;width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#ef4444,#dc2626);color:#fff;border:none;font-size:1.3rem;cursor:pointer;z-index:9994;box-shadow:0 4px 20px rgba(239,68,68,0.5);display:flex;align-items:center;justify-content:center;transition:transform 0.2s;}',
      '#sos-fab:hover{transform:scale(1.1);}',
      '.sos-fab-pulse{position:fixed;bottom:24px;left:24px;width:52px;height:52px;border-radius:50%;border:2px solid #ef4444;z-index:9993;animation:sosPulse 2s ease-out infinite;pointer-events:none;}',
      '@media(max-width:600px){.rm-form-row{grid-template-columns:1fr;}.rm-modal-inner{padding:16px 16px 28px;}.rm-stats{grid-template-columns:repeat(2,1fr);}.rm-item-bottom{flex-direction:column;gap:8px;align-items:flex-start;}}'
    ].join('');
    document.head.appendChild(s);
  }

  function injectToastContainer() {
    if (document.getElementById('rm-toast-container')) return;
    var c = document.createElement('div'); c.id = 'rm-toast-container';
    document.body.appendChild(c);
  }

  // Feature: bloomcare-enhancements, PregnancyReminderUI 12: inject-modal-html
  function injectUI() {
    if (document.getElementById('rm-overlay')) return;
    var html =
      '<div id="rm-overlay" role="dialog" aria-modal="true" aria-labelledby="rm-title">' +
        '<div class="rm-modal">' +
          '<div class="rm-modal-drag"></div>' +
          '<div class="rm-modal-inner">' +
            '<div class="rm-modal-header">' +
              '<h2 id="rm-title">Add Reminder</h2>' +
              '<button class="rm-close-btn" type="button" onclick="window.rmClose()" aria-label="Close">✕</button>' +
            '</div>' +
            '<div class="rm-stats">' +
              '<div class="rm-stat-card"><div class="rm-stat-num" id="rm-stat-total">0</div><div class="rm-stat-label">Total</div></div>' +
              '<div class="rm-stat-card"><div class="rm-stat-num" id="rm-stat-active">0</div><div class="rm-stat-label">Active</div></div>' +
              '<div class="rm-stat-card"><div class="rm-stat-num" id="rm-stat-done">0</div><div class="rm-stat-label">Done</div></div>' +
              '<div class="rm-stat-card"><div class="rm-stat-num" id="rm-stat-today">0</div><div class="rm-stat-label">Today</div></div>' +
            '</div>' +
            '<p id="rm-error" class="rm-error" role="alert"></p>' +
            '<div class="rm-form-group"><label for="rm-input-title">Title *</label><input type="text" id="rm-input-title" placeholder="e.g. Take iron supplement" /></div>' +
            '<div class="rm-form-row">' +
              '<div class="rm-form-group"><label for="rm-input-type">Type</label><select id="rm-input-type"><option value="period">📅 Period</option><option value="ovulation">🌡️ Ovulation</option><option value="medicine">💊 Medicine</option><option value="water">💧 Water</option><option value="doctor">👩‍⚕️ Doctor</option></select></div>' +
              '<div class="rm-form-group"><label for="rm-input-repeat">Repeat</label><select id="rm-input-repeat"><option value="once">Once</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></div>' +
            '</div>' +
            '<div class="rm-form-row">' +
              '<div class="rm-form-group"><label for="rm-input-date">Date</label><input type="date" id="rm-input-date" /></div>' +
              '<div class="rm-form-group"><label for="rm-input-time">Time</label><input type="time" id="rm-input-time" /></div>' +
            '</div>' +
            '<div class="rm-form-group"><label for="rm-input-notes">Notes (optional)</label><textarea id="rm-input-notes" rows="2" placeholder="Any additional notes..."></textarea></div>' +
            '<div class="rm-actions">' +
              '<button class="rm-save-btn" type="button" onclick="window.rmSave()">Save Reminder</button>' +
              '<button class="rm-cancel-edit-btn" id="rm-cancel-edit-btn" type="button" onclick="window.rmClose()" style="display:none">Cancel</button>' +
            '</div>' +
            '<div id="rm-list-section">' +
              '<h3>🔔 Saved Reminders</h3>' +
              '<div class="rm-filters">' +
                '<button class="rm-filter-btn active" onclick="window.rmSetFilter(\'all\', this)">All</button>' +
                '<button class="rm-filter-btn" onclick="window.rmSetFilter(\'today\', this)">Today</button>' +
                '<button class="rm-filter-btn" onclick="window.rmSetFilter(\'upcoming\', this)">Upcoming</button>' +
                '<button class="rm-filter-btn" onclick="window.rmSetFilter(\'done\', this)">Done</button>' +
              '</div>' +
              '<div id="rm-list"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    var div = document.createElement('div'); div.innerHTML = html;
    document.body.appendChild(div.firstChild);
    document.getElementById('rm-overlay').addEventListener('click', function(e) { if (e.target === this) window.rmClose(); });
    renderList();
  }

  // Feature: bloomcare-enhancements, PregnancyReminderUI 13: inject-sos-html
  function injectSOS() {
    if (document.getElementById('sosOverlay')) return;
    var html = '<div id="sosOverlay" role="dialog" aria-modal="true" aria-label="Emergency"><div class="sos-modal"><div class="sos-pulse-ring"></div><div class="sos-icon">🆘</div><h2>Emergency Help</h2><p>Choose an option below to get immediate assistance.</p><div class="sos-actions"><button class="sos-btn sos-btn-contact" type="button" onclick="window.sosCallContact()">📞 Call Emergency Contact</button><button class="sos-btn sos-btn-112" type="button" onclick="window.sosCall112()">🚨 Call 112</button><button class="sos-btn sos-btn-cancel" type="button" onclick="window.sosClose()">Dismiss</button><button class="sos-btn-edit-contact" type="button" onclick="window.sosEditContact()">✏️ Edit emergency contact</button></div></div></div>';
    var div = document.createElement('div'); div.innerHTML = html;
    document.body.appendChild(div.firstChild);
  }

  function injectEditContact() {
    if (document.getElementById('sosEditOverlay')) return;
    var html = '<div id="sosEditOverlay" role="dialog" aria-modal="true" aria-label="Edit emergency contact"><div class="sos-edit-modal"><h2 style="font-size:1.1rem;color:#3d1a2e;margin-bottom:14px">📞 Emergency Contact</h2><input type="tel" id="sos-contact-input" placeholder="+1 555 000 0000" style="width:100%;padding:11px 14px;border:1.5px solid #f0d0e8;border-radius:8px;font-family:inherit;font-size:1rem;margin-bottom:14px;outline:none;" /><div style="display:flex;gap:10px"><button class="sos-btn sos-btn-contact" style="flex:1" type="button" onclick="window.sosSaveContact()">Save</button><button class="sos-btn sos-btn-cancel" style="flex:1" type="button" onclick="window.sosCloseEdit()">Cancel</button></div></div></div>';
    var div = document.createElement('div'); div.innerHTML = html;
    document.body.appendChild(div.firstChild);
  }

  // Feature: bloomcare-enhancements, PregnancyReminderUI 14: inject-sos-fab
  function injectSOSFab() {
    if (document.getElementById('sos-fab')) return;
    var pulse = document.createElement('div'); pulse.className = 'sos-fab-pulse';
    document.body.appendChild(pulse);
    var fab = document.createElement('button');
    fab.id = 'sos-fab'; fab.type = 'button';
    fab.setAttribute('aria-label', 'Emergency SOS');
    fab.textContent = '🆘';
    fab.addEventListener('click', window.sosOpen);
    document.body.appendChild(fab);
  }

  // Feature: bloomcare-enhancements, PregnancyReminderUI 15: global-exports-and-init
  /* ── Expose globals ── */
  window.rmOpen         = openModal;
  window.rmClose        = closeModal;
  window.rmSave         = saveReminder;
  window.rmDelete       = deleteReminder;
  window.rmDeleteAnimated = deleteReminderAnimated;
  window.rmToggleDone   = toggleDone;
  window.rmOpenEdit     = function(id) { openModal(id); };
  window.rmSetFilter    = setFilter;
  window.sosOpen        = openSOS;
  window.sosClose       = closeSOS;
  window.sosCallContact = callContact;
  window.sosCall112     = call112;
  window.sosEditContact = openEditContact;
  window.sosCloseEdit   = closeEditContact;
  window.sosSaveContact = saveContactFn;

  /* ── Auto-init ── */
  function init() { injectStyles(); injectToastContainer(); injectSOSFab(); scheduleAlerts(); }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }

}());
