/* Planejamento de Academia — Mobile-First Layout, Conquistas, Vales (regra da foto), Backup/WhatsApp, Navegação Simplificada & Tour */
(function () {
  'use strict';

  if (typeof state === 'undefined' || typeof EXERCISE_MAP === 'undefined') return;

  const TOUR_KEY = 'planejamento_academia_tour_v1_seen';
  const PHOTO_RULE = 'Só vale se mandar foto pra comprovar!';

  const DEFAULT_VALES = [
    { id: 'v_sobremesa', title: '4 treinos no mês', reward: 'Vale sobremesa ou açaí escolhida por você', metric: 'month_workouts', target: 4, redeemedAt: null },
    { id: 'v_filme', title: '8 treinos no mês', reward: 'Vale noite de filme com seu lanche favorito', metric: 'month_workouts', target: 8, redeemedAt: null },
    { id: 'v_jantar', title: '12 treinos no mês', reward: 'Vale jantar especial por minha conta', metric: 'month_workouts', target: 12, redeemedAt: null },
    { id: 'v_minion', title: 'Achou a surpresa', reward: 'Vale massagem relaxante pós-treino', metric: 'minion', target: 1, redeemedAt: null }
  ];

  const METRIC_LABELS = {
    month_workouts: 'Treinos no mês',
    total_workouts: 'Treinos no total',
    streak: 'Sequência seguida',
    prs: 'Recordes (PR)',
    minion: 'Achou o Minion'
  };

  function ensureRewardsState() {
    let changed = false;
    if (!state.rewards || typeof state.rewards !== 'object') {
      state.rewards = {
        minionFound: false,
        vales: DEFAULT_VALES.map((v) => ({ ...v })),
        lastBackupAt: null,
        backupSnoozeUntil: null,
        unlockedIds: []
      };
      changed = true;
    }
    if (!Array.isArray(state.rewards.vales)) { state.rewards.vales = DEFAULT_VALES.map((v) => ({ ...v })); changed = true; }
    if (!Array.isArray(state.rewards.unlockedIds)) { state.rewards.unlockedIds = []; changed = true; }
    if (changed) persist();
  }

  function cleanPipe(str) {
    return String(str || '').replace(/[\r\n]+/g, ' ').replace(/\|/g, '/').trim();
  }
  function isActive(ci) {
    return ci && (ci.status === 'done' || ci.status === 'light');
  }

  // ---------- MÉTRICAS & CONQUISTAS ----------
  function computeMetrics() {
    ensureRewardsState();
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-`;

    let totalWorkouts = 0, monthWorkouts = 0, lightDays = 0;
    Object.entries(state.checkins || {}).forEach(([k, ci]) => {
      if (!isActive(ci)) return;
      totalWorkouts++;
      if (k.startsWith(prefix)) monthWorkouts++;
      if (ci.status === 'light') lightDays++;
    });

    const streak = window.TREINO_EXTRAS && window.TREINO_EXTRAS.computeStreak
      ? window.TREINO_EXTRAS.computeStreak()
      : 0;

    let prCount = 0;
    EXERCISES.forEach((ex) => {
      const hist = getHistory(ex.id);
      if (hist.length < 2) return;
      let runMax = hist[0].weight;
      for (let i = 1; i < hist.length; i++) {
        if (hist[i].weight > runMax) { runMax = hist[i].weight; prCount++; }
      }
    });

    const extraItems = Array.isArray(state.dailyExtraItems) ? state.dailyExtraItems : [];
    const fullExtraDay = extraItems.length > 0 && Object.values(state.dailyExtras || {}).some((map) =>
      map && extraItems.every((it) => Boolean(map[it.id]))
    );

    return {
      total_workouts: totalWorkouts,
      month_workouts: monthWorkouts,
      streak,
      prs: prCount,
      minion: state.rewards.minionFound ? 1 : 0,
      lightDays,
      fullExtraDay
    };
  }

  function buildBadges(mt) {
    return [
      { id: 'b_first', icon: '🌱', title: 'Primeiro passo', desc: 'Primeiro check-in de treino.', unlocked: mt.total_workouts >= 1 },
      { id: 'b_str3', icon: '🔥', title: '3 no foco', desc: 'Sequência de 3 treinos.', unlocked: mt.streak >= 3 },
      { id: 'b_str5', icon: '💪', title: '5 seguidos', desc: 'Sequência de 5 treinos.', unlocked: mt.streak >= 5 },
      { id: 'b_str10', icon: '⚡', title: 'Imparável', desc: 'Sequência de 10 treinos.', unlocked: mt.streak >= 10 },
      { id: 'b_pr1', icon: '🏆', title: 'Primeiro PR', desc: 'Bateu seu 1º recorde.', unlocked: mt.prs >= 1 },
      { id: 'b_pr5', icon: '👑', title: 'Colecionadora', desc: 'Bateu 5 recordes.', unlocked: mt.prs >= 5 },
      { id: 'b_m8', icon: '📅', title: '8 no mês', desc: '8 dias ativos neste mês.', unlocked: mt.month_workouts >= 8 },
      { id: 'b_m12', icon: '✨', title: 'Mês brilhante', desc: '12 dias ativos neste mês.', unlocked: mt.month_workouts >= 12 },
      { id: 'b_t20', icon: '🚀', title: '20 treinos', desc: '20 treinos no total.', unlocked: mt.total_workouts >= 20 },
      { id: 'b_light', icon: '🌿', title: 'Sem culpa', desc: 'Usou o modo Dia leve.', unlocked: mt.lightDays >= 1 },
      { id: 'b_extra', icon: '💧', title: 'Completona', desc: 'Fez todos os extras do dia.', unlocked: mt.fullExtraDay },
      { id: 'b_minion', icon: '💛', title: 'Segredo fofo', desc: 'Achou o easter egg!', unlocked: mt.minion >= 1 }
    ];
  }

  function checkNewUnlocks() {
    ensureRewardsState();
    const badges = buildBadges(computeMetrics());
    const newly = badges.filter((b) => b.unlocked && !state.rewards.unlockedIds.includes(b.id));
    if (newly.length) {
      newly.forEach((b) => state.rewards.unlockedIds.push(b.id));
      persist();
      const first = newly[0];
      setTimeout(() => showToast(`${first.icon} Conquista: ${first.title}! Veja em Evolução.`), 420);
    }
    if (activeTab === 'progress') renderAchievementsSection();
  }

  const eeModal = document.getElementById('eeModalBackdrop');
  if (eeModal) {
    const eeObs = new MutationObserver(() => {
      if (eeModal.classList.contains('open')) {
        ensureRewardsState();
        if (!state.rewards.minionFound) {
          state.rewards.minionFound = true;
          persist();
          checkNewUnlocks();
        }
      }
    });
    eeObs.observe(eeModal, { attributes: true, attributeFilter: ['class'] });
  }

  // ---------- ESTADO DA UI ----------
  let lastBuildSubTab = 'workouts';
  let deferredInstall = null;
  let valeModalId = null;
  let tourStep = 0;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstall = e;
    if (activeTab === 'settings') renderSettingsPanel();
  });

  // ---------- ESTILOS (MOBILE-FIRST + FIXES DE LAYOUT) ----------
  const style = document.createElement('style');
  style.textContent = `
    html, body {
      overflow-x: hidden;
      max-width: 100%;
      -webkit-text-size-adjust: 100%;
    }
    button, a, select, input, label {
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
    }

    .header .tabs { display: none !important; }

    .ca-nav {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: var(--tabs-bg, var(--surface-subtle));
      padding: 4px;
      border-radius: 13px;
    }
    .ca-nav-btn {
      border: none;
      background: transparent;
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 0.82rem;
      font-weight: 600;
      padding: 7px 14px;
      border-radius: 9px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: all 0.14s;
    }
    .ca-nav-btn:hover { color: var(--text); }
    .ca-nav-btn.active {
      background: var(--surface);
      color: var(--accent);
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    }

    /* Sub-barra limpa em Montar: apenas Treinos e Semana */
    .ca-subnav {
      display: none;
      align-items: center;
      gap: 6px;
      margin-bottom: 14px;
      padding: 5px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      box-shadow: var(--shadow-sm);
    }
    .ca-subnav.show { display: grid; grid-template-columns: 1fr 1fr; }
    .ca-sub-btn {
      border: 1px solid transparent;
      background: transparent;
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 0.84rem;
      font-weight: 700;
      min-height: 40px;
      padding: 8px 12px;
      border-radius: 10px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      white-space: nowrap;
    }
    .ca-sub-btn.active {
      background: var(--accent-soft);
      border-color: var(--accent-border, var(--accent));
      color: var(--accent);
    }

    .ca-back-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }
    .ca-back-hint {
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    /* Aviso de backup */
    .te-backup-banner {
      margin-bottom: 12px;
      padding: 11px 14px;
      border-radius: 14px;
      background: var(--warn-soft);
      border: 1px solid var(--warn-border);
      color: var(--warn);
      font-size: 0.81rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }

    /* Conquistas & Vales */
    .ca-section { margin-top: 18px; display: flex; flex-direction: column; gap: 14px; }
    .ca-photo-banner {
      padding: 12px 14px;
      border-radius: 14px;
      background: var(--accent-soft);
      border: 1.5px solid var(--accent-border, var(--accent));
      color: var(--accent);
      font-family: var(--font-display, inherit);
      font-size: 0.9rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 9px;
    }
    .ca-vales-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(235px, 1fr));
      gap: 10px;
      margin-top: 12px;
    }
    .ca-vale-card {
      background: var(--bg);
      border: 1.5px solid var(--border);
      border-radius: 14px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .ca-vale-card.ready { border-color: var(--accent); background: var(--accent-soft); }
    .ca-vale-card.redeemed { border-color: var(--success-border); background: var(--success-soft); }
    .ca-vale-title { font-family: var(--font-display, inherit); font-size: 0.95rem; font-weight: 700; color: var(--text); }
    .ca-vale-reward { font-size: 0.84rem; color: var(--text-secondary); line-height: 1.4; }
    .ca-vale-rule { font-size: 0.72rem; font-weight: 700; color: var(--accent); display: inline-flex; align-items: center; gap: 4px; }
    .ca-vale-bar { height: 6px; border-radius: 999px; background: var(--surface-subtle); overflow: hidden; }
    .ca-vale-fill { height: 100%; background: var(--btn-grad, var(--accent)); border-radius: 999px; }

    .ca-badges-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
      gap: 9px;
      margin-top: 12px;
    }
    .ca-badge {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 13px;
      padding: 11px 8px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      opacity: 0.56;
      filter: grayscale(0.65);
    }
    .ca-badge.unlocked {
      opacity: 1;
      filter: none;
      background: var(--surface);
      border-color: var(--accent-border, var(--accent));
      box-shadow: var(--shadow-sm);
    }
    .ca-badge-icon { font-size: 1.55rem; line-height: 1.1; }
    .ca-badge-title { font-size: 0.8rem; font-weight: 700; color: var(--text); }
    .ca-badge-desc { font-size: 0.7rem; color: var(--text-muted); line-height: 1.3; }

    /* Ajustes */
    .ca-settings-stack { display: flex; flex-direction: column; gap: 13px; }
    .ca-set-card { padding: 16px 18px; display: flex; flex-direction: column; gap: 11px; }
    .ca-set-card h3 { font-size: 0.96rem; font-weight: 700; }
    .ca-set-desc { font-size: 0.82rem; color: var(--text-muted); }
    .ca-guide-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
    .ca-guide-step {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 11px;
      font-size: 0.78rem;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .ca-guide-step strong { color: var(--accent); }
    .ca-item-list { display: flex; flex-direction: column; gap: 7px; }
    .ca-item-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 11px;
      padding: 9px 12px;
      font-size: 0.83rem;
      flex-wrap: wrap;
    }
    .ca-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }

    /* Modais: Vale & Tour */
    .ca-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(24, 16, 26, 0.56);
      backdrop-filter: blur(5px);
      -webkit-backdrop-filter: blur(5px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 90;
    }
    .ca-backdrop.open { display: flex; }
    .ca-modal {
      width: 100%;
      max-width: 420px;
      background: var(--surface);
      border: 1.5px solid var(--accent-border, var(--border));
      border-radius: 22px;
      padding: 24px 20px;
      text-align: center;
      box-shadow: var(--shadow-lg, 0 24px 60px rgba(0,0,0,0.32));
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .ca-tour-dots { display: flex; justify-content: center; gap: 6px; }
    .ca-tour-dot { width: 8px; height: 8px; border-radius: 999px; background: var(--surface-subtle); }
    .ca-tour-dot.active { width: 22px; background: var(--accent); }

    @media (max-width: 820px) {
      .ca-guide-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }

    /* ============ POLIMENTO MOBILE REAL (<= 680px) ============ */
    @media (max-width: 680px) {
      /* Cabeçalho compacto sem quebrar */
      .header {
        padding: 10px 14px !important;
        gap: 8px !important;
        flex-wrap: nowrap !important;
      }
      .header-right {
        gap: 6px !important;
        flex-shrink: 0;
      }
      .header-right > button:not(#caTourBtn):not(#temaNavBtn) { display: none !important; }
      #caTourBtn, #temaNavBtn {
        min-height: 36px;
        padding: 0 10px;
        font-size: 0.78rem;
      }

      /* Impede auto-zoom no iPhone Safari */
      input, select, textarea, .input, .select {
        font-size: 16px !important;
      }
      .btn { min-height: 40px; }

      /* Espaço lateral máximo e respiro pra barra inferior + iOS home bar */
      .main {
        padding: 12px 12px calc(114px + env(safe-area-inset-bottom)) !important;
      }
      .card {
        padding: 14px !important;
        border-radius: 16px !important;
      }
      .section-head {
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 8px !important;
      }
      .section-head h2 { font-size: 1.25rem !important; }

      /* Hero da aba Treinar empilhado com alvos grandes */
      .hoje-hero-head {
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 12px !important;
      }
      .hoje-checkin-group {
        display: flex !important;
        flex-wrap: wrap !important;
        gap: 6px !important;
        width: 100% !important;
      }
      .hoje-checkin-group .btn {
        flex: 1 1 30% !important;
        min-width: 0 !important;
        min-height: 44px !important;
        padding: 8px 6px !important;
        font-size: 0.8rem !important;
        justify-content: center !important;
        text-align: center !important;
      }
      .hoje-stats, .hoje-stat-row {
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
        gap: 8px !important;
        width: 100% !important;
      }
      .hoje-stat-pill {
        width: 100% !important;
        justify-content: space-between !important;
        padding: 8px 10px !important;
        font-size: 0.78rem !important;
      }

      /* Lista de exercícios em cartões verticais fáceis de tocar */
      .hoje-ex-row {
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 10px !important;
        padding: 13px !important;
        border-radius: 14px !important;
      }
      .hoje-ex-info { width: 100% !important; min-width: 0 !important; }
      .hoje-ex-name {
        flex-wrap: wrap !important;
        gap: 6px !important;
        font-size: 0.96rem !important;
      }
      .help-btn {
        min-width: 30px !important;
        min-height: 30px !important;
      }
      .ex-controls {
        width: 100% !important;
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 6px !important;
      }
      .ex-controls .te-qty-wrap {
        flex: 1 1 auto;
        min-width: 140px;
      }
      .ex-controls .te-qty-wrap input {
        width: 68px !important;
        min-height: 38px !important;
        text-align: center !important;
      }
      .ex-controls .save-load-btn {
        min-height: 38px !important;
        padding: 0 12px !important;
      }

      /* Calendário 2 semanas compacto (zero overflow em 360px) */
      .hoje-cal-grid { gap: 3px !important; }
      .hoje-cal-grid .hoje-cell {
        padding: 5px 2px !important;
        min-height: 50px !important;
        border-radius: 9px !important;
        overflow: hidden !important;
        min-width: 0 !important;
      }
      .hoje-cal-grid .hoje-cell-top {
        font-size: 0.72rem !important;
        gap: 2px !important;
      }
      .hoje-cal-grid .hoje-cell .tag,
      .hoje-cal-grid .hoje-cell-pill,
      .hoje-cal-grid .hoje-pill {
        max-width: 100% !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
        font-size: 0.56rem !important;
        padding: 1px 3px !important;
      }
      .hoje-cal-head, .hoje-weekdays {
        font-size: 0.6rem !important;
      }

      /* Calendário mensal da aba Evolução */
      .tp-month-card .tp-mgrid { gap: 3px !important; }
      .tp-month-card .tp-mcell {
        padding: 4px 2px !important;
        min-height: 44px !important;
        min-width: 0 !important;
        font-size: 0.72rem !important;
        border-radius: 8px !important;
      }

      /* Cards de Vales e Conquistas */
      .ca-vales-grid { grid-template-columns: 1fr !important; }
      .ca-badges-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
      .ca-form-grid { grid-template-columns: 1fr !important; }

      /* Bottom Navigation Bar estilo app nativo */
      .ca-nav {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 50;
        border-radius: 20px 20px 0 0;
        padding: 6px 8px calc(8px + env(safe-area-inset-bottom));
        background: var(--header-bg, var(--surface));
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border-top: 1px solid var(--border);
        box-shadow: 0 -8px 26px rgba(0,0,0,0.09);
        justify-content: space-around;
        gap: 2px;
      }
      .ca-nav-btn {
        flex: 1;
        flex-direction: column;
        justify-content: center;
        gap: 2px;
        padding: 6px 4px;
        min-height: 52px;
        font-size: 0.69rem;
        border-radius: 13px;
        box-shadow: none !important;
        background: transparent !important;
      }
      .ca-nav-btn span.ic {
        font-size: 1.2rem;
        line-height: 1;
        padding: 3px 12px;
        border-radius: 999px;
        transition: background 0.15s;
      }
      .ca-nav-btn.active span.ic {
        background: var(--accent-soft);
      }

      /* Timer, Minion e Toast posicionados com safe-area real */
      #tpTimerWrap {
        bottom: calc(76px + env(safe-area-inset-bottom)) !important;
        left: 10px !important;
        right: auto !important;
        max-width: calc(100vw - 20px) !important;
        z-index: 56 !important;
      }
      .ee-wrap {
        bottom: calc(74px + env(safe-area-inset-bottom)) !important;
        right: 6px !important;
        transform: scale(0.78);
        transform-origin: bottom right;
        z-index: 44 !important;
      }
      .toast {
        top: calc(64px + env(safe-area-inset-top)) !important;
        bottom: auto !important;
        left: 12px !important;
        right: 12px !important;
        transform: none !important;
        width: auto !important;
        text-align: center !important;
        z-index: 100 !important;
      }

      /* Modais de Vale & Tour como bottom sheet */
      .ca-backdrop { padding: 0; align-items: flex-end; }
      .ca-modal {
        max-width: 100%;
        border-radius: 24px 24px 0 0;
        padding: 22px 18px calc(22px + env(safe-area-inset-bottom));
        border-bottom: none;
      }
    }
  `;
  document.head.appendChild(style);

  // ---------- INJETA NAVEGAÇÃO (4 MOMENTOS), SUB-BAR (2 OPÇÕES), VOLTAR & MODAIS ----------
  const headerEl = document.querySelector('.header');
  const headerRight = document.querySelector('.header-right');

  const navBar = document.createElement('nav');
  navBar.id = 'appNavBar';
  navBar.className = 'ca-nav';
  navBar.setAttribute('aria-label', 'Navegação principal');
  navBar.innerHTML = `
    <button type="button" class="ca-nav-btn" data-group="today" onclick="switchTab('today')"><span class="ic">🏋️</span><span>Treinar</span></button>
    <button type="button" class="ca-nav-btn" data-group="build" onclick="CONQUISTAS.openBuild()"><span class="ic">🗂️</span><span>Montar</span></button>
    <button type="button" class="ca-nav-btn" data-group="progress" onclick="switchTab('progress')"><span class="ic">📈</span><span>Evolução</span></button>
    <button type="button" class="ca-nav-btn" data-group="settings" onclick="switchTab('settings')"><span class="ic">⚙️</span><span>Ajustes</span></button>
  `;

  // Inserção segura (evita NotFoundError quando .header-right está dentro de wrapper)
  const tabsEl = document.querySelector('.header .tabs');
  if (tabsEl && tabsEl.parentNode) {
    tabsEl.parentNode.insertBefore(navBar, tabsEl);
  } else if (headerRight && headerRight.parentNode) {
    headerRight.parentNode.insertBefore(navBar, headerRight);
  } else if (headerEl) {
    headerEl.appendChild(navBar);
  }

  if (headerRight && !document.getElementById('caTourBtn')) {
    const tBtn = document.createElement('button');
    tBtn.type = 'button';
    tBtn.id = 'caTourBtn';
    tBtn.className = 'btn btn-sm';
    tBtn.title = 'Como usar';
    tBtn.textContent = '?';
    tBtn.style.fontWeight = '700';
    tBtn.onclick = () => window.CONQUISTAS.openTour(0);
    headerRight.insertBefore(tBtn, headerRight.firstChild);
  }

  // Sub-barra simplificada em Montar: apenas "Treinos" e "Semana"
  const mainRoot = document.getElementById('mainRoot');
  const subNav = document.createElement('div');
  subNav.id = 'buildSubNav';
  subNav.className = 'ca-subnav';
  subNav.innerHTML = `
    <button type="button" class="ca-sub-btn" data-sub="workouts" onclick="switchTab('workouts')">📋 Treinos</button>
    <button type="button" class="ca-sub-btn" data-sub="calendar" onclick="switchTab('calendar')">📅 Semana</button>
  `;
  if (mainRoot) mainRoot.insertBefore(subNav, mainRoot.firstChild);

  // Botão Voltar dentro do editor (#panel-builder) para não ficar perdida
  const builderPanel = document.getElementById('panel-builder');
  if (builderPanel && !document.getElementById('caBuilderBack')) {
    const bBack = document.createElement('div');
    bBack.id = 'caBuilderBack';
    bBack.className = 'ca-back-bar';
    bBack.innerHTML = `
      <button type="button" class="btn btn-sm" onclick="switchTab('workouts')">‹ Voltar para Treinos</button>
      <span class="ca-back-hint">Monte ou edite e toque em Salvar</span>
    `;
    builderPanel.insertBefore(bBack, builderPanel.firstChild);
  }

  // Painel Ajustes
  let settingsPanel = document.getElementById('panel-settings');
  if (!settingsPanel && mainRoot) {
    settingsPanel = document.createElement('section');
    settingsPanel.id = 'panel-settings';
    settingsPanel.className = 'panel';
    mainRoot.appendChild(settingsPanel);
  }

  // Botão Voltar dentro de Tema
  const themePanel = document.getElementById('panel-theme');
  if (themePanel && !document.getElementById('caThemeBack')) {
    const back = document.createElement('div');
    back.id = 'caThemeBack';
    back.className = 'ca-back-bar';
    back.innerHTML = `<button type="button" class="btn btn-sm" onclick="switchTab('settings')">‹ Voltar para Ajustes</button>`;
    themePanel.insertBefore(back, themePanel.firstChild);
  }

  const valeBackdrop = document.createElement('div');
  valeBackdrop.id = 'caValeBackdrop';
  valeBackdrop.className = 'ca-backdrop';
  document.body.appendChild(valeBackdrop);

  const tourBackdrop = document.createElement('div');
  tourBackdrop.id = 'caTourBackdrop';
  tourBackdrop.className = 'ca-backdrop';
  document.body.appendChild(tourBackdrop);

  function updateNavUI(tab) {
    const group =
      tab === 'today' ? 'today' :
      (tab === 'workouts' || tab === 'builder' || tab === 'calendar') ? 'build' :
      tab === 'progress' ? 'progress' : 'settings';

    navBar.querySelectorAll('.ca-nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.group === group);
    });
    // Mostra a sub-barra apenas em Treinos e Semana (esconde dentro do editor)
    const showSub = tab === 'workouts' || tab === 'calendar';
    subNav.classList.toggle('show', showSub);
    if (showSub) {
      subNav.querySelectorAll('.ca-sub-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.sub === tab);
      });
    }
  }

  // ---------- CONQUISTAS & VALES ----------
  function renderAchievementsSection() {
    const panel = document.getElementById('panel-progress');
    if (!panel) return;
    ensureRewardsState();
    let mount = document.getElementById('caAchievementsMount');
    if (!mount) {
      mount = document.createElement('div');
      mount.id = 'caAchievementsMount';
      mount.className = 'ca-section';
      panel.appendChild(mount);
    }

    const mt = computeMetrics();
    const badges = buildBadges(mt);
    const unlockedCount = badges.filter((b) => b.unlocked).length;

    const valesHtml = state.rewards.vales.length
      ? `<div class="ca-vales-grid">${state.rewards.vales.map((v) => {
          const cur = mt[v.metric] || 0;
          const pct = Math.min(100, Math.round((cur / Math.max(1, v.target)) * 100));
          const isReady = cur >= v.target && !v.redeemedAt;
          const isRed = Boolean(v.redeemedAt);
          return `
            <div class="ca-vale-card ${isRed ? 'redeemed' : isReady ? 'ready' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">
                <div class="ca-vale-title">🎁 ${escapeHtml(v.title)}</div>
                <span class="tag">${v.metric === 'minion' ? (cur >= 1 ? 'Achou!' : 'Segredo') : `${Math.min(cur, v.target)}/${v.target}`}</span>
              </div>
              <div class="ca-vale-reward">${escapeHtml(v.reward)}</div>
              <div class="ca-vale-rule">📸 ${PHOTO_RULE}</div>
              <div class="ca-vale-bar"><div class="ca-vale-fill" style="width:${pct}%;"></div></div>
              ${isRed
                ? `<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.76rem;color:var(--success);font-weight:700;">
                     <span>✓ Resgatado em ${new Date(v.redeemedAt).toLocaleDateString('pt-BR')}</span>
                     <button type="button" style="border:none;background:transparent;font-size:0.72rem;color:var(--text-muted);cursor:pointer;text-decoration:underline;" onclick="CONQUISTAS.unredeemVale('${v.id}')">desfazer</button>
                   </div>`
                : isReady
                  ? `<button type="button" class="btn btn-sm btn-primary" onclick="CONQUISTAS.openRedeemModal('${v.id}')">Resgatar vale 📸</button>`
                  : `<span style="font-size:0.73rem;color:var(--text-muted);">${METRIC_LABELS[v.metric] || 'Meta'}: ${cur}/${v.target}</span>`
              }
            </div>
          `;
        }).join('')}</div>`
      : `<p class="ca-set-desc" style="margin-top:8px;">Nenhum vale cadastrado ainda. Crie em <strong>Ajustes</strong>.</p>`;

    mount.innerHTML = `
      <div class="ca-photo-banner">
        <span>📸</span>
        <span>Regra oficial das conquistas e vales: ${PHOTO_RULE}</span>
      </div>

      <div class="card">
        <div class="cal-subhead" style="margin-bottom:0;">
          <h3>🎁 Vales-recompensa</h3>
          <button type="button" class="btn btn-sm" onclick="switchTab('settings')">Editar</button>
        </div>
        ${valesHtml}
      </div>

      <div class="card">
        <div class="cal-subhead" style="margin-bottom:0;">
          <h3>🏅 Conquistas</h3>
          <span>${unlockedCount}/${badges.length}</span>
        </div>
        <div class="ca-badges-grid">
          ${badges.map((b) => `
            <div class="ca-badge ${b.unlocked ? 'unlocked' : ''}">
              <div class="ca-badge-icon">${b.icon}</div>
              <div class="ca-badge-title">${escapeHtml(b.title)}</div>
              <div class="ca-badge-desc">${escapeHtml(b.desc)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderValeModal() {
    if (!valeModalId) { valeBackdrop.classList.remove('open'); return; }
    const v = state.rewards.vales.find((x) => x.id === valeModalId);
    if (!v) { valeModalId = null; valeBackdrop.classList.remove('open'); return; }

    valeBackdrop.classList.add('open');
    valeBackdrop.innerHTML = `
      <div class="ca-modal" role="dialog" aria-modal="true">
        <div style="font-size:2.4rem;line-height:1;">🎁📸</div>
        <h3 style="font-family:var(--font-display);font-size:1.22rem;font-weight:700;color:var(--accent);">Vale liberado!</h3>
        <div style="font-size:1rem;font-weight:700;color:var(--text);">${escapeHtml(v.reward)}</div>
        <div class="ca-photo-banner" style="justify-content:center;">
          <span>📸 ${PHOTO_RULE}</span>
        </div>
        <p style="font-size:0.82rem;color:var(--text-muted);">Mande a foto no WhatsApp para garantir o seu prêmio!</p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button type="button" class="btn btn-primary" onclick="CONQUISTAS.shareValeProof('${v.id}')">Enviar aviso no WhatsApp</button>
          <button type="button" class="btn" onclick="CONQUISTAS.confirmRedeem('${v.id}')">Confirmar resgate ✓</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="CONQUISTAS.closeRedeemModal()">Fechar</button>
        </div>
      </div>
    `;
  }

  // ---------- BACKUP & WHATSAPP ----------
  function shouldShowBackupBanner() {
    ensureRewardsState();
    const now = Date.now();
    if (state.rewards.backupSnoozeUntil && now < state.rewards.backupSnoozeUntil) return false;
    const hasData = (state.workouts && state.workouts.length > 0) || Object.keys(state.checkins || {}).length >= 3;
    if (!hasData) return false;
    if (!state.rewards.lastBackupAt) return Object.keys(state.checkins || {}).length >= 3;
    return (now - state.rewards.lastBackupAt) / 86400000 >= 30;
  }

  function renderBackupBanner() {
    if (!shouldShowBackupBanner()) return null;
    const last = state.rewards.lastBackupAt;
    const msg = last
      ? `Faz ${Math.floor((Date.now() - last) / 86400000)} dias desde o último backup.`
      : 'Que tal fazer um backup rápido dos seus treinos?';
    const el = document.createElement('div');
    el.className = 'te-backup-banner';
    el.innerHTML = `
      <span>💾 ${msg}</span>
      <div class="btn-row" style="gap:6px;">
        <button type="button" class="btn btn-sm btn-primary" onclick="CONQUISTAS.shareBackup()">WhatsApp</button>
        <button type="button" class="btn btn-sm" onclick="CONQUISTAS.snoozeBackup()">Depois</button>
      </div>
    `;
    return el;
  }

  function markBackupDone() {
    ensureRewardsState();
    state.rewards.lastBackupAt = Date.now();
    state.rewards.backupSnoozeUntil = null;
    persist();
    if (activeTab === 'settings') renderSettingsPanel();
    if (window.TREINO_EXTRAS) window.TREINO_EXTRAS.decorateTodayExtras();
  }

  function downloadBackup() {
    const text = buildExportText(true);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const d = new Date();
    a.download = `backup-treinos-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.txt`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 200);
    markBackupDone();
    showToast('Backup baixado!');
  }

  async function copyBackup() {
    const text = buildExportText(true);
    try {
      await navigator.clipboard.writeText(text);
      markBackupDone();
      showToast('Backup copiado!');
    } catch {
      openIOModal('export');
    }
  }

  async function shareBackup() {
    const text = buildExportText(true);
    markBackupDone();
    if (navigator.share) {
      try {
        const file = new File([text], 'backup-treinos.txt', { type: 'text/plain' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: 'Backup - Planejamento de Academia', text: 'Meu backup de treinos', files: [file] });
          return;
        }
        await navigator.share({ title: 'Backup - Planejamento de Academia', text });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    const encoded = encodeURIComponent(text);
    if (encoded.length <= 2800) {
      window.open(`https://wa.me/?text=${encoded}`, '_blank', 'noopener,noreferrer');
      showToast('Abrindo WhatsApp...');
    } else {
      try { await navigator.clipboard.writeText(text); } catch { /* ignore */ }
      downloadBackup();
      showToast('Backup grande baixado (.txt) — envie no WhatsApp.');
    }
  }

  // ---------- AJUSTES ----------
  function renderSettingsPanel() {
    if (!settingsPanel) return;
    ensureRewardsState();
    if (window.TREINO_EXTRAS) window.TREINO_EXTRAS.ensureExtrasState();

    const cfg = state.extrasConfig || { showDailyExtras: true, playlistUrl: '', playlistLabel: 'Minha playlist' };
    const extraItems = Array.isArray(state.dailyExtraItems) ? state.dailyExtraItems : [];
    const lastBk = state.rewards.lastBackupAt
      ? `Último backup: ${new Date(state.rewards.lastBackupAt).toLocaleDateString('pt-BR')}`
      : 'Nenhum backup ainda';
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

    settingsPanel.innerHTML = `
      <div class="section-head">
        <div>
          <h2>Ajustes & Guia</h2>
          <p>Temas, playlist, extras diários, vales e backup em um lugar só.</p>
        </div>
      </div>

      <div class="ca-settings-stack">
        <div class="card ca-set-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <h3>Como usar</h3>
            <button type="button" class="btn btn-sm btn-primary" onclick="CONQUISTAS.openTour(0)">Rever tour</button>
          </div>
          <div class="ca-guide-grid">
            <div class="ca-guide-step"><strong>1. Treinos</strong><span>Em <em>Montar → Treinos</em>, crie ou edite suas fichas.</span></div>
            <div class="ca-guide-step"><strong>2. Semana</strong><span>Em <em>Montar → Semana</em>, escolha qual treino vai em cada dia.</span></div>
            <div class="ca-guide-step"><strong>3. Treinar</strong><span>Na academia, toque em <em>Começar treino</em> pra fazer 1 por vez.</span></div>
            <div class="ca-guide-step"><strong>4. Evolução</strong><span>Confira gráficos, recordes e vales (com foto!).</span></div>
          </div>
        </div>

        <div class="card ca-set-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <h3>🎨 Aparência & Temas</h3>
              <p class="ca-set-desc">Troque cores, fonte e fundo do app.</p>
            </div>
            <button type="button" class="btn btn-primary" onclick="switchTab('theme')">Abrir temas</button>
          </div>
        </div>

        <div class="card ca-set-card">
          <h3>🎵 Atalho da playlist</h3>
          <p class="ca-set-desc">Cole o link do Spotify ou YouTube Music para abrir direto do treino.</p>
          <div class="ca-form-grid">
            <input type="text" id="caPlLabel" class="input" value="${escapeHtml(cfg.playlistLabel || '')}" placeholder="Nome (ex.: Treino)" maxlength="32">
            <input type="url" id="caPlUrl" class="input" value="${escapeHtml(cfg.playlistUrl || '')}" placeholder="https://open.spotify.com/...">
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-sm btn-primary" onclick="CONQUISTAS.savePlaylist()">Salvar</button>
            ${cfg.playlistUrl ? `<a class="btn btn-sm" href="${escapeHtml(cfg.playlistUrl)}" target="_blank" rel="noopener noreferrer">Testar</a>` : ''}
            ${cfg.playlistUrl ? `<button type="button" class="btn btn-sm btn-ghost" onclick="CONQUISTAS.clearPlaylist()">Remover</button>` : ''}
          </div>
        </div>

        <div class="card ca-set-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <h3>💧 Extras do dia</h3>
              <p class="ca-set-desc">Checklist rápido na aba Treinar (água, cardio...).</p>
            </div>
            <label style="display:inline-flex;align-items:center;gap:7px;font-size:0.84rem;font-weight:600;cursor:pointer;">
              <input type="checkbox" ${cfg.showDailyExtras ? 'checked' : ''} onchange="CONQUISTAS.toggleShowDailyExtras(this.checked)">
              <span>Mostrar</span>
            </label>
          </div>
          <div class="ca-item-list">
            ${extraItems.map((it) => `
              <div class="ca-item-row">
                <span>${escapeHtml(it.label)}</span>
                <button type="button" class="btn btn-sm btn-ghost" style="color:var(--danger);" onclick="CONQUISTAS.removeDailyItem('${it.id}')">Remover</button>
              </div>
            `).join('')}
          </div>
          <div style="display:flex;gap:8px;">
            <input type="text" id="caNewDailyItem" class="input" style="flex:1;min-width:0;" placeholder="Ex.: Tomar creatina" maxlength="48" onkeydown="if(event.key==='Enter') CONQUISTAS.addDailyItem()">
            <button type="button" class="btn btn-sm btn-primary" onclick="CONQUISTAS.addDailyItem()">+ Add</button>
          </div>
        </div>

        <div class="card ca-set-card">
          <h3>🎁 Vales-recompensa</h3>
          <div class="ca-photo-banner" style="font-size:0.82rem;padding:9px 12px;">
            <span>📸</span><span>${PHOTO_RULE}</span>
          </div>
          <div class="ca-item-list">
            ${state.rewards.vales.map((v) => `
              <div class="ca-item-row">
                <div style="flex:1;min-width:150px;">
                  <strong>${escapeHtml(v.title)}</strong> — ${escapeHtml(v.reward)}
                  <div style="font-size:0.73rem;color:var(--text-muted);">${METRIC_LABELS[v.metric] || v.metric}: meta ${v.target}${v.redeemedAt ? ' · Resgatado' : ''}</div>
                </div>
                <button type="button" class="btn btn-sm btn-ghost" style="color:var(--danger);" onclick="CONQUISTAS.deleteVale('${v.id}')">Excluir</button>
              </div>
            `).join('')}
          </div>
          <div class="ca-form-grid">
            <input type="text" id="caValeTitle" class="input" placeholder="Título (ex.: 10 treinos)" maxlength="38">
            <input type="text" id="caValeReward" class="input" placeholder="Prêmio (ex.: Vale sorvete)" maxlength="90">
            <select id="caValeMetric" class="select">
              ${Object.entries(METRIC_LABELS).map(([k, lbl]) => `<option value="${k}">${lbl}</option>`).join('')}
            </select>
            <input type="number" id="caValeTarget" class="input" min="1" max="365" value="10" placeholder="Meta">
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-sm btn-primary" onclick="CONQUISTAS.addVale()">+ Criar vale</button>
            <button type="button" class="btn btn-sm" onclick="switchTab('progress')">Ver conquistas</button>
          </div>
        </div>

        <div class="card ca-set-card">
          <h3>💾 Backup & Segurança</h3>
          <p class="ca-set-desc">${lastBk}. Faça pelo menos 1× por mês.</p>
          <div class="btn-row" style="flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-primary" onclick="CONQUISTAS.shareBackup()">WhatsApp / Compartilhar</button>
            <button type="button" class="btn btn-sm" onclick="CONQUISTAS.downloadBackup()">Baixar .txt</button>
            <button type="button" class="btn btn-sm" onclick="CONQUISTAS.copyBackup()">Copiar</button>
            <button type="button" class="btn btn-sm" onclick="openIOModal('import')">Importar .txt</button>
          </div>
        </div>

        <div class="card ca-set-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <h3>📲 Usar como app</h3>
              <p class="ca-set-desc">${isStandalone
                ? '✓ Já está instalado!'
                : isIOS
                  ? 'Safari: Compartilhar → Adicionar à Tela de Início.'
                  : 'Instale na tela inicial para abrir em tela cheia.'
              }</p>
            </div>
            ${!isStandalone && deferredInstall
              ? `<button type="button" class="btn btn-primary" onclick="CONQUISTAS.installApp()">Instalar</button>`
              : !isStandalone
                ? `<span class="tag">${isIOS ? 'iPhone' : 'Menu ⋮'}</span>`
                : ''
            }
          </div>
        </div>
      </div>
    `;
  }

  // ---------- TOUR INICIAL (4 PASSOS) ----------
  const TOUR_STEPS = [
    {
      icon: '🗂️',
      title: '1. Monte sua rotina',
      text: 'Na aba Montar, crie ou edite seus treinos em Treinos e depois coloque cada treino no seu dia em Semana.'
    },
    {
      icon: '🏋️',
      title: '2. Na academia, use Treinar',
      text: 'Use a faixa de dias no topo, toque em Começar treino (1 exercício em tela cheia), ajuste a carga nos botões − / + e troque se o aparelho estiver ocupado.'
    },
    {
      icon: '🌿',
      title: '3. Check-in sem culpa',
      text: 'Marque Fui ou Mais leve (em dias tranquilos, sem perder a sequência) e registre seu humor com 1 emoji.'
    },
    {
      icon: '🎁',
      title: '4. Evolução & Vales',
      text: `Acompanhe gráficos, recordes e vales em Evolução (regra oficial: ${PHOTO_RULE}). Em Ajustes ficam temas, playlist e backup.`
    }
  ];

  function renderTour() {
    const st = TOUR_STEPS[tourStep];
    const isLast = tourStep === TOUR_STEPS.length - 1;
    tourBackdrop.classList.add('open');
    tourBackdrop.innerHTML = `
      <div class="ca-modal" role="dialog" aria-modal="true">
        <div style="font-size:2.5rem;line-height:1;">${st.icon}</div>
        <h3 style="font-family:var(--font-display);font-size:1.2rem;font-weight:700;color:var(--text);">${escapeHtml(st.title)}</h3>
        <p style="font-size:0.88rem;color:var(--text-secondary);line-height:1.5;">${escapeHtml(st.text)}</p>
        <div class="ca-tour-dots">
          ${TOUR_STEPS.map((_, i) => `<span class="ca-tour-dot ${i === tourStep ? 'active' : ''}"></span>`).join('')}
        </div>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:4px;">
          <button type="button" class="btn btn-sm" onclick="CONQUISTAS.closeTour()">${isLast ? 'Fechar' : 'Pular'}</button>
          ${tourStep > 0 ? `<button type="button" class="btn btn-sm" onclick="CONQUISTAS.stepTour(-1)">Anterior</button>` : ''}
          <button type="button" class="btn btn-sm btn-primary" onclick="${isLast ? 'CONQUISTAS.closeTour()' : 'CONQUISTAS.stepTour(1)'}">${isLast ? 'Bora!' : 'Próximo'}</button>
        </div>
      </div>
    `;
  }

  // ---------- WRAPPERS ----------
  const prevSwitchTab = window.switchTab;
  window.switchTab = function (tab) {
    if (tab === 'settings') {
      document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      const p = document.getElementById('panel-settings');
      if (p) p.classList.add('active');
      const tb = document.getElementById('temaNavBtn');
      if (tb) tb.classList.remove('active');
      try { activeTab = 'settings'; } catch { /* ignore */ }
      updateNavUI('settings');
      renderSettingsPanel();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (tab === 'workouts' || tab === 'calendar') lastBuildSubTab = tab;
    prevSwitchTab(tab);
    updateNavUI(tab);
    if (tab === 'progress') setTimeout(renderAchievementsSection, 0);
  };

  const prevRenderProgress = window.renderProgress;
  window.renderProgress = function () {
    prevRenderProgress();
    setTimeout(renderAchievementsSection, 0);
  };

  const prevBuildExport = window.buildExportText;
  window.buildExportText = function (includeHistory) {
    ensureRewardsState();
    let text = prevBuildExport(includeHistory).trim();
    const lines = [
      `minionFound: ${state.rewards.minionFound ? '1' : '0'}`,
      `lastBackupAt: ${state.rewards.lastBackupAt || ''}`
    ];
    state.rewards.vales.forEach((v) => {
      lines.push(`VALE | ${cleanPipe(v.id)} | ${cleanPipe(v.title)} | ${cleanPipe(v.reward)} | ${cleanPipe(v.metric)} | ${v.target} | ${v.redeemedAt || ''}`);
    });
    text += `\n\n[VALES]\n${lines.join('\n')}\n`;
    return text;
  };

  const prevRunImport = window.runImport;
  window.runImport = function () {
    const ta = document.getElementById('importTextarea');
    const raw = ta.value;
    const modeInput = document.querySelector('input[name="importMode"]:checked');
    const mode = modeInput ? modeInput.value : 'merge';

    const valeLines = [];
    const cleaned = [];
    let inVales = false;
    let hasOther = false;

    raw.split(/\r?\n/).forEach((rawLine) => {
      const line = rawLine.trim();
      if (/^\[VALES\]$/i.test(line)) { inVales = true; return; }
      if (/^\[(CALEND[AÁ]RIO|HIST[OÓ]RICO|CHECKINS|AJUSTES|SERIES|EXTRAS_CHECKINS|TROCAS|DIARIO|SESSOES_CARGA|CONFIG_EXTRA)\]$/i.test(line) || /^\[TREINO\]/i.test(line)) {
        inVales = false; hasOther = true; cleaned.push(rawLine); return;
      }
      if (inVales) {
        if (line && !line.startsWith('#')) valeLines.push(line);
        return;
      }
      if (line && !line.startsWith('#')) hasOther = true;
      cleaned.push(rawLine);
    });

    if (hasOther) {
      ta.value = cleaned.join('\n');
      try { prevRunImport(); } finally { ta.value = raw; }
    } else if (!valeLines.length) {
      prevRunImport();
      return;
    }

    ensureRewardsState();
    const importedVales = [];
    valeLines.forEach((line) => {
      if (/^minionFound:/i.test(line)) {
        state.rewards.minionFound = state.rewards.minionFound || line.split(':')[1].trim() === '1';
      } else if (/^lastBackupAt:/i.test(line)) {
        const ts = Number(line.split(':')[1].trim());
        if (Number.isFinite(ts) && ts > 0) state.rewards.lastBackupAt = ts;
      } else if (/^VALE\s*\|/i.test(line)) {
        const p = line.split('|').map((s) => s.trim());
        if (p.length >= 6) {
          importedVales.push({
            id: p[1], title: p[2], reward: p[3],
            metric: METRIC_LABELS[p[4]] ? p[4] : 'month_workouts',
            target: Math.max(1, parseInt(p[5], 10) || 1),
            redeemedAt: p[6] ? Number(p[6]) || null : null
          });
        }
      }
    });
    if (importedVales.length) {
      if (mode === 'replace') state.rewards.vales = importedVales;
      else {
        const have = new Set(state.rewards.vales.map((v) => v.id));
        importedVales.forEach((v) => { if (!have.has(v.id)) state.rewards.vales.push(v); });
      }
    }
    persist();
    if (!hasOther) {
      const fb = document.getElementById('importFeedback');
      if (fb) {
        fb.className = 'alert-box alert-success';
        fb.textContent = 'Conquistas e vales importados!';
        fb.style.display = 'block';
      }
    }
    if (activeTab === 'progress') renderAchievementsSection();
    if (activeTab === 'settings') renderSettingsPanel();
  };

  // ---------- API PÚBLICA ----------
  window.CONQUISTAS = {
    checkNewUnlocks,
    renderAchievementsSection,
    renderBackupBanner,
    downloadBackup,
    copyBackup,
    shareBackup,
    openBuild() { switchTab(lastBuildSubTab); },
    snoozeBackup() {
      ensureRewardsState();
      state.rewards.backupSnoozeUntil = Date.now() + 7 * 86400000;
      persist();
      if (window.TREINO_EXTRAS) window.TREINO_EXTRAS.decorateTodayExtras();
      showToast('Lembro de novo em 7 dias!');
    },
    savePlaylist() {
      const lbl = document.getElementById('caPlLabel')?.value.trim() || 'Minha playlist';
      const rawUrl = document.getElementById('caPlUrl')?.value.trim() || '';
      const clean = window.TREINO_EXTRAS ? window.TREINO_EXTRAS.sanitizeUrl(rawUrl) : rawUrl;
      if (rawUrl && !clean) { showToast('Cole um link válido (https://...).'); return; }
      state.extrasConfig.playlistLabel = lbl;
      state.extrasConfig.playlistUrl = clean;
      persist();
      renderSettingsPanel();
      if (window.TREINO_EXTRAS) window.TREINO_EXTRAS.decorateTodayExtras();
      showToast('Playlist salva!');
    },
    clearPlaylist() {
      state.extrasConfig.playlistUrl = '';
      persist();
      renderSettingsPanel();
      if (window.TREINO_EXTRAS) window.TREINO_EXTRAS.decorateTodayExtras();
      showToast('Atalho removido.');
    },
    toggleShowDailyExtras(val) {
      state.extrasConfig.showDailyExtras = Boolean(val);
      persist();
      if (window.TREINO_EXTRAS) window.TREINO_EXTRAS.decorateTodayExtras();
    },
    addDailyItem() {
      const inp = document.getElementById('caNewDailyItem');
      const label = inp ? inp.value.trim() : '';
      if (!label) return;
      state.dailyExtraItems.push({ id: `ex_${Date.now()}`, label });
      persist();
      renderSettingsPanel();
      if (window.TREINO_EXTRAS) window.TREINO_EXTRAS.decorateTodayExtras();
      showToast('Item adicionado!');
    },
    removeDailyItem(id) {
      state.dailyExtraItems = state.dailyExtraItems.filter((it) => it.id !== id);
      persist();
      renderSettingsPanel();
      if (window.TREINO_EXTRAS) window.TREINO_EXTRAS.decorateTodayExtras();
    },
    addVale() {
      const title = document.getElementById('caValeTitle')?.value.trim();
      const reward = document.getElementById('caValeReward')?.value.trim();
      const metric = document.getElementById('caValeMetric')?.value || 'month_workouts';
      const target = metric === 'minion' ? 1 : Math.max(1, parseInt(document.getElementById('caValeTarget')?.value, 10) || 1);
      if (!title || !reward) { showToast('Preencha o título e o prêmio.'); return; }
      state.rewards.vales.push({ id: `v_${Date.now()}`, title, reward, metric, target, redeemedAt: null });
      persist();
      renderSettingsPanel();
      showToast('Vale criado! Só vale se mandar foto pra comprovar 📸');
    },
    deleteVale(id) {
      state.rewards.vales = state.rewards.vales.filter((v) => v.id !== id);
      persist();
      renderSettingsPanel();
      showToast('Vale excluído.');
    },
    openRedeemModal(id) { valeModalId = id; renderValeModal(); },
    closeRedeemModal() { valeModalId = null; valeBackdrop.classList.remove('open'); },
    confirmRedeem(id) {
      const v = state.rewards.vales.find((x) => x.id === id);
      if (!v) return;
      v.redeemedAt = Date.now();
      persist();
      valeModalId = null;
      valeBackdrop.classList.remove('open');
      renderAchievementsSection();
      showToast(`Resgatado! ${PHOTO_RULE}`);
    },
    unredeemVale(id) {
      const v = state.rewards.vales.find((x) => x.id === id);
      if (!v) return;
      v.redeemedAt = null;
      persist();
      renderAchievementsSection();
    },
    shareValeProof(id) {
      const v = state.rewards.vales.find((x) => x.id === id);
      if (!v) return;
      const msg = `Resgatei meu vale no app: "${v.reward}" (${v.title})! 📸 ${PHOTO_RULE}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    },
    async installApp() {
      if (!deferredInstall) return;
      deferredInstall.prompt();
      await deferredInstall.userChoice;
      deferredInstall = null;
      renderSettingsPanel();
    },
    openTour(step = 0) { tourStep = step; renderTour(); },
    stepTour(delta) {
      tourStep = Math.max(0, Math.min(TOUR_STEPS.length - 1, tourStep + delta));
      renderTour();
    },
    closeTour() {
      tourBackdrop.classList.remove('open');
      try { localStorage.setItem(TOUR_KEY, '1'); } catch { /* ignore */ }
    }
  };

  valeBackdrop.addEventListener('click', (e) => { if (e.target === valeBackdrop) window.CONQUISTAS.closeRedeemModal(); });
  tourBackdrop.addEventListener('click', (e) => { if (e.target === tourBackdrop) window.CONQUISTAS.closeTour(); });

  // ---------- INICIALIZAÇÃO ----------
  ensureRewardsState();
  updateNavUI(typeof activeTab !== 'undefined' ? activeTab : 'today');
  if (typeof activeTab !== 'undefined' && activeTab === 'progress') renderAchievementsSection();
  try {
    if (!localStorage.getItem(TOUR_KEY)) {
      setTimeout(() => window.CONQUISTAS.openTour(0), 500);
    }
  } catch { /* ignore */ }
})();
