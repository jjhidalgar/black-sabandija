(() => {
  const DIE_PIPS = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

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
      badge: 'Gratis',
      hint: 'Saca 2–6 para cobrar +1🪙. Con 1 fallas.'
    },
    normal: {
      title: '🎲 Tirada Normal',
      badge: 'Gratis · Obligatorio',
      hint: '1 Cinta · 2/4 Caos · 3 Robo · 5 Espía · 6 Poder Absoluto.'
    },
    spy: {
      title: '🕵️ Espiar',
      badge: 'Paga 1🪙',
      hint: 'Paga 1🪙 a la banca. Saca 2–6 para leer en secreto 1 papelito cerrado.'
    },
    shield: {
      title: '🛡️ Intentar Escudo',
      badge: 'Paga 1🪙',
      hint: 'Paga 1🪙 a la banca. Saca PAR (2, 4 o 6) para blindarte 1 turno.'
    },
    open: {
      title: '📦 Abrir tu Regalo',
      badge: 'Paga 1 / 2🪙',
      hint: ''
    },
    targeted_steal: {
      title: '🥷 Robo a Medida',
      badge: 'Paga 2🪙',
      hint: 'Elige víctima antes y paga 2🪙. Sin 🛡️: 2–6 · Con 🛡️: 5–6.'
    },
    escape: {
      title: '🏆 La Fuga',
      badge: 'Paga 2🪙 · Regalo abierto',
      hint: 'Paga 2🪙 a la banca. 3+ jugadores: 5–6 · Recta Final (2 jugadores): 4–6.'
    }
  };

  // State
  const state = {
    diceMode: localStorage.getItem('bs_diceMode') || localStorage.getItem('ws_diceMode') || 'virtual',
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

  // Settings Sync
  function applySettingsUI() {
    const tiersText = getOpenTiersText(state.playerCount);

    $('turn-counter').textContent = `Turno #${state.turnNumber}`;
    $('mode-indicator').textContent =
      `${state.diceMode === 'virtual' ? '🎲 Dado Virtual' : '🔢 Dado Físico'} · 👥 ${state.playerCount}`;

    $('set-dice-virtual').classList.toggle('active', state.diceMode === 'virtual');
    $('set-dice-physical').classList.toggle('active', state.diceMode === 'physical');

    $('virtual-dice-area').classList.toggle('hidden', state.diceMode !== 'virtual');
    $('physical-dice-area').classList.toggle('hidden', state.diceMode !== 'physical');

    $('players-count').textContent = String(state.playerCount);
    $('setting-tiers-preview').textContent = `Abrir regalo: ${tiersText}`;
    $('market-open-tiers').textContent = tiersText;
    $('rules-players-count').textContent = String(state.playerCount);
    $('rules-open-tiers').textContent = tiersText;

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

    $('roll-badge').textContent = meta.badge;
    $('roll-title').textContent = meta.title;
    $('roll-hint').textContent =
      actionKey === 'open'
        ? `${getOpenTiersText(state.playerCount)}. 1 falla · 2–5 abre · 6 abre + cambio opcional.`
        : meta.hint;
    $('die-face').textContent = '🎲';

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
  function evaluateOutcome(action, roll) {
    switch (action) {
      case 'save':
        if (roll === 1) {
          return {
            tone: 'fail',
            status: '¡PIFIA!',
            icon: '💸',
            title: 'Te tropiezas… ¡sin moneda!',
            desc: 'Has sacado un 1. No cobras nada este turno.',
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

      case 'normal':
        if (roll === 1) {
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
        if (roll === 2 || roll === 4) {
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
        if (roll === 3) {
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
        if (roll === 5) {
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

      case 'spy':
        if (roll === 1) {
          return {
            tone: 'fail',
            status: '¡PIFIA!',
            icon: '👀',
            title: '¡Te pillan fisgoneando!',
            desc: 'Pierdes la moneda y no puedes mirar ningún papelito.',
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
        if (roll === 1) {
          return {
            tone: 'fail',
            status: '¡PIFIA!',
            icon: '📦',
            title: '¡El celo resiste!',
            desc: 'Has sacado un 1. Pierdes las monedas y tu regalo sigue CERRADO.',
            steps: [`Paga el coste actual (<strong>${getOpenTiersText(state.playerCount)}</strong>) y pasa el turno.`]
          };
        }
        if (roll === 6) {
          return {
            tone: 'epic',
            status: '¡CRÍTICO 6!',
            icon: '✨',
            title: '¡Unboxing con privilegio!',
            desc: 'Abre tu regalo delante de todos. ¡Si no te gusta, puedes cambiarlo al instante!',
            steps: [
              'Abre tu regalo para que toda la mesa lo vea.',
              '<strong>Privilegio del 6:</strong> si lo odias, puedes <strong>cambiarlo ahora mismo por cualquier regalo CERRADO</strong> sin 🛡️ Escudo (esa víctima cobra <strong>+1🪙</strong>).'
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
        const needed = state.targetHasShield ? 5 : 2;
        if (roll >= needed) {
          return {
            tone: state.targetHasShield ? 'epic' : 'success',
            status: state.targetHasShield ? '¡ESCUDO ROTO!' : '¡ROBO EXITOSO!',
            icon: '🥷',
            title: state.targetHasShield ? '¡Escudo hecho trizas!' : '¡Golpe limpio!',
            desc: 'Te llevas el regalo de tu víctima e intercambias el tuyo por el suyo.',
            steps: [
              ...(state.targetHasShield ? ['La víctima <strong>pierde su 🛡️ Escudo</strong>.'] : []),
              'Intercambia tu regalo por el de la víctima (los papelitos viajan con su regalo).',
              'La víctima cobra <strong>+1🪙 de compensación</strong> de la banca.'
            ]
          };
        }
        return {
          tone: 'fail',
          status: '¡FALLA EL GOLPE!',
          icon: '🚨',
          title: '¡Te pillaron con las manos en la masa!',
          desc: state.targetHasShield
            ? 'Necesitabas 5 o 6 para romper su 🛡️ Escudo. Pierdes las 2🪙.'
            : 'Has sacado un 1. El robo falla y pierdes las 2🪙.',
          steps: ['No hay intercambio. Pasa el turno al siguiente jugador.']
        };
      }

      case 'escape': {
        const needed = state.escapeFinalTwo ? 4 : 5;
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
        return {
          tone: 'fail',
          status: '¡ATRAPADO!',
          icon: '⛓️',
          title: '¡Fuga frustrada!',
          desc: `Necesitabas ${needed}–6. Pierdes las 2🪙 y sigues en la mesa… ¡y ahora todos saben que amas ese regalo!`,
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
  function showResult(roll) {
    const res = evaluateOutcome(state.currentAction, roll);
    state.chaosRevealed = false;

    const card = $('result-card');
    card.className = `result-card tone-${res.tone}`;
    // Trigger visual animation cleanly
    void card.offsetWidth;
    if (res.tone === 'fail') card.classList.add('anim-fail');
    if (res.tone === 'epic') card.classList.add('anim-epic');

    $('result-die-pill').textContent = `${DIE_PIPS[roll]} ${roll}`;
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
    const dieBox = $('virtual-die');
    const dieFace = $('die-face');
    const rollBtn = $('btn-roll-virtual');

    dieBox.classList.add('rolling');
    rollBtn.disabled = true;

    let ticks = 0;
    const totalTicks = 12;
    const timer = setInterval(() => {
      const preview = Math.floor(Math.random() * 6) + 1;
      dieFace.textContent = DIE_PIPS[preview];
      window.sabandijaAudio.playRollTick();
      if (ticks % 3 === 0) vibrate(12);
      ticks++;
      if (ticks >= totalTicks) {
        clearInterval(timer);
        const finalRoll = Math.floor(Math.random() * 6) + 1;
        dieFace.textContent = DIE_PIPS[finalRoll];
        dieBox.classList.remove('rolling');
        rollBtn.disabled = false;
        state.rolling = false;
        setTimeout(() => showResult(finalRoll), 180);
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

  document.querySelectorAll('.num-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const roll = Number(btn.dataset.roll);
      showResult(roll);
    });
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
