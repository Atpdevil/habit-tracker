(() => {
  'use strict';

  const STORAGE_BACKUP_KEY = 'habit_tracker_book_backup_v1';
  const SVG_UNIT = 24; // Logical viewBox units per grid square
  const WIN_LINES = 8;

  const DEFAULT_HEADINGS = {
    moments: 'Memorable Moments',
    wins: 'Monthly Wins',
    stats: 'Month Snapshot',
    notes: 'Notes & Reflection',
    habits: 'Habits'
  };

  const FONT_OPTIONS = [
    { id: 'handwritten', label: 'Patrick Hand', desc: 'Neat Journal Hand', family: "'Patrick Hand', cursive" },
    { id: 'caveat', label: 'Caveat', desc: 'Expressive Brush Script', family: "'Caveat', cursive" },
    { id: 'kalam', label: 'Kalam', desc: 'Fountain Pen Script', family: "'Kalam', cursive" },
    { id: 'indie', label: 'Indie Flower', desc: 'Casual Marker Print', family: "'Indie Flower', cursive" },
    { id: 'architect', label: 'Architects Daughter', desc: 'Drafting Block Hand', family: "'Architects Daughter', cursive" },
    { id: 'shadows', label: 'Shadows Into Light', desc: 'Tall Slim Script', family: "'Shadows Into Light', cursive" },
    { id: 'mono', label: 'JetBrains Mono', desc: 'Ledger Monospace', family: "'JetBrains Mono', monospace" },
    { id: 'clean', label: 'Inter', desc: 'Crisp Modern Sans', family: "'Inter', sans-serif" }
  ];

  const INK_OPTIONS = [
    { id: 'charcoal', label: 'Charcoal', swatch: '#22201e' },
    { id: 'navy', label: 'Navy', swatch: '#134287' },
    { id: 'sepia', label: 'Espresso', swatch: '#6b3a1e' },
    { id: 'forest', label: 'Forest', swatch: '#15633c' },
    { id: 'burgundy', label: 'Burgundy', swatch: '#8f1d41' },
    { id: 'cobalt', label: 'Cobalt', swatch: '#105bc7' },
    { id: 'violet', label: 'Amethyst', swatch: '#642cb3' },
    { id: 'graphite', label: 'Graphite', swatch: '#5e6169' }
  ];

  const PEN_MODELS = [
    { id: 'matte-black', label: 'Matte Black', defaultInk: 'charcoal', preview: 'linear-gradient(180deg,#2d2d31,#141416)' },
    { id: 'brass-gold', label: 'Brushed Brass', defaultInk: 'sepia', preview: 'linear-gradient(180deg,#e1c06c,#8b6d2d)' },
    { id: 'silver-chrome', label: 'Steel Chrome', defaultInk: 'cobalt', preview: 'linear-gradient(180deg,#d8dde6,#7a7f87)' },
    { id: 'wooden-pencil', label: 'Cedar Pencil', defaultInk: 'graphite', preview: 'linear-gradient(180deg,#e89ca2 0 25%,#d89248 25% 100%)' },
    { id: 'navy-lacquer', label: 'Navy & Gold', defaultInk: 'navy', preview: 'linear-gradient(180deg,#2b4a7a,#13223b)' },
    { id: 'sakura-pastel', label: 'Coral Gel', defaultInk: 'burgundy', preview: 'linear-gradient(180deg,#e07c86,#9e4650)' }
  ];

  const BOOK_THEMES = [
    { id: 'classic-walnut', label: 'Classic Cream & Walnut', cover: '#23201d', paper: '#f6f0e2' },
    { id: 'midnight-slate', label: 'Midnight Dark Journal', cover: '#121316', paper: '#1d2026' },
    { id: 'sage-linen', label: 'Botanical Sage Linen', cover: '#445746', paper: '#f6f4ea' },
    { id: 'rosewood-blush', label: 'Blush Linen & Rose', cover: '#744d54', paper: '#fbf4f1' },
    { id: 'blueprint-studio', label: 'Blueprint Studio Pad', cover: '#273445', paper: '#eef5fc' },
    { id: 'kraft-vintage', label: 'Vintage Kraft & Brass', cover: '#523522', paper: '#e7d5b7' }
  ];

  const GRID_STYLES = [
    { id: 'square', label: 'Classic Square Grid' },
    { id: 'major-5', label: '5×5 Engineer Grid' },
    { id: 'dots', label: 'Bullet Journal Dot Grid' },
    { id: 'minimal', label: 'Minimal Light Grid' }
  ];

  const DEFAULT_JOURNAL = {
    version: 1,
    habits: [
      { id: 'h-exercise', name: 'Exercise', gapAfter: false },
      { id: 'h-water', name: 'Drink Water', gapAfter: false },
      { id: 'h-journal', name: 'Journaling', gapAfter: false },
      { id: 'h-med', name: 'Morning Med', gapAfter: true },
      { id: 'h-nophone', name: 'No Phone 1h', gapAfter: false },
      { id: 'h-nosugar', name: 'No Sugar', gapAfter: false },
      { id: 'h-read', name: 'Read', gapAfter: false },
      { id: 'h-plan', name: 'Daily Plan', gapAfter: true },
      { id: 'h-floss', name: 'Floss', gapAfter: false }
    ],
    graphConfig: {
      title: 'Sleep (hrs)',
      min: 4,
      max: 9,
      step: 0.5
    },
    headings: { ...DEFAULT_HEADINGS },
    preferences: {
      fontStyle: 'handwritten',
      tickStyle: 'hatch',
      inkColor: 'charcoal',
      penModel: 'matte-black',
      penWeight: 'medium',
      bookTheme: 'classic-walnut',
      gridStyle: 'square'
    },
    months: {}
  };

  // Subtle variations of hand-drawn ink shading inside a 24x24 square
  const HATCH_PATHS = [
    'M4 19 L19 4 M4 12 L12 4 M11 20 L20 11 M5 6 L18 19 M4 15 L15 4 M9 20 L20 9',
    'M5 20 L20 5 M4 14 L14 4 M12 20 L20 12 M4 8 L16 20 M6 4 L20 18',
    'M4 18 L18 4 M4 11 L11 4 M10 20 L20 10 M5 5 L19 19 M4 16 L16 4',
    'M5 19 L19 5 M4 13 L13 4 M12 19 L19 12 M6 6 L18 18 M8 20 L20 8'
  ];

  const MIN_ZOOM = 0.7;
  const MAX_ZOOM = 2.6;

  const state = {
    journal: structuredClone(DEFAULT_JOURNAL),
    currentMonth: getTodayMonthKey(),
    pickerYear: Number(getTodayMonthKey().slice(0, 4)),
    penMode: 'done', // 'done' | 'missed'
    userZoom: 1,
    zoomTimer: null,
    isRotated90: false,
    serverMode: true,
    cloudUser: null,
    isSignUpMode: false,
    sessionPrefix: Math.random().toString(36).slice(2, 10),
    writeSeq: 0,
    lastClientWriteId: null,
    saveTimer: null,
    saveInFlight: false,
    savePending: false,
    cloudSaveInFlight: false,
    cloudSavePending: false,
    lastSyncedAt: 0,
    lastCloudError: '',
    pendingRemoteJournal: null,
    demoActive: false,
    demoSavedState: null,
    hoveredDay: null
  };

  let pendingHabitTap = null;

  // Cached DOM references
  const els = {
    deskBar: document.querySelector('.desk-bar'),
    deskStage: document.querySelector('.desk-stage'),
    deskHint: document.querySelector('.desk-hint'),
    bookScrollWrap: document.getElementById('book-scroll-wrap'),
    bookStageBox: document.getElementById('book-stage-box'),
    leftGrid: document.getElementById('left-page-grid'),
    rightGrid: document.getElementById('right-page-grid'),
    bookCover: document.getElementById('book-cover'),
    monthPickerBtn: document.getElementById('month-picker-btn'),
    monthPickerLabel: document.getElementById('month-picker-label'),
    monthPopover: document.getElementById('month-popover'),
    btnMpPrevYear: document.getElementById('btn-mp-prev-year'),
    mpYearLabel: document.getElementById('mp-year-label'),
    btnMpNextYear: document.getElementById('btn-mp-next-year'),
    mpMonthGrid: document.getElementById('mp-month-grid'),
    btnMpThisMonth: document.getElementById('btn-mp-this-month'),
    btnMpClose: document.getElementById('btn-mp-close'),
    btnPrevMonth: document.getElementById('btn-prev-month'),
    btnNextMonth: document.getElementById('btn-next-month'),
    btnToday: document.getElementById('btn-today'),
    btnModeDone: document.getElementById('btn-mode-done'),
    btnModeMissed: document.getElementById('btn-mode-missed'),
    btnHabits: document.getElementById('btn-habits'),
    btnGraphSettings: document.getElementById('btn-graph-settings'),
    btnStyle: document.getElementById('btn-style'),
    toolbarInkDot: document.getElementById('toolbar-ink-dot'),
    deskPen: document.getElementById('desk-pen'),
    btnDemo: document.getElementById('btn-demo'),
    btnBackup: document.getElementById('btn-backup'),
    btnAuth: document.getElementById('btn-auth'),
    btnAuthMobile: document.getElementById('btn-auth-mobile'),
    cloudErrorBanner: document.getElementById('cloud-error-banner'),
    cloudErrorText: document.getElementById('cloud-error-text'),
    btnCloudRetry: document.getElementById('btn-cloud-retry'),
    btnCloudDismiss: document.getElementById('btn-cloud-dismiss'),
    modalAuth: document.getElementById('modal-auth'),
    btnAuthSkip: document.getElementById('btn-auth-skip'),
    authSignedOut: document.getElementById('auth-signed-out'),
    authSignedIn: document.getElementById('auth-signed-in'),
    btnGoogleSignin: document.getElementById('btn-google-signin'),
    emailAuthForm: document.getElementById('email-auth-form'),
    authEmailInput: document.getElementById('auth-email-input'),
    authPasswordInput: document.getElementById('auth-password-input'),
    btnEmailSubmit: document.getElementById('btn-email-submit'),
    btnEmailToggle: document.getElementById('btn-email-toggle'),
    btnResetPassword: document.getElementById('btn-reset-password'),
    accountDisplayName: document.getElementById('account-display-name'),
    accountEmail: document.getElementById('account-email'),
    btnSyncNow: document.getElementById('btn-sync-now'),
    btnSignout: document.getElementById('btn-signout'),
    authFeedback: document.getElementById('auth-feedback'),
    saveStatus: document.getElementById('save-status'),
    saveStatusMobile: document.getElementById('save-status-mobile'),
    saveStatusText: document.getElementById('save-status-text'),
    welcomeTip: document.getElementById('welcome-tip'),
    btnTipDemo: document.getElementById('btn-tip-demo'),
    btnTipDismiss: document.getElementById('btn-tip-dismiss'),
    graphTooltip: document.getElementById('graph-tooltip'),
    // Modals
    modalHabits: document.getElementById('modal-habits'),
    addHabitForm: document.getElementById('add-habit-form'),
    newHabitName: document.getElementById('new-habit-name'),
    habitManagerList: document.getElementById('habit-manager-list'),
    modalGraph: document.getElementById('modal-graph'),
    graphSettingsForm: document.getElementById('graph-settings-form'),
    graphTitleInput: document.getElementById('graph-title-input'),
    graphMinInput: document.getElementById('graph-min-input'),
    graphMaxInput: document.getElementById('graph-max-input'),
    graphStepInput: document.getElementById('graph-step-input'),
    modalStyle: document.getElementById('modal-style'),
    penModelGrid: document.getElementById('pen-model-grid'),
    inkColorGrid: document.getElementById('ink-color-grid'),
    prefWeight: document.getElementById('pref-weight'),
    prefTick: document.getElementById('pref-tick'),
    fontOptionGrid: document.getElementById('font-option-grid'),
    bookThemeGrid: document.getElementById('book-theme-grid'),
    gridStyleGrid: document.getElementById('grid-style-grid'),
    headingInputMoments: document.getElementById('heading-input-moments'),
    headingInputWins: document.getElementById('heading-input-wins'),
    headingInputStats: document.getElementById('heading-input-stats'),
    headingInputNotes: document.getElementById('heading-input-notes'),
    headingInputHabits: document.getElementById('heading-input-habits'),
    headingInputGraph: document.getElementById('heading-input-graph'),
    headingInputMonth: document.getElementById('heading-input-month'),
    btnResetHeadings: document.getElementById('btn-reset-headings'),
    modalBackup: document.getElementById('modal-backup'),
    btnExportJson: document.getElementById('btn-export-json'),
    inputImportJson: document.getElementById('input-import-json'),
    btnPrintSpread: document.getElementById('btn-print-spread'),
    btnClearMonth: document.getElementById('btn-clear-month')
  };

  /* =========================================================
     DATE & DATA HELPERS
     ========================================================= */
  function getTodayParts() {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate()
    };
  }

  function getTodayMonthKey() {
    const { year, month } = getTodayParts();
    return `${year}-${String(month).padStart(2, '0')}`;
  }

  function parseMonthKey(key) {
    const [y, m] = key.split('-').map(Number);
    return { year: y, month: m };
  }

  function shiftMonthKey(key, delta) {
    const { year, month } = parseMonthKey(key);
    const d = new Date(year, month - 1 + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function getDaysInMonth(key) {
    const { year, month } = parseMonthKey(key);
    return new Date(year, month, 0).getDate();
  }

  function formatMonthTitle(key) {
    const { year, month } = parseMonthKey(key);
    return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });
  }

  function isWeekend(key, day) {
    const { year, month } = parseMonthKey(key);
    const wd = new Date(year, month - 1, day).getDay();
    return wd === 0 || wd === 6;
  }

  function isToday(key, day) {
    const t = getTodayParts();
    const { year, month } = parseMonthKey(key);
    return year === t.year && month === t.month && day === t.day;
  }

  function normalizeJournal(raw) {
    const base = structuredClone(DEFAULT_JOURNAL);
    if (!raw || typeof raw !== 'object') return base;
    if (Array.isArray(raw.habits) && raw.habits.length > 0) {
      base.habits = raw.habits.map((h, i) => ({
        id: String(h.id || `h-${i}-${Date.now()}`),
        name: String(h.name || 'Habit').slice(0, 28),
        gapAfter: Boolean(h.gapAfter)
      }));
    }
    if (raw.graphConfig && typeof raw.graphConfig === 'object') {
      const min = Number(raw.graphConfig.min);
      const max = Number(raw.graphConfig.max);
      const step = Number(raw.graphConfig.step);
      base.graphConfig = {
        title: String(raw.graphConfig.title || 'Sleep (hrs)').slice(0, 28),
        min: Number.isFinite(min) ? min : 4,
        max: Number.isFinite(max) && max > (Number.isFinite(min) ? min : 4) ? max : 9,
        step: [0.25, 0.5, 1].includes(step) ? step : 0.5
      };
    }
    if (raw.headings && typeof raw.headings === 'object') {
      Object.keys(DEFAULT_HEADINGS).forEach((k) => {
        const val = typeof raw.headings[k] === 'string' ? raw.headings[k].trim() : '';
        base.headings[k] = val ? val.slice(0, 28) : DEFAULT_HEADINGS[k];
      });
    }
    if (raw.preferences && typeof raw.preferences === 'object') {
      const validFonts = FONT_OPTIONS.map((f) => f.id);
      const validInks = INK_OPTIONS.map((i) => i.id);
      const validPens = PEN_MODELS.map((p) => p.id);
      const validThemes = BOOK_THEMES.map((t) => t.id);
      const validGrids = GRID_STYLES.map((g) => g.id);
      const validTicks = ['hatch', 'check', 'solid', 'cross', 'circle', 'star'];

      base.preferences = {
        fontStyle: validFonts.includes(raw.preferences.fontStyle)
          ? raw.preferences.fontStyle
          : 'handwritten',
        tickStyle: validTicks.includes(raw.preferences.tickStyle)
          ? raw.preferences.tickStyle
          : 'hatch',
        inkColor: validInks.includes(raw.preferences.inkColor)
          ? raw.preferences.inkColor
          : 'charcoal',
        penModel: validPens.includes(raw.preferences.penModel)
          ? raw.preferences.penModel
          : 'matte-black',
        penWeight: ['fine', 'medium', 'bold'].includes(raw.preferences.penWeight)
          ? raw.preferences.penWeight
          : 'medium',
        bookTheme: validThemes.includes(raw.preferences.bookTheme)
          ? raw.preferences.bookTheme
          : 'classic-walnut',
        gridStyle: validGrids.includes(raw.preferences.gridStyle)
          ? raw.preferences.gridStyle
          : 'square'
      };
    }
    if (raw.months && typeof raw.months === 'object') {
      base.months = raw.months;
    }
    return base;
  }

  function ensureMonthData(key) {
    if (!state.journal.months[key]) {
      state.journal.months[key] = {
        moments: {},
        wins: [],
        checks: {},
        graph: {},
        notes: '',
        goal: ''
      };
    }
    const m = state.journal.months[key];
    m.moments = m.moments || {};
    m.wins = Array.isArray(m.wins) ? m.wins : [];
    m.checks = m.checks || {};
    m.graph = m.graph || {};
    m.notes = typeof m.notes === 'string' ? m.notes : '';
    m.goal = typeof m.goal === 'string' ? m.goal : '';
    return m;
  }

  function isJournalEmpty() {
    const months = state.journal.months || {};
    return Object.values(months).every((m) => {
      if (!m) return true;
      const hasMoment = Object.values(m.moments || {}).some((v) => String(v || '').trim() !== '');
      const hasWin = (m.wins || []).some((v) => String(v || '').trim() !== '');
      const hasCheck = Object.values(m.checks || {}).some((dayObj) =>
        Object.values(dayObj || {}).some(Boolean)
      );
      const hasGraph = Object.keys(m.graph || {}).length > 0;
      const hasText = Boolean((m.notes || '').trim() || (m.goal || '').trim());
      return !(hasMoment || hasWin || hasCheck || hasGraph || hasText);
    });
  }

  /* =========================================================
     PERSISTENCE (CLOUD FIRESTORE + LOCAL SERVER + LOCALSTORAGE)
     ========================================================= */
  function getStorageKey() {
    return state.cloudUser
      ? `${STORAGE_BACKUP_KEY}_uid_${state.cloudUser.uid}`
      : STORAGE_BACKUP_KEY;
  }

  function hasDataInJournal(journal) {
    const months = journal?.months || {};
    return Object.values(months).some((m) => {
      if (!m) return false;
      const hasMoment = Object.values(m.moments || {}).some((v) => String(v || '').trim() !== '');
      const hasWin = (m.wins || []).some((v) => String(v || '').trim() !== '');
      const hasCheck = Object.values(m.checks || {}).some((dayObj) =>
        Object.values(dayObj || {}).some(Boolean)
      );
      const hasGraph = Object.keys(m.graph || {}).length > 0;
      const hasText = Boolean((m.notes || '').trim() || (m.goal || '').trim());
      return hasMoment || hasWin || hasCheck || hasGraph || hasText;
    });
  }

  function mergeGuestIntoCloud(cloudRaw, guestJournal) {
    const merged = normalizeJournal(cloudRaw);
    const guestMonths = guestJournal?.months || {};
    let changed = false;

    Object.entries(guestMonths).forEach(([mKey, gm]) => {
      if (!gm || typeof gm !== 'object') return;
      if (!merged.months[mKey]) {
        merged.months[mKey] = structuredClone(gm);
        changed = true;
        return;
      }
      const cm = merged.months[mKey];
      cm.moments = cm.moments || {};
      cm.checks = cm.checks || {};
      cm.graph = cm.graph || {};
      cm.wins = Array.isArray(cm.wins) ? cm.wins : [];

      Object.entries(gm.moments || {}).forEach(([d, val]) => {
        if (!cm.moments[d] && String(val || '').trim()) {
          cm.moments[d] = val;
          changed = true;
        }
      });

      Object.entries(gm.checks || {}).forEach(([d, dayChecks]) => {
        if (!dayChecks || typeof dayChecks !== 'object') return;
        cm.checks[d] = cm.checks[d] || {};
        Object.entries(dayChecks).forEach(([hId, status]) => {
          if (!cm.checks[d][hId] && status) {
            cm.checks[d][hId] = status;
            changed = true;
          }
        });
      });

      Object.entries(gm.graph || {}).forEach(([d, val]) => {
        if (cm.graph[d] == null && typeof val === 'number') {
          cm.graph[d] = val;
          changed = true;
        }
      });

      if (!cm.notes && gm.notes) {
        cm.notes = gm.notes;
        changed = true;
      }
      if (!cm.goal && gm.goal) {
        cm.goal = gm.goal;
        changed = true;
      }
    });

    return { merged, changed };
  }

  function sanitizeMonthForCloud(rawMonth) {
    const clean = {
      moments: {},
      wins: [],
      checks: {},
      graph: {},
      notes: typeof rawMonth?.notes === 'string' ? rawMonth.notes.slice(0, 20000) : '',
      goal: typeof rawMonth?.goal === 'string' ? rawMonth.goal.slice(0, 2000) : ''
    };
    if (rawMonth?.moments && typeof rawMonth.moments === 'object') {
      Object.entries(rawMonth.moments).slice(0, 31).forEach(([k, v]) => {
        if (typeof v === 'string' && v !== '') clean.moments[String(k)] = v;
      });
    }
    if (Array.isArray(rawMonth?.wins)) {
      clean.wins = rawMonth.wins.slice(0, 20).map((w) => (typeof w === 'string' ? w : ''));
    }
    if (rawMonth?.checks && typeof rawMonth.checks === 'object') {
      Object.entries(rawMonth.checks).slice(0, 31).forEach(([d, dayObj]) => {
        if (dayObj && typeof dayObj === 'object') {
          clean.checks[String(d)] = dayObj;
        }
      });
    }
    if (rawMonth?.graph && typeof rawMonth.graph === 'object') {
      Object.entries(rawMonth.graph).slice(0, 31).forEach(([d, v]) => {
        if (typeof v === 'number' && Number.isFinite(v)) clean.graph[String(d)] = v;
      });
    }
    if (typeof rawMonth?.customTitle === 'string' && rawMonth.customTitle.trim()) {
      clean.customTitle = rawMonth.customTitle.trim().slice(0, 60);
    }
    return clean;
  }

  function buildCloudPayload(journal) {
    state.writeSeq += 1;
    state.lastClientWriteId = `${state.sessionPrefix}-${state.writeSeq}`;
    const cleanMonths = {};
    Object.entries(journal.months || {}).slice(0, 120).forEach(([mKey, mVal]) => {
      if (mVal && typeof mVal === 'object') {
        cleanMonths[String(mKey)] = sanitizeMonthForCloud(mVal);
      }
    });
    return {
      version: 1,
      habits: journal.habits.slice(0, 40).map((h) => ({
        id: String(h.id || 'h-item').slice(0, 80),
        name: String(h.name || 'Habit').slice(0, 60),
        gapAfter: Boolean(h.gapAfter)
      })),
      graphConfig: {
        title: String(journal.graphConfig?.title || 'Sleep (hrs)').slice(0, 40),
        min: Number(journal.graphConfig?.min ?? 4),
        max: Number(journal.graphConfig?.max ?? 9),
        step: Number(journal.graphConfig?.step ?? 0.5)
      },
      headings: { ...DEFAULT_HEADINGS, ...(journal.headings || {}) },
      preferences: { ...DEFAULT_JOURNAL.preferences, ...(journal.preferences || {}) },
      months: cleanMonths,
      updatedAt: Date.now(),
      clientWriteId: state.lastClientWriteId
    };
  }

  function setCloudError(reason) {
    state.lastCloudError = reason || '';
    if (!els.cloudErrorBanner) return;
    if (state.lastCloudError) {
      els.cloudErrorText.textContent = `Cloud sync issue: ${state.lastCloudError}`;
      els.cloudErrorBanner.classList.remove('hidden');
    } else {
      els.cloudErrorBanner.classList.add('hidden');
      els.cloudErrorText.textContent = '';
    }
  }

  function setSaveStatus(mode, text, titleText = '') {
    const errClass = state.lastCloudError ? ' has-error' : '';
    els.saveStatus.className = `save-status save-status-desktop ${mode}${errClass}`;
    els.saveStatusText.textContent = text;
    els.saveStatus.title = titleText || text;
    if (els.saveStatusMobile) {
      els.saveStatusMobile.className = `save-status save-status-mobile ${mode}${errClass}`;
      els.saveStatusMobile.title = titleText || text;
    }
  }

  function updateAuthUi() {
    const user = state.cloudUser;
    const label = user
      ? (user.displayName || (user.email ? user.email.split('@')[0] : 'Synced')).slice(0, 14)
      : '';

    [els.btnAuth, els.btnAuthMobile].forEach((btn) => {
      if (!btn) return;
      if (user) {
        btn.textContent = label;
        btn.classList.add('is-signed-in');
      } else {
        btn.textContent = btn === els.btnAuthMobile ? 'Sign In' : 'Sign In / Sync';
        btn.classList.remove('is-signed-in');
      }
    });

    if (user) {
      els.authSignedOut.classList.add('hidden');
      els.authSignedIn.classList.remove('hidden');
      els.accountDisplayName.textContent = user.displayName || 'Synced Account';
      els.accountEmail.textContent = user.email || user.uid;
      if (els.btnAuthSkip) els.btnAuthSkip.textContent = 'Close';
    } else {
      els.authSignedOut.classList.remove('hidden');
      els.authSignedIn.classList.add('hidden');
      if (els.btnAuthSkip) els.btnAuthSkip.textContent = 'Continue offline';
    }
  }

  function showAuthFeedback(message, isSuccess = false) {
    if (!message) {
      els.authFeedback.classList.add('hidden');
      els.authFeedback.textContent = '';
      return;
    }
    els.authFeedback.textContent = message;
    els.authFeedback.classList.toggle('is-success', isSuccess);
    els.authFeedback.classList.remove('hidden');
  }

  function formatAuthError(err) {
    const code = err?.code || '';
    const msg = String(err?.message || '');
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Incorrect email or password.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'An account with this email already exists. Try Sign In instead.';
    }
    if (code === 'auth/weak-password') {
      return 'Password must be at least 6 characters.';
    }
    if (code === 'auth/invalid-email') {
      return 'Please enter a valid email address.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Sign-in window was closed before completing.';
    }
    if (code === 'auth/unauthorized-domain') {
      return 'Add this website domain in Firebase Console -> Authentication -> Settings -> Authorized domains.';
    }
    if (
      msg.includes('Permission denied on the service') ||
      msg.includes('has not been used') ||
      code === 'failed-precondition' ||
      code === 'not-found'
    ) {
      return `Cloud Firestore "(default)" database is not enabled yet (or API key restricts Cloud Firestore API). [${code || 'service-denied'}]`;
    }
    if (code === 'permission-denied' || msg.includes('Missing or insufficient permissions')) {
      return `Firestore rules blocked access — publish firestore.rules in Firebase Console -> Firestore -> Rules. [${code || 'permission-denied'}]`;
    }
    if (code === 'unavailable' || msg.includes('client is offline')) {
      return `Could not reach Cloud Firestore (check that Firestore "(default)" database exists in Firebase Console and you are online). [${code || 'unavailable'}]`;
    }
    return code ? `${msg || 'Sync error'} [${code}]` : (msg || 'Could not complete sync.');
  }

  async function loadJournal() {
    let hasLocalServer = false;
    try {
      const healthRes = await fetch('/api/health', { cache: 'no-store' });
      if (healthRes.ok) {
        const health = await healthRes.json();
        hasLocalServer = Boolean(health && health.ok && health.localDisk);
      }
    } catch {
      hasLocalServer = false;
    }

    if (hasLocalServer) {
      try {
        const res = await fetch('/api/journal', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        state.journal = normalizeJournal(data);
        state.serverMode = true;
        localStorage.setItem(STORAGE_BACKUP_KEY, JSON.stringify(state.journal));
        setSaveStatus('saved', 'Saved locally');
        return;
      } catch {
        // Fall through to browser storage if reading fails
      }
    }

    state.serverMode = false;
    const cached = localStorage.getItem(getStorageKey());
    if (cached) {
      try {
        state.journal = normalizeJournal(JSON.parse(cached));
      } catch {
        state.journal = structuredClone(DEFAULT_JOURNAL);
      }
    }
    setSaveStatus('local-only', 'Saved in browser');
  }

  function scheduleSave(immediate = false) {
    if (state.demoActive) {
      setSaveStatus(
        'saving',
        'Demo preview',
        'Viewing temporary Demo Spread — click Exit Demo to return to your saved tasks'
      );
      return;
    }

    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(state.journal));
    } catch {
      // Ignore storage quota issues
    }

    if (!state.serverMode && !state.cloudUser) {
      setSaveStatus('local-only', 'Saved in browser');
      return;
    }

    setSaveStatus('saving', state.cloudUser ? 'Syncing…' : 'Saving…');
    if (state.saveTimer) {
      clearTimeout(state.saveTimer);
      state.saveTimer = null;
    }

    if (immediate) {
      if (state.serverMode) flushSaveToServer();
      if (state.cloudUser) flushSaveToCloud();
      return;
    }

    state.saveTimer = setTimeout(() => {
      state.saveTimer = null;
      if (state.serverMode) flushSaveToServer();
      if (state.cloudUser) flushSaveToCloud();
    }, 140);
  }

  function flushPendingHabitTap() {
    if (!pendingHabitTap) return;
    const pending = pendingHabitTap;
    clearTimeout(pending.timer);
    pendingHabitTap = null;
    pending.commitSingle();
  }

  function flushPendingSaves() {
    flushPendingHabitTap();
    if (!state.saveTimer) return;
    clearTimeout(state.saveTimer);
    state.saveTimer = null;
    if (state.serverMode) flushSaveToServer();
    if (state.cloudUser) flushSaveToCloud();
  }

  async function flushSaveToServer() {
    if (state.demoActive || !state.serverMode) return;
    if (state.saveInFlight) {
      state.savePending = true;
      return;
    }
    state.saveInFlight = true;
    try {
      const res = await fetch('/api/journal', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state.journal)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (!state.cloudUser) {
        setSaveStatus('saved', 'Saved locally');
      }
    } catch {
      state.serverMode = false;
      if (!state.cloudUser) {
        setSaveStatus('local-only', 'Saved in browser');
      }
    } finally {
      state.saveInFlight = false;
      if (state.savePending) {
        state.savePending = false;
        flushSaveToServer();
      }
    }
  }

  async function flushSaveToCloud() {
    const cloud = window.HabitCloudSync;
    if (state.demoActive || !cloud || !state.cloudUser) return;
    if (state.cloudSaveInFlight) {
      state.cloudSavePending = true;
      return;
    }
    state.cloudSaveInFlight = true;
    try {
      const payload = buildCloudPayload(state.journal);
      await cloud.saveUserJournal(state.cloudUser.uid, payload);
      state.lastSyncedAt = payload.updatedAt;
      setCloudError('');
      setSaveStatus('saved', 'Synced');
    } catch (err) {
      console.error('Cloud sync write error:', err);
      const reason = formatAuthError(err);
      setCloudError(reason);
      setSaveStatus('local-only', 'Sync error (details)', reason);
    } finally {
      state.cloudSaveInFlight = false;
      if (state.cloudSavePending) {
        state.cloudSavePending = false;
        flushSaveToCloud();
      }
    }
  }

  async function handleCloudUserChanged(user) {
    const prevUser = state.cloudUser;
    state.cloudUser = user || null;
    updateAuthUi();

    const cloud = window.HabitCloudSync;
    if (!cloud) return;

    if (!user) {
      setCloudError('');
      if (prevUser) {
        state.journal = structuredClone(DEFAULT_JOURNAL);
        await loadJournal();
        renderBook(false);
      }
      return;
    }

    setSaveStatus('saving', 'Syncing…');
    try {
      const guestSnapshot = !prevUser && hasDataInJournal(state.journal)
        ? structuredClone(state.journal)
        : null;

      const remoteRaw = await cloud.loadUserJournal(user.uid);
      if (remoteRaw) {
        if (guestSnapshot) {
          const { merged, changed } = mergeGuestIntoCloud(remoteRaw, guestSnapshot);
          state.journal = merged;
          if (changed) {
            await cloud.saveUserJournal(user.uid, buildCloudPayload(state.journal));
          }
          localStorage.removeItem(STORAGE_BACKUP_KEY);
        } else {
          state.journal = normalizeJournal(remoteRaw);
        }
      } else {
        // First time this user connects cloud sync: save current journal to their cloud doc
        await cloud.saveUserJournal(user.uid, buildCloudPayload(state.journal));
        localStorage.removeItem(STORAGE_BACKUP_KEY);
      }

      localStorage.setItem(getStorageKey(), JSON.stringify(state.journal));
      setCloudError('');
      state.lastSyncedAt = Number(remoteRaw?.updatedAt || Date.now());
      renderBook(false);
      setSaveStatus('saved', 'Synced');

      cloud.subscribeUserJournal(
        user.uid,
        (remoteData) => {
          if (!remoteData || remoteData.clientWriteId === state.lastClientWriteId) return;
          const nextJournal = normalizeJournal(remoteData);
          if (state.demoActive && state.demoSavedState) {
            state.demoSavedState.journal = nextJournal;
            state.lastSyncedAt = Number(remoteData.updatedAt || Date.now());
            setCloudError('');
            localStorage.setItem(getStorageKey(), JSON.stringify(nextJournal));
            return;
          }
          const active = document.activeElement;
          const isTypingOnPage = active && active.closest && active.closest('.page');
          state.journal = nextJournal;
          state.lastSyncedAt = Number(remoteData.updatedAt || Date.now());
          setCloudError('');
          localStorage.setItem(getStorageKey(), JSON.stringify(state.journal));
          if (isTypingOnPage) {
            state.pendingRemoteJournal = true;
          } else {
            renderBook(false);
          }
          setSaveStatus('saved', 'Synced');
        },
        (err) => {
          console.error('Realtime sync error:', err);
          const reason = formatAuthError(err);
          setCloudError(reason);
          setSaveStatus('local-only', 'Cloud setup needed', reason);
        }
      );
    } catch (err) {
      console.error('Cloud load failed:', err);
      const cachedUid = localStorage.getItem(getStorageKey());
      if (cachedUid) {
        try {
          state.journal = normalizeJournal(JSON.parse(cachedUid));
          renderBook(false);
        } catch {
          // Ignore malformed cache
        }
      }
      const reason = formatAuthError(err);
      setCloudError(reason);
      setSaveStatus('local-only', 'Cloud setup needed', reason);
      showAuthFeedback(reason);
    }
  }

  async function refreshFromCloud() {
    const cloud = window.HabitCloudSync;
    if (!cloud || !cloud.isReady || !state.cloudUser || state.saveTimer || state.cloudSaveInFlight) {
      return;
    }
    try {
      const remoteData = await cloud.loadUserJournal(state.cloudUser.uid);
      if (!remoteData) return;
      if (remoteData.clientWriteId === state.lastClientWriteId) return;
      const remoteTs = Number(remoteData.updatedAt || 0);
      if (remoteTs && remoteTs <= state.lastSyncedAt) return;

      if (state.demoActive && state.demoSavedState) {
        state.demoSavedState.journal = normalizeJournal(remoteData);
        state.lastSyncedAt = remoteTs || Date.now();
        setCloudError('');
        localStorage.setItem(getStorageKey(), JSON.stringify(state.demoSavedState.journal));
        return;
      }

      state.journal = normalizeJournal(remoteData);
      state.lastSyncedAt = remoteTs || Date.now();
      setCloudError('');
      localStorage.setItem(getStorageKey(), JSON.stringify(state.journal));
      renderBook(false);
      setSaveStatus('saved', 'Synced');
    } catch (err) {
      const reason = formatAuthError(err);
      setCloudError(reason);
      setSaveStatus('local-only', 'Cloud setup needed', reason);
    }
  }

  function maybePromptCloudLogin() {
    if (state.serverMode || state.cloudUser || state.authPromptShown) return;
    if (sessionStorage.getItem('habitBookAuthSkipped')) return;
    state.authPromptShown = true;

    const cloud = window.HabitCloudSync;
    if (cloud && cloud.configMissing) {
      showAuthFeedback(
        'To enable Google Sign-In on Vercel, add FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID, and FIREBASE_APP_ID in Vercel Settings -> Environment Variables, then Redeploy.'
      );
    } else {
      showAuthFeedback('');
    }
    updateAuthUi();
    openModal(els.modalAuth);
  }

  function initCloudSync() {
    const cloud = window.HabitCloudSync;
    if (!cloud) return;

    if (cloud.configMissing) {
      maybePromptCloudLogin();
      return;
    }

    if (!cloud.isReady || state.cloudObserverBound) return;
    state.cloudObserverBound = true;
    cloud.observeAuth((user) => {
      handleCloudUserChanged(user);
      if (!user) {
        maybePromptCloudLogin();
      }
    });
  }

  /* =========================================================
     RIGHT PAGE COLUMN GEOMETRY
     ========================================================= */
  function computeRightLayout(habits, graphConfig) {
    let col = 1; // col 0 = 1-cell spine margin
    const habitCols = [];

    habits.forEach((habit, idx) => {
      habitCols.push({ habit, col, idx });
      col += 1;
      if (habit.gapAfter && idx < habits.length - 1) {
        col += 1;
      }
    });

    const habitsStartCol = 1;
    const habitsEndCol = col;
    const graphStartCol = col + 2;

    const span = graphConfig.max - graphConfig.min;
    const isCleanIntegerSpan =
      Number.isInteger(graphConfig.min) &&
      Number.isInteger(graphConfig.max) &&
      span >= 2 &&
      span <= 8;

    const graphCols = isCleanIntegerSpan ? Math.max(11, span * 2 + 1) : 10;
    const ticks = [];
    if (isCleanIntegerSpan) {
      for (let v = graphConfig.min; v <= graphConfig.max; v += 1) {
        ticks.push(v);
      }
    } else {
      const tickCount = 6;
      for (let i = 0; i < tickCount; i += 1) {
        const val = graphConfig.min + (span * i) / (tickCount - 1);
        ticks.push(Math.round(val * 10) / 10);
      }
    }

    const graphEndCol = graphStartCol + graphCols;
    const totalCols = Math.max(32, graphEndCol + 5);
    const goalCol = totalCols - 2;

    return {
      habitCols,
      habitsStartCol,
      habitsEndCol,
      graphStartCol,
      graphCols,
      graphEndCol,
      ticks,
      goalCol,
      totalCols
    };
  }

  /* =========================================================
     STATS CALCULATION
     ========================================================= */
  function computeMonthStats(monthKey) {
    const monthData = ensureMonthData(monthKey);
    const daysInMonth = getDaysInMonth(monthKey);
    const habits = state.journal.habits;

    let totalDone = 0;
    const totalPossible = daysInMonth * habits.length;
    const habitCounts = {};
    const habitStreaks = {};

    habits.forEach((h) => {
      habitCounts[h.id] = 0;
      habitStreaks[h.id] = { current: 0, best: 0 };
    });

    for (let d = 1; d <= daysInMonth; d += 1) {
      const dayChecks = monthData.checks[d] || {};
      habits.forEach((h) => {
        if (dayChecks[h.id] === 'done') {
          totalDone += 1;
          habitCounts[h.id] += 1;
          habitStreaks[h.id].current += 1;
          if (habitStreaks[h.id].current > habitStreaks[h.id].best) {
            habitStreaks[h.id].best = habitStreaks[h.id].current;
          }
        } else {
          habitStreaks[h.id].current = 0;
        }
      });
    }

    let topHabitName = '—';
    let topHabitCount = 0;
    let bestStreak = 0;

    habits.forEach((h) => {
      if (habitCounts[h.id] > topHabitCount) {
        topHabitCount = habitCounts[h.id];
        topHabitName = h.name;
      }
      if (habitStreaks[h.id].best > bestStreak) {
        bestStreak = habitStreaks[h.id].best;
      }
    });

    const graphValues = [];
    for (let d = 1; d <= daysInMonth; d += 1) {
      const val = monthData.graph[d];
      if (typeof val === 'number' && Number.isFinite(val)) {
        graphValues.push(val);
      }
    }
    const avgMetric = graphValues.length
      ? (graphValues.reduce((a, b) => a + b, 0) / graphValues.length).toFixed(1)
      : '—';

    const pct = totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0;

    return {
      totalDone,
      totalPossible,
      pct,
      topHabitLabel: topHabitCount > 0 ? `${topHabitName} (${topHabitCount})` : '—',
      bestStreak: bestStreak > 0 ? `${bestStreak}d` : '—',
      avgMetric,
      loggedGraphDays: graphValues.length
    };
  }

  /* =========================================================
     SVG TICK RENDERERS
     ========================================================= */
  function createTickSvg(status, day, habitIdx) {
    if (!status) return '';
    const style = state.journal.preferences.tickStyle;

    if (status === 'missed') {
      return `<svg viewBox="0 0 24 24" aria-hidden="true">
        <path class="tick-missed" d="M7 7 L17 17 M17 7 L7 17" />
      </svg>`;
    }

    if (style === 'check') {
      return `<svg viewBox="0 0 24 24" aria-hidden="true">
        <path class="tick-check" d="M5.5 12.5 L10 17 L18.5 7" />
      </svg>`;
    }

    if (style === 'solid') {
      return `<svg viewBox="0 0 24 24" aria-hidden="true">
        <rect class="tick-solid" x="3.5" y="3.5" width="17" height="17" rx="2" />
      </svg>`;
    }

    if (style === 'cross') {
      return `<svg viewBox="0 0 24 24" aria-hidden="true">
        <path class="tick-cross" d="M5.5 5.5 L18.5 18.5 M18.5 5.5 L5.5 18.5" />
      </svg>`;
    }

    if (style === 'circle') {
      return `<svg viewBox="0 0 24 24" aria-hidden="true">
        <circle class="tick-circle" cx="12" cy="12" r="7" />
      </svg>`;
    }

    if (style === 'star') {
      return `<svg viewBox="0 0 24 24" aria-hidden="true">
        <path class="tick-star" d="M12 3.8 L14.4 9 L20 9.6 L15.8 13.4 L17 19 L12 16 L7 19 L8.2 13.4 L4 9.6 L9.6 9 Z" />
      </svg>`;
    }

    // Default: organic hand-scribbled ink hatch matching the physical journal look
    const variant = HATCH_PATHS[(day * 31 + habitIdx * 17) % HATCH_PATHS.length];
    return `<svg viewBox="0 0 24 24" aria-hidden="true">
      <path class="tick-hatch" d="${variant}" />
    </svg>`;
  }

  /* =========================================================
     INLINE EDITABLE HEADINGS HELPER
     ========================================================= */
  function createEditableHeading({ text, defaultText, maxLength = 26, extraClass = '', onCommit }) {
    const span = document.createElement('span');
    span.className = `heading-editable ${extraClass}`.trim();
    span.textContent = text || defaultText;
    span.setAttribute('role', 'button');
    span.setAttribute('tabindex', '0');
    span.title = 'Click to edit heading';

    function startEditing() {
      if (span.dataset.editing === '1') return;
      span.dataset.editing = '1';

      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = maxLength;
      input.className = `heading-inline-input ${extraClass}`.trim();
      input.value = span.textContent;
      input.setAttribute('aria-label', `Edit heading ${span.textContent}`);

      const parent = span.parentNode;
      if (!parent) return;
      parent.replaceChild(input, span);
      input.focus();
      input.select();

      let finished = false;
      function finish(save) {
        if (finished) return;
        finished = true;
        delete span.dataset.editing;
        const nextVal = save ? input.value.trim() : span.textContent;
        const resolved = nextVal || defaultText;
        span.textContent = resolved;
        if (input.parentNode === parent) {
          parent.replaceChild(span, input);
        }
        if (save) {
          onCommit(nextVal);
        }
      }

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          finish(true);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          finish(false);
        }
      });

      input.addEventListener('blur', () => finish(true));
    }

    span.addEventListener('click', (e) => {
      e.stopPropagation();
      startEditing();
    });

    span.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        startEditing();
      }
    });

    return span;
  }

  /* =========================================================
     RENDER: LEFT PAGE (DAYS + MEMORABLE MOMENTS + WINS + STATS)
     ========================================================= */
  function renderLeftPage() {
    const key = state.currentMonth;
    const monthData = ensureMonthData(key);
    const daysInMonth = getDaysInMonth(key);
    const headings = state.journal.headings;
    const container = els.leftGrid;
    container.innerHTML = '';

    // Month & Year Title (inline editable per month)
    const defaultMonthTitle = formatMonthTitle(key);
    const headingWrap = document.createElement('div');
    headingWrap.className = 'month-heading-wrap';
    const headingText = document.createElement('div');
    headingText.className = 'month-heading-text';
    headingText.appendChild(
      createEditableHeading({
        text: monthData.customTitle || defaultMonthTitle,
        defaultText: defaultMonthTitle,
        maxLength: 28,
        extraClass: 'is-month-title',
        onCommit: (val) => {
          if (val && val !== defaultMonthTitle) {
            monthData.customTitle = val;
          } else {
            delete monthData.customTitle;
          }
          scheduleSave();
        }
      })
    );
    headingWrap.appendChild(headingText);
    container.appendChild(headingWrap);

    // Editable Section Headings
    const leftHeadingConfigs = [
      { key: 'moments', className: 'heading-moments', max: 28 },
      { key: 'wins', className: 'heading-wins', max: 24 },
      { key: 'stats', className: 'heading-stats', max: 24 },
      { key: 'notes', className: 'heading-notes', max: 24 }
    ];

    leftHeadingConfigs.forEach(({ key: hKey, className, max }) => {
      const box = document.createElement('div');
      box.className = `section-heading ${className}`;
      box.appendChild(
        createEditableHeading({
          text: headings[hKey],
          defaultText: DEFAULT_HEADINGS[hKey],
          maxLength: max,
          onCommit: (val) => {
            headings[hKey] = val || DEFAULT_HEADINGS[hKey];
            scheduleSave();
          }
        })
      );
      container.appendChild(box);
    });

    // Day rows (1..daysInMonth) aligned at row = 6 + d - 1
    for (let d = 1; d <= daysInMonth; d += 1) {
      const row = document.createElement('div');
      row.className = 'day-row';
      row.dataset.dayRow = String(d);
      row.style.top = `calc(${6 + d - 1} * var(--cell))`;
      row.style.left = 'calc(1 * var(--cell))';
      row.style.width = 'calc(18 * var(--cell))';
      if (isWeekend(key, d)) row.classList.add('is-weekend');
      if (isToday(key, d)) row.classList.add('is-today');

      const dayNum = document.createElement('div');
      dayNum.className = 'day-number';
      dayNum.textContent = String(d);

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'moment-input';
      input.value = monthData.moments[d] || '';
      input.placeholder = `Day ${d} highlight...`;
      input.setAttribute('aria-label', `Day ${d} memorable moment`);
      input.dataset.day = String(d);

      input.addEventListener('input', (e) => {
        const val = e.target.value;
        if (val) {
          monthData.moments[d] = val;
        } else {
          delete monthData.moments[d];
        }
        scheduleSave();
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === 'ArrowDown') {
          e.preventDefault();
          const next = container.querySelector(`.moment-input[data-day="${d + 1}"]`);
          if (next) next.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = container.querySelector(`.moment-input[data-day="${d - 1}"]`);
          if (prev) prev.focus();
        }
      });

      row.addEventListener('mouseenter', () => highlightDayRow(d));
      row.addEventListener('mouseleave', () => highlightDayRow(null));

      row.appendChild(dayNum);
      row.appendChild(input);
      container.appendChild(row);
    }

    // Monthly Wins (rows 6..13)
    for (let i = 0; i < WIN_LINES; i += 1) {
      const winRow = document.createElement('div');
      winRow.className = 'win-row';
      winRow.style.top = `calc(${6 + i} * var(--cell))`;

      const bullet = document.createElement('span');
      bullet.className = 'win-bullet';
      bullet.textContent = '•';

      const winInput = document.createElement('input');
      winInput.type = 'text';
      winInput.className = 'win-input';
      winInput.value = monthData.wins[i] || '';
      winInput.placeholder = i === 0 ? 'Biggest win...' : '';
      winInput.dataset.winIdx = String(i);
      winInput.setAttribute('aria-label', `Monthly win ${i + 1}`);

      winInput.addEventListener('input', (e) => {
        monthData.wins[i] = e.target.value;
        scheduleSave();
      });

      winInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === 'ArrowDown') {
          e.preventDefault();
          const next = container.querySelector(`.win-input[data-win-idx="${i + 1}"]`);
          if (next) next.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = container.querySelector(`.win-input[data-win-idx="${i - 1}"]`);
          if (prev) prev.focus();
        }
      });

      winRow.appendChild(bullet);
      winRow.appendChild(winInput);
      container.appendChild(winRow);
    }

    // Month Snapshot Stats block
    const statsBlock = document.createElement('div');
    statsBlock.className = 'stats-block';
    statsBlock.id = 'stats-block';
    container.appendChild(statsBlock);
    updateStatsBlock();

    // Notes & Reflection textarea aligned to grid rows
    const notesArea = document.createElement('textarea');
    notesArea.className = 'notes-textarea';
    notesArea.value = monthData.notes || '';
    notesArea.placeholder = 'Jot monthly reflections or gratitude here...';
    notesArea.setAttribute('aria-label', 'Monthly notes and reflection');
    notesArea.addEventListener('input', (e) => {
      monthData.notes = e.target.value;
      scheduleSave();
    });
    container.appendChild(notesArea);
  }

  function updateStatsBlock() {
    const statsBlock = document.getElementById('stats-block');
    if (!statsBlock) return;
    const s = computeMonthStats(state.currentMonth);
    const graphTitle = state.journal.graphConfig.title;

    statsBlock.innerHTML = `
      <div class="stat-line"><span>Checked</span><span class="stat-value">${s.totalDone}/${s.totalPossible} (${s.pct}%)</span></div>
      <div class="stat-line"><span>Top Habit</span><span class="stat-value">${escapeHtml(s.topHabitLabel)}</span></div>
      <div class="stat-line"><span>Best Streak</span><span class="stat-value">${s.bestStreak}</span></div>
      <div class="stat-line"><span>Avg ${escapeHtml(graphTitle.split(' ')[0])}</span><span class="stat-value">${s.avgMetric}</span></div>
      <div class="stat-legend"><span class="legend-item"><i class="legend-mark legend-done"></i>Done</span><span class="legend-item"><i class="legend-mark legend-missed">×</i>Missed</span><span class="legend-item"><i class="legend-mark legend-dot"></i>Graph</span></div>
    `;
  }

  /* =========================================================
     RENDER: RIGHT PAGE (HABITS MATRIX + VERTICAL GRAPH + GOAL)
     ========================================================= */
  function renderRightPage() {
    const key = state.currentMonth;
    const monthData = ensureMonthData(key);
    const daysInMonth = getDaysInMonth(key);
    const habits = state.journal.habits;
    const graphConfig = state.journal.graphConfig;
    const layout = computeRightLayout(habits, graphConfig);

    document.documentElement.style.setProperty('--right-cols', String(layout.totalCols));

    const container = els.rightGrid;
    container.innerHTML = '';

    // Row bands on right page so Today + Hover sync across spine
    for (let d = 1; d <= daysInMonth; d += 1) {
      const band = document.createElement('div');
      band.className = 'day-row right-day-band';
      band.dataset.dayRow = String(d);
      band.style.top = `calc(${6 + d - 1} * var(--cell))`;
      band.style.left = `calc(${layout.habitsStartCol} * var(--cell))`;
      band.style.width = `calc(${layout.graphEndCol - layout.habitsStartCol} * var(--cell))`;
      band.style.pointerEvents = 'none';
      if (isToday(key, d)) band.classList.add('is-today');
      container.appendChild(band);
    }

    // "Habits" Super Header (inline editable) + Quick Add Button
    const habitsSpanCols = Math.max(3, layout.habitsEndCol - layout.habitsStartCol);
    const superHeader = document.createElement('div');
    superHeader.className = 'habits-super-header';
    superHeader.style.left = `calc(${layout.habitsStartCol} * var(--cell))`;
    superHeader.style.width = `calc(${habitsSpanCols} * var(--cell))`;

    const titleEl = createEditableHeading({
      text: state.journal.headings.habits,
      defaultText: DEFAULT_HEADINGS.habits,
      maxLength: 24,
      onCommit: (val) => {
        state.journal.headings.habits = val || DEFAULT_HEADINGS.habits;
        scheduleSave();
      }
    });
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'inline-add-habit';
    addBtn.textContent = '+';
    addBtn.title = 'Add or manage habits';
    addBtn.addEventListener('click', () => openHabitsModal(true));

    superHeader.appendChild(titleEl);
    superHeader.appendChild(addBtn);
    container.appendChild(superHeader);

    // Habit Column Headers + Column Frames + Daily Squares
    layout.habitCols.forEach(({ habit, col, idx }) => {
      const header = document.createElement('div');
      header.className = 'habit-col-header';
      header.style.left = `calc(${col} * var(--cell))`;
      header.title = `${habit.name} (click to manage habits)`;
      header.addEventListener('click', () => openHabitsModal(false));

      const label = document.createElement('span');
      label.className = 'habit-col-label';
      label.textContent = habit.name;
      header.appendChild(label);
      container.appendChild(header);

      // Subtle frame around habit column
      const frame = document.createElement('div');
      frame.className = 'habit-col-frame';
      frame.style.left = `calc(${col} * var(--cell))`;
      frame.style.top = 'calc(6 * var(--cell))';
      frame.style.height = `calc(${daysInMonth} * var(--cell))`;
      frame.style.borderTop = '1.5px solid rgba(70, 62, 50, 0.45)';
      frame.style.borderBottom = '1px solid rgba(70, 62, 50, 0.35)';
      container.appendChild(frame);

      for (let d = 1; d <= daysInMonth; d += 1) {
        const cellBtn = document.createElement('button');
        cellBtn.type = 'button';
        cellBtn.className = 'habit-cell';
        cellBtn.style.left = `calc(${col} * var(--cell))`;
        cellBtn.style.top = `calc(${6 + d - 1} * var(--cell))`;
        cellBtn.dataset.day = String(d);
        cellBtn.dataset.habitId = habit.id;
        cellBtn.setAttribute('aria-label', `Day ${d}, ${habit.name}`);

        const status = monthData.checks[d]?.[habit.id] || '';
        applyCellState(cellBtn, status, d, idx);

        cellBtn.addEventListener('click', (e) => {
          const tapKey = `${state.currentMonth}:${d}:${habit.id}`;
          if (e.shiftKey) {
            if (pendingHabitTap) {
              clearTimeout(pendingHabitTap.timer);
              pendingHabitTap = null;
            }
            toggleHabitCell(d, habit.id, idx, 'missed', cellBtn);
            return;
          }
          if (pendingHabitTap && pendingHabitTap.key === tapKey) {
            clearTimeout(pendingHabitTap.timer);
            pendingHabitTap = null;
            toggleHabitCell(d, habit.id, idx, 'missed', cellBtn);
            return;
          }
          if (pendingHabitTap) {
            flushPendingHabitTap();
          }
          const modeAtTap = state.penMode;
          pendingHabitTap = {
            key: tapKey,
            timer: setTimeout(() => {
              if (pendingHabitTap && pendingHabitTap.key === tapKey) {
                pendingHabitTap = null;
              }
              toggleHabitCell(d, habit.id, idx, modeAtTap, cellBtn);
            }, 250),
            commitSingle: () => toggleHabitCell(d, habit.id, idx, modeAtTap, cellBtn)
          };
        });

        cellBtn.addEventListener('mouseenter', () => highlightDayRow(d));
        cellBtn.addEventListener('mouseleave', () => highlightDayRow(null));

        container.appendChild(cellBtn);
      }
    });

    // Graph Header + Axis + Interactive SVG Plot Layer
    renderGraphSection(container, layout, monthData, daysInMonth, graphConfig);

    // Right Margin Overall Goal (vertical text on right edge)
    const goalWrap = document.createElement('div');
    goalWrap.className = 'margin-goal-wrap';
    goalWrap.style.left = `calc(${layout.goalCol} * var(--cell))`;

    const goalInput = document.createElement('textarea');
    goalInput.className = 'margin-goal-input';
    goalInput.value = monthData.goal || '';
    goalInput.placeholder = `${formatMonthTitle(key).split(' ')[0]} Overall Goal: write your monthly focus here...`;
    goalInput.setAttribute('aria-label', 'Monthly overall goal');
    goalInput.addEventListener('input', (e) => {
      monthData.goal = e.target.value;
      scheduleSave();
    });

    goalWrap.appendChild(goalInput);
    container.appendChild(goalWrap);
    applyResponsiveBookLayout();
  }

  function applyCellState(btn, status, day, habitIdx) {
    btn.classList.remove('is-done', 'is-missed');
    if (status === 'done') btn.classList.add('is-done');
    if (status === 'missed') btn.classList.add('is-missed');
    btn.setAttribute('aria-pressed', status === 'done' ? 'true' : 'false');
    btn.innerHTML = createTickSvg(status, day, habitIdx);
  }

  function toggleHabitCell(day, habitId, habitIdx, targetMode, btn) {
    const monthData = ensureMonthData(state.currentMonth);
    if (!monthData.checks[day]) monthData.checks[day] = {};
    const current = monthData.checks[day][habitId] || '';
    const next = current === targetMode ? '' : targetMode;

    if (next) {
      monthData.checks[day][habitId] = next;
    } else {
      delete monthData.checks[day][habitId];
    }

    applyCellState(btn, next, day, habitIdx);
    updateStatsBlock();
    scheduleSave(true);
  }

  /* =========================================================
     VERTICAL LINE GRAPH RENDERING & INTERACTION
     ========================================================= */
  function renderGraphSection(container, layout, monthData, daysInMonth, graphConfig) {
    const { graphStartCol, graphCols, ticks } = layout;

    // Graph Title (inline editable) + Settings Cog Button
    const titleWrap = document.createElement('div');
    titleWrap.className = 'graph-header-wrap';
    titleWrap.style.left = `calc(${graphStartCol} * var(--cell))`;
    titleWrap.style.width = `calc(${graphCols} * var(--cell))`;

    const graphTitleEl = createEditableHeading({
      text: graphConfig.title,
      defaultText: 'Sleep (hrs)',
      maxLength: 24,
      onCommit: (val) => {
        graphConfig.title = val || 'Sleep (hrs)';
        updateStatsBlock();
        scheduleSave();
      }
    });

    const cogBtn = document.createElement('button');
    cogBtn.type = 'button';
    cogBtn.className = 'graph-settings-cog';
    cogBtn.innerHTML =
      '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><line x1="2" y1="4" x2="14" y2="4"/><circle cx="6" cy="4" r="1.5" fill="currentColor"/><line x1="2" y1="8" x2="14" y2="8"/><circle cx="11" cy="8" r="1.5" fill="currentColor"/><line x1="2" y1="12" x2="14" y2="12"/><circle cx="5" cy="12" r="1.5" fill="currentColor"/></svg>';
    cogBtn.title = 'Configure graph range & snap step';
    cogBtn.setAttribute('aria-label', 'Configure graph range and step');
    cogBtn.addEventListener('click', openGraphModal);

    titleWrap.appendChild(graphTitleEl);
    titleWrap.appendChild(cogBtn);
    container.appendChild(titleWrap);

    // Axis Ticks Row
    const axisRow = document.createElement('div');
    axisRow.className = 'graph-axis-row';
    axisRow.style.left = `calc(${graphStartCol} * var(--cell))`;
    axisRow.style.width = `calc(${graphCols} * var(--cell))`;

    ticks.forEach((val) => {
      const tick = document.createElement('span');
      tick.className = 'graph-axis-tick';
      const frac = (val - graphConfig.min) / (graphConfig.max - graphConfig.min);
      const pct = ((0.5 + frac * (graphCols - 1)) / graphCols) * 100;
      tick.style.left = `${pct}%`;
      tick.textContent = String(val);
      axisRow.appendChild(tick);
    });
    container.appendChild(axisRow);

    // Interactive SVG Plot Layer
    const plotLayer = document.createElement('div');
    plotLayer.className = 'graph-plot-layer';
    plotLayer.id = 'graph-plot-layer';
    plotLayer.style.left = `calc(${graphStartCol} * var(--cell))`;
    plotLayer.style.width = `calc(${graphCols} * var(--cell))`;
    plotLayer.style.height = `calc(${daysInMonth} * var(--cell))`;

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'graph-svg');
    svg.setAttribute('viewBox', `0 0 ${graphCols * SVG_UNIT} ${daysInMonth * SVG_UNIT}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    plotLayer.appendChild(svg);

    let hoverState = null;

    function valueToX(val) {
      const frac = (val - graphConfig.min) / (graphConfig.max - graphConfig.min);
      return (0.5 + frac * (graphCols - 1)) * SVG_UNIT;
    }

    function dayToY(day) {
      return (day - 0.5) * SVG_UNIT;
    }

    function pointerToDayValue(clientX, clientY) {
      const rect = plotLayer.getBoundingClientRect();

      let day;
      let norm;

      if (state.isRotated90) {
        // When the book is rotated 90deg clockwise, Day 1 sits at rect.right and Day N at rect.left;
        // graph min..max runs top-to-bottom along rect.top..rect.bottom.
        const relDay = Math.max(0, Math.min(rect.width - 1, rect.right - clientX));
        day = Math.max(1, Math.min(daysInMonth, Math.floor((relDay / rect.width) * daysInMonth) + 1));

        const relVal = Math.max(0, Math.min(rect.height, clientY - rect.top));
        const pad = rect.height / (graphCols * 2);
        const usableH = Math.max(1, rect.height - pad * 2);
        norm = Math.max(0, Math.min(1, (relVal - pad) / usableH));
      } else {
        const relX = Math.max(0, Math.min(rect.width, clientX - rect.left));
        const relY = Math.max(0, Math.min(rect.height - 1, clientY - rect.top));
        day = Math.max(1, Math.min(daysInMonth, Math.floor((relY / rect.height) * daysInMonth) + 1));

        const pad = rect.width / (graphCols * 2);
        const usableW = Math.max(1, rect.width - pad * 2);
        norm = Math.max(0, Math.min(1, (relX - pad) / usableW));
      }

      const rawVal = graphConfig.min + norm * (graphConfig.max - graphConfig.min);
      const step = graphConfig.step || 0.5;
      const snapped = Math.round((rawVal - graphConfig.min) / step) * step + graphConfig.min;
      const clamped = Math.max(graphConfig.min, Math.min(graphConfig.max, Math.round(snapped * 100) / 100));

      return { day, value: clamped };
    }

    function redrawGraphSvg() {
      svg.innerHTML = '';

      // Collect recorded points in chronological order
      const points = [];
      for (let d = 1; d <= daysInMonth; d += 1) {
        const val = monthData.graph[d];
        if (typeof val === 'number' && Number.isFinite(val)) {
          points.push({ day: d, val, x: valueToX(val), y: dayToY(d) });
        }
      }

      // Draw connecting segments (solid for consecutive days, subtle dashed across gaps)
      for (let i = 1; i < points.length; i += 1) {
        const prev = points[i - 1];
        const curr = points[i];
        const line = document.createElementNS(svgNS, 'line');
        line.setAttribute('x1', prev.x.toFixed(2));
        line.setAttribute('y1', prev.y.toFixed(2));
        line.setAttribute('x2', curr.x.toFixed(2));
        line.setAttribute('y2', curr.y.toFixed(2));
        line.setAttribute(
          'class',
          curr.day - prev.day === 1 ? 'graph-line-solid' : 'graph-line-dashed'
        );
        svg.appendChild(line);
      }

      // Hover preview crosshair & ghost dot
      if (hoverState) {
        const py = dayToY(hoverState.day);
        const px = valueToX(hoverState.value);

        const guide = document.createElementNS(svgNS, 'line');
        guide.setAttribute('x1', '0');
        guide.setAttribute('y1', py.toFixed(2));
        guide.setAttribute('x2', String(graphCols * SVG_UNIT));
        guide.setAttribute('y2', py.toFixed(2));
        guide.setAttribute('class', 'graph-preview-line');
        svg.appendChild(guide);

        const ghost = document.createElementNS(svgNS, 'circle');
        ghost.setAttribute('cx', px.toFixed(2));
        ghost.setAttribute('cy', py.toFixed(2));
        ghost.setAttribute('r', '3.6');
        ghost.setAttribute('class', 'graph-preview-dot');
        svg.appendChild(ghost);
      }

      // Draw plotted ink dots
      points.forEach((pt) => {
        const dot = document.createElementNS(svgNS, 'circle');
        dot.setAttribute('cx', pt.x.toFixed(2));
        dot.setAttribute('cy', pt.y.toFixed(2));
        dot.setAttribute('r', '3.4');
        dot.setAttribute('class', 'graph-dot');
        svg.appendChild(dot);
      });
    }

    plotLayer.addEventListener('mousemove', (e) => {
      if (window.matchMedia('(pointer: coarse)').matches) return;
      hoverState = pointerToDayValue(e.clientX, e.clientY);
      highlightDayRow(hoverState.day);
      redrawGraphSvg();

      els.graphTooltip.textContent = `Day ${hoverState.day} • ${graphConfig.title}: ${hoverState.value}`;
      els.graphTooltip.classList.remove('hidden');
      const tipWidth = els.graphTooltip.offsetWidth || 160;
      const tipX = Math.max(8, Math.min(window.innerWidth - tipWidth - 12, e.clientX + 14));
      const tipY = Math.max(8, e.clientY - 12);
      els.graphTooltip.style.left = `${tipX}px`;
      els.graphTooltip.style.top = `${tipY}px`;
    });

    plotLayer.addEventListener('mouseleave', () => {
      hoverState = null;
      highlightDayRow(null);
      redrawGraphSvg();
      els.graphTooltip.classList.add('hidden');
    });

    plotLayer.addEventListener('click', (e) => {
      const { day, value } = pointerToDayValue(e.clientX, e.clientY);
      if (monthData.graph[day] === value) {
        delete monthData.graph[day];
      } else {
        monthData.graph[day] = value;
      }
      if (window.matchMedia('(pointer: coarse)').matches) {
        hoverState = null;
        els.graphTooltip.classList.add('hidden');
      }
      redrawGraphSvg();
      updateStatsBlock();
      scheduleSave(true);
    });

    plotLayer.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const { day } = pointerToDayValue(e.clientX, e.clientY);
      if (day in monthData.graph) {
        delete monthData.graph[day];
        redrawGraphSvg();
        updateStatsBlock();
        scheduleSave(true);
      }
    });

    redrawGraphSvg();
    container.appendChild(plotLayer);
  }

  /* =========================================================
     CROSS-SPINE ROW HIGHLIGHTING & FULL BOOK RENDER
     ========================================================= */
  function highlightDayRow(day) {
    if (state.hoveredDay === day) return;
    if (state.hoveredDay !== null) {
      document
        .querySelectorAll(`.day-row[data-day-row="${state.hoveredDay}"]`)
        .forEach((el) => el.classList.remove('is-hovered'));
    }
    state.hoveredDay = day;
    if (day !== null) {
      document
        .querySelectorAll(`.day-row[data-day-row="${day}"]`)
        .forEach((el) => el.classList.add('is-hovered'));
    }
  }

  function applyPreferencesToBody() {
    const prefs = state.journal.preferences;
    const classesToStrip = [
      ...FONT_OPTIONS.map((f) => `font-${f.id}`),
      ...INK_OPTIONS.map((i) => `ink-${i.id}`),
      ...BOOK_THEMES.map((t) => `theme-${t.id}`),
      ...GRID_STYLES.map((g) => `grid-${g.id}`),
      'weight-fine',
      'weight-medium',
      'weight-bold'
    ];
    document.body.classList.remove(...classesToStrip);
    document.body.classList.add(
      `font-${prefs.fontStyle}`,
      `ink-${prefs.inkColor}`,
      `theme-${prefs.bookTheme}`,
      `grid-${prefs.gridStyle}`,
      `weight-${prefs.penWeight}`
    );

    if (els.deskPen) {
      els.deskPen.className = `desk-pen pen-${prefs.penModel}`;
    }

    const inkObj = INK_OPTIONS.find((i) => i.id === prefs.inkColor) || INK_OPTIONS[0];
    if (els.toolbarInkDot) {
      els.toolbarInkDot.style.background = inkObj.swatch;
    }
  }

  function applyResponsiveBookLayout() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isTouchOnly =
      window.matchMedia('(hover: none) and (pointer: coarse)').matches &&
      !window.matchMedia('(any-pointer: fine)').matches;
    const isLandscape = vw > vh;
    const isPortraitPhone =
      (isTouchOnly && !isLandscape && vw <= 920) || (!isLandscape && vw <= 540);

    document.body.classList.remove('is-rotated-90', 'is-zoomed-pan');

    const barHeight = els.deskBar ? els.deskBar.offsetHeight : 60;
    const tipExtra =
      els.welcomeTip && !els.welcomeTip.classList.contains('hidden')
        ? els.welcomeTip.offsetHeight + 14
        : 0;
    const errExtra =
      els.cloudErrorBanner && !els.cloudErrorBanner.classList.contains('hidden')
        ? els.cloudErrorBanner.offsetHeight + 12
        : 0;
    const hintExtra = els.deskHint ? els.deskHint.offsetHeight + 14 : 32;
    const mobilePenExtra = isPortraitPhone ? 38 : 0;
    const stageChrome = isPortraitPhone ? 34 : 58;
    const penExtra = !isPortraitPhone ? 46 : 0;
    const availW = Math.max(260, vw - (isPortraitPhone ? 14 : 36 + penExtra));
    const availH = Math.max(
      220,
      vh - barHeight - tipExtra - errExtra - hintExtra - mobilePenExtra - stageChrome
    );

    const natW = els.bookCover.offsetWidth || 980;
    const natH = els.bookCover.offsetHeight || 780;

    let fitScale = 1;
    let rotateDeg = 0;

    if (isPortraitPhone) {
      rotateDeg = 90;
      state.isRotated90 = true;
      document.body.classList.add('is-rotated-90');
      fitScale = Math.min(availW / natH, availH / natW, 1);
    } else {
      state.isRotated90 = false;
      fitScale = Math.min(availW / natW, availH / natH, 1);
    }

    const scale = Math.min(MAX_ZOOM, Math.max(0.42, fitScale * state.userZoom));
    const visualW = rotateDeg ? natH * scale : natW * scale;
    const visualH = rotateDeg ? natW * scale : natH * scale;
    const needsPan =
      state.userZoom > 1.01 || visualW > availW + 2 || visualH > availH + 2;

    if (needsPan) {
      document.body.classList.add('is-zoomed-pan');
      const wrapTop = Math.max(barHeight, Math.round(els.bookScrollWrap.getBoundingClientRect().top));
      const panMaxH = Math.max(220, vh - wrapTop - hintExtra - 18);
      els.bookScrollWrap.style.maxHeight = `${panMaxH}px`;
    } else {
      els.bookScrollWrap.style.maxHeight = '';
      els.bookScrollWrap.scrollLeft = 0;
      els.bookScrollWrap.scrollTop = 0;
    }

    const isNaturalUnscaled =
      !rotateDeg && Math.abs(state.userZoom - 1) < 0.001 && fitScale >= 0.995;

    if (isNaturalUnscaled) {
      els.bookStageBox.style.width = '';
      els.bookStageBox.style.height = '';
      els.bookCover.style.position = '';
      els.bookCover.style.left = '';
      els.bookCover.style.top = '';
      els.bookCover.style.transform = '';
      return;
    }

    els.bookStageBox.style.width = `${Math.ceil(visualW)}px`;
    els.bookStageBox.style.height = `${Math.ceil(visualH)}px`;
    els.bookCover.style.position = 'absolute';
    els.bookCover.style.left = '50%';
    els.bookCover.style.top = '50%';
    els.bookCover.style.transform = rotateDeg
      ? `translate(-50%, -50%) rotate(${rotateDeg}deg) scale(${scale.toFixed(4)})`
      : `translate(-50%, -50%) scale(${scale.toFixed(4)})`;
  }

  function hasOpenModal() {
    return Boolean(document.querySelector('.modal-backdrop:not(.hidden)'));
  }

  function isInteractiveTarget(target) {
    if (!target || !target.closest) return false;
    return Boolean(
      target.closest(
        'button, input, textarea, select, option, a, [role="button"], [contenteditable="true"], .graph-plot-layer, .graph-settings-cog, .desk-pen, .win-row, .habit-cell'
      )
    );
  }

  function setBookZoom(nextZoom, anchorX = null, anchorY = null, instant = true) {
    const clampedRaw = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
    const clamped = Math.abs(clampedRaw - 1) < 0.008 ? 1 : clampedRaw;

    const wrap = els.bookScrollWrap;
    const box = els.bookStageBox;
    let u = 0.5;
    let v = 0.5;
    let hasAnchor = false;
    if (typeof anchorX === 'number' && typeof anchorY === 'number' && box && wrap) {
      const r0 = box.getBoundingClientRect();
      if (r0.width > 0 && r0.height > 0) {
        u = (anchorX - r0.left) / r0.width;
        v = (anchorY - r0.top) / r0.height;
        hasAnchor = true;
      }
    }

    if (instant) {
      document.body.classList.add('is-zooming');
      if (state.zoomTimer) clearTimeout(state.zoomTimer);
      state.zoomTimer = setTimeout(() => {
        document.body.classList.remove('is-zooming');
        state.zoomTimer = null;
      }, 140);
    } else {
      document.body.classList.remove('is-zooming');
    }

    state.userZoom = clamped;
    applyResponsiveBookLayout();

    if (hasAnchor && clamped > 1.01 && document.body.classList.contains('is-zoomed-pan')) {
      const r1 = box.getBoundingClientRect();
      const targetX = r1.left + u * r1.width;
      const targetY = r1.top + v * r1.height;
      wrap.scrollLeft += targetX - anchorX;
      wrap.scrollTop += targetY - anchorY;
    }
  }

  function bindZoomGestures() {
    let ctrlKeyHeld = false;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Control') ctrlKeyHeld = true;
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'Control') ctrlKeyHeld = false;
    });
    window.addEventListener('blur', () => {
      ctrlKeyHeld = false;
    });

    // 1. Trackpad two-finger pinch & Ctrl/Cmd + mouse wheel zoom
    window.addEventListener(
      'wheel',
      (e) => {
        if ((!e.ctrlKey && !e.metaKey && !ctrlKeyHeld) || hasOpenModal()) return;
        e.preventDefault();
        const dy =
          e.deltaMode === 1
            ? e.deltaY * 32
            : e.deltaMode === 2
              ? e.deltaY * 400
              : e.deltaY;
        const factor = Math.exp(-dy * 0.0024);
        setBookZoom(state.userZoom * factor, e.clientX, e.clientY, true);
      },
      { passive: false }
    );

    // 2. Safari macOS trackpad gesture events
    let gestureStartZoom = 1;
    window.addEventListener('gesturestart', (e) => {
      if (hasOpenModal()) return;
      e.preventDefault();
      gestureStartZoom = state.userZoom;
    });
    window.addEventListener('gesturechange', (e) => {
      if (hasOpenModal()) return;
      e.preventDefault();
      const r = els.bookStageBox.getBoundingClientRect();
      setBookZoom(
        gestureStartZoom * (e.scale || 1),
        r.left + r.width / 2,
        r.top + r.height / 2,
        true
      );
    });

    // 3. Keyboard shortcuts: Ctrl/Cmd + '+', '-', '0'
    window.addEventListener('keydown', (e) => {
      if (hasOpenModal()) return;
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') {
          e.preventDefault();
          const r = els.bookStageBox.getBoundingClientRect();
          setBookZoom(state.userZoom * 1.16, r.left + r.width / 2, r.top + r.height / 2, false);
        } else if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') {
          e.preventDefault();
          const r = els.bookStageBox.getBoundingClientRect();
          setBookZoom(state.userZoom / 1.16, r.left + r.width / 2, r.top + r.height / 2, false);
        } else if (e.key === '0' || e.code === 'Numpad0') {
          e.preventDefault();
          setBookZoom(1, null, null, false);
        }
      }
    });

    // 4. Touchscreen two-finger pinch zoom
    let pinchStartDist = 0;
    let pinchStartZoom = 1;

    function getTouchMetrics(touches) {
      const [a, b] = [touches[0], touches[1]];
      return {
        dist: Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY),
        midX: (a.clientX + b.clientX) / 2,
        midY: (a.clientY + b.clientY) / 2
      };
    }

    els.bookScrollWrap.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 2 && !hasOpenModal()) {
          pinchStartDist = Math.max(10, getTouchMetrics(e.touches).dist);
          pinchStartZoom = state.userZoom;
        }
      },
      { passive: true }
    );

    els.bookScrollWrap.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length === 2 && pinchStartDist > 0 && !hasOpenModal()) {
          e.preventDefault();
          const { dist, midX, midY } = getTouchMetrics(e.touches);
          setBookZoom(pinchStartZoom * (dist / pinchStartDist), midX, midY, true);
        }
      },
      { passive: false }
    );

    const endPinch = (e) => {
      if (e.touches.length < 2) {
        pinchStartDist = 0;
      }
    };
    els.bookScrollWrap.addEventListener('touchend', endPinch, { passive: true });
    els.bookScrollWrap.addEventListener('touchcancel', endPinch, { passive: true });

    // 5. Double-click blank paper / desk to toggle zoom or reset cleanly
    if (els.deskStage) {
      els.deskStage.addEventListener('dblclick', (e) => {
        if (hasOpenModal()) return;
        if (
          isInteractiveTarget(e.target) ||
          e.target.closest('.desk-bar, .welcome-tip, .cloud-error-banner')
        ) {
          return;
        }
        if (e.target.closest('#book-cover')) {
          const targetZoom = state.userZoom > 1.05 ? 1 : 1.55;
          setBookZoom(targetZoom, e.clientX, e.clientY, false);
        } else if (state.userZoom !== 1) {
          setBookZoom(1, null, null, false);
        }
      });
    }

    // 6. Drag-to-pan on non-interactive surfaces when zoomed beyond viewport
    let panState = null;

    els.bookScrollWrap.addEventListener('pointerdown', (e) => {
      if (
        e.pointerType !== 'mouse' ||
        e.button !== 0 ||
        hasOpenModal() ||
        !document.body.classList.contains('is-zoomed-pan')
      ) {
        return;
      }
      if (isInteractiveTarget(e.target)) return;
      panState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        scrollLeft: els.bookScrollWrap.scrollLeft,
        scrollTop: els.bookScrollWrap.scrollTop,
        active: false
      };
    });

    window.addEventListener('pointermove', (e) => {
      if (!panState || e.pointerId !== panState.pointerId) return;
      const dx = e.clientX - panState.startX;
      const dy = e.clientY - panState.startY;
      if (!panState.active && Math.hypot(dx, dy) > 5) {
        panState.active = true;
        document.body.classList.add('is-panning');
      }
      if (panState.active) {
        els.bookScrollWrap.scrollLeft = panState.scrollLeft - dx;
        els.bookScrollWrap.scrollTop = panState.scrollTop - dy;
      }
    });

    const stopPan = (e) => {
      if (!panState || (e && e.pointerId !== panState.pointerId)) return;
      if (panState.active) {
        document.body.classList.remove('is-panning');
      }
      panState = null;
    };
    window.addEventListener('pointerup', stopPan);
    window.addEventListener('pointercancel', stopPan);
  }

  function formatMonthNavLabel(monthKey) {
    const [yStr, mStr] = monthKey.split('-');
    const dt = new Date(Number(yStr), Number(mStr) - 1, 1);
    return dt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  function monthHasEntries(monthKey) {
    const m = state.journal.months?.[monthKey];
    if (!m || typeof m !== 'object') return false;
    return Boolean(
      (m.moments && Object.keys(m.moments).length > 0) ||
        (m.checks &&
          Object.values(m.checks).some(
            (dayMap) => dayMap && Object.keys(dayMap).length > 0
          )) ||
        (m.graph && Object.keys(m.graph).length > 0) ||
        (Array.isArray(m.wins) && m.wins.some((w) => w && w.trim())) ||
        (m.notes && m.notes.trim()) ||
        (m.goal && m.goal.trim())
    );
  }

  function renderMonthPopover() {
    if (!els.mpYearLabel || !els.mpMonthGrid) return;
    const SHORT_MONTHS = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec'
    ];
    const todayKey = getTodayMonthKey();
    els.mpYearLabel.textContent = String(state.pickerYear);
    els.mpMonthGrid.innerHTML = '';

    SHORT_MONTHS.forEach((name, idx) => {
      const mKey = `${state.pickerYear}-${String(idx + 1).padStart(2, '0')}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mp-month-btn';
      btn.textContent = name;
      btn.dataset.monthKey = mKey;
      if (mKey === state.currentMonth) btn.classList.add('is-selected');
      if (mKey === todayKey) btn.classList.add('is-current');
      if (monthHasEntries(mKey)) btn.classList.add('has-data');
      btn.addEventListener('click', () => {
        closeMonthPopover();
        navigateToMonth(mKey);
      });
      els.mpMonthGrid.appendChild(btn);
    });
  }

  function openMonthPopover() {
    if (!els.monthPopover || !els.monthPickerBtn) return;
    state.pickerYear = Number(state.currentMonth.slice(0, 4)) || new Date().getFullYear();
    renderMonthPopover();
    els.monthPopover.classList.remove('hidden');
    els.monthPickerBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMonthPopover() {
    if (!els.monthPopover || !els.monthPickerBtn) return;
    els.monthPopover.classList.add('hidden');
    els.monthPickerBtn.setAttribute('aria-expanded', 'false');
  }

  function isMonthPopoverOpen() {
    return Boolean(els.monthPopover && !els.monthPopover.classList.contains('hidden'));
  }

  function renderBook(animateFlip = false) {
    applyPreferencesToBody();
    if (els.monthPickerLabel) {
      els.monthPickerLabel.textContent = formatMonthNavLabel(state.currentMonth);
    }
    if (isMonthPopoverOpen()) {
      renderMonthPopover();
    }
    renderLeftPage();
    renderRightPage();
    if (!state.demoActive && isJournalEmpty() && !sessionStorage.getItem('habitBookTipDismissed')) {
      els.welcomeTip.classList.remove('hidden');
    } else {
      els.welcomeTip.classList.add('hidden');
    }

    applyResponsiveBookLayout();

    if (animateFlip) {
      els.bookCover.classList.remove('page-flip');
      void els.bookCover.offsetWidth;
      els.bookCover.classList.add('page-flip');
    }
  }

  function navigateToMonth(nextKey) {
    flushPendingHabitTap();
    if (!/^\d{4}-\d{2}$/.test(nextKey) || nextKey === state.currentMonth) return;
    if (state.demoActive) {
      exitDemoPreview(nextKey);
      return;
    }
    state.currentMonth = nextKey;
    renderBook(true);
  }

  /* =========================================================
     MODALS: HABITS, GRAPH, STYLE, BACKUP
     ========================================================= */
  function openModal(modalEl) {
    modalEl.classList.remove('hidden');
  }

  function closeModal(modalEl) {
    closeThemedSelectMenu();
    modalEl.classList.add('hidden');
  }

  function openHabitsModal(focusAddInput = false) {
    renderHabitManagerList();
    openModal(els.modalHabits);
    if (focusAddInput) {
      setTimeout(() => els.newHabitName.focus(), 40);
    }
  }

  function renderHabitManagerList() {
    const list = els.habitManagerList;
    list.innerHTML = '';

    state.journal.habits.forEach((habit, index) => {
      const li = document.createElement('li');
      li.className = 'habit-manager-item';

      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.maxLength = 24;
      nameInput.value = habit.name;
      nameInput.setAttribute('aria-label', `Rename habit ${habit.name}`);
      nameInput.addEventListener('input', (e) => {
        habit.name = e.target.value.trim() || 'Habit';
        renderRightPage();
        updateStatsBlock();
        scheduleSave();
      });

      const gapBtn = document.createElement('button');
      gapBtn.type = 'button';
      gapBtn.className = `icon-btn ${habit.gapAfter ? 'is-active' : ''}`;
      gapBtn.textContent = 'Gap';
      gapBtn.title = 'Add a 1-square spacer gap after this column';
      gapBtn.addEventListener('click', () => {
        habit.gapAfter = !habit.gapAfter;
        renderHabitManagerList();
        renderRightPage();
        scheduleSave();
      });

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'icon-btn';
      upBtn.textContent = '↑';
      upBtn.disabled = index === 0;
      upBtn.title = 'Move left';
      upBtn.addEventListener('click', () => {
        if (index === 0) return;
        const arr = state.journal.habits;
        [arr[index - 1], arr[index]] = [arr[index], arr[index - 1]];
        renderHabitManagerList();
        renderRightPage();
        scheduleSave();
      });

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'icon-btn';
      downBtn.textContent = '↓';
      downBtn.disabled = index === state.journal.habits.length - 1;
      downBtn.title = 'Move right';
      downBtn.addEventListener('click', () => {
        const arr = state.journal.habits;
        if (index >= arr.length - 1) return;
        [arr[index], arr[index + 1]] = [arr[index + 1], arr[index]];
        renderHabitManagerList();
        renderRightPage();
        scheduleSave();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'icon-btn danger';
      delBtn.textContent = '✕';
      delBtn.title = 'Remove habit column';
      delBtn.addEventListener('click', () => {
        if (state.journal.habits.length <= 1) {
          alert('Keep at least 1 habit column in your book.');
          return;
        }
        state.journal.habits.splice(index, 1);
        renderHabitManagerList();
        renderRightPage();
        updateStatsBlock();
        scheduleSave();
      });

      li.append(nameInput, gapBtn, upBtn, downBtn, delBtn);
      list.appendChild(li);
    });
    applyResponsiveBookLayout();
  }

  function openGraphModal() {
    const cfg = state.journal.graphConfig;
    els.graphTitleInput.value = cfg.title;
    els.graphMinInput.value = String(cfg.min);
    els.graphMaxInput.value = String(cfg.max);
    els.graphStepInput.value = String(cfg.step);
    syncAllThemedSelects();
    openModal(els.modalGraph);
  }

  function renderCustomizerOptions() {
    const prefs = state.journal.preferences;

    // 1. Pen Models
    els.penModelGrid.innerHTML = '';
    PEN_MODELS.forEach((pen) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-card ${prefs.penModel === pen.id ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="pen-preview-pill" style="background:${pen.preview}"></span>
        <span>${escapeHtml(pen.label)}</span>
      `;
      btn.addEventListener('click', () => {
        prefs.penModel = pen.id;
        if (pen.defaultInk) {
          prefs.inkColor = pen.defaultInk;
        }
        applyPreferencesToBody();
        renderCustomizerOptions();
        scheduleSave();
      });
      els.penModelGrid.appendChild(btn);
    });

    // 2. Ink Colors
    els.inkColorGrid.innerHTML = '';
    INK_OPTIONS.forEach((ink) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `ink-chip ${prefs.inkColor === ink.id ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="ink-dot-sample" style="background:${ink.swatch}"></span>
        <span>${escapeHtml(ink.label)}</span>
      `;
      btn.addEventListener('click', () => {
        prefs.inkColor = ink.id;
        applyPreferencesToBody();
        renderCustomizerOptions();
        scheduleSave();
      });
      els.inkColorGrid.appendChild(btn);
    });

    // 3. Weight & Tick selects
    els.prefWeight.value = prefs.penWeight;
    els.prefTick.value = prefs.tickStyle;
    syncAllThemedSelects();

    // 4. Font Cards
    els.fontOptionGrid.innerHTML = '';
    FONT_OPTIONS.forEach((font) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `font-card ${prefs.fontStyle === font.id ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="font-card-sample" style="font-family:${font.family}">Habits &amp; Moments 123</span>
        <span class="font-card-meta">${escapeHtml(font.label)} · ${escapeHtml(font.desc)}</span>
      `;
      btn.addEventListener('click', () => {
        prefs.fontStyle = font.id;
        applyPreferencesToBody();
        renderCustomizerOptions();
        scheduleSave();
      });
      els.fontOptionGrid.appendChild(btn);
    });

    // 5. Book & Paper Themes
    els.bookThemeGrid.innerHTML = '';
    BOOK_THEMES.forEach((theme) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `theme-card ${prefs.bookTheme === theme.id ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="theme-swatch-pair">
          <span style="background:${theme.cover}"></span>
          <span style="background:${theme.paper}"></span>
        </span>
        <span>${escapeHtml(theme.label)}</span>
      `;
      btn.addEventListener('click', () => {
        prefs.bookTheme = theme.id;
        applyPreferencesToBody();
        renderCustomizerOptions();
        scheduleSave();
      });
      els.bookThemeGrid.appendChild(btn);
    });

    // 6. Grid Styles
    els.gridStyleGrid.innerHTML = '';
    GRID_STYLES.forEach((grid) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-card ${prefs.gridStyle === grid.id ? 'active' : ''}`;
      btn.textContent = grid.label;
      btn.addEventListener('click', () => {
        prefs.gridStyle = grid.id;
        applyPreferencesToBody();
        renderCustomizerOptions();
        scheduleSave();
      });
      els.gridStyleGrid.appendChild(btn);
    });

    // 7. Headings Tab Inputs
    const headings = state.journal.headings;
    const monthData = ensureMonthData(state.currentMonth);
    els.headingInputMoments.value = headings.moments;
    els.headingInputWins.value = headings.wins;
    els.headingInputStats.value = headings.stats;
    els.headingInputNotes.value = headings.notes;
    els.headingInputHabits.value = headings.habits;
    els.headingInputGraph.value = state.journal.graphConfig.title;
    els.headingInputMonth.value = monthData.customTitle || '';
    els.headingInputMonth.placeholder = `Default: ${formatMonthTitle(state.currentMonth)}`;
  }

  function switchStyleTab(tabName) {
    closeThemedSelectMenu();
    document.querySelectorAll('.style-tab').forEach((tab) => {
      const isActive = tab.dataset.tab === tabName;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    document.querySelectorAll('.style-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.dataset.panel === tabName);
    });
  }

  function openStyleModal(initialTab = 'pens') {
    switchStyleTab(initialTab);
    renderCustomizerOptions();
    openModal(els.modalStyle);
  }

  /* =========================================================
     DEMO SPREAD TOGGLE (NON-DESTRUCTIVE PREVIEW)
     ========================================================= */
  function updateDemoToggleUi() {
    if (!els.btnDemo) return;
    if (state.demoActive) {
      els.btnDemo.textContent = 'Exit Demo';
      els.btnDemo.classList.add('is-demo-active');
      els.btnDemo.setAttribute('aria-pressed', 'true');
      els.btnDemo.title = 'Return to your original month and saved tasks';
    } else {
      els.btnDemo.textContent = 'Demo Spread';
      els.btnDemo.classList.remove('is-demo-active');
      els.btnDemo.setAttribute('aria-pressed', 'false');
      els.btnDemo.title = 'Preview filled September 2025 demo spread (toggle to undo)';
    }
  }

  function restoreSavedStatusLabel() {
    if (state.cloudUser) {
      setSaveStatus(state.lastCloudError ? 'local-only' : 'saved', state.lastCloudError ? 'Cloud setup needed' : 'Synced', state.lastCloudError || 'Synced');
    } else if (state.serverMode) {
      setSaveStatus('saved', 'Saved locally');
    } else {
      setSaveStatus('local-only', 'Saved in browser');
    }
  }

  function exitDemoPreview(targetMonth = null) {
    if (!state.demoActive || !state.demoSavedState) return;
    pendingHabitTap = null;
    state.journal = structuredClone(state.demoSavedState.journal);
    const restoreMonth = targetMonth || state.demoSavedState.month;
    state.demoSavedState = null;
    state.demoActive = false;
    state.currentMonth = restoreMonth;
    updateDemoToggleUi();
    restoreSavedStatusLabel();
    renderBook(true);
  }

  function toggleDemoSpread() {
    if (state.demoActive) {
      exitDemoPreview();
      return;
    }

    flushPendingSaves();
    const demoKey = '2025-09';
    state.demoSavedState = {
      journal: structuredClone(state.journal),
      month: state.currentMonth
    };
    state.demoActive = true;
    state.journal = structuredClone(state.demoSavedState.journal);

    const demoMoments = {
      1: 'Canadian playing Detch',
      2: 'First Presentation',
      3: 'Maxed Roth IRA',
      4: 'Football Started',
      5: 'Recognized on Meeting',
      6: '6k subs on YT',
      7: 'Football game w/ Dad',
      8: 'Won both Fantasy Match-ups',
      9: 'Meeting w/ Adam and James',
      10: '6.5k Subs on YT',
      11: 'Increased 401k to 20%',
      12: 'Made good Chicken Alfredo',
      13: 'Robots movie is good',
      14: 'Filmed new tax Rat video',
      15: "Dad's B-day",
      16: '2-0 on fantasy',
      17: 'Fed cut rates',
      18: 'Olipop is good',
      19: 'Installed new lights',
      20: 'Severance is good',
      21: 'Hit 7500 subs!',
      22: 'Finished Severance',
      23: 'Installed winch',
      24: 'New project started',
      25: 'Made investing video',
      26: 'Went on fun hike',
      27: 'Made good fried chicken',
      28: 'Jags won vs SF',
      29: 'Filmed Journal vid',
      30: 'Wrapped September strong'
    };

    const demoSleep = {
      1: 7.5, 2: 7.0, 3: 8.5, 4: 6.5, 5: 6.5, 6: 7.5, 7: 7.0, 8: 8.0, 9: 6.0, 10: 7.5,
      11: 8.5, 12: 7.5, 13: 7.0, 14: 7.5, 15: 7.0, 16: 6.5, 17: 7.5, 18: 8.0, 19: 6.0, 20: 7.0,
      21: 7.0, 22: 6.0, 23: 8.0, 24: 6.5, 25: 7.5, 26: 8.5, 27: 7.5, 28: 6.0, 29: 7.0, 30: 8.5
    };

    const checks = {};
    state.journal.habits.forEach((habit, hIdx) => {
      for (let d = 1; d <= 30; d += 1) {
        if (!checks[d]) checks[d] = {};
        const score = (d * 7 + hIdx * 13) % 10;
        if (score >= 3) {
          checks[d][habit.id] = 'done';
        } else if (score === 1) {
          checks[d][habit.id] = 'missed';
        }
      }
    });

    state.journal.months[demoKey] = {
      moments: demoMoments,
      wins: ['Got Promoted', 'First YT Payout', 'Side Hustle Up'],
      checks,
      graph: demoSleep,
      notes: 'Steady consistency across morning habits and sleep tracking.',
      goal: 'September Overall Goal: Train mind to be grateful for the good + bad every single day'
    };

    state.currentMonth = demoKey;
    updateDemoToggleUi();
    setSaveStatus(
      'saving',
      'Demo preview',
      'Viewing temporary Demo Spread — click Exit Demo to return to your saved tasks'
    );
    renderBook(true);
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  /* =========================================================
     WIRE EVENTS & BOOTSTRAP
     ========================================================= */
  /* =========================================================
     THEMED SELECT DROPDOWNS (WARM PAPER & ESPRESSO)
     ========================================================= */
  const themedSelectPairs = [];
  let activeThemedSelect = null;
  let themedSelectMenuEl = null;

  function ensureThemedSelectMenu() {
    if (themedSelectMenuEl) return themedSelectMenuEl;
    const menu = document.createElement('div');
    menu.id = 'themed-select-menu';
    menu.className = 'themed-select-menu hidden';
    menu.setAttribute('role', 'listbox');
    document.body.appendChild(menu);
    themedSelectMenuEl = menu;
    return menu;
  }

  function closeThemedSelectMenu(returnFocus = false) {
    if (!activeThemedSelect) return false;
    const prevBtn = activeThemedSelect.button;
    prevBtn.setAttribute('aria-expanded', 'false');
    activeThemedSelect = null;
    if (themedSelectMenuEl) {
      themedSelectMenuEl.classList.add('hidden');
      themedSelectMenuEl.innerHTML = '';
    }
    if (returnFocus) prevBtn.focus();
    return true;
  }

  function syncAllThemedSelects() {
    themedSelectPairs.forEach(({ select, labelEl }) => {
      const selected = select.options[select.selectedIndex] || select.options[0];
      labelEl.textContent = selected ? selected.textContent : '';
    });
  }

  function openThemedSelectMenu(pair) {
    const { select, button } = pair;
    if (activeThemedSelect && activeThemedSelect.select === select) {
      closeThemedSelectMenu();
      return;
    }
    closeThemedSelectMenu();

    const menu = ensureThemedSelectMenu();
    menu.innerHTML = '';
    activeThemedSelect = pair;
    button.setAttribute('aria-expanded', 'true');

    Array.from(select.options).forEach((opt) => {
      const optBtn = document.createElement('button');
      optBtn.type = 'button';
      optBtn.className = 'themed-select-option';
      optBtn.setAttribute('role', 'option');
      const isSelected = opt.value === select.value;
      optBtn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      if (isSelected) optBtn.classList.add('is-selected');

      const textSpan = document.createElement('span');
      textSpan.textContent = opt.textContent;
      optBtn.appendChild(textSpan);

      if (isSelected) {
        const checkSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        checkSvg.setAttribute('viewBox', '0 0 12 12');
        checkSvg.setAttribute('width', '12');
        checkSvg.setAttribute('height', '12');
        checkSvg.setAttribute('aria-hidden', 'true');
        checkSvg.innerHTML =
          '<path d="M2.2 6.3 L4.8 8.8 L9.8 3.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
        optBtn.appendChild(checkSvg);
      }

      optBtn.addEventListener('click', () => {
        if (select.value !== opt.value) {
          select.value = opt.value;
          select.dispatchEvent(new Event('change', { bubbles: true }));
        }
        syncAllThemedSelects();
        closeThemedSelectMenu(true);
      });

      menu.appendChild(optBtn);
    });

    const rect = button.getBoundingClientRect();
    const width = Math.min(window.innerWidth - 16, Math.max(rect.width, 190));
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));

    menu.style.width = `${width}px`;
    menu.style.left = `${left}px`;
    menu.style.top = '0px';
    menu.classList.remove('hidden');

    const menuHeight = menu.offsetHeight || 220;
    const fitsBelow = rect.bottom + 5 + menuHeight <= window.innerHeight - 8;
    const top = fitsBelow
      ? rect.bottom + 5
      : Math.max(8, rect.top - menuHeight - 5);
    menu.style.top = `${top}px`;
  }

  function initThemedSelects() {
    [els.prefWeight, els.prefTick, els.graphStepInput].forEach((select) => {
      if (!select || select.dataset.themedInit === '1') return;
      select.dataset.themedInit = '1';
      select.classList.add('themed-select-native');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `${select.id}-trigger`;
      btn.className = 'themed-select-btn';
      btn.setAttribute('aria-haspopup', 'listbox');
      btn.setAttribute('aria-expanded', 'false');

      const labelEl = document.createElement('span');
      const caretSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      caretSvg.setAttribute('class', 'themed-select-caret');
      caretSvg.setAttribute('viewBox', '0 0 12 12');
      caretSvg.setAttribute('width', '12');
      caretSvg.setAttribute('height', '12');
      caretSvg.setAttribute('aria-hidden', 'true');
      caretSvg.innerHTML =
        '<path d="M2.5 4.5 L6 8 L9.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';

      btn.append(labelEl, caretSvg);
      select.insertAdjacentElement('afterend', btn);

      const pair = { select, button: btn, labelEl };
      themedSelectPairs.push(pair);

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openThemedSelectMenu(pair);
      });

      select.addEventListener('change', syncAllThemedSelects);
    });

    syncAllThemedSelects();

    document.addEventListener('pointerdown', (e) => {
      if (!activeThemedSelect) return;
      if (
        e.target.closest('.themed-select-menu') ||
        e.target.closest('.themed-select-btn')
      ) {
        return;
      }
      closeThemedSelectMenu();
    });

    document.querySelectorAll('.modal-body').forEach((bodyEl) => {
      bodyEl.addEventListener('scroll', () => closeThemedSelectMenu());
    });
    window.addEventListener('resize', () => closeThemedSelectMenu());
  }

  function bindEvents() {
    initThemedSelects();
    els.btnPrevMonth.addEventListener('click', () => {
      navigateToMonth(shiftMonthKey(state.currentMonth, -1));
    });

    els.btnNextMonth.addEventListener('click', () => {
      navigateToMonth(shiftMonthKey(state.currentMonth, 1));
    });

    els.btnToday.addEventListener('click', () => {
      navigateToMonth(getTodayMonthKey());
    });

    bindZoomGestures();

    let resizeRaf = null;
    const scheduleLayoutUpdate = () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = null;
        applyResponsiveBookLayout();
      });
    };
    window.addEventListener('resize', scheduleLayoutUpdate);
    window.addEventListener('orientationchange', scheduleLayoutUpdate);

    els.monthPickerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isMonthPopoverOpen()) {
        closeMonthPopover();
      } else {
        openMonthPopover();
      }
    });

    els.btnMpPrevYear.addEventListener('click', () => {
      state.pickerYear -= 1;
      renderMonthPopover();
    });

    els.btnMpNextYear.addEventListener('click', () => {
      state.pickerYear += 1;
      renderMonthPopover();
    });

    els.btnMpThisMonth.addEventListener('click', () => {
      closeMonthPopover();
      navigateToMonth(getTodayMonthKey());
    });

    els.btnMpClose.addEventListener('click', closeMonthPopover);

    document.addEventListener('pointerdown', (e) => {
      if (isMonthPopoverOpen() && !e.target.closest('.month-picker-wrap')) {
        closeMonthPopover();
      }
    });

    els.btnModeDone.addEventListener('click', () => {
      state.penMode = 'done';
      els.btnModeDone.classList.add('active');
      els.btnModeMissed.classList.remove('active');
    });

    els.btnModeMissed.addEventListener('click', () => {
      state.penMode = 'missed';
      els.btnModeMissed.classList.add('active');
      els.btnModeDone.classList.remove('active');
    });

    els.btnHabits.addEventListener('click', () => openHabitsModal(false));
    els.btnGraphSettings.addEventListener('click', openGraphModal);
    els.btnStyle.addEventListener('click', () => openStyleModal('pens'));
    const penTarget = els.deskPen.closest('.desk-pen-slot') || els.deskPen;
    penTarget.addEventListener('click', () => openStyleModal('pens'));
    els.deskPen.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openStyleModal('pens');
      }
    });
    els.btnDemo.addEventListener('click', toggleDemoSpread);
    els.btnBackup.addEventListener('click', () => openModal(els.modalBackup));
    const openAuthModal = () => {
      showAuthFeedback(state.lastCloudError || '');
      updateAuthUi();
      openModal(els.modalAuth);
    };
    els.btnAuth.addEventListener('click', openAuthModal);
    if (els.btnAuthMobile) {
      els.btnAuthMobile.addEventListener('click', openAuthModal);
    }
    els.saveStatus.addEventListener('click', () => {
      if (state.lastCloudError) openAuthModal();
    });
    els.btnCloudRetry.addEventListener('click', () => {
      if (state.cloudUser) {
        handleCloudUserChanged(state.cloudUser);
      }
    });
    els.btnCloudDismiss.addEventListener('click', () => {
      els.cloudErrorBanner.classList.add('hidden');
      applyResponsiveBookLayout();
    });
    els.btnAuthSkip.addEventListener('click', () => {
      sessionStorage.setItem('habitBookAuthSkipped', '1');
      closeModal(els.modalAuth);
    });

    els.btnGoogleSignin.addEventListener('click', async () => {
      const cloud = window.HabitCloudSync;
      if (!cloud || !cloud.isReady) {
        showAuthFeedback(
          cloud?.configMissing
            ? 'Set FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID, and FIREBASE_APP_ID in Vercel Environment Variables first.'
            : 'Cloud sync SDK is still loading or blocked offline.'
        );
        return;
      }
      showAuthFeedback('');
      try {
        const user = await cloud.signInWithGoogle();
        if (user) {
          closeModal(els.modalAuth);
        }
      } catch (err) {
        showAuthFeedback(formatAuthError(err));
      }
    });

    els.btnEmailToggle.addEventListener('click', () => {
      state.isSignUpMode = !state.isSignUpMode;
      els.btnEmailSubmit.textContent = state.isSignUpMode ? 'Create Account' : 'Sign In';
      els.btnEmailToggle.textContent = state.isSignUpMode ? 'Back to Sign In' : 'Create Account';
      els.authPasswordInput.autocomplete = state.isSignUpMode ? 'new-password' : 'current-password';
      showAuthFeedback('');
    });

    els.emailAuthForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const cloud = window.HabitCloudSync;
      if (!cloud || !cloud.isReady) {
        showAuthFeedback(
          cloud?.configMissing
            ? 'Set FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID, and FIREBASE_APP_ID in Vercel Environment Variables first.'
            : 'Cloud sync SDK is unavailable offline.'
        );
        return;
      }
      const email = els.authEmailInput.value.trim();
      const password = els.authPasswordInput.value;
      showAuthFeedback('');
      try {
        if (state.isSignUpMode) {
          await cloud.signUpWithEmail(email, password);
        } else {
          await cloud.signInWithEmail(email, password);
        }
        els.authPasswordInput.value = '';
        closeModal(els.modalAuth);
      } catch (err) {
        showAuthFeedback(formatAuthError(err));
      }
    });

    els.btnResetPassword.addEventListener('click', async () => {
      const cloud = window.HabitCloudSync;
      const email = els.authEmailInput.value.trim();
      if (!cloud || !cloud.isReady) {
        showAuthFeedback('Cloud sync is not configured yet.');
        return;
      }
      if (!email) {
        showAuthFeedback('Enter your email address first, then click Forgot password.');
        return;
      }
      try {
        await cloud.resetPassword(email);
        showAuthFeedback('Password reset email sent. Check your inbox.', true);
      } catch (err) {
        showAuthFeedback(formatAuthError(err));
      }
    });

    els.btnSyncNow.addEventListener('click', async () => {
      flushPendingSaves();
      await flushSaveToCloud();
      if (state.lastCloudError) {
        showAuthFeedback(state.lastCloudError);
      } else {
        await refreshFromCloud();
        showAuthFeedback('Synced with cloud.', true);
      }
    });

    els.btnSignout.addEventListener('click', async () => {
      const cloud = window.HabitCloudSync;
      if (!cloud) return;
      await cloud.signOutUser();
      closeModal(els.modalAuth);
    });

    document.addEventListener('focusout', () => {
      flushPendingSaves();
      if (state.pendingRemoteJournal) {
        state.pendingRemoteJournal = false;
        setTimeout(() => renderBook(false), 60);
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushPendingSaves();
      } else if (document.visibilityState === 'visible') {
        refreshFromCloud();
      }
    });

    window.addEventListener('pagehide', flushPendingSaves);

    document.querySelectorAll('.style-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchStyleTab(tab.dataset.tab));
    });

    els.btnTipDemo.addEventListener('click', () => {
      els.welcomeTip.classList.add('hidden');
      toggleDemoSpread();
    });

    els.btnTipDismiss.addEventListener('click', () => {
      sessionStorage.setItem('habitBookTipDismissed', '1');
      els.welcomeTip.classList.add('hidden');
      applyResponsiveBookLayout();
    });

    // Modal close buttons & backdrop clicks
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.close);
        if (target) closeModal(target);
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (closeThemedSelectMenu(true)) return;
        if (isMonthPopoverOpen()) {
          closeMonthPopover();
          els.monthPickerBtn?.focus();
        } else if (hasOpenModal()) {
          document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach(closeModal);
        } else if (
          state.userZoom !== 1 &&
          !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)
        ) {
          setBookZoom(1, null, null, false);
        }
      }
    });

    // Add Habit
    els.addHabitForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = els.newHabitName.value.trim();
      if (!name) return;
      state.journal.habits.push({
        id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: name.slice(0, 24),
        gapAfter: false
      });
      els.newHabitName.value = '';
      renderHabitManagerList();
      renderRightPage();
      updateStatsBlock();
      scheduleSave();
    });

    // Save Graph Settings
    els.graphSettingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = els.graphTitleInput.value.trim() || 'Sleep (hrs)';
      const min = Number(els.graphMinInput.value);
      const max = Number(els.graphMaxInput.value);
      const step = Number(els.graphStepInput.value);

      if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) {
        alert('Max value must be greater than Min value.');
        return;
      }

      state.journal.graphConfig = { title, min, max, step };
      closeModal(els.modalGraph);
      renderRightPage();
      updateStatsBlock();
      scheduleSave();
    });

    // Style Preferences (Weight, Tick, Headings Tab)
    els.prefWeight.addEventListener('change', (e) => {
      state.journal.preferences.penWeight = e.target.value;
      applyPreferencesToBody();
      scheduleSave();
    });

    els.prefTick.addEventListener('change', (e) => {
      state.journal.preferences.tickStyle = e.target.value;
      renderRightPage();
      scheduleSave();
    });

    const headingBindings = [
      { input: els.headingInputMoments, key: 'moments' },
      { input: els.headingInputWins, key: 'wins' },
      { input: els.headingInputStats, key: 'stats' },
      { input: els.headingInputNotes, key: 'notes' },
      { input: els.headingInputHabits, key: 'habits' }
    ];

    headingBindings.forEach(({ input, key }) => {
      input.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        state.journal.headings[key] = val || DEFAULT_HEADINGS[key];
        renderLeftPage();
        renderRightPage();
        scheduleSave();
      });
    });

    els.headingInputGraph.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      state.journal.graphConfig.title = val || 'Sleep (hrs)';
      renderRightPage();
      updateStatsBlock();
      scheduleSave();
    });

    els.headingInputMonth.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      const monthData = ensureMonthData(state.currentMonth);
      if (val) {
        monthData.customTitle = val;
      } else {
        delete monthData.customTitle;
      }
      renderLeftPage();
      scheduleSave();
    });

    els.btnResetHeadings.addEventListener('click', () => {
      state.journal.headings = { ...DEFAULT_HEADINGS };
      state.journal.graphConfig.title = 'Sleep (hrs)';
      const monthData = ensureMonthData(state.currentMonth);
      delete monthData.customTitle;
      renderCustomizerOptions();
      renderLeftPage();
      renderRightPage();
      updateStatsBlock();
      scheduleSave();
    });

    // Backup Export / Import / Print / Clear Month
    els.btnExportJson.addEventListener('click', () => {
      const exportData =
        state.demoActive && state.demoSavedState
          ? state.demoSavedState.journal
          : state.journal;
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `habit-tracker-backup-${getTodayMonthKey()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    els.inputImportJson.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (state.demoActive) {
          state.demoActive = false;
          state.demoSavedState = null;
          updateDemoToggleUi();
        }
        state.journal = normalizeJournal(parsed);
        closeModal(els.modalBackup);
        renderBook(true);
        scheduleSave();
      } catch {
        alert('Could not import file: invalid JSON backup.');
      } finally {
        e.target.value = '';
      }
    });

    els.btnPrintSpread.addEventListener('click', () => {
      closeModal(els.modalBackup);
      setTimeout(() => window.print(), 100);
    });

    els.btnClearMonth.addEventListener('click', () => {
      if (state.demoActive) {
        closeModal(els.modalBackup);
        exitDemoPreview();
        return;
      }
      const title = formatMonthTitle(state.currentMonth);
      if (!confirm(`Clear all moments, wins, ticks, and graph data for ${title}?`)) {
        return;
      }
      delete state.journal.months[state.currentMonth];
      closeModal(els.modalBackup);
      renderBook(false);
      scheduleSave();
    });

    window.addEventListener('beforeunload', () => {
      if (state.demoActive) return;
      if (state.saveTimer) {
        clearTimeout(state.saveTimer);
        state.saveTimer = null;
        if (state.serverMode && navigator.sendBeacon) {
          // Fallback: keep localStorage fresh; PUT will also attempt cleanly
          localStorage.setItem(STORAGE_BACKUP_KEY, JSON.stringify(state.journal));
        }
      }
    });
  }

  async function init() {
    bindEvents();
    await loadJournal();
    renderBook(false);
    initCloudSync();
    window.addEventListener('habit-cloud-ready', initCloudSync);
  }

  init();
})();
