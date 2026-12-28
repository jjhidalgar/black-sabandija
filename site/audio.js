// Audio Engine for Black Sabandija
// Supports local CC-BY mystery MP3 tracks (with Cycle All) + Web Audio API synth & SFX.

const MUSIC_TRACKS = [
  {
    id: 'sneaky-snitch',
    name: '🦝 Sneaky Snitch',
    vibe: 'Sigilo travieso',
    src: 'music/sneaky-snitch.mp3'
  },
  {
    id: 'covert-affair',
    name: '🕵️ Covert Affair',
    vibe: 'Atraco elegante',
    src: 'music/covert-affair.mp3'
  },
  {
    id: 'hidden-agenda',
    name: '🎭 Hidden Agenda',
    vibe: 'Intriga y sospecha',
    src: 'music/hidden-agenda.mp3'
  },
  {
    id: 'spy-glass',
    name: '🎷 Spy Glass',
    vibe: 'Detective noir',
    src: 'music/spy-glass.mp3'
  },
  {
    id: 'synth-heist',
    name: '🎛️ Pulso Clandestino',
    vibe: 'Sintetizador tenso',
    src: null // Web Audio API procedural loop
  }
];

class SabandijaAudio {
  constructor() {
    this.ctx = null;
    this.musicRunning = false;
    this.musicInterval = null;
    this.step = 0;
    this.sfxEnabled = true;
    this.musicMaster = null;

    this.selectedTrackId = 'cycle';
    this.volume = 0.4;
    this.cycleQueue = [];
    this.currentPlayingTrack = null;
    this.onTrackChange = null;
    this.onSelectionChange = null;

    this.audioEl = new Audio();
    this.audioEl.preload = 'auto';
    this.audioEl.volume = this.volume;
    this.audioEl.addEventListener('ended', () => {
      if (this.musicRunning && this.selectedTrackId === 'cycle') {
        this._playNextInCycle();
      }
    });
  }

  getTracks() {
    return MUSIC_TRACKS;
  }

  setOnTrackChange(cb) {
    this.onTrackChange = cb;
  }

  setOnSelectionChange(cb) {
    this.onSelectionChange = cb;
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = enabled;
  }

  setVolume(vol) {
    this.volume = Math.max(0.05, Math.min(1, Number(vol) || 0.4));
    this.audioEl.volume = this.volume;
    if (this.musicMaster && this.ctx) {
      this.musicMaster.gain.setTargetAtTime(this.volume * 0.6, this.ctx.currentTime, 0.08);
    }
  }

  setTrack(trackId) {
    this.selectedTrackId = trackId;
    if (this.musicRunning) {
      this._stopAllMusicSources();
      this._startSelectedMusic();
    } else {
      this._notifyTrackChange(null);
    }
  }

  nextTrack() {
    if (!this.musicRunning) return;
    if (this.selectedTrackId === 'cycle') {
      this._stopAllMusicSources();
      this._playNextInCycle();
    } else {
      const idx = MUSIC_TRACKS.findIndex((t) => t.id === this.selectedTrackId);
      const next = MUSIC_TRACKS[(idx + 1) % MUSIC_TRACKS.length];
      this.setTrack(next.id);
      if (typeof this.onSelectionChange === 'function') {
        this.onSelectionChange(next.id);
      }
    }
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  startMusic() {
    if (this.musicRunning) return;
    this.musicRunning = true;
    this._startSelectedMusic();
  }

  stopMusic() {
    this.musicRunning = false;
    this._stopAllMusicSources();
    this._notifyTrackChange(null);
  }

  _notifyTrackChange(track) {
    this.currentPlayingTrack = track;
    if (typeof this.onTrackChange === 'function') {
      this.onTrackChange(track);
    }
  }

  _stopAllMusicSources() {
    try {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
    } catch (_) {}

    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    if (this.musicMaster && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        this.musicMaster.gain.cancelScheduledValues(now);
        this.musicMaster.gain.setValueAtTime(Math.max(this.musicMaster.gain.value, 0.001), now);
        this.musicMaster.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      } catch (_) {}
      const oldMaster = this.musicMaster;
      this.musicMaster = null;
      setTimeout(() => {
        try { oldMaster.disconnect(); } catch (_) {}
      }, 300);
    }
  }

