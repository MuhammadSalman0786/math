
/* ===================================================
   STYLISH NOTIFICATION POPUP (REPLACES ALL BROWSER ALERTS)
   =================================================== */
// Escape text before putting it into HTML (prevents code injection)
function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function showToast(title, message, type = 'success', duration = 3500) {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = {
    success: 'fa-solid fa-circle-check',
    info: 'fa-solid fa-circle-info',
    warning: 'fa-solid fa-triangle-exclamation',
    error: 'fa-solid fa-circle-xmark',
    logout: 'fa-solid fa-arrow-right-from-bracket'
  };

  const toast = document.createElement('div');
  toast.className = `toast-popup toast-${type === 'logout' ? 'info' : type}`;
  
  toast.innerHTML = `
    <div class="toast-icon-wrap">
      <i class="${icons[type] || icons.success}"></i>
    </div>
    <div class="toast-content">
      <span class="toast-title">${escapeHtml(title)}</span>
      <span class="toast-message">${escapeHtml(message)}</span>
    </div>
    <button type="button" class="toast-close-btn" aria-label="Close Notification">
      <i class="fa-solid fa-xmark"></i>
    </button>
    <div class="toast-progress"></div>
  `;

  const closeBtn = toast.querySelector('.toast-close-btn');
  const dismissToast = () => {
    toast.classList.remove('toast-show');
    setTimeout(() => toast.remove(), 350);
  };

  closeBtn?.addEventListener('click', dismissToast);

  container.appendChild(toast);

  // Trigger smooth slide in
  requestAnimationFrame(() => {
    toast.classList.add('toast-show');
  });

  // Auto dismiss
  setTimeout(dismissToast, duration);
}

// Global State Management
let currentMode = 'expression';
let currentUser = null;


document.addEventListener('DOMContentLoaded', () => {
  // Each step is isolated so one missing element can never stop the rest of the page
  const safe = (fn) => { try { fn(); } catch (e) { console.warn('[init]', fn.name || 'step', e.message); } };
  safe(initTheme);
  safe(initGoogleAuthSystem);
  safe(setupNavigationRouting);
  safe(setupDropdown);
  safe(setupMobileSidebar);
  safe(setupFaqAccordion);
  safe(setupContactForm);
  safe(setupTryExamples);
  safe(loadHistory);
  safe(renderPageMath);
  document.getElementById('btnClearHistory')?.addEventListener('click', clearAllHistory);
  const newQuery = (e) => {
    e.preventDefault();
    e.stopPropagation();
    closeMobileSidebar();
    if (!document.getElementById('sectionHome')) { navigateTo('/'); return; }
    if (location.pathname === '/solve') {
      try { history.replaceState(history.state, '', '/'); } catch (err) {}
      switchCalculatorMode(currentMode); // back to the home page heading
    }
    document.getElementById('resultCard')?.classList.add('hidden');
    document.getElementById('symbolsDrawer')?.classList.add('hidden');
    if (window.PhotoSolve) window.PhotoSolve.clearPhoto();
    const mfield = document.getElementById('mainExprInput');
    if (mfield) mfield.value = '';
    // go back up to the input so the user sees the fresh, empty box straight away
    const anchor = document.getElementById('solverCardAnchor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (mfield && EXPRESSION_MODES.includes(currentMode) && !window.matchMedia('(pointer: coarse)').matches) {
      setTimeout(() => { try { mfield.focus({ preventScroll: true }); } catch (err) {} }, 50);
    }
    if (anchor) anchor.classList.add('flash-new');
    setTimeout(() => anchor && anchor.classList.remove('flash-new'), 700);
  };
  document.getElementById('btnNewChat')?.addEventListener('click', newQuery);
  // the installed app has no sidebar button: New Query sits above the input instead
  document.getElementById('btnNewQueryInline')?.addEventListener('click', newQuery);

  // Everything below belongs to the calculator, which only exists on calculator pages
  if (document.getElementById('sectionHome')) safe(setupCalculatorUI);
  // app on a phone: show Recents under the input field (moves the live list, so every button keeps working)
  safe(function setupAppRecents() {
    if (!document.documentElement.classList.contains('is-app')) return;
    if (!window.matchMedia('(max-width: 768px)').matches) return;
    const anchor = document.getElementById('resultCard') || document.getElementById('solverCardAnchor');
    const history = document.querySelector('#appSidebar .history-section');
    if (!anchor || !history) return;
    const box = document.createElement('section');
    box.className = 'app-recents'; box.id = 'appRecents';
    const login = document.getElementById('sidebarLoginCard');
    if (login) box.appendChild(login);
    box.appendChild(history);
    anchor.after(box);
    document.documentElement.classList.add('app-recents-moved');
    if (typeof updateHistoryFade === 'function') updateHistoryFade();
  });
  // /solve?q=...: the server already solved it; draw the solution with KaTeX
  safe(function showServerSolution() {
    const box = document.getElementById('ssrResult');
    if (!box) return;
    const data = JSON.parse(box.textContent);
    if (data && Array.isArray(data.steps)) renderResult(data.answer || '', data.steps);
  });
  safe(applyPendingActions);
  // links from the blog header: /#login opens the login window, /#recents opens Recents
  safe(function openFromLink() {
    const h = location.hash;
    if (h !== '#login' && h !== '#recents') return;
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
    if (h === '#login' && !currentUser) openAuthModal('login');
    if (h === '#recents' && window.matchMedia('(max-width: 768px)').matches) document.getElementById('btnToggleSidebar')?.click();
  });
});

function setupCalculatorUI() {
  setupMathFieldPaste();
  setupLongPressPastePopup();
  setupMfPlaceholder();
  setupMatrixInputs();
  setupGpaInputs();
  setupDegreeInputs();
  setupWeightInputs();
  setupSteelInputs();
  setupPipeInputs();
  setupAutoLoanInputs();
  setupBacInputs();
  setupSymbols();

  // Calculate button
  const calcBtn = document.getElementById('btnCalculate');
  if (calcBtn) calcBtn.onclick = (e) => { e.preventDefault(); handleCalculate(); };

  // Enter key submits (bound ONCE; it used to be bound twice, sending each calculation twice)
  const mf = document.getElementById('mainExprInput');
  if (mf) {
    mf.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); handleCalculate(); }
    });
    mf.addEventListener('touchstart', () => { if (typeof mf.focus === 'function') mf.focus(); }, { passive: true });
    // MathLive loads on demand: its shortcuts can only be adjusted once the maths box is ready
    if (window.customElements) customElements.whenDefined('math-field').then(() => setupMathFieldTyping(mf));
  }
  ['propA', 'propB', 'propC', 'propD', 'dobInput', 'acdcVoltage', 'quadA', 'quadB', 'quadC', 'numbersInput', 'percentX', 'percentY'].forEach(id => {
    document.getElementById(id)?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); handleCalculate(); }
    });
  });

  // Enter in the GPA and matrix boxes calculates too (their rows are added on the fly)
  ['gpaInputs', 'matrixInputs', 'degreeInputs', 'weightInputs', 'steelInputs', 'pipeInputs', 'autoloanInputs', 'bacInputs'].forEach(id => document.getElementById(id)?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); handleCalculate(); }
  }));

  document.getElementById('percentMode')?.addEventListener('change', updatePercentLabels);

  document.getElementById('btnToggleFx')?.addEventListener('click', () => toggleKeyboard());
  document.getElementById('btnCloseFxDrawer')?.addEventListener('click', () => toggleKeyboard(false));
  document.getElementById('btnCopy')?.addEventListener('click', copyResult);
  document.getElementById('btnPdf')?.addEventListener('click', downloadResultPDF);
}

// After a full page load (e.g. from /about to a calculator), finish what the user clicked:
// show a history result again, or pre-fill the calculator from a saved link.
function applyPendingActions() {
  let pending = null;
  try { pending = JSON.parse(sessionStorage.getItem('allmath_pending') || 'null'); sessionStorage.removeItem('allmath_pending'); } catch (e) {}
  if (!pending || !document.getElementById('sectionHome')) return;
  if (pending.result && Array.isArray(pending.result.steps)) renderResult(pending.result.answer || '', pending.result.steps, pending.result.image ? { thumb: pending.result.image } : null);
  if (pending.prefill) {
    applyPrefill(pending.prefill.mode, pending.prefill.query);
    document.getElementById('solverCardAnchor')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}
function setPending(obj) {
  try { sessionStorage.setItem('allmath_pending', JSON.stringify(obj)); } catch (e) {}
}

/* ===================================================
   LIGHT & DARK THEME ENGINE
   =================================================== */
function initTheme() {
  const toggleBtn = document.getElementById('btnThemeToggle');
  const icon = document.getElementById('themeIcon');
  
  const savedTheme = localStorage.getItem('allmath_theme') || 'light';
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    icon.className = 'fa-solid fa-sun';
  } else {
    document.body.classList.remove('dark-theme');
    icon.className = 'fa-solid fa-moon';
  }

  toggleBtn.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark-theme');
    if (isDark) {
      localStorage.setItem('allmath_theme', 'dark');
      icon.className = 'fa-solid fa-sun';
    } else {
      localStorage.setItem('allmath_theme', 'light');
      icon.className = 'fa-solid fa-moon';
    }
  });
}

/* ===================================================
   AUTHENTICATION (verified Google sign-in + email/password)
   The server returns a signed login token; it is sent as
   "Authorization: Bearer <token>" on every API request.
   =================================================== */
let authToken = null;
let googleClientId = null;
let googleReady = false;
let googleConfigLoaded = false; // the server's answer to /api/auth/config has arrived
let userMenuListenerAdded = false;

function authHeaders(extra = {}) {
  return authToken ? { ...extra, Authorization: `Bearer ${authToken}` } : { ...extra };
}

function setSession(user, token) {
  const guestItems = readLocalRecents('allmath_recent_guest');
  currentUser = user;
  authToken = token;
  if (guestItems.length) {
    // questions solved before signing in become part of this account's recents
    const key = recentsKey();
    const merged = mergeRecents(readLocalRecents(key), guestItems);
    try { localStorage.setItem(key, JSON.stringify(merged)); } catch (e) {} // copy (not move), so they still show if the login later expires
  }
  try {
    localStorage.setItem('allmath_user', JSON.stringify(user));
    localStorage.setItem('allmath_token', token);
  } catch (e) {}
  renderAuthUI();
  closeAuthModal();
  loadHistory();
}

// keepRecents=false on a real logout removes this user's recents from the (possibly shared) browser
function clearSession(keepRecents = false) {
  if (currentUser && keepRecents) {
    // login expired (not a real logout): keep showing this user's recent questions
    const merged = mergeRecents(readLocalRecents(recentsKey()), readLocalRecents('allmath_recent_guest'));
    try { localStorage.setItem('allmath_recent_guest', JSON.stringify(merged)); } catch (e) {}
  }
  if (currentUser && !keepRecents) {
    // real logout: remove this account's questions from the browser (shared computers)
    const mine = new Set(readLocalRecents(recentsKey()).map(x => String(x.query || x.title || '').trim().toLowerCase()));
    const guestLeft = readLocalRecents('allmath_recent_guest').filter(x => !mine.has(String(x.query || x.title || '').trim().toLowerCase()));
    try { localStorage.setItem('allmath_recent_guest', JSON.stringify(guestLeft)); } catch (e) {}
    clearLocalRecents(recentsKey());
  }
  currentUser = null;
  authToken = null;
  try {
    localStorage.removeItem('allmath_user');
    localStorage.removeItem('allmath_token');
    // Old versions stored unverified "saved accounts" here
    localStorage.removeItem('allmath_saved_google_accounts');
    localStorage.removeItem('allmath_google_client_id');
  } catch (e) {}
  renderAuthUI();
}

function initGoogleAuthSystem() {
  const modal = document.getElementById('authModalBackdrop');
  const btnClose = document.getElementById('btnCloseModal');
  const googleBtn = document.getElementById('btnGooglePopupAuth');
  const googleSection = document.getElementById('googleAuthSection');
  const emailSection = document.getElementById('emailAuthSection');
  const btnShowEmail = document.getElementById('btnShowEmailAuth');
  const btnBackToGoogle = document.getElementById('btnBackToGoogleAuth');

  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');
  const groupName = document.getElementById('groupName');
  const emailForm = document.getElementById('authForm');
  const btnSubmitEmail = document.getElementById('btnAuthSubmit');
  const registerSidebarBtn = document.getElementById('btnSidebarRegister');

  let authMode = 'login';

  // 1. Restore the saved session, then confirm it with the server
  try {
    const savedUser = localStorage.getItem('allmath_user');
    const savedToken = localStorage.getItem('allmath_token');
    // Remove data saved by older, insecure versions
    localStorage.removeItem('allmath_saved_google_accounts');
    localStorage.removeItem('allmath_google_client_id');
    if (savedUser && savedToken) {
      currentUser = JSON.parse(savedUser);
      authToken = savedToken;
    } else if (savedUser) {
      localStorage.removeItem('allmath_user'); // old session without a token
    }
  } catch (e) {}
  renderAuthUI();

  if (authToken) {
    fetch('/api/auth/me', { headers: authHeaders() })
      .then(r => r.json().then(d => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (ok && d.success) {
          currentUser = d.user;
          try { localStorage.setItem('allmath_user', JSON.stringify(d.user)); } catch (e) {}
          renderAuthUI();
        } else {
          clearSession(true);
          loadHistory();
        }
      })
      .catch(() => {});
  }

  // 2. Google sign-in: the Client ID comes from the server (GOOGLE_CLIENT_ID)
  fetch('/api/auth/config')
    .then(r => r.json())
    .then(cfg => {
      googleClientId = cfg.googleClientId || null;
      googleConfigLoaded = true;
      // the login window is already open: get the Google button ready now
      if (googleClientId && !document.getElementById('authModalBackdrop')?.classList.contains('hidden')) loadGoogleSdk();
      // the Google script (~100 KB) is loaded only when it can be needed: when someone reaches for
      // Login (see below) or the login window opens. A quick tap waits for it (googleBtn handler).
      if (!googleClientId && googleBtn) googleBtn.title = 'Google sign-in is not configured on this server yet';
    })
    .catch(() => { googleConfigLoaded = true; });

  // start loading the Google script as soon as someone reaches for the Login button
  ['pointerdown', 'mouseenter', 'focus'].forEach(ev => document.querySelectorAll('#btnOpenLogin, #btnGoogleLogin, .open-login, [data-open-login]').forEach(b => b.addEventListener(ev, loadGoogleSdk, { once: true, passive: true })));

  // Modal open & close
  document.getElementById('btnOpenLogin')?.addEventListener('click', () => openAuthModal('login'));
  registerSidebarBtn?.addEventListener('click', () => openAuthModal('register'));
  document.getElementById('btnSidebarLogin')?.addEventListener('click', () => { closeMobileSidebar(); openAuthModal('login'); });

  btnClose?.addEventListener('click', closeAuthModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeAuthModal();
  });

  btnShowEmail?.addEventListener('click', () => {
    googleSection.classList.add('hidden');
    emailSection.classList.remove('hidden');
  });

  btnBackToGoogle?.addEventListener('click', () => {
    emailSection.classList.add('hidden');
    googleSection.classList.remove('hidden');
  });

  const setMode = (mode) => {
    authMode = mode;
    tabLogin?.classList.toggle('active', mode === 'login');
    tabRegister?.classList.toggle('active', mode === 'register');
    if (groupName) groupName.style.display = mode === 'register' ? 'block' : 'none';
    if (btnSubmitEmail) btnSubmitEmail.textContent = mode === 'register' ? 'Create Account' : 'Sign In';
    const pw = document.getElementById('authInputPassword');
    if (pw) {
      pw.setAttribute('autocomplete', mode === 'register' ? 'new-password' : 'current-password');
      pw.setAttribute('minlength', mode === 'register' ? '8' : '1');
      pw.placeholder = mode === 'register' ? 'At least 8 characters' : '••••••••';
    }
  };
  tabLogin?.addEventListener('click', () => setMode('login'));
  tabRegister?.addEventListener('click', () => setMode('register'));
  window.__setAuthMode = setMode;

  // "Continue with Google" button
  const useEmailInstead = (title, message) => {
    showToast(title, message, 'info');
    googleSection?.classList.add('hidden');
    emailSection?.classList.remove('hidden');
  };
  googleBtn?.addEventListener('click', () => {
    if (googleReady && window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
      return;
    }
    // Google is set up but its script is still loading (a quick first tap): wait for it instead of
    // sending the user to the email form. The official Google button then takes this one's place.
    if (googleClientId || !googleConfigLoaded) {
      if (googleBtn.dataset.waiting) return;
      googleBtn.dataset.waiting = '1';
      const label = googleBtn.innerHTML;
      googleBtn.disabled = true;
      googleBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> <span>Loading Google sign-in…</span>';
      const restore = () => { googleBtn.disabled = false; googleBtn.innerHTML = label; delete googleBtn.dataset.waiting; };
      const started = Date.now();
      const tick = () => {
        if (googleClientId) loadGoogleSdk();
        if (googleReady && window.google?.accounts?.id) {
          restore();
          window.google.accounts.id.prompt();
          return;
        }
        if (googleConfigLoaded && !googleClientId) {
          restore();
          useEmailInstead('Google Sign-In Unavailable', 'Google sign-in is not set up on this site yet. Please use email and password.');
          return;
        }
        if (Date.now() - started > 12000) {
          restore();
          useEmailInstead('Google Sign-In Not Loading', 'Google sign-in could not load (check your connection). You can sign in with email and password instead.');
          return;
        }
        setTimeout(tick, 150);
      };
      tick();
      return;
    }
    useEmailInstead('Google Sign-In Unavailable', 'Google sign-in is not set up on this site yet. Please use email and password.');
  });

  // Email / password form
  emailForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('authInputEmail').value.trim();
    const password = document.getElementById('authInputPassword').value;
    const name = document.getElementById('authInputName')?.value.trim() || '';

    if (authMode === 'register' && password.length < 8) {
      showToast('Password Too Short', 'Please use at least 8 characters.', 'warning');
      return;
    }

    btnSubmitEmail.disabled = true;
    try {
      const res = await fetch(authMode === 'register' ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });
      const data = await res.json();
      if (data.success) {
        document.getElementById('authInputPassword').value = '';
        setSession(data.user, data.token);
        showToast(authMode === 'register' ? 'Account Created' : 'Welcome Back!', `Signed in as ${data.user.name}.`, 'success');
      } else {
        showToast('Sign-in Failed', data.error || 'Please check your details and try again.', 'error');
      }
    } catch (err) {
      showToast('Authentication Error', 'Could not connect to server. Please try again.', 'error');
    } finally {
      btnSubmitEmail.disabled = false;
    }
  });
}

let googleSdkRequested = false;
function loadGoogleSdk() {
  if (!googleClientId) return;
  if (!googleSdkRequested) {
    googleSdkRequested = true;
    if (!window.google?.accounts?.id) {
      const sc = document.createElement('script');
      sc.src = 'https://accounts.google.com/gsi/client';
      sc.async = true;
      document.head.appendChild(sc);
    }
    waitForGoogleSdk(0);
  }
}

// The Google script loads asynchronously; wait for it (up to ~10 seconds)
function waitForGoogleSdk(attempt) {
  if (window.google?.accounts?.id) {
    setupOfficialGoogleButton(googleClientId);
  } else if (attempt < 50) {
    setTimeout(() => waitForGoogleSdk(attempt + 1), 200);
  }
}

function setupOfficialGoogleButton(clientId) {
  try {
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: handleOfficialGoogleCredential
    });
    googleReady = true;
    // The official Google button replaces the placeholder button
    document.querySelector('.google-one-click-box')?.classList.add('hidden');
    const btnWrapper = document.getElementById('googleOfficialBtn');
    if (btnWrapper) {
      btnWrapper.innerHTML = '';
      window.google.accounts.id.renderButton(btnWrapper, {
        theme: 'outline',
        size: 'large',
        width: 340,
        text: 'continue_with'
      });
    }
  } catch (err) {
    console.warn('Google sign-in could not be initialised', err);
  }
}

