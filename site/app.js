(() => {
  const DIE_PIPS = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

  const VALID_DIE_SIDES = [4, 6, 8, 10, 12, 20];

  const DICE_CONFIGS = {
    4: {
      sides: 4,
      cols: 2,
      usePips: false,
      failMax: 1,         // 1 (25.0%) falla; 2–4 (75.0%) éxito
      openCritMin: 4,     // 4 (25.0%) crítico; 2–3 (50.0%) abre normal
      hardMin: 4,         // 4 (25.0%) rompe escudo / fuga 3+
      finalEscapeMin: 3,  // 3–4 (50.0%) fuga Recta Final
      evenList: '2, 4',
      evenHint: '2 o 4',
      helpNote: 'Rápido y agresivo (1/4 = 25%). En Tirada Normal se omite Espía (sigue en Mercado).',
      normal: {
        belt: [1],
        chaos: [2],
        steal: [3],
        spy: [],
        power: [4]
      },
      normalSummary: '1 Cinta · 2 Caos · 3 Robo · 4 Poder Absoluto (Espía solo en Mercado).'
    },
    6: {
      sides: 6,
      cols: 3,
      usePips: true,
      failMax: 1,         // 1 (16.7%) falla; 2–6 (83.3%) éxito
      openCritMin: 6,     // 6 (16.7%) crítico; 2–5 (66.7%) abre normal
      hardMin: 5,         // 5–6 (33.3%) rompe escudo / fuga 3+
      finalEscapeMin: 4,  // 4–6 (50.0%) fuga Recta Final
      evenList: '2, 4, 6',
      evenHint: '2, 4 o 6',
      helpNote: 'Dado clásico original de Black Sabandija.',
      normal: {
        belt: [1],
        chaos: [2, 4],
        steal: [3],
        spy: [5],
        power: [6]
      },
      normalSummary: '1 Cinta · 2/4 Caos · 3 Robo · 5 Espía · 6 Poder Absoluto.'
    },
    8: {
      sides: 8,
      cols: 4,
      usePips: false,
      failMax: 1,         // 1 (12.5%) falla; 2–8 (87.5%) éxito
      openCritMin: 8,     // 8 (12.5%) crítico; 2–7 (75.0%) abre normal
      hardMin: 6,         // 6–8 (37.5%) rompe escudo / fuga 3+
      finalEscapeMin: 5,  // 5–8 (50.0%) fuga Recta Final
      evenList: '2, 4, 6, 8',
      evenHint: '2, 4, 6 u 8',
      helpNote: 'Muy equilibrado (±4.2 pp en umbrales; 50% exacto en Escudo y Recta Final).',
      normal: {
        belt: [1],
        chaos: [2, 3, 4],
        steal: [5, 6],
        spy: [7],
        power: [8]
      },
      normalSummary: '1 Cinta · 2–4 Caos · 5–6 Robo · 7 Espía · 8 Poder Absoluto.'
    },
    10: {
      sides: 10,
      cols: 5,
      usePips: false,
      failMax: 2,         // 1–2 (20.0%) falla; 3–10 (80.0%) éxito
      openCritMin: 9,     // 9–10 (20.0%) crítico; 3–8 (60.0%) abre normal
      hardMin: 8,         // 8–10 (30.0%) rompe escudo / fuga 3+
      finalEscapeMin: 6,  // 6–10 (50.0%) fuga Recta Final
      evenList: '2, 4, …, 10',
      evenHint: '2, 4, 6, 8 o 10',
      helpNote: 'Escala decimal limpia (±3.3 pp en umbrales; 50% exacto en Escudo y Recta Final).',
      normal: {
        belt: [1, 2],
        chaos: [3, 4, 5],
        steal: [6, 7],
        spy: [8],
        power: [9, 10]
      },
      normalSummary: '1–2 Cinta · 3–5 Caos · 6–7 Robo · 8 Espía · 9–10 Poder Absoluto.'
    },
    12: {
      sides: 12,
      cols: 4,
      usePips: false,
      failMax: 2,         // 1–2 (16.7%) falla; 3–12 (83.3%) éxito
      openCritMin: 11,    // 11–12 (16.7%) crítico; 3–10 (66.7%) abre normal
      hardMin: 9,         // 9–12 (33.3%) rompe escudo / fuga 3+
      finalEscapeMin: 7,  // 7–12 (50.0%) fuga Recta Final
      evenList: '2, 4, …, 12',
      evenHint: '2, 4, …, 12',
      helpNote: 'Equivalente matemático exacto al d6 (0.0 pp de desviación en todas las jugadas).',
      normal: {
        belt: [1, 2],
        chaos: [3, 4, 5, 6],
        steal: [7, 8],
        spy: [9, 10],
        power: [11, 12]
      },
      normalSummary: '1–2 Cinta · 3–6 Caos · 7–8 Robo · 9–10 Espía · 11–12 Poder Absoluto.'
    },
    20: {
      sides: 20,
      cols: 5,
      usePips: false,
      failMax: 3,         // 1–3 (15.0%) falla; 4–20 (85.0%) éxito
      openCritMin: 18,    // 18–20 (15.0%) crítico; 4–17 (70.0%) abre normal
      hardMin: 14,        // 14–20 (35.0%) rompe escudo / fuga 3+
      finalEscapeMin: 11, // 11–20 (50.0%) fuga Recta Final
      evenList: '2, 4, …, 20',
      evenHint: '2, 4, …, 20',
      helpNote: 'Alta granularidad muy fiel al d6 (desviación máxima de solo 3.3 pp).',
      normal: {
        belt: [1, 2, 3],
        chaos: [4, 5, 6, 7, 8, 9, 10],
        steal: [11, 12, 13, 14],
        spy: [15, 16, 17],
        power: [18, 19, 20]
      },
      normalSummary: '1–3 Cinta · 4–10 Caos · 11–14 Robo · 15–17 Espía · 18–20 Poder Absoluto.'
    }
  };

  function parseDieSides(raw) {
    const n = Number(raw);
    return VALID_DIE_SIDES.includes(n) ? n : 6;
  }

  function formatSpan(from, to) {
    return from === to ? String(from) : `${from}–${to}`;
  }

  function getDieConfig(sides) {
    return DICE_CONFIGS[parseDieSides(sides)];
  }

  function getDieRanges(cfg) {
    return {
      failRange: formatSpan(1, cfg.failMax),
      okRange: formatSpan(cfg.failMax + 1, cfg.sides),
      openNormalRange: formatSpan(cfg.failMax + 1, cfg.openCritMin - 1),
      openCritRange: formatSpan(cfg.openCritMin, cfg.sides),
      hardRange: formatSpan(cfg.hardMin, cfg.sides),
      finalRange: formatSpan(cfg.finalEscapeMin, cfg.sides)
    };
  }

  function getNormalOutcomeKey(cfg, roll) {
    for (const [key, faces] of Object.entries(cfg.normal)) {
      if (faces.includes(roll)) return key;
    }
    return 'power';
  }

  const CHAOS_CARDS = [
    {
      id: 'robin_hood',
      icon: '🏹',
      title: 'Robin Hood',
      desc: 'Elige a otros 2 jugadores activos (sin 🛡️ Escudo) y oblígales a intercambiar sus regalos. (Si no hay 2 elegibles, haz un Robo normal; si nadie es robable, cobra +1🪙).'
    },
    {
      id: 'hot_potato',
      icon: '🥔',
      title: 'La Patata Caliente',
      desc: 'Si tu regalo está ABIERTO y quedan cerrados, puedes endosárselo a quien quieras (sin 🛡️) y coger un regalo cerrado (víctima +1🪙). Si no, haces un Robo normal (víctima +1🪙).'
    },
    {
      id: 'customs',
      icon: '🛃',
      title: 'Inspección de Aduanas',
      desc: 'Elige 1 regalo cerrado de otra persona: ¡se abre ahora mismo para que todos lo vean! (Se queda con su dueño). Si ya están todos abiertos, cobras +1🪙 de la banca.'
    },
    {
      id: 'blackout',
      icon: '⚡',
      title: 'Apagón',
      desc: '¡Se rompen TODOS los 🛡️ Escudos activos de la mesa! Todos los que tengan escudo deben entregarlo ahora. Si no había ningún escudo activo, cobras +1🪙 de la banca.'
    },
    {
      id: 'pickpocket',
      icon: '🦝',
      title: 'Carterista',
      desc: 'Robas 1🪙 a otro jugador que tenga al menos una moneda. Si nadie en la mesa tiene monedas aún, cobras +1🪙 de la banca.'
    }
  ];

  const ACTION_META = {
    save: {
      title: '💰 Ahorrar',
      badge: 'Gratis'
    },
    normal: {
      title: '🎲 Tirada Normal',
      badge: 'Gratis · Obligatorio'
    },
    spy: {
      title: '🕵️ Espiar',
      badge: 'Paga 1🪙'
    },
    shield: {
      title: '🛡️ Intentar Escudo',
      badge: 'Paga 1🪙'
    },
    open: {
      title: '📦 Abrir tu Regalo',
      badge: 'Paga 1 / 2🪙'
    },
    targeted_steal: {
      title: '🥷 Robo a Medida',
      badge: 'Paga 2🪙'
    },
    escape: {
      title: '🏆 La Fuga',
      badge: 'Paga 2🪙 · Regalo abierto'
    }
  };

  // State
  const state = {
    diceMode: localStorage.getItem('bs_diceMode') || localStorage.getItem('ws_diceMode') || 'virtual',
    dieSides: parseDieSides(localStorage.getItem('bs_dieSides')),
    musicEnabled: (localStorage.getItem('bs_musicEnabled') ?? localStorage.getItem('ws_musicEnabled')) === 'true',
    musicTrack: localStorage.getItem('bs_musicTrack') || localStorage.getItem('ws_musicTrack') || 'cycle',
    musicVolume: Math.min(100, Math.max(10, Number(localStorage.getItem('bs_musicVolume') || localStorage.getItem('ws_musicVolume')) || 40)),
    sfxEnabled: (localStorage.getItem('bs_sfxEnabled') ?? localStorage.getItem('ws_sfxEnabled')) !== 'false',
    playerCount: Math.min(20, Math.max(3, Number(localStorage.getItem('bs_playerCount') || localStorage.getItem('ws_playerCount')) || 7)),
    turnNumber: Math.max(1, Number(localStorage.getItem('bs_turnNumber')) || 1),
    currentAction: null,
    targetHasShield: false,
    escapeFinalTwo: false,
    rolling: false,
    chaosRevealed: false,
    chaosDeck: []
  };

  function formatRange(from, to) {
    return from === to ? `${from}º` : `${from}º–${to}º`;
  }

  // 2 proportional tiers: 1st half (1 coin) / 2nd half (2 coins)
  function getOpenTiersText(n) {
    const mid = Math.ceil(n / 2);
    const r1 = formatRange(1, mid);
    const r2 = formatRange(mid + 1, n);
    return `${r1}: 1🪙 · ${r2}: 2🪙`;
  }

  function getActionHint(actionKey, cfg, playerCount) {
    const r = getDieRanges(cfg);
    switch (actionKey) {
      case 'save':
        return `Saca ${r.okRange} para cobrar +1🪙. Con ${r.failRange} fallas.`;
      case 'normal':
        return cfg.normalSummary;
      case 'spy':
        return `Paga 1🪙 a la banca. Saca ${r.okRange} para leer en secreto 1 papelito cerrado.`;
      case 'shield':
        return `Paga 1🪙 a la banca. Saca PAR (${cfg.evenHint}) para blindarte 1 turno.`;
      case 'open':
        return `${getOpenTiersText(playerCount)}. ${r.failRange} falla · ${r.openNormalRange} abre · ${r.openCritRange} abre + cambio opcional.`;
      case 'targeted_steal':
        return `Elige víctima antes y paga 2🪙. Sin 🛡️: ${r.okRange} · Con 🛡️: ${r.hardRange}.`;
      case 'escape':
        return `Paga 2🪙 a la banca. 3+ jugadores: ${r.hardRange} · Recta Final (2 jugadores): ${r.finalRange}.`;
      default:
        return '';
    }
  }

  // Haptics (Android / supported devices)
  function vibrate(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) {}
  }

  // Screen Wake Lock (keeps screen awake on the table)
  let wakeLock = null;
  async function requestWakeLock() {
    try {
      if ('wakeLock' in navigator && document.visibilityState === 'visible') {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => {
          wakeLock = null;
        });
      }
    } catch (_) {}
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      requestWakeLock();
    }
  });

  // Toast helper
  let toastTimer = null;
  function showToast(message) {
    const el = $('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, 2400);
  }

  // Lightweight confetti burst for epic outcomes
  function launchConfetti() {
    const layer = $('confetti-layer');
    if (!layer) return;
    layer.innerHTML = '';
    const colors = ['#f59e0b', '#fbbf24', '#10b981', '#a855f7', '#38bdf8', '#f43f5e'];
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.28}s`;
      piece.style.animationDuration = `${1.2 + Math.random() * 0.9}s`;
      piece.style.setProperty('--drift', `${(Math.random() - 0.5) * 140}px`);
      piece.style.setProperty('--rot', `${Math.random() * 720 - 360}deg`);
      layer.appendChild(piece);
    }
    setTimeout(() => {
      layer.innerHTML = '';
    }, 2300);
  }

  // DOM helpers
  const $ = (id) => document.getElementById(id);
  const screens = {
    choose: $('screen-choose'),
    market: $('screen-market'),
    roll: $('screen-roll'),
    result: $('screen-result')
  };

  function showScreen(name) {
    Object.entries(screens).forEach(([k, el]) => {
      el.classList.toggle('active', k === name);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function pulseShieldBanner() {
    const banner = $('shield-banner');
    if (!banner) return;
    banner.classList.remove('banner-pulse');
    void banner.offsetWidth;
    banner.classList.add('banner-pulse');
  }

  // Shuffle Chaos Deck (bag system so no back-to-back repeats)
  function drawChaosCard() {
    if (state.chaosDeck.length === 0) {
      state.chaosDeck = [...CHAOS_CARDS];
      for (let i = state.chaosDeck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [state.chaosDeck[i], state.chaosDeck[j]] = [state.chaosDeck[j], state.chaosDeck[i]];
      }
    }
    return state.chaosDeck.pop();
  }

  // Die face rendering helpers
  function renderIdleDieFace(faceEl, sides) {
    faceEl.classList.remove('die-number', 'die-number-wide', 'die-idle-label');
    if (sides === 6) {
      faceEl.textContent = '🎲';
    } else {
      faceEl.textContent = `d${sides}`;
      faceEl.classList.add('die-idle-label');
    }
  }

  function renderRollDieFace(faceEl, roll, sides) {
    faceEl.classList.remove('die-number', 'die-number-wide', 'die-idle-label');
    if (sides === 6) {
      faceEl.textContent = DIE_PIPS[roll];
    } else {
      faceEl.textContent = String(roll);
      faceEl.classList.add(roll >= 10 ? 'die-number-wide' : 'die-number');
    }
  }

  // Dynamically render physical die buttons (1..N)
  function renderPhysicalGrid(cfg) {
    const grid = $('physical-grid');
    if (!grid) return;
    grid.className = `physical-grid cols-${cfg.cols}`;
    grid.innerHTML = '';

    for (let i = 1; i <= cfg.sides; i++) {
      const btn = document.createElement('button');
      btn.className = cfg.usePips ? 'num-btn' : 'num-btn num-only';
      btn.dataset.roll = String(i);
      if (cfg.usePips) {
        btn.innerHTML = `<span class="pip">${DIE_PIPS[i]}</span><span>${i}</span>`;
      } else {
        btn.textContent = String(i);
      }
      grid.appendChild(btn);
    }
  }

  // Update all dynamic die-dependent hints/labels across the UI
  function applyDiceUI(cfg) {
    const r = getDieRanges(cfg);
    const dieTag = `d${cfg.sides}`;

    $('choose-save-desc').innerHTML =
      `Saca <strong>${r.okRange}</strong> para cobrar <strong>+1🪙</strong>. Con <strong>${r.failRange}</strong> fallas.`;
    $('choose-normal-desc').textContent = cfg.normalSummary;

    $('market-spy-desc').innerHTML =
      `<strong>${r.okRange}:</strong> Lees 1 papelito cerrado · <strong>${r.failRange}:</strong> Falla.`;
    $('market-shield-desc').innerHTML =
      `<strong>PAR (${cfg.evenList}):</strong> Blindado 1 turno · <strong>IMPAR:</strong> Falla.`;
    $('market-open-ranges').innerHTML =
      `<strong>${r.failRange}:</strong> Falla · <strong>${r.openNormalRange}:</strong> Abre · <strong>${r.openCritRange}:</strong> Abre + cambio opcional por cerrado.`;
    $('market-steal-desc').innerHTML =
      `Elige víctima antes. Sin 🛡️: <strong>${r.okRange}</strong> · Con 🛡️: <strong>${r.hardRange}</strong>.`;
    $('market-escape-desc').innerHTML =
      `Solo regalo <strong>abierto</strong>. <strong>${r.hardRange}</strong> (o <strong>${r.finalRange}</strong> si solo quedan 2): te lo quedas y sales del juego.`;

    $('seg-no-shield').textContent = `Sin Escudo (${r.okRange})`;
    $('seg-has-shield').textContent = `🛡️ Con Escudo (${r.hardRange})`;
    $('seg-escape-normal').textContent = `3+ jugadores (${r.hardRange})`;
    $('seg-escape-final').textContent = `🔥 Recta Final: 2 (${r.finalRange})`;

    $('btn-roll-virtual').textContent = cfg.sides === 6 ? '🎲 TIRAR EL DADO' : `🎲 TIRAR D${cfg.sides}`;
    $('physical-prompt').textContent = `Tira vuestro dado físico (${dieTag}) y pulsa el número:`;

    $('setting-die-help').textContent = cfg.helpNote;
    document.querySelectorAll('#die-selector [data-die-sides]').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.dieSides) === cfg.sides);
    });

    $('rules-die-label').textContent = dieTag;
    $('rules-die-summary').textContent = cfg.normalSummary;
    $('rules-open-crit').textContent = cfg.openCritMin === cfg.sides ? `un ${cfg.sides}` : r.openCritRange;
    $('rules-escape-normal').textContent = r.hardRange;
    $('rules-escape-final').textContent = r.finalRange;

    renderPhysicalGrid(cfg);

    if (state.currentAction) {
      $('roll-hint').textContent = getActionHint(state.currentAction, cfg, state.playerCount);
    }
    if (!state.rolling) {
      renderIdleDieFace($('die-face'), cfg.sides);
    }
  }

  // Settings Sync
  function applySettingsUI() {
    const cfg = getDieConfig(state.dieSides);
    const tiersText = getOpenTiersText(state.playerCount);

    $('turn-counter').textContent = `Turno #${state.turnNumber}`;
    $('mode-indicator').textContent =
      `${state.diceMode === 'virtual' ? '🎲 Dado Virtual' : '🔢 Dado Físico'} (d${cfg.sides}) · 👥 ${state.playerCount}`;

    $('set-dice-virtual').classList.toggle('active', state.diceMode === 'virtual');
    $('set-dice-physical').classList.toggle('active', state.diceMode === 'physical');

    $('virtual-dice-area').classList.toggle('hidden', state.diceMode !== 'virtual');
    $('physical-dice-area').classList.toggle('hidden', state.diceMode !== 'physical');

    $('players-count').textContent = String(state.playerCount);
    $('setting-tiers-preview').textContent = `Abrir regalo: ${tiersText}`;
    $('market-open-tiers').textContent = tiersText;
    $('rules-players-count').textContent = String(state.playerCount);
    $('rules-open-tiers').textContent = tiersText;

    applyDiceUI(cfg);

    $('toggle-music').checked = state.musicEnabled;
    $('select-music-track').value = state.musicTrack;
    $('music-volume').value = String(state.musicVolume);
    $('btn-skip-track').classList.toggle('hidden', !state.musicEnabled);
    $('toggle-sfx').checked = state.sfxEnabled;

    const musicBtn = $('btn-music-toggle');
    musicBtn.classList.toggle('active-music', state.musicEnabled);
    $('music-icon').textContent = state.musicEnabled ? '🎵' : '🔇';

    window.sabandijaAudio.setSfxEnabled(state.sfxEnabled);
    window.sabandijaAudio.setVolume(state.musicVolume / 100);
  }

  function setTurnNumber(n) {
    state.turnNumber = Math.max(1, n);
    localStorage.setItem('bs_turnNumber', String(state.turnNumber));
    $('turn-counter').textContent = `Turno #${state.turnNumber}`;
  }

  function setMusicTrack(trackId) {
    state.musicTrack = trackId;
    localStorage.setItem('bs_musicTrack', trackId);
    window.sabandijaAudio.setTrack(trackId);
    applySettingsUI();
  }

  function setMusicVolume(percent) {
    state.musicVolume = Math.min(100, Math.max(10, Number(percent) || 40));
    localStorage.setItem('bs_musicVolume', String(state.musicVolume));
    window.sabandijaAudio.setVolume(state.musicVolume / 100);
  }

  function setPlayerCount(n) {
    state.playerCount = Math.min(20, Math.max(3, n));
    localStorage.setItem('bs_playerCount', String(state.playerCount));
    applySettingsUI();
  }

  function setDiceMode(mode) {
    state.diceMode = mode;
    localStorage.setItem('bs_diceMode', mode);
    applySettingsUI();
  }

  function setDieSides(sides) {
    if (state.rolling) return;
    state.dieSides = parseDieSides(sides);
    localStorage.setItem('bs_dieSides', String(state.dieSides));
    applySettingsUI();
  }

  function setMusicEnabled(enabled) {
    state.musicEnabled = enabled;
    localStorage.setItem('bs_musicEnabled', String(enabled));
    if (enabled) {
      window.sabandijaAudio.startMusic();
    } else {
      window.sabandijaAudio.stopMusic();
    }
    applySettingsUI();
  }

  function setSfxEnabled(enabled) {
    state.sfxEnabled = enabled;
    localStorage.setItem('bs_sfxEnabled', String(enabled));
    applySettingsUI();
  }

  function resetNewGame() {
    state.chaosDeck = [];
    state.currentAction = null;
    state.targetHasShield = false;
    state.escapeFinalTwo = false;
    setTurnNumber(1);
    $('modal-settings').classList.add('hidden');
    showScreen('choose');
    pulseShieldBanner();
    showToast('🔄 Nueva partida lista · Mazo de Caos barajado');
  }

  // Prepare Roll Screen
  function openRollScreen(actionKey) {
    state.currentAction = actionKey;
    state.targetHasShield = false;
    state.escapeFinalTwo = false;
    state.chaosRevealed = false;
    const meta = ACTION_META[actionKey];
    const cfg = getDieConfig(state.dieSides);

    $('roll-badge').textContent = meta.badge;
    $('roll-title').textContent = meta.title;
    $('roll-hint').textContent = getActionHint(actionKey, cfg, state.playerCount);
    renderIdleDieFace($('die-face'), cfg.sides);

    const shieldBox = $('target-shield-box');
    const isSteal = actionKey === 'targeted_steal';
    shieldBox.classList.toggle('hidden', !isSteal);
    if (isSteal) {
      $('seg-no-shield').classList.add('active');
      $('seg-has-shield').classList.remove('active');
    }

    const escapeBox = $('escape-final-box');
    const isEscape = actionKey === 'escape';
    escapeBox.classList.toggle('hidden', !isEscape);
    if (isEscape) {
      $('seg-escape-normal').classList.add('active');
      $('seg-escape-final').classList.remove('active');
    }

    applySettingsUI();
    showScreen('roll');
  }

  // Evaluate Outcome
  function evaluateOutcome(action, roll, opts = {}) {
    const cfg = getDieConfig(opts.sides ?? state.dieSides);
    const targetHasShield = opts.targetHasShield ?? state.targetHasShield;
    const escapeFinalTwo = opts.escapeFinalTwo ?? state.escapeFinalTwo;
    const playerCount = opts.playerCount ?? state.playerCount;
    const r = getDieRanges(cfg);

    switch (action) {
      case 'save':
        if (roll <= cfg.failMax) {
          return {
            tone: 'fail',
            status: '¡PIFIA!',
            icon: '💸',
            title: 'Te tropiezas… ¡sin moneda!',
            desc: cfg.failMax === 1
              ? 'Has sacado un 1. No cobras nada este turno.'
              : `Has sacado un ${roll} (${r.failRange} falla). No cobras nada este turno.`,
            steps: ['Pasa el turno al siguiente jugador.']
          };
        }
        return {
          tone: 'success',
          status: '¡ÉXITO!',
          icon: '🪙',
          title: '¡Cobras +1 moneda!',
          desc: 'Ahorro seguro completado.',
          steps: ['Coge <strong>+1🪙</strong> de la banca y pasa el turno.']
        };

      case 'normal': {
        const outcomeKey = getNormalOutcomeKey(cfg, roll);
        if (outcomeKey === 'belt') {
          return {
            tone: 'success',
            status: 'ACCIÓN DE MESA',
            icon: '🔄',
            title: 'Cinta Transportadora',
            desc: 'Todos los jugadores activos pasan su regalo a la IZQUIERDA o a la DERECHA.',
            steps: [
              '<strong>Tú eliges el sentido</strong> (izquierda o derecha).',
              'Los jugadores con <strong>🛡️ Escudo se saltan</strong> (su regalo no se mueve).'
            ]
          };
        }
        if (outcomeKey === 'chaos') {
          return {
            tone: 'chaos',
            status: '¡CAOS!',
            icon: '🃏',
            title: '¡Carta de Caos!',
            desc: 'El destino manda. Pulsa el botón morado para revelar el evento obligatorio.',
            steps: [],
            isChaos: true
          };
        }
        if (outcomeKey === 'steal') {
          return {
            tone: 'success',
            status: 'OBLIGATORIO',
            icon: '🥷',
            title: 'El Gran Robo',
            desc: 'Estás obligado a cambiar tu regalo por el de otro jugador activo sin 🛡️ Escudo.',
            steps: [
              'Elige a un jugador sin Escudo e <strong>intercambia tu regalo</strong> por el suyo (con su papelito).',
              'La víctima cobra <strong>+1🪙 de compensación</strong> de la banca.',
              'Si todos los demás tienen 🛡️ Escudo, cobras <strong>+1🪙</strong> de la banca.'
            ]
          };
        }
        if (outcomeKey === 'spy') {
          return {
            tone: 'success',
            status: 'INTELIGENCIA',
            icon: '🕵️',
            title: 'El Espía',
            desc: 'Lee en secreto el papelito doblado de 1 regalo cerrado (tuyo o de otro).',
            steps: [
              'Pon cara de póker y vuelve a dejar el papelito en su regalo.',
              'Si ya están todos los regalos abiertos, cobra <strong>+1🪙</strong> de la banca.'
            ]
          };
        }
        return {
          tone: 'epic',
          status: '¡PODER ABSOLUTO!',
          icon: '👑',
          title: 'Poder Absoluto',
          desc: 'Elige UNA de estas dos recompensas:',
          steps: [
            '<strong>Opción 1:</strong> Ponte un <strong>🛡️ Escudo gratis</strong> (dura hasta tu próximo turno).',
            '<strong>Opción 2:</strong> <strong>Robo imparable</strong> — cambia tu regalo por el de quien quieras, incluso rompiendo su 🛡️ Escudo (víctima cobra <strong>+1🪙</strong>).'
          ]
        };
      }

      case 'spy':
        if (roll <= cfg.failMax) {
          return {
            tone: 'fail',
            status: '¡PIFIA!',
            icon: '👀',
            title: '¡Te pillan fisgoneando!',
            desc: cfg.failMax === 1
              ? 'Pierdes la moneda y no puedes mirar ningún papelito.'
              : `Has sacado un ${roll} (${r.failRange} falla). Pierdes la moneda y no puedes mirar ningún papelito.`,
            steps: ['Asegúrate de haber pagado <strong>1🪙</strong> a la banca.']
          };
        }
        return {
          tone: 'success',
          status: '¡ÉXITO!',
          icon: '🕵️',
          title: 'Espionaje limpio',
          desc: 'Coge el papelito de 1 regalo cerrado y léelo en secreto.',
          steps: [
            'Paga <strong>1🪙</strong> a la banca si no lo hiciste aún.',
            'Devuelve el papelito doblado a su regalo sin delatar nada.'
          ]
        };

      case 'shield':
        if (roll % 2 === 0) {
          return {
            tone: 'success',
            status: '¡PAR · BLINDADO!',
            icon: '🛡️',
            title: '¡Escudo activado!',
            desc: 'Tu regalo queda protegido hasta el inicio de tu próximo turno.',
            steps: [
              'Paga <strong>1🪙</strong> y coge la ficha de <strong>🛡️ Escudo</strong>.',
              'Te protege de robos normales, Robin Hood y Cinta Transportadora.'
            ]
          };
        }
        return {
          tone: 'fail',
          status: '¡IMPAR · FALLA!',
          icon: '🔓',
          title: '¡Candado defectuoso!',
          desc: 'Has sacado impar. Pierdes la moneda y te quedas sin Escudo.',
          steps: ['Asegúrate de haber pagado <strong>1🪙</strong> a la banca.']
        };

      case 'open':
        if (roll <= cfg.failMax) {
          return {
            tone: 'fail',
            status: '¡PIFIA!',
            icon: '📦',
            title: '¡El celo resiste!',
            desc: cfg.failMax === 1
              ? 'Has sacado un 1. Pierdes las monedas y tu regalo sigue CERRADO.'
              : `Has sacado un ${roll} (${r.failRange} falla). Pierdes las monedas y tu regalo sigue CERRADO.`,
            steps: [`Paga el coste actual (<strong>${getOpenTiersText(playerCount)}</strong>) y pasa el turno.`]
          };
        }
        if (roll >= cfg.openCritMin) {
          const privLabel = cfg.openCritMin === cfg.sides
            ? `Privilegio del ${cfg.sides}:`
            : `Privilegio del crítico (${r.openCritRange}):`;
          return {
            tone: 'epic',
            status: `¡CRÍTICO ${roll}!`,
            icon: '✨',
            title: '¡Unboxing con privilegio!',
            desc: 'Abre tu regalo delante de todos. ¡Si no te gusta, puedes cambiarlo al instante!',
            steps: [
              'Abre tu regalo para que toda la mesa lo vea.',
              `<strong>${privLabel}</strong> si lo odias, puedes <strong>cambiarlo ahora mismo por cualquier regalo CERRADO</strong> sin 🛡️ Escudo (esa víctima cobra <strong>+1🪙</strong>).`
            ]
          };
        }
        return {
          tone: 'success',
          status: '¡ABIERTO!',
          icon: '🎁',
          title: '¡Abre tu regalo!',
          desc: 'Quita el envoltorio y enséñaselo a toda la mesa. A partir de ahora juega visible.',
          steps: ['Si te gusta, ahorra 2🪙 para intentar <strong>🏆 La Fuga</strong>. Si es horrible… ¡buena suerte soltándolo!']
        };

      case 'targeted_steal': {
        const needed = targetHasShield ? cfg.hardMin : cfg.failMax + 1;
        if (roll >= needed) {
          return {
            tone: targetHasShield ? 'epic' : 'success',
            status: targetHasShield ? '¡ESCUDO ROTO!' : '¡ROBO EXITOSO!',
            icon: '🥷',
            title: targetHasShield ? '¡Escudo hecho trizas!' : '¡Golpe limpio!',
            desc: 'Te llevas el regalo de tu víctima e intercambias el tuyo por el suyo.',
            steps: [
              ...(targetHasShield ? ['La víctima <strong>pierde su 🛡️ Escudo</strong>.'] : []),
              'Intercambia tu regalo por el de la víctima (los papelitos viajan con su regalo).',
              'La víctima cobra <strong>+1🪙 de compensación</strong> de la banca.'
            ]
          };
        }
        let failDesc;
        if (targetHasShield) {
          if (cfg.sides === 6 && cfg.hardMin === 5) {
            failDesc = 'Necesitabas 5 o 6 para romper su 🛡️ Escudo. Pierdes las 2🪙.';
          } else if (cfg.hardMin === cfg.sides) {
            failDesc = `Necesitabas sacar ${cfg.sides} para romper su 🛡️ Escudo. Pierdes las 2🪙.`;
          } else {
            failDesc = `Necesitabas ${r.hardRange} para romper su 🛡️ Escudo. Pierdes las 2🪙.`;
          }
        } else {
          failDesc = cfg.failMax === 1
            ? 'Has sacado un 1. El robo falla y pierdes las 2🪙.'
            : `Has sacado un ${roll} (necesitabas ${r.okRange}). El robo falla y pierdes las 2🪙.`;
        }
        return {
          tone: 'fail',
          status: '¡FALLA EL GOLPE!',
          icon: '🚨',
          title: '¡Te pillaron con las manos en la masa!',
          desc: failDesc,
          steps: ['No hay intercambio. Pasa el turno al siguiente jugador.']
        };
      }

      case 'escape': {
        const needed = escapeFinalTwo ? cfg.finalEscapeMin : cfg.hardMin;
        if (roll >= needed) {
          return {
            tone: 'epic',
            status: '¡FUGA EXITOSA!',
            icon: '🏆',
            title: '¡TE LO QUEDAS PARA SIEMPRE!',
            desc: '¡Enhorabuena! Escapas de la partida con tu regalo asegurado.',
            steps: [
              'Paga <strong>2🪙</strong> y apártate de la ronda: ya nadie puede robarte ni mover tu regalo.',
              'Si solo queda <strong>1 jugador activo</strong> en la mesa, ¡la partida ha terminado!'
            ]
          };
        }
        const neededSpan = formatSpan(needed, cfg.sides);
        return {
          tone: 'fail',
          status: '¡ATRAPADO!',
          icon: '⛓️',
          title: '¡Fuga frustrada!',
          desc: `Necesitabas ${neededSpan}. Pierdes las 2🪙 y sigues en la mesa… ¡y ahora todos saben que amas ese regalo!`,
          steps: ['Paga <strong>2🪙</strong> a la banca y prepárate para defenderlo.']
        };
      }

      default:
        return {
          tone: 'success',
          status: 'LISTO',
          icon: '🎲',
          title: 'Turno resuelto',
          desc: '',
          steps: []
        };
    }
  }

  // Render Result
  function showResult(roll, sides = state.dieSides) {
    const resolvedSides = parseDieSides(sides);
    const res = evaluateOutcome(state.currentAction, roll, { sides: resolvedSides });
    state.chaosRevealed = false;

    const card = $('result-card');
    card.className = `result-card tone-${res.tone}`;
    // Trigger visual animation cleanly
    void card.offsetWidth;
    if (res.tone === 'fail') card.classList.add('anim-fail');
    if (res.tone === 'epic') card.classList.add('anim-epic');

    $('result-die-pill').textContent = resolvedSides === 6
      ? `${DIE_PIPS[roll]} ${roll}`
      : `🎲 d${resolvedSides} · ${roll}`;
    $('result-status-pill').textContent = res.status;
    $('result-icon').textContent = res.icon;
    $('result-title').textContent = res.title;
    $('result-desc').textContent = res.desc;

    const stepsEl = $('result-steps');
    stepsEl.innerHTML = '';
    res.steps.forEach((html) => {
      const div = document.createElement('div');
      div.className = 'step-chip';
      div.innerHTML = html;
      stepsEl.appendChild(div);
    });

    // Show "Corregir dado físico" only in physical mode
    $('btn-fix-roll').classList.toggle('hidden', state.diceMode !== 'physical');

    // Chaos handling
    const chaosBox = $('chaos-box');
    const drawBtn = $('btn-draw-chaos');
    const chaosCardEl = $('chaos-card');
    const nextBtn = $('btn-next-turn');

    if (res.isChaos) {
      chaosBox.classList.remove('hidden');
      drawBtn.classList.remove('hidden');
      chaosCardEl.classList.add('hidden');
      nextBtn.classList.add('hidden');
      window.sabandijaAudio.playChaos();
      vibrate([40, 40, 80]);
    } else {
      chaosBox.classList.add('hidden');
      nextBtn.classList.remove('hidden');
      if (res.tone === 'epic') {
        window.sabandijaAudio.playEpic();
        vibrate([30, 40, 30, 40, 90]);
        launchConfetti();
      } else if (res.tone === 'fail') {
        window.sabandijaAudio.playFail();
        vibrate([90, 50, 120]);
      } else {
        window.sabandijaAudio.playSuccess();
        vibrate(35);
      }
    }

    showScreen('result');
  }

  // Virtual Roll Animation
  function triggerVirtualRoll() {
    if (state.rolling) return;
    state.rolling = true;
    const sides = state.dieSides;
    const dieBox = $('virtual-die');
    const dieFace = $('die-face');
    const rollBtn = $('btn-roll-virtual');

    dieBox.classList.add('rolling');
    rollBtn.disabled = true;

    let ticks = 0;
    const totalTicks = 12;
    const timer = setInterval(() => {
      const preview = Math.floor(Math.random() * sides) + 1;
      renderRollDieFace(dieFace, preview, sides);
      window.sabandijaAudio.playRollTick();
      if (ticks % 3 === 0) vibrate(12);
      ticks++;
      if (ticks >= totalTicks) {
        clearInterval(timer);
        const finalRoll = Math.floor(Math.random() * sides) + 1;
        renderRollDieFace(dieFace, finalRoll, sides);
        dieBox.classList.remove('rolling');
        rollBtn.disabled = false;
        state.rolling = false;
        setTimeout(() => showResult(finalRoll, sides), 180);
      }
    }, 65);
  }

  // Event Listeners
  document.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openRollScreen(btn.dataset.action);
    });
  });

  $('btn-open-market').addEventListener('click', () => showScreen('market'));
  $('btn-market-back').addEventListener('click', () => showScreen('choose'));
  $('btn-roll-back').addEventListener('click', () => {
    const marketActions = ['spy', 'shield', 'open', 'targeted_steal', 'escape'];
    showScreen(marketActions.includes(state.currentAction) ? 'market' : 'choose');
  });

  $('btn-fix-roll').addEventListener('click', () => {
    if (state.chaosRevealed) return;
    showScreen('roll');
  });

  $('seg-no-shield').addEventListener('click', () => {
    state.targetHasShield = false;
    $('seg-no-shield').classList.add('active');
    $('seg-has-shield').classList.remove('active');
  });

  $('seg-has-shield').addEventListener('click', () => {
    state.targetHasShield = true;
    $('seg-has-shield').classList.add('active');
    $('seg-no-shield').classList.remove('active');
  });

  $('seg-escape-normal').addEventListener('click', () => {
    state.escapeFinalTwo = false;
    $('seg-escape-normal').classList.add('active');
    $('seg-escape-final').classList.remove('active');
  });

  $('seg-escape-final').addEventListener('click', () => {
    state.escapeFinalTwo = true;
    $('seg-escape-final').classList.add('active');
    $('seg-escape-normal').classList.remove('active');
  });

  $('btn-roll-virtual').addEventListener('click', triggerVirtualRoll);

  $('physical-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('.num-btn');
    if (!btn) return;
    const roll = Number(btn.dataset.roll);
    if (!Number.isInteger(roll) || roll < 1 || roll > state.dieSides) return;
    showResult(roll, state.dieSides);
  });

  $('btn-draw-chaos').addEventListener('click', () => {
    state.chaosRevealed = true;
    const card = drawChaosCard();
    $('chaos-icon').textContent = card.icon;
    $('chaos-title').textContent = card.title;
    $('chaos-desc').textContent = card.desc;
    $('btn-draw-chaos').classList.add('hidden');
    $('btn-fix-roll').classList.add('hidden');
    $('chaos-card').classList.remove('hidden');
    $('btn-next-turn').classList.remove('hidden');
    window.sabandijaAudio.playChaos();
    vibrate([40, 30, 70]);
  });

  $('btn-next-turn').addEventListener('click', () => {
    state.currentAction = null;
    setTurnNumber(state.turnNumber + 1);
    showScreen('choose');
    pulseShieldBanner();
  });

  // Modals & Settings
  $('btn-settings').addEventListener('click', () => $('modal-settings').classList.remove('hidden'));
  $('btn-rules').addEventListener('click', () => $('modal-rules').classList.remove('hidden'));
  $('btn-music-toggle').addEventListener('click', () => setMusicEnabled(!state.musicEnabled));
  $('btn-new-game').addEventListener('click', resetNewGame);

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => $(btn.dataset.close).classList.add('hidden'));
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.add('hidden');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.add('hidden'));
    }
  });

  $('set-dice-virtual').addEventListener('click', () => setDiceMode('virtual'));
  $('set-dice-physical').addEventListener('click', () => setDiceMode('physical'));
  document.querySelectorAll('#die-selector [data-die-sides]').forEach((btn) => {
    btn.addEventListener('click', () => setDieSides(Number(btn.dataset.dieSides)));
  });
  $('btn-players-minus').addEventListener('click', () => setPlayerCount(state.playerCount - 1));
  $('btn-players-plus').addEventListener('click', () => setPlayerCount(state.playerCount + 1));
  $('toggle-music').addEventListener('change', (e) => setMusicEnabled(e.target.checked));
  $('select-music-track').addEventListener('change', (e) => setMusicTrack(e.target.value));
  $('btn-skip-track').addEventListener('click', () => window.sabandijaAudio.nextTrack());
  $('music-volume').addEventListener('input', (e) => setMusicVolume(e.target.value));
  $('toggle-sfx').addEventListener('change', (e) => setSfxEnabled(e.target.checked));

  window.sabandijaAudio.setOnSelectionChange((newTrackId) => {
    state.musicTrack = newTrackId;
    localStorage.setItem('bs_musicTrack', newTrackId);
    $('select-music-track').value = newTrackId;
  });

  window.sabandijaAudio.setOnTrackChange((track) => {
    const label = $('now-playing-label');
    if (!track || !state.musicEnabled) {
      label.textContent = 'Apagada';
    } else {
      const prefix = state.musicTrack === 'cycle' ? '🔀 ' : '';
      label.textContent = `Sonando: ${prefix}${track.name}`;
      showToast(`🎵 ${prefix}${track.name}`);
    }
  });

  // Expose dice engine for verification / debugging
  window.sabandijaDice = {
    VALID_DIE_SIDES,
    DICE_CONFIGS,
    parseDieSides,
    formatSpan,
    getDieConfig,
    getDieRanges,
    getNormalOutcomeKey,
    getActionHint,
    evaluateOutcome
  };

  // Initial setup
  window.sabandijaAudio.setTrack(state.musicTrack);
  window.sabandijaAudio.setVolume(state.musicVolume / 100);
  applySettingsUI();

  // Request Wake Lock & resume saved music on first user gesture
  const onFirstGesture = () => {
    requestWakeLock();
    if (state.musicEnabled) window.sabandijaAudio.startMusic();
  };
  document.addEventListener('pointerdown', onFirstGesture, { once: true });
})();