  _startSelectedMusic() {
    if (this.selectedTrackId === 'cycle') {
      this.cycleQueue = [];
      this._playNextInCycle();
      return;
    }

    const track = MUSIC_TRACKS.find((t) => t.id === this.selectedTrackId) || MUSIC_TRACKS[0];
    if (track.src) {
      this._playMp3Track(track, true);
    } else {
      this._startSynthLoop(track);
    }
  }

  _playNextInCycle() {
    if (!this.musicRunning) return;
    const mp3Tracks = MUSIC_TRACKS.filter((t) => t.src);
    if (this.cycleQueue.length === 0) {
      const shuffled = [...mp3Tracks];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      if (this.currentPlayingTrack && shuffled.length > 1 && shuffled[shuffled.length - 1].id === this.currentPlayingTrack.id) {
        [shuffled[0], shuffled[shuffled.length - 1]] = [shuffled[shuffled.length - 1], shuffled[0]];
      }
      this.cycleQueue = shuffled;
    }
    const nextTrack = this.cycleQueue.pop();
    this._playMp3Track(nextTrack, false);
  }

  _playMp3Track(track, shouldLoop) {
    this.audioEl.loop = shouldLoop;
    this.audioEl.volume = this.volume;
    this.audioEl.src = track.src;
    this._notifyTrackChange(track);
    const playPromise = this.audioEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (this.musicRunning) {
          this._startSynthLoop(MUSIC_TRACKS.find((t) => !t.src));
        }
      });
    }
  }

  // --- Tense Heist Synth Loop ---
  _startSynthLoop(track) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    this._notifyTrackChange(track);
    this.musicMaster = ctx.createGain();
    this.musicMaster.gain.setValueAtTime(0.001, ctx.currentTime);
    this.musicMaster.gain.exponentialRampToValueAtTime(this.volume * 0.6, ctx.currentTime + 0.6);
    this.musicMaster.connect(ctx.destination);

    const bassPattern = [
      73.42, 0, 73.42, 0, 87.31, 0, 82.41, 0,
      73.42, 0, 73.42, 0, 69.30, 0, 65.41, 0
    ];
    const pingPattern = [
      0, 0, 0, 587.33, 0, 0, 0, 0,
      0, 0, 0, 554.37, 0, 0, 440.0, 0
    ];

    const tick = () => {
      if (!this.musicRunning || !this.ctx || !this.musicMaster) return;
      const now = this.ctx.currentTime;
      const idx = this.step % 16;

      this._playTick(now, idx % 2 === 0 ? 0.08 : 0.035);

      const freq = bassPattern[idx];
      if (freq > 0) this._playBass(now, freq, 0.22);

      const ping = pingPattern[idx];
      if (ping > 0 && Math.floor(this.step / 16) % 2 === 1) {
        this._playPing(now, ping);
      }

      if (idx === 0) this._playPad(now, 146.83, 4.1);

      this.step++;
    };

    tick();
    this.musicInterval = setInterval(tick, 268);
  }

  _playBass(time, freq, dur) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, time);
    filter.frequency.exponentialRampToValueAtTime(95, time + dur);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.55, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicMaster);

    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  _playTick(time, vol) {
    const bufferSize = this.ctx.sampleRate * 0.03;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(5500, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);

    noise.connect(hp);
    hp.connect(gain);
    gain.connect(this.musicMaster);
    noise.start(time);
  }

  _playPing(time, freq) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.12, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.65);

    osc.connect(gain);
    gain.connect(this.musicMaster);
    osc.start(time);
    osc.stop(time + 0.7);
  }

  _playPad(time, freq, dur) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.12, time + 1.0);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(gain);
    gain.connect(this.musicMaster);
    osc.start(time);
    osc.stop(time + dur + 0.05);
  }

  // --- Sound Effects ---
  playRollTick() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280 + Math.random() * 240, now);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playSuccess() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.08);
      gain.gain.setValueAtTime(0.18, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.3);
    });
  }

  playEpic() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.09);
      gain.gain.setValueAtTime(0.22, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.48);
    });
  }

  playFail() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [293.66, 261.63, 220.0];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now + i * 0.14);
      osc.frequency.linearRampToValueAtTime(f * 0.94, now + i * 0.14 + 0.14);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(900, now + i * 0.14);

      gain.gain.setValueAtTime(0.14, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.25);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.28);
    });
  }

  playChaos() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [220, 261.63, 311.13, 415.3].forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1400, now);
      lp.frequency.exponentialRampToValueAtTime(240, now + 0.55);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.6);
    });
  }
}

window.sabandijaAudio = new SabandijaAudio();