async function handleOfficialGoogleCredential(response) {
  try {
    const res = await fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: response.credential })
    });
    const data = await res.json();
    if (data.success) {
      setSession(data.user, data.token);
      showToast('Google Sign-In', `Welcome, ${data.user.name}!`, 'success');
    } else {
      showToast('Sign-in Failed', data.error || 'Google sign-in could not be verified.', 'error');
    }
  } catch (err) {
    showToast('Connection Error', 'Unable to connect to server. Please try again.', 'error');
  }
}
window.handleOfficialGoogleCredential = handleOfficialGoogleCredential;

function openAuthModal(mode = 'login', customMessage = null) {
  loadGoogleSdk();
  const modal = document.getElementById('authModalBackdrop');
  const notice = document.getElementById('authModalNotice');
  if (customMessage) {
    notice.innerHTML = `<span style="color: #ef4444; font-weight: 600;"><i class="fa-solid fa-lock"></i> ${escapeHtml(customMessage)}</span>`;
  } else {
    notice.textContent = 'Sign in to save your calculations and see your history on any device.';
  }

  const googleSection = document.getElementById('googleAuthSection');
  const emailSection = document.getElementById('emailAuthSection');
  if (mode === 'register') {
    googleSection?.classList.add('hidden');
    emailSection?.classList.remove('hidden');
  } else {
    googleSection?.classList.remove('hidden');
    emailSection?.classList.add('hidden');
  }
  if (window.__setAuthMode) window.__setAuthMode(mode === 'register' ? 'register' : 'login');
  modal?.classList.remove('hidden');
}

function closeAuthModal() {
  document.getElementById('authModalBackdrop')?.classList.add('hidden');
}

function renderAuthUI() {
  renderMobileDrawerAuth();
  document.getElementById('sidebarLoginCard')?.classList.toggle('hidden', !!currentUser);
  const container = document.getElementById('authContainer');
  if (!container) return;

  if (currentUser) {
    const name = escapeHtml(currentUser.name || currentUser.email || 'User');
    const email = escapeHtml(currentUser.email || '');
    const initial = escapeHtml((currentUser.name || currentUser.email || 'U').charAt(0).toUpperCase());
    const safePicture = /^https:\/\//.test(currentUser.picture || '') ? escapeHtml(currentUser.picture) : '';
    const avatar = safePicture
      ? `<img src="${safePicture}" class="user-avatar-img" alt="avatar" referrerpolicy="no-referrer">`
      : initial;

    container.innerHTML = `
      <div class="user-menu-wrapper" id="userMenuWrapper">
        <button type="button" class="user-profile-btn" id="btnUserDropdown" title="User Menu">
          <div class="user-avatar-circle">${avatar}</div>
          <span class="user-name-text">${name}</span>
          <i class="fa-solid fa-chevron-down user-dropdown-arrow" id="userDropdownArrow"></i>
        </button>
        <div class="user-dropdown-card hidden" id="userDropdownCard">
          <div class="user-dropdown-header">
            <div class="dropdown-avatar-lg">${avatar}</div>
            <div class="dropdown-user-info">
              <span class="dropdown-user-name">${name}</span>
              <span class="dropdown-user-email">${email}</span>
            </div>
          </div>
          <div class="dropdown-divider"></div>
          <button type="button" class="dropdown-logout-btn" id="btnLogoutAction">
            <i class="fa-solid fa-arrow-right-from-bracket logout-icon"></i>
            <span>Logout</span>
          </button>
        </div>
      </div>
    `;

    const dropdownBtn = document.getElementById('btnUserDropdown');
    const dropdownCard = document.getElementById('userDropdownCard');
    const dropdownArrow = document.getElementById('userDropdownArrow');
    const logoutBtn = document.getElementById('btnLogoutAction');

    dropdownBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const isClosed = dropdownCard.classList.contains('hidden');
      dropdownCard.classList.toggle('hidden');
      dropdownArrow?.classList.toggle('open', isClosed);
    });

    logoutBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect();
      clearSession();
      loadHistory();
      showToast("Signed Out", "You have been logged out safely.", "logout");
    });

    // Close the menu when clicking elsewhere (listener added only once)
    if (!userMenuListenerAdded) {
      userMenuListenerAdded = true;
      document.addEventListener('click', (e) => {
        const menuWrapper = document.getElementById('userMenuWrapper');
        if (menuWrapper && !menuWrapper.contains(e.target)) {
          document.getElementById('userDropdownCard')?.classList.add('hidden');
          document.getElementById('userDropdownArrow')?.classList.remove('open');
        }
      });
    }

  } else {
    container.innerHTML = `
      <button class="btn-login" id="btnOpenLogin">
        <i class="fa-regular fa-user"></i> <span>Login</span>
      </button>
    `;
    document.getElementById('btnOpenLogin')?.addEventListener('click', () => openAuthModal('login'));
  }
}

/* ===================================================
   NAVIGATION: real URLs (/about, /age-calculator, ...). The blog (/blog) is a separate WordPress site.
   Pages switch without reloading, the address bar shows the real URL,
   Back/Forward work, and old #hash links are forwarded.
   =================================================== */
function routesApi() {
  return window.SITE_ROUTES || { findRoute: () => null, LEGACY: {}, CALC_PATHS: {} };
}

function setMeta(selector, attr, value) {
  let el = document.head.querySelector(selector);
  if (!el) return;
  el.setAttribute(attr, value);
}

function applyRoute(path, opts = {}) {
  const route = routesApi().findRoute(path);
  if (!route) return false;
  closeDropdown();
  closeMobileSidebar();
  showSection(route.section);
  // another calculator in the same page: the last solution and question belong to the old one
  if (route.calc && route.calc !== currentMode) {
    document.getElementById('resultCard')?.classList.add('hidden');
    const mf = document.getElementById('mainExprInput');
    if (mf && mf.value) { mf.value = ''; syncMfPlaceholder(); }
  }
  if (route.calc) switchCalculatorMode(route.calc);

  document.title = route.title;
  setMeta('meta[name="description"]', 'content', route.description);
  setMeta('meta[property="og:title"]', 'content', route.title);
  setMeta('meta[property="og:description"]', 'content', route.description);
  const abs = location.origin + (route.path === '/' ? '/' : route.path);
  setMeta('link[rel="canonical"]', 'href', abs);
  setMeta('meta[property="og:url"]', 'content', abs);

  if (opts.scrollTo === 'solver' || (opts.scroll !== false && route.calc && route.path !== '/')) {
    document.getElementById('solverCardAnchor')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } else if (opts.scroll !== false) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  return true;
}

const SECTION_IDS = { home: 'sectionHome', about: 'sectionAbout', contact: 'sectionContact', privacy: 'sectionPrivacy', terms: 'sectionTerms', disclaimer: 'sectionDisclaimer', cookies: 'sectionCookies', sitemap: 'sectionSitemap' };
const pageHtmlCache = new Map();

async function fetchPageDoc(path) {
  if (!pageHtmlCache.has(path)) {
    const res = await fetch(path, { headers: { Accept: 'text/html' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    pageHtmlCache.set(path, await res.text());
  }
  return new DOMParser().parseFromString(pageHtmlCache.get(path), 'text/html');
}

// Each URL's HTML only contains that page's content, so other pages' content is fetched on demand.
// Returns false when a normal page load is needed instead.
async function ensurePageContent(route) {
  const main = document.querySelector('main.main-content');
  if (route.calc) {
    if (!document.getElementById('sectionHome')) return false; // calculator not on this page
    // each page holds only its own calculator's form: another calculator opens as a full page
    const panel = CALC_MODES[route.calc] && CALC_MODES[route.calc].panel;
    if (panel && !document.getElementById(panel)) return false;
    const doc = await fetchPageDoc(route.path);
    const fresh = doc.getElementById('calcDescriptions'), cur = document.getElementById('calcDescriptions');
    if (fresh && cur && cur.dataset.route !== route.path) {
      cur.innerHTML = fresh.innerHTML;
      cur.dataset.route = route.path;
      renderPageMath();
    }
    return true;
  }
  const id = SECTION_IDS[route.section];
  const existing = document.getElementById(id);
  const needsFresh = !existing;
  if (!needsFresh) return true;
  const doc = await fetchPageDoc(route.path);
  const fresh = doc.getElementById(id);
  if (!fresh || !main) return false;
  fresh.dataset.route = route.path;
  if (existing) existing.replaceWith(fresh);
  else main.insertBefore(fresh, main.querySelector('footer') || null);
  renderPageMath();
  return true;
}

async function navigateTo(path, opts = {}) {
  const route = routesApi().findRoute(path);
  if (!route) { window.location.href = path; return; }
  let ok = false;
  try { ok = await ensurePageContent(route); } catch (e) { ok = false; }
  if (!ok) { window.location.href = path; return; } // fall back to a normal page load
  if (location.pathname !== path) history.pushState({ path }, '', path);
  applyRoute(path, opts);
}
window.navigateTo = navigateTo;

// Contact form: saves the message on our server (never lost), then, if the site owner set up
// Web3Forms, the browser also forwards it so it arrives by e-mail.
// Uses delegation because the contact section is loaded on demand when navigating.
function setupContactForm() {
  let web3Key; // undefined = not asked yet
  const getKey = () => web3Key !== undefined ? Promise.resolve(web3Key)
    : fetch('/api/contact/config').then(r => r.json()).then(d => (web3Key = d.web3formsKey || null)).catch(() => (web3Key = null));

  const status = (form, kind, html) => {
    const box = form.querySelector('#contactStatus');
    if (!box) return;
    box.className = 'form-status ' + kind;
    box.innerHTML = html;
  };

  document.addEventListener('input', (e) => {
    if (e.target.id === 'contactMessage') {
      const c = document.getElementById('contactCount');
      if (c) c.textContent = `${e.target.value.length} / 3000`;
    }
    if (e.target.closest && e.target.closest('#contactForm')) e.target.classList.remove('field-error');
  });

  document.addEventListener('submit', async (e) => {
    const form = e.target;
    if (!form || form.id !== 'contactForm') return;
    e.preventDefault();
    const btn = form.querySelector('#contactSubmit');
    if (btn && btn.disabled) return;
    const data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      subject: form.subject.value,
      message: form.message.value.trim(),
      website: form.website.value,
      page: location.pathname
    };
    form.querySelectorAll('.field-error').forEach(el => el.classList.remove('field-error'));
    const fail = (field, msg) => {
      if (field && form[field]) { form[field].classList.add('field-error'); form[field].focus(); }
      status(form, 'error', `<i class="fa-solid fa-circle-exclamation"></i><span>${escapeHtml(msg)}</span>`);
    };
    if (!data.name) return fail('name', 'Please enter your name.');
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(data.email)) return fail('email', 'Please enter a valid email address so we can reply.');
    if (data.message.length < 10) return fail('message', 'Please write a little more (at least 10 characters).');

    const label = btn ? btn.querySelector('span') : null;
    if (btn) { btn.disabled = true; if (label) label.textContent = 'Sending…'; }
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.success) return fail(out.field, out.error || 'Sorry, your message could not be sent. Please try again.');

      // optional e-mail copy through Web3Forms (browser-side, as their free plan requires)
      const key = await getKey();
      if (key && !data.website) {
        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: key, from_name: 'All Math Solver contact form', subject: `[All Math Solver] ${data.subject}`, name: data.name, email: data.email, replyto: data.email, message: data.message, page: location.origin + data.page })
        }).catch(() => { /* the message is already saved on our server */ });
      }
      form.reset();
      const c = document.getElementById('contactCount'); if (c) c.textContent = '0 / 3000';
      status(form, 'success', `<i class="fa-solid fa-circle-check"></i><span><strong>Thank you, ${escapeHtml(data.name)}!</strong> Your message has been sent. We'll reply to ${escapeHtml(data.email)} as soon as we can.</span>`);
    } catch (err) {
      fail(null, 'Could not reach the server. Please check your internet connection and try again.');
    } finally {
      if (btn) { btn.disabled = false; if (label) label.textContent = 'Send Message'; }
    }
  });
}

// FAQ accordion: only one answer open at a time, opening/closing slides smoothly.
// Uses delegation because the FAQ block is replaced when the visitor switches calculator.
function setupFaqAccordion() {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DURATION = 320;

  function animateHeight(item, open) {
    const answer = item.querySelector('.faq-answer');
    if (item._faqAnim) { item._faqAnim.cancel(); item._faqAnim = null; }
    if (!answer || reduce || !answer.animate) {
      item.open = open;
      item.classList.remove('is-closing');
      return;
    }
    if (open) {
      item.classList.remove('is-closing');
      item.open = true;
      const h = answer.scrollHeight;
      item._faqAnim = answer.animate([{ height: '0px' }, { height: h + 'px' }], { duration: DURATION, easing: 'cubic-bezier(.2,.7,.3,1)' });
    } else {
      const h = answer.offsetHeight;
      item.classList.add('is-closing');
      item._faqAnim = answer.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: DURATION * 0.8, easing: 'ease-in' });
    }
    item._faqAnim.onfinish = () => {
      item._faqAnim = null;
      if (!open) { item.open = false; item.classList.remove('is-closing'); }
    };
  }

  document.addEventListener('click', (e) => {
    const summary = e.target.closest('.faq-item > summary');
    if (!summary) return;
    e.preventDefault();
    const item = summary.parentElement;
    const willOpen = !item.open || item.classList.contains('is-closing');
    if (willOpen) {
      const list = item.closest('.faq-list') || item.parentElement;
      list.querySelectorAll('.faq-item[open]').forEach(other => { if (other !== item) animateHeight(other, false); });
    }
    animateHeight(item, willOpen);
  });
}

function setupNavigationRouting() {
  // Internal links: switch page without a full reload
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('/') || href.startsWith('//') || href.startsWith('/api/')) return;
    const path = href.split('#')[0].split('?')[0];
    if (!routesApi().findRoute(path)) return; // let the browser load it normally
    e.preventDefault();
    navigateTo(path, { scrollTo: a.dataset.calc && a.dataset.calc !== 'expression' ? 'solver' : undefined });
  });

  // Back / Forward buttons
  window.addEventListener('popstate', async () => {
    const route = routesApi().findRoute(location.pathname);
    if (!route) { location.reload(); return; }
    let ok = false;
    try { ok = await ensurePageContent(route); } catch (e) { ok = false; }
    if (!ok) { location.reload(); return; }
    applyRoute(location.pathname, { scroll: false });
  });
  // remember which page the server rendered
  const firstSection = document.getElementById(SECTION_IDS[(routesApi().findRoute(location.pathname) || {}).section] || '');
  if (firstSection) firstSection.dataset.route = location.pathname;
  const desc = document.getElementById('calcDescriptions');
  if (desc) desc.dataset.route = location.pathname;

  // Old links like allmathsolver.com/#about -> /about
  const legacy = routesApi().LEGACY[location.hash];
  if (legacy) {
    if (legacy === location.pathname) { history.replaceState({ path: legacy }, '', legacy); }
    else { location.replace(legacy); return; } // old #links: load the real page
  }
  // First load: the server already rendered this page; sync the script's state with it
  if (!document.body.dataset.notFound) applyRoute(location.pathname, { scroll: false });
}

