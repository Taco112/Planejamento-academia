/* Planejamento de Academia — Bottom Nav Fixo, Evolução 100% Largura, Montar em Gavetas (Accordion), Conquistas/Vales + Histórico & WhatsApp */
(function () {
  'use strict';

  if (typeof state === 'undefined' || typeof EXERCISE_MAP === 'undefined') return;

  const TOUR_KEY = 'planejamento_academia_tour_v1_seen';
  const PHOTO_RULE = 'Só vale se mandar foto pra comprovar!';

  const DEFAULT_VALES = [
    { id: 'v_sobremesa', title: '4 treinos no mês', reward: 'Vale sobremesa ou açaí escolhida por você', metric: 'month_workouts', target: 4, redeemedAt: null },
    { id: 'v_filme', title: '8 treinos no mês', reward: 'Vale noite de filme com seu lanche favorito', metric: 'month_workouts', target: 8, redeemedAt: null },
    { id: 'v_jantar', title: '12 treinos no mês', reward: 'Vale jantar especial por minha conta', metric: 'month_workouts', target: 12, redeemedAt: null }
  ];

  const METRIC_LABELS = {
    month_workouts: 'Treinos no mês',
    total_workouts: 'Treinos no total',
    streak: 'Sequência seguida',
    prs: 'Recordes (PR)'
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
    if (!Array.isArray(state.rewards.vales)) {
      state.rewards.vales = DEFAULT_VALES.map((v) => ({ ...v }));
      changed = true;
    } else {
      const filtered = state.rewards.vales.filter((v) => v && v.id !== 'v_minion' && v.metric !== 'minion');
      if (filtered.length !== state.rewards.vales.length) {
        state.rewards.vales = filtered;
        changed = true;
      }
    }
    if (!Array.isArray(state.rewards.unlockedIds)) {
      state.rewards.unlockedIds = [];
      changed = true;
    }
    if (changed) persist();
  }

  function cleanPipe(str) {
    return String(str || '').replace(/[\r\n]+/g, ' ').replace(/\|/g, '/').trim();
  }
  function isActive(ci) {
    return ci && (ci.status === 'done' || ci.status === 'light');
  }
  function normTxt(str) {
    if (typeof normalize === 'function') return normalize(str);
    return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }

  // ---------- WHATSAPP (DIRETO NO APP + COMPARTILHAR + COPIAR) ----------
  function isMobileDevice() {
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  }
  function getWhatsAppHref(msg) {
    const enc = encodeURIComponent(msg);
    return isMobileDevice()
      ? `whatsapp://send?text=${enc}`
      : `https://api.whatsapp.com/send?text=${enc}`;
  }
  function openWhatsAppText(msg) {
    const href = getWhatsAppHref(msg);
    if (isMobileDevice()) {
      window.location.href = href;
      return;
    }
    const a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  async function copyMessageText(msg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(msg);
        showToast('Mensagem copiada! Cole no WhatsApp.');
        return;
      }
    } catch { /* fallback abaixo */ }
    const ta = document.createElement('textarea');
    ta.value = msg;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Mensagem copiada! Cole no WhatsApp.');
    } catch {
      showToast('Não deu pra copiar automaticamente.');
    }
    ta.remove();
  }
  async function shareMessageNative(msg, title) {
    if (navigator.share) {
      try {
        await navigator.share({ title: title || 'Planejamento de Academia', text: msg });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    openWhatsAppText(msg);
  }
  function buildValeCreatedMsg(v) {
    const metaTxt = `${METRIC_LABELS[v.metric] || v.metric}: meta ${v.target}`;
    return (
      `🎁 Novo vale criado no app de treinos!\n\n` +
      `✨ Meta: *${v.title}*\n` +
      `🎉 Prêmio: *${v.reward}*\n` +
      `🎯 Como ganhar: ${metaTxt}\n\n` +
      `📸 Regra oficial: ${PHOTO_RULE}`
    );
  }
  function buildValeRedeemMsg(v) {
    return (
      `🎉 Resgatei um vale no app de treinos!\n\n` +
      `✨ Meta batida: *${v.title}*\n` +
      `🎁 Prêmio: *${v.reward}*\n\n` +
      `📸 ${PHOTO_RULE}`
    );
  }

  // ---------- MÉTRICAS & CONQUISTAS (EDITE AQUI PARA ADICIONAR/ALTERAR) ----------
  function computeMetrics() {
    ensureRewardsState();
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-`;

    let totalWorkouts = 0, monthWorkouts = 0, lightDays = 0;
    let mondayCount = 0, sundayCount = 0, weekendCount = 0;
    const monthCounts = {};
    const weekCounts = {};
    const activeDayNums = [];

    Object.entries(state.checkins || {}).forEach(([k, ci]) => {
      if (!isActive(ci)) return;
      totalWorkouts++;
      if (k.startsWith(prefix)) monthWorkouts++;
      if (ci.status === 'light') lightDays++;

      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(k);
      if (m) {
        const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
        const ym = `${m[1]}-${m[2]}`;
        monthCounts[ym] = (monthCounts[ym] || 0) + 1;

        const dt = new Date(Date.UTC(y, mo - 1, d));
        const dow = dt.getUTCDay();
        if (dow === 1) mondayCount++;
        if (dow === 0) sundayCount++;
        if (dow === 0 || dow === 6) weekendCount++;

        const diffToMon = (dow + 6) % 7;
        const weekKey = Math.round((dt.getTime() - diffToMon * 86400000) / 86400000);
        weekCounts[weekKey] = (weekCounts[weekKey] || 0) + 1;

        activeDayNums.push(Math.round(dt.getTime() / 86400000));
      }
    });

    activeDayNums.sort((a, b) => a - b);
    let maxRun = 0, curRun = 0, prevDay = null;
    for (const dn of activeDayNums) {
      if (prevDay === dn) continue;
      if (prevDay !== null && dn === prevDay + 1) curRun++;
      else curRun = 1;
      if (curRun > maxRun) maxRun = curRun;
      prevDay = dn;
    }

    const bestMonth = Math.max(0, ...Object.values(monthCounts));
    const bestWeek = Math.max(0, ...Object.values(weekCounts));
    const streak = window.TREINO_EXTRAS && window.TREINO_EXTRAS.computeStreak
      ? window.TREINO_EXTRAS.computeStreak()
      : 0;
    const bestStreak = Math.max(streak, maxRun);

    let prCount = 0, exWithHistory = 0, totalLogs = 0;
    let maxGainSingle = 0, doubleWeightCount = 0, totalKgMax = 0;
    const catsLogged = new Set();

    EXERCISES.forEach((ex) => {
      const hist = getHistory(ex.id);
      if (!hist || !hist.length) return;
      exWithHistory++;
      totalLogs += hist.length;
      catsLogged.add(ex.category || 'Outros');
      const firstW = Number(hist[0].weight) || 0;
      let runMax = firstW;
      for (let i = 1; i < hist.length; i++) {
        const w = Number(hist[i].weight) || 0;
        if (w > runMax) { runMax = w; prCount++; }
      }
      totalKgMax += runMax;
      if (runMax - firstW > maxGainSingle) maxGainSingle = runMax - firstW;
      if (firstW > 0 && runMax >= firstW * 2) doubleWeightCount++;
    });

    const extraItems = Array.isArray(state.dailyExtraItems) ? state.dailyExtraItems : [];
    const fullExtraDays = extraItems.length > 0
      ? Object.values(state.dailyExtras || {}).filter((map) => map && extraItems.every((it) => Boolean(map[it.id]))).length
      : 0;
    const anyExtraChecks = Object.values(state.dailyExtras || {}).reduce((acc, map) => {
      if (!map || typeof map !== 'object') return acc;
      return acc + Object.values(map).filter(Boolean).length;
    }, 0);

    return {
      total_workouts: totalWorkouts,
      month_workouts: monthWorkouts,
      bestMonth,
      bestWeek,
      streak,
      best_streak: bestStreak,
      mondayCount,
      sundayCount,
      weekendCount,
      prs: prCount,
      maxGainSingle: Math.round(maxGainSingle),
      doubleWeightCount,
      exWithHistory,
      totalLogs,
      catsLogged: catsLogged.size,
      totalKgMax: Math.round(totalKgMax),
      lightDays,
      fullExtraDays,
      anyExtraChecks,
      workoutsCount: Array.isArray(state.workouts) ? state.workouts.length : 0,
      hasPlaylist: Boolean(state.extrasConfig && state.extrasConfig.playlistUrl),
      valesRedeemed: state.rewards.vales.filter((v) => Boolean(v.redeemedAt)).length,
      minion: state.rewards.minionFound ? 1 : 0
    };
  }

  function buildBadges(mt) {
    // Basta adicionar, remover ou mudar números neste array `raw`:
    const raw = [
      // Total de treinos
      { id: 'b_first', icon: '🌱', title: 'Primeiro passo', desc: 'Primeiro check-in de treino.', cur: mt.total_workouts, target: 1, unit: 'treino' },
      { id: 'b_t5', icon: '🌿', title: 'Engrenando', desc: '5 treinos concluídos.', cur: mt.total_workouts, target: 5, unit: 'treinos' },
      { id: 'b_t10', icon: '🌼', title: 'Hábito nascendo', desc: '10 treinos concluídos.', cur: mt.total_workouts, target: 10, unit: 'treinos' },
      { id: 'b_t20', icon: '🚀', title: '20 treinos', desc: '20 treinos no total.', cur: mt.total_workouts, target: 20, unit: 'treinos' },
      { id: 'b_t50', icon: '🏅', title: 'Meio século', desc: '50 treinos no total.', cur: mt.total_workouts, target: 50, unit: 'treinos' },
      { id: 'b_t100', icon: '💯', title: 'Centenária', desc: '100 treinos no total.', cur: mt.total_workouts, target: 100, unit: 'treinos' },
      { id: 'b_t200', icon: '🔥', title: 'Veterana', desc: '200 treinos no total.', cur: mt.total_workouts, target: 200, unit: 'treinos' },
      { id: 'b_t365', icon: '🗓️', title: 'Um ano inteiro', desc: '365 treinos somados (Difícil).', cur: mt.total_workouts, target: 365, unit: 'treinos' },
      { id: 'b_t500', icon: '👑', title: 'Lenda do ferro', desc: '500 treinos somados (Muito difícil).', cur: mt.total_workouts, target: 500, unit: 'treinos' },
      { id: 'b_t1000', icon: '🐉', title: 'Imortal', desc: '1.000 treinos! (Extremo)', cur: mt.total_workouts, target: 1000, unit: 'treinos' },

      // Sequência consecutiva
      { id: 'b_str3', icon: '🔥', title: '3 no foco', desc: 'Sequência de 3 dias.', cur: mt.best_streak, target: 3, unit: 'seguidos' },
      { id: 'b_str5', icon: '💪', title: '5 seguidos', desc: 'Sequência de 5 dias.', cur: mt.best_streak, target: 5, unit: 'seguidos' },
      { id: 'b_str7', icon: '📅', title: 'Semana perfeita', desc: '7 dias seguidos sem falhar.', cur: mt.best_streak, target: 7, unit: 'seguidos' },
      { id: 'b_str10', icon: '⚡', title: 'Imparável', desc: 'Sequência de 10 dias.', cur: mt.best_streak, target: 10, unit: 'seguidos' },
      { id: 'b_str14', icon: '🛡️', title: 'Quinzena de aço', desc: '14 dias seguidos.', cur: mt.best_streak, target: 14, unit: 'seguidos' },
      { id: 'b_str30', icon: '🌙', title: 'Mês invicto', desc: '30 dias seguidos (Difícil).', cur: mt.best_streak, target: 30, unit: 'seguidos' },
      { id: 'b_str60', icon: '💎', title: 'Diamante bruto', desc: '60 dias seguidos (Muito difícil).', cur: mt.best_streak, target: 60, unit: 'seguidos' },
      { id: 'b_str100', icon: '🏆', title: 'Século consecutivo', desc: '100 dias seguidos (Extremo).', cur: mt.best_streak, target: 100, unit: 'seguidos' },
      { id: 'b_str180', icon: '☄️', title: 'Meio ano invicto', desc: '180 dias seguidos (Extremo).', cur: mt.best_streak, target: 180, unit: 'seguidos' },
      { id: 'b_str365', icon: '🌌', title: '365 dias seguidos', desc: '1 ano inteiro sem falhar! (Lendário)', cur: mt.best_streak, target: 365, unit: 'seguidos' },

      // Ritmo mensal e semanal
      { id: 'b_m4', icon: '🌤️', title: 'Mês ativo', desc: '4 treinos no mesmo mês.', cur: mt.bestMonth, target: 4, unit: 'no mês' },
      { id: 'b_m8', icon: '📅', title: '8 no mês', desc: '8 dias ativos em um mês.', cur: mt.bestMonth, target: 8, unit: 'no mês' },
      { id: 'b_m12', icon: '✨', title: 'Mês brilhante', desc: '12 dias ativos em um mês.', cur: mt.bestMonth, target: 12, unit: 'no mês' },
      { id: 'b_m16', icon: '🌟', title: 'Mês dedicado', desc: '16 dias ativos em um mês.', cur: mt.bestMonth, target: 16, unit: 'no mês' },
      { id: 'b_m20', icon: '🔥', title: 'Máquina do mês', desc: '20 dias ativos em um mês.', cur: mt.bestMonth, target: 20, unit: 'no mês' },
      { id: 'b_m25', icon: '🤯', title: 'Morando na academia', desc: '25 dias ativos em um mês (Extremo).', cur: mt.bestMonth, target: 25, unit: 'no mês' },
      { id: 'b_wk5', icon: '⚡', title: 'Semana turbo', desc: '5 treinos na mesma semana.', cur: mt.bestWeek, target: 5, unit: 'na semana' },

      // Dias especiais e flexibilidade
      { id: 'b_mon1', icon: '☕', title: 'Segunda paga', desc: 'Treinou numa segunda-feira.', cur: mt.mondayCount, target: 1, unit: 'segunda' },
      { id: 'b_mon10', icon: '💪', title: 'Rainha da segunda', desc: '10 segundas-feiras treinadas.', cur: mt.mondayCount, target: 10, unit: 'segundas' },
      { id: 'b_sun1', icon: '☀️', title: 'Domingo pago', desc: 'Treinou num domingo.', cur: mt.sundayCount, target: 1, unit: 'domingo' },
      { id: 'b_we5', icon: '🎉', title: 'Fim de semana ativo', desc: '5 treinos em sábado ou domingo.', cur: mt.weekendCount, target: 5, unit: 'sáb/dom' },
      { id: 'b_we20', icon: '🐺', title: 'Sem folga', desc: '20 treinos em sábado ou domingo (Difícil).', cur: mt.weekendCount, target: 20, unit: 'sáb/dom' },
      { id: 'b_light', icon: '🌿', title: 'Sem culpa', desc: 'Usou o modo Dia leve.', cur: mt.lightDays, target: 1, unit: 'dia leve' },
      { id: 'b_light10', icon: '🧘', title: 'Equilíbrio é tudo', desc: '10 dias no modo Dia leve.', cur: mt.lightDays, target: 10, unit: 'dias leves' },

      // Recordes e força
      { id: 'b_pr1', icon: '🏆', title: 'Primeiro PR', desc: 'Bateu seu 1º recorde.', cur: mt.prs, target: 1, unit: 'recorde' },
      { id: 'b_pr5', icon: '👑', title: 'Colecionadora', desc: 'Bateu 5 recordes.', cur: mt.prs, target: 5, unit: 'recordes' },
      { id: 'b_pr15', icon: '📈', title: 'Evolução constante', desc: 'Bateu 15 recordes.', cur: mt.prs, target: 15, unit: 'recordes' },
      { id: 'b_pr30', icon: '⚡', title: 'Força em alta', desc: 'Bateu 30 recordes.', cur: mt.prs, target: 30, unit: 'recordes' },
      { id: 'b_pr50', icon: '🦅', title: 'Subida absurda', desc: '50 recordes batidos (Difícil).', cur: mt.prs, target: 50, unit: 'recordes' },
      { id: 'b_pr100', icon: '🌋', title: 'Rainha do PR', desc: '100 recordes batidos! (Extremo)', cur: mt.prs, target: 100, unit: 'recordes' },
      { id: 'b_gain10', icon: '🎯', title: '+10 kg de evolução', desc: 'Subiu 10 kg num mesmo exercício.', cur: mt.maxGainSingle, target: 10, unit: 'kg' },
      { id: 'b_gain25', icon: '🦍', title: '+25 kg de evolução', desc: 'Subiu 25 kg num mesmo exercício (Muito difícil).', cur: mt.maxGainSingle, target: 25, unit: 'kg' },
      { id: 'b_double', icon: '👯', title: 'Dobrou a carga', desc: 'Dobrou o peso inicial de 1 exercício (Difícil).', cur: mt.doubleWeightCount, target: 1, unit: 'exercício' },

      // Registros e variedade
      { id: 'b_ex3', icon: '📝', title: 'Anotando tudo', desc: 'Registrou carga em 3 exercícios.', cur: mt.exWithHistory, target: 3, unit: 'exercícios' },
      { id: 'b_ex10', icon: '🗂️', title: 'Ficha preenchida', desc: 'Registrou carga em 10 exercícios.', cur: mt.exWithHistory, target: 10, unit: 'exercícios' },
      { id: 'b_ex25', icon: '📚', title: 'Enciclopédia fitness', desc: 'Registrou carga em 25 exercícios.', cur: mt.exWithHistory, target: 25, unit: 'exercícios' },
      { id: 'b_ex50', icon: '🏛️', title: 'Mestra dos aparelhos', desc: 'Registrou carga em 50 exercícios (Difícil).', cur: mt.exWithHistory, target: 50, unit: 'exercícios' },
      { id: 'b_log25', icon: '🔢', title: '25 registros', desc: '25 anotações de carga.', cur: mt.totalLogs, target: 25, unit: 'registros' },
      { id: 'b_log100', icon: '🧮', title: '100 registros', desc: '100 anotações de carga.', cur: mt.totalLogs, target: 100, unit: 'registros' },
      { id: 'b_log500', icon: '🤖', title: 'Arquivo vivo', desc: '500 anotações de carga (Extremo).', cur: mt.totalLogs, target: 500, unit: 'registros' },
      { id: 'b_cat5', icon: '🌈', title: 'Treino completo', desc: 'Cargas em 5 grupos musculares.', cur: mt.catsLogged, target: 5, unit: 'grupos' },
      { id: 'b_kg500', icon: '🏋️', title: 'Meia tonelada', desc: 'Somar 500 kg nos seus recordes.', cur: mt.totalKgMax, target: 500, unit: 'kg' },
      { id: 'b_kg2000', icon: '🏗️', title: '2 toneladas', desc: 'Somar 2.000 kg nos recordes (Extremo).', cur: mt.totalKgMax, target: 2000, unit: 'kg' },

      // Extras, organização e segredos
      { id: 'b_extra', icon: '💧', title: 'Completona', desc: 'Fez todos os extras do dia.', cur: mt.fullExtraDays, target: 1, unit: 'dia completo' },
      { id: 'b_extra10', icon: '🫧', title: 'Rotina em dia', desc: '10 dias com todos os extras.', cur: mt.fullExtraDays, target: 10, unit: 'dias completos' },
      { id: 'b_extra50', icon: '💎', title: 'Disciplina pura', desc: '50 dias com todos os extras (Difícil).', cur: mt.fullExtraDays, target: 50, unit: 'dias completos' },
      { id: 'b_extra100', icon: '🧊', title: 'Inquebrável nos extras', desc: '100 dias completos (Extremo).', cur: mt.fullExtraDays, target: 100, unit: 'dias completos' },
      { id: 'b_excheck100', icon: '✅', title: '100 checks extras', desc: 'Marcar 100 itens extras no total.', cur: mt.anyExtraChecks, target: 100, unit: 'checks' },
      { id: 'b_wkt1', icon: '🛠️', title: 'Arquiteta', desc: 'Criou seu primeiro treino.', cur: mt.workoutsCount, target: 1, unit: 'treino' },
      { id: 'b_wkt4', icon: '🧩', title: 'Rotina completa', desc: 'Tem 4 treinos montados.', cur: mt.workoutsCount, target: 4, unit: 'treinos' },
      { id: 'b_pl', icon: '🎵', title: 'No ritmo', desc: 'Adicionou uma playlist em Ajustes.', cur: mt.hasPlaylist ? 1 : 0, target: 1, unit: 'playlist' },
      { id: 'b_vale1', icon: '🎁', title: 'Primeiro mimo', desc: 'Resgatou 1 vale-recompensa.', cur: mt.valesRedeemed, target: 1, unit: 'vale' },
      { id: 'b_vale5', icon: '🍾', title: 'Rainha dos vales', desc: 'Resgatou 5 vales-recompensa.', cur: mt.valesRedeemed, target: 5, unit: 'vales' },
      { id: 'b_minion', icon: '💛', title: 'Segredo fofo', desc: 'Achou o easter egg!', cur: mt.minion, target: 1, unit: 'segredo' }
    ];
    return raw.map((b) => ({
      ...b,
      unlocked: b.cur >= b.target,
      pct: Math.min(100, Math.round((Math.min(b.cur, b.target) / b.target) * 100))
    }));
  }

  function countReadyVales() {
    ensureRewardsState();
    const mt = computeMetrics();
    return state.rewards.vales.filter((v) => !v.redeemedAt && (mt[v.metric] || 0) >= v.target).length;
  }

  function checkNewUnlocks() {
    ensureRewardsState();
    const badges = buildBadges(computeMetrics());
    const newly = badges.filter((b) => b.unlocked && !state.rewards.unlockedIds.includes(b.id));
    if (newly.length) {
      newly.forEach((b) => state.rewards.unlockedIds.push(b.id));
      persist();
      const first = newly[0];
      setTimeout(() => showToast(`${first.icon} Conquista: ${first.title}! Veja em Conquistas.`), 420);
    }
    updateRewardsNavBadge();
    if (activeTab === 'rewards') renderRewardsPanel();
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
  let createdValeModalId = null;
  let historyModalOpen = false;
  let badgeFilter = 'all';
  let tourStep = 0;

  // Filtro da aba Evolução
  const progFilter = { query: '', category: '', onlyWithHistory: false };
  let progAllOptions = [];
  let progPlaceholder = null;
  let isEnhancingProgress = false;

  // Gavetas (Accordion) e Selecionados em Montar (#panel-builder)
  const builderOpenGroups = new Set();
  let builderForceAllOpen = false;
  let builderRaf = null;
  let isEnhancingBuilder = false;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstall = e;
    if (activeTab === 'settings') renderSettingsPanel();
  });

  // ---------- ESTILOS ----------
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
    .header-right > button:not(#caTourBtn),
    #temaNavBtn { display: none !important; }

    .ca-nav {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      background: var(--tabs-bg, var(--surface-subtle));
      padding: 4px;
      border-radius: 13px;
    }
    .ca-nav-btn {
      position: relative;
      border: none;
      background: transparent;
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 600;
      padding: 7px 12px;
      border-radius: 9px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
      transition: all 0.14s;
    }
    .ca-nav-btn:hover { color: var(--text); }
    .ca-nav-btn.active {
      background: var(--surface);
      color: var(--accent);
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    }
    .ca-nav-btn .lbl-mob { display: none; }
    .ca-nav-dot {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 16px;
      height: 16px;
      padding: 0 4px;
      border-radius: 999px;
      background: var(--accent);
      color: var(--on-accent, #fff);
      font-size: 0.62rem;
      font-weight: 800;
      line-height: 1;
    }

    .ca-btn-wa {
      background: #16a34a !important;
      border-color: #16a34a !important;
      color: #fff !important;
      font-weight: 700 !important;
    }
    .ca-btn-wa:hover { background: #15803d !important; border-color: #15803d !important; }

    /* Sub-barra em Montar */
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
      gap: 8px;
      margin-bottom: 10px;
      flex-wrap: wrap;
    }
    .ca-back-hint { font-size: 0.78rem; color: var(--text-muted); }

    /* Barra sticky dentro de Montar > Editar/Criar */
    .ca-builder-jump {
      position: sticky;
      top: 0;
      z-index: 25;
      display: flex;
      align-items: center;
      gap: 6px;
      margin: 0 0 12px;
      padding: 7px;
      border-radius: 13px;
      background: var(--header-bg, var(--surface));
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid var(--border);
      box-shadow: 0 4px 12px rgba(0,0,0,0.06);
      overflow-x: auto;
      scrollbar-width: none;
    }
    .ca-builder-jump::-webkit-scrollbar { display: none; }
    .ca-jump-pill {
      flex: 1 0 auto;
      min-height: 36px;
      padding: 6px 11px;
      border-radius: 999px;
      border: 1px solid var(--border-strong);
      background: var(--bg);
      color: var(--text);
      font-family: inherit;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
    }
    .ca-jump-pill:active,
    .ca-jump-pill.active {
      background: var(--accent-soft);
      border-color: var(--accent);
      color: var(--accent);
    }

    .ca-chip-row-scroll {
      display: flex !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      gap: 6px !important;
      padding-bottom: 3px !important;
      scrollbar-width: none !important;
      -webkit-overflow-scrolling: touch;
      width: 100%;
    }
    .ca-chip-row-scroll::-webkit-scrollbar { display: none; }
    .ca-chip-row-scroll > * { flex-shrink: 0 !important; }

    /* Gavetas (Accordion) de grupos musculares em Montar */
    .ca-acc-head {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
      min-height: 44px !important;
      padding: 10px 12px !important;
      margin-top: 7px !important;
      border-radius: 12px !important;
      border: 1px solid var(--border) !important;
      background: var(--bg) !important;
      cursor: pointer !important;
      user-select: none !important;
      transition: all 0.14s !important;
    }
    .ca-acc-head:first-child { margin-top: 0 !important; }
    .ca-acc-head.open {
      background: var(--accent-soft) !important;
      border-color: var(--accent-border, var(--accent)) !important;
      border-bottom-left-radius: 6px !important;
      border-bottom-right-radius: 6px !important;
    }
    .ca-acc-head.has-sel:not(.open) {
      border-color: var(--accent-border, var(--accent)) !important;
    }
    .ca-acc-meta {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-left: auto;
      flex-shrink: 0;
    }
    .ca-acc-sel-pill {
      font-size: 0.68rem;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--accent);
      color: var(--on-accent, #fff);
      text-transform: none;
      letter-spacing: 0;
    }
    .ca-acc-arrow {
      font-size: 0.95rem;
      font-weight: 800;
      color: var(--accent);
      width: 22px;
      text-align: center;
    }
    .ca-cat-checked {
      background: var(--accent-soft) !important;
      border-radius: 10px !important;
    }

    /* Itens da lista "Selecionados" bem destacados entre si */
    .ca-sel-list {
      display: flex !important;
      flex-direction: column !important;
      gap: 18px !important;
      padding-top: 12px !important;
    }
    .ca-sel-item {
      position: relative !important;
      margin: 0 !important;
      padding: 17px 12px 12px !important;
      border-radius: 14px !important;
      border: 1.5px solid var(--border-strong) !important;
      border-left: 5px solid var(--accent) !important;
      background: var(--surface) !important;
      box-shadow: 0 3px 12px rgba(0, 0, 0, 0.06) !important;
      overflow: visible !important;
    }
    .ca-sel-item:nth-child(even) {
      background: var(--bg) !important;
      border-left-color: var(--text-secondary) !important;
    }
    .ca-sel-item[data-sel-idx]::before {
      content: attr(data-sel-idx) "º EXERCÍCIO";
      position: absolute;
      top: -10px;
      left: 12px;
      background: var(--accent);
      color: var(--on-accent, #fff);
      font-size: 0.65rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      padding: 2px 9px;
      border-radius: 999px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.14);
      line-height: 1.3;
      z-index: 2;
      pointer-events: none;
    }
    .ca-sel-item:nth-child(even)[data-sel-idx]::before {
      background: var(--text-secondary);
    }

    /* Aba Evolução: empilhamento 100% largura sem espremer */
    .ca-prog-stack {
      display: flex !important;
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 12px !important;
      width: 100% !important;
    }
    .ca-prog-stack > * {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      flex: none !important;
    }
    .ca-prog-sel-wrap {
      display: flex !important;
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 6px !important;
      width: 100% !important;
    }
    .ca-prog-sel-wrap select {
      width: 100% !important;
      max-width: 100% !important;
      min-height: 44px !important;
    }
    .ca-prog-filter {
      display: flex;
      flex-direction: column;
      gap: 9px;
      width: 100%;
      padding: 12px;
      border-radius: 14px;
      background: var(--bg);
      border: 1px solid var(--border);
    }
    .ca-prog-filter .input {
      width: 100% !important;
      min-width: 0 !important;
    }
    .ca-prog-quick {
      display: flex;
      flex-direction: column;
      gap: 5px;
      padding-top: 2px;
    }
    .ca-prog-quick-lbl {
      font-size: 0.71rem;
      font-weight: 700;
      color: var(--text-muted);
    }
    .ca-prog-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 0.75rem;
      color: var(--text-muted);
    }
    .ca-prog-clear {
      border: none;
      background: transparent;
      color: var(--accent);
      font-family: inherit;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      padding: 0;
      text-decoration: underline;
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

    /* Aba Conquistas & Vales */
    .ca-section { display: flex; flex-direction: column; gap: 14px; }
    .ca-photo-banner {
      padding: 12px 14px;
      border-radius: 14px;
      background: var(--accent-soft);
      border: 1.5px solid var(--accent-border, var(--accent));
      color: var(--accent);
      font-family: var(--font-display, inherit);
      font-size: 0.88rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 9px;
    }
    .ca-vales-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(245px, 1fr));
      gap: 11px;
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
    .ca-vale-card.ready {
      border-color: var(--accent);
      background: var(--accent-soft);
      box-shadow: 0 4px 14px var(--accent-shadow, rgba(0,0,0,0.08));
    }
    .ca-vale-title { font-family: var(--font-display, inherit); font-size: 0.96rem; font-weight: 700; color: var(--text); }
    .ca-vale-reward { font-size: 0.85rem; color: var(--text-secondary); line-height: 1.4; }
    .ca-vale-rule { font-size: 0.72rem; font-weight: 700; color: var(--accent); display: inline-flex; align-items: center; gap: 4px; }
    .ca-vale-bar { height: 7px; border-radius: 999px; background: var(--surface-subtle); overflow: hidden; }
    .ca-vale-fill { height: 100%; background: var(--btn-grad, var(--accent)); border-radius: 999px; transition: width 0.25s ease; }

    .ca-badge-summary-bar {
      height: 8px;
      border-radius: 999px;
      background: var(--surface-subtle);
      overflow: hidden;
      margin-top: 10px;
    }
    .ca-badge-summary-fill {
      height: 100%;
      background: var(--btn-grad, var(--accent));
      border-radius: 999px;
      transition: width 0.3s ease;
    }
    .ca-badges-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(155px, 1fr));
      gap: 10px;
      margin-top: 12px;
    }
    .ca-badge {
      background: var(--bg);
      border: 1.5px solid var(--border);
      border-radius: 14px;
      padding: 12px 10px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      opacity: 0.88;
    }
    .ca-badge:not(.unlocked) .ca-badge-icon { filter: grayscale(0.55); opacity: 0.78; }
    .ca-badge.unlocked {
      opacity: 1;
      background: var(--surface);
      border-color: var(--accent);
      box-shadow: var(--shadow-sm);
    }
    .ca-badge-icon { font-size: 1.6rem; line-height: 1.1; }
    .ca-badge-title { font-size: 0.82rem; font-weight: 700; color: var(--text); }
    .ca-badge-desc { font-size: 0.71rem; color: var(--text-muted); line-height: 1.3; }
    .ca-badge-prog {
      width: 100%;
      margin-top: auto;
      padding-top: 4px;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .ca-badge-pbar {
      width: 100%;
      height: 6px;
      border-radius: 999px;
      background: var(--surface-subtle);
      overflow: hidden;
    }
    .ca-badge-pfill {
      height: 100%;
      border-radius: 999px;
      background: var(--btn-grad, var(--accent));
    }
    .ca-badge.unlocked .ca-badge-pfill { background: var(--success); }
    .ca-badge-plbl {
      font-size: 0.69rem;
      font-weight: 700;
      color: var(--text-muted);
    }
    .ca-badge.unlocked .ca-badge-plbl { color: var(--success); }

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
      padding: 10px 12px;
      font-size: 0.83rem;
      flex-wrap: wrap;
    }
    .ca-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }

    /* Modais */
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
      max-width: 440px;
      max-height: 88dvh;
      overflow-y: auto;
      background: var(--surface);
      border: 1.5px solid var(--accent-border, var(--border));
      border-radius: 22px;
      padding: 22px 20px;
      text-align: center;
      box-shadow: var(--shadow-lg, 0 24px 60px rgba(0,0,0,0.32));
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .ca-msg-preview {
      text-align: left;
      white-space: pre-wrap;
      font-size: 0.8rem;
      line-height: 1.45;
      color: var(--text-secondary);
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 11px 12px;
    }
    .ca-hist-list {
      display: flex;
      flex-direction: column;
      gap: 9px;
      text-align: left;
      max-height: 55dvh;
      overflow-y: auto;
    }
    .ca-hist-item {
      background: var(--success-soft);
      border: 1px solid var(--success-border);
      border-radius: 13px;
      padding: 11px 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .ca-tour-dots { display: flex; justify-content: center; gap: 6px; }
    .ca-tour-dot { width: 8px; height: 8px; border-radius: 999px; background: var(--surface-subtle); }
    .ca-tour-dot.active { width: 22px; background: var(--accent); }

    @media (max-width: 820px) {
      .ca-guide-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }

    /* ============ POLIMENTO MOBILE REAL (<= 680px) ============ */
    @media (max-width: 680px) {
      .header {
        padding: 10px 12px 8px !important;
        gap: 8px !important;
        flex-wrap: wrap !important;
      }
      .header-right { gap: 6px !important; flex-shrink: 0; margin-left: auto; }
      #caTourBtn { min-height: 34px; padding: 0 10px; font-size: 0.78rem; }

      input, select, textarea, .input, .select { font-size: 16px !important; }
      .btn { min-height: 40px; }

      .main { padding: 12px 12px calc(76px + env(safe-area-inset-bottom)) !important; }
      .card { padding: 14px !important; border-radius: 16px !important; }
      .section-head {
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 8px !important;
      }
      .section-head h2 { font-size: 1.25rem !important; }

      /* Hero da aba Treinar */
      .hoje-hero-head { flex-direction: column !important; align-items: stretch !important; gap: 12px !important; }
      .hoje-checkin-group { display: flex !important; flex-wrap: wrap !important; gap: 6px !important; width: 100% !important; }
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

      /* Lista de exercícios */
      .hoje-ex-row {
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 10px !important;
        padding: 13px !important;
        border-radius: 14px !important;
      }
      .hoje-ex-info { width: 100% !important; min-width: 0 !important; }
      .hoje-ex-name { flex-wrap: wrap !important; gap: 6px !important; font-size: 0.96rem !important; }
      .help-btn { min-width: 30px !important; min-height: 30px !important; }
      .ex-controls {
        width: 100% !important;
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 6px !important;
      }
      .ex-controls .te-qty-wrap { flex: 1 1 auto; min-width: 140px; }
      .ex-controls .te-qty-wrap input { width: 68px !important; min-height: 38px !important; text-align: center !important; }
      .ex-controls .save-load-btn { min-height: 38px !important; padding: 0 12px !important; }

      /* Calendários compactos */
      .hoje-cal-grid { gap: 3px !important; }
      .hoje-cal-grid .hoje-cell {
        padding: 5px 2px !important;
        min-height: 50px !important;
        border-radius: 9px !important;
        overflow: hidden !important;
        min-width: 0 !important;
      }
      .hoje-cal-grid .hoje-cell-top { font-size: 0.72rem !important; gap: 2px !important; }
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
      .hoje-cal-head, .hoje-weekdays { font-size: 0.6rem !important; }
      .tp-month-card .tp-mgrid { gap: 3px !important; }
      .tp-month-card .tp-mcell {
        padding: 4px 2px !important;
        min-height: 44px !important;
        min-width: 0 !important;
        font-size: 0.72rem !important;
        border-radius: 8px !important;
      }

      /* Grids no celular */
      .ca-vales-grid { grid-template-columns: 1fr !important; }
      .ca-badges-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 8px !important; }
      .ca-form-grid { grid-template-columns: 1fr !important; }

     /* Abas fixas no topo dentro do cabeçalho */
      .ca-nav {
        order: 3;
        flex: 1 0 100%;
        width: 100% !important;
        position: static !important;
        border-radius: 14px;
        padding: 4px;
        background: var(--tabs-bg, var(--surface-subtle));
        justify-content: space-between;
        gap: 2px;
        box-shadow: none;
        border-top: none;
      }
      .ca-nav-btn {
        flex: 1 1 0;
        min-width: 0;
        flex-direction: column;
        justify-content: center;
        gap: 2px;
        padding: 5px 2px;
        min-height: 46px;
        font-size: 0.62rem;
        letter-spacing: -0.015em;
        border-radius: 10px;
      }
      .ca-nav-btn.active {
        background: var(--surface) !important;
        box-shadow: 0 2px 6px rgba(0,0,0,0.08) !important;
      }
      .ca-nav-btn .lbl-desk { display: none; }
      .ca-nav-btn .lbl-mob { display: inline; }
      .ca-nav-btn span.ic {
        font-size: 1.05rem;
        line-height: 1;
      }
      .ca-nav-dot {
        position: absolute;
        top: 3px;
        right: 10%;
        min-width: 15px;
        height: 15px;
        font-size: 0.6rem;
      }

      /* Timer, Minion e Toast */
      #tpTimerWrap {
        bottom: calc(14px + env(safe-area-inset-bottom)) !important;
        left: 10px !important;
        right: auto !important;
        max-width: calc(100vw - 20px) !important;
        z-index: 56 !important;
      }
      .ee-wrap {
        bottom: calc(12px + env(safe-area-inset-bottom)) !important;
        right: 6px !important;
        transform: scale(0.78);
        transform-origin: bottom right;
        z-index: 44 !important;
      }      .ee-wrap {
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

      /* Modais como bottom sheet */
      .ca-backdrop { padding: 0; align-items: flex-end; }
      .ca-modal {
        max-width: 100%;
        border-radius: 24px 24px 0 0;
        padding: 20px 16px calc(20px + env(safe-area-inset-bottom));
        border-bottom: none;
      }
    }
  `;
  document.head.appendChild(style);

  // ---------- INJETA NAVEGAÇÃO (5 ABAS), SUB-BAR, PAINÉIS & MODAIS ----------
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
    <button type="button" class="ca-nav-btn" data-group="rewards" onclick="switchTab('rewards')"><span class="ic">🏆</span><span class="lbl-desk">Conquistas/Vales</span><span class="lbl-mob">Conquistas</span><span class="ca-nav-dot" id="caRewardsDot" style="display:none;">0</span></button>
    <button type="button" class="ca-nav-btn" data-group="settings" onclick="switchTab('settings')"><span class="ic">⚙️</span><span>Ajustes</span></button>
  `;

// Mantém a barra de abas sempre no topo dentro do cabeçalho (PC e celular)
  const tabsEl = document.querySelector('.header .tabs');
  if (tabsEl && tabsEl.parentNode) tabsEl.parentNode.insertBefore(navBar, tabsEl);
  else if (headerEl) headerEl.appendChild(navBar);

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

  const mainRoot = document.getElementById('mainRoot');
  const subNav = document.createElement('div');
  subNav.id = 'buildSubNav';
  subNav.className = 'ca-subnav';
  subNav.innerHTML = `
    <button type="button" class="ca-sub-btn" data-sub="workouts" onclick="switchTab('workouts')">📋 Treinos</button>
    <button type="button" class="ca-sub-btn" data-sub="calendar" onclick="switchTab('calendar')">📅 Semana</button>
  `;
  if (mainRoot) mainRoot.insertBefore(subNav, mainRoot.firstChild);

  const builderPanel = document.getElementById('panel-builder');
  if (builderPanel && !document.getElementById('caBuilderBack')) {
    const bBack = document.createElement('div');
    bBack.id = 'caBuilderBack';
    bBack.className = 'ca-back-bar';
    bBack.innerHTML = `
      <button type="button" class="btn btn-sm" onclick="switchTab('workouts')">‹ Voltar para Treinos</button>
      <span class="ca-back-hint">Toque em um grupo para escolher</span>
    `;
    builderPanel.insertBefore(bBack, builderPanel.firstChild);
  }

  let rewardsPanel = document.getElementById('panel-rewards');
  if (!rewardsPanel && mainRoot) {
    rewardsPanel = document.createElement('section');
    rewardsPanel.id = 'panel-rewards';
    rewardsPanel.className = 'panel';
    mainRoot.appendChild(rewardsPanel);
  }

  let settingsPanel = document.getElementById('panel-settings');
  if (!settingsPanel && mainRoot) {
    settingsPanel = document.createElement('section');
    settingsPanel.id = 'panel-settings';
    settingsPanel.className = 'panel';
    mainRoot.appendChild(settingsPanel);
  }

  const themePanel = document.getElementById('panel-theme');
  if (themePanel && !document.getElementById('caThemeBack')) {
    const back = document.createElement('div');
    back.id = 'caThemeBack';
    back.className = 'ca-back-bar';
    back.innerHTML = `<button type="button" class="btn btn-sm" onclick="switchTab('settings')">‹ Voltar para Ajustes</button>`;
    themePanel.insertBefore(back, themePanel.firstChild);
  }

  const oldMountInProgress = document.getElementById('caAchievementsMount');
  if (oldMountInProgress) oldMountInProgress.remove();

  const valeBackdrop = document.createElement('div');
  valeBackdrop.id = 'caValeBackdrop';
  valeBackdrop.className = 'ca-backdrop';
  document.body.appendChild(valeBackdrop);

  const createdValeBackdrop = document.createElement('div');
  createdValeBackdrop.id = 'caCreatedValeBackdrop';
  createdValeBackdrop.className = 'ca-backdrop';
  document.body.appendChild(createdValeBackdrop);

  const historyBackdrop = document.createElement('div');
  historyBackdrop.id = 'caHistoryBackdrop';
  historyBackdrop.className = 'ca-backdrop';
  document.body.appendChild(historyBackdrop);

  const tourBackdrop = document.createElement('div');
  tourBackdrop.id = 'caTourBackdrop';
  tourBackdrop.className = 'ca-backdrop';
  document.body.appendChild(tourBackdrop);

  function updateRewardsNavBadge() {
    const dot = document.getElementById('caRewardsDot');
    if (!dot) return;
    const ready = countReadyVales();
    if (ready > 0) {
      dot.textContent = String(ready);
      dot.style.display = 'inline-flex';
    } else {
      dot.style.display = 'none';
    }
  }

  function updateNavUI(tab) {
    const group =
      tab === 'today' ? 'today' :
      (tab === 'workouts' || tab === 'builder' || tab === 'calendar') ? 'build' :
      tab === 'progress' ? 'progress' :
      tab === 'rewards' ? 'rewards' : 'settings';

    navBar.querySelectorAll('.ca-nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.group === group);
    });
    const showSub = tab === 'workouts' || tab === 'calendar';
    subNav.classList.toggle('show', showSub);
    if (showSub) {
      subNav.querySelectorAll('.ca-sub-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.sub === tab);
      });
    }
    updateRewardsNavBadge();
  }

  // ---------- ABA CONQUISTAS & VALES ----------
  function renderRewardsPanel() {
    if (!rewardsPanel) return;
    ensureRewardsState();

    const mt = computeMetrics();
    const badges = buildBadges(mt);
    const unlockedCount = badges.filter((b) => b.unlocked).length;
    const overallPct = Math.round((unlockedCount / Math.max(1, badges.length)) * 100);

    const activeVales = state.rewards.vales.filter((v) => !v.redeemedAt);
    const redeemedVales = state.rewards.vales.filter((v) => Boolean(v.redeemedAt));

    const visibleBadges = badges.filter((b) => {
      if (badgeFilter === 'unlocked') return b.unlocked;
      if (badgeFilter === 'progress') return !b.unlocked;
      return true;
    });

    const valesHtml = activeVales.length
      ? `<div class="ca-vales-grid">${activeVales.map((v) => {
          const cur = mt[v.metric] || 0;
          const pct = Math.min(100, Math.round((Math.min(cur, v.target) / Math.max(1, v.target)) * 100));
          const remaining = Math.max(0, v.target - cur);
          const isReady = cur >= v.target;
          return `
            <div class="ca-vale-card ${isReady ? 'ready' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">
                <div class="ca-vale-title">🎁 ${escapeHtml(v.title)}</div>
                <span class="tag">${Math.min(cur, v.target)}/${v.target}</span>
              </div>
              <div class="ca-vale-reward">${escapeHtml(v.reward)}</div>
              <div class="ca-vale-rule">📸 ${PHOTO_RULE}</div>
              <div class="ca-vale-bar"><div class="ca-vale-fill" style="width:${pct}%;"></div></div>
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.74rem;color:${isReady ? 'var(--accent)' : 'var(--text-muted)'};font-weight:${isReady ? '700' : '500'};">
                <span>${isReady ? '🎉 Pronto para resgatar!' : `${METRIC_LABELS[v.metric] || 'Meta'} · faltam ${remaining}`}</span>
                <span>${pct}%</span>
              </div>
              ${isReady
                ? `<button type="button" class="btn btn-sm btn-primary" style="margin-top:2px;" onclick="CONQUISTAS.openRedeemModal('${v.id}')">Resgatar vale 📸</button>`
                : ''
              }
            </div>
          `;
        }).join('')}</div>`
      : `<p class="ca-set-desc" style="margin-top:10px;">Nenhum vale disponível no momento. ${redeemedVales.length ? 'Veja os já resgatados em <strong>Histórico</strong> ou ' : ''}Crie novos em <strong>Ajustes</strong>.</p>`;

    rewardsPanel.innerHTML = `
      <div class="section-head">
        <div>
          <h2>Conquistas & Vales</h2>
          <p>Acompanhe seu progresso em medalhas e resgate seus prêmios.</p>
        </div>
      </div>

      <div class="ca-section">
        <div class="ca-photo-banner">
          <span>📸</span>
          <span>Regra oficial das conquistas e vales: ${PHOTO_RULE}</span>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <h3 style="font-size:1.02rem;font-weight:700;">🎁 Vales disponíveis</h3>
              <p class="ca-set-desc">${activeVales.length} ativo${activeVales.length === 1 ? '' : 's'} · ao resgatar, vão para o histórico.</p>
            </div>
            <div class="btn-row" style="gap:6px;">
              <button type="button" class="btn btn-sm" onclick="CONQUISTAS.openHistoryModal()">📜 Histórico (${redeemedVales.length})</button>
              <button type="button" class="btn btn-sm" onclick="switchTab('settings')">Editar</button>
            </div>
          </div>
          ${valesHtml}
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <h3 style="font-size:1.02rem;font-weight:700;">🏅 Conquistas</h3>
              <p class="ca-set-desc">${unlockedCount} de ${badges.length} desbloqueadas (${overallPct}%)</p>
            </div>
          </div>
          <div class="ca-badge-summary-bar"><div class="ca-badge-summary-fill" style="width:${overallPct}%;"></div></div>
          <div class="ca-chip-row-scroll" style="margin-top:11px;">
            <button type="button" class="chip ${badgeFilter === 'all' ? 'active' : ''}" onclick="CONQUISTAS.setBadgeFilter('all')">Todas (${badges.length})</button>
            <button type="button" class="chip ${badgeFilter === 'progress' ? 'active' : ''}" onclick="CONQUISTAS.setBadgeFilter('progress')">Em andamento (${badges.length - unlockedCount})</button>
            <button type="button" class="chip ${badgeFilter === 'unlocked' ? 'active' : ''}" onclick="CONQUISTAS.setBadgeFilter('unlocked')">Desbloqueadas (${unlockedCount})</button>
          </div>
          <div class="ca-badges-grid">
            ${visibleBadges.length
              ? visibleBadges.map((b) => `
                <div class="ca-badge ${b.unlocked ? 'unlocked' : ''}">
                  <div class="ca-badge-icon">${b.icon}</div>
                  <div class="ca-badge-title">${escapeHtml(b.title)}</div>
                  <div class="ca-badge-desc">${escapeHtml(b.desc)}</div>
                  <div class="ca-badge-prog">
                    <div class="ca-badge-pbar"><div class="ca-badge-pfill" style="width:${b.pct}%;"></div></div>
                    <div class="ca-badge-plbl">${b.unlocked ? '✓ Desbloqueada' : `${Math.min(b.cur, b.target)}/${b.target} ${b.unit} (${b.pct}%)`}</div>
                  </div>
                </div>
              `).join('')
              : `<p class="ca-set-desc" style="grid-column:1/-1;padding:10px 0;">Nenhuma conquista nesse filtro ainda.</p>`
            }
          </div>
        </div>
      </div>
    `;
    updateRewardsNavBadge();
  }

  function renderValeModal() {
    if (!valeModalId) { valeBackdrop.classList.remove('open'); return; }
    const v = state.rewards.vales.find((x) => x.id === valeModalId);
    if (!v) { valeModalId = null; valeBackdrop.classList.remove('open'); return; }

    const msg = buildValeRedeemMsg(v);
    const waHref = escapeHtml(getWhatsAppHref(msg));
    const waTarget = isMobileDevice() ? '' : 'target="_blank" rel="noopener"';
    valeBackdrop.classList.add('open');
    valeBackdrop.innerHTML = `
      <div class="ca-modal" role="dialog" aria-modal="true">
        <div style="font-size:2.3rem;line-height:1;">🎁📸</div>
        <h3 style="font-family:var(--font-display);font-size:1.22rem;font-weight:700;color:var(--accent);">Vale liberado!</h3>
        <div style="font-size:1rem;font-weight:700;color:var(--text);">${escapeHtml(v.reward)}</div>
        <div class="ca-msg-preview">${escapeHtml(msg)}</div>
        <p style="font-size:0.78rem;color:var(--text-muted);">Ao resgatar, este vale vai para o <strong>Histórico de vales</strong>. Se o botão verde não abrir direto, use <strong>Compartilhar</strong> ou <strong>Copiar</strong>.</p>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <a class="btn ca-btn-wa" style="text-decoration:none;justify-content:center;" href="${waHref}" ${waTarget} onclick="CONQUISTAS.markRedeemedDelayed('${v.id}')">📲 Abrir no WhatsApp</a>
          <button type="button" class="btn" onclick="CONQUISTAS.nativeShareVale('${v.id}','redeem')">📤 Compartilhar (menu do celular)</button>
          <button type="button" class="btn btn-sm" onclick="CONQUISTAS.copyValeMsg('${v.id}','redeem')">📋 Copiar mensagem</button>
          <button type="button" class="btn" onclick="CONQUISTAS.confirmRedeem('${v.id}')">Só resgatar agora ✓</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="CONQUISTAS.closeRedeemModal()">Cancelar</button>
        </div>
      </div>
    `;
  }

  function renderCreatedValeModal() {
    if (!createdValeModalId) { createdValeBackdrop.classList.remove('open'); return; }
    const v = state.rewards.vales.find((x) => x.id === createdValeModalId);
    if (!v) { createdValeModalId = null; createdValeBackdrop.classList.remove('open'); return; }

    const msg = buildValeCreatedMsg(v);
    const waHref = escapeHtml(getWhatsAppHref(msg));
    const waTarget = isMobileDevice() ? '' : 'target="_blank" rel="noopener"';
    createdValeBackdrop.classList.add('open');
    createdValeBackdrop.innerHTML = `
      <div class="ca-modal" role="dialog" aria-modal="true">
        <div style="font-size:2.2rem;line-height:1;">✨🎁</div>
        <h3 style="font-family:var(--font-display);font-size:1.18rem;font-weight:700;color:var(--text);">Vale criado!</h3>
        <p style="font-size:0.82rem;color:var(--text-muted);">Mande a mensagem no WhatsApp pra ficar combinadinho (ou use Compartilhar / Copiar).</p>
        <div class="ca-msg-preview">${escapeHtml(msg)}</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <a class="btn ca-btn-wa" style="text-decoration:none;justify-content:center;" href="${waHref}" ${waTarget} onclick="setTimeout(() => CONQUISTAS.closeCreatedValeModal(), 350)">📲 Abrir no WhatsApp</a>
          <button type="button" class="btn" onclick="CONQUISTAS.nativeShareVale('${v.id}','created')">📤 Compartilhar (menu do celular)</button>
          <button type="button" class="btn btn-sm" onclick="CONQUISTAS.copyValeMsg('${v.id}','created')">📋 Copiar mensagem</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="CONQUISTAS.closeCreatedValeModal()">Agora não</button>
        </div>
      </div>
    `;
  }

  function renderHistoryModal() {
    if (!historyModalOpen) { historyBackdrop.classList.remove('open'); return; }
    ensureRewardsState();
    const list = state.rewards.vales
      .filter((v) => Boolean(v.redeemedAt))
      .sort((a, b) => (b.redeemedAt || 0) - (a.redeemedAt || 0));

    historyBackdrop.classList.add('open');
    historyBackdrop.innerHTML = `
      <div class="ca-modal" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left;">
          <div>
            <h3 style="font-family:var(--font-display);font-size:1.12rem;font-weight:700;">📜 Histórico de vales</h3>
            <p style="font-size:0.78rem;color:var(--text-muted);">${list.length} resgatado${list.length === 1 ? '' : 's'}</p>
          </div>
          <button type="button" class="icon-btn" style="font-size:1.35rem;" onclick="CONQUISTAS.closeHistoryModal()">&times;</button>
        </div>
        ${list.length
          ? `<div class="ca-hist-list">${list.map((v) => `
              <div class="ca-hist-item">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <strong style="font-size:0.9rem;color:var(--text);">🎁 ${escapeHtml(v.reward)}</strong>
                  <span class="tag" style="font-size:0.68rem;">${new Date(v.redeemedAt).toLocaleDateString('pt-BR')}</span>
                </div>
                <div style="font-size:0.76rem;color:var(--text-secondary);">Meta: ${escapeHtml(v.title)} · ${METRIC_LABELS[v.metric] || v.metric} (${v.target})</div>
                <div class="btn-row" style="gap:6px;margin-top:2px;">
                  <a class="btn btn-sm ca-btn-wa" style="text-decoration:none;" href="${escapeHtml(getWhatsAppHref(buildValeRedeemMsg(v)))}" ${isMobileDevice() ? '' : 'target="_blank" rel="noopener"'}>📲 WhatsApp</a>
                  <button type="button" class="btn btn-sm" onclick="CONQUISTAS.copyValeMsg('${v.id}','redeem')">📋 Copiar</button>
                  <button type="button" class="btn btn-sm" onclick="CONQUISTAS.unredeemVale('${v.id}')">Restaurar</button>
                </div>
              </div>
            `).join('')}</div>`
          : `<p class="ca-set-desc" style="padding:18px 0;">Nenhum vale resgatado ainda. Quando você resgatar um prêmio, ele aparece aqui!</p>`
        }
        <button type="button" class="btn btn-sm" onclick="CONQUISTAS.closeHistoryModal()">Fechar</button>
      </div>
    `;
  }

  function renderCreatedValeModal() {
    if (!createdValeModalId) { createdValeBackdrop.classList.remove('open'); return; }
    const v = state.rewards.vales.find((x) => x.id === createdValeModalId);
    if (!v) { createdValeModalId = null; createdValeBackdrop.classList.remove('open'); return; }

    const msg = buildValeCreatedMsg(v);
    createdValeBackdrop.classList.add('open');
    createdValeBackdrop.innerHTML = `
      <div class="ca-modal" role="dialog" aria-modal="true">
        <div style="font-size:2.2rem;line-height:1;">✨🎁</div>
        <h3 style="font-family:var(--font-display);font-size:1.18rem;font-weight:700;color:var(--text);">Vale criado!</h3>
        <p style="font-size:0.82rem;color:var(--text-muted);">Quer mandar a mensagem no WhatsApp pra ficar combinadinho? É só escolher o destinatário lá.</p>
        <div class="ca-msg-preview">${escapeHtml(msg)}</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button type="button" class="btn ca-btn-wa" onclick="CONQUISTAS.shareValeCreated('${v.id}'); CONQUISTAS.closeCreatedValeModal();">📲 Enviar no WhatsApp</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="CONQUISTAS.closeCreatedValeModal()">Agora não</button>
        </div>
      </div>
    `;
  }

  function renderHistoryModal() {
    if (!historyModalOpen) { historyBackdrop.classList.remove('open'); return; }
    ensureRewardsState();
    const list = state.rewards.vales
      .filter((v) => Boolean(v.redeemedAt))
      .sort((a, b) => (b.redeemedAt || 0) - (a.redeemedAt || 0));

    historyBackdrop.classList.add('open');
    historyBackdrop.innerHTML = `
      <div class="ca-modal" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left;">
          <div>
            <h3 style="font-family:var(--font-display);font-size:1.12rem;font-weight:700;">📜 Histórico de vales</h3>
            <p style="font-size:0.78rem;color:var(--text-muted);">${list.length} resgatado${list.length === 1 ? '' : 's'}</p>
          </div>
          <button type="button" class="icon-btn" style="font-size:1.35rem;" onclick="CONQUISTAS.closeHistoryModal()">&times;</button>
        </div>
        ${list.length
          ? `<div class="ca-hist-list">${list.map((v) => `
              <div class="ca-hist-item">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <strong style="font-size:0.9rem;color:var(--text);">🎁 ${escapeHtml(v.reward)}</strong>
                  <span class="tag" style="font-size:0.68rem;">${new Date(v.redeemedAt).toLocaleDateString('pt-BR')}</span>
                </div>
                <div style="font-size:0.76rem;color:var(--text-secondary);">Meta: ${escapeHtml(v.title)} · ${METRIC_LABELS[v.metric] || v.metric} (${v.target})</div>
                <div class="btn-row" style="gap:6px;margin-top:2px;">
                  <button type="button" class="btn btn-sm ca-btn-wa" onclick="CONQUISTAS.shareValeProof('${v.id}')">📲 Reenviar</button>
                  <button type="button" class="btn btn-sm" onclick="CONQUISTAS.unredeemVale('${v.id}')">Restaurar</button>
                </div>
              </div>
            `).join('')}</div>`
          : `<p class="ca-set-desc" style="padding:18px 0;">Nenhum vale resgatado ainda. Quando você resgatar um prêmio, ele aparece aqui!</p>`
        }
        <button type="button" class="btn btn-sm" onclick="CONQUISTAS.closeHistoryModal()">Fechar</button>
      </div>
    `;
  }

  // ---------- FILTRO DA ABA EVOLUÇÃO (100% LARGURA) ----------
  function findProgressSelect() {
    const panel = document.getElementById('panel-progress');
    if (!panel) return null;
    const selects = Array.from(panel.querySelectorAll('select'));
    for (const s of selects) {
      const opts = Array.from(s.options);
      const matched = opts.filter((o) => EXERCISE_MAP.has(o.value)).length;
      if (matched >= 3 || (matched > 0 && matched >= opts.length - 1)) return s;
    }
    return null;
  }

  function snapshotProgressOptions(sel) {
    if (!sel || sel.dataset.caFiltered === '1') return;
    progPlaceholder = null;
    progAllOptions = [];
    Array.from(sel.options).forEach((o) => {
      if (!o.value) {
        progPlaceholder = { value: '', text: o.textContent };
      } else {
        const ex = EXERCISE_MAP.get(o.value);
        progAllOptions.push({
          value: o.value,
          text: o.textContent,
          category: (ex && ex.category) ? ex.category : 'Outros'
        });
      }
    });
  }

  function getFilteredProgressOptions() {
    const q = normTxt(progFilter.query);
    return progAllOptions.filter((o) => {
      const ex = EXERCISE_MAP.get(o.value);
      const hasHist = Boolean(ex && getHistory(ex.id).length > 0);
      if (progFilter.onlyWithHistory && !hasHist) return false;
      if (progFilter.category && o.category !== progFilter.category) return false;
      if (q && !normTxt(o.text).includes(q) && !normTxt(o.category).includes(q)) return false;
      return true;
    });
  }

  function applyProgressSelectFilter(sel, triggerChangeIfSwitched) {
    if (!sel || !progAllOptions.length) return;
    const prevVal = sel.value;
    const matches = getFilteredProgressOptions();

    sel.dataset.caFiltered = '1';
    sel.innerHTML = '';

    if (matches.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Nenhum exercício encontrado';
      sel.appendChild(opt);
    } else {
      if (progPlaceholder && !progFilter.query && !progFilter.category && !progFilter.onlyWithHistory) {
        const ph = document.createElement('option');
        ph.value = progPlaceholder.value;
        ph.textContent = progPlaceholder.text;
        sel.appendChild(ph);
      }
      matches.forEach((m) => {
        const opt = document.createElement('option');
        opt.value = m.value;
        opt.textContent = m.text;
        sel.appendChild(opt);
      });
      if (matches.some((m) => m.value === prevVal)) {
        sel.value = prevVal;
      } else {
        sel.value = matches[0].value;
        if (triggerChangeIfSwitched) {
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    }

    const cnt = document.getElementById('caProgCount');
    if (cnt) {
      cnt.textContent = `Exibindo ${matches.length} de ${progAllOptions.length} exercícios`;
    }
    const clr = document.getElementById('caProgClear');
    if (clr) {
      const hasAny = Boolean(progFilter.query || progFilter.category || progFilter.onlyWithHistory);
      clr.style.display = hasAny ? 'inline' : 'none';
    }
  }

  function updateProgressChipStates() {
    const box = document.getElementById('caProgFilterBox');
    if (!box) return;
    const histBtn = box.querySelector('[data-prog-hist]');
    if (histBtn) histBtn.classList.toggle('active', progFilter.onlyWithHistory);
    box.querySelectorAll('[data-prog-cat]').forEach((b) => {
      b.classList.toggle('active', b.dataset.progCat === progFilter.category);
    });
  }

  function enhanceProgressFilter() {
    if (isEnhancingProgress) return;
    const panel = document.getElementById('panel-progress');
    if (!panel) return;
    const leftover = document.getElementById('caAchievementsMount');
    if (leftover) leftover.remove();

    const sel = findProgressSelect();
    if (!sel) return;

    isEnhancingProgress = true;
    try {
      snapshotProgressOptions(sel);
      if (!progAllOptions.length) return;

      // Garante que o container pai empilhe em 100% largura (nunca espremido ao lado do select)
      const selField = (sel.parentElement && sel.parentElement !== panel && sel.parentElement.querySelectorAll('select').length === 1 && sel.parentElement.children.length <= 2)
        ? sel.parentElement
        : sel;
      if (selField !== sel) selField.classList.add('ca-prog-sel-wrap');

      const outerContainer = selField.parentElement;
      if (outerContainer && outerContainer !== panel) {
        outerContainer.classList.add('ca-prog-stack');
      }

      const cats = Array.from(new Set(progAllOptions.map((o) => o.category))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
      const withHistList = progAllOptions.filter((o) => {
        const ex = EXERCISE_MAP.get(o.value);
        return Boolean(ex && getHistory(ex.id).length > 0);
      });

      let box = document.getElementById('caProgFilterBox');
      if (!box) {
        box = document.createElement('div');
        box.id = 'caProgFilterBox';
        box.className = 'ca-prog-filter';
        box.innerHTML = `
          <input type="text" id="caProgSearch" class="input" value="${escapeHtml(progFilter.query)}" placeholder="🔎 Buscar exercício por nome ou grupo..." oninput="CONQUISTAS.setProgQuery(this.value)">
          <div class="ca-chip-row-scroll" id="caProgChips"></div>
          <div id="caProgQuickWrap"></div>
          <div class="ca-prog-meta">
            <span id="caProgCount"></span>
            <button type="button" id="caProgClear" class="ca-prog-clear" style="display:none;" onclick="CONQUISTAS.clearProgFilter()">Limpar filtro</button>
          </div>
        `;
        if (selField.parentNode) selField.parentNode.insertBefore(box, selField);
      }

      const chipsEl = box.querySelector('#caProgChips');
      if (chipsEl) {
        chipsEl.innerHTML = `
          <button type="button" class="chip ${progFilter.onlyWithHistory ? 'active' : ''}" data-prog-hist="1" onclick="CONQUISTAS.toggleProgOnlyHistory()">📈 Com carga (${withHistList.length})</button>
          <button type="button" class="chip ${!progFilter.category ? 'active' : ''}" data-prog-cat="" onclick="CONQUISTAS.setProgCat('')">Todos</button>
          ${cats.map((c) => `<button type="button" class="chip ${progFilter.category === c ? 'active' : ''}" data-prog-cat="${escapeHtml(c)}" onclick="CONQUISTAS.setProgCat('${escapeHtml(c.replace(/'/g, "\\'"))}')">${escapeHtml(c)}</button>`).join('')}
        `;
      }

      const quickWrap = box.querySelector('#caProgQuickWrap');
      if (quickWrap) {
        if (withHistList.length > 0) {
          quickWrap.innerHTML = `
            <div class="ca-prog-quick">
              <span class="ca-prog-quick-lbl">Atalho rápido (já têm carga):</span>
              <div class="ca-chip-row-scroll">
                ${withHistList.slice(0, 15).map((o) => `<button type="button" class="chip ${sel.value === o.value ? 'active' : ''}" onclick="CONQUISTAS.pickProgExercise('${o.value}')">${escapeHtml(o.text)}</button>`).join('')}
              </div>
            </div>
          `;
        } else {
          quickWrap.innerHTML = '';
        }
      }

      applyProgressSelectFilter(sel, false);
    } finally {
      isEnhancingProgress = false;
    }
  }

  // ---------- MONTAR (#panel-builder): GAVETAS POR GRUPO + SELECIONADOS DISTINTOS ----------
  function findBuilderSelectedList(panel) {
    const labels = Array.from(panel.querySelectorAll('h2,h3,h4,strong,label,.label,span,div'))
      .filter((el) => {
        if (el.closest('#caBuilderBack') || el.closest('#caBuilderJump')) return false;
        const t = (el.textContent || '').trim();
        return t.length > 0 && t.length <= 42 && /selecionad/i.test(t) && el.children.length <= 2;
      });

    for (const lbl of labels) {
      let node = lbl;
      for (let depth = 0; depth < 3 && node && node !== panel; depth++) {
        const next = node.nextElementSibling;
        if (next && !next.matches('h1,h2,h3,h4,button,input,select')) {
          if (/list|items|rows|sel|chosen|ex/i.test(`${next.id} ${next.className}`) || next.children.length > 0) {
            return next;
          }
        }
        node = node.parentElement;
      }
    }
    const byAttr = panel.querySelector('[id*="selected" i]:not(button):not(input), [class*="selected-list" i], [class*="selected-ex" i]');
    if (byAttr && !byAttr.matches('button,input,span,p')) return byAttr;
    return null;
  }

  function findBuilderCatalog(panel, selList) {
    const exNamesNorm = EXERCISES.map((e) => normTxt(e.name)).filter((n) => n.length >= 4);
    let bestEl = null;
    let bestScore = Infinity;

    Array.from(panel.querySelectorAll('div, ul, section')).forEach((el) => {
      if (el.closest('#caBuilderBack') || el.closest('#caBuilderJump')) return;
      if (selList && (el === selList || el.contains(selList) || selList.contains(el))) return;
      const kids = Array.from(el.children);
      if (kids.length < 3) return;
      let exHits = 0;
      for (const ch of kids) {
        const txt = normTxt(ch.textContent || '');
        if (!txt || txt.length > 200) continue;
        if (exNamesNorm.some((nm) => txt.includes(nm))) exHits++;
      }
      if (exHits >= 3 && el.querySelectorAll('*').length < bestScore) {
        bestScore = el.querySelectorAll('*').length;
        bestEl = el;
      }
    });
    return bestEl;
  }

  function isActualSelectedItem(el) {
    if (!el || el.matches('h1,h2,h3,h4,h5,h6,p,em,hr,script,style,.cal-subhead,.section-head')) return false;
    const t = (el.textContent || '').trim();
    if (!t) return false;
    if (/nenhum exerc[ií]cio|toque para adicionar|lista vazia|comece adicionando/i.test(t) && !el.querySelector('input,button,select')) {
      return false;
    }
    return true;
  }

  function scheduleEnhanceBuilder() {
    if (builderRaf) return;
    builderRaf = requestAnimationFrame(() => {
      builderRaf = null;
      enhanceBuilder();
    });
  }

  const builderObs = new MutationObserver(() => {
    if (!isEnhancingBuilder) scheduleEnhanceBuilder();
  });

  function enhanceBuilder() {
    const panel = document.getElementById('panel-builder');
    if (!panel || isEnhancingBuilder) return;

    isEnhancingBuilder = true;
    builderObs.disconnect();

    try {
      const selList = findBuilderSelectedList(panel);
      const catEl = findBuilderCatalog(panel, selList);

      // 1) Diferencia bem cada exercício dentro de "Selecionados"
      let selCount = 0;
      if (selList) {
        selList.classList.add('ca-sel-list');
        Array.from(selList.children).forEach((ch) => {
          if (isActualSelectedItem(ch)) {
            selCount++;
            ch.classList.add('ca-sel-item');
            ch.setAttribute('data-sel-idx', String(selCount));
          } else {
            ch.classList.remove('ca-sel-item');
            ch.removeAttribute('data-sel-idx');
          }
        });
      }

      // 2) Organiza catálogo de exercícios em gavetas retráteis (Accordion por grupo muscular)
      if (catEl) {
        const parentCard = catEl.parentElement;
        let hasSearch = false;
        let activeChipTxt = 'todos';

        if (parentCard) {
          Array.from(parentCard.children).forEach((sib) => {
            if (sib === catEl) return;
            const chipsInside = sib.querySelectorAll('.chip, button');
            if (chipsInside.length >= 4 && !sib.querySelector('input, select')) {
              sib.classList.add('ca-chip-row-scroll');
            }
          });
          const searchInp = parentCard.querySelector('input[type="text"], input[type="search"], input:not([type])');
          hasSearch = Boolean(searchInp && searchInp.value.trim().length > 0);
          const activeChip = Array.from(parentCard.querySelectorAll('.chip.active, button.active'))
            .find((b) => !b.closest('#caBuilderJump'));
          if (activeChip) activeChipTxt = normTxt(activeChip.textContent || '');
        }

        const isFiltered = hasSearch || (activeChipTxt && activeChipTxt !== 'todos');

        // Agrupa os filhos diretos do catálogo em { headerEl, groupKey, rows }
        const sections = [];
        let curSec = null;
        Array.from(catEl.children).forEach((ch) => {
          const hasCheck = Boolean(ch.querySelector('input[type="checkbox"]'));
          const hasHelp = Boolean(ch.querySelector('.help-btn'));
          const clone = ch.cloneNode(true);
          clone.querySelectorAll('.ca-acc-meta').forEach((m) => m.remove());
          const rawLabel = (clone.textContent || '').trim();

          if (!hasCheck && !hasHelp && rawLabel.length > 0 && rawLabel.length <= 45) {
            const gKey = normTxt(rawLabel.replace(/\(\d+\)/g, '').trim()) || rawLabel;
            curSec = { headerEl: ch, groupKey: gKey, rows: [] };
            sections.push(curSec);
          } else if (curSec) {
            curSec.rows.push(ch);
          }
        });

        sections.forEach((sec) => {
          let checkedInGroup = 0;
          sec.rows.forEach((r) => {
            const cb = r.querySelector('input[type="checkbox"]');
            const isChecked = Boolean(cb && cb.checked);
            if (isChecked) checkedInGroup++;
            r.classList.toggle('ca-cat-checked', isChecked);
          });

          const isOpen = isFiltered || builderForceAllOpen || builderOpenGroups.has(sec.groupKey);

          sec.headerEl.classList.add('ca-acc-head');
          sec.headerEl.classList.toggle('open', isOpen);
          sec.headerEl.classList.toggle('has-sel', checkedInGroup > 0);
          sec.headerEl.dataset.caGroup = sec.groupKey;

          let meta = sec.headerEl.querySelector('.ca-acc-meta');
          if (!meta) {
            meta = document.createElement('span');
            meta.className = 'ca-acc-meta';
            sec.headerEl.appendChild(meta);
          }
          const nextMetaHtml = `${checkedInGroup > 0 ? `<span class="ca-acc-sel-pill">${checkedInGroup} ✓</span>` : ''}<span class="ca-acc-arrow">${isOpen ? '▾' : '▸'}</span>`;
          if (meta.innerHTML !== nextMetaHtml) meta.innerHTML = nextMetaHtml;

          if (!sec.headerEl.dataset.caBound) {
            sec.headerEl.dataset.caBound = '1';
            sec.headerEl.addEventListener('click', () => {
              const g = sec.headerEl.dataset.caGroup;
              if (builderForceAllOpen) {
                builderForceAllOpen = false;
                sections.forEach((s) => {
                  if (s.groupKey !== g) builderOpenGroups.add(s.groupKey);
                });
              } else if (builderOpenGroups.has(g)) {
                builderOpenGroups.delete(g);
              } else {
                builderOpenGroups.add(g);
              }
              enhanceBuilder();
            });
          }

          sec.rows.forEach((r) => {
            r.style.display = isOpen ? '' : 'none';
          });
        });
      }

      // 3) Barra fixa no topo do editor para navegar rápido
      let jump = document.getElementById('caBuilderJump');
      if (!jump) {
        jump = document.createElement('div');
        jump.id = 'caBuilderJump';
        jump.className = 'ca-builder-jump';
        const backBar = document.getElementById('caBuilderBack');
        if (backBar && backBar.nextSibling) panel.insertBefore(jump, backBar.nextSibling);
        else panel.insertBefore(jump, panel.firstChild);
      }
      const nextJumpHtml = `
        <button type="button" class="ca-jump-pill" onclick="CONQUISTAS.builderJumpTo('catalog')">➕ Grupos</button>
        <button type="button" class="ca-jump-pill" onclick="CONQUISTAS.builderJumpTo('selected')">✓ Selecionados (${selCount})</button>
        <button type="button" class="ca-jump-pill ${builderForceAllOpen ? 'active' : ''}" onclick="CONQUISTAS.toggleBuilderAllGroups()">${builderForceAllOpen ? '▾ Fechar grupos' : '▸ Abrir todos'}</button>
      `;
      if (jump.innerHTML !== nextJumpHtml) jump.innerHTML = nextJumpHtml;
    } finally {
      isEnhancingBuilder = false;
      builderObs.observe(panel, { childList: true, subtree: true });
    }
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
    if (navigator.share) {
      try {
        const file = new File([text], 'backup-treinos.txt', { type: 'text/plain' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: 'Backup - Planejamento de Academia', text: 'Meu backup de treinos', files: [file] });
          markBackupDone();
          return;
        }
        await navigator.share({ title: 'Backup - Planejamento de Academia', text });
        markBackupDone();
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    markBackupDone();
    const encoded = encodeURIComponent(text);
    if (encoded.length <= 2800) {
      openWhatsAppText(text);
      showToast('Abrindo WhatsApp...');
    } else {
      await copyMessageText(text);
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
            <div class="ca-guide-step"><strong>1. Montar</strong><span>Abra os grupos musculares em <em>Treinos</em> e monte a <em>Semana</em>.</span></div>
            <div class="ca-guide-step"><strong>2. Treinar</strong><span>Toque em <em>Começar treino</em> pra fazer 1 exercício por vez.</span></div>
            <div class="ca-guide-step"><strong>3. Evolução</strong><span>Filtre por grupo ou exercícios com carga para ver o gráfico.</span></div>
            <div class="ca-guide-step"><strong>4. Conquistas</strong><span>Acompanhe medalhas, vales (com foto!) e histórico.</span></div>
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
          <p class="ca-set-desc">Cole o link do Spotify ou YouTube Music. Vai aparecer um botão direto dentro da aba <strong>Treinar</strong> para abrir sua música com 1 toque enquanto descansa.</p>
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
            ${state.rewards.vales.length
              ? state.rewards.vales.map((v) => `
                <div class="ca-item-row">
                  <div style="flex:1;min-width:150px;">
                    <strong>${escapeHtml(v.title)}</strong> — ${escapeHtml(v.reward)}
                    <div style="font-size:0.73rem;color:var(--text-muted);">${METRIC_LABELS[v.metric] || v.metric}: meta ${v.target}${v.redeemedAt ? ' · Resgatado (no histórico)' : ''}</div>
                  </div>
                  <div class="btn-row" style="gap:5px;">
                   <a class="btn btn-sm ca-btn-wa" style="text-decoration:none;" href="${escapeHtml(getWhatsAppHref(buildValeCreatedMsg(v)))}" ${isMobileDevice() ? '' : 'target="_blank" rel="noopener"'}>📲 WhatsApp</a>
                    <button type="button" class="btn btn-sm btn-ghost" style="color:var(--danger);" onclick="CONQUISTAS.deleteVale('${v.id}')">Excluir</button>
                  </div>
                </div>
              `).join('')
              : `<p class="ca-set-desc">Nenhum vale criado ainda.</p>`
            }
          </div>
          <div class="ca-form-grid">
            <input type="text" id="caValeTitle" class="input" placeholder="Título (ex.: 10 treinos)" maxlength="38">
            <input type="text" id="caValeReward" class="input" placeholder="Prêmio (ex.: Vale sorvete)" maxlength="90">
            <select id="caValeMetric" class="select">
              ${Object.entries(METRIC_LABELS).map(([k, lbl]) => `<option value="${k}">${lbl}</option>`).join('')}
            </select>
            <input type="number" id="caValeTarget" class="input" min="1" max="365" value="10" placeholder="Meta">
          </div>
          <div class="btn-row" style="flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-primary" onclick="CONQUISTAS.addVale()">+ Criar vale</button>
            <button type="button" class="btn btn-sm" onclick="switchTab('rewards')">Ver Conquistas & Vales</button>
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
      text: 'Na aba Montar, toque nos grupos musculares (Peito, Costas, Pernas...) para abrir e escolher exercícios sem rolagem infinita, e monte os dias em Semana.'
    },
    {
      icon: '🏋️',
      title: '2. Na academia, use Treinar',
      text: 'Use a faixa de dias no topo, toque em Começar treino (1 exercício por vez), ajuste a carga nos botões − / + e troque se o aparelho estiver ocupado.'
    },
    {
      icon: '📈',
      title: '3. Evolução com filtro',
      text: 'Na aba Evolução, busque por nome, filtre por grupo muscular ou toque direto nos exercícios que já têm carga registrada.'
    },
    {
      icon: '🏆',
      title: '4. Conquistas & Vales',
      text: `Acompanhe o progresso das medalhas e resgate vales na aba Conquistas (regra oficial: ${PHOTO_RULE}). Resgatados vão direto para o Histórico!`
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
    if (tab === 'settings' || tab === 'rewards') {
      document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      const p = document.getElementById(tab === 'settings' ? 'panel-settings' : 'panel-rewards');
      if (p) p.classList.add('active');
      const tb = document.getElementById('temaNavBtn');
      if (tb) tb.classList.remove('active');
      try { activeTab = tab; } catch { /* ignore */ }
      updateNavUI(tab);
      if (tab === 'settings') renderSettingsPanel();
      else renderRewardsPanel();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (tab === 'workouts' || tab === 'calendar') lastBuildSubTab = tab;
    prevSwitchTab(tab);
    updateNavUI(tab);
    if (tab === 'progress') setTimeout(enhanceProgressFilter, 0);
    if (tab === 'builder') {
      builderOpenGroups.clear();
      builderForceAllOpen = false;
      setTimeout(enhanceBuilder, 0);
    }
  };

  const prevRenderProgress = window.renderProgress;
  window.renderProgress = function () {
    prevRenderProgress();
    setTimeout(enhanceProgressFilter, 0);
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
        if (p.length >= 6 && p[1] !== 'v_minion' && p[4] !== 'minion') {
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
    updateRewardsNavBadge();
    if (activeTab === 'rewards') renderRewardsPanel();
    if (activeTab === 'settings') renderSettingsPanel();
  };

  // ---------- API PÚBLICA ----------
  window.CONQUISTAS = {
    checkNewUnlocks,
    renderRewardsPanel,
    renderAchievementsSection: renderRewardsPanel,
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
      showToast('Playlist salva! Botão adicionado na aba Treinar.');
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

    // Vales & WhatsApp
    addVale() {
      const title = document.getElementById('caValeTitle')?.value.trim();
      const reward = document.getElementById('caValeReward')?.value.trim();
      const metric = document.getElementById('caValeMetric')?.value || 'month_workouts';
      const target = Math.max(1, parseInt(document.getElementById('caValeTarget')?.value, 10) || 1);
      if (!title || !reward) { showToast('Preencha o título e o prêmio.'); return; }
      const newVale = { id: `v_${Date.now()}`, title, reward, metric, target, redeemedAt: null };
      state.rewards.vales.push(newVale);
      persist();
      updateRewardsNavBadge();
      renderSettingsPanel();
      createdValeModalId = newVale.id;
      renderCreatedValeModal();
    },
    closeCreatedValeModal() {
      createdValeModalId = null;
      createdValeBackdrop.classList.remove('open');
    },
    shareValeCreated(id) {
      const v = state.rewards.vales.find((x) => x.id === id);
      if (!v) return;
      openWhatsAppText(buildValeCreatedMsg(v));
    },
    deleteVale(id) {
      state.rewards.vales = state.rewards.vales.filter((v) => v.id !== id);
      persist();
      updateRewardsNavBadge();
      renderSettingsPanel();
      if (activeTab === 'rewards') renderRewardsPanel();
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
      renderRewardsPanel();
      showToast('Resgatado! Movido para o Histórico de vales.');
    },
   markRedeemedDelayed(id) {
      setTimeout(() => {
        const v = state.rewards.vales.find((x) => x.id === id);
        if (!v || v.redeemedAt) return;
        v.redeemedAt = Date.now();
        persist();
        valeModalId = null;
        valeBackdrop.classList.remove('open');
        renderRewardsPanel();
        showToast('Vale movido para o Histórico!');
      }, 350);
    },
    redeemAndShare(id) {
      const v = state.rewards.vales.find((x) => x.id === id);
      if (!v) return;
      openWhatsAppText(buildValeRedeemMsg(v));
      window.CONQUISTAS.markRedeemedDelayed(id);
    },
    async nativeShareVale(id, mode) {
      const v = state.rewards.vales.find((x) => x.id === id);
      if (!v) return;
      const msg = mode === 'created' ? buildValeCreatedMsg(v) : buildValeRedeemMsg(v);
      if (navigator.share) {
        try {
          await navigator.share({ title: 'Vale - Planejamento de Academia', text: msg });
          if (mode === 'redeem' && !v.redeemedAt) window.CONQUISTAS.confirmRedeem(id);
          return;
        } catch (e) {
          if (e && e.name === 'AbortError') return;
        }
      }
      openWhatsAppText(msg);
      if (mode === 'redeem') window.CONQUISTAS.markRedeemedDelayed(id);
    },
    copyValeMsg(id, mode) {
      const v = state.rewards.vales.find((x) => x.id === id);
      if (!v) return;
      const msg = mode === 'created' ? buildValeCreatedMsg(v) : buildValeRedeemMsg(v);
      copyMessageText(msg);
    },
    shareValeProof(id) {
      const v = state.rewards.vales.find((x) => x.id === id);
      if (!v) return;
      openWhatsAppText(buildValeRedeemMsg(v));
    },
    openHistoryModal() { historyModalOpen = true; renderHistoryModal(); },
    closeHistoryModal() { historyModalOpen = false; historyBackdrop.classList.remove('open'); },
    unredeemVale(id) {
      const v = state.rewards.vales.find((x) => x.id === id);
      if (!v) return;
      v.redeemedAt = null;
      persist();
      renderRewardsPanel();
      if (historyModalOpen) renderHistoryModal();
      showToast('Vale restaurado para a lista disponível.');
    },
    setBadgeFilter(f) {
      badgeFilter = f;
      renderRewardsPanel();
    },

    // Filtro da aba Evolução
    setProgQuery(val) {
      progFilter.query = val;
      const sel = findProgressSelect();
      if (sel) applyProgressSelectFilter(sel, true);
    },
    setProgCat(cat) {
      progFilter.category = progFilter.category === cat ? '' : cat;
      updateProgressChipStates();
      const sel = findProgressSelect();
      if (sel) applyProgressSelectFilter(sel, true);
    },
    toggleProgOnlyHistory() {
      progFilter.onlyWithHistory = !progFilter.onlyWithHistory;
      updateProgressChipStates();
      const sel = findProgressSelect();
      if (sel) applyProgressSelectFilter(sel, true);
    },
    pickProgExercise(exId) {
      progFilter.query = '';
      progFilter.category = '';
      progFilter.onlyWithHistory = false;
      const inp = document.getElementById('caProgSearch');
      if (inp) inp.value = '';
      updateProgressChipStates();
      const sel = findProgressSelect();
      if (sel) {
        applyProgressSelectFilter(sel, false);
        sel.value = exId;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        enhanceProgressFilter();
      }
    },
    clearProgFilter() {
      progFilter.query = '';
      progFilter.category = '';
      progFilter.onlyWithHistory = false;
      const inp = document.getElementById('caProgSearch');
      if (inp) inp.value = '';
      updateProgressChipStates();
      const sel = findProgressSelect();
      if (sel) applyProgressSelectFilter(sel, true);
    },

    // Montar (#panel-builder): saltos & gavetas
    builderJumpTo(target) {
      const panel = document.getElementById('panel-builder');
      if (!panel) return;
      const selList = findBuilderSelectedList(panel);
      const catEl = findBuilderCatalog(panel, selList);
      const el = target === 'selected' ? selList : catEl;
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    },
    toggleBuilderAllGroups() {
      builderForceAllOpen = !builderForceAllOpen;
      if (!builderForceAllOpen) builderOpenGroups.clear();
      enhanceBuilder();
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
  createdValeBackdrop.addEventListener('click', (e) => { if (e.target === createdValeBackdrop) window.CONQUISTAS.closeCreatedValeModal(); });
  historyBackdrop.addEventListener('click', (e) => { if (e.target === historyBackdrop) window.CONQUISTAS.closeHistoryModal(); });
  tourBackdrop.addEventListener('click', (e) => { if (e.target === tourBackdrop) window.CONQUISTAS.closeTour(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (historyBackdrop.classList.contains('open')) window.CONQUISTAS.closeHistoryModal();
    else if (createdValeBackdrop.classList.contains('open')) window.CONQUISTAS.closeCreatedValeModal();
    else if (valeBackdrop.classList.contains('open')) window.CONQUISTAS.closeRedeemModal();
    else if (tourBackdrop.classList.contains('open')) window.CONQUISTAS.closeTour();
  });

  // ---------- INICIALIZAÇÃO ----------
  ensureRewardsState();
  updateNavUI(typeof activeTab !== 'undefined' ? activeTab : 'today');
  if (typeof activeTab !== 'undefined' && activeTab === 'rewards') renderRewardsPanel();
  if (typeof activeTab !== 'undefined' && activeTab === 'progress') setTimeout(enhanceProgressFilter, 0);
  if (builderPanel) {
    builderObs.observe(builderPanel, { childList: true, subtree: true });
    if (typeof activeTab !== 'undefined' && activeTab === 'builder') setTimeout(enhanceBuilder, 0);
  }
  try {
    if (!localStorage.getItem(TOUR_KEY)) {
      setTimeout(() => window.CONQUISTAS.openTour(0), 500);
    }
  } catch { /* ignore */ }
})();
