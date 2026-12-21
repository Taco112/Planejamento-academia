/* Planejamento de Academia — Tema Bonitinho + Easter Egg do Minion */
(function () {
  'use strict';

  // Fonte arredondada e leve (com fallback automático se estiver offline)
  const fontLink = document.createElement('link');
  fontLink.rel = 'stylesheet';
  fontLink.href =
    'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Quicksand:wght@600;700&display=swap';
  document.head.appendChild(fontLink);

  // ---------- ESTILOS DO TEMA + EASTER EGG ----------
  const style = document.createElement('style');
  style.textContent = `
    :root {
      --bg: #fcf8fa;
      --surface: #ffffff;
      --surface-subtle: #f7eef3;
      --border: #efe2e9;
      --border-strong: #e2ccd8;
      --text: #2a1d26;
      --text-secondary: #5e4b58;
      --text-muted: #8a7382;
      --accent: #c23b70;
      --accent-soft: #fdf0f5;
      --accent-hover: #a82f5f;
      --danger: #d13852;
      --danger-soft: #fff1f3;
      --danger-border: #fecdd6;
      --success: #15945c;
      --success-soft: #eefbf5;
      --success-border: #b6ebd2;
      --warn: #b45d0e;
      --warn-soft: #fff8eb;
      --warn-border: #fde3ae;
      --radius: 16px;
      --radius-sm: 11px;
      --shadow-sm: 0 3px 14px rgba(130, 42, 82, 0.055), 0 1px 2px rgba(42, 29, 38, 0.03);
      --shadow-lg: 0 24px 60px rgba(96, 26, 62, 0.18);
    }

    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background-color: var(--bg);
      background-image:
        radial-gradient(ellipse 680px 420px at 8% 0%, rgba(251, 207, 232, 0.42), transparent 68%),
        radial-gradient(ellipse 560px 420px at 96% 18%, rgba(221, 214, 254, 0.38), transparent 70%),
        radial-gradient(ellipse 600px 380px at 50% 100%, rgba(254, 215, 226, 0.28), transparent 70%);
      background-attachment: fixed;
    }

    h1, h2, h3, .workout-title, .hoje-workout-title, .split-title, .stat-value {
      font-family: 'Quicksand', 'Plus Jakarta Sans', system-ui, sans-serif;
    }

    /* Cabeçalho com leve transparência */
    .header {
      background: rgba(255, 252, 254, 0.84);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid rgba(226, 204, 216, 0.72);
    }

    .brand h1 {
      font-size: 1.18rem;
      font-weight: 700;
      color: var(--text);
    }

    .brand span {
      color: var(--accent);
      background: var(--accent-soft);
      border: 1px solid #f7cfe0;
      padding: 1px 8px;
      border-radius: 999px;
      font-size: 0.7rem;
      font-weight: 600;
    }

    .tabs {
      background: rgba(244, 232, 238, 0.85);
      border-radius: 12px;
      padding: 3.5px;
    }

    .tab-btn {
      border-radius: 9px;
      font-weight: 600;
    }

    .tab-btn.active {
      color: var(--accent);
      box-shadow: 0 2px 8px rgba(130, 42, 82, 0.09);
    }

    .tab-btn.active .tab-count {
      background: var(--accent);
      color: #fff;
    }

    /* Espaço extra embaixo pro Minion não cobrir botões */
    .main {
      padding-bottom: 112px;
    }

    /* Transição suave ao trocar de aba */
    @keyframes temaFadeUp {
      from { opacity: 0; transform: translateY(7px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .panel.active {
      animation: temaFadeUp 0.24s cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Cards & Botões mais macios */
    .card, .stat-card, .day-card {
      border-color: var(--border);
      box-shadow: var(--shadow-sm);
    }

    .empty {
      background: rgba(255, 255, 255, 0.72);
      border-color: var(--border-strong);
      border-radius: 18px;
    }

    .btn {
      border-radius: 11px;
      font-weight: 600;
      transition: transform 0.12s ease, background 0.15s, border-color 0.15s, box-shadow 0.15s;
    }
    .btn:active { transform: scale(0.97); }

    .btn-primary {
      background: linear-gradient(135deg, #c23b70 0%, #db588d 100%);
      border-color: transparent;
      color: #fff;
      box-shadow: 0 4px 12px rgba(194, 59, 112, 0.22);
    }
    .btn-primary:hover {
      background: linear-gradient(135deg, #aa2f60 0%, #c8467b 100%);
      border-color: transparent;
      box-shadow: 0 6px 16px rgba(194, 59, 112, 0.28);
    }

    .btn-accent {
      background: linear-gradient(135deg, #c23b70 0%, #d4558b 100%);
      border-color: transparent;
    }
    .btn-accent:hover {
      background: linear-gradient(135deg, #aa2f60 0%, #bf4378 100%);
      border-color: transparent;
    }

    .input:focus, .select:focus, .textarea:focus, .sel-note-input:focus, .weight-group:focus-within {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(194, 59, 112, 0.13);
    }

    .chip.active {
      background: var(--accent);
      border-color: var(--accent);
      color: #fff;
      box-shadow: 0 2px 8px rgba(194, 59, 112, 0.2);
    }

    .save-load-btn.dirty {
      background: var(--accent);
      border-color: var(--accent);
    }

    .help-btn {
      border-color: #e9cddb;
      color: var(--accent);
      background: #fff9fc;
    }
    .help-btn:hover {
      background: var(--accent-soft);
      border-color: var(--accent);
    }

    .sp-dot.on {
      background: var(--accent);
      color: #fff;
    }

    .hoje-cell.is-selected {
      border-color: var(--accent);
      box-shadow: 0 0 0 1.5px var(--accent);
    }

    .hoje-date-label {
      color: var(--accent);
    }

    .hoje-stat-pill {
      background: rgba(255, 255, 255, 0.88);
    }

    .toast {
      background: #382332;
      bottom: 88px;
      box-shadow: 0 12px 30px rgba(42, 29, 38, 0.24);
    }

    /* Acompanha o tom novo no gráfico SVG de evolução */
    #progressContent svg path[stroke="#2563eb"],
    #progressContent svg circle[stroke="#2563eb"] {
      stroke: var(--accent);
    }
    #progressContent svg stop[stop-color="#2563eb"] {
      stop-color: var(--accent);
    }

    .modal {
      border-radius: 20px;
      border-color: var(--border);
    }

    /* ---------- EASTER EGG: MINION NO CANTO ---------- */
    .ee-wrap {
      position: fixed;
      right: 14px;
      bottom: 12px;
      z-index: 45;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      pointer-events: none;
    }

    .ee-bubble {
      pointer-events: none;
      position: relative;
      background: #ffffff;
      color: var(--text);
      border: 1.5px solid #f2cadc;
      border-radius: 14px;
      padding: 6px 13px;
      font-family: 'Quicksand', system-ui, sans-serif;
      font-size: 0.92rem;
      font-weight: 700;
      box-shadow: 0 8px 22px rgba(130, 42, 82, 0.14);
      margin-bottom: 6px;
      margin-right: 4px;
      opacity: 0;
      transform: translateY(8px) scale(0.86);
      transform-origin: bottom right;
      transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
      white-space: nowrap;
    }

    .ee-bubble.show {
      opacity: 1;
      transform: translateY(0) scale(1);
    }

    .ee-bubble::after {
      content: '';
      position: absolute;
      right: 16px;
      bottom: -6px;
      width: 10px;
      height: 10px;
      background: #ffffff;
      border-right: 1.5px solid #f2cadc;
      border-bottom: 1.5px solid #f2cadc;
      transform: rotate(45deg);
    }

    .ee-btn {
      pointer-events: auto;
      border: none;
      background: transparent;
      cursor: pointer;
      padding: 2px;
      width: 54px;
      height: 70px;
      display: flex;
      align-items: center;
      justify-content: center;
      filter: drop-shadow(0 5px 10px rgba(42, 29, 38, 0.16));
      transition: transform 0.18s ease, opacity 0.2s ease;
      opacity: 0.92;
      -webkit-tap-highlight-color: transparent;
      outline: none;
    }

    .ee-btn:hover {
      opacity: 1;
      transform: translateY(-3px) scale(1.05);
    }

    .ee-btn:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
      border-radius: 14px;
    }

    @keyframes eeBounce {
      0% { transform: translateY(0) scale(1); }
      28% { transform: translateY(-10px) scale(1.08, 0.94); }
      55% { transform: translateY(0) scale(0.96, 1.05); }
      78% { transform: translateY(-4px) scale(1.02); }
      100% { transform: translateY(0) scale(1); }
    }
    .ee-btn.bounce {
      animation: eeBounce 0.52s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    @keyframes eeWave {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: rotate(-28deg); }
      55% { transform: rotate(10deg); }
      80% { transform: rotate(-20deg); }
    }
    .ee-btn.wave .mn-arm-r {
      transform-origin: 62px 54px;
      animation: eeWave 0.65s ease;
    }

    @keyframes eeBlink {
      0%, 92%, 100% { transform: scaleY(0); }
      95% { transform: scaleY(1); }
    }
    .mn-lid {
      transform-origin: center 27px;
      animation: eeBlink 4.8s infinite;
    }

    .mn-mouth-papoi, .mn-mouth-banana { display: none; }
    .ee-btn[data-mood="papoi"] .mn-mouth-idle { display: none; }
    .ee-btn[data-mood="papoi"] .mn-mouth-papoi { display: block; }
    .ee-btn[data-mood="banana"] .mn-mouth-idle { display: none; }
    .ee-btn[data-mood="banana"] .mn-mouth-banana { display: block; }

    /* ---------- MODAL FOFO DO 3º CLIQUE ---------- */
    .ee-modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(58, 30, 48, 0.48);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 18px;
      z-index: 95;
    }
    .ee-modal-backdrop.open { display: flex; }

    @keyframes eePopIn {
      from { opacity: 0; transform: scale(0.84) translateY(14px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }

    .ee-modal {
      position: relative;
      overflow: hidden;
      width: 100%;
      max-width: 390px;
      background: linear-gradient(180deg, #fff5f9 0%, #ffffff 48%, #fffdf5 100%);
      border: 1.5px solid #f4c8dc;
      border-radius: 26px;
      padding: 28px 24px 24px;
      text-align: center;
      box-shadow: 0 28px 70px rgba(107, 25, 68, 0.28);
      animation: eePopIn 0.34s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .ee-hearts-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
    }

    @keyframes eeFloatHeart {
      0% { transform: translateY(20px) scale(0.6) rotate(0deg); opacity: 0; }
      20% { opacity: 0.85; }
      100% { transform: translateY(-290px) scale(1.15) rotate(22deg); opacity: 0; }
    }

    .ee-heart {
      position: absolute;
      bottom: 8px;
      font-size: 1.15rem;
      opacity: 0;
      animation: eeFloatHeart 2.8s ease-out forwards;
    }

    .ee-modal-mascot {
      position: relative;
      z-index: 1;
      width: 82px;
      height: 104px;
      margin: 0 auto 10px;
      filter: drop-shadow(0 8px 14px rgba(42, 29, 38, 0.14));
    }

    .ee-modal-title {
      position: relative;
      z-index: 1;
      font-family: 'Quicksand', sans-serif;
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--accent);
      margin-bottom: 10px;
    }

    .ee-modal-msg {
      position: relative;
      z-index: 1;
      font-family: 'Quicksand', 'Plus Jakarta Sans', sans-serif;
      font-size: 1.12rem;
      font-weight: 700;
      line-height: 1.5;
      color: var(--text);
      margin-bottom: 20px;
    }

    .ee-modal-btn {
      position: relative;
      z-index: 1;
      min-width: 150px;
      padding: 10px 22px;
      border-radius: 999px;
      font-size: 0.92rem;
    }

    @media (max-width: 600px) {
      .ee-wrap { right: 8px; bottom: 8px; }
      .ee-btn { width: 46px; height: 60px; }
      .toast { bottom: 78px; }
    }
  `;
  document.head.appendChild(style);

  // ---------- SVG DO MINION ----------
  function minionSvg(clipId, withHeart) {
    return `
      <svg viewBox="0 0 80 104" width="100%" height="100%" aria-hidden="true">
        <defs>
          <clipPath id="${clipId}">
            <rect x="16" y="14" width="48" height="68" rx="24"/>
          </clipPath>
        </defs>

        <!-- Cabelinhos -->
        <path d="M 35 15 Q 32 7 29 9" fill="none" stroke="#27272a" stroke-width="2" stroke-linecap="round"/>
        <path d="M 40 14 Q 40 4 42 5" fill="none" stroke="#27272a" stroke-width="2" stroke-linecap="round"/>
        <path d="M 45 15 Q 49 7 52 9" fill="none" stroke="#27272a" stroke-width="2" stroke-linecap="round"/>

        <!-- Braço esquerdo -->
        <path d="M 18 54 Q 8 61 12 69" fill="none" stroke="#facc15" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="12" cy="70" r="4.2" fill="#27272a"/>

        <!-- Braço direito (acena) -->
        <g class="mn-arm-r">
          <path d="M 62 54 Q 72 60 68 68" fill="none" stroke="#facc15" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="68" cy="69" r="4.2" fill="#27272a"/>
        </g>

        <!-- Perninhas e botas -->
        <rect x="29" y="79" width="8" height="12" fill="#2563eb"/>
        <rect x="43" y="79" width="8" height="12" fill="#2563eb"/>
        <rect x="23" y="89" width="15" height="7" rx="3.5" fill="#18181b"/>
        <rect x="42" y="89" width="15" height="7" rx="3.5" fill="#18181b"/>

        <!-- Corpo amarelo -->
        <rect x="16" y="14" width="48" height="68" rx="24" fill="#fde047" stroke="#eab308" stroke-width="1.4"/>

        <!-- Detalhes dentro da silhueta -->
        <g clip-path="url(#${clipId})">
          <!-- Brilho suave -->
          <ellipse cx="32" cy="21" rx="14" ry="5" fill="#fef9c3" opacity="0.7"/>

          <!-- Macacão jeans -->
          <rect x="14" y="62" width="52" height="24" fill="#2563eb"/>
          <rect x="26" y="54" width="28" height="11" rx="2.5" fill="#2563eb"/>
          <path d="M 15 50 L 29 56" stroke="#1d4ed8" stroke-width="5.5" stroke-linecap="round"/>
          <path d="M 65 50 L 51 56" stroke="#1d4ed8" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="29.5" cy="56.5" r="2.1" fill="#1e293b"/>
          <circle cx="50.5" cy="56.5" r="2.1" fill="#1e293b"/>
          <rect x="31" y="64" width="18" height="12" rx="4" fill="#1d4ed8" stroke="#60a5fa" stroke-width="1"/>
          <path d="M 31 66 Q 40 70 49 66" fill="none" stroke="#60a5fa" stroke-width="0.9"/>

          <!-- Bochechinhas rosadas -->
          <ellipse cx="22" cy="48" rx="4.2" ry="2.2" fill="#f472b6" opacity="0.34"/>
          <ellipse cx="58" cy="48" rx="4.2" ry="2.2" fill="#f472b6" opacity="0.34"/>

          <!-- Faixa dos óculos -->
          <rect x="13" y="31" width="54" height="8.5" fill="#27272a"/>
        </g>

        <!-- Óculos e olhinhos -->
        <circle cx="30.5" cy="35" r="10.4" fill="#e4e4e7" stroke="#71717a" stroke-width="1.5"/>
        <circle cx="30.5" cy="35" r="7.5" fill="#ffffff"/>
        <circle cx="30.8" cy="35.3" r="4.1" fill="#78350f"/>
        <circle cx="30.8" cy="35.3" r="2.1" fill="#18181b"/>
        <circle cx="32.4" cy="33.6" r="1.35" fill="#ffffff"/>
        <rect class="mn-lid" x="22" y="27" width="17" height="16" rx="4" fill="#fde047"/>

        <circle cx="49.5" cy="35" r="10.4" fill="#e4e4e7" stroke="#71717a" stroke-width="1.5"/>
        <circle cx="49.5" cy="35" r="7.5" fill="#ffffff"/>
        <circle cx="49.2" cy="35.3" r="4.1" fill="#78350f"/>
        <circle cx="49.2" cy="35.3" r="2.1" fill="#18181b"/>
        <circle cx="50.8" cy="33.6" r="1.35" fill="#ffffff"/>
        <rect class="mn-lid" x="41" y="27" width="17" height="16" rx="4" fill="#fde047"/>

        <!-- Boquinha conforme o clique -->
        <path class="mn-mouth-idle" d="M 34 50 Q 40 54.5 46 50" fill="none" stroke="#3f3f46" stroke-width="1.9" stroke-linecap="round"/>
        <ellipse class="mn-mouth-papoi" cx="40" cy="51.5" rx="3.4" ry="3.8" fill="#7f1d1d" stroke="#3f3f46" stroke-width="1.2"/>
        <path class="mn-mouth-banana" d="M 32.5 49 Q 40 58 47.5 49 Z" fill="#ffffff" stroke="#3f3f46" stroke-width="1.5" stroke-linejoin="round"/>

        ${withHeart ? `
          <g transform="translate(52, 54) rotate(12)">
            <path d="M 10 18 C 10 18 0 11.5 0 5.5 C 0 2.5 2.4 0 5.2 0 C 7.1 0 8.9 1.1 10 2.8 C 11.1 1.1 12.9 0 14.8 0 C 17.6 0 20 2.5 20 5.5 C 20 11.5 10 18 10 18 Z" fill="#ec4899" stroke="#be185d" stroke-width="1"/>
          </g>
        ` : ''}
      </svg>
    `;
  }

  // ---------- CRIA O MINION E O MODAL ----------
  const wrap = document.createElement('div');
  wrap.className = 'ee-wrap';
  wrap.innerHTML = `
    <div id="eeBubble" class="ee-bubble" role="status" aria-live="polite"></div>
    <button type="button" id="eeBtn" class="ee-btn" data-mood="idle" aria-label="Personagem surpresa">
      ${minionSvg('mnClipMini', false)}
    </button>
  `;
  document.body.appendChild(wrap);

  const backdrop = document.createElement('div');
  backdrop.id = 'eeModalBackdrop';
  backdrop.className = 'ee-modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.innerHTML = `
    <div class="ee-modal">
      <div id="eeHeartsLayer" class="ee-hearts-layer"></div>
      <div class="ee-modal-mascot">${minionSvg('mnClipModal', true)}</div>
      <div class="ee-modal-title">Surpresa desbloqueada ✨</div>
      <p class="ee-modal-msg">Oi mi amore vc achou o easter egg!! Te amo um tantão, não existe nada impossível pra mim se te faz feliz, bom treino bebezinha</p>
      <button type="button" id="eeCloseBtn" class="btn btn-primary ee-modal-btn">Fechar ♥</button>
    </div>
  `;
  document.body.appendChild(backdrop);

  const eeBtn = document.getElementById('eeBtn');
  const eeBubble = document.getElementById('eeBubble');
  const eeHeartsLayer = document.getElementById('eeHeartsLayer');
  const eeCloseBtn = document.getElementById('eeCloseBtn');

  let clickCount = 0;
  let bubbleTimer = null;

  function triggerAnim(cls) {
    eeBtn.classList.remove(cls);
    void eeBtn.offsetWidth;
    eeBtn.classList.add(cls);
    setTimeout(() => eeBtn.classList.remove(cls), 680);
  }

  function showBubble(text) {
    eeBubble.textContent = text;
    eeBubble.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      eeBubble.classList.remove('show');
    }, 4200);
  }

  function spawnHearts() {
    eeHeartsLayer.innerHTML = '';
    const symbols = ['💗', '💕', '💖', '💛', '✨', '♥'];
    for (let i = 0; i < 14; i++) {
      const span = document.createElement('span');
      span.className = 'ee-heart';
      span.textContent = symbols[i % symbols.length];
      span.style.left = `${8 + Math.random() * 82}%`;
      span.style.animationDelay = `${Math.random() * 1.1}s`;
      span.style.animationDuration = `${2.2 + Math.random() * 1.4}s`;
      span.style.fontSize = `${0.95 + Math.random() * 0.65}rem`;
      eeHeartsLayer.appendChild(span);
    }
  }

  function openLoveModal() {
    eeBubble.classList.remove('show');
    clearTimeout(bubbleTimer);
    eeBtn.setAttribute('data-mood', 'banana');
    backdrop.classList.add('open');
    spawnHearts();
  }

  function closeLoveModal() {
    backdrop.classList.remove('open');
    eeHeartsLayer.innerHTML = '';
    clickCount = 0;
    eeBtn.setAttribute('data-mood', 'idle');
  }

  eeBtn.addEventListener('click', () => {
    clickCount += 1;
    if (clickCount === 1) {
      eeBtn.setAttribute('data-mood', 'papoi');
      triggerAnim('bounce');
      triggerAnim('wave');
      showBubble('Papoi');
    } else if (clickCount === 2) {
      eeBtn.setAttribute('data-mood', 'banana');
      triggerAnim('bounce');
      showBubble('banana');
    } else {
      clickCount = 0;
      openLoveModal();
    }
  });

  eeCloseBtn.addEventListener('click', closeLoveModal);
  backdrop.addEventListener('click', (e) => {
    if (e.target.id === 'eeModalBackdrop') closeLoveModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) closeLoveModal();
  });
})();