function showSection(target) {
  Object.values(SECTION_IDS).forEach(id => document.getElementById(id)?.classList.add('hidden'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

  const key = SECTION_IDS[target] ? target : 'home';
  if (['home', 'about'].includes(key)) document.querySelector(`.nav-link[data-target="${key}"]`)?.classList.add('active');
  document.getElementById(SECTION_IDS[key])?.classList.remove('hidden');
}

// Heading, sub-heading, pill and input panel of every calculator page
const CALC_MODES = {
  expression: { panel: 'expressionInputs', h1: 'Free Step-by-Step Math Solver', sub: 'Solve maths problems instantly with a clear step-by-step breakdown.', pill: '<i class="fa-solid fa-calculator"></i> Math Solver' },
  induction: { panel: 'expressionInputs', h1: 'Mathematical Induction Solver', sub: 'Prove sum formulas and divisibility statements by induction: base case, hypothesis and inductive step.', pill: '<i class="fa-solid fa-stairs"></i> Induction Solver', placeholder: 'e.g. 1+3+5+...+(2n-1)=n^2 or 4^n-1 is divisible by 3' },
  quadratic: { panel: 'quadraticInputs', h1: 'Quadratic Equation Calculator', sub: 'Solve ax² + bx + c = 0 with the quadratic formula, discriminant, factorising and the vertex.', pill: '<i class="fa-solid fa-superscript"></i> Quadratic Calculator' },
  lcm: { panel: 'numbersInputs', h1: 'LCM Calculator', sub: 'Find the least common multiple of two or more numbers using prime factorisation, step by step.', pill: '<i class="fa-solid fa-layer-group"></i> LCM Calculator' },
  gcf: { panel: 'numbersInputs', h1: 'GCF Calculator (HCF / GCD)', sub: 'Find the greatest common factor of two or more numbers with prime factors and Euclid\'s algorithm.', pill: '<i class="fa-solid fa-object-group"></i> GCF / HCF Calculator' },
  percentage: { panel: 'percentInputs', h1: 'Percentage Calculator', sub: 'Work out X% of Y, what percent one number is of another, and percentage increase or decrease.', pill: '<i class="fa-solid fa-percent"></i> Percentage Calculator' },
  proportion: { panel: 'proportionInputs', h1: 'Proportion Calculator & Solver', sub: 'Proportion solver: find the unknown in A/B = C/D using cross multiplication, step by step.', pill: '<i class="fa-solid fa-divide"></i> Proportion Calculator' },
  age: { panel: 'ageInputs', h1: 'Age Calculator', sub: 'Calculate exact age, months, days, total hours and leap year milestones.', pill: '<i class="fa-solid fa-calendar-days"></i> Age Calculator' },
  matrix: { panel: 'matrixInputs', h1: 'Matrix Calculator', sub: 'Determinant, inverse, transpose, rank, RREF, eigenvalues and matrix arithmetic, with every step and exact fractions.', pill: '<i class="fa-solid fa-table-cells"></i> Matrix Calculator' },
  gpa: { panel: 'gpaInputs', h1: 'GPA Calculator', sub: 'Work out your semester GPA and cumulative CGPA from credit hours and grades, step by step.', pill: '<i class="fa-solid fa-graduation-cap"></i> GPA Calculator' },
  degree: { panel: 'degreeInputs', h1: 'UK Degree Classification Calculator', sub: 'Work out your weighted average from your module marks and credits, and whether it is a First, 2:1, 2:2 or Third.', pill: '<i class="fa-solid fa-award"></i> Degree Calculator (UK)' },
  weight: { panel: 'weightInputs', h1: 'Kg to Lbs Converter (and Lbs to Kg)', sub: 'Convert kilograms to pounds, pounds and ounces or stones, and pounds back to kilograms, with the working shown.', pill: '<i class="fa-solid fa-weight-scale"></i> Kg ⇄ Lbs Converter' },
  steel: { panel: 'steelInputs', h1: 'Steel Weight Calculator', sub: 'Find the weight of steel bars, pipes, tubes, plates, angles, channels and beams in kg and lb, from any units.', pill: '<i class="fa-solid fa-ruler-combined"></i> Steel Weight Calculator' },
  pipe: { panel: 'pipeInputs', h1: 'Pipe Weight Calculator', sub: 'Weight of steel and metal pipe in kg and lb, per metre and per foot, from OD and wall thickness or NPS and schedule.', pill: '<i class="fa-solid fa-ring"></i> Pipe Weight Calculator' },
  autoloan: { panel: 'autoloanInputs', h1: 'Auto Loan Calculator', sub: 'Estimate your monthly car payment, total interest and total cost, or the car price you can afford, with tax, fees and trade-in.', pill: '<i class="fa-solid fa-car"></i> Auto Loan Calculator' },
  bac: { panel: 'bacInputs', h1: 'BAC Calculator (Blood Alcohol)', sub: 'Estimate blood alcohol concentration from your drinks, body weight and time, and how long until it is back to zero.', pill: '<i class="fa-solid fa-wine-glass"></i> BAC Calculator' },
  acdc: { panel: 'acdcInputs', h1: 'AC to DC Voltage Calculator', sub: 'Calculate rectified DC output voltage from AC peak or RMS waveforms with diode formulas.', pill: '<i class="fa-solid fa-bolt"></i> AC to DC Calculator' }
};
const INPUT_PANELS = ['expressionInputs', 'quadraticInputs', 'numbersInputs', 'percentInputs', 'proportionInputs', 'ageInputs', 'acdcInputs', 'matrixInputs', 'gpaInputs', 'degreeInputs', 'weightInputs', 'steelInputs', 'pipeInputs', 'autoloanInputs', 'bacInputs'];
const EXPRESSION_MODES = ['expression', 'induction'];
// topic calculators (derivative, integral, ...): the maths box with the topic's heading and examples
Object.entries(routesApi().TOPICS || {}).forEach(([k, t]) => {
  CALC_MODES[k] = { panel: 'expressionInputs', h1: t.h1, sub: t.sub, pill: `<i class="fa-solid ${t.icon}"></i> ${t.name}`, placeholder: t.placeholder };
  EXPRESSION_MODES.push(k);
});

function switchCalculatorMode(mode) {
  if (!CALC_MODES[mode]) mode = 'expression';
  currentMode = mode;
  const cfg = CALC_MODES[mode];
  INPUT_PANELS.forEach(id => document.getElementById(id)?.classList.toggle('hidden', id !== cfg.panel));

  const heading = document.getElementById('dynamicCalcHeading');
  const subheading = document.getElementById('dynamicCalcSubheading');
  const pill = document.getElementById('currentModeLabel');
  if (heading) heading.textContent = cfg.h1;
  if (subheading) subheading.textContent = cfg.sub;
  if (pill) pill.innerHTML = cfg.pill;

  const ph = document.getElementById('mfPlaceholder');
  if (ph) {
    if (!ph.dataset.defaultText) ph.dataset.defaultText = ph.textContent;
    ph.textContent = cfg.placeholder || ph.dataset.defaultText;
  }
  syncMfPlaceholder();
  // every calculator has its own keyboard (keys for that calculator only)
  const kbOpen = !document.getElementById('symbolsDrawer')?.classList.contains('hidden');
  renderKeyboard(mode);
  if (kbOpen) toggleKeyboard(true);
  // the photo tool reads a question into the math box, so it only shows where that box is
  const photoBtn = document.getElementById('btnPhotoSolve');
  if (photoBtn) photoBtn.classList.toggle('hidden', !EXPRESSION_MODES.includes(mode));
  if (!EXPRESSION_MODES.includes(mode)) document.getElementById('photoPreview')?.classList.add('hidden');
  else if (window.PhotoSolve && window.PhotoSolve.current()) document.getElementById('photoPreview')?.classList.remove('hidden');
  const numLabel = document.getElementById('numbersLabelText');
  if (numLabel) numLabel.textContent = mode === 'gcf' ? 'Numbers to find the GCF (HCF) of:' : 'Numbers to find the LCM of:';
  updatePercentLabels();
}

// Labels of the two percentage boxes depend on the chosen question
function updatePercentLabels() {
  const sel = document.getElementById('percentMode');
  if (!sel) return;
  const L = {
    of: ['Percentage (%)', 'Of the number'],
    whatpercent: ['The part', 'The whole'],
    change: ['Original value', 'New value'],
    increase: ['Increase by (%)', 'The number'],
    decrease: ['Decrease by (%)', 'The number']
  }[sel.value] || ['X', 'Y'];
  const a = document.getElementById('percentXLabel'), b = document.getElementById('percentYLabel');
  if (a) a.textContent = L[0];
  if (b) b.textContent = L[1];
}

// Fill a calculator's inputs (from a saved link)
function applyPrefill(mode, query) {
  if (query == null) return;
  if (EXPRESSION_MODES.includes(mode)) { const mf = document.getElementById('mainExprInput'); if (mf) mf.value = query; }
  else if (mode === 'acdc') {
    const [v, conv, rect] = String(query).split('|');
    [['acdcVoltage', v], ['acdcConversion', conv], ['acdcRectifier', rect]].forEach(([id, val]) => { const el = document.getElementById(id); if (el && val !== undefined) el.value = val; });
  } else if (mode === 'percentage') {
    const [m, x, y] = String(query).split('|');
    [['percentMode', m], ['percentX', x], ['percentY', y]].forEach(([id, val]) => { const el = document.getElementById(id); if (el && val !== undefined) el.value = val; });
    updatePercentLabels();
  } else if (mode === 'proportion') {
    String(query).split('|').forEach((val, i) => { const el = document.getElementById(['propA', 'propB', 'propC', 'propD'][i]); if (el) el.value = val; });
  } else if (mode === 'age') { const el = document.getElementById('dobInput'); if (el) el.value = query; }
  else if (mode === 'matrix') {
    const [op, a, b] = String(query).split('|');
    const sel = document.getElementById('matrixOp');
    if (!sel) return;
    const rows = (t) => t.split(';').map(r => r.split(','));
    sel.value = op;
    mxUpdateOp(false);
    [['a', a], ['b', b]].forEach(([which, t]) => { if (t) { const m = rows(t); mxBuild(which, m.length, m[0].length, m); } });
  }
  else if (mode === 'quadratic') {
    const [a, b, c] = String(query).split(',');
    [['quadA', a], ['quadB', b], ['quadC', c]].forEach(([id, v]) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v.trim(); });
  } else if (mode === 'lcm' || mode === 'gcf') { const el = document.getElementById('numbersInput'); if (el) el.value = query; }
}

// "Try this example" under a worked example: fill the calculator with it and solve it
function setupTryExamples() {
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest && e.target.closest('.try-example');
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    try {
      if (EXPRESSION_MODES.includes(currentMode) && window.customElements && !customElements.get('math-field')) {
        // the maths box loads on demand: wait for it, so the example shows as maths
        if (window.loadMathLive) window.loadMathLive();
        await Promise.race([customElements.whenDefined('math-field'), new Promise(r => setTimeout(r, 8000))]);
      }
      applyPrefill(currentMode, btn.dataset.try);
      if (EXPRESSION_MODES.includes(currentMode)) syncMfPlaceholder();
      document.getElementById('solverCardAnchor')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      await handleCalculate();
    } finally { btn.disabled = false; }
  });
}

// Dropdown Logic
function setupDropdown() {
  const trigger = document.getElementById('dropdownTrigger');
  const menu = document.getElementById('dropdownMenu');

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    // the wide (3-column) menu is fixed under the header: start it just below the button
    menu.style.setProperty('--dd-top', Math.round(trigger.getBoundingClientRect().bottom + 8) + 'px');
    trigger.classList.toggle('open');
    menu.classList.toggle('show');
  });

  document.addEventListener('click', (e) => {
    if (!trigger.contains(e.target) && !menu.contains(e.target)) {
      closeDropdown();
    }
  });
}

function closeDropdown() {
  const trigger = document.getElementById('dropdownTrigger');
  const menu = document.getElementById('dropdownMenu');
  if (trigger) trigger.classList.remove('open');
  if (menu) menu.classList.remove('show');
}


// --- Mobile Scroll Lock & Enhanced Sidebar / Drawer Handling ---
function lockBodyScroll() {
  document.body.style.overflow = 'hidden';
  document.body.style.touchAction = 'none';
}

function unlockBodyScroll() {
  document.body.style.overflow = '';
  document.body.style.touchAction = '';
}

// Updated Mobile Sidebar & Navigation Drawer

// --- Robust Mobile Sidebar & Navigation Drawer Toggle & Outside Click ---
function setupMobileSidebar() {
  const btnToggle = document.getElementById('btnToggleSidebar');
  const btnClose = document.getElementById('btnCloseSidebar');
  const sidebar = document.getElementById('appSidebar');

  const btnNavToggle = document.getElementById('btnToggleNavDrawer');
  const btnNavClose = document.getElementById('btnCloseNavDrawer');
  const navDrawer = document.getElementById('mobileNavDrawer');

  const backdrop = document.getElementById('sidebarBackdrop');

  // Prevent scroll propagation when touching the backdrop
  backdrop?.addEventListener('touchmove', (e) => {
    e.preventDefault();
  }, { passive: false });

  // 1. Recents History Sidebar Toggle (Open / Close on button click)
  btnToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (navDrawer) navDrawer.classList.remove('mobile-open');
    if (sidebar?.classList.contains('mobile-open')) {
      closeMobileSidebar();
    } else {
      sidebar?.classList.add('mobile-open');
      backdrop?.classList.add('active');
      lockBodyScroll();
    }
  });

  // 2. Navigation Pages Menu Toggle (Open / Close on button click)
  btnNavToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (sidebar) sidebar.classList.remove('mobile-open');
    if (navDrawer?.classList.contains('mobile-open')) {
      closeMobileSidebar();
    } else {
      navDrawer?.classList.add('mobile-open');
      backdrop?.classList.add('active');
      lockBodyScroll();
    }
  });

  btnClose?.addEventListener('click', closeMobileSidebar);
  btnNavClose?.addEventListener('click', closeMobileSidebar);
  
  // Backdrop click & touch to close
  backdrop?.addEventListener('click', (e) => {
    e.preventDefault();
    closeMobileSidebar();
  });
  backdrop?.addEventListener('touchend', (e) => {
    e.preventDefault();
    closeMobileSidebar();
  }, { passive: false });

  // Global document click/tap outside sidebar or nav drawer to close
  document.addEventListener('click', (e) => {
    const isSidebarOpen = sidebar?.classList.contains('mobile-open');
    const isNavOpen = navDrawer?.classList.contains('mobile-open');

    if (isSidebarOpen || isNavOpen) {
      const clickedInsideSidebar = sidebar?.contains(e.target);
      const clickedInsideNav = navDrawer?.contains(e.target);
      const clickedToggle = btnToggle?.contains(e.target) || btnNavToggle?.contains(e.target);

      if (!clickedInsideSidebar && !clickedInsideNav && !clickedToggle) {
        closeMobileSidebar();
      }
    }
  });

  document.addEventListener('touchend', (e) => {
    const isSidebarOpen = sidebar?.classList.contains('mobile-open');
    const isNavOpen = navDrawer?.classList.contains('mobile-open');

    if (isSidebarOpen || isNavOpen) {
      const clickedInsideSidebar = sidebar?.contains(e.target);
      const clickedInsideNav = navDrawer?.contains(e.target);
      const clickedToggle = btnToggle?.contains(e.target) || btnNavToggle?.contains(e.target);

      if (!clickedInsideSidebar && !clickedInsideNav && !clickedToggle) {
        closeMobileSidebar();
      }
    }
  }, { passive: true });

  // Mobile Drawer login / account area (rendered by renderMobileDrawerAuth)
  renderMobileDrawerAuth();

  // Real visible screen height for the mobile menu (100vh includes the browser toolbar on phones)
  const setAppHeight = () => document.documentElement.style.setProperty('--app-height', `${window.innerHeight}px`);
  // read in the next frame, not in the middle of start-up (that forced an extra layout of the whole page)
  requestAnimationFrame(() => setTimeout(setAppHeight, 0));
  window.addEventListener('resize', setAppHeight);
  window.addEventListener('orientationchange', () => setTimeout(setAppHeight, 200));
}

// Bottom of the mobile menu: "Login" when signed out, name + Logout when signed in
function renderMobileDrawerAuth() {
  const box = document.getElementById('mobileDrawerAuth');
  if (!box) return;
  if (currentUser) {
    const name = escapeHtml(currentUser.name || currentUser.email || 'User');
    const email = escapeHtml(currentUser.email || '');
    const safePicture = /^https:\/\//.test(currentUser.picture || '') ? escapeHtml(currentUser.picture) : '';
    const initial = escapeHtml((currentUser.name || currentUser.email || 'U').charAt(0).toUpperCase());
    box.innerHTML = `
      <div class="mobile-drawer-user">
        <div class="user-avatar-circle">${safePicture ? `<img src="${safePicture}" class="user-avatar-img" alt="avatar" referrerpolicy="no-referrer">` : initial}</div>
        <div class="mobile-drawer-user-info">
          <span class="mobile-drawer-user-name">${name}</span>
          <span class="mobile-drawer-user-email">${email}</span>
        </div>
      </div>
      <button type="button" class="btn-mobile-drawer-logout" id="btnMobileDrawerLogout">
        <i class="fa-solid fa-arrow-right-from-bracket"></i> <span>Logout</span>
      </button>`;
    document.getElementById('btnMobileDrawerLogout').addEventListener('click', () => {
      if (window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect();
      closeMobileSidebar();
      clearSession();
      loadHistory();
      showToast("Signed Out", "You have been logged out safely.", "logout");
    });
  } else {
    box.innerHTML = `
      <button type="button" class="btn-mobile-drawer-login" id="btnMobileDrawerLogin">
        <i class="fa-regular fa-user"></i> <span>Login / Sign Up</span>
      </button>`;
    document.getElementById('btnMobileDrawerLogin').addEventListener('click', () => {
      closeMobileSidebar();
      openAuthModal('login');
    });
  }
}

function closeMobileSidebar() {
  const sidebar = document.getElementById('appSidebar');
  const navDrawer = document.getElementById('mobileNavDrawer');
  const backdrop = document.getElementById('sidebarBackdrop');

  if (sidebar) sidebar.classList.remove('mobile-open');
  if (navDrawer) navDrawer.classList.remove('mobile-open');
  if (backdrop) backdrop.classList.remove('active');
  unlockBodyScroll();
}


// Draw \( ... \) and \[ ... \] math in the page's information sections
function renderPageMath(attempt = 0) {
  if (!window.renderMathInElement) {
    if (attempt < 50) setTimeout(() => renderPageMath(attempt + 1), 200);
    return;
  }
  const opts = {
    delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }],
    ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'math-field', 'input'],
    ignoredClasses: ['history-list', 'steps-flow', 'big-answer'],
    throwOnError: false
  };
  const draw = (el) => { try { window.renderMathInElement(el, opts); } catch (e) { /* leave text as it is */ } };
  // Speed: only the blocks that hold \( \) or \[ \] math are drawn, and each one only when it comes
  // near the screen (hidden sections when they are opened). Drawing every formula on the page at
  // start-up kept the phone busy for a long time before it could respond.
  const blocks = new Set();
  const skip = '.katex, .history-list, .steps-flow, .big-answer, math-field, script, noscript, style, textarea, pre, code';
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (/\\[(\[]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT)
  });
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || el.closest(skip)) continue;
    blocks.add(el.closest('p, li, td, th, dd, h1, h2, h3, h4, summary, .desc-card-subtitle') || el);
  }
  if (!blocks.size) return;
  // the KaTeX styles load without blocking the page: draw after they have arrived (no layout jump)
  const css = document.querySelector('link[href*="katex"][href$=".css"], link[href*="katex.min.css"]');
  const whenCss = (fn) => (css && css.rel === 'preload' ? css.addEventListener('load', fn, { once: true }) : fn());
  whenCss(() => {
    if (!('IntersectionObserver' in window)) { blocks.forEach(draw); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { io.unobserve(en.target); draw(en.target); } });
    }, { rootMargin: '600px 0px' });
    blocks.forEach((el) => io.observe(el));
  });
}

// --- Universal Paste Function for MathField ---
function insertPastedText(text) {
  if (!text) return;
  const mf = document.getElementById('mainExprInput');
  if (!mf) return;
  mf.focus();
  try {
    if (typeof mf.insert === 'function') {
      mf.insert(text, { format: 'auto' });
    } else if (typeof mf.executeCommand === 'function') {
      mf.executeCommand(['insert', text]);
    } else {
      mf.value = (mf.value || '') + text;
    }
  } catch (err) {
    mf.value = (mf.value || '') + text;
  }
}

function setupMathFieldPaste() {
  const btnPasteMath = document.getElementById('btnPasteMath');
  const mf = document.getElementById('mainExprInput');

  btnPasteMath?.addEventListener('click', async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text && text.trim().length > 0) {
          insertPastedText(text);
          return;
        }
      }
    } catch (err) {
      console.warn('Clipboard API readText failed or permission denied:', err);
    }

    // Fallback: prompt modal for user to paste input
    const promptText = prompt('Paste your math question or expression here:');
    if (promptText && promptText.trim().length > 0) {
      insertPastedText(promptText);
    }
  });

  // Keyboard / right-click paste. Registered in the CAPTURE phase so it runs before
  // MathLive's own paste handling; stopping the event there means the text is
  // inserted exactly once (previously it could be inserted 2-3 times).
  mf?.addEventListener('paste', (e) => {
    const clipboardData = e.clipboardData || window.clipboardData;
    const text = clipboardData ? clipboardData.getData('text') : '';
    if (!text) return; // nothing we can read: let the browser/MathLive handle it
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    insertPastedText(text);
  }, true);
}

/* ===================================================
   KEYBOARD (the f(x) / Keys button)
   Every calculator has its own keyboard with only the keys it can use.
   The Math Solver (home page) keyboard shows everything the solver can do, in sections.
   Key fields: l = label, m = LaTeX put into the math box (#? = empty slot),
   t = text typed into the active box, a = action, w = wide key, h = tooltip.
   =================================================== */
const kbM = (l, m, extra) => Object.assign({ l, m: m === undefined ? l : m }, extra || {});
const kbW = (l, m, h) => ({ l, m, w: 1, h }); // word key: inserts a command such as "factor"
const kbT = (l, t, extra) => Object.assign({ l, t: t === undefined ? l : t }, extra || {});
const kbA = (l, a, extra) => Object.assign({ l, a }, extra || {});

const DIGIT_KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0'].map(d => kbT(d));
const EDIT_KEYS = [kbA('⌫', 'back', { h: 'Delete' }), kbA('Clear', 'clear', { w: 1 }), kbA('◂', 'prev', { h: 'Previous box' }), kbA('▸', 'next', { h: 'Next box' })];

