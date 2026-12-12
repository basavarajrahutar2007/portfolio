/* =========================================================
   BASAVARAJ RAHUTAR — ADMIN AREA LOGIC
   ---------------------------------------------------------
   Works with supabase-config.js and the schema in
   supabase/schema.sql. No build step required.
   ========================================================= */

(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement;
  var config = window.BR_SUPABASE || {};

  var client = null;
  var session = null;
  var profile = null;
  var messages = [];
  var unreadOnly = false;
  var loadingMessages = false;
  var loadsStarted = false;
  var busyLogin = false;
  var busyProfile = false;
  var busyPassword = false;
  var busySignOut = false;
  var alertTimer = null;

  var els = {};

  var VIEWS = ['setupNotice', 'fatalNotice', 'loginView', 'dashboardView'];

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    cacheElements();
    initTheme();
    setYear();
    wirePasswordToggles();

    if (!els.setupNotice) return;

    if (typeof window.BR_SUPABASE_READY !== 'function' || !window.BR_SUPABASE_READY()) {
      showOnly('setupNotice');
      return;
    }

    if (!window.supabase) {
      showOnly('fatalNotice');
      return;
    }

    client = typeof window.BR_SUPABASE_CLIENT === 'function'
      ? window.BR_SUPABASE_CLIENT()
      : null;

    if (!client) {
      showOnly('fatalNotice');
      return;
    }

    wireAuth();
    wireTabs();
    wireMessages();
    wireAccount();

    client.auth.getSession().then(function (result) {
      var active = result && result.data ? result.data.session : null;
      if (active) enterDashboard(active);
      else showLogin();
    }).catch(function (error) {
      if (window.console) console.error('[admin session]', error);
      showLogin();
    });

    client.auth.onAuthStateChange(function (event, nextSession) {
      if (event === 'SIGNED_OUT') {
        resetState();
        showLogin();
      } else if (event === 'TOKEN_REFRESHED' && nextSession) {
        session = nextSession;
      }
    });

    window.__brAdminReady = true;
  }

  /* =========================================================
     ELEMENTS
     ========================================================= */
  function cacheElements() {
    [
      'setupNotice', 'fatalNotice', 'loginView', 'dashboardView',
      'loginForm', 'loginUser', 'loginPass', 'loginBtn', 'loginStatus',
      'signOutBtn', 'adminThemeBtn', 'year', 'dashName', 'dashEmail',
      'refreshBtn', 'statTotal', 'statUnread', 'statToday',
      'messagesPanel', 'accountPanel', 'unreadOnly', 'markAllBtn',
      'adminAlert', 'messagesLoading', 'messagesList', 'messagesEmpty',
      'profileForm', 'profileUsername', 'profileDisplayName', 'profileSaveBtn', 'profileStatus',
      'passwordForm', 'currentPassword', 'newPassword', 'confirmPassword', 'passwordSaveBtn', 'passwordStatus'
    ].forEach(function (id) {
      els[id] = $(id);
    });

    els.tabs = Array.prototype.slice.call(document.querySelectorAll('.admin-tab'));
  }

  function showOnly(viewId) {
    VIEWS.forEach(function (key) {
      var node = els[key];
      if (node) node.hidden = key !== viewId;
    });
    var main = $('adminMain');
    if (main) main.focus({ preventScroll: true });
  }

  function showLogin() {
    showOnly('loginView');
    if (els.signOutBtn) els.signOutBtn.hidden = true;
    setButtonBusy(els.signOutBtn, false);
    if (els.loginUser) els.loginUser.value = els.loginUser.value || '';
  }

  function resetState() {
    session = null;
    profile = null;
    messages = [];
    unreadOnly = false;
    loadsStarted = false;
    loadingMessages = false;
    if (els.unreadOnly) els.unreadOnly.checked = false;
    if (els.messagesList) els.messagesList.innerHTML = '';
    if (els.messagesEmpty) els.messagesEmpty.hidden = true;
    clearAlert();
    updateStats();
  }

  /* =========================================================
     THEME + SMALL UTILITIES
     ========================================================= */
  function initTheme() {
    var button = els.adminThemeBtn;
    var meta = document.querySelector('meta[name="theme-color"]');

    function sync() {
      var light = root.getAttribute('data-theme') === 'light';
      if (meta) meta.setAttribute('content', light ? '#f4efe6' : '#14120f');
      if (button) button.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    }

    sync();

    if (button) {
      button.addEventListener('click', function () {
        var light = root.getAttribute('data-theme') === 'light';
        if (light) {
          root.removeAttribute('data-theme');
          try { localStorage.setItem('br-theme', 'dark'); } catch (e) {}
        } else {
          root.setAttribute('data-theme', 'light');
          try { localStorage.setItem('br-theme', 'light'); } catch (e) {}
        }
        sync();
      });
    }
  }

  function setYear() {
    if (els.year) els.year.textContent = new Date().getFullYear();
  }

  function wirePasswordToggles() {
    Array.prototype.slice.call(document.querySelectorAll('.pass-toggle')).forEach(function (button) {
      button.addEventListener('click', function () {
        var input = $(button.getAttribute('data-target'));
        if (!input) return;
        var show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        button.textContent = show ? 'Hide' : 'Show';
        button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      });
    });
  }

  function setStatus(node, kind, text) {
    if (!node) return;
    node.className = 'form-status' + (kind ? ' ' + kind : '');
    node.textContent = text || '';
  }

  function setButtonBusy(button, isBusy, label) {
    if (!button) return;
    if (isBusy) {
      if (!button.getAttribute('data-original-label')) {
        button.setAttribute('data-original-label', button.innerHTML);
      }
      button.disabled = true;
      button.textContent = label || 'Working…';
    } else {
      button.disabled = false;
      var original = button.getAttribute('data-original-label');
      if (original) {
        button.innerHTML = original;
        button.removeAttribute('data-original-label');
      }
    }
  }

  function showAlert(text, kind) {
    if (!els.adminAlert) return;
    window.clearTimeout(alertTimer);
    els.adminAlert.hidden = false;
    els.adminAlert.className = 'admin-alert' + (kind ? ' is-' + kind : '');
    els.adminAlert.textContent = text;

    if (kind === 'success') {
      alertTimer = window.setTimeout(clearAlert, 6000);
    }
  }

  function clearAlert() {
    window.clearTimeout(alertTimer);
    if (!els.adminAlert) return;
    els.adminAlert.hidden = true;
    els.adminAlert.textContent = '';
    els.adminAlert.className = 'admin-alert';
  }

  function friendlyError(error) {
    if (!error) return 'Something went wrong. Please try again.';

    var message = String(error.message || error.error_description || error);

    if (/USERNAME_NOT_FOUND/.test(message)) {
      return 'No account uses that username. Try your email address instead.';
    }
    if (/Invalid login credentials/i.test(message)) {
      return 'Wrong username or password. If you just set this up, open Supabase → Authentication → Users and make sure the user exists and is confirmed.';
    }
    if (/Email not confirmed/i.test(message)) {
      return 'This account is not confirmed. In Supabase, open Authentication → Users and confirm the email.';
    }
    if (/User not found/i.test(message)) {
      return 'No account uses that username or email.';
    }
    if (/Failed to fetch|NetworkError|Load failed|network request/i.test(message)) {
      return 'Could not reach Supabase. Check your internet connection and the Project URL in supabase-config.js.';
    }
    if (/apikey|API key|Invalid API key|JWT/i.test(message)) {
      return 'Supabase rejected the anon key. Check supabase-config.js.';
    }
    if (/Password should be at least|password.*too short/i.test(message)) {
      return 'That password is too short. Use at least 8 characters.';
    }
    if (/should be different|same.*password/i.test(message)) {
      return 'Choose a password that is different from your current one.';
    }
    if (/rate limit|too many requests/i.test(message)) {
      return 'Too many attempts. Wait a minute and try again.';
    }

    return message;
  }

  function setupHintForError(error) {
    if (!error) return '';
    var code = error.code || '';

    if (code === '42P01' || code === 'PGRST205') {
      return 'The database tables are missing. Open the Supabase SQL Editor, run supabase/schema.sql, then click Refresh.';
    }
    if (code === '42883' || code === 'PGRST202') {
      return 'A database function is missing. Re-run supabase/schema.sql in the Supabase SQL Editor.';
    }
    if (code === '42501') {
      return 'The database blocked this request. Make sure the RLS policies from supabase/schema.sql were applied, and that your email is in public.admins.';
    }
    return '';
  }

  /* =========================================================
     AUTH
     ========================================================= */
  function wireAuth() {
    if (els.loginForm) els.loginForm.addEventListener('submit', handleLogin);
    if (els.signOutBtn) els.signOutBtn.addEventListener('click', handleSignOut);
  }

  function resolveEmail(identifier) {
    var value = String(identifier || '').trim();

    if (value.indexOf('@') !== -1) {
      return Promise.resolve(value);
    }

    return client.rpc('get_login_email', { p_username: value }).then(function (result) {
      if (result.error) {
        // If the RPC is missing (schema not run yet) or the network is
        // briefly unavailable, still allow the configured username.
        var fallback = configuredEmail(value);
        if (fallback) return fallback;
        throw result.error;
      }

      if (result.data) return result.data;

      var fallback = configuredEmail(value);
      if (fallback) return fallback;

      throw new Error('USERNAME_NOT_FOUND');
    });
  }

  function configuredEmail(identifier) {
    var configured = String(config.loginUsername || '').toLowerCase();
    if (config.adminEmail && identifier.toLowerCase() === configured) {
      return config.adminEmail;
    }
    return null;
  }

  function handleLogin(event) {
    event.preventDefault();
    if (busyLogin) return;

    var identifier = String(els.loginUser.value || '').trim();
    var password = String(els.loginPass.value || '');

    if (!identifier || !password) {
      setStatus(els.loginStatus, 'error', 'Enter your username/email and password.');
      return;
    }

    busyLogin = true;
    setButtonBusy(els.loginBtn, true, 'Signing in…');
    setStatus(els.loginStatus, '', 'Signing in…');

    resolveEmail(identifier)
      .then(function (email) {
        return client.auth.signInWithPassword({ email: email, password: password });
      })
      .then(function (result) {
        if (result.error) throw result.error;
        els.loginForm.reset();
        setStatus(els.loginStatus, '', '');
        return enterDashboard(result.data.session);
      })
      .catch(function (error) {
        setStatus(els.loginStatus, 'error', friendlyError(error));
        if (window.console) console.error('[admin login]', error);
      })
      .then(function () {
        busyLogin = false;
        setButtonBusy(els.loginBtn, false);
      });
  }

  function handleSignOut() {
    if (busySignOut || !client) return;
    busySignOut = true;
    setButtonBusy(els.signOutBtn, true, 'Signing out…');

    var finish = function () {
      busySignOut = false;
      resetState();
      showLogin();
      setStatus(els.loginStatus, '', 'You are signed out.');
    };

    client.auth.signOut().then(finish, finish);
  }

  function enterDashboard(activeSession) {
    if (!activeSession) {
      showLogin();
      return;
    }

    session = activeSession;

    showOnly('dashboardView');
    if (els.signOutBtn) els.signOutBtn.hidden = false;
    if (els.dashEmail) els.dashEmail.textContent = activeSession.user.email || '';
    if (els.dashName) els.dashName.textContent = 'Basavaraj';
    setStatus(els.loginStatus, '', '');
    clearAlert();

    // Extra safety: if sign-ups were left on, a non-admin account gets
    // signed out instead of seeing the private inbox.
    client.rpc('is_admin').then(function (result) {
      if (!result.error && result.data === false) {
        forceSignOut('This account is not on the administrator list. Add its exact email to the public.admins table in Supabase (see README, section 4).');
        return;
      }
      beginLoads();
    }, function () {
      beginLoads();
    });
  }

  function beginLoads() {
    if (loadsStarted) return;
    loadsStarted = true;

    loadProfile().catch(function (error) {
      if (window.console) console.error('[admin profile]', error);
      showAlert(setupHintForError(error) || ('Could not load your profile: ' + friendlyError(error)), 'error');
    });

    loadMessages();
  }

  function forceSignOut(message) {
    var finish = function () {
      resetState();
      showLogin();
      setStatus(els.loginStatus, 'error', message || 'Please sign in again.');
    };
    client.auth.signOut().then(finish, finish);
  }

  /* =========================================================
     PROFILE
     ========================================================= */
  function loadProfile() {
    if (!session) return Promise.reject(new Error('No session.'));

    var userId = session.user.id;

    return client
      .from('admin_profiles')
      .select('id, username, display_name, updated_at')
      .eq('id', userId)
      .maybeSingle()
      .then(function (result) {
        if (result.error) throw result.error;
        if (result.data) {
          profile = result.data;
          renderProfile();
          return;
        }

        var base = String(config.loginUsername || (session.user.email || '').split('@')[0] || 'admin')
          .toLowerCase()
          .replace(/[^a-z0-9._-]/g, '')
          .slice(0, 32);

        if (base.length < 3) base = 'admin';

        return createProfile(userId, base, 0).then(function (row) {
          profile = row;
          renderProfile();
        });
      });
  }

  function createProfile(userId, username, attempt) {
    return client
      .from('admin_profiles')
      .insert({ id: userId, username: username, display_name: 'Basavaraj' })
      .select('id, username, display_name, updated_at')
      .maybeSingle()
      .then(function (result) {
        if (!result.error) {
          if (!result.data) throw new Error('Could not create your profile.');
          return result.data;
        }

        // The row may already exist (for example, the trigger created it
        // between our read and write). Read it again before failing.
        return client
          .from('admin_profiles')
          .select('id, username, display_name, updated_at')
          .eq('id', userId)
          .maybeSingle()
          .then(function (again) {
            if (!again.error && again.data) return again.data;

            if (result.error.code === '23505' && attempt < 3) {
              var alternative = username + '-' + Math.random().toString(36).slice(2, 6);
              return createProfile(userId, alternative, attempt + 1);
            }

            throw result.error;
          });
      });
  }

  function renderProfile() {
    if (!profile) return;
    if (els.profileUsername) els.profileUsername.value = profile.username || '';
    if (els.profileDisplayName) els.profileDisplayName.value = profile.display_name || '';
    if (els.dashName) {
      els.dashName.textContent = profile.display_name || profile.username || 'Basavaraj';
    }
  }

  function wireAccount() {
    if (els.profileForm) els.profileForm.addEventListener('submit', handleProfileSave);
    if (els.passwordForm) els.passwordForm.addEventListener('submit', handlePasswordSave);
  }

  function handleProfileSave(event) {
    event.preventDefault();
    if (busyProfile || !client || !session) return;

    var username = String(els.profileUsername.value || '').trim().toLowerCase();
    var displayName = String(els.profileDisplayName.value || '').trim();

    if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
      setStatus(els.profileStatus, 'error', 'Username must be 3–32 characters: letters, numbers, dot, underscore or hyphen.');
      return;
    }

    if (displayName.length > 60) {
      setStatus(els.profileStatus, 'error', 'Display name must be 60 characters or fewer.');
      return;
    }

    busyProfile = true;
    setButtonBusy(els.profileSaveBtn, true, 'Saving…');
    setStatus(els.profileStatus, '', 'Saving…');

    client
      .from('admin_profiles')
      .update({
        username: username,
        display_name: displayName,
        updated_at: new Date().toISOString()
      })
      .eq('id', session.user.id)
      .select('id, username, display_name, updated_at')
      .maybeSingle()
      .then(function (result) {
        if (result.error) {
          if (result.error.code === '23505') {
            throw new Error('That username is already taken. Choose another one.');
          }
          if (result.error.code === '23514') {
            throw new Error('That username contains characters that are not allowed.');
          }
          throw result.error;
        }
        if (!result.data) {
          throw new Error('Your profile could not be updated. Refresh the page and try again.');
        }

        profile = result.data;
        renderProfile();
        setStatus(els.profileStatus, 'success', 'Saved. You can now sign in with “' + profile.username + '”.');
      })
      .catch(function (error) {
        setStatus(els.profileStatus, 'error', friendlyError(error));
        if (window.console) console.error('[admin profile save]', error);
      })
      .then(function () {
        busyProfile = false;
        setButtonBusy(els.profileSaveBtn, false);
      });
  }

  function handlePasswordSave(event) {
    event.preventDefault();
    if (busyPassword || !client || !session) return;

    var current = String(els.currentPassword.value || '');
    var next = String(els.newPassword.value || '');
    var confirmation = String(els.confirmPassword.value || '');

    if (!current || !next || !confirmation) {
      setStatus(els.passwordStatus, 'error', 'Fill in all three password fields.');
      return;
    }
    if (next.length < 8) {
      setStatus(els.passwordStatus, 'error', 'The new password must be at least 8 characters.');
      return;
    }
    if (next !== confirmation) {
      setStatus(els.passwordStatus, 'error', 'The new passwords do not match.');
      return;
    }
    if (next === current) {
      setStatus(els.passwordStatus, 'error', 'Choose a new password that is different from the current one.');
      return;
    }

    busyPassword = true;
    setButtonBusy(els.passwordSaveBtn, true, 'Updating…');
    setStatus(els.passwordStatus, '', 'Checking your current password…');

    client.auth
      .signInWithPassword({ email: session.user.email, password: current })
      .then(function (result) {
        if (result.error) {
          if (/Invalid login credentials/i.test(String(result.error.message || ''))) {
            throw new Error('Your current password is incorrect.');
          }
          throw result.error;
        }

        session = result.data.session || session;
        setStatus(els.passwordStatus, '', 'Updating password…');
        return client.auth.updateUser({ password: next });
      })
      .then(function (result) {
        if (result.error) throw result.error;

        // Keep this device signed in, sign out any other devices.
        client.auth.signOut({ scope: 'others' }).catch(function () {});

        els.passwordForm.reset();
        setStatus(els.passwordStatus, 'success', 'Password updated. Use your new password the next time you sign in.');
      })
      .catch(function (error) {
        setStatus(els.passwordStatus, 'error', friendlyError(error));
        if (window.console) console.error('[admin password]', error);
      })
      .then(function () {
        busyPassword = false;
        setButtonBusy(els.passwordSaveBtn, false);
      });
  }

  /* =========================================================
     TABS
     ========================================================= */
  function wireTabs() {
    els.tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        switchTab(tab.getAttribute('data-tab'));
      });
    });
  }

  function switchTab(name) {
    els.tabs.forEach(function (tab) {
      var active = tab.getAttribute('data-tab') === name;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (els.messagesPanel) els.messagesPanel.hidden = name !== 'messages';
    if (els.accountPanel) els.accountPanel.hidden = name !== 'account';
  }

  /* =========================================================
     MESSAGES
     ========================================================= */
  function wireMessages() {
    if (els.refreshBtn) {
      els.refreshBtn.addEventListener('click', function () {
        setButtonBusy(els.refreshBtn, true, 'Refreshing…');
        loadMessages(true).then(function () {
          setButtonBusy(els.refreshBtn, false);
        });
      });
    }

    if (els.unreadOnly) {
      els.unreadOnly.addEventListener('change', function () {
        unreadOnly = els.unreadOnly.checked;
        renderMessages();
      });
    }

    if (els.markAllBtn) {
      els.markAllBtn.addEventListener('click', markAllRead);
    }

    if (els.messagesList) {
      els.messagesList.addEventListener('click', onMessageClick);
    }
  }

  function loadMessages(force) {
    if (!client) return Promise.resolve();
    if (loadingMessages && !force) return Promise.resolve();
    if (loadingMessages) return Promise.resolve();

    loadingMessages = true;
    if (els.messagesLoading) els.messagesLoading.hidden = false;

    return client
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(300)
      .then(function (result) {
        if (result.error) throw result.error;

        messages = Array.isArray(result.data) ? result.data : [];
        clearAlert();
        renderMessages();
      })
      .catch(function (error) {
        if (window.console) console.error('[admin messages]', error);
        showAlert(
          setupHintForError(error) || ('Could not load messages: ' + friendlyError(error)),
          'error'
        );
      })
      .then(function () {
        loadingMessages = false;
        if (els.messagesLoading) els.messagesLoading.hidden = true;
      });
  }

  function renderMessages() {
    if (!els.messagesList) return;

    var visible = unreadOnly
      ? messages.filter(function (message) { return !message.is_read; })
      : messages;

    els.messagesList.innerHTML = '';

    var fragment = document.createDocumentFragment();
    visible.forEach(function (message) {
      fragment.appendChild(buildMessage(message));
    });
    els.messagesList.appendChild(fragment);

    updateStats();
    updateEmptyState(visible.length);
  }

  function buildMessage(message) {
    var article = document.createElement('article');
    article.className = 'message' + (message.is_read ? '' : ' is-unread');
    article.setAttribute('data-id', String(message.id));

    /* --- header --- */
    var top = document.createElement('div');
    top.className = 'message__top';

    var identity = document.createElement('div');
    identity.className = 'message__identity';

    var dot = document.createElement('span');
    dot.className = 'message__dot';
    dot.setAttribute('aria-hidden', 'true');

    var identityText = document.createElement('div');

    var name = document.createElement('h3');
    name.className = 'message__name';
    name.textContent = message.name || 'Unknown sender';

    var email = document.createElement('a');
    email.className = 'message__email';
    email.href = 'mailto:' + String(message.email || '');
    email.textContent = message.email || '';

    identityText.appendChild(name);
    if (message.email) identityText.appendChild(email);

    identity.appendChild(dot);
    identity.appendChild(identityText);

    var time = document.createElement('time');
    time.className = 'message__time';
    time.dateTime = message.created_at || '';
    time.textContent = formatDate(message.created_at);

    top.appendChild(identity);
    top.appendChild(time);

    /* --- subject + preview --- */
    var subject = document.createElement('p');
    subject.className = 'message__subject';
    subject.textContent = message.subject ? message.subject : 'No subject';

    var snippet = document.createElement('p');
    snippet.className = 'message__snippet';
    snippet.textContent = message.message || '';

    /* --- full body --- */
    var body = document.createElement('div');
    body.className = 'message__body';
    body.hidden = true;

    var fullText = document.createElement('p');
    fullText.className = 'message__text';
    fullText.textContent = message.message || '';
    body.appendChild(fullText);

    /* --- actions --- */
    var actions = document.createElement('div');
    actions.className = 'message__actions';

    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'message__action';
    toggle.setAttribute('data-action', 'toggle');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Read message';

    var reply = document.createElement('a');
    reply.className = 'message__action';
    reply.href = 'mailto:' + String(message.email || '') +
      '?subject=' + encodeURIComponent('Re: ' + (message.subject || 'Your message'));
    reply.textContent = 'Reply';

    var readToggle = document.createElement('button');
    readToggle.type = 'button';
    readToggle.className = 'message__action';
    readToggle.setAttribute('data-action', 'read');
    readToggle.textContent = message.is_read ? 'Mark unread' : 'Mark read';

    var remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'message__action message__action--danger';
    remove.setAttribute('data-action', 'delete');
    remove.textContent = 'Delete';

    actions.appendChild(toggle);
    actions.appendChild(reply);
    actions.appendChild(readToggle);
    actions.appendChild(remove);

    article.appendChild(top);
    article.appendChild(subject);
    article.appendChild(snippet);
    article.appendChild(body);
    article.appendChild(actions);

    return article;
  }

  function onMessageClick(event) {
    var target = event.target.closest ? event.target.closest('[data-action]') : null;
    if (!target) return;

    var article = target.closest('.message');
    if (!article) return;

    var id = article.getAttribute('data-id');
    var message = findMessage(id);
    if (!message) return;

    var action = target.getAttribute('data-action');

    if (action === 'toggle') {
      var isOpen = !article.classList.contains('is-open');
      article.classList.toggle('is-open', isOpen);

      var body = article.querySelector('.message__body');
      if (body) body.hidden = !isOpen;

      target.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      target.textContent = isOpen ? 'Hide message' : 'Read message';

      if (isOpen && !message.is_read) {
        updateReadState(message, true).catch(function (error) {
          showAlert(friendlyError(error), 'error');
        });
      }
      return;
    }

    if (action === 'read') {
      target.disabled = true;
      updateReadState(message, !message.is_read)
        .catch(function (error) {
          showAlert(friendlyError(error), 'error');
        })
        .then(function () {
          target.disabled = false;
        });
      return;
    }

    if (action === 'delete') {
      var confirmed = window.confirm('Delete this message permanently? This cannot be undone.');
      if (!confirmed) return;

      target.disabled = true;
      deleteMessage(message, article)
        .catch(function (error) {
          showAlert(friendlyError(error), 'error');
        })
        .then(function () {
          target.disabled = false;
        });
    }
  }

  function findMessage(id) {
    var wanted = String(id);
    for (var i = 0; i < messages.length; i++) {
      if (String(messages[i].id) === wanted) return messages[i];
    }
    return null;
  }

  function updateReadState(message, isRead) {
    return client
      .from('messages')
      .update({ is_read: isRead })
      .eq('id', message.id)
      .then(function (result) {
        if (result.error) throw result.error;

        message.is_read = isRead;

        if (unreadOnly) {
          renderMessages();
          return;
        }

        var article = els.messagesList.querySelector('[data-id="' + String(message.id) + '"]');
        if (article) {
          article.classList.toggle('is-unread', !isRead);
          var action = article.querySelector('[data-action="read"]');
          if (action) action.textContent = isRead ? 'Mark unread' : 'Mark read';
        }

        updateStats();
      });
  }

  function deleteMessage(message, article) {
    return client
      .from('messages')
      .delete()
      .eq('id', message.id)
      .then(function (result) {
        if (result.error) throw result.error;

        messages = messages.filter(function (item) {
          return String(item.id) !== String(message.id);
        });

        if (article && article.parentNode) article.parentNode.removeChild(article);

        updateStats();
        updateEmptyState(els.messagesList.children.length);
      });
  }

  function markAllRead() {
    var unread = messages.filter(function (message) { return !message.is_read; });
    if (!unread.length) return;

    var ids = unread.map(function (message) { return message.id; });

    setButtonBusy(els.markAllBtn, true, 'Marking…');

    client
      .from('messages')
      .update({ is_read: true })
      .in('id', ids)
      .then(function (result) {
        if (result.error) throw result.error;

        messages.forEach(function (message) { message.is_read = true; });
        renderMessages();
        showAlert('All messages marked as read.', 'success');
      })
      .catch(function (error) {
        showAlert(friendlyError(error), 'error');
      })
      .then(function () {
        setButtonBusy(els.markAllBtn, false);
      });
  }

  function updateStats() {
    var total = messages.length;
    var unread = 0;
    var today = 0;

    messages.forEach(function (message) {
      if (!message.is_read) unread++;
      if (isToday(message.created_at)) today++;
    });

    if (els.statTotal) els.statTotal.textContent = String(total);
    if (els.statUnread) els.statUnread.textContent = String(unread);
    if (els.statToday) els.statToday.textContent = String(today);
    if (els.markAllBtn) els.markAllBtn.hidden = unread === 0;
  }

  function updateEmptyState(visibleCount) {
    if (!els.messagesEmpty) return;

    var isEmpty = visibleCount === 0;
    els.messagesEmpty.hidden = !isEmpty;
    if (!isEmpty) return;

    var title = els.messagesEmpty.querySelector('h2');
    var text = els.messagesEmpty.querySelector('p');

    if (unreadOnly) {
      if (title) title.textContent = 'No unread messages';
      if (text) text.textContent = 'You are all caught up. Uncheck “Unread only” to see everything.';
    } else {
      if (title) title.textContent = 'No messages yet';
      if (text) text.textContent = 'When someone uses the contact form, it will appear here.';
    }
  }

  function isToday(value) {
    if (!value) return false;
    var date = new Date(value);
    if (isNaN(date.getTime())) return false;
    var now = new Date();
    return date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();
  }

  function formatDate(value) {
    if (!value) return '';
    var date = new Date(value);
    if (isNaN(date.getTime())) return '';

    var now = new Date();
    var time = date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

    if (isToday(value)) return 'Today · ' + time;

    return date.toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }) + ' · ' + time;
  }
})();
