/* Planejamento de Academia — Tela Hoje, Cores, Mini Calendário e Check-in */
(function () {
  'use strict';

  if (typeof state === 'undefined' || typeof EXERCISE_MAP === 'undefined') {
    return;
  }

  const WORKOUT_COLORS = [
    { id: 'azul', name: 'Azul', hex: '#2563eb', soft: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8' },
    { id: 'verde', name: 'Verde', hex: '#16a34a', soft: '#f0fdf4', border: '#bbf7d0', text: '#15803d' },
    { id: 'roxo', name: 'Roxo', hex: '#7c3aed', soft: '#f5f3ff', border: '#ddd6fe', text: '#6d28d9' },
    { id: 'laranja', name: 'Laranja', hex: '#ea580c', soft: '#fff7ed', border: '#fed7aa', text: '#c2410c' },
    { id: 'rosa', name: 'Rosa', hex: '#db2777', soft: '#fdf2f8', border: '#fbcfe8', text: '#be185d' },
    { id: 'ciano', name: 'Ciano', hex: '#0891b2', soft: '#ecfeff', border: '#a5f3fc', text: '#0e7490' },
    { id: 'vermelho', name: 'Vermelho', hex: '#dc2626', soft: '#fef2f2', border: '#fecaca', text: '#b91c1c' },
    { id: 'grafite', name: 'Grafite', hex: '#3f3f46', soft: '#f4f4f5', border: '#d4d4d8', text: '#27272a' }
  ];

  // ---------- UTILITÁRIOS DE DATA LOCAL (sem erro de fuso horário) ----------
  function dateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = String(key).split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }

  function addDays(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12, 0, 0, 0);
  }

  function todayDate() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0);
  }

  function mondayIndexOf(d) {
    const g = d.getDay();
    return g === 0 ? 6 : g - 1;
  }

  function startOfWeekMonday(d) {
    return addDays(d, -mondayIndexOf(d));
  }

  function formatDateHeader(d) {
    const s = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function formatShortDay(d) {
    return `${DAYS_SHORT[mondayIndexOf(d)]} (${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')})`;
  }

  function getRelativeLabel(key) {
    const tKey = dateKey(todayDate());
    if (key === tKey) return 'Hoje';
    if (key === dateKey(addDays(todayDate(), 1))) return 'Amanhã';
    if (key === dateKey(addDays(todayDate(), -1))) return 'Ontem';
    return parseDateKey(key) < todayDate() ? 'Dia anterior' : 'Próximo dia';
  }

  function getColorMeta(val) {
    if (!val) return WORKOUT_COLORS[0];
    const norm = normalize(String(val));
    return (
      WORKOUT_COLORS.find((c) => c.hex.toLowerCase() === String(val).toLowerCase() || c.id === norm || normalize(c.name) === norm) ||
      WORKOUT_COLORS[0]
    );
  }

  function ensureData() {
    let changed = false;
    if (!state.checkins || typeof state.checkins !== 'object') {
      state.checkins = {};
      changed = true;
    }
    if (!state.overrides || typeof state.overrides !== 'object') {
      state.overrides = {};
      changed = true;
    }
    state.workouts.forEach((w, idx) => {
      if (!w.color) {
        w.color = WORKOUT_COLORS[idx % WORKOUT_COLORS.length].hex;
        changed = true;
      }
    });
    if (changed) persist();
  }

  function getWorkoutById(id) {
    return state.workouts.find((w) => w.id === id) || null;
  }

  function getScheduledForDate(d) {
    const key = dateKey(d);
    const ov = state.overrides && state.overrides[key];
    if (ov === 'rest') {
      return { workout: null, isOverride: true, key, date: d };
    }
    if (ov) {
      const ovW = getWorkoutById(ov);
      if (ovW) return { workout: ovW, isOverride: true, key, date: d };
    }
    const baseId = state.schedule[mondayIndexOf(d)];
    return { workout: baseId ? getWorkoutById(baseId) : null, isOverride: false, key, date: d };
  }

  function pruneStaleOverrides() {
    if (!state.overrides) return;
    const valid = new Set(state.workouts.map((w) => w.id));
    Object.keys(state.overrides).forEach((k) => {
      const v = state.overrides[k];
      if (v !== 'rest' && !valid.has(v)) delete state.overrides[k];
    });
  }

  function getWeekStats() {
    const monday = startOfWeekMonday(todayDate());
    let planned = 0;
    let done = 0;
    let missed = 0;
    for (let i = 0; i < 7; i++) {
      const d = addDays(monday, i);
      const info = getScheduledForDate(d);
      const ci = state.checkins[info.key];
      if (info.workout) planned++;
      if (ci && ci.status === 'done') done++;
      if (ci && ci.status === 'missed') missed++;
    }
    const pct = planned > 0 ? Math.min(100, Math.round((done / planned) * 100)) : 0;
    return { planned, done, missed, pct };
  }

  function getDoneStreak() {
    const today = todayDate();
    let count = 0;
    for (let i = 0; i < 60; i++) {
      const d = addDays(today, -i);
      const info = getScheduledForDate(d);
      const ci = state.checkins[info.key];
      if (ci && ci.status === 'done') {
        count++;
        continue;
      }
      if (i === 0 && !ci) continue; // hoje ainda em aberto não quebra sequência
      if (ci && ci.status === 'missed') break;
      if (info.workout) break;
    }
    return count;
  }

  // ---------- ESTADO DA INTERFACE ----------
  let selectedDateKey = dateKey(todayDate());
  let draftColor = WORKOUT_COLORS[0].hex;
  let openColorMenuId = null;
  let lastShiftUndo = null; // { missedKey, prevOverrides: { [k]: val|undefined } }

  // ---------- ESTILOS INJETADOS ----------
  const style = document.createElement('style');
  style.textContent = `
    /* Color Picker no Builder */
    .hoje-color-row {
      grid-column: 1 / -1;
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      padding-top: 4px;
    }
    .hoje-color-row .label { margin-bottom: 0; }
    .hoje-swatches { display: inline-flex; align-items: center; gap: 7px; flex-wrap: wrap; }
    .hoje-swatch {
      width: 24px;
      height: 24px;
      border-radius: 999px;
      border: 2px solid transparent;
      cursor: pointer;
      transition: transform 0.12s, box-shadow 0.12s;
      padding: 0;
      outline: none;
    }
    .hoje-swatch:hover { transform: scale(1.1); }
    .hoje-swatch.active {
      box-shadow: 0 0 0 2px #fff, 0 0 0 4px #18181b;
      transform: scale(1.06);
    }
    .hoje-color-name {
      font-size: 0.78rem;
      color: var(--text-muted);
      font-weight: 500;
    }

    /* Cor nos cards de Meus Treinos */
    .hoje-title-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
      position: relative;
    }
    .hoje-dot-btn {
      width: 14px;
      height: 14px;
      border-radius: 999px;
      border: 1px solid rgba(0,0,0,0.12);
      cursor: pointer;
      flex-shrink: 0;
      padding: 0;
      transition: transform 0.12s;
    }
    .hoje-dot-btn:hover { transform: scale(1.22); }
    .hoje-color-popover {
      position: absolute;
      top: 26px;
      left: 0;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 8px 10px;
      display: flex;
      gap: 6px;
      box-shadow: 0 12px 28px rgba(0,0,0,0.14);
      z-index: 30;
    }

    /* Tela Hoje */
    .hoje-topbar {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 14px;
      margin-bottom: 18px;
      flex-wrap: wrap;
    }
    .hoje-date-label {
      font-size: 0.75rem;
      font-weight: 650;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--accent);
      margin-bottom: 2px;
    }
    .hoje-topbar h2 {
      font-size: 1.38rem;
      font-weight: 680;
      letter-spacing: -0.025em;
    }
    .hoje-stats-inline {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .hoje-stat-pill {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 6px 12px;
      font-size: 0.79rem;
      color: var(--text-secondary);
      display: inline-flex;
      align-items: center;
      gap: 7px;
      box-shadow: var(--shadow-sm);
    }
    .hoje-stat-pill strong { color: var(--text); font-weight: 650; }
    .hoje-mini-bar {
      width: 48px;
      height: 5px;
      border-radius: 999px;
      background: var(--surface-subtle);
      overflow: hidden;
    }
    .hoje-mini-bar-fill {
      height: 100%;
      background: var(--success);
      border-radius: 999px;
      transition: width 0.25s;
    }

    /* Card Principal do Dia */
    .hoje-hero {
      padding: 20px;
      margin-bottom: 18px;
      border-left: 4px solid var(--border-strong);
    }
    .hoje-hero-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
    }
    .hoje-workout-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.74rem;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 999px;
      margin-bottom: 6px;
    }
    .hoje-workout-title {
      font-size: 1.2rem;
      font-weight: 660;
      letter-spacing: -0.02em;
    }
    .hoje-workout-note {
      font-size: 0.84rem;
      color: var(--text-secondary);
      margin-top: 6px;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 7px 11px;
      white-space: pre-wrap;
    }
    .hoje-hero-actions {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
    }
    .hoje-checkin-group {
      display: inline-flex;
      gap: 7px;
      flex-wrap: wrap;
    }
    .hoje-btn-done.active {
      background: var(--success);
      border-color: var(--success);
      color: #fff;
    }
    .hoje-btn-done.active:hover { background: #15803d; border-color: #15803d; }
    .hoje-btn-missed.active {
      background: var(--danger);
      border-color: var(--danger);
      color: #fff;
    }
    .hoje-btn-missed.active:hover { background: #b91c1c; border-color: #b91c1c; }

    .hoje-day-switch {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 0.77rem;
      color: var(--text-muted);
    }
    .hoje-day-switch .select {
      width: auto;
      font-size: 0.77rem;
      padding: 4px 8px;
    }

    /* Painel de Reorganização (quando marca "Não fui") */
    .hoje-reorg {
      margin-top: 14px;
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      background: var(--warn-soft);
      border: 1px solid var(--warn-border);
      color: #92400e;
      font-size: 0.83rem;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .hoje-reorg-done {
      background: var(--success-soft);
      border-color: var(--success-border);
      color: #166534;
    }
    .hoje-reorg-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .hoje-reorg-row .select {
      width: auto;
      font-size: 0.8rem;
      padding: 5px 9px;
    }

    /* Lista compacta de exercícios de hoje */
    .hoje-ex-list {
      margin-top: 16px;
      border-top: 1px solid var(--border);
      padding-top: 6px;
    }
    .hoje-ex-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 0;
      border-bottom: 1px solid var(--surface-subtle);
      flex-wrap: wrap;
    }
    .hoje-ex-row:last-child { border-bottom: none; padding-bottom: 2px; }
    .hoje-ex-info { flex: 1; min-width: 180px; }
    .hoje-ex-name {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.9rem;
      font-weight: 500;
      flex-wrap: wrap;
    }
    .hoje-ex-note {
      font-size: 0.77rem;
      color: var(--text-secondary);
      margin-top: 2px;
    }

    /* Mini Calendário (2 semanas) */
    .hoje-cal-card {
      padding: 18px 20px;
    }
    .hoje-cal-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }
    .hoje-cal-head h3 { font-size: 0.95rem; font-weight: 650; }
    .hoje-cal-head span { font-size: 0.77rem; color: var(--text-muted); }
    .hoje-cal-weekdays {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 6px;
      margin-bottom: 5px;
    }
    .hoje-cal-weekdays div {
      text-align: center;
      font-size: 0.69rem;
      font-weight: 650;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-muted);
    }
    .hoje-cal-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 6px;
    }
    .hoje-cell {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 8px 6px;
      min-height: 68px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 5px;
      text-align: left;
      font-family: inherit;
      color: var(--text);
      transition: border-color 0.14s, background 0.14s, transform 0.1s;
    }
    .hoje-cell:hover { border-color: var(--border-strong); background: var(--surface); }
    .hoje-cell.is-today {
      border-color: var(--accent);
      background: var(--surface);
      box-shadow: 0 0 0 1px var(--accent);
    }
    .hoje-cell.is-selected {
      background: var(--surface);
      border-color: var(--text);
      box-shadow: 0 0 0 1px var(--text);
    }
    .hoje-cell.is-past { opacity: 0.86; }
    .hoje-cell-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
    }
    .hoje-cell-num {
      font-size: 0.8rem;
      font-weight: 650;
    }
    .hoje-cell-status {
      width: 17px;
      height: 17px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.65rem;
      font-weight: 800;
    }
    .hoje-cell-status.done { background: var(--success-soft); color: var(--success); border: 1px solid var(--success-border); }
    .hoje-cell-status.missed { background: var(--danger-soft); color: var(--danger); border: 1px solid var(--danger-border); }
    .hoje-cell-tag {
      font-size: 0.68rem;
      font-weight: 600;
      padding: 2px 6px;
      border-radius: 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .hoje-cell-dot {
      width: 7px;
      height: 7px;
      border-radius: 999px;
      flex-shrink: 0;
    }
    .hoje-cell-rest {
      font-size: 0.68rem;
      color: #a1a1aa;
    }
    .hoje-cell-adj {
      font-size: 0.6rem;
      color: var(--warn);
      font-weight: 600;
    }
    .hoje-legend {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid var(--surface-subtle);
      font-size: 0.75rem;
      color: var(--text-secondary);
    }
    .hoje-legend-item {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    @media (max-width: 640px) {
      .hoje-hero { padding: 16px; }
      .hoje-hero-actions { align-items: flex-start; width: 100%; }
      .hoje-cal-card { padding: 14px 12px; }
      .hoje-cell { min-height: 56px; padding: 6px 4px; align-items: center; }
      .hoje-cell-top { width: 100%; justify-content: center; gap: 3px; }
      .hoje-cell-text { display: none; }
      .hoje-cell-tag { padding: 2px; background: transparent !important; border: none !important; }
      .hoje-cell-dot { width: 10px; height: 10px; }
      .hoje-cell-adj { display: none; }
      .tabs .tab-btn { padding: 7px 6px; font-size: 0.74rem; }
    }
  `;
  document.head.appendChild(style);

  // ---------- INJETA ABA "HOJE" NO HTML ----------
  const tabsNav = document.querySelector('.tabs');
  if (tabsNav && !tabsNav.querySelector('[data-tab="today"]')) {
    const todayBtn = document.createElement('button');
    todayBtn.className = 'tab-btn';
    todayBtn.dataset.tab = 'today';
    todayBtn.textContent = 'Hoje';
    todayBtn.onclick = () => switchTab('today');
    tabsNav.insertBefore(todayBtn, tabsNav.firstChild);
  }

  const mainRoot = document.getElementById('mainRoot');
  if (mainRoot && !document.getElementById('panel-today')) {
    const todaySec = document.createElement('section');
    todaySec.id = 'panel-today';
    todaySec.className = 'panel';
    mainRoot.insertBefore(todaySec, mainRoot.firstChild);
  }

  // Injeta seletor de cor na tela Adicionar / Editar
  function ensureColorPickerInBuilder() {
    const metaCard = document.querySelector('.builder-meta-card');
    if (!metaCard) return;
    let wrap = document.getElementById('hojeColorPickerWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'hojeColorPickerWrap';
      wrap.className = 'hoje-color-row';
      metaCard.appendChild(wrap);
    }
    const meta = getColorMeta(draftColor);
    wrap.innerHTML = `
      <span class="label">Cor do treino:</span>
      <div class="hoje-swatches">
        ${WORKOUT_COLORS.map((c) => `
          <button
            type="button"
            class="hoje-swatch ${c.hex.toLowerCase() === meta.hex.toLowerCase() ? 'active' : ''}"
            style="background:${c.hex};"
            title="${escapeHtml(c.name)}"
            aria-label="Cor ${escapeHtml(c.name)}"
            onclick="HOJE.pickDraftColor('${c.hex}')"
          ></button>
        `).join('')}
      </div>
      <span class="hoje-color-name">${escapeHtml(meta.name)}</span>
    `;
  }

  // ---------- RENDERIZAÇÃO DA TELA HOJE ----------
  function renderToday() {
    ensureData();
    const panel = document.getElementById('panel-today');
    if (!panel) return;

    const selDate = parseDateKey(selectedDateKey);
    const info = getScheduledForDate(selDate);
    const w = info.workout;
    const cMeta = w ? getColorMeta(w.color) : null;
    const ci = state.checkins[selectedDateKey] || null;
    const relLabel = getRelativeLabel(selectedDateKey);
    const tKey = dateKey(todayDate());
    const stats = getWeekStats();
    const streak = getDoneStreak();

    // Topbar
    let html = `
      <div class="hoje-topbar">
        <div>
          <div class="hoje-date-label">${escapeHtml(relLabel)}${selectedDateKey !== tKey ? ' · <button class="btn-ghost" style="padding:0;font-size:0.75rem;color:var(--accent);text-decoration:underline;cursor:pointer;border:none;background:transparent;" onclick="HOJE.selectDate(\'' + tKey + '\')">voltar para hoje</button>' : ''}</div>
          <h2>${escapeHtml(formatDateHeader(selDate))}</h2>
        </div>
        <div class="hoje-stats-inline">
          <div class="hoje-stat-pill">
            <span>Semana</span>
            <strong>${stats.done}/${stats.planned}</strong>
            <div class="hoje-mini-bar"><div class="hoje-mini-bar-fill" style="width:${stats.pct}%;"></div></div>
          </div>
          <div class="hoje-stat-pill">
            <span>Sequência</span>
            <strong>${streak} ${streak === 1 ? 'treino' : 'treinos'}</strong>
          </div>
        </div>
      </div>
    `;

    // Caso 1: nenhum treino cadastrado ainda
    if (!state.workouts.length) {
      html += `
        <div class="empty" style="margin-bottom:18px;">
          <h3>Comece criando seu primeiro treino</h3>
          <p>Depois de adicionar seus treinos e escolher uma cor para cada um, eles aparecem aqui automaticamente com check-in e mini calendário.</p>
          <div class="btn-row" style="justify-content:center;">
            <button class="btn btn-primary" onclick="startNewWorkout()">+ Criar primeiro treino</button>
            <button class="btn" onclick="openIOModal('import')">Importar .txt</button>
          </div>
        </div>
      `;
    } else {
      const hasAnyPlanned = state.schedule.some(Boolean) || Object.keys(state.overrides).length > 0;

      // Hero Card do Dia Selecionado
      const borderColor = cMeta ? cMeta.hex : 'var(--border-strong)';
      const dayOverrideVal = state.overrides[selectedDateKey] ? state.overrides[selectedDateKey] : '__default__';

      const switchOptions = [
        `<option value="__default__" ${dayOverrideVal === '__default__' ? 'selected' : ''}>Padrão do calendário</option>`,
        `<option value="rest" ${dayOverrideVal === 'rest' ? 'selected' : ''}>Descanso só neste dia</option>`,
        ...state.workouts.map((item) =>
          `<option value="${item.id}" ${dayOverrideVal === item.id ? 'selected' : ''}>${escapeHtml(item.name)}</option>`
        )
      ].join('');

      let checkinHtml = '';
      if (w) {
        checkinHtml = `
          <div class="hoje-checkin-group">
            <button class="btn btn-sm hoje-btn-done ${ci && ci.status === 'done' ? 'active' : ''}" onclick="HOJE.setCheckin('${selectedDateKey}', 'done')">
              ${ci && ci.status === 'done' ? '✓ Treino feito' : '✓ Fui'}
            </button>
            <button class="btn btn-sm hoje-btn-missed ${ci && ci.status === 'missed' ? 'active' : ''}" onclick="HOJE.setCheckin('${selectedDateKey}', 'missed')">
              ${ci && ci.status === 'missed' ? '× Não fui' : '× Não fui'}
            </button>
          </div>
        `;
      } else {
        checkinHtml = `
          <div class="hoje-checkin-group">
            <button class="btn btn-sm hoje-btn-done ${ci && ci.status === 'done' ? 'active' : ''}" onclick="HOJE.setCheckin('${selectedDateKey}', 'done')">
              ${ci && ci.status === 'done' ? '✓ Fui (extra)' : '✓ Fui treinar mesmo assim'}
            </button>
          </div>
        `;
      }

      // Painel de reorganização quando marcou "Não fui" e havia treino neste dia
      let reorgHtml = '';
      if (ci && ci.status === 'missed' && w) {
        if (ci.reorganized) {
          reorgHtml = `
            <div class="hoje-reorg hoje-reorg-done">
              <div class="hoje-reorg-row" style="justify-content:space-between;">
                <span><strong>Tudo certo!</strong> Este treino foi reorganizado nos próximos dias.</span>
                ${lastShiftUndo && lastShiftUndo.missedKey === selectedDateKey
                  ? `<button class="btn btn-sm" onclick="HOJE.undoLastAdjust()">Desfazer ajuste</button>`
                  : ''}
              </div>
            </div>
          `;
        } else {
          const nextDaysOpts = [];
          for (let i = 1; i <= 7; i++) {
            const dOpt = addDays(selDate, i);
            const kOpt = dateKey(dOpt);
            const existing = getScheduledForDate(dOpt).workout;
            const labelOpt = `${formatShortDay(dOpt)} — ${existing ? existing.name : 'Descanso'}`;
            nextDaysOpts.push(`<option value="${kOpt}">${escapeHtml(labelOpt)}</option>`);
          }
          reorgHtml = `
            <div class="hoje-reorg">
              <div><strong>Não foi em ${escapeHtml(formatShortDay(selDate))}.</strong> Quer reorganizar o <b>${escapeHtml(w.name)}</b>?</div>
              <div class="hoje-reorg-row">
                <button class="btn btn-sm btn-primary" onclick="HOJE.pushMissed('${selectedDateKey}')">Empurrar fila até o próximo descanso</button>
                <span style="font-size:0.78rem;">ou mover só para:</span>
                <select id="hojeMoveTarget" class="select">${nextDaysOpts.join('')}</select>
                <button class="btn btn-sm" onclick="HOJE.moveMissedFromSelect('${selectedDateKey}')">Mover</button>
              </div>
            </div>
          `;
        }
      }

      // Lista de exercícios do treino de hoje
      let exListHtml = '';
      if (w) {
        exListHtml = `
          <div class="hoje-ex-list">
            ${w.exercises.map((exId) => {
              const ex = EXERCISE_MAP.get(exId);
              if (!ex) return '';
              const latest = getLatestEntry(exId);
              const val = latest ? formatWeight(latest.weight) : '';
              const rawSaved = latest ? String(latest.weight) : '';
              const note = (w.exerciseNotes && w.exerciseNotes[exId]) || '';
              return `
                <div class="hoje-ex-row">
                  <div class="hoje-ex-info">
                    <div class="hoje-ex-name">
                      <span>${escapeHtml(ex.name)}</span>
                      <button type="button" class="help-btn" title="Como executar" onclick="openHelpModal('${exId}')">?</button>
                      <span class="tag">${escapeHtml(ex.category)}</span>
                    </div>
                    ${note ? `<div class="hoje-ex-note">${escapeHtml(note)}</div>` : ''}
                  </div>
                  <div class="ex-controls">
                    <div class="weight-group">
                      <input
                        type="text"
                        inputmode="decimal"
                        class="weight-input"
                        id="hoje-load-${exId}"
                        data-saved="${escapeHtml(rawSaved)}"
                        value="${escapeHtml(val)}"
                        placeholder="0"
                        aria-label="Carga de ${escapeHtml(ex.name)} em kg"
                        oninput="HOJE.onLoadInput('${exId}')"
                        onkeydown="if(event.key==='Enter') HOJE.saveLoad('${exId}')"
                      >
                      <span class="weight-unit">kg</span>
                    </div>
                    <button class="save-load-btn" id="hoje-save-${exId}" onclick="HOJE.saveLoad('${exId}')">Salvar</button>
                    <button class="icon-btn" title="Ver gráfico de evolução" onclick="openExerciseProgress('${exId}')">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M3 3v18h18"></path><path d="m7 15 4-4 4 3 5-6"></path>
                      </svg>
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="btn-row" style="margin-top:14px;justify-content:flex-end;">
            <button class="btn btn-sm btn-ghost" onclick="editWorkout('${w.id}')">Editar treino</button>
          </div>
        `;
      } else if (!hasAnyPlanned) {
        exListHtml = `
          <div class="alert-box alert-info" style="margin-top:14px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <span>Você ainda não organizou seus treinos nos dias da semana.</span>
            <div class="btn-row">
              <button class="btn btn-sm btn-primary" onclick="autoOrganizeSchedule(); HOJE.renderToday();">Organizar automaticamente</button>
              <button class="btn btn-sm" onclick="switchTab('calendar')">Abrir Calendário</button>
            </div>
          </div>
        `;
      } else {
        exListHtml = `
          <div style="margin-top:12px;font-size:0.86rem;color:var(--text-muted);">
            Dia livre para recuperação. Aproveite para descansar, alongar ou fazer uma caminhada leve.
          </div>
        `;
      }

      html += `
        <div class="card hoje-hero" style="border-left-color:${borderColor};">
          <div class="hoje-hero-head">
            <div style="flex:1;min-width:200px;">
              ${w ? `
                <div class="hoje-workout-badge" style="background:${cMeta.soft};color:${cMeta.text};border:1px solid ${cMeta.border};">
                  <span style="width:7px;height:7px;border-radius:999px;background:${cMeta.hex};display:inline-block;"></span>
                  ${escapeHtml(cMeta.name)}${info.isOverride ? ' · Ajustado' : ''}
                </div>
                <div class="hoje-workout-title">${escapeHtml(w.name)}</div>
                ${w.notes ? `<div class="hoje-workout-note">${escapeHtml(w.notes)}</div>` : ''}
              ` : `
                <div class="hoje-workout-badge" style="background:var(--surface-subtle);color:var(--text-muted);border:1px solid var(--border);">
                  Descanso${info.isOverride ? ' · Ajustado' : ''}
                </div>
                <div class="hoje-workout-title">Sem treino programado</div>
              `}
            </div>
            <div class="hoje-hero-actions">
              ${checkinHtml}
              <div class="hoje-day-switch">
                <span>Dia:</span>
                <select class="select" aria-label="Alterar treino deste dia" onchange="HOJE.overrideDayWorkout('${selectedDateKey}', this.value)">
                  ${switchOptions}
                </select>
              </div>
            </div>
          </div>
          ${reorgHtml}
          ${exListHtml}
        </div>
      `;
    }

    // Mini Calendário (semana atual + próxima semana = 14 dias)
    const startMon = startOfWeekMonday(todayDate());
    let cellsHtml = '';
    for (let i = 0; i < 14; i++) {
      const d = addDays(startMon, i);
      const key = dateKey(d);
      const infoDay = getScheduledForDate(d);
      const dw = infoDay.workout;
      const dc = dw ? getColorMeta(dw.color) : null;
      const dci = state.checkins[key] || null;
      const cls = ['hoje-cell'];
      if (key === tKey) cls.push('is-today');
      if (key === selectedDateKey) cls.push('is-selected');
      if (key < tKey) cls.push('is-past');

      let statusBadge = '';
      if (dci && dci.status === 'done') statusBadge = `<span class="hoje-cell-status done" title="Check-in feito">✓</span>`;
      if (dci && dci.status === 'missed') statusBadge = `<span class="hoje-cell-status missed" title="Não fui">×</span>`;

      const tagHtml = dw
        ? `<div class="hoje-cell-tag" style="background:${dc.soft};color:${dc.text};border:1px solid ${dc.border};" title="${escapeHtml(dw.name)}">
             <span class="hoje-cell-dot" style="background:${dc.hex};"></span>
             <span class="hoje-cell-text">${escapeHtml(dw.name)}</span>
           </div>`
        : `<div class="hoje-cell-rest"><span class="hoje-cell-text">Descanso</span></div>`;

      cellsHtml += `
        <button type="button" class="${cls.join(' ')}" onclick="HOJE.selectDate('${key}')">
          <div class="hoje-cell-top">
            <span class="hoje-cell-num">${String(d.getDate()).padStart(2, '0')}</span>
            ${statusBadge}
          </div>
          ${tagHtml}
          ${infoDay.isOverride ? `<span class="hoje-cell-adj">ajustado</span>` : ''}
        </button>
      `;
    }

    const legendItems = state.workouts.map((item) => {
      const cm = getColorMeta(item.color);
      return `<span class="hoje-legend-item"><span class="hoje-cell-dot" style="background:${cm.hex};"></span>${escapeHtml(item.name)}</span>`;
    }).join('');

    html += `
      <div class="card hoje-cal-card">
        <div class="hoje-cal-head">
          <h3>Próximos treinos (2 semanas)</h3>
          <span>Toque em qualquer dia para fazer check-in ou ajustar</span>
        </div>
        <div class="hoje-cal-weekdays">
          ${DAYS_SHORT.map((ds) => `<div>${ds}</div>`).join('')}
        </div>
        <div class="hoje-cal-grid">${cellsHtml}</div>
        ${legendItems ? `
          <div class="hoje-legend">
            ${legendItems}
            <span class="hoje-legend-item" style="margin-left:auto;color:var(--success);">✓ Feito</span>
            <span class="hoje-legend-item" style="color:var(--danger);">× Não fui</span>
          </div>
        ` : ''}
      </div>
    `;

    panel.innerHTML = html;
  }

  // ---------- CORES NOS CARDS DE MEUS TREINOS & CALENDÁRIO ----------
  function decorateWorkoutsTab() {
    const cards = document.querySelectorAll('#workoutsContainer .workouts-stack > article.card');
    cards.forEach((card, idx) => {
      const w = state.workouts[idx];
      if (!w) return;
      const cm = getColorMeta(w.color);
      card.style.borderLeft = `4px solid ${cm.hex}`;

      const titleEl = card.querySelector('.workout-title');
      if (!titleEl || titleEl.parentElement.classList.contains('hoje-title-wrap')) return;

      const wrap = document.createElement('div');
      wrap.className = 'hoje-title-wrap';
      titleEl.parentNode.insertBefore(wrap, titleEl);

      const dotBtn = document.createElement('button');
      dotBtn.type = 'button';
      dotBtn.className = 'hoje-dot-btn';
      dotBtn.style.background = cm.hex;
      dotBtn.title = `Cor: ${cm.name} (clique para trocar)`;
      dotBtn.setAttribute('aria-label', `Trocar cor de ${w.name}`);
      dotBtn.onclick = (e) => HOJE.toggleCardColorMenu(w.id, e);

      wrap.appendChild(dotBtn);
      wrap.appendChild(titleEl);

      if (openColorMenuId === w.id) {
        const pop = document.createElement('div');
        pop.className = 'hoje-color-popover';
        pop.onclick = (e) => e.stopPropagation();
        pop.innerHTML = WORKOUT_COLORS.map((c) => `
          <button
            type="button"
            class="hoje-swatch ${c.hex.toLowerCase() === cm.hex.toLowerCase() ? 'active' : ''}"
            style="background:${c.hex};width:20px;height:20px;"
            title="${escapeHtml(c.name)}"
            onclick="HOJE.setWorkoutColor('${w.id}', '${c.hex}')"
          ></button>
        `).join('');
        wrap.appendChild(pop);
      }
    });
  }

  function decorateCalendarTab() {
    const dayCards = document.querySelectorAll('#weekGrid .day-card');
    dayCards.forEach((card, idx) => {
      const wId = state.schedule[idx];
      const w = wId ? getWorkoutById(wId) : null;
      if (!w) return;
      const cm = getColorMeta(w.color);
      card.style.borderTop = `3px solid ${cm.hex}`;
    });

    const diag = document.getElementById('diagnosisBox');
    if (diag) {
      const ovKeys = Object.keys(state.overrides || {});
      const existingNote = document.getElementById('hojeOverridesNote');
      if (existingNote) existingNote.remove();
      if (ovKeys.length) {
        const box = document.createElement('div');
        box.id = 'hojeOverridesNote';
        box.className = 'alert-box alert-info';
        box.style.display = 'flex';
        box.style.alignItems = 'center';
        box.style.justifyContent = 'space-between';
        box.style.gap = '10px';
        box.style.flexWrap = 'wrap';
        box.innerHTML = `
          <span>Há <strong>${ovKeys.length}</strong> ${ovKeys.length === 1 ? 'ajuste pontual de data' : 'ajustes pontuais de data'} feitos na aba <strong>Hoje</strong> (eles não alteram o modelo semanal acima).</span>
          <button class="btn btn-sm" onclick="HOJE.clearAllOverrides()">Limpar ajustes de data</button>
        `;
        diag.appendChild(box);
      }
    }
  }

  // ---------- WRAPPERS DAS FUNÇÕES EXISTENTES ----------
  const origSwitchTab = window.switchTab;
  window.switchTab = function (tab) {
    origSwitchTab(tab);
    if (tab === 'today') renderToday();
  };

  const origRenderWorkouts = window.renderWorkouts;
  window.renderWorkouts = function () {
    ensureData();
    origRenderWorkouts();
    decorateWorkoutsTab();
  };

  const origRenderBuilder = window.renderBuilder;
  window.renderBuilder = function () {
    origRenderBuilder();
    ensureColorPickerInBuilder();
  };

  const origStartNewWorkout = window.startNewWorkout;
  window.startNewWorkout = function () {
    draftColor = WORKOUT_COLORS[state.workouts.length % WORKOUT_COLORS.length].hex;
    origStartNewWorkout();
  };

  const origEditWorkout = window.editWorkout;
  window.editWorkout = function (workoutId) {
    const w = getWorkoutById(workoutId);
    draftColor = w ? getColorMeta(w.color).hex : WORKOUT_COLORS[0].hex;
    origEditWorkout(workoutId);
  };

  const origSaveWorkout = window.saveWorkout;
  window.saveWorkout = function () {
    const editingId = draft.editingId;
    const beforeLen = state.workouts.length;
    const chosenColor = draftColor;
    origSaveWorkout();

    if (editingId && draft.editingId === null) {
      const w = getWorkoutById(editingId);
      if (w) {
        w.color = chosenColor;
        persist();
        decorateWorkoutsTab();
      }
    } else if (!editingId && state.workouts.length > beforeLen) {
      state.workouts[state.workouts.length - 1].color = chosenColor;
      persist();
      decorateWorkoutsTab();
    }
  };

  const origDeleteWorkout = window.deleteWorkout;
  window.deleteWorkout = function (workoutId) {
    origDeleteWorkout(workoutId);
    pruneStaleOverrides();
    persist();
  };

  const origRenderCalendar = window.renderCalendar;
  window.renderCalendar = function () {
    ensureData();
    origRenderCalendar();
    decorateCalendarTab();
  };

  // Exportação / Importação com Cor, Check-ins e Ajustes
  const origBuildExportText = window.buildExportText;
  window.buildExportText = function (includeHistory) {
    let text = origBuildExportText(includeHistory);
    const lines = text.split('\n');
    const out = [];
    lines.forEach((line) => {
      out.push(line);
      const m = line.match(/^\[TREINO\]\s*(.+)$/i);
      if (m) {
        const w = state.workouts.find((item) => normalize(item.name) === normalize(m[1]));
        if (w) out.push(`Cor: ${getColorMeta(w.color).name}`);
      }
    });

    const ciKeys = Object.keys(state.checkins || {}).sort();
    if (ciKeys.length) {
      out.push('');
      out.push('[CHECKINS]');
      ciKeys.forEach((k) => {
        const c = state.checkins[k];
        const statusTxt = c.status === 'done' ? 'feito' : 'faltou';
        const w = c.workoutId ? getWorkoutById(c.workoutId) : null;
        out.push(`${k}: ${statusTxt}${w ? ` (${w.name})` : ''}`);
      });
    }

    const ovKeys = Object.keys(state.overrides || {}).sort();
    if (ovKeys.length) {
      out.push('');
      out.push('[AJUSTES]');
      ovKeys.forEach((k) => {
        const v = state.overrides[k];
        const w = v === 'rest' ? null : getWorkoutById(v);
        out.push(`${k}: ${v === 'rest' || !w ? 'Descanso' : w.name}`);
      });
    }

    return out.join('\n').trim() + '\n';
  };

  const origRunImport = window.runImport;
  window.runImport = function () {
    const ta = document.getElementById('importTextarea');
    const raw = ta.value;
    const modeInput = document.querySelector('input[name="importMode"]:checked');
    const mode = modeInput ? modeInput.value : 'merge';

    const extractedColors = new Map();
    const extractedCheckins = {};
    const extractedOverrides = {};
    const cleanedLines = [];
    let currentTreinoName = null;
    let extraSection = null;
    let hasOtherData = false;

    raw.split(/\r?\n/).forEach((rawLine) => {
      const line = rawLine.trim();
      if (/^\[CHECKINS\]$/i.test(line)) { extraSection = 'checkins'; currentTreinoName = null; return; }
      if (/^\[AJUSTES\]$/i.test(line)) { extraSection = 'ajustes'; currentTreinoName = null; return; }
      if (/^\[TREINO\]/i.test(line) || /^\[CALEND[AÁ]RIO\]/i.test(line) || /^\[HIST[OÓ]RICO\]/i.test(line)) {
        extraSection = null;
        const m = line.match(/^\[TREINO\]\s*(.+)$/i);
        currentTreinoName = m ? m[1].trim() : null;
        hasOtherData = true;
        cleanedLines.push(rawLine);
        return;
      }

      if (extraSection === 'checkins') {
        const m = line.match(/^(\d{4}-\d{2}-\d{2})\s*:\s*(feito|fui|faltou|nao fui)(?:\s*\((.+)\))?/i);
        if (m) {
          const isDone = /feito|fui/i.test(m[2]) && !/nao/i.test(m[2]);
          extractedCheckins[m[1]] = { status: isDone ? 'done' : 'missed', workoutName: m[3] ? m[3].trim() : null };
        }
        return;
      }
      if (extraSection === 'ajustes') {
        const m = line.match(/^(\d{4}-\d{2}-\d{2})\s*:\s*(.+)$/);
        if (m) extractedOverrides[m[1]] = m[2].trim();
        return;
      }

      if (currentTreinoName && /^cor\s*:\s*(.+)$/i.test(line)) {
        const cm = line.match(/^cor\s*:\s*(.+)$/i);
        extractedColors.set(normalize(currentTreinoName), getColorMeta(cm[1].trim()).hex);
        return;
      }

      if (line && !line.startsWith('#')) hasOtherData = true;
      cleanedLines.push(rawLine);
    });

    const hasExtras = Object.keys(extractedCheckins).length > 0 || Object.keys(extractedOverrides).length > 0;
    if (hasOtherData) {
      ta.value = cleanedLines.join('\n');
      origRunImport();
      ta.value = raw;
    } else if (!hasExtras) {
      origRunImport();
      return;
    }

    if (mode === 'replace') {
      if (Object.keys(extractedCheckins).length) state.checkins = {};
      if (Object.keys(extractedOverrides).length) state.overrides = {};
      pruneStaleOverrides();
    }

    extractedColors.forEach((hex, normName) => {
      const w = state.workouts.find((item) => normalize(item.name) === normName);
      if (w) w.color = hex;
    });

    Object.entries(extractedCheckins).forEach(([k, v]) => {
      const w = v.workoutName ? state.workouts.find((item) => normalize(item.name) === normalize(v.workoutName)) : null;
      state.checkins[k] = { status: v.status, workoutId: w ? w.id : null, timestamp: Date.now() };
    });

    Object.entries(extractedOverrides).forEach(([k, val]) => {
      if (!val || normalize(val) === 'descanso') {
        state.overrides[k] = 'rest';
      } else {
        const w = state.workouts.find((item) => normalize(item.name) === normalize(val));
        if (w) state.overrides[k] = w.id;
      }
    });

    ensureData();
    persist();
    if (!hasOtherData) {
      const fb = document.getElementById('importFeedback');
      fb.className = 'alert-box alert-success';
      fb.textContent = 'Check-ins / ajustes importados com sucesso!';
      fb.style.display = 'block';
    }
    if (activeTab === 'workouts') renderWorkouts();
    if (activeTab === 'calendar') renderCalendar();
    if (activeTab === 'today') renderToday();
  };

  // ---------- AÇÕES PÚBLICAS (window.HOJE) ----------
  window.HOJE = {
    renderToday,

    selectDate(key) {
      selectedDateKey = key;
      renderToday();
    },

    pickDraftColor(hex) {
      draftColor = hex;
      ensureColorPickerInBuilder();
    },

    toggleCardColorMenu(workoutId, ev) {
      ev.stopPropagation();
      openColorMenuId = openColorMenuId === workoutId ? null : workoutId;
      renderWorkouts();
    },

    setWorkoutColor(workoutId, hex) {
      const w = getWorkoutById(workoutId);
      if (!w) return;
      w.color = hex;
      openColorMenuId = null;
      persist();
      renderWorkouts();
      if (activeTab === 'today') renderToday();
      showToast('Cor atualizada!');
    },

    setCheckin(key, status) {
      const cur = state.checkins[key];
      const info = getScheduledForDate(parseDateKey(key));
      if (cur && cur.status === status) {
        delete state.checkins[key];
        showToast('Check-in desmarcado.');
      } else {
        state.checkins[key] = {
          status,
          workoutId: info.workout ? info.workout.id : null,
          reorganized: false,
          timestamp: Date.now()
        };
        showToast(status === 'done' ? 'Check-in confirmado! Bom treino!' : 'Registrado como "não fui".');
      }
      persist();
      renderToday();
    },

    overrideDayWorkout(key, value) {
      if (value === '__default__') {
        delete state.overrides[key];
        showToast('Dia voltou para o padrão semanal.');
      } else if (value === 'rest') {
        state.overrides[key] = 'rest';
        showToast('Dia marcado como descanso.');
      } else {
        state.overrides[key] = value;
        showToast('Treino deste dia atualizado.');
      }
      persist();
      renderToday();
    },

    pushMissed(missedKey) {
      const missedDate = parseDateKey(missedKey);
      const missedW = getScheduledForDate(missedDate).workout;
      if (!missedW) return;

      const prevOverrides = {};
      const moves = [];
      let carry = missedW.id;

      for (let i = 1; i <= 7; i++) {
        const d = addDays(missedDate, i);
        const k = dateKey(d);
        const curW = getScheduledForDate(d).workout;
        prevOverrides[k] = Object.prototype.hasOwnProperty.call(state.overrides, k) ? state.overrides[k] : undefined;
        state.overrides[k] = carry;
        const movedW = getWorkoutById(carry);
        if (movedW) moves.push(`${movedW.name} → ${DAYS_SHORT[mondayIndexOf(d)]}`);
        if (!curW) break; // dia de descanso absorveu o atraso!
        carry = curW.id;
      }

      lastShiftUndo = { missedKey, prevOverrides };
      if (state.checkins[missedKey]) state.checkins[missedKey].reorganized = true;
      persist();
      renderToday();
      showToast(`Reorganizado: ${moves.slice(0, 3).join(' · ')}${moves.length > 3 ? '...' : ''}`);
    },

    moveMissedFromSelect(missedKey) {
      const sel = document.getElementById('hojeMoveTarget');
      if (!sel || !sel.value) return;
      const targetKey = sel.value;
      const missedW = getScheduledForDate(parseDateKey(missedKey)).workout;
      if (!missedW) return;

      const prevOverrides = {
        [targetKey]: Object.prototype.hasOwnProperty.call(state.overrides, targetKey) ? state.overrides[targetKey] : undefined
      };
      state.overrides[targetKey] = missedW.id;
      lastShiftUndo = { missedKey, prevOverrides };
      if (state.checkins[missedKey]) state.checkins[missedKey].reorganized = true;
      persist();
      renderToday();
      showToast(`${missedW.name} movido para ${formatShortDay(parseDateKey(targetKey))}.`);
    },

    undoLastAdjust() {
      if (!lastShiftUndo) return;
      Object.entries(lastShiftUndo.prevOverrides).forEach(([k, prev]) => {
        if (prev === undefined) delete state.overrides[k];
        else state.overrides[k] = prev;
      });
      if (state.checkins[lastShiftUndo.missedKey]) {
        state.checkins[lastShiftUndo.missedKey].reorganized = false;
      }
      lastShiftUndo = null;
      persist();
      renderToday();
      showToast('Ajuste desfeito.');
    },

    clearAllOverrides() {
      state.overrides = {};
      lastShiftUndo = null;
      persist();
      renderCalendar();
      showToast('Ajustes pontuais de data removidos.');
    },

    onLoadInput(exId) {
      const inp = document.getElementById(`hoje-load-${exId}`);
      const btn = document.getElementById(`hoje-save-${exId}`);
      if (!inp || !btn) return;
      const savedRaw = inp.dataset.saved;
      const cur = parseWeight(inp.value);
      const saved = savedRaw === '' ? null : Number(savedRaw);
      btn.classList.toggle('dirty', !Number.isNaN(cur) && cur !== null && cur !== saved);
    },

    saveLoad(exId) {
      const inp = document.getElementById(`hoje-load-${exId}`);
      if (!inp) return;
      const parsed = parseWeight(inp.value);
      if (parsed === null || Number.isNaN(parsed)) {
        showToast('Digite um valor válido (ex.: 40 ou 12,5).');
        inp.focus();
        return;
      }
      const changed = recordLoadIfChanged(exId, parsed);
      if (changed) {
        persist();
        renderToday();
        showToast(`Carga salva: ${formatWeight(parsed)} kg`);
      } else {
        showToast('A carga já está nesse valor.');
      }
    }
  };

  document.addEventListener('click', () => {
    if (openColorMenuId) {
      openColorMenuId = null;
      if (activeTab === 'workouts') renderWorkouts();
    }
  });

  // ---------- INICIALIZAÇÃO ----------
  ensureData();
  switchTab('today');
})();