const KB_MATH = {
  basic: { title: 'Basic', keys: [
    kbM('+'), kbM('−', '-'), kbM('×', '\\times '), kbM('÷', '\\div '), kbM('='), kbM('≠', '\\ne '), kbM('<'), kbM('>'), kbM('≤', '\\le '), kbM('≥', '\\ge '),
    kbM('( )', '(#?)'), kbM('a/b', '\\frac{#?}{#?}'), kbM('x²', '^{2}'), kbM('xⁿ', '^{#?}'), kbM('√x', '\\sqrt{#?}'), kbM('∛x', '\\sqrt[3]{#?}'), kbM('ⁿ√x', '\\sqrt[#?]{#?}'),
    kbM('|x|', '\\left|#?\\right|'), kbM('%', '\\%'), kbM('x!', '!'), kbM('π', '\\pi '), kbM('e'), kbM('∞', '\\infty '), kbM('°', '^{\\circ}'), kbM(',', ',\\ ', { h: 'Comma (lists and systems of equations)' })
  ] },
  algebra: { title: 'Algebra', keys: [
    kbM('x'), kbM('y'), kbM('z'), kbM('a'), kbM('b'), kbM('n'),
    kbW('solve', '\\text{solve }'), kbW('factor', '\\text{factor }'), kbW('expand', '\\text{expand }'), kbW('simplify', '\\text{simplify }'),
    kbM('log', '\\log(#?)'), kbM('logₐ', '\\log_{#?}(#?)'), kbM('ln', '\\ln(#?)'), kbM('eˣ', 'e^{#?}'),
    kbW('GCD of', '\\text{GCD of }'), kbW('LCM of', '\\text{LCM of }'), kbW('prime factors', '\\text{prime factorization of }'), kbW('is prime?', '\\text{is }#?\\text{ prime}')
  ] },
  trig: { title: 'Trigonometry', keys: [
    kbM('sin', '\\sin(#?)'), kbM('cos', '\\cos(#?)'), kbM('tan', '\\tan(#?)'), kbM('csc', '\\csc(#?)'), kbM('sec', '\\sec(#?)'), kbM('cot', '\\cot(#?)'),
    kbM('sin⁻¹', '\\sin^{-1}(#?)'), kbM('cos⁻¹', '\\cos^{-1}(#?)'), kbM('tan⁻¹', '\\tan^{-1}(#?)'), kbM('sinh', '\\sinh(#?)'), kbM('cosh', '\\cosh(#?)'), kbM('tanh', '\\tanh(#?)'),
    kbM('θ', '\\theta '), kbM('π', '\\pi '), kbM('°', '^{\\circ}'), kbW('rad → deg', '\\text{ rad to degrees}')
  ] },
  calculus: { title: 'Calculus', keys: [
    kbM('d/dx', '\\frac{d}{dx}'), kbM('d²/dx²', '\\frac{d^2}{dx^2}'), kbM('∂/∂x', '\\frac{\\partial}{\\partial x}'), kbM('∫', '\\int '), kbM('∫ₐᵇ', '\\int_{#?}^{#?}'), kbM('dx', '\\,dx'),
    kbM('lim', '\\lim_{x\\to #?}'), kbM('lim∞', '\\lim_{x\\to\\infty}', { h: 'Limit as x → ∞' }), kbM('∑', '\\sum_{#?}^{#?}'), kbM('∑∞', '\\sum_{n=1}^{\\infty}', { h: 'Infinite series' }),
    kbM("y′", "y'"), kbM("y″", "y''"), kbM('ℒ{ }', '\\mathcal{L}\\left\\{#?\\right\\}', { h: 'Laplace transform' }), kbM('ℒ⁻¹', '\\mathcal{L}^{-1}\\left\\{#?\\right\\}', { h: 'Inverse Laplace transform' }),
    kbW('derivative of', '\\text{derivative of }'), kbW('integrate', '\\text{integrate }'), kbW('Taylor series', '\\text{taylor series of }'), kbW('Maclaurin', '\\text{Maclaurin series of }'),
    kbW('Fourier series', '\\text{Fourier series of }#?\\text{ on }(-\\pi,\\pi)'), kbW('gradient', '\\text{gradient of }'), kbW('divergence', '\\text{divergence of }'), kbW('curl', '\\text{curl of }')
  ] },
  matrix: { title: 'Matrices & Vectors', keys: [
    kbM('[2×2]', '\\begin{pmatrix}#? & #?\\\\ #? & #?\\end{pmatrix}'), kbM('[3×3]', '\\begin{pmatrix}#? & #? & #?\\\\ #? & #? & #?\\\\ #? & #? & #?\\end{pmatrix}'),
    kbM('det', '\\det'), kbW('inverse of', '\\text{inverse of }'), kbW('transpose of', '\\text{transpose of }'), kbW('eigenvalues', '\\text{eigenvalues of }'), kbW('rank of', '\\text{rank of }'), kbW('trace of', '\\text{trace of }'),
    kbM('(a,b)', '(#?,#?)'), kbM('(a,b,c)', '(#?,#?,#?)'), kbW('dot product', '\\text{dot product of }'), kbW('cross product', '\\text{cross product of }'), kbW('magnitude', '\\text{magnitude of }'), kbW('and', '\\text{ and }'),
    kbA('Matrix calculator ›', 'go:/matrix-calculator', { w: 1 })
  ] },
  stats: { title: 'Statistics', keys: [
    kbW('mean of', '\\text{mean of }'), kbW('median of', '\\text{median of }'), kbW('mode of', '\\text{mode of }'), kbW('range of', '\\text{range of }'),
    kbW('std deviation', '\\text{standard deviation of }'), kbW('variance of', '\\text{variance of }'), kbM('nCr', '\\binom{#?}{#?}'), kbM('nPr', 'P(#?,#?)'), kbM('x!', '!'), kbM(',', ',\\ ')
  ] },
  complex: { title: 'Complex', keys: [
    kbM('i'), kbW('modulus |z|', '\\text{modulus of }'), kbW('conjugate z̄', '\\text{conjugate of }'), kbW('argument', '\\text{argument of }'), kbW('real part', '\\text{real part of }'), kbW('imag part', '\\text{imaginary part of }')
  ] },
  induction: { title: 'Induction', keys: [
    kbW('Prove by induction', '\\text{Prove by induction that }'), kbM('+⋯+', '+\\cdots+'), kbW('is divisible by', '\\text{ is divisible by }'), kbM('∑ᵢ₌₁ⁿ', '\\sum_{i=1}^{n}'),
    kbM('n'), kbM('k'), kbM('i'), kbM('n+1', '(n+1)'), kbM('2n−1', '(2n-1)'), kbM('aⁿ', '^{n}'), kbM('=')
  ] },
  greek: { title: 'Greek', keys: ['α', 'β', 'γ', 'δ', 'ε', 'θ', 'λ', 'μ', 'ρ', 'σ', 'τ', 'φ', 'ω', 'Δ', 'Σ', 'Ω'].map(g => kbM(g, g)) }
};

const KEYBOARDS = {
  expression: { title: 'Math Keyboard', btn: 'f(x)', sections: ['basic', 'algebra', 'trig', 'calculus', 'matrix', 'stats', 'complex', 'induction', 'greek'].map(k => KB_MATH[k]) },
  induction: { title: 'Induction Keyboard', btn: 'f(x)', sections: [KB_MATH.induction, KB_MATH.basic, { title: 'Algebra', keys: KB_MATH.algebra.keys.slice(0, 6).concat([kbM('log', '\\log(#?)'), kbM('ln', '\\ln(#?)')]) }] },
  quadratic: { title: 'Quadratic Keys', btn: 'Keys', sections: [
    { title: 'Numbers', keys: DIGIT_KEYS.concat([kbT('.'), kbT('−', '-'), kbT('/', '/', { h: 'Fraction, e.g. 3/4' }), kbA('±', 'sign', { h: 'Change the sign' })]) },
    { title: 'Edit', keys: EDIT_KEYS },
    { title: 'Examples', keys: [kbA('x² − 5x + 6', 'fill:quad:1,-5,6', { w: 1 }), kbA('2x² + 3x − 2', 'fill:quad:2,3,-2', { w: 1 }), kbA('x² + 2x + 5', 'fill:quad:1,2,5', { w: 1 })] }
  ] },
  lcm: { title: 'LCM Keys', btn: 'Keys', sections: [{ title: 'Numbers', keys: DIGIT_KEYS.concat([kbT(', ', ', ', { l: ',', h: 'Next number' })]) }, { title: 'Edit', keys: EDIT_KEYS.slice(0, 2) }] },
  gcf: { title: 'GCF Keys', btn: 'Keys', sections: [{ title: 'Numbers', keys: DIGIT_KEYS.concat([kbT(', ', ', ', { l: ',', h: 'Next number' })]) }, { title: 'Edit', keys: EDIT_KEYS.slice(0, 2) }] },
  percentage: { title: 'Percentage Keys', btn: 'Keys', sections: [
    { title: 'Question', keys: [kbA('X% of Y', 'pct:of', { w: 1 }), kbA('X is ?% of Y', 'pct:whatpercent', { w: 1 }), kbA('% change', 'pct:change', { w: 1 }), kbA('+ X%', 'pct:increase', { w: 1 }), kbA('− X%', 'pct:decrease', { w: 1 })] },
    { title: 'Numbers', keys: DIGIT_KEYS.concat([kbT('.'), kbT('−', '-')]) },
    { title: 'Edit', keys: EDIT_KEYS }
  ] },
  proportion: { title: 'Proportion Keys', btn: 'Keys', sections: [
    { title: 'Numbers', keys: DIGIT_KEYS.concat([kbT('.'), kbT('−', '-'), kbT('x'), kbT('y')]) },
    { title: 'Edit', keys: EDIT_KEYS }
  ] },
  age: { title: 'Date Keys', btn: 'Keys', sections: [
    { title: 'Date of birth', keys: [kbA('− 1 year', 'date:y:-1', { w: 1 }), kbA('+ 1 year', 'date:y:1', { w: 1 }), kbA('− 1 month', 'date:m:-1', { w: 1 }), kbA('+ 1 month', 'date:m:1', { w: 1 }), kbA('− 1 day', 'date:d:-1', { w: 1 }), kbA('+ 1 day', 'date:d:1', { w: 1 }), kbA('− 10 years', 'date:y:-10', { w: 1 }), kbA('+ 10 years', 'date:y:10', { w: 1 })] }
  ] },
  acdc: { title: 'Voltage Keys', btn: 'Keys', sections: [
    { title: 'Common mains', keys: [kbA('230 V', 'volt:230', { w: 1 }), kbA('220 V', 'volt:220', { w: 1 }), kbA('120 V', 'volt:120', { w: 1 }), kbA('110 V', 'volt:110', { w: 1 }), kbA('24 V', 'volt:24', { w: 1 }), kbA('12 V', 'volt:12', { w: 1 })] },
    { title: 'Settings', keys: [kbA('RMS', 'sel:acdcConversion:rms_to_dc', { w: 1 }), kbA('Peak', 'sel:acdcConversion:peak_to_dc', { w: 1 }), kbA('Full-wave', 'sel:acdcRectifier:full_wave', { w: 1 }), kbA('Half-wave', 'sel:acdcRectifier:half_wave', { w: 1 })] },
    { title: 'Numbers', keys: DIGIT_KEYS.concat([kbT('.')]) },
    { title: 'Edit', keys: EDIT_KEYS.slice(0, 2) }
  ] },
  matrix: { title: 'Matrix Keys', btn: 'Matrix keys', sections: [
    { title: 'Numbers', keys: DIGIT_KEYS.concat([kbT('.'), kbT('−', '-'), kbT('/', '/', { h: 'Fraction, e.g. 3/4' })]) },
    { title: 'Move & edit', keys: [kbA('◂', 'prev', { h: 'Previous box' }), kbA('▸', 'next', { h: 'Next box' }), kbA('⌫', 'back', { h: 'Delete' }), kbA('Clear box', 'clear', { w: 1 })] },
    { title: 'Operation', keys: [kbA('det', 'mxop:det'), kbA('A⁻¹', 'mxop:inverse'), kbA('Aᵀ', 'mxop:transpose'), kbA('rank', 'mxop:rank'), kbA('RREF', 'mxop:rref'), kbA('trace', 'mxop:trace'), kbA('eigen', 'mxop:eigen', { h: 'Eigenvalues and eigenvectors' }), kbA('Aⁿ', 'mxop:power'), kbA('k·A', 'mxop:scalar'), kbA('A+B', 'mxop:add'), kbA('A−B', 'mxop:sub'), kbA('A×B', 'mxop:mul')] },
    { title: 'Matrix', keys: [kbA('2×2', 'mxsize:2', { h: 'Make A 2 × 2' }), kbA('3×3', 'mxsize:3', { h: 'Make A 3 × 3' }), kbA('4×4', 'mxsize:4', { h: 'Make A 4 × 4' }), kbA('Identity', 'mxfill:identity', { w: 1 }), kbA('Clear matrix', 'mxfill:zero', { w: 1 }), kbA('Swap A ↔ B', 'mxswap', { w: 1 })] }
  ] },
  degree: { title: 'Degree Keys', btn: 'Keys', sections: [
    { title: 'Mark %', keys: DIGIT_KEYS.concat([kbT('.'), kbA('⌫', 'back', { h: 'Delete' }), kbA('◂', 'prev', { h: 'Previous box' }), kbA('▸', 'next', { h: 'Next box' })]) },
    { title: 'Credits', keys: ['10', '15', '20', '30', '40', '60'].map(c => kbA(c + ' cr', 'degcr:' + c, { h: c + ' credits for the highlighted module' })) },
    { title: 'Modules', keys: [kbA('+ Year 2 module', 'degadd:2', { w: 1 }), kbA('+ Final year module', 'degadd:3', { w: 1 }), kbA('Remove module', 'degdel', { w: 1 }), kbA('Clear all', 'degclear', { w: 1 })] },
    { title: 'Year weights', keys: [kbA('1 : 2', 'degw:1:2', { w: 1 }), kbA('40 / 60', 'degw:40:60', { w: 1 }), kbA('30 / 70', 'degw:30:70', { w: 1 }), kbA('50 / 50', 'degw:50:50', { w: 1 }), kbA('Final only', 'degw:0:100', { w: 1 })] }
  ] },
  weight: { title: 'Weight Keys', btn: 'Keys', sections: [
    { title: 'Convert', keys: [kbA('kg → lb', 'wtdir:kg2lb', { w: 1 }), kbA('lb → kg', 'wtdir:lb2kg', { w: 1 }), kbA('⇄ Swap', 'wtswap', { w: 1 })] },
    { title: 'Numbers', keys: DIGIT_KEYS.concat([kbT('.'), kbT('/', '/', { h: 'Fraction, e.g. 3/4' }), kbT('␣', ' ', { h: 'Space, for mixed numbers such as 2 1/2' })]) },
    { title: 'Common weights', keys: ['1', '5', '10', '50', '70', '100'].map(v => kbA(v, 'wtset:' + v, { h: 'Put ' + v + ' in the box' })) },
    { title: 'Edit', keys: EDIT_KEYS }
  ] },
  steel: { title: 'Steel Keys', btn: 'Keys', sections: [
    { title: 'Shape', keys: [['round', 'Round'], ['square', 'Square'], ['flat', 'Flat'], ['hex', 'Hex'], ['plate', 'Plate'], ['pipe', 'Pipe'], ['sqtube', 'Sq. tube'], ['recttube', 'Rect. tube'], ['angle', 'Angle'], ['channel', 'Channel'], ['beam', 'I-beam'], ['tbar', 'T-bar']].map(([v, l]) => kbA(l, 'stshape:' + v, { w: 1 })) },
    { title: 'Material', keys: [['mild', 'Mild steel'], ['ss304', 'SS 304'], ['ss316', 'SS 316'], ['castiron', 'Cast iron'], ['aluminium', 'Aluminium'], ['copper', 'Copper'], ['brass', 'Brass']].map(([v, l]) => kbA(l, 'stmat:' + v, { w: 1 })) },
    { title: 'Unit of the highlighted size', keys: ['mm', 'cm', 'm', 'in', 'ft', 'yd'].map(u => kbA(u, 'stunit:' + u, { h: 'Set this size in ' + u })) },
    { title: 'Numbers', keys: DIGIT_KEYS.concat([kbT('.')]) },
    { title: 'Edit', keys: EDIT_KEYS }
  ] },
  pipe: { title: 'Pipe Keys', btn: 'Keys', sections: [
    { title: 'Size given as', keys: [kbA('OD + wall', 'pimode:wall', { w: 1 }), kbA('OD + ID', 'pimode:id', { w: 1 }), kbA('NPS / Schedule', 'pimode:nps', { w: 1 })] },
    { title: 'Unit of the highlighted size', keys: ['mm', 'cm', 'm', 'in', 'ft', 'yd'].map(u => kbA(u, 'piunit:' + u, { h: 'Set this size in ' + u })) },
    { title: 'Numbers', keys: DIGIT_KEYS.concat([kbT('.')]) },
    { title: 'Material', keys: [['mild', 'Mild steel'], ['ss304', 'SS 304'], ['ss316', 'SS 316'], ['copper', 'Copper'], ['aluminium', 'Aluminium'], ['brass', 'Brass']].map(([v, l]) => kbA(l, 'pimat:' + v, { w: 1 })) },
    { title: 'Edit', keys: EDIT_KEYS }
  ] },
  autoloan: { title: 'Car Loan Keys', btn: 'Keys', sections: [
    { title: 'Find', keys: [kbA('Monthly payment', 'almode:price', { w: 1 }), kbA('Car price', 'almode:payment', { w: 1 })] },
    { title: 'Term', keys: ['36', '48', '60', '72', '84'].map(m => kbA(m + ' mo', 'alterm:' + m, { h: m + ' months' })) },
    { title: 'Numbers', keys: DIGIT_KEYS.concat([kbT('.'), kbT('00', '00'), kbT('000', '000')]) },
    { title: 'Edit', keys: EDIT_KEYS }
  ] },
  bac: { title: 'BAC Keys', btn: 'Keys', sections: [
    { title: 'Add a drink', keys: [kbA('+ Beer', 'bacadd:beer', { w: 1 }), kbA('+ Wine', 'bacadd:wine', { w: 1 }), kbA('+ Spirits', 'bacadd:spirits', { w: 1 })] },
    { title: 'Numbers', keys: DIGIT_KEYS.concat([kbT('.')]) },
    { title: 'Edit', keys: EDIT_KEYS }
  ] },
  gpa: { title: 'GPA Keys', btn: 'GPA keys', sections: [
    { title: 'Grade', keys: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F'].map(g => kbA(g.replace('-', '−'), 'grade:' + g, { h: 'Set this grade for the highlighted course' })) },
    { title: 'Credit hours', keys: ['0.5', '1', '2', '3', '4', '5'].map(c => kbA(c + ' cr', 'credits:' + c, { h: c + ' credit hours for the highlighted course' })) },
    { title: 'Class type (weighted GPA)', keys: [kbA('Regular', 'gtype:regular', { w: 1 }), kbA('Honors +0.5', 'gtype:honors', { w: 1 }), kbA('AP/IB +1', 'gtype:ap', { w: 1 })] },
    { title: 'Courses', keys: [kbA('+ Add course', 'gpa:add', { w: 1 }), kbA('Remove course', 'gpa:remove', { w: 1 }), kbA('Clear all', 'gpa:clear', { w: 1 }), kbA('◂', 'prev', { h: 'Previous box' }), kbA('▸', 'next', { h: 'Next box' })] },
    { title: 'Numbers (grade points)', keys: DIGIT_KEYS.concat([kbT('.'), kbA('⌫', 'back', { h: 'Delete' })]) }
  ] }
};

// boxes the keyboard types into, per calculator (the last one used is "active")
const KB_FIELDS = {
  quadratic: '#quadA, #quadB, #quadC', lcm: '#numbersInput', gcf: '#numbersInput', percentage: '#percentX, #percentY',
  proportion: '#propA, #propB, #propC, #propD', acdc: '#acdcVoltage', age: '#dobInput',
  weight: '#wtValue, #wtOz', pipe: '#pipeInputs input', autoloan: '#autoloanInputs input[type=text]:not([hidden])', bac: '#bacInputs input[type=text]', steel: '#steelDims input, #steelDensity, #steelQty, #steelPrice',
  matrix: '#matrixInputs .mx-cell, #matrixK, #matrixN', degree: '#degreeInputs .degree-row input, #degreeW2, #degreeW3', gpa: '#gpaRows input:not([hidden]), #gpaPrev, #gpaPrevCredits'
};
let kbTarget = null;
const isCoarse = () => window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

function kbFields() {
  const sel = KB_FIELDS[currentMode];
  return sel ? Array.from(document.querySelectorAll(sel)).filter(el => el.offsetParent !== null || el === document.activeElement) : [];
}
function setKbTarget(el) {
  document.querySelectorAll('.kb-active').forEach(x => x.classList.remove('kb-active'));
  kbTarget = el || null;
  if (kbTarget && !document.getElementById('symbolsDrawer')?.classList.contains('hidden')) kbTarget.classList.add('kb-active');
  if (currentMode === 'gpa') markGpaRow();
}
function currentKbTarget() {
  const fields = kbFields();
  if (kbTarget && fields.includes(kbTarget)) return kbTarget;
  // start in the box people fill most: the unknown (proportion), the mark (degree), the credits (GPA)
  const prefer = { proportion: '#propD', degree: '.deg-mark', gpa: '.gpa-credits', weight: '#wtValue' }[currentMode];
  const def = (prefer && fields.find(f => f.matches(prefer))) || fields[0];
  setKbTarget(def || null);
  return kbTarget;
}

function setupSymbols() {
  const drawer = document.getElementById('symbolsDrawer');
  const grid = document.getElementById('symbolsGrid');
  if (!drawer || !grid) return;
  // remember which box was used last, so the keys type into it
  document.getElementById('solverCardAnchor')?.addEventListener('focusin', (e) => {
    const fields = kbFields();
    if (fields.includes(e.target)) setKbTarget(e.target);
  });
  // keys must not take the focus away from the box being typed in
  grid.addEventListener('pointerdown', (e) => { if (e.target.closest('.sym-key')) e.preventDefault(); });
  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.sym-key');
    if (!btn) return;
    const key = btn._key;
    if (key) pressKey(key);
  });
  // tabs jump to their section; the tab of the section in view is highlighted
  document.getElementById('kbTabs')?.addEventListener('click', (e) => {
    const tab = e.target.closest('.sym-tab');
    if (!tab) return;
    const sec = grid.querySelector(`[data-sec="${tab.dataset.sec}"]`);
    if (sec) grid.scrollTo({ top: sec.offsetTop - grid.offsetTop, behavior: 'smooth' });
    markKbTab(tab.dataset.sec);
  });
  let ticking = false;
  grid.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const top = grid.scrollTop + grid.offsetTop + 8;
      let cur = null;
      grid.querySelectorAll('.kb-section').forEach(s => { if (s.offsetTop <= top) cur = s.dataset.sec; });
      const atEnd = grid.scrollTop + grid.clientHeight >= grid.scrollHeight - 4;
      if (atEnd) cur = grid.querySelector('.kb-section:last-child')?.dataset.sec || cur;
      if (cur) markKbTab(cur);
    });
  }, { passive: true });
  renderKeyboard(currentMode);
}

