/* Planejamento de Academia — Tela de Temas & Personalização Livre */
(function () {
  'use strict';

  const THEME_KEY = 'planejamento_academia_tema_v1';

  // Carrega fontes extras opcionais (fallback automático se offline)
  const extraFonts = document.createElement('link');
  extraFonts.rel = 'stylesheet';
  extraFonts.href =
    'https://fonts.googleapis.com/css2?family=Lora:wght@600;700&family=Space+Grotesk:wght@500;600;700&display=swap';
  document.head.appendChild(extraFonts);

  const PRESETS = [
    {
      id: 'blush-lavanda', name: 'Blush & Lavanda', mode: 'light', bgStyle: 'blobs', font: 'cute', radius: 16,
      accent: '#c23b70', accent2: '#db588d', bg: '#fcf8fa', surface: '#ffffff', text: '#2a1d26'
    },
    {
      id: 'menta-fresh', name: 'Menta Fresh', mode: 'light', bgStyle: 'blobs', font: 'cute', radius: 16,
      accent: '#0f766e', accent2: '#14b8a6', bg: '#f4fbf9', surface: '#ffffff', text: '#132a27'
    },
    {
      id: 'lavanda-sonho', name: 'Lavanda Sonho', mode: 'light', bgStyle: 'blobs', font: 'cute', radius: 18,
      accent: '#7c3aed', accent2: '#a855f7', bg: '#f8f5ff', surface: '#ffffff', text: '#231a3a'
    },
    {
      id: 'pessego-solar', name: 'Pêssego Solar', mode: 'light', bgStyle: 'blobs', font: 'cute', radius: 17,
      accent: '#d9534f', accent2: '#f59e0b', bg: '#fff9f5', surface: '#ffffff', text: '#2f1f18'
    },
    {
      id: 'ceu-sereno', name: 'Céu Sereno', mode: 'light', bgStyle: 'dots', font: 'clean', radius: 14,
      accent: '#2563eb', accent2: '#38bdf8', bg: '#f4f8ff', surface: '#ffffff', text: '#162135'
    },
    {
      id: 'cerejeira', name: 'Cerejeira', mode: 'light', bgStyle: 'dots', font: 'cute', radius: 20,
      accent: '#e11d64', accent2: '#fb7185', bg: '#fff5f8', surface: '#ffffff', text: '#311421'
    },
    {
      id: 'cafe-leite', name: 'Café com Leite', mode: 'light', bgStyle: 'solid', font: 'classic', radius: 14,
      accent: '#8c5a3c', accent2: '#b07d56', bg: '#faf6f1', surface: '#fffdf9', text: '#2d221b'
    },
    {
      id: 'minimal-claro', name: 'Minimal Claro', mode: 'light', bgStyle: 'solid', font: 'clean', radius: 12,
      accent: '#18181b', accent2: '#52525b', bg: '#fafafa', surface: '#ffffff', text: '#18181b'
    },
    {
      id: 'noite-rose', name: 'Noite Rosé', mode: 'dark', bgStyle: 'blobs', font: 'cute', radius: 16,
      accent: '#f472b6', accent2: '#c084fc', bg: '#18121b', surface: '#241b28', text: '#f8edf4'
    },
    {
      id: 'meia-noite', name: 'Meia-Noite Roxo', mode: 'dark', bgStyle: 'dots', font: 'modern', radius: 14,
      accent: '#a78bfa', accent2: '#60a5fa', bg: '#101320', surface: '#191e30', text: '#edf0fa'
    }
  ];

  const FONTS = {
    cute: {
      label: 'Arredondada (fofa)',
      display: "'Quicksand', 'Plus Jakarta Sans', system-ui, sans-serif",
      body: "'Plus Jakarta Sans', system-ui, sans-serif"
    },
    clean: {
      label: 'Moderna limpa',
      display: "'Plus Jakarta Sans', system-ui, sans-serif",
      body: "'Plus Jakarta Sans', system-ui, sans-serif"
    },
    classic: {
      label: 'Clássica elegante',
      display: "'Lora', Georgia, serif",
      body: "'Plus Jakarta Sans', system-ui, sans-serif"
    },
    modern: {
      label: 'Geométrica',
      display: "'Space Grotesk', system-ui, sans-serif",
      body: "'Plus Jakarta Sans', system-ui, sans-serif"
    }
  };

  const BG_STYLES = [
    { id: 'blobs', label: 'Degradê suave' },
    { id: 'dots', label: 'Pontinhos' },
    { id: 'grid', label: 'Quadriculado' },
    { id: 'solid', label: 'Cor lisa' }
  ];

  // ---------- UTILITÁRIOS DE COR ----------
  function cleanHex(hex, fallback) {
    const s = String(hex || '').trim();
    return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toLowerCase() : fallback;
  }

  function hexToRgb(hex) {
    const h = cleanHex(hex, '#808080').slice(1);
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }

  function rgbToHex(r, g, b) {
    const c = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
    return `#${c(r)}${c(g)}${c(b)}`;
  }

  function mix(h1, h2, t) {
    const a = hexToRgb(h1), b = hexToRgb(h2);
    return rgbToHex(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t);
  }

  function rgba(hex, a) {
    const c = hexToRgb(hex);
    return `rgba(${c.r}, ${c.g}, ${c.b}, ${a})`;
  }

  function luminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const ch = [r, g, b].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }

  function hslToHex(h, s, l) {
    s /= 100; l /= 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
  }

  // ---------- ESTADO ----------
  const DEFAULT_CFG = { ...PRESETS[0] };
  delete DEFAULT_CFG.id;
  delete DEFAULT_CFG.name;

  function loadStore() {
    try {
      const raw = localStorage.getItem(THEME_KEY);
      if (!raw) return { active: { ...DEFAULT_CFG }, activePresetId: 'blush-lavanda', saved: [] };
      const p = JSON.parse(raw);
      return {
        active: { ...DEFAULT_CFG, ...(p.active || {}) },
        activePresetId: p.activePresetId || null,
        saved: Array.isArray(p.saved) ? p.saved : []
      };
    } catch {
      return { active: { ...DEFAULT_CFG }, activePresetId: 'blush-lavanda', saved: [] };
    }
  }

  let store = loadStore();

  function saveStore() {
    try {
      localStorage.setItem(THEME_KEY, JSON.stringify(store));
    } catch { /* ignore */ }
  }

  function getBgImage(cfg, isDark) {
    if (cfg.bgStyle === 'solid') return 'none';
    if (cfg.bgStyle === 'dots') {
      const dotCol = isDark ? rgba(cfg.accent, 0.16) : rgba(cfg.accent, 0.14);
      return `radial-gradient(${dotCol} 1.35px, transparent 1.35px)`;
    }
    if (cfg.bgStyle === 'grid') {
      const lineCol = isDark ? rgba(cfg.text, 0.06) : rgba(cfg.accent, 0.07);
      return `linear-gradient(${lineCol} 1px, transparent 1px), linear-gradient(90deg, ${lineCol} 1px, transparent 1px)`;
    }
    const op1 = isDark ? 0.2 : 0.28;
    const op2 = isDark ? 0.16 : 0.22;
    return [
      `radial-gradient(ellipse 680px 420px at 8% 0%, ${rgba(cfg.accent2, op1)}, transparent 68%)`,
      `radial-gradient(ellipse 560px 420px at 96% 18%, ${rgba(cfg.accent, op2)}, transparent 70%)`,
      `radial-gradient(ellipse 600px 380px at 50% 100%, ${rgba(cfg.accent2, op2 * 0.7)}, transparent 70%)`
    ].join(', ');
  }

  function applyTheme(cfg) {
    const c = {
      accent: cleanHex(cfg.accent, DEFAULT_CFG.accent),
      accent2: cleanHex(cfg.accent2, DEFAULT_CFG.accent2),
      bg: cleanHex(cfg.bg, DEFAULT_CFG.bg),
      surface: cleanHex(cfg.surface, DEFAULT_CFG.surface),
      text: cleanHex(cfg.text, DEFAULT_CFG.text),
      bgStyle: cfg.bgStyle || 'blobs',
      font: FONTS[cfg.font] ? cfg.font : 'cute',
      radius: Math.max(6, Math.min(24, Number(cfg.radius) || 16)),
      mode: cfg.mode === 'dark' ? 'dark' : 'light'
    };

    const isDark = c.mode === 'dark' || luminance(c.bg) < 0.36;
    const surfaceSubtle = isDark ? mix(c.surface, '#ffffff', 0.07) : mix(c.bg, c.accent, 0.06);
    const border = isDark ? mix(c.surface, '#ffffff', 0.12) : mix(c.bg, c.text, 0.11);
    const borderStrong = isDark ? mix(c.surface, '#ffffff', 0.22) : mix(c.bg, c.text, 0.19);
    const textSecondary = isDark ? mix(c.text, c.bg, 0.25) : mix(c.text, c.surface, 0.28);
    const textMuted = isDark ? mix(c.text, c.bg, 0.45) : mix(c.text, c.surface, 0.48);
    const accentSoft = isDark ? rgba(c.accent, 0.18) : mix('#ffffff', c.accent, 0.09);
    const accentBorder = isDark ? rgba(c.accent, 0.38) : mix('#ffffff', c.accent, 0.28);
    const accentHover = isDark ? mix(c.accent, '#ffffff', 0.12) : mix(c.accent, '#000000', 0.13);
    const accent2Hover = isDark ? mix(c.accent2, '#ffffff', 0.12) : mix(c.accent2, '#000000', 0.13);
    const onAccent = luminance(c.accent) > 0.5 ? '#18181b' : '#ffffff';
    const fontMeta = FONTS[c.font];
    const r = document.documentElement.style;

    r.setProperty('--bg', c.bg);
    r.setProperty('--surface', c.surface);
    r.setProperty('--surface-subtle', surfaceSubtle);
    r.setProperty('--border', border);
    r.setProperty('--border-strong', borderStrong);
    r.setProperty('--text', c.text);
    r.setProperty('--text-secondary', textSecondary);
    r.setProperty('--text-muted', textMuted);
    r.setProperty('--accent', c.accent);
    r.setProperty('--accent-2', c.accent2);
    r.setProperty('--accent-soft', accentSoft);
    r.setProperty('--accent-border', accentBorder);
    r.setProperty('--accent-hover', accentHover);
    r.setProperty('--on-accent', onAccent);
    r.setProperty('--btn-grad', `linear-gradient(135deg, ${c.accent} 0%, ${c.accent2} 100%)`);
    r.setProperty('--btn-grad-hover', `linear-gradient(135deg, ${accentHover} 0%, ${accent2Hover} 100%)`);
    r.setProperty('--accent-shadow', rgba(c.accent, isDark ? 0.34 : 0.24));
    r.setProperty('--header-bg', rgba(c.surface, isDark ? 0.86 : 0.84));
    r.setProperty('--tabs-bg', isDark ? rgba('#ffffff', 0.07) : surfaceSubtle);
    r.setProperty('--empty-bg', isDark ? rgba(c.surface, 0.72) : rgba('#ffffff', 0.72));
    r.setProperty('--pill-bg', isDark ? rgba(c.surface, 0.9) : rgba('#ffffff', 0.88));
    r.setProperty('--toast-bg', isDark ? mix(c.surface, '#ffffff', 0.14) : mix(c.text, '#000000', 0.08));
    r.setProperty('--toast-fg', isDark ? c.text : '#ffffff');
    r.setProperty('--radius', `${c.radius}px`);
    r.setProperty('--radius-sm', `${Math.max(6, Math.round(c.radius * 0.68))}px`);
    r.setProperty('--shadow-sm', isDark
      ? '0 4px 16px rgba(0,0,0,0.28)'
      : `0 3px 14px ${rgba(c.accent, 0.06)}, 0 1px 2px rgba(0,0,0,0.03)`);
    r.setProperty('--shadow-lg', isDark
      ? '0 24px 60px rgba(0,0,0,0.55)'
      : `0 24px 60px ${rgba(c.accent, 0.16)}`);
    r.setProperty('--font-display', fontMeta.display);
    r.setProperty('--font-body', fontMeta.body);
    r.setProperty('--bg-img', getBgImage(c, isDark));
    r.setProperty('--bg-size', c.bgStyle === 'dots' ? '22px 22px' : c.bgStyle === 'grid' ? '28px 28px' : 'auto');

    if (isDark) {
      r.setProperty('--danger', '#fb7185');
      r.setProperty('--danger-soft', 'rgba(244, 63, 94, 0.16)');
      r.setProperty('--danger-border', 'rgba(244, 63, 94, 0.36)');
      r.setProperty('--success', '#4ade80');
      r.setProperty('--success-soft', 'rgba(34, 197, 94, 0.16)');
      r.setProperty('--success-border', 'rgba(34, 197, 94, 0.34)');
      r.setProperty('--warn', '#fbbf24');
      r.setProperty('--warn-soft', 'rgba(245, 158, 11, 0.15)');
      r.setProperty('--warn-border', 'rgba(245, 158, 11, 0.34)');
    } else {
      r.setProperty('--danger', '#d13852');
      r.setProperty('--danger-soft', '#fff1f3');
      r.setProperty('--danger-border', '#fecdd6');
      r.setProperty('--success', '#15945c');
      r.setProperty('--success-soft', '#eefbf5');
      r.setProperty('--success-border', '#b6ebd2');
      r.setProperty('--warn', '#b45d0e');
      r.setProperty('--warn-soft', '#fff8eb');
      r.setProperty('--warn-border', '#fde3ae');
    }

    document.body.setAttribute('data-theme-mode', isDark ? 'dark' : 'light');

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', c.bg);
  }

  // ---------- ESTILOS CONSOLIDADOS (OVERRIDE LIMPO DO tema.js) ----------
  const style = document.createElement('style');
  style.textContent = `
    body {
      font-family: var(--font-body);
      background-color: var(--bg);
      background-image: var(--bg-img);
      background-size: var(--bg-size);
      color: var(--text);
      transition: background-color 0.2s ease, color 0.2s ease;
    }
    h1, h2, h3, .workout-title, .hoje-workout-title, .split-title, .stat-value, .tm-prev-title {
      font-family: var(--font-display);
    }
    .header { background: var(--header-bg); border-bottom-color: var(--border); }
    .brand span {
      background: var(--accent-soft);
      border-color: var(--accent-border);
      color: var(--accent);
    }
    .tabs { background: var(--tabs-bg); }
    .tab-btn.active { background: var(--surface); color: var(--accent); }
    .tab-btn.active .tab-count { background: var(--accent); color: var(--on-accent); }
    .empty { background: var(--empty-bg); }
    .btn { border-radius: var(--radius-sm); }
    .btn-primary, .btn-accent {
      background: var(--btn-grad);
      border-color: transparent;
      color: var(--on-accent);
      box-shadow: 0 4px 12px var(--accent-shadow);
    }
    .btn-primary:hover, .btn-accent:hover {
      background: var(--btn-grad-hover);
      border-color: transparent;
      color: var(--on-accent);
      box-shadow: 0 6px 16px var(--accent-shadow);
    }
    .input:focus, .select:focus, .textarea:focus, .sel-note-input:focus, .weight-group:focus-within {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-soft);
    }
    .chip.active { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
    .save-load-btn.dirty { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
    .help-btn { border-color: var(--accent-border); color: var(--accent); background: var(--accent-soft); }
    .help-btn:hover { background: var(--accent); color: var(--on-accent); border-color: var(--accent); }
    .sp-dot.on { background: var(--accent); color: var(--on-accent); }
    .hoje-stat-pill { background: var(--pill-bg); }
    .toast { background: var(--toast-bg); color: var(--toast-fg); }

    /* Botão Tema no header */
    .tm-nav-btn { display: inline-flex; align-items: center; gap: 6px; }
    .tm-nav-dot {
      width: 10px; height: 10px; border-radius: 999px;
      background: var(--btn-grad);
      border: 1px solid rgba(0,0,0,0.12);
      flex-shrink: 0;
    }
    .tm-nav-btn.active {
      border-color: var(--accent);
      background: var(--accent-soft);
      color: var(--accent);
    }

    /* Ajustes de legibilidade no modo escuro */
    body[data-theme-mode="dark"] .builder-banner,
    body[data-theme-mode="dark"] .alert-info {
      background: rgba(96, 165, 250, 0.14);
      border-color: rgba(96, 165, 250, 0.34);
      color: #bfdbfe;
    }
    body[data-theme-mode="dark"] .alert-warn,
    body[data-theme-mode="dark"] .workout-overlap-bar,
    body[data-theme-mode="dark"] .overlap-panel,
    body[data-theme-mode="dark"] .hoje-reorg {
      background: var(--warn-soft);
      border-color: var(--warn-border);
      color: #fcd34d;
    }
    body[data-theme-mode="dark"] .overlap-item-tip { color: #fde68a; }
    body[data-theme-mode="dark"] .alert-success,
    body[data-theme-mode="dark"] .hoje-reorg-done {
      background: var(--success-soft);
      border-color: var(--success-border);
      color: #86efac;
    }
    body[data-theme-mode="dark"] .alert-danger {
      background: var(--danger-soft);
      border-color: var(--danger-border);
      color: #fda4af;
    }
    body[data-theme-mode="dark"] .sel-item.dup { background: rgba(245, 158, 11, 0.08); }
    body[data-theme-mode="dark"] .day-card.has-warn { background: rgba(245, 158, 11, 0.07); }
    body[data-theme-mode="dark"] .anim-stage { background: #f8fafc; }
    body[data-theme-mode="dark"] #progressContent svg line[stroke="#f4f4f5"] { stroke: var(--border); }
    body[data-theme-mode="dark"] #progressContent svg text[fill="#71717a"] { fill: var(--text-muted); }
    body[data-theme-mode="dark"] #progressContent svg circle[fill="#ffffff"] { fill: var(--surface); }
    body[data-theme-mode="dark"] .hoje-cell-tag { filter: brightness(0.95); color: #1f2937 !important; }
    body[data-theme-mode="dark"] .ee-bubble,
    body[data-theme-mode="dark"] .ee-bubble::after { color: #2a1d26; background: #ffffff; }
    body[data-theme-mode="dark"] .ee-modal { color: #2a1d26; }
    body[data-theme-mode="dark"] .ee-modal-msg { color: #2a1d26; }
    body[data-theme-mode="dark"] .ee-modal-title { color: #c23b70; }
    body[data-theme-mode="dark"] .input::placeholder,
    body[data-theme-mode="dark"] .textarea::placeholder { color: var(--text-muted); opacity: 0.72; }
    body[data-theme-mode="dark"] .select option { background: var(--surface); color: var(--text); }

    /* Layout da Tela Tema */
    .tm-preview {
      padding: 18px 20px;
      margin-bottom: 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      border-left: 4px solid var(--accent);
    }
    .tm-prev-title { font-size: 1.05rem; font-weight: 700; }
    .tm-prev-sub { font-size: 0.8rem; color: var(--text-muted); margin-top: 2px; }
    .tm-prev-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

    .tm-presets-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 10px;
      margin-bottom: 22px;
    }
    .tm-preset-card {
      background: var(--surface);
      border: 1.5px solid var(--border);
      border-radius: var(--radius);
      padding: 10px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 8px;
      text-align: left;
      font-family: inherit;
      color: var(--text);
      transition: transform 0.12s, border-color 0.15s, box-shadow 0.15s;
    }
    .tm-preset-card:hover { transform: translateY(-2px); border-color: var(--border-strong); }
    .tm-preset-card.active {
      border-color: var(--accent);
      box-shadow: 0 0 0 2px var(--accent-soft);
    }
    .tm-preset-swatch {
      height: 36px;
      border-radius: calc(var(--radius-sm) * 0.85);
      border: 1px solid rgba(0,0,0,0.08);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }
    .tm-preset-pill {
      width: 24px; height: 12px; border-radius: 999px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.14);
    }
    .tm-preset-dot { width: 10px; height: 10px; border-radius: 999px; border: 1px solid rgba(0,0,0,0.12); }
    .tm-preset-name { font-size: 0.78rem; font-weight: 600; line-height: 1.25; }

    .tm-custom-card { padding: 20px; margin-bottom: 18px; display: flex; flex-direction: column; gap: 18px; }
    .tm-colors-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 10px;
    }
    .tm-color-box {
      display: flex;
      flex-direction: column;
      gap: 6px;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 10px;
    }
    .tm-color-box label { font-size: 0.74rem; font-weight: 600; color: var(--text-secondary); }
    .tm-color-input-row { display: flex; align-items: center; gap: 7px; }
    .tm-color-input-row input[type="color"] {
      width: 34px; height: 30px; border: none; background: transparent; cursor: pointer; padding: 0; border-radius: 6px;
    }
    .tm-color-hex {
      font-family: ui-monospace, monospace;
      font-size: 0.74rem;
      color: var(--text-muted);
    }
    .tm-row-split {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      align-items: start;
    }
    .tm-slider { width: 100%; accent-color: var(--accent); cursor: pointer; }
    .tm-saved-list { display: flex; flex-wrap: wrap; gap: 8px; }
    .tm-saved-chip {
      display: inline-flex; align-items: center; gap: 7px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 999px; padding: 5px 8px 5px 10px;
      font-size: 0.8rem; color: var(--text);
    }
    .tm-saved-chip button {
      border: none; background: transparent; cursor: pointer; color: inherit; font-family: inherit;
      display: inline-flex; align-items: center; gap: 6px; font-weight: 600; padding: 0;
    }
    .tm-saved-del { color: var(--text-muted) !important; font-size: 1rem; line-height: 1; padding: 0 3px !important; }
    .tm-saved-del:hover { color: var(--danger) !important; }

    @media (max-width: 820px) {
      .tm-presets-grid { grid-template-columns: repeat(3, 1fr); }
      .tm-colors-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 560px) {
      .tm-presets-grid { grid-template-columns: repeat(2, 1fr); }
      .tm-row-split { grid-template-columns: 1fr; }
    }
  `;
  document.head.appendChild(style);

  // ---------- INJETA BOTÃO "TEMA" E PAINEL ----------
  const headerRight = document.querySelector('.header-right');
  if (headerRight && !document.getElementById('temaNavBtn')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'temaNavBtn';
    btn.className = 'btn btn-sm tm-nav-btn';
    btn.innerHTML = `<span class="tm-nav-dot"></span><span>Tema</span>`;
    btn.onclick = () => switchTab('theme');
    headerRight.appendChild(btn);
  }

  const mainRoot = document.getElementById('mainRoot');
  if (mainRoot && !document.getElementById('panel-theme')) {
    const sec = document.createElement('section');
    sec.id = 'panel-theme';
    sec.className = 'panel';
    mainRoot.appendChild(sec);
  }

  function renderThemePanel() {
    const panel = document.getElementById('panel-theme');
    if (!panel) return;
    const cfg = store.active;

    const presetsHtml = PRESETS.map((p) => `
      <button type="button" class="tm-preset-card ${store.activePresetId === p.id ? 'active' : ''}" onclick="TEMAS.applyPreset('${p.id}')">
        <div class="tm-preset-swatch" style="background:${p.bg};">
          <span class="tm-preset-pill" style="background:linear-gradient(135deg,${p.accent},${p.accent2});"></span>
          <span class="tm-preset-dot" style="background:${p.surface};"></span>
        </div>
        <span class="tm-preset-name">${escapeHtml(p.name)}</span>
      </button>
    `).join('');

    const savedHtml = store.saved.length
      ? store.saved.map((s) => `
          <div class="tm-saved-chip">
            <button type="button" onclick="TEMAS.applySaved('${s.id}')">
              <span style="width:11px;height:11px;border-radius:999px;background:linear-gradient(135deg,${escapeHtml(s.cfg.accent)},${escapeHtml(s.cfg.accent2)});"></span>
              <span>${escapeHtml(s.name)}</span>
            </button>
            <button type="button" class="tm-saved-del" title="Excluir tema salvo" onclick="TEMAS.deleteSaved('${s.id}')">&times;</button>
          </div>
        `).join('')
      : `<span style="font-size:0.8rem;color:var(--text-muted);">Monte uma combinação abaixo e salve aqui para trocar quando quiser.</span>`;

    const colorField = (key, label) => `
      <div class="tm-color-box">
        <label for="tm-col-${key}">${label}</label>
        <div class="tm-color-input-row">
          <input type="color" id="tm-col-${key}" value="${escapeHtml(cfg[key])}" oninput="TEMAS.liveColor('${key}', this.value)">
          <span class="tm-color-hex" id="tm-hex-${key}">${escapeHtml(cfg[key])}</span>
        </div>
      </div>
    `;

    panel.innerHTML = `
      <div class="section-head">
        <div>
          <h2>Personalizar aparência</h2>
          <p>Escolha um tema pronto ou crie o seu do jeitinho que quiser. Tudo fica salvo automaticamente.</p>
        </div>
        <div class="btn-row">
          <button type="button" class="btn" onclick="TEMAS.randomize()">Surpresa</button>
          <button type="button" class="btn" onclick="TEMAS.reset()">Restaurar padrão</button>
        </div>
      </div>

      <div class="card tm-preview">
        <div>
          <div class="tm-prev-title">Prévia ao vivo</div>
          <div class="tm-prev-sub">As cores, fontes e bordas já mudam na hora enquanto você ajusta.</div>
        </div>
        <div class="tm-prev-right">
          <span class="tag">3×12 · 60s</span>
          <button type="button" class="btn btn-sm btn-primary" onclick="TEMAS.previewPing()">Botão principal</button>
        </div>
      </div>

      <div class="cal-subhead">
        <h3>Temas prontos</h3>
        <span>${PRESETS.length} opções claras e escuras</span>
      </div>
      <div class="tm-presets-grid">${presetsHtml}</div>

      <div class="card tm-custom-card">
        <div class="cal-subhead" style="margin-bottom:0;">
          <h3>Personalização livre</h3>
          <div class="btn-row">
            <button type="button" class="chip ${cfg.mode === 'light' ? 'active' : ''}" onclick="TEMAS.setMode('light')">Modo claro</button>
            <button type="button" class="chip ${cfg.mode === 'dark' ? 'active' : ''}" onclick="TEMAS.setMode('dark')">Modo escuro</button>
          </div>
        </div>

        <div class="tm-colors-grid">
          ${colorField('accent', 'Cor principal')}
          ${colorField('accent2', 'Cor secundária')}
          ${colorField('bg', 'Fundo da tela')}
          ${colorField('surface', 'Cartões')}
          ${colorField('text', 'Texto')}
        </div>

        <div class="tm-row-split">
          <div>
            <label class="label">Estilo do fundo</label>
            <div class="chips">
              ${BG_STYLES.map((b) => `<button type="button" class="chip ${cfg.bgStyle === b.id ? 'active' : ''}" onclick="TEMAS.setProp('bgStyle', '${b.id}')">${b.label}</button>`).join('')}
            </div>
          </div>
          <div>
            <label class="label">Estilo da fonte</label>
            <div class="chips">
              ${Object.entries(FONTS).map(([k, f]) => `<button type="button" class="chip ${cfg.font === k ? 'active' : ''}" onclick="TEMAS.setProp('font', '${k}')">${f.label}</button>`).join('')}
            </div>
          </div>
        </div>

        <div>
          <label class="label" for="tmRadiusRange">Arredondamento dos cartões: <span id="tmRadiusLabel">${cfg.radius}px</span></label>
          <input type="range" id="tmRadiusRange" class="tm-slider" min="6" max="24" value="${cfg.radius}" oninput="TEMAS.liveRadius(this.value)">
        </div>

        <div style="border-top:1px solid var(--border);padding-top:14px;display:flex;flex-direction:column;gap:10px;">
          <label class="label" style="margin-bottom:0;">Meus temas salvos</label>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input type="text" id="tmSaveName" class="input" style="max-width:260px;" placeholder="Nome do seu tema (ex.: Rosa da Bibi)" maxlength="36">
            <button type="button" class="btn btn-primary" onclick="TEMAS.saveCurrent()">Salvar tema atual</button>
          </div>
          <div class="tm-saved-list">${savedHtml}</div>
        </div>
      </div>

      <div id="pwaInstallMount"></div>
    `;

    if (window.TREINO_PRO && window.TREINO_PRO.renderInstallCard) {
      window.TREINO_PRO.renderInstallCard();
    }
  }

  // Wrapper de switchTab para suportar a tela Tema
  const prevSwitchTab = window.switchTab;
  window.switchTab = function (tab) {
    prevSwitchTab(tab);
    const navBtn = document.getElementById('temaNavBtn');
    if (navBtn) navBtn.classList.toggle('active', tab === 'theme');
    if (tab === 'theme') renderThemePanel();
  };

  window.TEMAS = {
    renderThemePanel,
    applyPreset(id) {
      const p = PRESETS.find((item) => item.id === id);
      if (!p) return;
      const copy = { ...p };
      delete copy.id; delete copy.name;
      store.active = copy;
      store.activePresetId = id;
      saveStore();
      applyTheme(store.active);
      renderThemePanel();
      showToast(`Tema "${p.name}" aplicado!`);
    },
    setMode(mode) {
      store.active.mode = mode;
      store.activePresetId = null;
      if (mode === 'dark' && luminance(store.active.bg) > 0.5) {
        store.active.bg = '#17121b';
        store.active.surface = '#231c29';
        store.active.text = '#f7eff5';
      } else if (mode === 'light' && luminance(store.active.bg) < 0.4) {
        store.active.bg = '#fcf8fa';
        store.active.surface = '#ffffff';
        store.active.text = '#2a1d26';
      }
      saveStore();
      applyTheme(store.active);
      renderThemePanel();
    },
    setProp(key, val) {
      store.active[key] = val;
      store.activePresetId = null;
      saveStore();
      applyTheme(store.active);
      renderThemePanel();
    },
    liveColor(key, val) {
      store.active[key] = val;
      if (key === 'bg') store.active.mode = luminance(val) < 0.36 ? 'dark' : 'light';
      store.activePresetId = null;
      const hexLbl = document.getElementById(`tm-hex-${key}`);
      if (hexLbl) hexLbl.textContent = val;
      saveStore();
      applyTheme(store.active);
    },
    liveRadius(val) {
      store.active.radius = Number(val);
      store.activePresetId = null;
      const lbl = document.getElementById('tmRadiusLabel');
      if (lbl) lbl.textContent = `${val}px`;
      saveStore();
      applyTheme(store.active);
    },
    randomize() {
      const hue = Math.floor(Math.random() * 360);
      const dark = Math.random() < 0.25;
      store.active = {
        mode: dark ? 'dark' : 'light',
        bgStyle: BG_STYLES[Math.floor(Math.random() * BG_STYLES.length)].id,
        font: Object.keys(FONTS)[Math.floor(Math.random() * 4)],
        radius: 12 + Math.floor(Math.random() * 10),
        accent: hslToHex(hue, dark ? 75 : 68, dark ? 70 : 48),
        accent2: hslToHex((hue + 34) % 360, dark ? 78 : 72, dark ? 72 : 58),
        bg: dark ? hslToHex(hue, 22, 10) : hslToHex(hue, 45, 97),
        surface: dark ? hslToHex(hue, 20, 15) : '#ffffff',
        text: dark ? hslToHex(hue, 24, 94) : hslToHex(hue, 28, 16)
      };
      store.activePresetId = null;
      saveStore();
      applyTheme(store.active);
      renderThemePanel();
      showToast('Tema surpresa gerado!');
    },
    reset() {
      this.applyPreset('blush-lavanda');
    },
    saveCurrent() {
      const inp = document.getElementById('tmSaveName');
      const name = inp ? inp.value.trim() : '';
      if (!name) {
        showToast('Dê um nome para o seu tema antes de salvar.');
        if (inp) inp.focus();
        return;
      }
      store.saved.push({ id: `tm_${Date.now()}`, name, cfg: { ...store.active } });
      saveStore();
      renderThemePanel();
      showToast(`Tema "${name}" salvo!`);
    },
    applySaved(id) {
      const item = store.saved.find((s) => s.id === id);
      if (!item) return;
      store.active = { ...DEFAULT_CFG, ...item.cfg };
      store.activePresetId = null;
      saveStore();
      applyTheme(store.active);
      renderThemePanel();
      showToast(`Tema "${item.name}" aplicado!`);
    },
    deleteSaved(id) {
      store.saved = store.saved.filter((s) => s.id !== id);
      saveStore();
      renderThemePanel();
      showToast('Tema removido.');
    },
    previewPing() {
      showToast('Ficou lindo demais!');
    }
  };

  // Aplica imediatamente ao carregar
  applyTheme(store.active);
})();
