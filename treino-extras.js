/* Planejamento de Academia — Mobile-First: Faixa Semanal, Modo Guiado Tela Cheia, +/- Carga, Wake Lock, Troca Rápida, Anilhas, Humor, Dia Leve, Extras, Progressão & Playlist */
(function () {
  'use strict';

  if (typeof state === 'undefined' || typeof EXERCISE_MAP === 'undefined') return;

  const PLATE_PREF_KEY = 'planejamento_academia_plates_v1';
  const ALL_PLATES = [25, 20, 15, 10, 5, 2.5, 2, 1.25, 1];
  const BAR_OPTIONS = [0, 8, 10, 12, 15, 20];
  const DAY_SHORT = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];
  const DEFAULT_EXTRA_ITEMS = [
    { id: 'cardio', label: '20 min de esteira / cardio' },
    { id: 'agua', label: '2L de água' },
    { id: 'along', label: 'Alongamento pós-treino' }
  ];
  const MOODS = [
    { id: 'great', emoji: '😄', label: 'Ótimo' },
    { id: 'good', emoji: '🙂', label: 'De boa' },
    { id: 'tired', emoji: '😴', label: 'Cansada' },
    { id: 'pain', emoji: '🩹', label: 'Desconforto' }
  ];

  // ---------- UTILITÁRIOS ----------
  function dk(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function parseDk(key) {
    const [y, m, d] = String(key).split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }
  function addDays(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12, 0, 0, 0);
  }
  function todayObj() {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate(), 12, 0, 0, 0);
  }
  function monIdx(d) {
    const g = d.getDay();
    return g === 0 ? 6 : g - 1;
  }
  function startOfWeekMon(d) {
    return addDays(d, -monIdx(d));
  }
  function getWorkoutById(id) {
    return state.workouts.find((w) => w.id === id) || null;
  }
  function getScheduledForDate(d) {
    const key = dk(d);
    const ov = state.overrides && state.overrides[key];
    if (ov === 'rest') return null;
    if (ov) {
      const ovW = getWorkoutById(ov);
      if (ovW) return ovW;
    }
    const baseId = state.schedule[monIdx(d)];
    return baseId ? getWorkoutById(baseId) : null;
  }
  function findNextWorkout(fromDate) {
    for (let i = 1; i <= 14; i++) {
      const d = addDays(fromDate, i);
      const w = getScheduledForDate(d);
      if (w) return { date: d, key: dk(d), workout: w };
    }
    return null;
  }
  function sanitizeUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    const candidate = /^https?:\/\//i.test(s) ? s : `https://${s}`;
    try {
      const u = new URL(candidate);
      return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : '';
    } catch {
      return '';
    }
  }
  function cleanPipe(str) {
    return String(str || '').replace(/[\r\n]+/g, ' ').replace(/\|/g, '/').trim();
  }
  function getExCfg(workout, exId) {
    if (!workout || !workout.exerciseConfig || !workout.exerciseConfig[exId]) {
      return { sets: '', reps: '', rest: '' };
    }
    const c = workout.exerciseConfig[exId];
    return {
      sets: c.sets !== undefined && c.sets !== null ? String(c.sets) : '',
      reps: c.reps !== undefined && c.reps !== null ? String(c.reps) : '',
      rest: c.rest !== undefined && c.rest !== null && c.rest !== '' ? String(c.rest) : ''
    };
  }
  function parseRestSec(val) {
    const n = parseInt(String(val || '').replace(/\D/g, ''), 10);
    return Number.isFinite(n) && n >= 5 && n <= 900 ? n : null;
  }
  function parseSetsCount(val) {
    const n = parseInt(String(val || '').trim(), 10);
    return Number.isFinite(n) && n >= 1 && n <= 12 ? n : 1;
  }
  function formatCfgBadge(cfg) {
    const parts = [];
    if (cfg.sets && cfg.reps) parts.push(`${cfg.sets}×${cfg.reps}`);
    else if (cfg.sets) parts.push(`${cfg.sets} séries`);
    else if (cfg.reps) parts.push(`${cfg.reps} reps`);
    if (cfg.rest) parts.push(`${cfg.rest}s`);
    return parts.join(' · ');
  }
  function isActiveStatus(status) {
    return status === 'done' || status === 'light';
  }
  function getMoodMeta(id) {
    return MOODS.find((m) => m.id === id) || null;
  }
  function getTimerPrefAuto() {
    try {
      const p = JSON.parse(localStorage.getItem('planejamento_academia_timer_v1') || '{}');
      return { defaultSec: parseRestSec(p.defaultSec) || 60, autoStart: p.autoStart !== false };
    } catch {
      return { defaultSec: 60, autoStart: true };
    }
  }

  function ensureExtrasState() {
    let changed = false;
    if (!state.checkins || typeof state.checkins !== 'object') { state.checkins = {}; changed = true; }
    if (!state.sessionChecks || typeof state.sessionChecks !== 'object') { state.sessionChecks = {}; changed = true; }
    if (!state.daySwaps || typeof state.daySwaps !== 'object') { state.daySwaps = {}; changed = true; }
    if (!state.dailyExtras || typeof state.dailyExtras !== 'object') { state.dailyExtras = {}; changed = true; }
    if (!Array.isArray(state.dailyExtraItems)) {
      state.dailyExtraItems = DEFAULT_EXTRA_ITEMS.map((it) => ({ ...it }));
      changed = true;
    }
    if (!state.loadSessions || typeof state.loadSessions !== 'object') { state.loadSessions = {}; changed = true; }
    if (!state.extrasConfig || typeof state.extrasConfig !== 'object') {
      state.extrasConfig = { showDailyExtras: true, playlistUrl: '', playlistLabel: 'Minha playlist' };
      changed = true;
    }
    if (state.extrasConfig.showDailyExtras === undefined) {
      state.extrasConfig.showDailyExtras = true;
      changed = true;
    }
    if (changed) persist();
  }

  // ---------- ESTATÍSTICAS ----------
  function computeWeekStats() {
    const mon = startOfWeekMon(todayObj());
    let planned = 0, active = 0;
    for (let i = 0; i < 7; i++) {
      const d = addDays(mon, i);
      const w = getScheduledForDate(d);
      const ci = state.checkins[dk(d)];
      if (w) planned++;
      if (ci && isActiveStatus(ci.status)) active++;
    }
    const pct = planned > 0 ? Math.min(100, Math.round((active / planned) * 100)) : 0;
    return { planned, active, pct };
  }

  function computeStreak() {
    const today = todayObj();
    let count = 0;
    for (let i = 0; i < 120; i++) {
      const d = addDays(today, -i);
      const w = getScheduledForDate(d);
      const ci = state.checkins[dk(d)];
      if (ci && isActiveStatus(ci.status)) { count++; continue; }
      if (i === 0 && !ci) continue;
      if (ci && ci.status === 'missed') break;
      if (w) break;
    }
    return count;
  }

  // ---------- TROCA RÁPIDA ----------
  function getSwapId(dateKey, workoutId, origExId) {
    return (state.daySwaps[dateKey] && state.daySwaps[dateKey][workoutId] && state.daySwaps[dateKey][workoutId][origExId]) || null;
  }
  function getActiveExId(dateKey, workoutId, origExId) {
    return getSwapId(dateKey, workoutId, origExId) || origExId;
  }
  function setSwap(dateKey, workoutId, origExId, altExId) {
    if (!state.daySwaps[dateKey]) state.daySwaps[dateKey] = {};
    if (!state.daySwaps[dateKey][workoutId]) state.daySwaps[dateKey][workoutId] = {};
    if (!altExId || altExId === origExId) {
      delete state.daySwaps[dateKey][workoutId][origExId];
      if (!Object.keys(state.daySwaps[dateKey][workoutId]).length) delete state.daySwaps[dateKey][workoutId];
    } else {
      state.daySwaps[dateKey][workoutId][origExId] = altExId;
    }
    persist();
  }

  // ---------- SÉRIES ----------
  function getSetArr(dateKey, workoutId, exId, totalSets) {
    const raw = state.sessionChecks[dateKey] && state.sessionChecks[dateKey][workoutId] && state.sessionChecks[dateKey][workoutId][exId];
    if (Array.isArray(raw)) return Array.from({ length: totalSets }, (_, i) => Boolean(raw[i]));
    if (raw === true) return Array.from({ length: totalSets }, () => true);
    return Array.from({ length: totalSets }, () => false);
  }
  function saveSetArr(dateKey, workoutId, exId, arr) {
    if (!state.sessionChecks[dateKey]) state.sessionChecks[dateKey] = {};
    if (!state.sessionChecks[dateKey][workoutId]) state.sessionChecks[dateKey][workoutId] = {};
    if (arr.some(Boolean)) state.sessionChecks[dateKey][workoutId][exId] = arr;
    else delete state.sessionChecks[dateKey][workoutId][exId];
    persist();
  }

  // ---------- PROGRESSÃO ----------
  function snapshotSessionLoads(dateKey) {
    const w = getScheduledForDate(parseDk(dateKey));
    if (!w) return;
    if (!state.loadSessions[dateKey]) state.loadSessions[dateKey] = {};
    w.exercises.forEach((origExId) => {
      const actId = getActiveExId(dateKey, w.id, origExId);
      const latest = getLatestEntry(actId);
      if (latest && latest.weight > 0) {
        state.loadSessions[dateKey][actId] = latest.weight;
      }
    });
  }

  function getProgressionHint(exId) {
    const latest = getLatestEntry(exId);
    if (!latest || latest.weight <= 0) return null;
    const w = latest.weight;
    const step = w < 20 ? 1 : w < 60 ? 2 : 2.5;
    const suggested = formatWeight(Math.round((w + step) * 100) / 100);

    const sessionKeys = Object.keys(state.loadSessions || {}).sort().reverse();
    let streakSame = 0;
    for (const k of sessionKeys) {
      const sw = state.loadSessions[k] && state.loadSessions[k][exId];
      if (sw === undefined) continue;
      if (Math.abs(sw - w) < 0.01) streakSame++;
      else break;
    }

    if (streakSame >= 2) {
      return `Mesma carga há ${streakSame} treinos — pronta pra testar ${suggested} kg?`;
    }
    const hist = getHistory(exId);
    if (hist.length >= 2 && Math.abs(hist[hist.length - 1].weight - hist[hist.length - 2].weight) < 0.01) {
      return `Estável em ${formatWeight(w)} kg — que tal testar ${suggested} kg?`;
    }
    const daysSince = Math.floor((Date.now() - latest.timestamp) / 86400000);
    if (daysSince >= 14) {
      const doneSince = Object.keys(state.checkins || {}).filter((k) => {
        const ci = state.checkins[k];
        return ci && ci.status === 'done' && parseDk(k).getTime() >= latest.timestamp - 43200000;
      }).length;
      if (doneSince >= 2) {
        return `Há ${daysSince} dias em ${formatWeight(w)} kg — pronta pra testar ${suggested} kg?`;
      }
    }
    return null;
  }

  // ---------- WAKE LOCK ----------
  let wakeLockWanted = false;
  let wakeLockSentinel = null;

  function isWakeLockSupported() {
    return typeof navigator !== 'undefined' && 'wakeLock' in navigator && typeof navigator.wakeLock.request === 'function';
  }
  async function acquireWakeLock(silent) {
    if (!isWakeLockSupported()) {
      if (!silent) showToast('Seu navegador não permite manter a tela ligada automaticamente.');
      return false;
    }
    try {
      if (wakeLockSentinel) return true;
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => {
        wakeLockSentinel = null;
        updateWakeButtonsUI();
      });
      updateWakeButtonsUI();
      return true;
    } catch {
      if (!silent) showToast('Não foi possível manter a tela ligada agora.');
      wakeLockWanted = false;
      updateWakeButtonsUI();
      return false;
    }
  }
  async function releaseWakeLock() {
    try {
      if (wakeLockSentinel) await wakeLockSentinel.release();
    } catch { /* ignore */ }
    wakeLockSentinel = null;
    updateWakeButtonsUI();
  }
  function updateWakeButtonsUI() {
    const active = wakeLockWanted && Boolean(wakeLockSentinel);
    document.querySelectorAll('.te-wake-btn').forEach((btn) => {
      btn.classList.toggle('active', active);
      btn.innerHTML = active ? '☀️ Tela ligada' : '🌙 Tela normal';
      btn.title = active ? 'Desativar tela sempre ligada' : 'Manter tela sempre ligada durante o treino';
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && wakeLockWanted) acquireWakeLock(true);
  });

  // ---------- CALCULADORA DE ANILHAS ----------
  function loadPlatePref() {
    try {
      const p = JSON.parse(localStorage.getItem(PLATE_PREF_KEY) || '{}');
      return {
        barKg: typeof p.barKg === 'number' ? p.barKg : 10,
        sides: p.sides === 1 ? 1 : 2,
        enabled: Array.isArray(p.enabled) && p.enabled.length ? p.enabled : [20, 15, 10, 5, 2.5, 1.25]
      };
    } catch {
      return { barKg: 10, sides: 2, enabled: [20, 15, 10, 5, 2.5, 1.25] };
    }
  }
  const platePref = loadPlatePref();
  function savePlatePref() {
    try { localStorage.setItem(PLATE_PREF_KEY, JSON.stringify(platePref)); } catch { /* ignore */ }
  }
  const PLATE_COLORS = {
    25: '#dc2626', 20: '#2563eb', 15: '#eab308', 10: '#16a34a',
    5: '#64748b', 2.5: '#7c3aed', 2: '#ea580c', 1.25: '#52525b', 1: '#71717a'
  };
  function calcPlates(totalKg, barKg, sides, enabled) {
    const net = Math.max(0, totalKg - barKg);
    const targetPerSideG = Math.round((net / sides) * 1000);
    let remG = targetPerSideG;
    const sorted = [...enabled].sort((a, b) => b - a);
    const used = [];
    sorted.forEach((kg) => {
      const pg = Math.round(kg * 1000);
      if (pg <= 0) return;
      const count = Math.floor(remG / pg);
      if (count > 0) {
        used.push({ kg, count });
        remG -= count * pg;
      }
    });
    const achievedKg = barKg + ((targetPerSideG - remG) * sides) / 1000;
    return { used, remKg: remG / 1000, achievedKg, perSideKg: (targetPerSideG - remG) / 1000 };
  }

  // ---------- ESTADO DA UI ----------
  let teSelectedDateKey = dk(todayObj());
  let guidedState = null;
  let guidedTimerPoll = null;
  let swapCtx = null;
  let plateTotalInput = '40';

  // ---------- ESTILOS ----------
  const style = document.createElement('style');
  style.textContent = `
    /* Faixa rápida de 7 dias no topo do Treinar */
    .te-week-strip {
      display: flex;
      align-items: center;
      gap: 5px;
      margin-bottom: 12px;
      padding: 6px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      box-shadow: var(--shadow-sm);
    }
    .te-week-arrow {
      width: 28px;
      min-width: 28px;
      height: 50px;
      border-radius: 10px;
      border: none;
      background: transparent;
      color: var(--text-muted);
      font-size: 1.05rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .te-week-arrow:hover { background: var(--bg); color: var(--text); }
    .te-week-days {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 4px;
      min-width: 0;
    }
    .te-wday {
      border: 1px solid transparent;
      background: transparent;
      border-radius: 11px;
      padding: 6px 2px;
      min-height: 54px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      cursor: pointer;
      font-family: inherit;
      color: var(--text-secondary);
      transition: all 0.14s;
      min-width: 0;
    }
    .te-wday:active { transform: scale(0.95); }
    .te-wday .lbl { font-size: 0.58rem; font-weight: 700; letter-spacing: 0.02em; opacity: 0.8; }
    .te-wday .num { font-size: 0.92rem; font-weight: 700; line-height: 1.1; color: var(--text); }
    .te-wday .dot {
      width: 6px; height: 6px; border-radius: 999px;
      background: transparent;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 0.62rem; line-height: 1;
    }
    .te-wday .dot.status { width: auto; height: 10px; font-weight: 800; }
    .te-wday.today:not(.selected) {
      border-color: var(--accent-border, var(--accent));
      background: var(--accent-soft);
    }
    .te-wday.selected {
      background: var(--btn-grad, var(--accent));
      color: var(--on-accent, #fff);
      box-shadow: 0 3px 10px var(--accent-shadow, rgba(0,0,0,0.16));
    }
    .te-wday.selected .num,
    .te-wday.selected .lbl { color: var(--on-accent, #fff); opacity: 1; }
    .te-wday.selected .dot:not(.status) { background: rgba(255,255,255,0.9) !important; }

    /* Botão Próximo treino em dias de descanso */
    .te-next-workout-btn {
      margin-top: 10px;
      width: 100%;
      padding: 12px 14px;
      border-radius: 13px;
      border: 1.5px solid var(--accent-border, var(--border));
      background: var(--accent-soft);
      color: var(--accent);
      font-family: inherit;
      font-size: 0.86rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      cursor: pointer;
      text-align: left;
    }
    .te-next-workout-btn:active { transform: scale(0.99); }

    /* Barra de ferramentas do treino */
    .te-tools-strip {
      display: flex;
      align-items: center;
      gap: 7px;
      flex-wrap: wrap;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px dashed var(--border);
    }
    .te-tool-btn {
      min-height: 36px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text-secondary);
      font-size: 0.78rem;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      text-decoration: none;
      white-space: nowrap;
      transition: all 0.14s;
    }
    .te-tool-btn:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }
    .te-tool-btn.active { background: var(--accent-soft); border-color: var(--accent); color: var(--accent); }
    .te-start-btn {
      background: var(--btn-grad, var(--accent));
      color: var(--on-accent, #fff);
      border-color: transparent;
      font-weight: 700;
      font-size: 0.9rem;
      min-height: 44px;
      padding: 0 18px;
      box-shadow: 0 4px 14px var(--accent-shadow, rgba(0,0,0,0.16));
    }
    .te-start-btn:hover {
      background: var(--btn-grad-hover, var(--accent-hover));
      color: var(--on-accent, #fff);
      border-color: transparent;
    }

    /* Botões - / + de carga na lista */
    .te-qty-wrap {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .te-qty-btn {
      width: 34px;
      height: 36px;
      border-radius: 10px;
      border: 1px solid var(--border-strong);
      background: var(--bg);
      color: var(--text);
      font-size: 1.05rem;
      font-weight: 700;
      font-family: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
    }
    .te-qty-btn:active { background: var(--accent-soft); border-color: var(--accent); color: var(--accent); transform: scale(0.94); }

    /* Botão Dia Mais Leve */
    .te-btn-light.active { background: #0d9488; border-color: #0d9488; color: #fff; }
    .te-btn-light.active:hover { background: #0f766e; border-color: #0f766e; }
    .hoje-cell-status.tx-light {
      background: rgba(13, 148, 136, 0.15);
      color: #0f766e;
      border: 1px solid rgba(13, 148, 136, 0.35);
      font-size: 0.62rem;
    }
    body[data-theme-mode="dark"] .hoje-cell-status.tx-light { color: #5eead4; }
    .tp-mcell.tx-light {
      background: rgba(13, 148, 136, 0.12) !important;
      border-color: rgba(13, 148, 136, 0.34) !important;
    }
    .te-light-banner {
      margin-top: 12px;
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      background: rgba(13, 148, 136, 0.1);
      border: 1px solid rgba(13, 148, 136, 0.3);
      color: #0f766e;
      font-size: 0.82rem;
      font-weight: 500;
    }
    body[data-theme-mode="dark"] .te-light-banner { color: #5eead4; }

    /* Humor */
    .te-mood-box {
      margin-top: 12px;
      padding: 12px;
      border-radius: var(--radius-sm);
      background: var(--bg);
      border: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .te-mood-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-secondary);
    }
    .te-mood-row {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
    }
    .te-mood-btn {
      padding: 8px 4px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text-secondary);
      font-size: 0.72rem;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
    }
    .te-mood-btn span.em { font-size: 1.2rem; line-height: 1.1; }
    .te-mood-btn.active {
      background: var(--accent-soft);
      border-color: var(--accent);
      color: var(--accent);
    }
    .te-mood-note-row { display: flex; gap: 6px; align-items: center; }
    .te-mood-note-row .input { padding: 8px 10px; font-size: 0.82rem; flex: 1; min-width: 0; }

    /* Progressão + Troca */
    .te-prog-hint {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      margin-top: 5px;
      font-size: 0.74rem;
      font-weight: 600;
      color: var(--accent);
      background: var(--accent-soft);
      border: 1px solid var(--accent-border, var(--border));
      border-radius: 9px;
      padding: 4px 8px;
    }
    .te-swap-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 0.7rem;
      font-weight: 600;
      color: var(--warn);
      background: var(--warn-soft);
      border: 1px solid var(--warn-border);
      border-radius: 999px;
      padding: 2px 8px;
    }
    .te-swap-undo {
      border: none;
      background: transparent;
      color: inherit;
      text-decoration: underline;
      font-size: 0.7rem;
      font-weight: 700;
      cursor: pointer;
      padding: 0;
    }
    .te-swap-trigger {
      min-height: 36px;
      padding: 0 9px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text-muted);
      font-size: 0.75rem;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      white-space: nowrap;
    }
    .te-swap-trigger:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }

    /* Bloquinho Extra Diário */
    .te-daily-card { padding: 14px 16px; margin-bottom: 14px; }
    .te-daily-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
      flex-wrap: wrap;
    }
    .te-daily-head h3 { font-size: 0.93rem; font-weight: 700; }
    .te-daily-head span { font-size: 0.74rem; color: var(--text-muted); }
    .te-daily-list { display: flex; flex-wrap: wrap; gap: 7px; }
    .te-daily-chip {
      min-height: 40px;
      padding: 8px 13px;
      border-radius: 999px;
      border: 1px solid var(--border-strong);
      background: var(--bg);
      color: var(--text);
      font-size: 0.82rem;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }
    .te-daily-chip.done {
      background: var(--success-soft);
      border-color: var(--success-border);
      color: var(--success);
    }

    /* Modais: Guided, Troca e Anilhas */
    .te-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(20, 14, 22, 0.56);
      backdrop-filter: blur(5px);
      -webkit-backdrop-filter: blur(5px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 14px;
      z-index: 82;
    }
    .te-backdrop.open { display: flex; }
    .te-backdrop.high { z-index: 88; }

    .te-guided-sheet {
      width: 100%;
      max-width: 500px;
      max-height: 92dvh;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 22px;
      box-shadow: var(--shadow-lg, 0 24px 60px rgba(0,0,0,0.3));
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .te-g-head {
      padding: 14px 18px 10px;
      border-bottom: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex-shrink: 0;
    }
    .te-g-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .te-g-step-info {
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--accent);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .te-g-progress-bar {
      width: 100%;
      height: 5px;
      border-radius: 999px;
      background: var(--surface-subtle);
      overflow: hidden;
    }
    .te-g-progress-fill {
      height: 100%;
      background: var(--btn-grad, var(--accent));
      border-radius: 999px;
      transition: width 0.25s ease;
    }
    .te-g-dots { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }
    .te-g-dots::-webkit-scrollbar { display: none; }
    .te-g-dot {
      width: 10px; height: 10px; min-width: 10px;
      border-radius: 999px; border: none;
      background: var(--surface-subtle); cursor: pointer; padding: 0;
    }
    .te-g-dot.done { background: var(--success); }
    .te-g-dot.cur { background: var(--accent); width: 22px; }

    .te-g-scroll {
      flex: 1;
      overflow-y: auto;
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 13px;
      -webkit-overflow-scrolling: touch;
    }
    .te-g-title {
      font-family: var(--font-display, inherit);
      font-size: 1.4rem;
      font-weight: 700;
      line-height: 1.2;
      color: var(--text);
    }
    .te-g-meta { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    .te-g-tools {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      flex-wrap: nowrap;
      padding-bottom: 2px;
      scrollbar-width: none;
    }
    .te-g-tools::-webkit-scrollbar { display: none; }
    .te-g-note {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 10px 12px;
      font-size: 0.85rem;
      color: var(--text-secondary);
      white-space: pre-wrap;
    }
    .te-g-load-box {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 15px;
      padding: 13px;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .te-g-load-row { display: flex; align-items: center; gap: 7px; }
    .te-g-load-row .input {
      flex: 1;
      min-width: 72px;
      font-size: 1.2rem !important;
      font-weight: 700;
      text-align: center;
      padding: 9px 6px;
    }
    .te-g-steppers {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
    }
    .te-g-step-btn {
      min-height: 40px;
      border-radius: 11px;
      border: 1px solid var(--border-strong);
      background: var(--surface);
      color: var(--text);
      font-family: inherit;
      font-size: 0.84rem;
      font-weight: 700;
      cursor: pointer;
    }
    .te-g-step-btn:active { background: var(--accent-soft); border-color: var(--accent); color: var(--accent); }
    .te-g-sets { display: grid; grid-template-columns: repeat(auto-fit, minmax(76px, 1fr)); gap: 8px; }
    .te-g-set-btn {
      min-height: 52px;
      padding: 10px 8px;
      border-radius: 14px;
      border: 1.8px solid var(--border-strong);
      background: var(--surface);
      color: var(--text);
      font-family: inherit;
      font-size: 0.92rem;
      font-weight: 700;
      cursor: pointer;
    }
    .te-g-set-btn.done { background: var(--success); border-color: var(--success); color: #fff; }
    .te-g-timer {
      background: var(--surface-subtle);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .te-g-timer-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .te-g-clock { font-family: var(--font-display, inherit); font-size: 1.42rem; font-weight: 700; color: var(--text); }
    .te-g-clock.running { color: var(--accent); }
    .te-g-clock.done { color: var(--success); }
    .te-g-footer {
      flex-shrink: 0;
      display: grid;
      grid-template-columns: 1fr 1.45fr;
      gap: 9px;
      padding: 12px 18px calc(14px + env(safe-area-inset-bottom));
      border-top: 1px solid var(--border);
      background: var(--surface);
    }
    .te-g-footer .btn { min-height: 48px; font-size: 0.94rem; justify-content: center; border-radius: 14px; }

    /* Modal pequeno (Troca / Anilhas) */
    .te-modal-box {
      width: 100%;
      max-width: 440px;
      max-height: 88dvh;
      overflow-y: auto;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 20px;
      box-shadow: var(--shadow-lg, 0 24px 60px rgba(0,0,0,0.3));
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .te-swap-list { display: flex; flex-direction: column; gap: 7px; max-height: 320px; overflow-y: auto; }
    .te-swap-opt {
      width: 100%;
      text-align: left;
      padding: 12px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      font-family: inherit;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .te-swap-opt:active { border-color: var(--accent); background: var(--accent-soft); }

    /* Visual da barra na calculadora de anilhas */
    .te-bar-visual {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 16px 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 92px;
      overflow-x: auto;
    }
    .te-bar-sleeve { display: flex; align-items: center; gap: 2px; }
    .te-bar-rod { width: 54px; height: 10px; background: #94a3b8; border-radius: 3px; }
    .te-bar-collar { width: 8px; height: 22px; background: #475569; border-radius: 2px; }
    .te-plate-rect {
      border-radius: 4px;
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-size: 0.62rem; font-weight: 800; padding: 0 3px; min-width: 18px;
      border: 1px solid rgba(0,0,0,0.18); text-shadow: 0 1px 1px rgba(0,0,0,0.35);
    }
    .te-plate-chip {
      min-height: 34px; padding: 5px 10px; border-radius: 999px;
      border: 1px solid var(--border); background: var(--bg); color: var(--text-secondary);
      font-size: 0.78rem; font-weight: 600; cursor: pointer; font-family: inherit;
    }
    .te-plate-chip.active { background: var(--accent); border-color: var(--accent); color: var(--on-accent, #fff); }

    /* Ajustes mobile para os modais e barra de ação */
    @media (max-width: 680px) {
      .te-tools-strip .te-start-btn {
        width: 100%;
        order: -1;
        min-height: 48px;
        font-size: 0.96rem;
        border-radius: 14px;
      }
      .te-tools-strip .te-tool-btn:not(.te-start-btn) {
        flex: 1 1 30%;
        min-width: 0;
        padding: 0 8px;
        font-size: 0.74rem;
      }
      .te-backdrop:not(.high) { padding: 0; align-items: stretch; }
      .te-guided-sheet {
        max-width: 100%;
        width: 100%;
        height: 100dvh;
        max-height: 100dvh;
        border-radius: 0;
        border: none;
      }
      .te-g-head { padding-top: calc(12px + env(safe-area-inset-top)); }
      .te-backdrop.high { padding: 0; align-items: flex-end; }
      .te-modal-box {
        max-width: 100%;
        border-radius: 22px 22px 0 0;
        max-height: 88dvh;
        padding: 18px 16px calc(20px + env(safe-area-inset-bottom));
      }
      .te-week-arrow { width: 24px; min-width: 24px; }
    }
  `;
  document.head.appendChild(style);

  // ---------- CRIA MODAIS ----------
  const guidedBackdrop = document.createElement('div');
  guidedBackdrop.id = 'teGuidedBackdrop';
  guidedBackdrop.className = 'te-backdrop';
  document.body.appendChild(guidedBackdrop);

  const swapBackdrop = document.createElement('div');
  swapBackdrop.id = 'teSwapBackdrop';
  swapBackdrop.className = 'te-backdrop high';
  document.body.appendChild(swapBackdrop);

  const platesBackdrop = document.createElement('div');
  platesBackdrop.id = 'tePlatesBackdrop';
  platesBackdrop.className = 'te-backdrop high';
  document.body.appendChild(platesBackdrop);

  // ---------- OBSERVERS SEM LOOP ----------
  const todayPanelEl = document.getElementById('panel-today');
  const todayObs = new MutationObserver(() => {
    decorateTodayExtras();
  });
  function watchToday(on) {
    if (!todayPanelEl) return;
    if (on) todayObs.observe(todayPanelEl, { childList: true });
    else todayObs.disconnect();
  }

  const progContentEl = document.getElementById('progressContent');
  const progObs = new MutationObserver(() => {
    decorateMonthlyExtras();
  });
  function watchProgress(on) {
    if (!progContentEl) return;
    if (on) progObs.observe(progContentEl, { childList: true });
    else progObs.disconnect();
  }

  // ---------- FAIXA RÁPIDA DE 7 DIAS ----------
  function buildWeekStripEl() {
    const selDate = parseDk(teSelectedDateKey);
    const mon = startOfWeekMon(selDate);
    const todayKey = dk(todayObj());

    const strip = document.createElement('div');
    strip.className = 'te-week-strip';

    const prevKey = dk(addDays(selDate, -7));
    const nextKey = dk(addDays(selDate, 7));

    let daysHtml = '';
    for (let i = 0; i < 7; i++) {
      const d = addDays(mon, i);
      const k = dk(d);
      const w = getScheduledForDate(d);
      const ci = state.checkins[k];
      const isSel = k === teSelectedDateKey;
      const isToday = k === todayKey;

      let dotHtml = '<span class="dot"></span>';
      if (ci && ci.status === 'done') {
        dotHtml = `<span class="dot status" style="color:${isSel ? '#fff' : 'var(--success)'};">✓</span>`;
      } else if (ci && ci.status === 'light') {
        dotHtml = `<span class="dot status" style="color:${isSel ? '#fff' : '#0d9488'};">🌿</span>`;
      } else if (ci && ci.status === 'missed') {
        dotHtml = `<span class="dot status" style="color:${isSel ? '#fff' : 'var(--danger)'};">×</span>`;
      } else if (w) {
        dotHtml = `<span class="dot" style="background:${w.color || 'var(--accent)'};"></span>`;
      }

      daysHtml += `
        <button type="button" class="te-wday ${isSel ? 'selected' : ''} ${isToday ? 'today' : ''}" onclick="HOJE.selectDate('${k}')" aria-label="${DAY_SHORT[i]} dia ${d.getDate()}">
          <span class="lbl">${DAY_SHORT[i]}</span>
          <span class="num">${d.getDate()}</span>
          ${dotHtml}
        </button>
      `;
    }

    strip.innerHTML = `
      <button type="button" class="te-week-arrow" onclick="HOJE.selectDate('${prevKey}')" aria-label="Semana anterior">‹</button>
      <div class="te-week-days">${daysHtml}</div>
      <button type="button" class="te-week-arrow" onclick="HOJE.selectDate('${nextKey}')" aria-label="Próxima semana">›</button>
    `;
    return strip;
  }

  // ---------- DECORAÇÃO DA ABA HOJE ----------
  let isDecorating = false;
  function decorateTodayExtras() {
    if (isDecorating) return;
    const panel = document.getElementById('panel-today');
    if (!panel) return;
    ensureExtrasState();
    isDecorating = true;
    watchToday(false);

    try {
      const hero = panel.querySelector('.hoje-hero');
      const selDate = parseDk(teSelectedDateKey);
      const w = getScheduledForDate(selDate);
      const ci = state.checkins[teSelectedDateKey] || null;

      // 0) Faixa rápida de 7 dias no topo do Treinar
      const oldStrip = panel.querySelector('.te-week-strip');
      if (oldStrip) oldStrip.remove();
      const weekStrip = buildWeekStripEl();
      if (hero) panel.insertBefore(weekStrip, hero);
      else panel.insertBefore(weekStrip, panel.firstChild);

      // 1) Atualiza pílulas de Semana e Sequência
      const pills = panel.querySelectorAll('.hoje-stat-pill');
      if (pills.length >= 2) {
        const ws = computeWeekStats();
        const st = computeStreak();
        pills[0].innerHTML = `<span>Semana</span><strong>${ws.active}/${ws.planned}</strong><div class="hoje-mini-bar"><div class="hoje-mini-bar-fill" style="width:${ws.pct}%;"></div></div>`;
        pills[1].innerHTML = `<span>Sequência</span><strong>${st} ${st === 1 ? 'treino' : 'treinos'}</strong>`;
      }

      // 2) Atualiza mini-calendário de 2 semanas
      panel.querySelectorAll('.hoje-cal-grid .hoje-cell').forEach((cell) => {
        const oc = cell.getAttribute('onclick') || '';
        const m = oc.match(/selectDate\('(\d{4}-\d{2}-\d{2})'\)/);
        if (!m) return;
        const k = m[1];
        const dci = state.checkins[k];
        const top = cell.querySelector('.hoje-cell-top');
        if (!top) return;
        const oldLight = top.querySelector('.tx-light');
        if (oldLight) oldLight.remove();
        if (dci && dci.status === 'light') {
          const sp = document.createElement('span');
          sp.className = 'hoje-cell-status tx-light';
          sp.title = 'Dia mais leve';
          sp.textContent = '🌿';
          top.appendChild(sp);
        }
        if (dci && dci.mood) {
          const mm = getMoodMeta(dci.mood);
          if (mm) cell.title = `${mm.label}${dci.note ? ': ' + dci.note : ''}`;
        }
      });

      if (hero) {
        // 3) Botão "🌿 Mais leve"
        const ciGroup = hero.querySelector('.hoje-checkin-group');
        if (ciGroup && !ciGroup.querySelector('.te-btn-light')) {
          const lightBtn = document.createElement('button');
          lightBtn.type = 'button';
          lightBtn.className = `btn btn-sm te-btn-light ${ci && ci.status === 'light' ? 'active' : ''}`;
          lightBtn.textContent = ci && ci.status === 'light' ? '🌿 Leve ✓' : '🌿 Mais leve';
          lightBtn.title = 'Treino leve / caminhada / alongamento (mantém sua sequência)';
          lightBtn.onclick = () => window.HOJE.setCheckin(teSelectedDateKey, 'light');
          const missedBtn = ciGroup.querySelector('.hoje-btn-missed');
          if (missedBtn) ciGroup.insertBefore(lightBtn, missedBtn);
          else ciGroup.appendChild(lightBtn);
        }

        // 4) Barra de ferramentas do treino
        const existingTools = hero.querySelector('.te-tools-strip');
        if (existingTools) existingTools.remove();
        const strip = document.createElement('div');
        strip.className = 'te-tools-strip';
        const plUrl = sanitizeUrl(state.extrasConfig.playlistUrl);
        const plLabel = state.extrasConfig.playlistLabel || 'Playlist';
        strip.innerHTML = `
          ${w && w.exercises.length ? `<button type="button" class="te-tool-btn te-start-btn" onclick="TREINO_EXTRAS.openGuided()">▶ Começar treino</button>` : ''}
          <button type="button" class="te-tool-btn te-wake-btn" onclick="TREINO_EXTRAS.toggleWakeLock()">${wakeLockWanted && wakeLockSentinel ? '☀️ Tela ligada' : '🌙 Tela normal'}</button>
          <button type="button" class="te-tool-btn" onclick="TREINO_EXTRAS.openPlates()">🧮 Anilhas</button>
          ${plUrl ? `<a class="te-tool-btn" href="${escapeHtml(plUrl)}" target="_blank" rel="noopener noreferrer">🎵 ${escapeHtml(plLabel)}</a>` : ''}
        `;
        const heroHead = hero.querySelector('.hoje-hero-head');
        if (heroHead) heroHead.insertAdjacentElement('afterend', strip);

        // Botão de atalho pro próximo treino quando for dia de descanso
        const oldNext = hero.querySelector('.te-next-workout-btn');
        if (oldNext) oldNext.remove();
        if (!w) {
          const nw = findNextWorkout(selDate);
          if (nw) {
            const nwBtn = document.createElement('button');
            nwBtn.type = 'button';
            nwBtn.className = 'te-next-workout-btn';
            const dd = String(nw.date.getDate()).padStart(2, '0');
            const mm = String(nw.date.getMonth() + 1).padStart(2, '0');
            nwBtn.innerHTML = `<span>Próximo treino: <strong>${escapeHtml(nw.workout.name)}</strong> (${DAY_SHORT[monIdx(nw.date)]}, ${dd}/${mm})</span><span>Ver ›</span>`;
            nwBtn.onclick = () => window.HOJE.selectDate(nw.key);
            strip.insertAdjacentElement('afterend', nwBtn);
          }
        }

        // Banner Dia mais leve
        const oldLightBanner = hero.querySelector('.te-light-banner');
        if (oldLightBanner) oldLightBanner.remove();
        if (ci && ci.status === 'light') {
          const lb = document.createElement('div');
          lb.className = 'te-light-banner';
          lb.textContent = '🌿 Dia mais leve registrado! Sua sequência continua intacta.';
          const anchor = hero.querySelector('.te-next-workout-btn') || strip;
          anchor.insertAdjacentElement('afterend', lb);
        }

        // 5) Humor do treino (1 emoji + nota)
        const oldMood = hero.querySelector('.te-mood-box');
        if (oldMood) oldMood.remove();
        if (ci && isActiveStatus(ci.status)) {
          const mBox = document.createElement('div');
          mBox.className = 'te-mood-box';
          mBox.innerHTML = `
            <div class="te-mood-head">
              <span>Como foi hoje?</span>
              ${ci.mood ? `<span>${escapeHtml(getMoodMeta(ci.mood)?.label || '')}</span>` : `<span style="font-weight:400;color:var(--text-muted);">Opcional</span>`}
            </div>
            <div class="te-mood-row">
              ${MOODS.map((m) => `
                <button type="button" class="te-mood-btn ${ci.mood === m.id ? 'active' : ''}" onclick="TREINO_EXTRAS.setMood('${teSelectedDateKey}', '${m.id}')">
                  <span class="em">${m.emoji}</span>
                  <span>${m.label}</span>
                </button>
              `).join('')}
            </div>
            <div class="te-mood-note-row">
              <input type="text" class="input" id="teMoodNote" value="${escapeHtml(ci.note || '')}" placeholder="Anotação rápida..." maxlength="140" onkeydown="if(event.key==='Enter') TREINO_EXTRAS.saveMoodNote('${teSelectedDateKey}')">
              <button type="button" class="btn btn-sm" onclick="TREINO_EXTRAS.saveMoodNote('${teSelectedDateKey}')">Salvar</button>
            </div>
          `;
          const anchor = hero.querySelector('.te-light-banner') || hero.querySelector('.te-next-workout-btn') || strip;
          anchor.insertAdjacentElement('afterend', mBox);
        }

        // 6) Exercícios: botão -/+ carga + troca rápida + dica de progressão
        if (w) {
          hero.querySelectorAll('.hoje-ex-list .hoje-ex-row').forEach((row) => {
            const origInput = row.querySelector('input[id^="hoje-load-"]');
            if (!origInput) return;
            const origExId = origInput.id.replace('hoje-load-', '');
            const swapId = getSwapId(teSelectedDateKey, w.id, origExId);
            const activeExId = swapId || origExId;
            const activeEx = EXERCISE_MAP.get(activeExId);
            const origEx = EXERCISE_MAP.get(origExId);
            if (!activeEx) return;

            const info = row.querySelector('.hoje-ex-info');
            const nameRow = info ? info.querySelector('.hoje-ex-name') : null;
            const ctrls = row.querySelector('.ex-controls');

            if (swapId && info && nameRow) {
              const titleSpan = nameRow.querySelector('span:first-of-type');
              if (titleSpan) titleSpan.textContent = activeEx.name;
              const helpBtn = nameRow.querySelector('.help-btn');
              if (helpBtn) helpBtn.onclick = () => openHelpModal(activeExId);
              const catTag = nameRow.querySelector('.tag');
              if (catTag) catTag.textContent = activeEx.category || 'Exercício';

              const oldSwapBadge = info.querySelector('.te-swap-badge');
              if (oldSwapBadge) oldSwapBadge.remove();
              const badge = document.createElement('div');
              badge.className = 'te-swap-badge';
              badge.innerHTML = `⇄ No lugar de ${escapeHtml(origEx ? origEx.name : origExId)} <button type="button" class="te-swap-undo" onclick="TREINO_EXTRAS.clearSwap('${teSelectedDateKey}', '${w.id}', '${origExId}')">Desfazer</button>`;
              nameRow.insertAdjacentElement('afterend', badge);

              if (ctrls) {
                const latestAlt = getLatestEntry(activeExId);
                const saveBtn = ctrls.querySelector('.save-load-btn');
                const chartBtn = ctrls.querySelector('.icon-btn');
                origInput.value = latestAlt ? formatWeight(latestAlt.weight) : '';
                origInput.dataset.saved = latestAlt ? String(latestAlt.weight) : '';
                origInput.oninput = () => window.TREINO_EXTRAS.onSwappedInput(origExId, origInput, saveBtn);
                origInput.onkeydown = (e) => { if (e.key === 'Enter') window.TREINO_EXTRAS.saveSwappedLoad(activeExId, origInput, saveBtn); };
                if (saveBtn) saveBtn.onclick = () => window.TREINO_EXTRAS.saveSwappedLoad(activeExId, origInput, saveBtn);
                if (chartBtn) chartBtn.onclick = () => openExerciseProgress(activeExId);
              }
            }

            if (ctrls && !ctrls.querySelector('.te-qty-wrap')) {
              const targetEl = (origInput.parentElement && origInput.parentElement !== ctrls && origInput.parentElement.children.length <= 2)
                ? origInput.parentElement
                : origInput;
              const wrap = document.createElement('div');
              wrap.className = 'te-qty-wrap';
              const minusBtn = document.createElement('button');
              minusBtn.type = 'button';
              minusBtn.className = 'te-qty-btn';
              minusBtn.textContent = '−';
              minusBtn.setAttribute('aria-label', 'Diminuir 1 kg');
              minusBtn.onclick = () => window.TREINO_EXTRAS.nudgeRowLoad(origExId, -1);

              const plusBtn = document.createElement('button');
              plusBtn.type = 'button';
              plusBtn.className = 'te-qty-btn';
              plusBtn.textContent = '+';
              plusBtn.setAttribute('aria-label', 'Aumentar 1 kg');
              plusBtn.onclick = () => window.TREINO_EXTRAS.nudgeRowLoad(origExId, 1);

              targetEl.parentNode.insertBefore(wrap, targetEl);
              wrap.appendChild(minusBtn);
              wrap.appendChild(targetEl);
              wrap.appendChild(plusBtn);
            }

            if (info && (!ci || ci.status !== 'light')) {
              const oldHint = info.querySelector('.te-prog-hint');
              if (oldHint) oldHint.remove();
              const hint = getProgressionHint(activeExId);
              if (hint) {
                const hEl = document.createElement('div');
                hEl.className = 'te-prog-hint';
                hEl.textContent = `✨ ${hint}`;
                info.appendChild(hEl);
              }
            }

            if (ctrls && !ctrls.querySelector('.te-swap-trigger')) {
              const sBtn = document.createElement('button');
              sBtn.type = 'button';
              sBtn.className = 'te-swap-trigger';
              sBtn.title = 'Aparelho ocupado? Trocar só por hoje';
              sBtn.textContent = '⇄ Trocar';
              sBtn.onclick = () => window.TREINO_EXTRAS.openSwap(teSelectedDateKey, w.id, origExId);
              const chartBtn = ctrls.querySelector('.icon-btn');
              if (chartBtn) ctrls.insertBefore(sBtn, chartBtn);
              else ctrls.appendChild(sBtn);
            }
          });
        }
      }

      // 7) Extras do dia
      const oldDaily = panel.querySelector('.te-daily-card');
      if (oldDaily) oldDaily.remove();
      if (state.extrasConfig.showDailyExtras && state.dailyExtraItems.length) {
        const dayMap = state.dailyExtras[teSelectedDateKey] || {};
        const doneCount = state.dailyExtraItems.filter((it) => Boolean(dayMap[it.id])).length;
        const dailyCard = document.createElement('div');
        dailyCard.className = 'card te-daily-card';
        dailyCard.innerHTML = `
          <div class="te-daily-head">
            <h3>Extras do dia</h3>
            <span>${doneCount}/${state.dailyExtraItems.length} feitos · Ajustes</span>
          </div>
          <div class="te-daily-list">
            ${state.dailyExtraItems.map((it) => {
              const isDone = Boolean(dayMap[it.id]);
              return `<button type="button" class="te-daily-chip ${isDone ? 'done' : ''}" onclick="TREINO_EXTRAS.toggleDailyExtra('${teSelectedDateKey}', '${it.id}')">
                <span>${isDone ? '✓' : '○'}</span>
                <span>${escapeHtml(it.label)}</span>
              </button>`;
            }).join('')}
          </div>
        `;
        const calCard = panel.querySelector('.hoje-cal-card');
        if (calCard) panel.insertBefore(dailyCard, calCard);
        else panel.appendChild(dailyCard);
      }

      // 8) Aviso de backup
      const oldBackupWarn = panel.querySelector('.te-backup-banner');
      if (oldBackupWarn) oldBackupWarn.remove();
      if (window.CONQUISTAS && window.CONQUISTAS.renderBackupBanner) {
        const bEl = window.CONQUISTAS.renderBackupBanner();
        if (bEl) panel.insertBefore(bEl, panel.firstChild);
      }
    } finally {
      isDecorating = false;
      watchToday(true);
    }
  }

  let isDecoratingMonth = false;
  function decorateMonthlyExtras() {
    if (isDecoratingMonth) return;
    const card = document.querySelector('#tpProgressExtras .tp-month-card');
    if (!card) return;
    isDecoratingMonth = true;
    watchProgress(false);
    try {
      let activeCount = 0, missedCount = 0;
      card.querySelectorAll('.tp-mcell').forEach((cell) => {
        const oc = cell.getAttribute('onclick') || '';
        const m = oc.match(/openDayInToday\('(\d{4}-\d{2}-\d{2})'\)/);
        if (!m) return;
        const k = m[1];
        const ci = state.checkins[k];
        if (!ci) return;
        if (isActiveStatus(ci.status)) activeCount++;
        if (ci.status === 'missed') missedCount++;
        const dots = cell.querySelector('.tp-mdots');
        if (ci.status === 'light') {
          cell.classList.add('tx-light');
          if (dots) {
            const oldMood = dots.querySelector('.te-mmood');
            if (oldMood) oldMood.remove();
            dots.innerHTML = `<span title="Dia mais leve">🌿</span>`;
          }
        }
        if (ci.mood && dots) {
          const mm = getMoodMeta(ci.mood);
          if (mm && !dots.querySelector('.te-mmood')) {
            const ms = document.createElement('span');
            ms.className = 'te-mmood';
            ms.textContent = mm.emoji;
            ms.title = `${mm.label}${ci.note ? ': ' + ci.note : ''}`;
            dots.appendChild(ms);
          }
        }
      });
      const mstats = card.querySelectorAll('.tp-mstat strong');
      if (mstats.length >= 3) {
        mstats[0].textContent = String(activeCount);
        const total = activeCount + missedCount;
        if (total > 0) {
          const curRate = parseInt(mstats[1].textContent, 10) || 0;
          const calcRate = Math.min(100, Math.round((activeCount / total) * 100));
          if (calcRate > curRate) mstats[1].textContent = `${calcRate}%`;
        }
      }
    } finally {
      isDecoratingMonth = false;
      watchProgress(true);
    }
  }

  // ---------- MODO TREINO GUIADO (TELA CHEIA NO CELULAR) ----------
  function readSyncedTimerText() {
    const wrap = document.getElementById('tpTimerWrap');
    if (!wrap) return { text: '01:00', running: false, done: false };
    const clock = wrap.querySelector('.tp-t-clock');
    const pill = wrap.querySelector('.tp-timer-pill');
    if (clock) {
      const done = clock.classList.contains('done');
      const runBtn = wrap.querySelector('.tp-t-actions .btn-primary');
      const running = Boolean(runBtn && /pausar/i.test(runBtn.textContent));
      return { text: clock.textContent.trim(), running, done };
    }
    if (pill) {
      const done = pill.classList.contains('done');
      const running = pill.classList.contains('running');
      const txt = pill.textContent.replace(/⏱/g, '').trim();
      const def = getTimerPrefAuto().defaultSec;
      return { text: txt === 'Descanso' ? `${String(Math.floor(def / 60)).padStart(2, '0')}:${String(def % 60).padStart(2, '0')}` : txt, running, done };
    }
    return { text: '01:00', running: false, done: false };
  }

  function startGuidedPoll() {
    stopGuidedPoll();
    guidedTimerPoll = setInterval(() => {
      if (!guidedState) { stopGuidedPoll(); return; }
      const el = document.getElementById('teGuidedClock');
      const btn = document.getElementById('teGuidedTimerBtn');
      if (!el) return;
      const st = readSyncedTimerText();
      el.textContent = st.done ? '00:00 · Bora!' : st.text;
      el.className = `te-g-clock ${st.done ? 'done' : st.running ? 'running' : ''}`;
      if (btn) btn.textContent = st.running ? 'Pausar' : st.done ? 'Repetir' : 'Iniciar';
    }, 250);
  }
  function stopGuidedPoll() {
    if (guidedTimerPoll) { clearInterval(guidedTimerPoll); guidedTimerPoll = null; }
  }

  function renderGuided() {
    if (!guidedState) {
      guidedBackdrop.classList.remove('open');
      stopGuidedPoll();
      return;
    }
    const w = getWorkoutById(guidedState.workoutId);
    if (!w || !w.exercises.length) {
      guidedState = null;
      guidedBackdrop.classList.remove('open');
      return;
    }
    if (guidedState.index >= w.exercises.length) guidedState.index = w.exercises.length - 1;
    if (guidedState.index < 0) guidedState.index = 0;

    const origExId = w.exercises[guidedState.index];
    const swapId = getSwapId(guidedState.dateKey, w.id, origExId);
    const activeExId = swapId || origExId;
    const ex = EXERCISE_MAP.get(activeExId);
    const origEx = EXERCISE_MAP.get(origExId);
    if (!ex) return;

    const cfg = getExCfg(w, origExId);
    const totalSets = parseSetsCount(cfg.sets);
    const restSec = parseRestSec(cfg.rest) || getTimerPrefAuto().defaultSec;
    const arr = getSetArr(guidedState.dateKey, w.id, origExId, totalSets);
    const doneSets = arr.filter(Boolean).length;
    const latest = getLatestEntry(activeExId);
    const note = (w.exerciseNotes && w.exerciseNotes[origExId]) || '';
    const hint = getProgressionHint(activeExId);
    const tState = readSyncedTimerText();

    let completedExCount = 0;
    const dotsHtml = w.exercises.map((oe, idx) => {
      const os = parseSetsCount(getExCfg(w, oe).sets);
      const oa = getSetArr(guidedState.dateKey, w.id, oe, os);
      const isDone = oa.every(Boolean);
      if (isDone) completedExCount++;
      return `<button type="button" class="te-g-dot ${isDone ? 'done' : ''} ${idx === guidedState.index ? 'cur' : ''}" title="Exercício ${idx + 1}" onclick="TREINO_EXTRAS.jumpGuided(${idx})"></button>`;
    }).join('');
    const progPct = Math.round((completedExCount / w.exercises.length) * 100);
    const isLast = guidedState.index === w.exercises.length - 1;

    guidedBackdrop.classList.add('open');
    guidedBackdrop.innerHTML = `
      <div class="te-guided-sheet" role="dialog" aria-modal="true">
        <div class="te-g-head">
          <div class="te-g-top">
            <div class="te-g-step-info">${escapeHtml(w.name)} · ${guidedState.index + 1}/${w.exercises.length} (${completedExCount} feitos)</div>
            <button type="button" class="icon-btn" title="Fechar modo guiado" onclick="TREINO_EXTRAS.closeGuided()" style="font-size:1.35rem;width:36px;height:36px;">&times;</button>
          </div>
          <div class="te-g-progress-bar"><div class="te-g-progress-fill" style="width:${progPct}%;"></div></div>
          <div class="te-g-dots">${dotsHtml}</div>
        </div>

        <div class="te-g-scroll">
          <div>
            <div class="te-g-title">${escapeHtml(ex.name)}</div>
            <div class="te-g-meta" style="margin-top:7px;">
              <span class="tag">${escapeHtml(ex.category || 'Exercício')}</span>
              ${formatCfgBadge(cfg) ? `<span class="tag">${escapeHtml(formatCfgBadge(cfg))}</span>` : ''}
              ${swapId ? `<span class="te-swap-badge">⇄ ${escapeHtml(origEx ? origEx.name : '')}</span>` : ''}
            </div>
          </div>

          <div class="te-g-tools">
            <button type="button" class="te-tool-btn" onclick="openHelpModal('${activeExId}')">? Dica</button>
            <button type="button" class="te-tool-btn" onclick="TREINO_EXTRAS.openSwap('${guidedState.dateKey}', '${w.id}', '${origExId}')">⇄ Trocar</button>
            <button type="button" class="te-tool-btn" onclick="TREINO_EXTRAS.openPlates('${latest ? latest.weight : ''}')">🧮 Anilhas</button>
            <button type="button" class="te-tool-btn" onclick="openExerciseProgress('${activeExId}')">📈 Gráfico</button>
            <button type="button" class="te-tool-btn te-wake-btn ${wakeLockWanted && wakeLockSentinel ? 'active' : ''}" onclick="TREINO_EXTRAS.toggleWakeLock()">${wakeLockWanted && wakeLockSentinel ? '☀️ Ligada' : '🌙 Tela'}</button>
          </div>

          ${note ? `<div class="te-g-note">${escapeHtml(note)}</div>` : ''}

          <div class="te-g-load-box">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span class="label" style="margin:0;">Carga (kg)</span>
              <span style="font-size:0.78rem;color:var(--text-muted);">${latest ? `Última: <strong>${formatWeight(latest.weight)} kg</strong>` : 'Sem carga ainda'}</span>
            </div>
            <div class="te-g-load-row">
              <input type="text" inputmode="decimal" class="input" id="teGuidedLoad" value="${latest ? escapeHtml(formatWeight(latest.weight)) : ''}" placeholder="0" onkeydown="if(event.key==='Enter') TREINO_EXTRAS.saveGuidedLoad()">
              <button type="button" class="btn btn-primary" style="min-height:46px;padding:0 18px;" onclick="TREINO_EXTRAS.saveGuidedLoad()">Salvar</button>
            </div>
            <div class="te-g-steppers">
              <button type="button" class="te-g-step-btn" onclick="TREINO_EXTRAS.nudgeGuidedLoad(-2)">−2 kg</button>
              <button type="button" class="te-g-step-btn" onclick="TREINO_EXTRAS.nudgeGuidedLoad(-1)">−1 kg</button>
              <button type="button" class="te-g-step-btn" onclick="TREINO_EXTRAS.nudgeGuidedLoad(1)">+1 kg</button>
              <button type="button" class="te-g-step-btn" onclick="TREINO_EXTRAS.nudgeGuidedLoad(2)">+2 kg</button>
            </div>
            ${hint ? `<div class="te-prog-hint" style="align-self:flex-start;">✨ ${escapeHtml(hint)}</div>` : ''}
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span class="label" style="margin:0;">Séries (${doneSets}/${totalSets})</span>
              ${doneSets === totalSets ? `<span style="font-size:0.75rem;color:var(--success);font-weight:700;">Tudo feito! ✓</span>` : ''}
            </div>
            <div class="te-g-sets">
              ${arr.map((done, idx) => `
                <button type="button" class="te-g-set-btn ${done ? 'done' : ''}" onclick="TREINO_EXTRAS.toggleGuidedSet(${idx}, ${totalSets}, ${restSec})">
                  ${done ? '✓ ' : ''}S${idx + 1}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="te-g-timer">
            <div class="te-g-timer-top">
              <span style="font-size:0.76rem;font-weight:700;color:var(--text-secondary);">⏱ Descanso</span>
              <div class="te-g-clock ${tState.done ? 'done' : tState.running ? 'running' : ''}" id="teGuidedClock">${tState.done ? '00:00 · Bora!' : escapeHtml(tState.text)}</div>
              <button type="button" class="btn btn-sm btn-primary" id="teGuidedTimerBtn" onclick="TREINO_EXTRAS.guidedTimerToggle()">${tState.running ? 'Pausar' : tState.done ? 'Repetir' : 'Iniciar'}</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;">
              ${[30, 45, 60, 90, 120].map((s) => `<button type="button" class="btn btn-sm" style="padding:6px 4px;font-size:0.74rem;justify-content:center;" onclick="TREINO_EXTRAS.guidedTimerStart(${s})">${s}s</button>`).join('')}
            </div>
          </div>
        </div>

        <div class="te-g-footer">
          <button type="button" class="btn" ${guidedState.index === 0 ? 'disabled' : ''} onclick="TREINO_EXTRAS.stepGuided(-1)">← Anterior</button>
          ${isLast
            ? `<button type="button" class="btn btn-primary" onclick="TREINO_EXTRAS.finishGuided()">Finalizar ✓</button>`
            : `<button type="button" class="btn btn-primary" onclick="TREINO_EXTRAS.stepGuided(1)">Próximo →</button>`
          }
        </div>
      </div>
    `;
    startGuidedPoll();
  }

  // ---------- MODAL DE TROCA ----------
  function renderSwapModal() {
    if (!swapCtx) { swapBackdrop.classList.remove('open'); return; }
    const w = getWorkoutById(swapCtx.workoutId);
    const origEx = EXERCISE_MAP.get(swapCtx.origExId);
    if (!w || !origEx) { swapCtx = null; swapBackdrop.classList.remove('open'); return; }

    const query = (document.getElementById('teSwapSearch')?.value || '').trim();
    const normQ = normalize(query);
    const usedIds = new Set(w.exercises.map((oe) => getActiveExId(swapCtx.dateKey, w.id, oe)));
    const curCat = normalize(origEx.category || '');

    const options = EXERCISES.filter((ex) => {
      if (ex.id === swapCtx.origExId) return false;
      if (usedIds.has(ex.id)) return false;
      if (!swapCtx.showAll && curCat && normalize(ex.category || '') !== curCat) return false;
      if (normQ && !normalize(ex.name).includes(normQ) && !normalize(ex.category || '').includes(normQ)) return false;
      return true;
    }).slice(0, 40);

    swapBackdrop.classList.add('open');
    swapBackdrop.innerHTML = `
      <div class="te-modal-box" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <h3 style="font-size:1.02rem;font-weight:700;">Aparelho ocupado?</h3>
            <p style="font-size:0.78rem;color:var(--text-muted);">Trocar <strong>${escapeHtml(origEx.name)}</strong> só neste dia.</p>
          </div>
          <button type="button" class="icon-btn" onclick="TREINO_EXTRAS.closeSwap()" style="font-size:1.3rem;">&times;</button>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
          <input type="text" id="teSwapSearch" class="input" style="flex:1;min-width:140px;" value="${escapeHtml(query)}" placeholder="Buscar substituto..." oninput="TREINO_EXTRAS.refreshSwapList()">
          <button type="button" class="chip ${!swapCtx.showAll ? 'active' : ''}" onclick="TREINO_EXTRAS.toggleSwapAll(false)">Mesmo grupo</button>
          <button type="button" class="chip ${swapCtx.showAll ? 'active' : ''}" onclick="TREINO_EXTRAS.toggleSwapAll(true)">Todos</button>
        </div>
        <div class="te-swap-list">
          ${options.length
            ? options.map((ex) => {
                const lt = getLatestEntry(ex.id);
                return `<button type="button" class="te-swap-opt" onclick="TREINO_EXTRAS.applySwap('${ex.id}')">
                  <div>
                    <div style="font-size:0.88rem;font-weight:600;">${escapeHtml(ex.name)}</div>
                    <div style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(ex.category || 'Exercício')}${lt ? ` · última ${formatWeight(lt.weight)} kg` : ''}</div>
                  </div>
                  <span style="font-size:0.8rem;color:var(--accent);font-weight:700;">Usar</span>
                </button>`;
              }).join('')
            : `<p style="font-size:0.82rem;color:var(--text-muted);padding:12px 0;text-align:center;">Nenhum substituto encontrado. Toque em "Todos".</p>`
          }
        </div>
        ${getSwapId(swapCtx.dateKey, w.id, swapCtx.origExId)
          ? `<button type="button" class="btn btn-sm" onclick="TREINO_EXTRAS.clearSwap('${swapCtx.dateKey}', '${w.id}', '${swapCtx.origExId}'); TREINO_EXTRAS.closeSwap();">Voltar para ${escapeHtml(origEx.name)}</button>`
          : ''
        }
      </div>
    `;
  }

  // ---------- MODAL DE ANILHAS ----------
  function renderPlatesModal() {
    const parsed = parseWeight(plateTotalInput);
    const total = parsed !== null && !Number.isNaN(parsed) && parsed >= 0 ? parsed : 0;
    const res = calcPlates(total, platePref.barKg, platePref.sides, platePref.enabled);

    const flatPlates = [];
    res.used.forEach((p) => { for (let i = 0; i < p.count; i++) flatPlates.push(p.kg); });
    const rectsHtml = flatPlates.slice(0, 12).map((kg) => {
      const h = Math.max(28, Math.min(72, Math.round(28 + kg * 1.9)));
      const bg = PLATE_COLORS[kg] || '#64748b';
      return `<div class="te-plate-rect" style="height:${h}px;background:${bg};" title="${kg} kg">${kg}</div>`;
    }).join('');

    const summaryTxt = flatPlates.length
      ? res.used.map((p) => `<strong>${p.count}× ${formatWeight(p.kg)} kg</strong>`).join(' + ')
      : '<em>Nenhuma anilha necessária (só a barra).</em>';

    platesBackdrop.classList.add('open');
    platesBackdrop.innerHTML = `
      <div class="te-modal-box" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <h3 style="font-size:1.02rem;font-weight:700;">🧮 Calculadora de anilhas</h3>
            <p style="font-size:0.78rem;color:var(--text-muted);">O que colocar em cada lado da barra.</p>
          </div>
          <button type="button" class="icon-btn" onclick="TREINO_EXTRAS.closePlates()" style="font-size:1.3rem;">&times;</button>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div>
            <label class="label">Carga total (kg)</label>
            <input type="text" inputmode="decimal" class="input" id="tePlateTotal" value="${escapeHtml(plateTotalInput)}" placeholder="Ex: 40" oninput="TREINO_EXTRAS.setPlateTotal(this.value)">
          </div>
          <div>
            <label class="label">Tipo</label>
            <div style="display:flex;gap:5px;">
              <button type="button" class="chip ${platePref.sides === 2 ? 'active' : ''}" style="flex:1;justify-content:center;" onclick="TREINO_EXTRAS.setPlateSides(2)">2 lados</button>
              <button type="button" class="chip ${platePref.sides === 1 ? 'active' : ''}" style="flex:1;justify-content:center;" onclick="TREINO_EXTRAS.setPlateSides(1)">1 lado</button>
            </div>
          </div>
        </div>

        <div>
          <label class="label">Peso da barra (kg)</label>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            ${BAR_OPTIONS.map((b) => `<button type="button" class="chip ${platePref.barKg === b ? 'active' : ''}" onclick="TREINO_EXTRAS.setBarKg(${b})">${b === 0 ? 'Sem barra' : `${b} kg`}</button>`).join('')}
          </div>
        </div>

        <div class="te-bar-visual">
          ${platePref.sides === 2
            ? `<div class="te-bar-sleeve">${rectsHtml.split('</div>').filter(Boolean).reverse().map((s) => s + '</div>').join('')}<div class="te-bar-collar"></div><div class="te-bar-rod"></div><div class="te-bar-collar"></div>${rectsHtml}</div>`
            : `<div class="te-bar-sleeve"><div class="te-bar-rod"></div><div class="te-bar-collar"></div>${rectsHtml}</div>`
          }
        </div>

        <div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:11px 13px;font-size:0.84rem;display:flex;flex-direction:column;gap:4px;">
          <div>${platePref.sides === 2 ? 'Em <strong>cada lado</strong>:' : 'No <strong>pino / lado</strong>:'} ${summaryTxt}</div>
          <div style="font-size:0.77rem;color:var(--text-muted);">
            Total montado: <strong>${formatWeight(res.achievedKg)} kg</strong>
            ${platePref.barKg > 0 ? ` (barra ${formatWeight(platePref.barKg)} + ${formatWeight(res.perSideKg * platePref.sides)} kg de anilhas)` : ''}
          </div>
          ${res.remKg >= 0.05 ? `<div style="font-size:0.76rem;color:var(--warn);">Faltaram ${formatWeight(res.remKg)} kg por lado.</div>` : ''}
        </div>

        <div>
          <label class="label">Anilhas disponíveis na academia</label>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            ${ALL_PLATES.map((kg) => `<button type="button" class="te-plate-chip ${platePref.enabled.includes(kg) ? 'active' : ''}" onclick="TREINO_EXTRAS.togglePlate(${kg})">${formatWeight(kg)} kg</button>`).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // ---------- WRAPPERS ----------
  if (window.HOJE && window.HOJE.selectDate) {
    const prevSelectDate = window.HOJE.selectDate;
    window.HOJE.selectDate = function (key) {
      teSelectedDateKey = key;
      watchToday(false);
      prevSelectDate(key);
      decorateTodayExtras();
    };
  }

  if (window.HOJE && window.HOJE.setCheckin) {
    const prevSetCheckin = window.HOJE.setCheckin;
    window.HOJE.setCheckin = function (key, status) {
      ensureExtrasState();
      const prev = state.checkins[key];
      const keepMood = prev ? prev.mood : undefined;
      const keepNote = prev ? prev.note : undefined;

      if (status === 'light') {
        const w = getScheduledForDate(parseDk(key));
        if (prev && prev.status === 'light') {
          delete state.checkins[key];
          showToast('Check-in desmarcado.');
        } else {
          state.checkins[key] = {
            status: 'light',
            workoutId: w ? w.id : null,
            reorganized: false,
            mood: keepMood,
            note: keepNote,
            timestamp: Date.now()
          };
          snapshotSessionLoads(key);
          showToast('🌿 Dia mais leve registrado!');
        }
        persist();
        if (window.HOJE.selectDate) window.HOJE.selectDate(key);
        if (window.CONQUISTAS && window.CONQUISTAS.checkNewUnlocks) window.CONQUISTAS.checkNewUnlocks();
        return;
      }

      prevSetCheckin(key, status);
      const after = state.checkins[key];
      if (after && isActiveStatus(after.status)) {
        if (keepMood) after.mood = keepMood;
        if (keepNote) after.note = keepNote;
        snapshotSessionLoads(key);
        persist();
      }
      decorateTodayExtras();
      if (window.CONQUISTAS && window.CONQUISTAS.checkNewUnlocks) window.CONQUISTAS.checkNewUnlocks();
    };
  }

  // Backup [EXTRAS_CHECKINS], [TROCAS], [DIARIO], [SESSOES_CARGA], [CONFIG_EXTRA]
  const prevBuildExport = window.buildExportText;
  window.buildExportText = function (includeHistory) {
    ensureExtrasState();
    let text = prevBuildExport(includeHistory);
    text = text.split('\n').map((line) => {
      const m = line.match(/^(\d{4}-\d{2}-\d{2}):\s*(feito|faltou)(.*)$/i);
      if (m && state.checkins[m[1]] && state.checkins[m[1]].status === 'light') {
        return `${m[1]}: leve${m[3]}`;
      }
      return line;
    }).join('\n');

    const parts = [text.trim()];
    const ecLines = [];
    Object.keys(state.checkins || {}).sort().forEach((k) => {
      const c = state.checkins[k];
      if (c && (c.status === 'light' || c.mood || c.note)) {
        ecLines.push(`${k} | ${c.status} | ${c.mood || ''} | ${cleanPipe(c.note || '')}`);
      }
    });
    if (ecLines.length) parts.push(`[EXTRAS_CHECKINS]\n${ecLines.join('\n')}`);

    const swLines = [];
    Object.keys(state.daySwaps || {}).sort().forEach((k) => {
      Object.keys(state.daySwaps[k] || {}).forEach((wid) => {
        const w = getWorkoutById(wid);
        Object.keys(state.daySwaps[k][wid] || {}).forEach((oid) => {
          const aid = state.daySwaps[k][wid][oid];
          const ox = EXERCISE_MAP.get(oid);
          const ax = EXERCISE_MAP.get(aid);
          if (w && ox && ax) swLines.push(`${k} | ${cleanPipe(w.name)} | ${cleanPipe(ox.name)} | ${cleanPipe(ax.name)}`);
        });
      });
    });
    if (swLines.length) parts.push(`[TROCAS]\n${swLines.join('\n')}`);

    const diLines = state.dailyExtraItems.map((it) => `ITEM | ${cleanPipe(it.id)} | ${cleanPipe(it.label)}`);
    Object.keys(state.dailyExtras || {}).sort().forEach((k) => {
      Object.keys(state.dailyExtras[k] || {}).forEach((id) => {
        if (state.dailyExtras[k][id]) diLines.push(`${k} | ${cleanPipe(id)}`);
      });
    });
    if (diLines.length) parts.push(`[DIARIO]\n${diLines.join('\n')}`);

    const lsLines = [];
    Object.keys(state.loadSessions || {}).sort().forEach((k) => {
      Object.keys(state.loadSessions[k] || {}).forEach((exId) => {
        const ex = EXERCISE_MAP.get(exId);
        if (ex) lsLines.push(`${k} | ${cleanPipe(ex.name)} | ${state.loadSessions[k][exId]}`);
      });
    });
    if (lsLines.length) parts.push(`[SESSOES_CARGA]\n${lsLines.join('\n')}`);

    parts.push(`[CONFIG_EXTRA]\nshowDailyExtras: ${state.extrasConfig.showDailyExtras ? '1' : '0'}\nplaylistLabel: ${cleanPipe(state.extrasConfig.playlistLabel || '')}\nplaylistUrl: ${cleanPipe(state.extrasConfig.playlistUrl || '')}`);
    return parts.join('\n\n') + '\n';
  };

  const prevRunImport = window.runImport;
  window.runImport = function () {
    const ta = document.getElementById('importTextarea');
    const raw = ta.value;
    const modeInput = document.querySelector('input[name="importMode"]:checked');
    const mode = modeInput ? modeInput.value : 'merge';

    const secData = { ec: [], swaps: [], diario: [], ls: [], cfg: [] };
    const cleaned = [];
    let cur = null;
    let hasOther = false;

    raw.split(/\r?\n/).forEach((rawLine) => {
      const line = rawLine.trim();
      if (/^\[EXTRAS_CHECKINS\]$/i.test(line)) { cur = 'ec'; return; }
      if (/^\[TROCAS\]$/i.test(line)) { cur = 'swaps'; return; }
      if (/^\[DIARIO\]$/i.test(line)) { cur = 'diario'; return; }
      if (/^\[SESSOES_CARGA\]$/i.test(line)) { cur = 'ls'; return; }
      if (/^\[CONFIG_EXTRA\]$/i.test(line)) { cur = 'cfg'; return; }
      if (/^\[(CALEND[AÁ]RIO|HIST[OÓ]RICO|CHECKINS|AJUSTES|SERIES)\]$/i.test(line) || /^\[TREINO\]/i.test(line)) {
        cur = null; hasOther = true; cleaned.push(rawLine); return;
      }
      if (cur) {
        if (line && !line.startsWith('#')) secData[cur].push(line);
        return;
      }
      if (line && !line.startsWith('#')) hasOther = true;
      cleaned.push(rawLine);
    });

    const hasExtras = Object.values(secData).some((arr) => arr.length > 0);
    if (hasOther) {
      ta.value = cleaned.join('\n');
      try { prevRunImport(); } finally { ta.value = raw; }
    } else if (!hasExtras) {
      prevRunImport();
      return;
    }

    ensureExtrasState();
    if (mode === 'replace') {
      if (secData.swaps.length) state.daySwaps = {};
      if (secData.diario.some((l) => /^ITEM\s*\|/i.test(l))) state.dailyExtraItems = [];
      if (secData.diario.some((l) => !/^ITEM\s*\|/i.test(l))) state.dailyExtras = {};
      if (secData.ls.length) state.loadSessions = {};
    }

    secData.ec.forEach((line) => {
      const [k, st, mood, note] = line.split('|').map((s) => s.trim());
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      if (!state.checkins[k]) state.checkins[k] = { status: st || 'done', workoutId: null, timestamp: Date.now() };
      if (st === 'light' || st === 'done' || st === 'missed') state.checkins[k].status = st;
      if (mood) state.checkins[k].mood = mood;
      if (note) state.checkins[k].note = note;
    });

    secData.swaps.forEach((line) => {
      const [k, wn, on, an] = line.split('|').map((s) => s.trim());
      const w = state.workouts.find((x) => normalize(x.name) === normalize(wn));
      const ox = EXERCISES.find((x) => normalize(x.name) === normalize(on));
      const ax = EXERCISES.find((x) => normalize(x.name) === normalize(an));
      if (k && w && ox && ax) setSwap(k, w.id, ox.id, ax.id);
    });

    const importedItems = [];
    secData.diario.forEach((line) => {
      const parts = line.split('|').map((s) => s.trim());
      if (/^ITEM$/i.test(parts[0]) && parts[1] && parts[2]) importedItems.push({ id: parts[1], label: parts[2] });
      else if (/^\d{4}-\d{2}-\d{2}$/.test(parts[0]) && parts[1]) {
        if (!state.dailyExtras[parts[0]]) state.dailyExtras[parts[0]] = {};
        state.dailyExtras[parts[0]][parts[1]] = true;
      }
    });
    if (importedItems.length) {
      if (mode === 'replace') state.dailyExtraItems = importedItems;
      else {
        const have = new Set(state.dailyExtraItems.map((i) => i.id));
        importedItems.forEach((it) => { if (!have.has(it.id)) state.dailyExtraItems.push(it); });
      }
    }

    secData.ls.forEach((line) => {
      const [k, en, wv] = line.split('|').map((s) => s.trim());
      const ex = EXERCISES.find((x) => normalize(x.name) === normalize(en));
      const num = Number(wv);
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && ex && Number.isFinite(num)) {
        if (!state.loadSessions[k]) state.loadSessions[k] = {};
        state.loadSessions[k][ex.id] = num;
      }
    });

    secData.cfg.forEach((line) => {
      const m = line.match(/^([a-zA-Z]+)\s*:\s*(.*)$/);
      if (!m) return;
      if (m[1] === 'showDailyExtras') state.extrasConfig.showDailyExtras = m[2].trim() !== '0';
      if (m[1] === 'playlistLabel') state.extrasConfig.playlistLabel = m[2].trim() || 'Minha playlist';
      if (m[1] === 'playlistUrl') state.extrasConfig.playlistUrl = sanitizeUrl(m[2].trim());
    });

    persist();
    if (!hasOther) {
      const fb = document.getElementById('importFeedback');
      if (fb) {
        fb.className = 'alert-box alert-success';
        fb.textContent = 'Configurações e dados extras importados com sucesso!';
        fb.style.display = 'block';
      }
    }
    decorateTodayExtras();
  };

  // ---------- API PÚBLICA ----------
  window.TREINO_EXTRAS = {
    MOODS,
    ensureExtrasState,
    sanitizeUrl,
    computeWeekStats,
    computeStreak,
    decorateTodayExtras,
    decorateMonthlyExtras,

    nudgeRowLoad(origExId, delta) {
      const inp = document.getElementById(`hoje-load-${origExId}`);
      if (!inp) return;
      const parsed = parseWeight(inp.value);
      const cur = parsed !== null && !Number.isNaN(parsed) ? parsed : 0;
      const next = Math.max(0, Math.round((cur + delta) * 100) / 100);
      inp.value = formatWeight(next);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    },

    nudgeGuidedLoad(delta) {
      const inp = document.getElementById('teGuidedLoad');
      if (!inp) return;
      const parsed = parseWeight(inp.value);
      const cur = parsed !== null && !Number.isNaN(parsed) ? parsed : 0;
      const next = Math.max(0, Math.round((cur + delta) * 100) / 100);
      inp.value = formatWeight(next);
    },

    setMood(key, moodId) {
      ensureExtrasState();
      const ci = state.checkins[key];
      if (!ci) return;
      ci.mood = ci.mood === moodId ? undefined : moodId;
      persist();
      decorateTodayExtras();
      decorateMonthlyExtras();
    },

    saveMoodNote(key) {
      ensureExtrasState();
      const ci = state.checkins[key];
      const inp = document.getElementById('teMoodNote');
      if (!ci || !inp) return;
      ci.note = inp.value.trim();
      persist();
      showToast('Anotação salva!');
    },

    toggleDailyExtra(key, itemId) {
      ensureExtrasState();
      if (!state.dailyExtras[key]) state.dailyExtras[key] = {};
      if (state.dailyExtras[key][itemId]) delete state.dailyExtras[key][itemId];
      else state.dailyExtras[key][itemId] = true;
      persist();
      decorateTodayExtras();
      if (window.CONQUISTAS && window.CONQUISTAS.checkNewUnlocks) window.CONQUISTAS.checkNewUnlocks();
    },

    onSwappedInput(origExId, inp, btn) {
      if (!inp || !btn) return;
      const saved = inp.dataset.saved === '' ? null : Number(inp.dataset.saved);
      const cur = parseWeight(inp.value);
      btn.classList.toggle('dirty', !Number.isNaN(cur) && cur !== null && cur !== saved);
    },

    saveSwappedLoad(altExId, inp, btn) {
      const parsed = parseWeight(inp.value);
      if (parsed === null || Number.isNaN(parsed)) {
        showToast('Digite um valor válido (ex.: 40 ou 12,5).');
        inp.focus();
        return;
      }
      const changed = recordLoadIfChanged(altExId, parsed);
      if (!state.loadSessions[teSelectedDateKey]) state.loadSessions[teSelectedDateKey] = {};
      state.loadSessions[teSelectedDateKey][altExId] = parsed;
      persist();
      inp.dataset.saved = String(parsed);
      inp.value = formatWeight(parsed);
      if (btn) btn.classList.remove('dirty');
      showToast(changed ? `Carga salva: ${formatWeight(parsed)} kg` : 'A carga já está nesse valor.');
      decorateTodayExtras();
      if (window.CONQUISTAS && window.CONQUISTAS.checkNewUnlocks) window.CONQUISTAS.checkNewUnlocks();
    },

    async toggleWakeLock() {
      if (wakeLockWanted && wakeLockSentinel) {
        wakeLockWanted = false;
        await releaseWakeLock();
        showToast('Tela voltou ao normal.');
      } else {
        wakeLockWanted = true;
        const ok = await acquireWakeLock(false);
        if (ok) showToast('Tela vai ficar ligada durante o treino!');
      }
    },

    openGuided() {
      const w = getScheduledForDate(parseDk(teSelectedDateKey));
      if (!w || !w.exercises.length) return;
      let startIdx = 0;
      for (let i = 0; i < w.exercises.length; i++) {
        const oe = w.exercises[i];
        const total = parseSetsCount(getExCfg(w, oe).sets);
        const arr = getSetArr(teSelectedDateKey, w.id, oe, total);
        if (!arr.every(Boolean)) { startIdx = i; break; }
      }
      guidedState = { dateKey: teSelectedDateKey, workoutId: w.id, index: startIdx };
      renderGuided();
    },
    closeGuided() {
      guidedState = null;
      stopGuidedPoll();
      guidedBackdrop.classList.remove('open');
      if (window.HOJE && window.HOJE.selectDate) window.HOJE.selectDate(teSelectedDateKey);
    },
    stepGuided(delta) {
      if (!guidedState) return;
      guidedState.index += delta;
      renderGuided();
    },
    jumpGuided(idx) {
      if (!guidedState) return;
      guidedState.index = idx;
      renderGuided();
    },
    saveGuidedLoad() {
      if (!guidedState) return;
      const w = getWorkoutById(guidedState.workoutId);
      const inp = document.getElementById('teGuidedLoad');
      if (!w || !inp) return;
      const activeExId = getActiveExId(guidedState.dateKey, w.id, w.exercises[guidedState.index]);
      const parsed = parseWeight(inp.value);
      if (parsed === null || Number.isNaN(parsed)) {
        showToast('Digite um valor válido (ex.: 40 ou 12,5).');
        return;
      }
      const changed = recordLoadIfChanged(activeExId, parsed);
      if (!state.loadSessions[guidedState.dateKey]) state.loadSessions[guidedState.dateKey] = {};
      state.loadSessions[guidedState.dateKey][activeExId] = parsed;
      persist();
      showToast(changed ? `Carga salva: ${formatWeight(parsed)} kg` : 'Carga já registrada nesse valor.');
      renderGuided();
      if (window.CONQUISTAS && window.CONQUISTAS.checkNewUnlocks) window.CONQUISTAS.checkNewUnlocks();
    },
    toggleGuidedSet(idx, totalSets, restSec) {
      if (!guidedState) return;
      const w = getWorkoutById(guidedState.workoutId);
      if (!w) return;
      const origExId = w.exercises[guidedState.index];
      const arr = getSetArr(guidedState.dateKey, w.id, origExId, totalSets);
      arr[idx] = !arr[idx];
      saveSetArr(guidedState.dateKey, w.id, origExId, arr);
      if (arr[idx] && getTimerPrefAuto().autoStart && window.TREINO_PRO) {
        window.TREINO_PRO.setTimerPreset(restSec);
      }
      renderGuided();
    },
    guidedTimerToggle() {
      if (!window.TREINO_PRO) return;
      const wrap = document.getElementById('tpTimerWrap');
      if (wrap && !wrap.querySelector('.tp-t-clock')) window.TREINO_PRO.toggleTimerOpen();
      window.TREINO_PRO.toggleTimerRun();
    },
    guidedTimerStart(sec) {
      if (window.TREINO_PRO) window.TREINO_PRO.setTimerPreset(sec);
    },
    finishGuided() {
      if (!guidedState) return;
      const key = guidedState.dateKey;
      const ci = state.checkins[key];
      guidedState = null;
      stopGuidedPoll();
      guidedBackdrop.classList.remove('open');
      if (!ci || ci.status !== 'done') window.HOJE.setCheckin(key, 'done');
      else if (window.HOJE && window.HOJE.selectDate) window.HOJE.selectDate(key);
      showToast('Treino finalizado! Mandou muito bem! 🎉');
    },

    openSwap(dateKey, workoutId, origExId) {
      swapCtx = { dateKey, workoutId, origExId, showAll: false };
      renderSwapModal();
    },
    closeSwap() {
      swapCtx = null;
      swapBackdrop.classList.remove('open');
    },
    refreshSwapList() {
      const val = document.getElementById('teSwapSearch')?.value || '';
      const pos = document.getElementById('teSwapSearch')?.selectionStart || val.length;
      renderSwapModal();
      const inp = document.getElementById('teSwapSearch');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    },
    toggleSwapAll(flag) {
      if (!swapCtx) return;
      swapCtx.showAll = flag;
      renderSwapModal();
    },
    applySwap(altExId) {
      if (!swapCtx) return;
      setSwap(swapCtx.dateKey, swapCtx.workoutId, swapCtx.origExId, altExId);
      const ex = EXERCISE_MAP.get(altExId);
      swapCtx = null;
      swapBackdrop.classList.remove('open');
      showToast(`Trocado só por hoje para: ${ex ? ex.name : 'substituto'}.`);
      if (guidedState) renderGuided();
      if (window.HOJE && window.HOJE.selectDate) window.HOJE.selectDate(teSelectedDateKey);
    },
    clearSwap(dateKey, workoutId, origExId) {
      setSwap(dateKey, workoutId, origExId, null);
      showToast('Exercício original restaurado.');
      if (guidedState) renderGuided();
      if (window.HOJE && window.HOJE.selectDate) window.HOJE.selectDate(teSelectedDateKey);
    },

    openPlates(prefillKg) {
      if (prefillKg !== undefined && prefillKg !== null && prefillKg !== '') {
        plateTotalInput = formatWeight(Number(prefillKg));
      }
      renderPlatesModal();
    },
    closePlates() { platesBackdrop.classList.remove('open'); },
    setPlateTotal(val) {
      plateTotalInput = val;
      const pos = document.getElementById('tePlateTotal')?.selectionStart || val.length;
      renderPlatesModal();
      const inp = document.getElementById('tePlateTotal');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    },
    setPlateSides(sides) { platePref.sides = sides; savePlatePref(); renderPlatesModal(); },
    setBarKg(kg) { platePref.barKg = kg; savePlatePref(); renderPlatesModal(); },
    togglePlate(kg) {
      const idx = platePref.enabled.indexOf(kg);
      if (idx >= 0 && platePref.enabled.length > 1) platePref.enabled.splice(idx, 1);
      else if (idx < 0) platePref.enabled.push(kg);
      savePlatePref();
      renderPlatesModal();
    }
  };

  guidedBackdrop.addEventListener('click', (e) => { if (e.target === guidedBackdrop) window.TREINO_EXTRAS.closeGuided(); });
  swapBackdrop.addEventListener('click', (e) => { if (e.target === swapBackdrop) window.TREINO_EXTRAS.closeSwap(); });
  platesBackdrop.addEventListener('click', (e) => { if (e.target === platesBackdrop) window.TREINO_EXTRAS.closePlates(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (platesBackdrop.classList.contains('open')) window.TREINO_EXTRAS.closePlates();
    else if (swapBackdrop.classList.contains('open')) window.TREINO_EXTRAS.closeSwap();
    else if (guidedBackdrop.classList.contains('open')) window.TREINO_EXTRAS.closeGuided();
  });

  ensureExtrasState();
  decorateTodayExtras();
  decorateMonthlyExtras();
})();