function markKbTab(sec) {
  document.querySelectorAll('#kbTabs .sym-tab').forEach(t => t.classList.toggle('active', t.dataset.sec === sec));
}

Object.entries(routesApi().TOPICS || {}).forEach(([k, t]) => {
  KEYBOARDS[k] = { title: 'Math Keyboard', btn: 'f(x)', sections: t.kb.map(id => KB_MATH[id]) };
});

function renderKeyboard(mode) {
  const cfg = KEYBOARDS[mode] || KEYBOARDS.expression;
  const grid = document.getElementById('symbolsGrid');
  const tabs = document.getElementById('kbTabs');
  if (!grid || !tabs) return;
  const title = document.getElementById('kbTitle');
  if (title) title.textContent = cfg.title;
  const label = document.getElementById('fxBtnLabel');
  if (label) label.textContent = cfg.btn;
  const fx = document.getElementById('btnToggleFx');
  if (fx) fx.title = 'Open the ' + cfg.title.toLowerCase();
  grid.textContent = '';
  tabs.textContent = '';
  cfg.sections.forEach((sec, i) => {
    const id = 's' + i;
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'sym-tab' + (i === 0 ? ' active' : '');
    tab.dataset.sec = id;
    tab.textContent = sec.title;
    tabs.appendChild(tab);
    const box = document.createElement('div');
    box.className = 'kb-section';
    box.dataset.sec = id;
    const h = document.createElement('div');
    h.className = 'kb-sec-title';
    h.textContent = sec.title;
    const keys = document.createElement('div');
    keys.className = 'kb-keys';
    sec.keys.forEach(k => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sym-key' + (k.w ? ' wide' : '') + (k.a ? ' action' : '') + (k.m && /^\\text/.test(k.m) ? ' word' : '');
      b.textContent = k.l;
      if (k.h) b.title = k.h;
      b.setAttribute('aria-label', k.h || k.l);
      b._key = k;
      keys.appendChild(b);
    });
    box.appendChild(h);
    box.appendChild(keys);
    grid.appendChild(box);
  });
  document.getElementById('kbTabsWrap')?.classList.toggle('hidden', cfg.sections.length < 2);
  grid.classList.toggle('kb-tall', cfg.sections.length > 3);
  grid.scrollTop = 0;
  kbTarget = null;
  document.querySelectorAll('.kb-active').forEach(x => x.classList.remove('kb-active'));
}

function toggleKeyboard(open) {
  const drawer = document.getElementById('symbolsDrawer');
  if (!drawer) return;
  const show = open === undefined ? drawer.classList.contains('hidden') : open;
  drawer.classList.toggle('hidden', !show);
  document.getElementById('btnToggleFx')?.setAttribute('aria-expanded', show ? 'true' : 'false');
  // on phones, the page's own keys replace the phone keyboard while this keyboard is open
  const coarse = isCoarse();
  document.querySelectorAll('#solverCardAnchor input.prop-input').forEach(el => {
    if (show && coarse) {
      if (!el.hasAttribute('data-im')) el.setAttribute('data-im', el.getAttribute('inputmode') || '');
      el.setAttribute('inputmode', 'none');
    } else if (el.hasAttribute('data-im')) {
      const im = el.getAttribute('data-im');
      if (im) el.setAttribute('inputmode', im); else el.removeAttribute('inputmode');
      el.removeAttribute('data-im');
    }
  });
  if (show && !EXPRESSION_MODES.includes(currentMode)) {
    const t = currentKbTarget();
    if (t) t.classList.add('kb-active');
  } else {
    document.querySelectorAll('.kb-active').forEach(x => x.classList.remove('kb-active'));
  }
  if (currentMode === 'gpa') markGpaRow();
}

function pressKey(key) {
  if (key.m !== undefined && EXPRESSION_MODES.includes(currentMode)) { insertSymbol(key.m); return; }
  if (key.t !== undefined) { typeIntoBox(key.t); return; }
  if (key.a) runKeyAction(key.a);
}

// math box (Math Solver / Induction)
function insertSymbol(latex) {
  const mf = document.getElementById('mainExprInput');
  if (!mf) return;
  if (typeof mf.executeCommand === 'function') {
    mf.executeCommand(['insert', latex]);
    if (!isCoarse()) mf.focus();
  } else { // math box not loaded yet: just add to the end
    mf.value = (mf.value || '') + latex.replace(/#\?/g, '');
    if (window.loadMathLive) window.loadMathLive();
  }
}

function boxCaret(el) {
  try { if (typeof el.selectionStart === 'number') return [el.selectionStart, el.selectionEnd]; } catch (e) {}
  return [el.value.length, el.value.length];
}
function setBox(el, value, caret) {
  el.value = value;
  try { if (caret != null && typeof el.setSelectionRange === 'function') el.setSelectionRange(caret, caret); } catch (e) {}
  el.dispatchEvent(new Event('input', { bubbles: true }));
  if (!isCoarse()) el.focus();
}
function typeIntoBox(text) {
  const el = currentKbTarget();
  if (!el || el.type === 'date') return;
  const [s, e] = boxCaret(el);
  setBox(el, el.value.slice(0, s) + text + el.value.slice(e), s + text.length);
}
function moveKbTarget(step) {
  const fields = kbFields();
  if (!fields.length) return;
  const i = fields.indexOf(currentKbTarget());
  const next = fields[(i + step + fields.length) % fields.length];
  setKbTarget(next);
  next.classList.add('kb-active');
  if (!isCoarse()) next.focus();
  try { next.setSelectionRange(next.value.length, next.value.length); } catch (e) {}
}

function runKeyAction(a) {
  const el = currentKbTarget();
  const [cmd, p1, p2] = a.split(':');
  if (cmd === 'back' && el && el.type !== 'date') {
    const [s, e] = boxCaret(el);
    if (s !== e) setBox(el, el.value.slice(0, s) + el.value.slice(e), s);
    else if (s > 0) setBox(el, el.value.slice(0, s - 1) + el.value.slice(s), s - 1);
  } else if (cmd === 'clear' && el && el.type !== 'date') setBox(el, '', 0);
  else if (cmd === 'next') moveKbTarget(1);
  else if (cmd === 'prev') moveKbTarget(-1);
  else if (cmd === 'sign' && el) {
    const v = el.value.trim();
    setBox(el, v.startsWith('-') ? v.slice(1) : '-' + v, null);
  } else if (cmd === 'go') navigateTo(p1);
  else if (cmd === 'fill' && p1 === 'quad') {
    const vals = p2.split(',');
    ['quadA', 'quadB', 'quadC'].forEach((id, i) => { const box = document.getElementById(id); if (box) box.value = vals[i]; });
  } else if (cmd === 'pct') {
    const sel = document.getElementById('percentMode');
    if (sel) { sel.value = p1; updatePercentLabels(); }
  } else if (cmd === 'volt') {
    const v = document.getElementById('acdcVoltage');
    if (v) v.value = p1;
  } else if (cmd === 'sel') {
    const sel = document.getElementById(p1);
    if (sel) sel.value = p2;
  } else if (cmd === 'date') {
    const box = document.getElementById('dobInput');
    if (!box) return;
    const d = box.value ? new Date(box.value + 'T00:00:00') : new Date(2000, 0, 1);
    const n = Number(p2);
    if (p1 === 'y') d.setFullYear(d.getFullYear() + n);
    else if (p1 === 'm') d.setMonth(d.getMonth() + n);
    else d.setDate(d.getDate() + n);
    const today = new Date();
    if (d > today) return;
    const pad = (x) => String(x).padStart(2, '0');
    box.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  } else if (cmd.startsWith('mx') || cmd === 'mxswap') matrixKeyAction(cmd, p1);
  else if (cmd === 'grade' || cmd === 'credits' || cmd === 'gpa' || cmd === 'gtype') gpaKeyAction(cmd, p1);
  else if (cmd.startsWith('deg')) degreeKeyAction(cmd, p1, p2);
  else if (cmd.startsWith('wt')) weightKeyAction(cmd, p1);
  else if (cmd.startsWith('st')) steelKeyAction(cmd, p1, el);
  else if (cmd.startsWith('pi')) pipeKeyAction(cmd, p1, el);
  else if (cmd === 'almode') setAlMode(p1);
  else if (cmd === 'alterm') { const t = document.getElementById('alTerm'), u = document.getElementById('alTermUnit'); if (t) t.value = p1; if (u) u.value = 'months'; }
  else if (cmd === 'bacadd') bacAddRow(p1);
}

/* ===================================================
   AUTO LOAN CALCULATOR inputs
   =================================================== */
function alMode() { return document.querySelector('.al-mode-btn.active')?.dataset.alMode === 'payment' ? 'payment' : 'price'; }
function setAlMode(mode) {
  document.querySelectorAll('.al-mode-btn').forEach(b => { const on = b.dataset.alMode === mode; b.classList.toggle('active', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
  const pw = document.getElementById('alPriceWrap'), mw = document.getElementById('alPaymentWrap');
  if (pw) pw.hidden = mode === 'payment';
  if (mw) mw.hidden = mode !== 'payment';
}
function setupAutoLoanInputs() {
  if (!document.getElementById('autoloanInputs')) return;
  document.querySelectorAll('.al-mode-btn').forEach(b => b.addEventListener('click', () => setAlMode(b.dataset.alMode)));
  setAlMode('price');
}
function autoLoanPayload() {
  const v = (id) => document.getElementById(id)?.value ?? '';
  return {
    mode: alMode(), price: v('alPrice'), payment: v('alPayment'), term: v('alTerm'), termUnit: v('alTermUnit'), rate: v('alRate'),
    down: v('alDown'), tradeIn: v('alTradeIn'), owed: v('alOwed'), incentives: v('alIncentives'), taxRate: v('alTaxRate'), fees: v('alFees'),
    currency: v('alCurrency'), includeTaxFees: !!document.getElementById('alInclude')?.checked, taxAfterTrade: !!document.getElementById('alTaxAfterTrade')?.checked
  };
}

/* ===================================================
   BAC CALCULATOR inputs
   =================================================== */
const BAC_PRESETS = { beer: ['330', 'ml', '5'], wine: ['150', 'ml', '12'], spirits: ['44', 'ml', '40'], other: ['', 'ml', ''] };
function bacAddRow(type, count) {
  const box = document.getElementById('bacDrinks');
  if (!box || box.children.length >= 20) return;
  const pr = BAC_PRESETS[type] || BAC_PRESETS.beer;
  const n = box.children.length + 1;
  const row = document.createElement('div');
  row.className = 'bac-row';
  row.innerHTML = `
    <div><label for="bacType${n}">Drink</label><select id="bacType${n}" class="prop-select bac-type"><option value="beer">Beer</option><option value="wine">Wine</option><option value="spirits">Spirits / shot</option><option value="other">Other</option></select></div>
    <div><label for="bacCount${n}">How many</label><input type="text" id="bacCount${n}" class="prop-input bac-count" value="${count == null ? 1 : count}" inputmode="decimal" autocomplete="off"></div>
    <div><label for="bacVol${n}">Size of one</label><div class="steel-dim-row"><input type="text" id="bacVol${n}" class="prop-input bac-vol" inputmode="decimal" autocomplete="off"><select class="prop-select steel-unit bac-unit" aria-label="Unit of the drink size"><option value="ml">mL</option><option value="cl">cL</option><option value="l">L</option><option value="floz">US fl oz</option><option value="flozuk">UK fl oz</option><option value="pint">US pint</option><option value="pintuk">UK pint</option></select></div></div>
    <div><label for="bacAbv${n}">Alcohol %</label><input type="text" id="bacAbv${n}" class="prop-input bac-abv" inputmode="decimal" autocomplete="off"></div>
    <button type="button" class="gpa-del bac-del" aria-label="Remove this drink" title="Remove this drink"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>`;
  const typeSel = row.querySelector('.bac-type');
  const apply = (t) => { const p = BAC_PRESETS[t] || BAC_PRESETS.other; row.querySelector('.bac-vol').value = p[0]; row.querySelector('.bac-unit').value = p[1]; row.querySelector('.bac-abv').value = p[2]; };
  typeSel.value = BAC_PRESETS[type] ? type : 'beer';
  apply(typeSel.value);
  typeSel.addEventListener('change', () => apply(typeSel.value));
  row.querySelector('.bac-del').addEventListener('click', () => { row.remove(); if (!box.children.length) bacAddRow('beer'); });
  box.appendChild(row);
}
function bacSex() { return document.querySelector('[data-bac-sex].active')?.dataset.bacSex === 'female' ? 'female' : 'male'; }
function setupBacInputs() {
  if (!document.getElementById('bacInputs')) return;
  document.querySelectorAll('[data-bac-sex]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-bac-sex]').forEach(x => { const on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-checked', on ? 'true' : 'false'); });
  }));
  document.getElementById('bacAdd')?.addEventListener('click', () => bacAddRow('beer'));
  if (!document.querySelector('#bacDrinks .bac-row')) bacAddRow('beer', 2);
}
function bacPayload() {
  const v = (id) => document.getElementById(id)?.value ?? '';
  return {
    sex: bacSex(), weight: v('bacWeight'), weightUnit: v('bacWeightUnit'), hours: v('bacHours'), minutes: v('bacMinutes'),
    drinks: [...document.querySelectorAll('#bacDrinks .bac-row')].map(r => ({
      type: r.querySelector('.bac-type').value, count: r.querySelector('.bac-count').value,
      volume: r.querySelector('.bac-vol').value, unit: r.querySelector('.bac-unit').value, abv: r.querySelector('.bac-abv').value
    }))
  };
}

/* ===================================================
   PIPE WEIGHT CALCULATOR inputs
   =================================================== */
function pipeModeChanged() {
  const mode = document.getElementById('pipeMode')?.value || 'wall';
  const show = (id, on) => { const el = document.getElementById(id); if (el) el.hidden = !on; };
  show('pipeNpsWrap', mode === 'nps');
  show('pipeSizeWrap', mode !== 'nps');
  show('pipeWallWrap', mode === 'wall');
  show('pipeIDWrap', mode === 'id');
  show('pipeDensityWrap', document.getElementById('pipeMaterial')?.value === 'custom');
}
function pipePayload() {
  const v = (id) => document.getElementById(id).value;
  const size = (id) => ({ v: v(id), u: v(id + 'Unit') });
  return {
    material: v('pipeMaterial'), density: v('pipeDensity'), densityUnit: v('pipeDensityUnit'),
    mode: v('pipeMode'), nps: v('pipeNps'), sch: v('pipeSch'),
    od: size('pipeOD'), wall: size('pipeWall'), id: size('pipeID'), L: size('pipeL'),
    qty: v('pipeQty'), price: v('pipePrice')
  };
}
function setupPipeInputs() {
  if (!document.getElementById('pipeInputs')) return;
  ['pipeMode', 'pipeMaterial'].forEach(id => document.getElementById(id)?.addEventListener('change', pipeModeChanged));
  pipeModeChanged();
}
function pipeKeyAction(cmd, p1, el) {
  if (cmd === 'pimode') { const s = document.getElementById('pipeMode'); if (s) { s.value = p1; pipeModeChanged(); } }
  else if (cmd === 'pimat') { const s = document.getElementById('pipeMaterial'); if (s) { s.value = p1; pipeModeChanged(); } }
  else if (cmd === 'piunit') {
    const sel = el && el.closest('.steel-dim-row') ? el.closest('.steel-dim-row').querySelector('select') : null;
    if (sel) sel.value = p1;
  }
}

/* ===================================================
   KG <-> LB CONVERTER inputs
   =================================================== */
function wtDir() { return document.querySelector('.wt-dir-btn.active')?.dataset.wtDir === 'lb2kg' ? 'lb2kg' : 'kg2lb'; }
function setWtDir(dir) {
  document.querySelectorAll('.wt-dir-btn').forEach(b => { const on = b.dataset.wtDir === dir; b.classList.toggle('active', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
  const lab = document.getElementById('wtValueLabel'), box = document.getElementById('wtValue');
  if (lab) lab.textContent = dir === 'kg2lb' ? 'Weight in kilograms (kg)' : 'Weight in pounds (lb)';
  if (box) box.placeholder = dir === 'kg2lb' ? 'e.g. 70' : 'e.g. 150';
  const oz = document.getElementById('wtOzWrap');
  if (oz) oz.hidden = dir !== 'lb2kg';
  wtLive();
}
// exact live answer for plain decimals (1 lb = 0.45359237 kg), the full working comes from Calculate
function wtLive() {
  const out = document.getElementById('wtLive');
  if (typeof BigInt !== 'function') return;
  const B = BigInt;
  if (!out) return;
  const dec = (v) => {
    v = String(v || '').trim();
    if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(v)) v = v.replace(/,/g, ''); else v = v.replace(',', '.');
    if (!/^(\d+\.?\d*|\.\d+)$/.test(v) || v.length > 18) return null;
    const [i, f = ''] = v.split('.');
    return { n: BigInt((i || '0') + f), d: B(10) ** BigInt(f.length) };
  };
  const r4 = (n, d) => { const q = (n * B(20000) + d) / (B(2) * d); const i = q / B(10000), f = (q % B(10000)).toString().padStart(4, '0').replace(/0+$/, ''); return f ? `${i}.${f}` : `${i}`; };
  const dir = wtDir();
  const a = dec(document.getElementById('wtValue')?.value);
  const ozRaw = dir === 'lb2kg' ? String(document.getElementById('wtOz')?.value || '').trim() : '';
  const oz = ozRaw ? dec(ozRaw) : { n: B(0), d: B(1) };
  if ((!a && !(ozRaw && oz)) || !oz) { out.textContent = ''; return; }
  const v = a || { n: B(0), d: B(1) };
  if (dir === 'kg2lb') out.textContent = `= ${r4(v.n * B(100000000), v.d * B(45359237))} lb`;
  else {
    const n = (v.n * oz.d * B(16) + oz.n * v.d) * B(45359237), d = v.d * oz.d * B(16) * B(100000000);
    out.textContent = `= ${r4(n, d)} kg`;
  }
}
function setupWeightInputs() {
  if (!document.getElementById('weightInputs')) return;
  document.querySelectorAll('.wt-dir-btn').forEach(b => b.addEventListener('click', () => setWtDir(b.dataset.wtDir)));
  document.getElementById('btnWtSwap')?.addEventListener('click', () => setWtDir(wtDir() === 'kg2lb' ? 'lb2kg' : 'kg2lb'));
  ['wtValue', 'wtOz'].forEach(id => document.getElementById(id)?.addEventListener('input', wtLive));
}
function weightKeyAction(cmd, p1) {
  if (cmd === 'wtdir') setWtDir(p1);
  else if (cmd === 'wtswap') setWtDir(wtDir() === 'kg2lb' ? 'lb2kg' : 'kg2lb');
  else if (cmd === 'wtset') { const b = document.getElementById('wtValue'); if (b) { setKbTarget(b); setBox(b, p1, p1.length); } }
}

/* ===================================================
   STEEL WEIGHT CALCULATOR inputs (sizes depend on the shape)
   =================================================== */
const STEEL_SHAPES = {
  round: { dims: ['d', 'L'], labels: { d: 'Diameter', L: 'Length' } },
  square: { dims: ['a', 'L'], labels: { a: 'Side', L: 'Length' } },
  flat: { dims: ['w', 't', 'L'], labels: { w: 'Width', t: 'Thickness', L: 'Length' } },
  hex: { dims: ['s', 'L'], labels: { s: 'Width across flats', L: 'Length' } },
  octagon: { dims: ['s', 'L'], labels: { s: 'Width across flats', L: 'Length' } },
  plate: { dims: ['L', 'w', 't'], labels: { L: 'Length', w: 'Width', t: 'Thickness' } },
  pipe: { dims: ['d', 't', 'L'], labels: { d: 'Outside diameter', t: 'Wall thickness', L: 'Length' } },
  sqtube: { dims: ['a', 't', 'L'], labels: { a: 'Outside side', t: 'Wall thickness', L: 'Length' } },
  recttube: { dims: ['w', 'h', 't', 'L'], labels: { w: 'Outside width', h: 'Outside height', t: 'Wall thickness', L: 'Length' } },
  angle: { dims: ['a', 'b', 't', 'L'], labels: { a: 'Leg A', b: 'Leg B', t: 'Thickness', L: 'Length' } },
  channel: { dims: ['h', 'b', 'tw', 'tf', 'L'], labels: { h: 'Height (depth)', b: 'Flange width', tw: 'Web thickness', tf: 'Flange thickness', L: 'Length' } },
  beam: { dims: ['h', 'b', 'tw', 'tf', 'L'], labels: { h: 'Height (depth)', b: 'Flange width', tw: 'Web thickness', tf: 'Flange thickness', L: 'Length' } },
  tbar: { dims: ['b', 'h', 't', 'L'], labels: { b: 'Flange width', h: 'Height', t: 'Thickness', L: 'Length' } }
};
const STEEL_UNITS = ['mm', 'cm', 'm', 'in', 'ft', 'yd'];
const steelSaved = {}; // sizes typed so far, kept when the shape changes (diameter -> outside diameter)
function steelBuild() {
  const box = document.getElementById('steelDims');
  const shape = document.getElementById('steelShape')?.value || 'round';
  const S = STEEL_SHAPES[shape] || STEEL_SHAPES.round;
  if (!box) return;
  box.querySelectorAll('.steel-dim').forEach(r => { steelSaved[r.dataset.dim] = { v: r.querySelector('input').value, u: r.querySelector('select').value }; });
  box.textContent = '';
  S.dims.forEach(k => {
    const label = S.labels[k];
    const old = steelSaved[k];
    const row = document.createElement('div');
    row.className = 'acdc-field steel-dim';
    row.dataset.dim = k; row.dataset.label = label;
    const id = 'steelDim_' + k;
    row.innerHTML = `<label class="input-label" for="${id}"></label><div class="steel-dim-row"><input type="text" id="${id}" class="prop-input" inputmode="decimal" autocomplete="off"><select class="prop-select steel-unit" aria-label="Unit"></select></div>`;
    row.querySelector('label').textContent = label;
    const inp = row.querySelector('input'), sel = row.querySelector('select');
    STEEL_UNITS.forEach(u => { const o = document.createElement('option'); o.value = u; o.textContent = u; sel.appendChild(o); });
    inp.placeholder = k === 'L' ? (shape === 'plate' ? 'e.g. 2' : 'e.g. 6') : 'e.g. ' + ({ d: 25, a: 20, s: 20, w: 50, h: 100, b: 50, t: 5, tw: 5, tf: 8 }[k] || 10);
    if (shape === 'plate' && k === 'w') inp.placeholder = 'e.g. 1';
    const defU = (k === 'L' || (shape === 'plate' && k === 'w')) ? 'm' : 'mm';
    inp.value = old ? old.v : '';
    sel.value = old ? old.u : (steelUnitPref[k === 'L' || (shape === 'plate' && k === 'w') ? 'long' : 'short'] || defU);
    sel.addEventListener('change', () => { steelUnitPref[(k === 'L' || (shape === 'plate' && k === 'w')) ? 'long' : 'short'] = sel.value; });
    box.appendChild(row);
  });
  if (!document.getElementById('symbolsDrawer')?.classList.contains('hidden') && currentMode === 'steel') {
    kbTarget = null; currentKbTarget();
    if (isCoarse()) box.querySelectorAll('input').forEach(el => { el.setAttribute('data-im', 'decimal'); el.setAttribute('inputmode', 'none'); });
  }
}
const steelUnitPref = {};
function steelPayload() {
  const shape = document.getElementById('steelShape').value;
  const dims = {};
  document.querySelectorAll('#steelDims .steel-dim').forEach(r => { dims[r.dataset.dim] = { v: r.querySelector('input').value, u: r.querySelector('select').value }; });
  return {
    shape, material: document.getElementById('steelMaterial').value,
    density: document.getElementById('steelDensity').value, densityUnit: document.getElementById('steelDensityUnit').value,
    dims, qty: document.getElementById('steelQty').value, price: document.getElementById('steelPrice').value
  };
}
function steelMaterialChanged() {
  const custom = document.getElementById('steelMaterial')?.value === 'custom';
  const w = document.getElementById('steelDensityWrap');
  if (w) w.hidden = !custom;
}
function setupSteelInputs() {
  if (!document.getElementById('steelInputs')) return;
  document.getElementById('steelShape')?.addEventListener('change', steelBuild);
  document.getElementById('steelMaterial')?.addEventListener('change', steelMaterialChanged);
  steelBuild();
  steelMaterialChanged();
}
function steelKeyAction(cmd, p1, el) {
  if (cmd === 'stshape') { const s = document.getElementById('steelShape'); if (s) { s.value = p1; steelBuild(); } }
  else if (cmd === 'stmat') { const s = document.getElementById('steelMaterial'); if (s) { s.value = p1; steelMaterialChanged(); } }
  else if (cmd === 'stunit') {
    const row = el && el.closest('.steel-dim');
    const sel = row ? row.querySelector('select') : document.querySelector('#steelDims select');
    if (sel) { sel.value = p1; sel.dispatchEvent(new Event('change')); }
  }
}

/* ===================================================
   MATRIX CALCULATOR inputs
   =================================================== */
const MX_MAX = 5;
const MX_SQUARE_OPS = ['det', 'inverse', 'trace', 'eigen', 'power'];
const MX_TWO_OPS = ['add', 'sub', 'mul'];

function mxBlock(which) { return document.querySelector(`.matrix-block[data-mx="${which}"]`); }
function mxRead(which) {
  const grid = document.getElementById(which === 'a' ? 'matrixA' : 'matrixB');
  if (!grid) return [];
  const r = Number(grid.dataset.rows), c = Number(grid.dataset.cols);
  const cells = grid.querySelectorAll('.mx-cell');
  return Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => cells[i * c + j].value.trim()));
}
function mxBuild(which, rows, cols, values) {
  const grid = document.getElementById(which === 'a' ? 'matrixA' : 'matrixB');
  const block = mxBlock(which);
  if (!grid || !block) return;
  const old = values || mxRead(which);
  grid.dataset.rows = rows;
  grid.dataset.cols = cols;
  grid.style.setProperty('--mx-cols', cols);
  grid.textContent = '';
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'prop-input mx-cell';
    inp.setAttribute('inputmode', 'text');
    inp.setAttribute('autocomplete', 'off');
    inp.setAttribute('aria-label', `Matrix ${which.toUpperCase()}, row ${i + 1}, column ${j + 1}`);
    inp.placeholder = '0';
    inp.value = old[i] && old[i][j] !== undefined ? old[i][j] : '';
    grid.appendChild(inp);
  }
  block.querySelector('[data-mx-dim="rows"]').value = String(rows);
  block.querySelector('[data-mx-dim="cols"]').value = String(cols);
  // a fresh input loses the keyboard highlight; restore it when the keyboard is open
  if (!document.getElementById('symbolsDrawer')?.classList.contains('hidden') && currentMode === 'matrix') {
    kbTarget = null;
    currentKbTarget();
  }
  if (isCoarse() && !document.getElementById('symbolsDrawer')?.classList.contains('hidden')) {
    grid.querySelectorAll('input').forEach(el => { el.setAttribute('data-im', 'text'); el.setAttribute('inputmode', 'none'); });
  }
}
function mxSize(which) {
  const g = document.getElementById(which === 'a' ? 'matrixA' : 'matrixB');
  return [Number(g.dataset.rows), Number(g.dataset.cols)];
}
function mxUpdateOp(adjust) {
  const op = document.getElementById('matrixOp')?.value || 'det';
  document.getElementById('matrixBBlock').hidden = !MX_TWO_OPS.includes(op);
  document.getElementById('matrixKWrap').hidden = op !== 'scalar';
  document.getElementById('matrixNWrap').hidden = op !== 'power';
  if (!adjust) return;
  const [ar, ac] = mxSize('a');
  const [br, bc] = mxSize('b');
  if (MX_SQUARE_OPS.includes(op) && ar !== ac) mxBuild('a', ar, ar);
  if (op === 'eigen' && ar > 3) mxBuild('a', 3, 3);
  if ((op === 'add' || op === 'sub') && (br !== ar || bc !== ac)) mxBuild('b', ar, ac);
  if (op === 'mul' && br !== ac) mxBuild('b', ac, bc);
}
function setupMatrixInputs() {
  const panel = document.getElementById('matrixInputs');
  if (!panel) return;
  panel.querySelectorAll('.mx-dim').forEach(sel => {
    for (let n = 1; n <= MX_MAX; n++) sel.add(new Option(String(n), String(n)));
    sel.addEventListener('change', () => {
      const which = sel.closest('.matrix-block').dataset.mx;
      const [r, c] = mxSize(which);
      if (sel.dataset.mxDim === 'rows') mxBuild(which, Number(sel.value), c); else mxBuild(which, r, Number(sel.value));
    });
  });
  mxBuild('a', 2, 2, [['4', '7'], ['2', '6']]);
  mxBuild('b', 2, 2, [['1', '2'], ['3', '4']]);
  document.getElementById('matrixOp')?.addEventListener('change', () => mxUpdateOp(true));
  mxUpdateOp(false);
}
function matrixKeyAction(cmd, p) {
  if (cmd === 'mxop') {
    const sel = document.getElementById('matrixOp');
    if (sel) { sel.value = p; mxUpdateOp(true); }
  } else if (cmd === 'mxsize') {
    const n = Number(p);
    mxBuild('a', n, n);
    const op = document.getElementById('matrixOp')?.value;
    if (MX_TWO_OPS.includes(op)) mxBuild('b', n, n);
  } else if (cmd === 'mxfill') {
    const t = currentKbTarget();
    const which = t && t.closest('.matrix-block') ? t.closest('.matrix-block').dataset.mx : 'a';
    const [r, c] = mxSize(which);
    mxBuild(which, r, c, Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => (p === 'identity' ? (i === j ? '1' : '0') : ''))));
  } else if (cmd === 'mxswap') {
    const a = mxRead('a'), b = mxRead('b');
    mxBuild('a', b.length, b[0].length, b);
    mxBuild('b', a.length, a[0].length, a);
  }
}

