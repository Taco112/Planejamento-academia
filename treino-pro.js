/* Planejamento de Academia — Séries/Reps, Checklist, Cronômetro, Recordes (PR), Resumo Mensal & PWA */
(function () {
  'use strict';

  if (typeof state === 'undefined' || typeof EXERCISE_MAP === 'undefined') return;

  const TIMER_PREF_KEY = 'planejamento_academia_timer_v1';
  const PRESET_SECS = [30, 45, 60, 90, 120, 180];

  // ---------- UTILITÁRIOS DE DATA ----------
  function dk(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function parseDk(key) {
    const [y, m, d] = String(key).split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }
  function todayObj() {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate(), 12, 0, 0, 0);
  }
  function monIdx(d) {
    const g = d.getDay();
    return g === 0 ? 6 : g - 1;
  }

  function ensureProState() {
    if (!state.sessionChecks || typeof state.sessionChecks !== 'object') state.sessionChecks = {};
    if (!state.checkins || typeof state.checkins !== 'object') state.checkins = {};
    if (!state.overrides || typeof state.overrides !== 'object') state.overrides = {};
    state.workouts.forEach((w) => {
      if (!w.exerciseConfig || typeof w.exerciseConfig !== 'object') w.exerciseConfig = {};
    });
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

  function formatCfgBadge(cfg) {
    const parts = [];
    if (cfg.sets && cfg.reps) parts.push(`${cfg.sets}×${cfg.reps}`);
    else if (cfg.sets) parts.push(`${cfg.sets} séries`);
    else if (cfg.reps) parts.push(`${cfg.reps} reps`);
    if (cfg.rest) parts.push(`${cfg.rest}s`);
    return parts.join(' · ');
  }

  function parseRestSec(val) {
    const n = parseInt(String(val || '').replace(/\D/g, ''), 10);
    return Number.isFinite(n) && n >= 5 && n <= 900 ? n : null;
  }

  function parseSetsCount(val) {
    const n = parseInt(String(val || '').trim(), 10);
    return Number.isFinite(n) && n >= 1 && n <= 12 ? n : 1;
  }

  function getExercisePR(exId) {
    const hist = getHistory(exId);
    if (!hist.length) return null;
    let maxW = -Infinity;
    let firstTs = hist[0].timestamp;
    hist.forEach((h) => {
      if (h.weight > maxW) {
        maxW = h.weight;
        firstTs = h.timestamp;
      }
    });
    const firstW = hist[0].weight;
    return {
      exId,
      weight: maxW,
      timestamp: firstTs,
      firstWeight: firstW,
      gain: Math.round((maxW - firstW) * 100) / 100,
      count: hist.length
    };
  }

  function getAllPRMilestones() {
    const events = [];
    EXERCISES.forEach((ex) => {
      const hist = getHistory(ex.id);
      if (hist.length < 2) return;
      let runMax = hist[0].weight;
      for (let i = 1; i < hist.length; i++) {
        if (hist[i].weight > runMax) {
          runMax = hist[i].weight;
          events.push({ exId: ex.id, weight: hist[i].weight, timestamp: hist[i].timestamp });
        }
      }
    });
    return events;
  }

  // ---------- ESTADO INTERNO ----------
  let tpSelectedDateKey = dk(todayObj());
  let draftConfigs = new Map(); // exId -> { sets, reps, rest }
  let editingCfgKey = null; // `${workoutId}::${exId}`
  let suppressPRToast = false;
  let monthCursor = new Date(todayObj().getFullYear(), todayObj().getMonth(), 1, 12, 0, 0, 0);
  let isDecoratingToday = false;
  let deferredInstallPrompt = null;

  // ---------- CRONÔMETRO DE DESCANSO ----------
  function loadTimerPref() {
    try {
      const p = JSON.parse(localStorage.getItem(TIMER_PREF_KEY) || '{}');
      return { defaultSec: parseRestSec(p.defaultSec) || 60, autoStart: p.autoStart !== false };
    } catch {
      return { defaultSec: 60, autoStart: true };
    }
  }
  const timerPref = loadTimerPref();
  const timer = {
    open: false,
    running: false,
    done: false,
    totalSec: timerPref.defaultSec,
    remainingSec: timerPref.defaultSec,
    endAt: 0,
    iv: null
  };

  function saveTimerPref() {
    try {
      localStorage.setItem(TIMER_PREF_KEY, JSON.stringify({
        defaultSec: timerPref.defaultSec,
        autoStart: timerPref.autoStart
      }));
    } catch { /* ignore */ }
  }

  function formatTimer(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function playBeep() {
    try {
      if (navigator.vibrate) navigator.vibrate([120, 70, 120]);
    } catch { /* ignore */ }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notes = [523.25, 659.25];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.16;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.09, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    } catch { /* ignore */ }
  }

  function tickTimer() {
    if (!timer.running) return;
    const left = (timer.endAt - Date.now()) / 1000;
    if (left <= 0) {
      timer.remainingSec = 0;
      timer.running = false;
      timer.done = true;
      clearInterval(timer.iv);
      timer.iv = null;
      playBeep();
      showToast('Descanso concluído! Bora pra próxima série.');
      renderTimerUI();
      return;
    }
    timer.remainingSec = left;
    renderTimerUI();
  }

  function startTimer(sec, openCard = true) {
    const duration = parseRestSec(sec) || timerPref.defaultSec || 60;
    timer.totalSec = duration;
    timer.remainingSec = duration;
    timer.done = false;
    timer.running = true;
    timer.endAt = Date.now() + duration * 1000;
    if (openCard) timer.open = true;
    clearInterval(timer.iv);
    timer.iv = setInterval(tickTimer, 200);
    renderTimerUI();
  }

  // ---------- ESTILOS ----------
  const style = document.createElement('style');
  style.textContent = `
    .tp-cfg-row {
      display: grid;
      grid-template-columns: 1fr 1.2fr 1.1fr;
      gap: 6px;
    }
    .tp-cfg-field {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .tp-cfg-field span {
      font-size: 0.65rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .tp-cfg-field input {
      width: 100%;
      font-size: 0.78rem;
      font-family: inherit;
      padding: 5px 7px;
      border-radius: 7px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      outline: none;
    }
    .tp-cfg-field input:focus { border-color: var(--accent); background: var(--surface); }

    .tp-cfg-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.7rem;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface-subtle);
      color: var(--text-secondary);
      cursor: pointer;
      font-family: inherit;
      transition: all 0.14s;
    }
    .tp-cfg-pill:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }
    .tp-cfg-pill.empty-pill { border-style: dashed; color: var(--text-muted); background: transparent; }

    .tp-pr-pill {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 0.69rem;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 999px;
      background: var(--warn-soft);
      border: 1px solid var(--warn-border);
      color: var(--warn);
    }

    .tp-inline-cfg {
      display: flex;
      align-items: flex-end;
      gap: 7px;
      flex-wrap: wrap;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 8px 10px;
    }
    .tp-inline-cfg .tp-cfg-field { width: 76px; }
    .tp-inline-cfg .tp-cfg-field.wide { width: 92px; }

    /* Checklist na aba Hoje */
    .tp-session-bar {
      margin: 14px 0 6px;
      padding: 10px 13px;
      border-radius: var(--radius-sm);
      background: var(--bg);
      border: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .tp-session-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 0.8rem;
      color: var(--text-secondary);
      flex-wrap: wrap;
    }
    .tp-session-top strong { color: var(--text); }
    .tp-progress-track {
      height: 7px;
      border-radius: 999px;
      background: var(--surface-subtle);
      overflow: hidden;
    }
    .tp-progress-fill {
      height: 100%;
      border-radius: 999px;
      background: var(--btn-grad, var(--accent));
      transition: width 0.25s ease;
    }
    .tp-progress-fill.complete { background: var(--success); }

    .tp-check-all {
      width: 24px;
      height: 24px;
      border-radius: 999px;
      border: 1.8px solid var(--border-strong);
      background: var(--surface);
      color: transparent;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      font-size: 0.78rem;
      font-weight: 800;
      transition: all 0.14s;
      padding: 0;
    }
    .tp-check-all:hover { border-color: var(--success); }
    .tp-check-all.done {
      background: var(--success);
      border-color: var(--success);
      color: #fff;
    }

    .hoje-ex-row.tp-done .hoje-ex-name > span:first-of-type {
      text-decoration: line-through;
      opacity: 0.58;
    }

    .tp-sets-row {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
      margin-top: 6px;
      padding-left: 30px;
    }
    .tp-set-btn {
      height: 24px;
      min-width: 34px;
      padding: 0 8px;
      border-radius: 999px;
      border: 1px solid var(--border-strong);
      background: var(--surface);
      color: var(--text-secondary);
      font-size: 0.71rem;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      transition: all 0.12s;
    }
    .tp-set-btn:hover { border-color: var(--success); color: var(--success); }
    .tp-set-btn.done {
      background: var(--success-soft);
      border-color: var(--success-border);
      color: var(--success);
    }

    .tp-timer-trigger {
      height: 30px;
      padding: 0 8px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text-secondary);
      font-size: 0.74rem;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      transition: all 0.14s;
      white-space: nowrap;
    }
    .tp-timer-trigger:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }

    /* Widget Flutuante do Cronômetro (canto esquerdo, longe do Minion) */
    .tp-timer-wrap {
      position: fixed;
      left: 14px;
      bottom: 14px;
      z-index: 44;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
    }
    .tp-timer-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 9px 14px;
      border-radius: 999px;
      border: 1px solid var(--border-strong);
      background: var(--surface);
      color: var(--text);
      font-size: 0.84rem;
      font-weight: 700;
      font-family: var(--font-display, inherit);
      box-shadow: var(--shadow-lg, 0 12px 28px rgba(0,0,0,0.14));
      cursor: pointer;
      transition: transform 0.12s, border-color 0.15s;
    }
    .tp-timer-pill:hover { transform: translateY(-2px); border-color: var(--accent); }
    .tp-timer-pill.running { border-color: var(--accent); color: var(--accent); }
    .tp-timer-pill.done { background: var(--success); border-color: var(--success); color: #fff; }
    .tp-live-dot {
      width: 8px; height: 8px; border-radius: 999px; background: var(--accent);
      animation: tpPulse 1s infinite;
    }
    @keyframes tpPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }

    .tp-timer-card {
      width: min(272px, calc(100vw - 84px));
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 13px 14px;
      box-shadow: var(--shadow-lg, 0 18px 40px rgba(0,0,0,0.18));
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .tp-t-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--text-secondary);
    }
    .tp-t-clock {
      text-align: center;
      font-family: var(--font-display, inherit);
      font-size: 2rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1.05;
      color: var(--text);
    }
    .tp-t-clock.done { color: var(--success); }
    .tp-t-presets {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 4px;
    }
    .tp-t-preset {
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text-secondary);
      border-radius: 7px;
      padding: 4px 0;
      font-size: 0.69rem;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
    }
    .tp-t-preset.active, .tp-t-preset:hover {
      border-color: var(--accent);
      background: var(--accent-soft);
      color: var(--accent);
    }
    .tp-t-actions {
      display: grid;
      grid-template-columns: 44px 1fr 44px;
      gap: 6px;
    }
    .tp-t-auto {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.72rem;
      color: var(--text-muted);
      cursor: pointer;
    }

    /* Recordes Pessoais & Resumo Mensal na aba Evolução */
    .tp-extra-section { margin-top: 22px; display: flex; flex-direction: column; gap: 16px; }
    .tp-pr-card, .tp-month-card { padding: 18px 20px; }
    .tp-pr-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
      gap: 10px;
      margin-top: 12px;
    }
    .tp-pr-item {
      border: 1px solid var(--border);
      background: var(--bg);
      border-radius: var(--radius-sm);
      padding: 11px 13px;
      cursor: pointer;
      text-align: left;
      font-family: inherit;
      color: var(--text);
      transition: border-color 0.14s, transform 0.12s;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .tp-pr-item:hover { border-color: var(--accent); transform: translateY(-1px); }
    .tp-pr-name { font-size: 0.85rem; font-weight: 650; }
    .tp-pr-val { font-size: 1.08rem; font-weight: 700; color: var(--accent); font-family: var(--font-display, inherit); }
    .tp-pr-meta { font-size: 0.72rem; color: var(--text-muted); display: flex; justify-content: space-between; gap: 6px; }

    .tp-month-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }
    .tp-month-nav { display: inline-flex; align-items: center; gap: 8px; }
    .tp-month-stats {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      margin-bottom: 12px;
    }
    .tp-mstat {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 9px 11px;
    }
    .tp-mstat span { font-size: 0.7rem; color: var(--text-muted); display: block; }
    .tp-mstat strong { font-size: 1.05rem; font-weight: 700; font-family: var(--font-display, inherit); }
    .tp-mgrid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 5px;
    }
    .tp-mwd {
      text-align: center;
      font-size: 0.68rem;
      font-weight: 650;
      text-transform: uppercase;
      color: var(--text-muted);
      padding-bottom: 3px;
    }
    .tp-mcell {
      aspect-ratio: 1 / 0.92;
      min-height: 46px;
      border: 1px solid var(--border);
      border-radius: 9px;
      background: var(--bg);
      padding: 5px 4px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      font-family: inherit;
      color: var(--text);
      cursor: pointer;
      transition: border-color 0.12s;
    }
    .tp-mcell:hover { border-color: var(--accent); }
    .tp-mcell.empty { border-color: transparent; background: transparent; cursor: default; pointer-events: none; }
    .tp-mcell.today { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
    .tp-mcell.done { background: var(--success-soft); border-color: var(--success-border); }
    .tp-mcell.missed { background: var(--danger-soft); border-color: var(--danger-border); }
    .tp-mnum { font-size: 0.76rem; font-weight: 650; line-height: 1; }
    .tp-mdots { display: flex; align-items: center; gap: 3px; font-size: 0.66rem; font-weight: 800; }

    .tp-install-card {
      padding: 16px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .tp-install-card h4 { font-size: 0.92rem; font-weight: 700; margin-bottom: 2px; }
    .tp-install-card p { font-size: 0.8rem; color: var(--text-muted); }

    @media (max-width: 600px) {
      .tp-month-stats { grid-template-columns: repeat(2, 1fr); }
      .tp-timer-wrap { left: 10px; bottom: 10px; }
      .tp-mcell { min-height: 40px; }
    }
  `;
  document.head.appendChild(style);

  // ---------- RENDERIZAÇÃO DO CRONÔMETRO ----------
  const timerWrap = document.createElement('div');
  timerWrap.className = 'tp-timer-wrap';
  timerWrap.id = 'tpTimerWrap';
  document.body.appendChild(timerWrap);

  function renderTimerUI() {
    const progress = timer.totalSec > 0
      ? Math.max(0, Math.min(100, ((timer.totalSec - timer.remainingSec) / timer.totalSec) * 100))
      : 0;

    if (!timer.open) {
      const cls = ['tp-timer-pill'];
      if (timer.running) cls.push('running');
      if (timer.done) cls.push('done');
      const label = timer.done
        ? 'Tempo! ✓'
        : timer.running
          ? formatTimer(timer.remainingSec)
          : 'Descanso';
      timerWrap.innerHTML = `
        <button type="button" class="${cls.join(' ')}" onclick="TREINO_PRO.toggleTimerOpen()">
          ${timer.running ? `<span class="tp-live-dot"></span>` : `<span>⏱</span>`}
          <span>${label}</span>
        </button>
      `;
      return;
    }

    timerWrap.innerHTML = `
      <div class="tp-timer-card">
        <div class="tp-t-head">
          <span>⏱ Cronômetro de descanso</span>
          <button type="button" class="remove-x" title="Minimizar" onclick="TREINO_PRO.toggleTimerOpen()">–</button>
        </div>
        <div class="tp-t-clock ${timer.done ? 'done' : ''}">${timer.done ? '00:00' : formatTimer(timer.remainingSec)}</div>
        <div class="tp-progress-track">
          <div class="tp-progress-fill ${timer.done ? 'complete' : ''}" style="width:${progress.toFixed(1)}%;"></div>
        </div>
        <div class="tp-t-actions">
          <button type="button" class="btn btn-sm" onclick="TREINO_PRO.adjustTimer(-15)">-15s</button>
          <button type="button" class="btn btn-sm btn-primary" onclick="TREINO_PRO.toggleTimerRun()">
            ${timer.running ? 'Pausar' : timer.done ? 'Repetir' : 'Iniciar'}
          </button>
          <button type="button" class="btn btn-sm" onclick="TREINO_PRO.adjustTimer(15)">+15s</button>
        </div>
        <div class="tp-t-presets">
          ${PRESET_SECS.map((s) => `
            <button type="button" class="tp-t-preset ${timer.totalSec === s ? 'active' : ''}" onclick="TREINO_PRO.setTimerPreset(${s})">${s >= 60 && s % 60 === 0 ? `${s / 60}m` : `${s}s`}</button>
          `).join('')}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <label class="tp-t-auto">
            <input type="checkbox" ${timerPref.autoStart ? 'checked' : ''} onchange="TREINO_PRO.setAutoTimer(this.checked)">
            <span>Iniciar ao marcar série</span>
          </label>
          <button type="button" class="btn btn-ghost btn-sm" style="padding:2px 6px;font-size:0.72rem;" onclick="TREINO_PRO.resetTimer()">Zerar</button>
        </div>
      </div>
    `;
  }

  // ---------- DECORAÇÃO: ABA HOJE (SÉRIES + CHECKLIST + TIMER + PR) ----------
  function getSetArray(dateKey, workoutId, exId, totalSets) {
    const wMap = state.sessionChecks[dateKey] && state.sessionChecks[dateKey][workoutId];
    const raw = wMap ? wMap[exId] : null;
    if (Array.isArray(raw)) {
      return Array.from({ length: totalSets }, (_, i) => Boolean(raw[i]));
    }
    if (raw === true) return Array.from({ length: totalSets }, () => true);
    return Array.from({ length: totalSets }, () => false);
  }

  function setDoneStatus(dateKey, workoutId, exId, arr) {
    if (!state.sessionChecks[dateKey]) state.sessionChecks[dateKey] = {};
    if (!state.sessionChecks[dateKey][workoutId]) state.sessionChecks[dateKey][workoutId] = {};
    if (arr.some(Boolean)) state.sessionChecks[dateKey][workoutId][exId] = arr;
    else delete state.sessionChecks[dateKey][workoutId][exId];
    persist();
  }

  function decorateToday() {
    if (isDecoratingToday) return;
    const panel = document.getElementById('panel-today');
    if (!panel) return;
    const hero = panel.querySelector('.hoje-hero');
    const exList = hero ? hero.querySelector('.hoje-ex-list') : null;
    if (!hero || !exList) return;

    ensureProState();
    const w = getScheduledForDate(parseDk(tpSelectedDateKey));
    if (!w) return;

    isDecoratingToday = true;
    try {
      const rows = Array.from(exList.querySelectorAll('.hoje-ex-row'));
      let doneExercises = 0;
      let totalSetsAll = 0;
      let doneSetsAll = 0;

      rows.forEach((row) => {
        const loadInput = row.querySelector('input[id^="hoje-load-"]');
        if (!loadInput) return;
        const exId = loadInput.id.replace('hoje-load-', '');
        const cfg = getExCfg(w, exId);
        const totalSets = parseSetsCount(cfg.sets);
        const setArr = getSetArray(tpSelectedDateKey, w.id, exId, totalSets);
        const doneCount = setArr.filter(Boolean).length;
        const isAllDone = doneCount === totalSets;
        if (isAllDone) doneExercises++;
        totalSetsAll += totalSets;
        doneSetsAll += doneCount;

        if (isAllDone) row.classList.add('tp-done');
        else row.classList.remove('tp-done');

        const info = row.querySelector('.hoje-ex-info');
        const nameRow = info ? info.querySelector('.hoje-ex-name') : null;
        if (nameRow && !nameRow.querySelector('.tp-check-all')) {
          const chk = document.createElement('button');
          chk.type = 'button';
          chk.className = `tp-check-all ${isAllDone ? 'done' : ''}`;
          chk.title = isAllDone ? 'Desmarcar exercício' : 'Marcar exercício como feito';
          chk.textContent = '✓';
          chk.onclick = () => window.TREINO_PRO.toggleAllSets(w.id, exId, totalSets);
          nameRow.insertBefore(chk, nameRow.firstChild);

          const badgeTxt = formatCfgBadge(cfg);
          if (badgeTxt) {
            const b = document.createElement('span');
            b.className = 'tag';
            b.textContent = badgeTxt;
            nameRow.appendChild(b);
          }

          const pr = getExercisePR(exId);
          const latest = getLatestEntry(exId);
          if (pr && latest && pr.count >= 2 && latest.weight === pr.weight) {
            const prTag = document.createElement('span');
            prTag.className = 'tp-pr-pill';
            prTag.title = `Recorde pessoal: ${formatWeight(pr.weight)} kg`;
            prTag.textContent = '🏆 PR';
            nameRow.appendChild(prTag);
          }
        }

        // Botões individuais de cada série (quando >= 2 séries)
        if (info && totalSets >= 2 && !info.querySelector('.tp-sets-row')) {
          const sr = document.createElement('div');
          sr.className = 'tp-sets-row';
          const restSec = parseRestSec(cfg.rest) || timerPref.defaultSec;
          sr.innerHTML = setArr.map((done, idx) => `
            <button type="button" class="tp-set-btn ${done ? 'done' : ''}" onclick="TREINO_PRO.toggleOneSet('${w.id}', '${exId}', ${idx}, ${totalSets}, ${restSec})">
              ${done ? '✓' : ''} S${idx + 1}
            </button>
          `).join('');
          info.appendChild(sr);
        }

        // Botão rápido do cronômetro na linha
        const ctrls = row.querySelector('.ex-controls');
        if (ctrls && !ctrls.querySelector('.tp-timer-trigger')) {
          const restSec = parseRestSec(cfg.rest) || timerPref.defaultSec;
          const tBtn = document.createElement('button');
          tBtn.type = 'button';
          tBtn.className = 'tp-timer-trigger';
          tBtn.title = `Iniciar descanso (${restSec}s)`;
          tBtn.innerHTML = `⏱ ${cfg.rest ? cfg.rest + 's' : ''}`;
          tBtn.onclick = () => startTimer(restSec, true);
          const chartBtn = ctrls.querySelector('.icon-btn');
          if (chartBtn) ctrls.insertBefore(tBtn, chartBtn);
          else ctrls.appendChild(tBtn);
        }
      });

      // Barra de progresso da sessão
      const existingBar = hero.querySelector('.tp-session-bar');
      if (existingBar) existingBar.remove();
      const totalEx = rows.length;
      if (totalEx > 0) {
        const pct = Math.round((doneSetsAll / Math.max(1, totalSetsAll)) * 100);
        const allDone = doneExercises === totalEx;
        const ci = state.checkins[tpSelectedDateKey];
        const barEl = document.createElement('div');
        barEl.className = 'tp-session-bar';
        barEl.innerHTML = `
          <div class="tp-session-top">
            <span>
              ${allDone
                ? `<strong>Treino completo! 🎉</strong> (${doneExercises}/${totalEx} exercícios)`
                : `Progresso da sessão: <strong>${doneExercises}/${totalEx}</strong> exercícios · <strong>${doneSetsAll}/${totalSetsAll}</strong> séries (${pct}%)`
              }
            </span>
            <div class="btn-row" style="gap:6px;">
              ${allDone && (!ci || ci.status !== 'done')
                ? `<button type="button" class="btn btn-sm btn-primary" onclick="HOJE.setCheckin('${tpSelectedDateKey}', 'done')">Confirmar check-in ✓</button>`
                : ''}
              ${doneSetsAll > 0
                ? `<button type="button" class="btn btn-ghost btn-sm" style="padding:2px 7px;font-size:0.74rem;" onclick="TREINO_PRO.clearSessionChecks('${w.id}')">Limpar</button>`
                : ''}
            </div>
          </div>
          <div class="tp-progress-track">
            <div class="tp-progress-fill ${allDone ? 'complete' : ''}" style="width:${pct}%;"></div>
          </div>
        `;
        hero.insertBefore(barEl, exList);
      }

      todayObserver.takeRecords();
    } finally {
      isDecoratingToday = false;
    }
  }

  const todayObserver = new MutationObserver(() => {
    if (!isDecoratingToday) decorateToday();
  });
  const todayPanelEl = document.getElementById('panel-today');
  if (todayPanelEl) {
    todayObserver.observe(todayPanelEl, { childList: true });
  }

  // ---------- DECORAÇÃO: ABA MEUS TREINOS (BADGES SÉRIES/REPS + PR + EDITOR INLINE) ----------
  function decorateWorkouts() {
    ensureProState();
    const cards = document.querySelectorAll('#workoutsContainer .workouts-stack > article.card');
    cards.forEach((card, wIdx) => {
      const w = state.workouts[wIdx];
      if (!w) return;
      const rows = card.querySelectorAll('.exercise-row');
      rows.forEach((row) => {
        const loadInput = row.querySelector('input[id^="load-"]');
        if (!loadInput) return;
        const prefix = `load-${w.id}-`;
        const exId = loadInput.id.startsWith(prefix) ? loadInput.id.slice(prefix.length) : '';
        if (!exId) return;
        const nameRow = row.querySelector('.ex-name');
        if (!nameRow) return;

        const cfg = getExCfg(w, exId);
        const badgeTxt = formatCfgBadge(cfg);
        const cfgBtn = document.createElement('button');
        cfgBtn.type = 'button';
        cfgBtn.className = `tp-cfg-pill ${badgeTxt ? '' : 'empty-pill'}`;
        cfgBtn.textContent = badgeTxt || '+ séries';
        cfgBtn.title = 'Definir séries, repetições e descanso';
        cfgBtn.onclick = () => {
          const key = `${w.id}::${exId}`;
          editingCfgKey = editingCfgKey === key ? null : key;
          renderWorkouts();
        };
        nameRow.appendChild(cfgBtn);

        const pr = getExercisePR(exId);
        const latest = getLatestEntry(exId);
        if (pr && latest && pr.count >= 2 && latest.weight === pr.weight) {
          const prTag = document.createElement('span');
          prTag.className = 'tp-pr-pill';
          prTag.title = `Recorde pessoal desde ${formatDateTime(pr.timestamp)}`;
          prTag.textContent = '🏆 PR';
          nameRow.appendChild(prTag);
        }

        if (editingCfgKey === `${w.id}::${exId}`) {
          const editor = document.createElement('div');
          editor.className = 'tp-inline-cfg';
          editor.innerHTML = `
            <div class="tp-cfg-field">
              <span>Séries</span>
              <input type="text" inputmode="numeric" id="tp-s-${w.id}-${exId}" value="${escapeHtml(cfg.sets)}" placeholder="Ex: 3">
            </div>
            <div class="tp-cfg-field wide">
              <span>Repetições</span>
              <input type="text" id="tp-r-${w.id}-${exId}" value="${escapeHtml(cfg.reps)}" placeholder="Ex: 10-12">
            </div>
            <div class="tp-cfg-field">
              <span>Desc. (s)</span>
              <input type="text" inputmode="numeric" id="tp-d-${w.id}-${exId}" value="${escapeHtml(cfg.rest)}" placeholder="Ex: 60">
            </div>
            <button type="button" class="btn btn-sm btn-primary" onclick="TREINO_PRO.saveInlineCfg('${w.id}', '${exId}')">Salvar</button>
            <button type="button" class="btn btn-sm" onclick="TREINO_PRO.cancelInlineCfg()">Cancelar</button>
          `;
          row.appendChild(editor);
        }
      });
    });
  }

  // ---------- DECORAÇÃO: ABA ADICIONAR/EDITAR ----------
  function decorateSelectedSidebar() {
    const items = document.querySelectorAll('#selectedList .sel-item');
    const exIds = Array.from(draft.selected.keys());
    items.forEach((item, idx) => {
      const exId = exIds[idx];
      if (!exId || item.querySelector('.tp-cfg-row')) return;
      const cfg = draftConfigs.get(exId) || { sets: '', reps: '', rest: '' };
      const row = document.createElement('div');
      row.className = 'tp-cfg-row';
      row.innerHTML = `
        <div class="tp-cfg-field">
          <span>Séries</span>
          <input type="text" inputmode="numeric" value="${escapeHtml(cfg.sets)}" placeholder="Ex: 3" oninput="TREINO_PRO.setDraftCfg('${exId}', 'sets', this.value)">
        </div>
        <div class="tp-cfg-field">
          <span>Reps</span>
          <input type="text" value="${escapeHtml(cfg.reps)}" placeholder="Ex: 12" oninput="TREINO_PRO.setDraftCfg('${exId}', 'reps', this.value)">
        </div>
        <div class="tp-cfg-field">
          <span>Desc. (s)</span>
          <input type="text" inputmode="numeric" value="${escapeHtml(cfg.rest)}" placeholder="Ex: 60" oninput="TREINO_PRO.setDraftCfg('${exId}', 'rest', this.value)">
        </div>
      `;
      const noteInput = item.querySelector('.sel-note-input');
      if (noteInput) item.insertBefore(row, noteInput);
      else item.appendChild(row);
    });
  }

  // ---------- DECORAÇÃO: ABA EVOLUÇÃO (RECORDES PESSOAIS + CALENDÁRIO MENSAL) ----------
  function renderProgressExtras() {
    const container = document.getElementById('progressContent');
    if (!container) return;
    ensureProState();

    const existing = document.getElementById('tpProgressExtras');
    if (existing) existing.remove();

    const wrap = document.createElement('div');
    wrap.id = 'tpProgressExtras';
    wrap.className = 'tp-extra-section';

    // Recordes pessoais
    const prs = EXERCISES
      .map((ex) => {
        const pr = getExercisePR(ex.id);
        return pr ? { ...pr, name: ex.name, category: ex.category } : null;
      })
      .filter(Boolean)
      .sort((a, b) => (b.timestamp - a.timestamp));

    const prHtml = prs.length
      ? `<div class="tp-pr-grid">${prs.slice(0, 12).map((pr) => `
          <button type="button" class="tp-pr-item" onclick="openExerciseProgress('${pr.exId}')">
            <div class="tp-pr-name">🏆 ${escapeHtml(pr.name)}</div>
            <div class="tp-pr-val">${formatWeight(pr.weight)} kg</div>
            <div class="tp-pr-meta">
              <span>${escapeHtml(pr.category)}</span>
              <span>${pr.gain > 0 ? `+${formatWeight(pr.gain)} kg` : new Date(pr.timestamp).toLocaleDateString('pt-BR')}</span>
            </div>
          </button>
        `).join('')}</div>`
      : `<p style="font-size:0.84rem;color:var(--text-muted);margin-top:8px;">Registre suas cargas nos exercícios para começar a colecionar recordes pessoais aqui.</p>`;

    // Calendário mensal
    const y = monthCursor.getFullYear();
    const m = monthCursor.getMonth();
    const monthLabel = monthCursor.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    const monthTitle = monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1);
    const firstDay = new Date(y, m, 1, 12, 0, 0, 0);
    const leadBlanks = monIdx(firstDay);
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const todayKey = dk(todayObj());

    const prEvents = getAllPRMilestones();
    const prDatesInMonth = new Map();
    let prsThisMonth = 0;
    prEvents.forEach((ev) => {
      const d = new Date(ev.timestamp);
      if (d.getFullYear() === y && d.getMonth() === m) {
        prsThisMonth++;
        const k = dk(d);
        prDatesInMonth.set(k, (prDatesInMonth.get(k) || 0) + 1);
      }
    });

    let doneDays = 0;
    let missedDays = 0;
    let plannedDays = 0;
    let cells = '';
    for (let i = 0; i < leadBlanks; i++) cells += `<div class="tp-mcell empty"></div>`;

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(y, m, day, 12, 0, 0, 0);
      const key = dk(d);
      const w = getScheduledForDate(d);
      const ci = state.checkins[key];
      if (w && key <= todayKey) plannedDays++;
      if (ci && ci.status === 'done') doneDays++;
      if (ci && ci.status === 'missed') missedDays++;

      const cls = ['tp-mcell'];
      if (key === todayKey) cls.push('today');
      if (ci && ci.status === 'done') cls.push('done');
      if (ci && ci.status === 'missed') cls.push('missed');

      const dotColor = w && w.color ? w.color : null;
      const hasPR = prDatesInMonth.has(key);

      cells += `
        <button type="button" class="${cls.join(' ')}" onclick="TREINO_PRO.openDayInToday('${key}')" title="${escapeHtml(w ? w.name : 'Descanso')}">
          <span class="tp-mnum">${day}</span>
          <div class="tp-mdots">
            ${ci && ci.status === 'done'
              ? `<span style="color:var(--success);">✓</span>`
              : ci && ci.status === 'missed'
                ? `<span style="color:var(--danger);">×</span>`
                : dotColor
                  ? `<span style="width:7px;height:7px;border-radius:999px;background:${escapeHtml(dotColor)};display:inline-block;"></span>`
                  : ''}
            ${hasPR ? `<span title="Recorde batido neste dia!">🏆</span>` : ''}
          </div>
        </button>
      `;
    }
    const denom = Math.max(doneDays + missedDays, plannedDays);
    const rate = denom > 0 ? Math.min(100, Math.round((doneDays / denom) * 100)) : 0;

    wrap.innerHTML = `
      <div class="card tp-pr-card">
        <div class="cal-subhead" style="margin-bottom:0;">
          <h3>🏆 Recordes pessoais</h3>
          <span>${prs.length} ${prs.length === 1 ? 'exercício registrado' : 'exercícios registrados'}</span>
        </div>
        ${prHtml}
      </div>

      <div class="card tp-month-card">
        <div class="tp-month-head">
          <div>
            <h3 style="font-size:0.98rem;">Resumo mensal</h3>
            <span style="font-size:0.78rem;color:var(--text-muted);">Toque em qualquer dia para abrir ou fazer check-in</span>
          </div>
          <div class="tp-month-nav">
            <button type="button" class="btn btn-sm" onclick="TREINO_PRO.shiftMonth(-1)">‹</button>
            <strong style="min-width:132px;text-align:center;font-size:0.88rem;">${escapeHtml(monthTitle)}</strong>
            <button type="button" class="btn btn-sm" onclick="TREINO_PRO.shiftMonth(1)">›</button>
          </div>
        </div>
        <div class="tp-month-stats">
          <div class="tp-mstat"><span>Dias treinados</span><strong>${doneDays}</strong></div>
          <div class="tp-mstat"><span>Presença</span><strong>${rate}%</strong></div>
          <div class="tp-mstat"><span>Faltas</span><strong>${missedDays}</strong></div>
          <div class="tp-mstat"><span>Recordes no mês</span><strong>${prsThisMonth}</strong></div>
        </div>
        <div class="tp-mgrid" style="margin-bottom:4px;">
          ${DAYS_SHORT.map((ds) => `<div class="tp-mwd">${ds}</div>`).join('')}
        </div>
        <div class="tp-mgrid">${cells}</div>
      </div>
    `;

    container.appendChild(wrap);
  }

  // ---------- WRAPPERS DE FUNÇÕES ----------
  const prevRecordLoad = window.recordLoadIfChanged;
  window.recordLoadIfChanged = function (exId, weight) {
    const prevHist = getHistory(exId);
    const prevMax = prevHist.length ? Math.max(...prevHist.map((h) => h.weight)) : null;
    const changed = prevRecordLoad(exId, weight);
    if (changed && !suppressPRToast && prevMax !== null && weight > prevMax) {
      const ex = EXERCISE_MAP.get(exId);
      const gain = Math.round((weight - prevMax) * 100) / 100;
      setTimeout(() => {
        showToast(`🏆 Novo recorde em ${ex ? ex.name : exId}: ${formatWeight(weight)} kg (+${formatWeight(gain)} kg)!`);
      }, 280);
    }
    return changed;
  };

  const prevRenderWorkouts = window.renderWorkouts;
  window.renderWorkouts = function () {
    prevRenderWorkouts();
    decorateWorkouts();
  };

  const prevStartNew = window.startNewWorkout;
  window.startNewWorkout = function () {
    draftConfigs = new Map();
    prevStartNew();
  };

  const prevEditWorkout = window.editWorkout;
  window.editWorkout = function (workoutId) {
    ensureProState();
    const w = getWorkoutById(workoutId);
    draftConfigs = new Map();
    if (w && w.exerciseConfig) {
      Object.entries(w.exerciseConfig).forEach(([exId, cfg]) => {
        draftConfigs.set(exId, {
          sets: cfg.sets !== undefined ? String(cfg.sets) : '',
          reps: cfg.reps !== undefined ? String(cfg.reps) : '',
          rest: cfg.rest !== undefined ? String(cfg.rest) : ''
        });
      });
    }
    prevEditWorkout(workoutId);
  };

  const prevToggleEx = window.toggleExercise;
  window.toggleExercise = function (exId) {
    const had = draft.selected.has(exId);
    if (had) draftConfigs.delete(exId);
    prevToggleEx(exId);
  };

  const prevRemoveSel = window.removeSelected;
  window.removeSelected = function (exId) {
    draftConfigs.delete(exId);
    prevRemoveSel(exId);
  };

  const prevClearSel = window.clearSelected;
  window.clearSelected = function () {
    draftConfigs.clear();
    prevClearSel();
  };

  const prevRenderSel = window.renderSelectedSidebar;
  window.renderSelectedSidebar = function () {
    prevRenderSel();
    decorateSelectedSidebar();
  };

  const prevSaveWorkout = window.saveWorkout;
  window.saveWorkout = function () {
    const editingId = draft.editingId;
    const beforeLen = state.workouts.length;
    const snapshot = new Map();
    draftConfigs.forEach((v, k) => snapshot.set(k, { ...v }));
    prevSaveWorkout();

    const target = editingId && draft.editingId === null
      ? getWorkoutById(editingId)
      : (!editingId && state.workouts.length > beforeLen ? state.workouts[state.workouts.length - 1] : null);

    if (target) {
      target.exerciseConfig = {};
      target.exercises.forEach((exId) => {
        const c = snapshot.get(exId);
        if (c && (String(c.sets).trim() || String(c.reps).trim() || String(c.rest).trim())) {
          target.exerciseConfig[exId] = {
            sets: String(c.sets).trim(),
            reps: String(c.reps).trim(),
            rest: String(c.rest).replace(/\D/g, '')
          };
        }
      });
      draftConfigs.clear();
      persist();
      renderWorkouts();
    }
  };

  const prevRenderProgress = window.renderProgress;
  window.renderProgress = function () {
    prevRenderProgress();
    renderProgressExtras();
  };

  if (window.HOJE && window.HOJE.selectDate) {
    const prevSelectDate = window.HOJE.selectDate;
    window.HOJE.selectDate = function (key) {
      tpSelectedDateKey = key;
      prevSelectDate(key);
      decorateToday();
    };
  }

  // Backup [SERIES]
  const prevBuildExport = window.buildExportText;
  window.buildExportText = function (includeHistory) {
    let text = prevBuildExport(includeHistory);
    ensureProState();
    const lines = [];
    state.workouts.forEach((w) => {
      if (!w.exerciseConfig) return;
      w.exercises.forEach((exId) => {
        const cfg = getExCfg(w, exId);
        if (!cfg.sets && !cfg.reps && !cfg.rest) return;
        const ex = EXERCISE_MAP.get(exId);
        if (!ex) return;
        const sr = cfg.sets && cfg.reps ? `${cfg.sets}x${cfg.reps}` : (cfg.sets ? `${cfg.sets}x` : cfg.reps);
        lines.push(`${w.name} | ${ex.name} | ${sr} | ${cfg.rest ? cfg.rest + 's' : ''}`);
      });
    });
    if (lines.length) {
      text = `${text.trim()}\n\n[SERIES]\n${lines.join('\n')}\n`;
    }
    return text;
  };

  const prevRunImport = window.runImport;
  window.runImport = function () {
    const ta = document.getElementById('importTextarea');
    const raw = ta.value;
    const extracted = [];
    const cleaned = [];
    let inSeries = false;
    let hasOther = false;

    raw.split(/\r?\n/).forEach((rawLine) => {
      const line = rawLine.trim();
      if (/^\[SERIES\]$/i.test(line)) { inSeries = true; return; }
      if (/^\[(TREINO|CALEND[AÁ]RIO|HIST[OÓ]RICO|CHECKINS|AJUSTES)\]$/i.test(line) || /^\[TREINO\]/i.test(line)) {
        inSeries = false;
        hasOther = true;
        cleaned.push(rawLine);
        return;
      }
      if (inSeries) {
        if (!line || line.startsWith('#')) return;
        const parts = line.split('|').map((s) => s.trim());
        if (parts.length >= 3) {
          extracted.push({ wName: parts[0], exName: parts[1], sr: parts[2], rest: parts[3] || '' });
        }
        return;
      }
      if (line && !line.startsWith('#')) hasOther = true;
      cleaned.push(rawLine);
    });

    suppressPRToast = true;
    try {
      if (hasOther) {
        ta.value = cleaned.join('\n');
        prevRunImport();
        ta.value = raw;
      } else if (!extracted.length) {
        prevRunImport();
        return;
      }
    } finally {
      suppressPRToast = false;
    }

    ensureProState();
    extracted.forEach((item) => {
      const w = state.workouts.find((ww) => normalize(ww.name) === normalize(item.wName));
      const ex = EXERCISES.find((e) => normalize(e.name) === normalize(item.exName));
      if (!w || !ex) return;
      let sets = '', reps = '';
      const srMatch = item.sr.match(/^(\d+)\s*[x×]\s*(.*)$/i);
      if (srMatch) { sets = srMatch[1]; reps = srMatch[2].trim(); }
      else { reps = item.sr; }
      const rest = String(item.rest || '').replace(/\D/g, '');
      if (!w.exerciseConfig) w.exerciseConfig = {};
      w.exerciseConfig[ex.id] = { sets, reps, rest };
    });

    persist();
    if (activeTab === 'workouts') renderWorkouts();
    if (activeTab === 'today') decorateToday();
  };

  // ---------- PWA (APP NO CELULAR) ----------
  function generateAppleTouchIcon() {
    try {
      const cv = document.createElement('canvas');
      cv.width = 180; cv.height = 180;
      const ctx = cv.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 180, 180);
      g.addColorStop(0, '#c23b70'); g.addColorStop(1, '#e879a6');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(0, 0, 180, 180, 38) : ctx.rect(0, 0, 180, 180);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(46, 82, 88, 16);
      ctx.fillRect(36, 62, 18, 56);
      ctx.fillRect(24, 72, 10, 36);
      ctx.fillRect(126, 62, 18, 56);
      ctx.fillRect(146, 72, 10, 36);
      const link = document.createElement('link');
      link.rel = 'apple-touch-icon';
      link.href = cv.toDataURL('image/png');
      document.head.appendChild(link);
    } catch { /* ignore */ }
  }

  function renderInstallCard() {
    const mount = document.getElementById('pwaInstallMount');
    if (!mount) return;
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone) {
      mount.innerHTML = `<div class="alert-box alert-success">✓ Aberto no modo app (tela cheia).</div>`;
      return;
    }
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    mount.innerHTML = `
      <div class="card tp-install-card">
        <div>
          <h4>📲 Usar como aplicativo no celular</h4>
          <p>${isIOS
            ? 'No Safari, toque em <strong>Compartilhar</strong> → <strong>Adicionar à Tela de Início</strong>.'
            : 'Instale direto na tela inicial para abrir em tela cheia e funcionar mesmo sem internet.'
          }</p>
        </div>
        ${deferredInstallPrompt
          ? `<button type="button" class="btn btn-primary" onclick="TREINO_PRO.installApp()">Instalar app</button>`
          : `<span class="tag">${isIOS ? 'iPhone / iPad' : 'Menu ⋮ → Instalar'}</span>`
        }
      </div>
    `;
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    renderInstallCard();
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // ---------- API PÚBLICA ----------
  window.TREINO_PRO = {
    renderInstallCard,
    setDraftCfg(exId, field, val) {
      const cur = draftConfigs.get(exId) || { sets: '', reps: '', rest: '' };
      cur[field] = val;
      draftConfigs.set(exId, cur);
    },
    saveInlineCfg(workoutId, exId) {
      const w = getWorkoutById(workoutId);
      if (!w) return;
      const sets = document.getElementById(`tp-s-${workoutId}-${exId}`).value.trim();
      const reps = document.getElementById(`tp-r-${workoutId}-${exId}`).value.trim();
      const rest = document.getElementById(`tp-d-${workoutId}-${exId}`).value.replace(/\D/g, '');
      if (!w.exerciseConfig) w.exerciseConfig = {};
      if (sets || reps || rest) w.exerciseConfig[exId] = { sets, reps, rest };
      else delete w.exerciseConfig[exId];
      editingCfgKey = null;
      persist();
      renderWorkouts();
      showToast('Séries e repetições salvas!');
    },
    cancelInlineCfg() {
      editingCfgKey = null;
      renderWorkouts();
    },
    toggleAllSets(workoutId, exId, totalSets) {
      const arr = getSetArray(tpSelectedDateKey, workoutId, exId, totalSets);
      const nextVal = !arr.every(Boolean);
      setDoneStatus(tpSelectedDateKey, workoutId, exId, Array.from({ length: totalSets }, () => nextVal));
      decorateToday();
    },
    toggleOneSet(workoutId, exId, idx, totalSets, restSec) {
      const arr = getSetArray(tpSelectedDateKey, workoutId, exId, totalSets);
      arr[idx] = !arr[idx];
      setDoneStatus(tpSelectedDateKey, workoutId, exId, arr);
      decorateToday();
      if (arr[idx] && timerPref.autoStart) {
        startTimer(restSec, true);
      }
    },
    clearSessionChecks(workoutId) {
      if (state.sessionChecks[tpSelectedDateKey]) {
        delete state.sessionChecks[tpSelectedDateKey][workoutId];
        persist();
      }
      decorateToday();
      showToast('Marcações da sessão limpas.');
    },
    toggleTimerOpen() {
      timer.open = !timer.open;
      renderTimerUI();
    },
    toggleTimerRun() {
      if (timer.running) {
        timer.running = false;
        timer.remainingSec = Math.max(0, (timer.endAt - Date.now()) / 1000);
        clearInterval(timer.iv);
        timer.iv = null;
        renderTimerUI();
      } else {
        const startFrom = timer.done || timer.remainingSec <= 0.5 ? timer.totalSec : timer.remainingSec;
        startTimer(Math.ceil(startFrom), true);
      }
    },
    adjustTimer(delta) {
      if (timer.running) {
        const nextEnd = Math.max(Date.now() + 1000, timer.endAt + delta * 1000);
        timer.endAt = nextEnd;
        timer.remainingSec = (nextEnd - Date.now()) / 1000;
        timer.totalSec = Math.max(timer.totalSec, Math.ceil(timer.remainingSec));
      } else {
        timer.done = false;
        timer.remainingSec = Math.max(5, Math.min(900, Math.round(timer.remainingSec + delta)));
        timer.totalSec = timer.remainingSec;
      }
      renderTimerUI();
    },
    setTimerPreset(sec) {
      timerPref.defaultSec = sec;
      saveTimerPref();
      startTimer(sec, true);
    },
    resetTimer() {
      clearInterval(timer.iv);
      timer.iv = null;
      timer.running = false;
      timer.done = false;
      timer.remainingSec = timer.totalSec;
      renderTimerUI();
    },
    setAutoTimer(val) {
      timerPref.autoStart = Boolean(val);
      saveTimerPref();
    },
    shiftMonth(delta) {
      monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + delta, 1, 12, 0, 0, 0);
      renderProgressExtras();
    },
    openDayInToday(key) {
      if (window.HOJE && window.HOJE.selectDate) window.HOJE.selectDate(key);
      switchTab('today');
    },
    async installApp() {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      renderInstallCard();
    }
  };

  // ---------- INICIALIZAÇÃO ----------
  ensureProState();
  generateAppleTouchIcon();
  renderTimerUI();
  if (activeTab === 'today') decorateToday();
  if (activeTab === 'workouts') decorateWorkouts();
  if (activeTab === 'progress') renderProgressExtras();
  if (activeTab === 'theme') renderInstallCard();
})();