/* ===================================================
   GPA CALCULATOR inputs
   =================================================== */
const GPA_LETTERS = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F'];
function gpaAddRow(values = {}) {
  const rows = document.getElementById('gpaRows');
  if (!rows || rows.children.length >= 30) return null;
  const row = document.createElement('div');
  row.className = 'gpa-row';
  const n = rows.children.length + 1;
  row.innerHTML = `<input type="text" class="prop-input gpa-name" maxlength="40" autocomplete="off">
    <input type="text" class="prop-input gpa-credits" inputmode="decimal" autocomplete="off" placeholder="3">
    <select class="prop-select gpa-grade"><option value="">Grade</option>${GPA_LETTERS.map(g => `<option value="${g}">${g.replace('-', '−')}</option>`).join('')}</select>
    <input type="text" class="prop-input gpa-points" inputmode="decimal" autocomplete="off" placeholder="0–4">
    <select class="prop-select gpa-type" aria-label="Class type"><option value="regular">Regular</option><option value="honors">Honors</option><option value="ap">AP/IB</option></select>
    <button type="button" class="gpa-del" aria-label="Remove this course" title="Remove this course"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>`;
  const [name, credits, grade, points, type] = row.querySelectorAll('input, select');
  name.placeholder = 'Course ' + n;
  name.setAttribute('aria-label', 'Course name (optional)');
  credits.setAttribute('aria-label', 'Credit hours');
  grade.setAttribute('aria-label', 'Letter grade');
  points.setAttribute('aria-label', 'Grade points');
  if (values.name) name.value = values.name;
  if (values.credits) credits.value = values.credits;
  if (values.grade) grade.value = values.grade;
  if (values.points) points.value = values.points;
  if (values.type) type.value = values.type;
  rows.appendChild(row);
  gpaRenumber();
  return row;
}
function gpaRenumber() {
  document.querySelectorAll('#gpaRows .gpa-row').forEach((r, i) => { r.querySelector('.gpa-name').placeholder = 'Course ' + (i + 1); });
}
function gpaMode() { return document.querySelector('#gpaInputs .seg-btn.active')?.dataset.gpaMode || 'letter'; }
function gpaSetMode(mode) {
  document.querySelectorAll('#gpaInputs .seg-btn').forEach(b => {
    const on = b.dataset.gpaMode === mode;
    b.classList.toggle('active', on);
    b.setAttribute('aria-checked', on ? 'true' : 'false');
  });
  document.getElementById('gpaInputs')?.classList.toggle('points-mode', mode === 'points');
  document.querySelectorAll('#gpaInputs .gpa-points').forEach(p => { p.placeholder = '0–' + (document.getElementById('gpaScale')?.value || '4'); });
}
function gpaActiveRow() {
  const t = kbTarget && kbTarget.closest ? kbTarget.closest('.gpa-row') : null;
  return t || document.querySelector('#gpaRows .gpa-row.kb-row') || document.querySelector('#gpaRows .gpa-row');
}
function markGpaRow() {
  const open = !document.getElementById('symbolsDrawer')?.classList.contains('hidden');
  let row = kbTarget && kbTarget.closest ? kbTarget.closest('.gpa-row') : null;
  if (!row && open) row = document.querySelector('#gpaRows .gpa-row.kb-row') || document.querySelector('#gpaRows .gpa-row');
  document.querySelectorAll('#gpaRows .gpa-row').forEach(r => r.classList.toggle('kb-row', open && r === row));
}
function gpaFocusRow(row, field) {
  if (!row) return;
  const el = row.querySelector(field === 'credits' ? '.gpa-credits' : (gpaMode() === 'points' ? '.gpa-points' : '.gpa-credits'));
  setKbTarget(el);
  if (el) el.classList.add('kb-active');
  markGpaRow();
}
function gpaKeyAction(cmd, p) {
  let row = gpaActiveRow();
  if (cmd === 'grade') {
    if (!row) row = gpaAddRow();
    if (gpaMode() === 'points') gpaSetMode('letter');
    row.querySelector('.gpa-grade').value = p;
    // next course: the following row (a new one at the end)
    const next = row.nextElementSibling || gpaAddRow();
    gpaFocusRow(next || row, 'credits');
  } else if (cmd === 'gtype') {
    if (!row) row = gpaAddRow();
    const box = document.getElementById('gpaWeighted');
    if (box && !box.checked) { box.checked = true; document.getElementById('gpaInputs').classList.add('weighted'); }
    row.querySelector('.gpa-type').value = p;
    gpaFocusRow(row, 'credits');
  } else if (cmd === 'credits') {
    if (!row) row = gpaAddRow();
    row.querySelector('.gpa-credits').value = p;
    gpaFocusRow(row, 'credits');
  } else if (p === 'add') {
    const r = gpaAddRow();
    gpaFocusRow(r, 'credits');
  } else if (p === 'remove') {
    const rows = document.getElementById('gpaRows');
    if (row && rows.children.length > 1) {
      const next = row.nextElementSibling || row.previousElementSibling;
      row.remove();
      gpaRenumber();
      gpaFocusRow(next, 'credits');
    } else if (row) row.querySelectorAll('input').forEach(i => { i.value = ''; }), row.querySelector('select').value = '';
  } else if (p === 'clear') {
    const rows = document.getElementById('gpaRows');
    rows.textContent = '';
    for (let i = 0; i < 4; i++) gpaAddRow();
    ['gpaPrev', 'gpaPrevCredits'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    gpaFocusRow(rows.firstElementChild, 'credits');
  }
}
function setupGpaInputs() {
  const panel = document.getElementById('gpaInputs');
  if (!panel) return;
  [{ credits: '3', grade: 'A' }, { credits: '4', grade: 'B+' }, { credits: '2', grade: 'A-' }, {}].forEach(v => gpaAddRow(v));
  document.getElementById('btnGpaAdd')?.addEventListener('click', () => {
    const r = gpaAddRow();
    if (r) r.querySelector('.gpa-credits').focus();
  });
  document.getElementById('gpaRows')?.addEventListener('click', (e) => {
    const del = e.target.closest('.gpa-del');
    if (!del) return;
    const row = del.closest('.gpa-row');
    const rows = document.getElementById('gpaRows');
    if (rows.children.length > 1) { row.remove(); gpaRenumber(); } else { row.querySelectorAll('input').forEach(i => { i.value = ''; }); row.querySelector('select').value = ''; }
    markGpaRow();
  });
  panel.querySelectorAll('.seg-btn').forEach(b => b.addEventListener('click', () => gpaSetMode(b.dataset.gpaMode)));
  document.getElementById('gpaWeighted')?.addEventListener('change', (e) => panel.classList.toggle('weighted', e.target.checked));
  document.getElementById('gpaScale')?.addEventListener('change', () => gpaSetMode(gpaMode()));
  gpaSetMode('letter');
}
function gpaPayload() {
  const mode = gpaMode();
  return {
    scale: document.getElementById('gpaScale')?.value || '4',
    mode,
    weighted: !!document.getElementById('gpaWeighted')?.checked,
    courses: Array.from(document.querySelectorAll('#gpaRows .gpa-row')).map(r => ({
      type: r.querySelector('.gpa-type').value,
      name: r.querySelector('.gpa-name').value.trim(),
      credits: r.querySelector('.gpa-credits').value.trim(),
      grade: mode === 'points' ? r.querySelector('.gpa-points').value.trim() : r.querySelector('.gpa-grade').value
    })),
    prevGpa: document.getElementById('gpaPrev')?.value.trim() || '',
    prevCredits: document.getElementById('gpaPrevCredits')?.value.trim() || ''
  };
}

/* ===================================================
   UK DEGREE CLASSIFICATION inputs
   =================================================== */
function degreeRows(year) { return document.querySelector(`#degreeInputs .degree-year[data-year="${year}"] .degree-rows`); }
function degreeAddRow(year, v = {}) {
  const box = degreeRows(year);
  if (!box || box.children.length >= 16) return null;
  const row = document.createElement('div');
  row.className = 'degree-row gpa-row';
  row.innerHTML = `<input type="text" class="prop-input gpa-name deg-name" maxlength="40" autocomplete="off" aria-label="Module name (optional)">
    <input type="text" class="prop-input deg-credits" inputmode="decimal" autocomplete="off" aria-label="Credits" placeholder="20">
    <input type="text" class="prop-input deg-mark" inputmode="decimal" autocomplete="off" aria-label="Mark in per cent" placeholder="%">
    <button type="button" class="gpa-del" aria-label="Remove this module" title="Remove this module"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>`;
  row.querySelector('.deg-credits').value = v.credits || '20';
  if (v.mark) row.querySelector('.deg-mark').value = v.mark;
  if (v.name) row.querySelector('.deg-name').value = v.name;
  box.appendChild(row);
  degreeRenumber();
  if (isCoarse() && !document.getElementById('symbolsDrawer')?.classList.contains('hidden')) row.querySelectorAll('input').forEach(el => { el.setAttribute('data-im', el.getAttribute('inputmode') || ''); el.setAttribute('inputmode', 'none'); });
  return row;
}
function degreeRenumber() {
  document.querySelectorAll('#degreeInputs .degree-rows').forEach(box => box.querySelectorAll('.deg-name').forEach((n, i) => { n.placeholder = 'Module ' + (i + 1); }));
}
function degreeApplyWeights(value) {
  const sel = document.getElementById('degreeWeights');
  const custom = document.getElementById('degreeCustom');
  const v = value || sel.value;
  if (custom) custom.hidden = v !== 'custom';
  if (v !== 'custom') {
    const [a, b] = v.split(':');
    document.getElementById('degreeW2').value = a;
    document.getElementById('degreeW3').value = b;
  }
  // final year only: Year 2 is not needed
  const y2 = document.getElementById('degreeYear2');
  if (y2) y2.classList.toggle('degree-off', v === '0:100');
}
function setupDegreeInputs() {
  const panel = document.getElementById('degreeInputs');
  if (!panel) return;
  [['20', '62'], ['20', '58'], ['40', '65'], ['40', '']].forEach(([c, m]) => degreeAddRow(2, { credits: c, mark: m }));
  [['40', '72'], ['20', '68'], ['20', '66'], ['40', '']].forEach(([c, m]) => degreeAddRow(3, { credits: c, mark: m }));
  panel.addEventListener('click', (e) => {
    const add = e.target.closest('[data-degree-add]');
    if (add) { const r = degreeAddRow(add.dataset.degreeAdd); if (r) r.querySelector('.deg-mark').focus(); return; }
    const del = e.target.closest('.gpa-del');
    if (del) degreeRemoveRow(del.closest('.degree-row'));
  });
  document.getElementById('degreeWeights')?.addEventListener('change', () => degreeApplyWeights());
  degreeApplyWeights();
}
function degreeRemoveRow(row) {
  if (!row) return null;
  const box = row.parentElement;
  const next = row.nextElementSibling || row.previousElementSibling;
  if (box.children.length > 1) row.remove(); else row.querySelectorAll('input').forEach(i => { i.value = i.classList.contains('deg-credits') ? '20' : ''; });
  degreeRenumber();
  return box.contains(row) ? row : next;
}
function degreeFocus(el) {
  if (!el) return;
  setKbTarget(el);
  el.classList.add('kb-active');
  if (!isCoarse()) el.focus();
}
function degreeKeyAction(cmd, p, p2) {
  const t = currentKbTarget();
  const row = t && t.closest ? t.closest('.degree-row') : null;
  if (cmd === 'degcr') {
    const r = row || document.querySelector('#degreeInputs .degree-row');
    if (r) { r.querySelector('.deg-credits').value = p; degreeFocus(r.querySelector('.deg-mark')); }
  } else if (cmd === 'degadd') {
    const r = degreeAddRow(p);
    if (r) degreeFocus(r.querySelector('.deg-mark'));
  } else if (cmd === 'degdel') {
    const r = degreeRemoveRow(row);
    if (r) degreeFocus(r.querySelector('.deg-mark'));
  } else if (cmd === 'degclear') {
    [2, 3].forEach(y => { degreeRows(y).textContent = ''; for (let i = 0; i < 4; i++) degreeAddRow(y); });
    kbTarget = null;
    degreeFocus(currentKbTarget());
  } else if (cmd === 'degw') {
    const sel = document.getElementById('degreeWeights');
    const v = `${p}:${p2}`;
    if (sel) { sel.value = Array.from(sel.options).some(o => o.value === v) ? v : 'custom'; }
    degreeApplyWeights(v);
  }
}
function degreePayload() {
  const read = (y) => Array.from(degreeRows(y).querySelectorAll('.degree-row')).map(r => ({
    name: r.querySelector('.deg-name').value.trim(), credits: r.querySelector('.deg-credits').value.trim(), mark: r.querySelector('.deg-mark').value.trim()
  }));
  const finalOnly = document.getElementById('degreeWeights')?.value === '0:100';
  return { w2: document.getElementById('degreeW2').value, w3: document.getElementById('degreeW3').value, year2: finalOnly ? [] : read(2), year3: read(3) };
}

// Make the math box behave the way people type questions (MathLive):
//  - the space bar inserts a visible space, so "convert 180 degrees to radians" keeps its words apart
//  - shortcuts such as sin, tan, int, frac, pi only turn into symbols when the WHOLE word is typed
//    (so "standard", "integral", "fraction", "the" stay words instead of s\tan dard, \int egral, ...)
//  - English words such as "of", "in", "and" are never turned into symbols (∘, ∈, ∧)
//  - at the end of a fraction's denominator, a space, + - = or , steps out of the fraction:
//    "2/3 of 27" and "2/3+5/7" mean (2/3) of 27 and 2/3 + 5/7
//  - "144/12/3" means (144/12)/3: a "/" typed at the end of a denominator wraps the fraction
//    instead of nesting a new fraction inside it (which would mean 144/(12/3))
const MF_WORDS_KEEP = new Set(['of', 'in', 'and', 'or', 'not', 'mod', 'mean', 'median', 'divide', 'square', 'diamond', 'union', 'iff', 'approaches', 'inch', 'mi', 'ft', 'mm', 'cm', 'km', 'kg', 'sub', 'sup', 'sube', 'supe', 'prop', 'lt', 'gt', 'xin', 'sint', 'th', 'sh', 'ch', 'tg', 'lg', 'lb', 'oo', 'ii', 'jj', 'ee', 'xx', 'vv', 'nn', 'uu', 'vvv', 'nnn', 'uuu', 'del', 'grad', 'asterisk', 'defint']);
function setupMathFieldTyping(mf) {
  try { mf.mathModeSpace = '\\:'; } catch (e) { /* older MathLive */ }
  const wordShortcuts = {};
  try {
    const sc = Object.assign({}, mf.inlineShortcuts || {});
    for (const k of Object.keys(sc)) {
      if (!/^[a-zA-Z]+$/.test(k)) continue;
      const v = sc[k];
      const latex = typeof v === 'string' ? v : (v && (v.value || v.latex));
      // \log_{#?}, \lim_{#?\to#?}, \int_{#?}^{#?} -> \log, \lim, \int: the cursor stays on the line
      // (so "log(100)" and "lim (sin x)/x as x->0" are typed naturally; "_" still opens a subscript)
      if (latex && !MF_WORDS_KEEP.has(k)) wordShortcuts[k] = latex.replace(/[_^]\{[^{}]*#\?[^{}]*\}/g, '');
      delete sc[k];
    }
    mf.inlineShortcuts = sc;
  } catch (e) { /* keep defaults */ }

  const modelOf = () => { const m = mf._mathfield && mf._mathfield.model; return m && typeof m.at === 'function' ? m : null; };
  const isLetter = (a) => a && a.type === 'mord' && typeof a.value === 'string' && /^[a-zA-Z]$/.test(a.value);
  // the atom before the cursor, when the cursor sits at the end of a non-empty denominator
  const endOfDenominator = (model) => {
    const atom = model.at(model.position);
    if (!atom || atom.type === 'first' || !atom.parent || atom.parent.type !== 'genfrac' || atom.parentBranch !== 'below') return null;
    return atom.rightSibling ? null : atom;
  };
  // the letters typed just before the cursor (a whole word, not part of a longer one)
  const wordBefore = (model) => {
    let atom = model.at(model.position), w = '';
    while (isLetter(atom)) { w = atom.value + w; atom = atom.leftSibling; }
    return w;
  };

  const emptyBox = (a) => a && (a.type === 'first' || a.type === 'placeholder');
  // a bracket opened in this box and not closed yet: keep typing inside it (2^(-3), 2^(1-3))
  const openBracket = (a) => { let d = 0; for (; a && a.type !== 'first'; a = a.leftSibling) { if (a.type === 'mopen') d++; else if (a.type === 'mclose') d--; } return d > 0; };
  // ")" closes the bracket that was opened outside this denominator / power: x^{(2/3)}
  const climbToOpenBracket = (model) => {
    for (let guard = 0; guard < 8; guard++) {
      const at = model.at(model.position);
      if (!at || at.rightSibling || !at.parent || openBracket(at)) break;
      const inBox = (at.parent.type === 'genfrac' && at.parentBranch === 'below') || at.parentBranch === 'superscript' || at.parentBranch === 'subscript';
      if (!inBox) break;
      mf.position = model.offsetOf(at.parent);
    }
  };

  // listen on the document (capture) so this runs before MathLive's own key handling
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (!(e.composedPath ? e.composedPath() : [e.target]).includes(mf)) return;
    const k = e.key;
    if (typeof k !== 'string' || k.length !== 1 || /[a-zA-Z]/.test(k)) return;
    try {
      const model = modelOf();
      if (!model || mf.mode === 'text') return;
      // 1. a word just ended: "sin" -> \sin, "pi" -> \pi, "deg" -> \degree ...
      const w = wordBefore(model);
      if (w && Object.prototype.hasOwnProperty.call(wordShortcuts, w)) {
        const end = model.position;
        mf.selection = { ranges: [[end - w.length, end]] };
        mf.insert(wordShortcuts[w], { format: 'latex', selectionMode: /#[0?@]/.test(wordShortcuts[w]) ? 'placeholder' : 'after' });
        // after a programmatic insert MathLive would apply "_" / "^" twice (log_2 -> \log_{_2})
        if (k === '_' || k === '^') {
          e.preventDefault(); e.stopPropagation();
          mf.executeCommand(k === '_' ? 'moveToSubscript' : 'moveToSuperscript');
          return;
        }
      }
      // 2. "{" and "}" typed in the box mean brackets (2^{-3}, x^{2/3}), not literal braces
      if (k === '{' || k === '}') {
        e.preventDefault(); e.stopPropagation();
        if (k === '}') climbToOpenBracket(model);
        mf.executeCommand(['typedText', k === '{' ? '(' : ')']);
        return;
      }
      // 3. "7! / 5!": a space before "/" would leave the fraction without a numerator
      if (k === '/') {
        const prev = model.at(model.position);
        if (prev && (prev.type === 'space' || prev.type === 'spacing' || prev.command === '\\:')) mf.executeCommand('deleteBackward');
      }
      // 4. "144/12/3" = (144/12)/3: "/" at the end of a denominator wraps the whole fraction
      const den = endOfDenominator(model);
      if (den && k === '/') {
        const frac = den.parent, after = model.offsetOf(frac);
        e.preventDefault(); e.stopPropagation();
        mf.selection = { ranges: [[model.offsetOf(frac.leftSibling), after]] };
        mf.insert('\\frac{#@}{#?}', { format: 'latex', selectionMode: 'placeholder' });
        return;
      }
      // 5. "7! / 5!": the space right after "/" is not needed in an empty denominator
      { const at = model.at(model.position);
        if (k === ' ' && emptyBox(at) && at.parent && at.parent.type === 'genfrac') { e.preventDefault(); e.stopPropagation(); return; } }
      // 6. a closing bracket
      if (k === ')') { climbToOpenBracket(model); return; }
      // "int_0^(pi/2)", "x_1^2": "^" at the end of a subscript (or "_" at the end of a power) belongs to the
      // base, not to the last character of the subscript
      if (k === '^' || k === '_') {
        const at = model.at(model.position);
        if (at && !emptyBox(at) && !at.rightSibling && at.parentBranch === (k === '^' ? 'subscript' : 'superscript') && !openBracket(at)) {
          mf.position = model.offsetOf(at.parent);
          if (k === '_') return;
          const base = model.at(model.position);
          if (!(base && Array.isArray(base.superscript) && base.superscript.some(x => x.type !== 'first'))) return;
        }
      }
      // "2^3^2": a "^" at the end of a power starts a power of the power (MathLive would drop the 3)
      if (k === '^') {
        const at = model.at(model.position);
        const hasPower = (a) => a && Array.isArray(a.superscript) && a.superscript.some(x => x.type !== 'first');
        if (at && !emptyBox(at) && ((!at.rightSibling && at.parentBranch === 'superscript') || hasPower(at))) {
          e.preventDefault(); e.stopPropagation();
          mf.insert('^{#?}', { format: 'latex', selectionMode: 'placeholder' });
          return;
        }
      }
      // 7. step out of denominators, powers, subscripts and roots, the way the question reads as text:
      //    "6/2*(1+2)", "e^x+1", "log_2(32)", "sqrt(2)*sqrt(8)", "1/2^n from ..." (a space leaves every level)
      for (let guard = 0; guard < 8; guard++) {
        const at = model.at(model.position);
        if (!at || emptyBox(at) || at.rightSibling || !at.parent || openBracket(at)) break;
        const br = at.parentBranch, pt = at.parent.type;
        const oneBracket = at.type === 'leftright' && at.leftSibling && at.leftSibling.type === 'first';
        let leave = false;
        if (pt === 'genfrac' && br === 'below') leave = /[ +\-=,*]/.test(k);
        else if (br === 'superscript') leave = /[ =,+\-]/.test(k) || (oneBracket && /[*/]/.test(k));
        else if (br === 'subscript') leave = /[ =,+\-*/(]/.test(k);
        else if (pt === 'surd' && br === 'body') leave = /[ =,]/.test(k) || (oneBracket && /[+\-*/]/.test(k));
        if (!leave) break;
        mf.position = model.offsetOf(at.parent);
      }
    } catch (err) { /* fall back to MathLive's own behaviour */ }
  }, true);
}

// The hint text in the maths box is plain text laid over the box: it shows straight away (no waiting
// for MathLive and its fonts to download) and hides as soon as the box has something in it.
function syncMfPlaceholder() {
  const mf = document.getElementById('mainExprInput'), ph = document.getElementById('mfPlaceholder');
  if (!mf || !ph) return;
  let v = '';
  try { v = (customElements.get('math-field') && typeof mf.getValue === 'function') ? mf.getValue('latex') : mf.textContent; } catch (e) { v = mf.textContent || ''; }
  ph.classList.toggle('is-hidden', !!String(v || '').trim());
}
window.syncMfPlaceholder = syncMfPlaceholder;
function setupMfPlaceholder() {
  const mf = document.getElementById('mainExprInput');
  if (!mf) return;
  ['input', 'change', 'focusin', 'focusout', 'keyup', 'selection-change'].forEach(ev => mf.addEventListener(ev, () => setTimeout(syncMfPlaceholder, 0)));
  // values set from code (saved links, history, /solve pages, New Query) are caught here
  setInterval(() => { if (!document.hidden) syncMfPlaceholder(); }, 700);
  customElements.whenDefined('math-field').then(() => setTimeout(syncMfPlaceholder, 0));
  syncMfPlaceholder();
}

function getMathInputValue() {
  const mf = document.getElementById('mainExprInput');
  if (!mf) return '';
  let val = '';
  if (typeof mf.getValue === 'function') {
    val = mf.getValue('latex');
  }
  if (!val && mf.value !== undefined && mf.value !== '') {
    val = mf.value;
  }
  if (!val) {
    val = mf.innerText || mf.textContent || '';
  }
  // "pi" typed as the last word (nothing after it turned it into the symbol yet)
  return (val || '').trim().replace(/(^|[^a-zA-Z\\])pi(?![a-zA-Z])/g, '$1\\pi ').trim();
}

async function handleCalculate() {
  const calcBtn = document.getElementById('btnCalculate');
  let originalHtml = '<i class="fa-solid fa-paper-plane"></i> <span>Calculate</span>';
  
  let payload = {};
  if (currentMode === 'proportion') {
    payload = {
      a: document.getElementById('propA').value,
      b: document.getElementById('propB').value,
      c: document.getElementById('propC').value,
      d: document.getElementById('propD').value
    };
  } else if (currentMode === 'age') {
    payload = { dob: document.getElementById('dobInput').value };
  } else if (currentMode === 'acdc') {
    payload = {
      voltage: document.getElementById('acdcVoltage').value,
      conversionType: document.getElementById('acdcConversion').value,
      rectifierType: document.getElementById('acdcRectifier').value
    };
  } else if (currentMode === 'quadratic') {
    payload = { a: document.getElementById('quadA').value, b: document.getElementById('quadB').value, c: document.getElementById('quadC').value };
    if (!String(payload.a).trim() && !String(payload.b).trim()) {
      showToast("Input Required", "Please enter the coefficients a, b and c.", "warning");
      return;
    }
  } else if (currentMode === 'lcm' || currentMode === 'gcf') {
    payload = { numbers: document.getElementById('numbersInput').value };
    if (!String(payload.numbers).trim()) {
      showToast("Input Required", "Please enter two or more whole numbers, e.g. 12, 18, 30.", "warning");
      return;
    }
  } else if (currentMode === 'matrix') {
    const op = document.getElementById('matrixOp').value;
    payload = { op, a: mxRead('a'), k: document.getElementById('matrixK').value, n: document.getElementById('matrixN').value };
    if (MX_TWO_OPS.includes(op)) payload.b = mxRead('b');
  } else if (currentMode === 'weight') {
    payload = { dir: wtDir(), value: document.getElementById('wtValue').value, oz: wtDir() === 'lb2kg' ? document.getElementById('wtOz').value : '' };
    if (!String(payload.value).trim() && !String(payload.oz).trim()) {
      showToast("Input Required", wtDir() === 'kg2lb' ? "Enter the weight in kilograms, e.g. 70." : "Enter the weight in pounds, e.g. 150.", "warning");
      return;
    }
  } else if (currentMode === 'autoloan') {
    payload = autoLoanPayload();
    if (!String(payload.mode === 'price' ? payload.price : payload.payment).trim()) {
      showToast("Input Required", payload.mode === 'price' ? "Enter the price of the car." : "Enter the monthly payment you can afford.", "warning");
      return;
    }
  } else if (currentMode === 'bac') {
    payload = bacPayload();
    if (!String(payload.weight).trim()) { showToast("Input Required", "Enter your body weight.", "warning"); return; }
  } else if (currentMode === 'pipe') {
    payload = pipePayload();
    const need = payload.mode === 'nps' ? [] : [['od', 'outside diameter'], [payload.mode === 'id' ? 'id' : 'wall', payload.mode === 'id' ? 'inside diameter' : 'wall thickness']];
    need.push(['L', 'length']);
    const miss = need.find(([k]) => !String(payload[k].v).trim());
    if (miss) { showToast("Input Required", `Enter the ${miss[1]}.`, "warning"); return; }
  } else if (currentMode === 'steel') {
    payload = steelPayload();
    const missing = Object.keys(payload.dims).find(k => !String(payload.dims[k].v).trim());
    if (missing) {
      showToast("Input Required", `Enter the ${STEEL_SHAPES[payload.shape].labels[missing].toLowerCase()}.`, "warning");
      return;
    }
  } else if (currentMode === 'degree') {
    payload = degreePayload();
    if (!payload.year2.concat(payload.year3).some(m => m.mark)) {
      showToast("Input Required", "Enter the mark (%) of at least one module.", "warning");
      return;
    }
  } else if (currentMode === 'gpa') {
    payload = gpaPayload();
    if (!payload.courses.some(c => c.credits || c.grade)) {
      showToast("Input Required", "Enter the credit hours and grade of at least one course.", "warning");
      return;
    }
  } else if (currentMode === 'percentage') {
    payload = { mode: document.getElementById('percentMode').value, x: document.getElementById('percentX').value, y: document.getElementById('percentY').value };
    if (!String(payload.x).trim() || !String(payload.y).trim()) {
      showToast("Input Required", "Please fill in both numbers.", "warning");
      return;
    }
  } else {
    const expr = getMathInputValue();
    if (!expr) {
      showToast("Input Required", "Please enter a mathematical expression.", "warning");
      return;
    }
    payload = { query: expr };
  }

  // Set loading state
  if (calcBtn) {
    calcBtn.disabled = true;
    calcBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Solving...</span>';
  }

  try {
    const res = await fetch('/api/solve', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ type: currentMode, payload })
    });
    
    const data = await res.json();
    
    if (res.ok && data.success && data.steps) {
      if (currentMode === 'expression' && payload.query && (location.pathname === '/' || location.pathname === '/solve')) {
        try { history.replaceState(history.state, '', '/solve?q=' + encodeURIComponent(payload.query)); } catch (e) {}
        const h1 = document.getElementById('dynamicCalcHeading'), sub = document.getElementById('dynamicCalcSubheading');
        if (h1 && h1.textContent === 'Step-by-Step Solution' && sub) sub.textContent = 'Question: ' + payload.query;
      }
      // a question read from a photo that the solver cannot use: leave it in the box to edit, no error
      const viaPhoto = !!(window.PhotoSolve && window.PhotoSolve.takeFromPhoto && window.PhotoSolve.takeFromPhoto());
      if (viaPhoto && /Try writing|could not|Unable to solve|Please type/i.test(String(data.answer || ''))) {
        showToast('Check the question', 'Edit anything that looks different from your photo, then press Calculate.', 'info');
        try { document.getElementById('mainExprInput')?.focus(); } catch (e) {}
        return;
      }
      // a question read from a photo keeps its photo (shown with the solution and in Recents)
      const photo = (EXPRESSION_MODES.includes(currentMode) && window.PhotoSolve) ? window.PhotoSolve.current() : null;
      renderResult(data.answer, data.steps, photo);
      saveLocalRecent({
        image: photo ? photo.thumb : undefined,
        id: data.id || Date.now(),
        type: currentMode,
        title: data.title || '',
        query: EXPRESSION_MODES.includes(currentMode) ? payload.query : (data.title || ''),
        answer: data.answer,
        steps: data.steps,
        created_at: new Date().toISOString()
      });
      loadHistory();
    } else if (window.PhotoSolve && window.PhotoSolve.takeFromPhoto && window.PhotoSolve.takeFromPhoto()) {
      showToast('Check the question', 'Edit anything that looks different from your photo, then press Calculate.', 'info');
    } else {
      if (data.offline) showToast("You're Offline", data.error, "warning");
      else showToast("Solver Error", data.error || "Unable to solve this expression.", "error");
    }
  } catch (err) {
    console.error("Calculate Error:", err);
    if (!navigator.onLine) showToast("You're Offline", "Solving needs an internet connection. Your saved pages and recent history still work.", "warning");
    else showToast("Connection Problem", "The server didn't respond. Please try again in a moment.", "error");
  } finally {
    if (calcBtn) {
      calcBtn.disabled = false;
      calcBtn.innerHTML = originalHtml;
    }
  }
}

window.handleCalculate = handleCalculate;

// Renders a step label. Text inside $...$ is drawn as math; if there are no $ signs
// but the label contains LaTeX commands (like \\frac or \\Delta), the part from the
// first command onward is drawn as math. Everything else is plain text.
function renderLabel(el, text) {
  el.textContent = '';
  const addText = (t) => { if (t) el.appendChild(document.createTextNode(t)); };
  const addMath = (m) => {
    const span = document.createElement('span');
    span.className = 'step-inline-math';
    try {
      katex.render(m, span, { throwOnError: false, displayMode: false });
    } catch (e) {
      span.textContent = m;
    }
    el.appendChild(span);
  };
  if (!window.katex) { addText(text.replace(/\$/g, '')); return; }

  if (text.includes('$')) {
    text.split('$').forEach((part, i) => (i % 2 ? addMath(part) : addText(part)));
    return;
  }
  const cmd = text.search(/\\[a-zA-Z]+/);
  if (cmd !== -1) {
    // start the math at the beginning of the word/expression that holds the command
    let start = cmd;
    while (start > 0 && !/[\s:(]/.test(text[start - 1])) start--;
    let tail = text.slice(start);
    const trailing = tail.match(/[:.]\s*$/);
    if (trailing) tail = tail.slice(0, -trailing[0].length);
    addText(text.slice(0, start));
    addMath(tail);
    if (trailing) addText(trailing[0]);
    return;
  }
  addText(text);
}

function renderResult(answer, steps, photo) {
  window.__lastResult = { answer, steps }; // used by Copy
  if (window.PhotoSolve) window.PhotoSolve.showInResult(photo || null);
  const card = document.getElementById('resultCard');
  card.classList.remove('hidden');
  const bigAnswer = document.getElementById('bigAnswerBox');

  // Render bottom final answer as vertical fraction
  // answers with several parts ("\pi_1 = ...;\quad H_0 = ...") go on separate lines instead of running off the box
  if (typeof answer === 'string' && answer.includes(';\\quad')) {
    answer = '\\begin{gathered}' + answer.split(/;\\quad\s*/).join(' \\\\ ') + '\\end{gathered}';
  }
  bigAnswer.classList.toggle('long-answer', typeof answer === 'string' && answer.length > 90);
  try {
    if (window.katex && (answer.indexOf('\\') !== -1 || answer.indexOf('/') !== -1 || answer.indexOf('^') !== -1 || answer.indexOf('=') !== -1)) {
      katex.render(answer, bigAnswer, { throwOnError: false, displayMode: true });
    } else {
      bigAnswer.textContent = answer;
    }
  } catch (e) {
    bigAnswer.textContent = answer;
  }

  const intro = document.getElementById('solutionIntro');
  if (intro) intro.textContent = (steps.length === 1 || currentMode === 'autoloan' || currentMode === 'bac') ? 'How it is worked out:' : "Let's solve it step by step:";
  const stepsBox = document.getElementById('katexStepsList');
  stepsBox.innerHTML = '';

  steps.forEach(s => {
    const row = document.createElement('div');
    row.className = 'step-row';

    const label = document.createElement('div');
    label.className = 'step-title';

    renderLabel(label, s.label || '');

    row.appendChild(label);

    if (s.katex && s.katex.trim() !== '') {
      const mathDiv = document.createElement('div');
      mathDiv.className = 'step-math';
      row.appendChild(mathDiv);
      try {
        katex.render(s.katex, mathDiv, { throwOnError: false, displayMode: true });
      } catch (e) {
        mathDiv.textContent = s.katex;
      }
    }

    stepsBox.appendChild(row);
  });

  card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ===================================================
   RECENT HISTORY
   Every result is kept in this browser (localStorage), so recent
   history always shows — even when signed out or if the server's
   storage is unavailable. When signed in, the server copy (synced
   across devices) is merged in. Each signed-in user has a separate
   local list, which is deleted on logout.
   =================================================== */
const MAX_LOCAL_RECENTS = 100;

function recentsKey() {
  return currentUser && currentUser.email
    ? 'allmath_recent_user_' + currentUser.email.toLowerCase()
    : 'allmath_recent_guest';
}

function readLocalRecents(key = recentsKey()) {
  try {
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function saveLocalRecent(entry) {
  const key = recentsKey();
  const q = String(entry.query || entry.title || '').trim().toLowerCase();
  let list = readLocalRecents(key).filter(x => String(x.query || x.title || '').trim().toLowerCase() !== q);
  list.unshift(entry);
  list = list.slice(0, MAX_LOCAL_RECENTS);
  // photos take space: only the newest few entries keep theirs
  let photos = 0;
  list = list.map(x => (x.image && ++photos > 15) ? { ...x, image: undefined } : x);
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (e) {
    // Storage full: keep fewer items
    try { localStorage.setItem(key, JSON.stringify(list.slice(0, 10))); } catch (e2) {}
  }
}

function clearLocalRecents(key = recentsKey()) {
  try { localStorage.removeItem(key); } catch (e) {}
}

// Merge server + local lists: newest first, no duplicate questions
function mergeRecents(serverList, localList) {
  const seen = new Set();
  // photos are kept only in this browser: give them to the matching server entry
  const photoOf = new Map();
  localList.forEach(x => { if (x.image) photoOf.set(String(x.query || x.title || '').trim().toLowerCase(), x.image); });
  serverList = serverList.map(x => {
    const img = !x.image && photoOf.get(String(x.query || x.title || '').trim().toLowerCase());
    return img ? { ...x, image: img } : x;
  });
  return [...serverList, ...localList]
    .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')))
    .filter(item => {
      const k = String(item.query || item.title || '').trim().toLowerCase();
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, MAX_LOCAL_RECENTS);
}

// Adds a fade at the bottom of the recents list while more items are hidden below
function updateHistoryFade() {
  const sec = document.querySelector('.history-section');
  if (!sec) return;
  if (!sec.dataset.fadeListener) {
    sec.dataset.fadeListener = '1';
    sec.addEventListener('scroll', updateHistoryFade, { passive: true });
    window.addEventListener('resize', updateHistoryFade);
  }
  // read the sizes in the next frame, so this never forces an extra layout while the page is loading
  if (sec.__fadePending) return;
  sec.__fadePending = true;
  // (after the frame has been drawn: layout is then already done, so reading sizes costs nothing)
  requestAnimationFrame(() => setTimeout(() => {
    sec.__fadePending = false;
    sec.classList.toggle('more-below', sec.scrollTop + sec.clientHeight < sec.scrollHeight - 4);
  }));
}

function renderHistoryList(items) {
  const list = document.getElementById('historyList');
  if (!list) return;
  setTimeout(updateHistoryFade, 0);
  list.innerHTML = '';
  const counter = document.getElementById('historyCount');
  if (counter) counter.textContent = items.length ? `(${items.length})` : '';

  if (!items.length) {
    list.innerHTML = `
      <div class="no-history">
        <i class="fa-regular fa-comments empty-icon"></i>
        <p>No History Found</p>
      </div>`;
    return;
  }

  items.forEach(item => {
    const el = document.createElement('div');
    el.className = 'history-item';
    const mathDisplay = String(item.query || item.title || '');
    el.innerHTML = `
      <span class="hist-label" style="display:flex; align-items:center; gap:8px; overflow:hidden;">
        <i class="fa-solid fa-calculator" style="flex-shrink:0;"></i>
        <span class="hist-math-target" style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:180px;"></span>
      </span>
      <i class="fa-solid fa-chevron-right" style="font-size: 11px; color:#9ca3af; flex-shrink:0;"></i>
    `;
    const target = el.querySelector('.hist-math-target');
    // calculator entries ("Proportion: 2/4 = 5/x", "AC/DC: 230V ...") are plain text, not LaTeX
    const isToolEntry = (item.type && !EXPRESSION_MODES.includes(item.type) && item.type !== 'math') ||
      /^(AC\/DC|Proportion|Age|Quadratic|LCM|GCF|Percentage)\b/.test(mathDisplay);
    const looksLikeMath = !isToolEntry && /[\\^\/]/.test(mathDisplay) && !/[a-zA-Z]{6,}\s/.test(mathDisplay) && mathDisplay.length < 120;
    try {
      if (window.katex && looksLikeMath) {
        katex.render(mathDisplay, target, { throwOnError: false, displayMode: false });
      } else {
        target.textContent = item.title || mathDisplay;
      }
    } catch (e) {
      target.textContent = item.title || mathDisplay;
    }
    el.title = mathDisplay.slice(0, 200);

    el.onclick = async () => {
      const calcPaths = routesApi().CALC_PATHS;
      const mode = (item.type && item.type !== 'math') ? item.type : 'expression';
      if (!document.getElementById('sectionHome')) {
        setPending({ result: { answer: item.answer, steps: item.steps, image: item.image } });
        window.location.href = calcPaths[mode] || '/';
        return;
      }
      await navigateTo(calcPaths[mode] || '/', { scroll: false });
      if (Array.isArray(item.steps)) renderResult(item.answer || '', item.steps, item.image ? { thumb: item.image } : null);
      closeMobileSidebar();
    };

    list.appendChild(el);
  });
}

async function loadHistory() {
  const localList = readLocalRecents();
  // Show the local list straight away, then add the server copy if signed in
  renderHistoryList(mergeRecents([], localList));

  if (!currentUser || !authToken) return;
  try {
    const res = await fetch('/api/history', { headers: authHeaders() });
    if (res.status === 401) {
      // Login expired: sign out quietly but keep their saved recents for next sign-in
      clearSession(true);
      renderHistoryList(mergeRecents([], readLocalRecents()));
      return;
    }
    const data = await res.json();
    if (data.success && Array.isArray(data.history)) {
      renderHistoryList(mergeRecents(data.history, readLocalRecents()));
    }
  } catch (err) {
    console.warn('Server history unavailable, showing local recents only');
  }
}

async function clearAllHistory() {
  if (!confirm("Are you sure you want to clear all history?")) return;
  clearLocalRecents();
  if (currentUser && authToken) {
    try {
      const res = await fetch('/api/history', { method: 'DELETE', headers: authHeaders() });
      const data = await res.json();
      if (!data.success) showToast("Could Not Clear", data.error || "Please try again.", "error");
    } catch (e) {
      showToast("Connection Error", "Could not reach the server.", "error");
    }
  }
  loadHistory();
  document.getElementById('resultCard').classList.add('hidden');
}

function downloadResultPDF() {
  const resultCard = document.getElementById('resultCard');
  if (!resultCard || resultCard.classList.contains('hidden')) {
    showToast("No Result", "Please solve a question first.", "warning");
    return;
  }

  const opt = {
    margin: [10, 10, 10, 10],
    filename: 'AllMath-Calculation-Result.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  // html2pdf is large (~900 KB), so it is only downloaded the first time someone presses PDF
  const run = () => {
    html2pdf().set(opt).from(resultCard).save();
    showToast("PDF Export", "Your PDF is being downloaded...", "success");
  };
  if (window.html2pdf) { run(); return; }
  showToast("PDF Export", "Preparing your PDF...", "info");
  const sc = document.createElement('script');
  sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
  sc.onload = () => (window.html2pdf ? run() : window.print());
  sc.onerror = () => window.print();
  document.head.appendChild(sc);
}

// Turn LaTeX into readable plain text for copying, e.g. \frac{1}{2} -> (1)/(2), \sqrt{2} -> √(2)
function latexToText(tex) {
  let t = String(tex || '');
  const unwrap = (cmd, fn) => {
    for (let guard = 0; guard < 50; guard++) {
      const i = t.indexOf(cmd + '{');
      if (i === -1) break;
      let depth = 0, j = i + cmd.length;
      const args = [];
      let k = j;
      for (let n = 0; n < fn.length; n++) {
        if (t[k] !== '{') break;
        depth = 0; let e = k;
        for (; e < t.length; e++) { if (t[e] === '{') depth++; else if (t[e] === '}') { depth--; if (depth === 0) break; } }
        args.push(t.slice(k + 1, e)); k = e + 1;
      }
      if (args.length !== fn.length) break;
      t = t.slice(0, i) + fn(...args) + t.slice(k);
    }
  };
  t = t.replace(/\\left|\\right|\\displaystyle|\\!|\\big|\\Big/g, '');
  unwrap('\\mathbf', (a) => a); unwrap('\\text', (a) => a); unwrap('\\mathrm', (a) => a); unwrap('\\operatorname', (a) => a); unwrap('\\mathbb', (a) => a);
  unwrap('\\cancel', (a) => a);
  const wrap = (a) => (/^[A-Za-z0-9.πλαβθ√_]+$/.test(a.trim()) ? a.trim() : `(${a.trim()})`); // brackets only when needed
  unwrap('\\sqrt', (a) => `√${wrap(a)}`);
  unwrap('\\frac', (a, b) => `${wrap(a)}/${wrap(b)}`); unwrap('\\dfrac', (a, b) => `${wrap(a)}/${wrap(b)}`); unwrap('\\tfrac', (a, b) => `${wrap(a)}/${wrap(b)}`);
  const sym = { '\\cdot': '·', '\\times': '×', '\\div': '÷', '\\pm': '±', '\\mp': '∓', '\\pi': 'π', '\\infty': '∞', '\\neq': '≠', '\\le': '≤', '\\ge': '≥', '\\leq': '≤', '\\geq': '≥', '\\approx': '≈', '\\Rightarrow': '⇒', '\\implies': '⇒', '\\iff': '⇔', '\\to': '→', '\\in': '∈', '\\lambda': 'λ', '\\alpha': 'α', '\\beta': 'β', '\\theta': 'θ', '\\Delta': 'Δ', '\\int': '∫', '\\iint': '∬', '\\oint': '∮', '\\sum': 'Σ', '\\partial': '∂', '\\varepsilon': 'ε', '\\mathbb{R}': 'ℝ', '\\ln': 'ln', '\\sin': 'sin', '\\cos': 'cos', '\\tan': 'tan', '\\log': 'log', '\\lim': 'lim', '\\checkmark': '✓', '\\blacksquare': '∎' };
  Object.keys(sym).sort((x, y) => y.length - x.length).forEach(k => { t = t.split(k).join(sym[k]); });
  t = t.replace(/\\(quad|qquad|,|;|:|\s)/g, ' ')
    .replace(/\\\\/g, '\n').replace(/&/g, '')
    .replace(/\\begin\{[a-z]*\}|\\end\{[a-z]*\}/g, '')
    .replace(/\^\{([^{}]*)\}/g, (m, e) => (e.length > 1 ? `^(${e})` : `^${e}`)).replace(/_\{([^{}]*)\}/g, (m, e) => (e.length > 1 ? `_(${e})` : `_${e}`))
    .replace(/\\[a-zA-Z]+/g, '').replace(/[{}]/g, '').replace(/\$/g, '')
    .replace(/[ \t]+/g, ' ').trim();
  return t;
}

function copyResult() {
  const res = window.__lastResult;
  if (!res || !res.answer) {
    showToast("Empty Result", "There is no result to copy yet.", "warning");
    return;
  }
  const answer = latexToText(res.answer);
  let fullText = `AllMath Solution\nAnswer: ${answer}\n\nStep-by-Step Breakdown:\n`;
  (res.steps || []).forEach((st) => {
    const label = latexToText(st.label || '');
    const math = latexToText(st.katex || '');
    fullText += `${label}${math ? ' ' + math : ''}\n`;
  });

  navigator.clipboard.writeText(fullText).then(() => {
    showToast("Copied!", "The answer and all steps were copied.", "success");
  }).catch(() => {
    navigator.clipboard.writeText(answer);
    showToast("Copied!", "The answer was copied.", "success");
  });
}

// --- Long Press Custom Paste Pop-up (Blue Theme, Paste Only, No Prompt) ---
function setupLongPressPastePopup() {
  const mf = document.getElementById('mainExprInput');
  const popup = document.getElementById('mathPastePopup');
  const btnPopupPaste = document.getElementById('btnPopupPasteAction');
  if (!mf || !popup || !btnPopupPaste) return;

  let pressTimer = null;
  let touchStartPos = { x: 0, y: 0 };

  function hidePopup() {
    popup.classList.add('hidden');
  }

  function showPopup(x, y) {
    popup.style.left = `${Math.max(60, Math.min(window.innerWidth - 60, x))}px`;
    popup.style.top = `${Math.max(40, y - 12)}px`;
    popup.classList.remove('hidden');
  }

  // Handle clicking "Paste" inside the pop-up (Direct paste without prompt)
  btnPopupPaste.addEventListener('click', async (e) => {
    e.stopPropagation();
    hidePopup();
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text && text.trim().length > 0) {
          insertPastedText(text);
          return;
        }
      }
    } catch (err) {
      console.warn('Clipboard readText failed or denied:', err);
    }

    // Direct clipboard fallback using hidden textarea
    try {
      const textarea = document.createElement('textarea');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      const successful = document.execCommand('paste');
      document.body.removeChild(textarea);
      if (successful && textarea.value) {
        insertPastedText(textarea.value);
      }
    } catch (ex) {
      console.warn('execCommand paste failed:', ex);
    }
  });

  // Touch handlers for mobile long-press detection
  mf.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchStartPos = { x: touch.clientX, y: touch.clientY };

    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      showPopup(touchStartPos.x, touchStartPos.y);
    }, 450); // 450ms long press threshold
  }, { passive: true });

  mf.addEventListener('touchmove', (e) => {
    if (!pressTimer || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const diffX = Math.abs(touch.clientX - touchStartPos.x);
    const diffY = Math.abs(touch.clientY - touchStartPos.y);
    if (diffX > 10 || diffY > 10) {
      clearTimeout(pressTimer);
      pressTimer = null;
    }
  }, { passive: true });

  mf.addEventListener('touchend', () => {
    clearTimeout(pressTimer);
    pressTimer = null;
  }, { passive: true });

  // Suppress native context menu & selection menu entirely so only our custom paste popup shows
  mf.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const x = e.clientX || touchStartPos.x || (window.innerWidth / 2);
    const y = e.clientY || touchStartPos.y || 150;
    showPopup(x, y);
  });

  // Dismiss pop-up on tap outside
  document.addEventListener('click', (e) => {
    if (!popup.contains(e.target)) {
      hidePopup();
    }
  });
}
