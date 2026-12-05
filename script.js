/* ==========================================================================
   LOOM SPECTROSCOPE — CORE GAME ENGINE
   Weave the Light. Decode the Spectrum.
   Aim -> Rebound -> Disperse -> Match -> Unlock
   ========================================================================== */

'use strict';

// ============================================================================
// 1. CONSTANTS & REGISTRIES
// ============================================================================

const WORLD_W = 1200;
const WORLD_H = 720;
const STORAGE_KEY = 'loom_spectroscope_save_v1';

const GAME_STATES = Object.freeze({
  MENU: 'MENU',
  HOW_TO_PLAY: 'HOW_TO_PLAY',
  LEVEL_SELECT: 'LEVEL_SELECT',
  SETTINGS: 'SETTINGS',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
  GAME_COMPLETE: 'GAME_COMPLETE'
});

const SPECTRAL_BANDS = Object.freeze({
  RED:    { name: 'RED',    hex: '#ff3355', nm: '656nm', text: '#fff' },
  ORANGE: { name: 'ORANGE', hex: '#ff8c1a', nm: '610nm', text: '#090d16' },
  YELLOW: { name: 'YELLOW', hex: '#ffe600', nm: '589nm', text: '#090d16' },
  GREEN:  { name: 'GREEN',  hex: '#10e87a', nm: '520nm', text: '#090d16' },
  CYAN:   { name: 'CYAN',   hex: '#00f0ff', nm: '486nm', text: '#090d16' },
  BLUE:   { name: 'BLUE',   hex: '#3b82f6', nm: '445nm', text: '#fff' },
  VIOLET: { name: 'VIOLET', hex: '#b04bff', nm: '410nm', text: '#fff' }
});

const BAND_ORDER = ['RED', 'ORANGE', 'YELLOW', 'GREEN', 'CYAN', 'BLUE', 'VIOLET'];

const ELEMENT_SYMBOLS = Object.freeze({
  HYDROGEN: 'H',
  SODIUM: 'Na',
  HELIUM: 'He',
  OXYGEN: 'O',
  NEON: 'Ne'
});

// ============================================================================
// 2. LEVEL DEFINITIONS (5 DISTINCT HANDCRAFTED CHAMBERS)
// ============================================================================

const LEVEL_DEFINITIONS = [
  {
    id: 1,
    name: 'FIRST THREAD',
    difficulty: 'Easy / Tutorial',
    targetElement: 'HYDROGEN',
    requiredSpectrum: ['RED', 'CYAN'],
    theme: {
      bgTop: '#07112b',
      bgBottom: '#130b30',
      glowA: 'rgba(0, 240, 255, 0.14)',
      glowB: 'rgba(168, 85, 247, 0.14)',
      threadColor: 'rgba(0, 220, 255, 0.18)',
      frameWood: '#5c3a21',
      frameWoodLight: '#8c5a34'
    },
    emitter: { x: 160, y: 540, defaultAngle: -0.35 },
    penalties: { wall: 5, warp: 15, mismatch: 10, direct: 5 },
    beamSpeed: 640,
    bumpers: [
      { id: 'L1_B1', x: 340, y: 180, angle: -0.4712, length: 165 },
      { id: 'L1_B2', x: 940, y: 280, angle: 0.9442, length: 165 }
    ],
    spectroscopes: [
      { id: 'L1_S1', x: 640, y: 230, radius: 38, bands: ['RED', 'CYAN'], label: 'H-PRISM' }
    ],
    lock: { x: 900, y: 540, radius: 40 },
    barriers: [
      { x1: 510, y1: 380, x2: 510, y2: 650 },
      { x1: 350, y1: 340, x2: 460, y2: 440 }
    ],
    warpThreads: []
  },
  {
    id: 2,
    name: 'GOLDEN WEAVE',
    difficulty: 'Easy - Medium',
    targetElement: 'SODIUM',
    requiredSpectrum: ['YELLOW'],
    theme: {
      bgTop: '#10142e',
      bgBottom: '#1f102b',
      glowA: 'rgba(251, 191, 36, 0.16)',
      glowB: 'rgba(0, 240, 255, 0.12)',
      threadColor: 'rgba(251, 191, 36, 0.2)',
      frameWood: '#6b421c',
      frameWoodLight: '#a66d2e'
    },
    emitter: { x: 140, y: 360, defaultAngle: 0.0 },
    penalties: { wall: 12, warp: 20, mismatch: 15, direct: 15 },
    beamSpeed: 690,
    bumpers: [
      { id: 'L2_B1', x: 430, y: 155, angle: -0.190, length: 155 },
      { id: 'L2_B2', x: 310, y: 570, angle: 0.4154, length: 170 },
      { id: 'L2_B3', x: 970, y: 531, angle: -0.853, length: 170 }
    ],
    spectroscopes: [
      { id: 'L2_S1', x: 650, y: 550, radius: 36, bands: ['YELLOW'], label: 'Na-PRISM' },
      { id: 'L2_S2', x: 700, y: 220, radius: 34, bands: ['GREEN', 'BLUE'], label: 'Cu-FILTER' }
    ],
    lock: { x: 950, y: 270, radius: 38 },
    barriers: [
      { x1: 520, y1: 260, x2: 520, y2: 410 },
      { x1: 370, y1: 415, x2: 440, y2: 495 }
    ],
    warpThreads: [
      { id: 'L2_W1', type: 'static', x1: 480, y1: 465, x2: 820, y2: 465 },
      { id: 'L2_W2', type: 'static', x1: 480, y1: 635, x2: 820, y2: 635 },
      { id: 'L2_W3', type: 'static', x1: 560, y1: 300, x2: 810, y2: 365 }
    ]
  },
  {
    id: 3,
    name: 'CHROMATIC LOFT',
    difficulty: 'Medium',
    targetElement: 'HELIUM',
    requiredSpectrum: ['YELLOW', 'CYAN', 'VIOLET'],
    theme: {
      bgTop: '#0d0d30',
      bgBottom: '#230a38',
      glowA: 'rgba(168, 85, 247, 0.18)',
      glowB: 'rgba(0, 240, 255, 0.15)',
      threadColor: 'rgba(168, 85, 247, 0.22)',
      frameWood: '#51314e',
      frameWoodLight: '#834f7f'
    },
    emitter: { x: 130, y: 600, defaultAngle: -0.3 },
    penalties: { wall: 15, warp: 25, mismatch: 20, direct: 15 },
    beamSpeed: 710,
    bumpers: [
      { id: 'L3_B1', x: 300, y: 160, angle: -0.5725, length: 165 },
      { id: 'L3_B2', x: 980, y: 200, angle: 1.1275, length: 165 },
      { id: 'L3_B3', x: 720, y: 560, angle: -0.4433, length: 165 },
      { id: 'L3_B4', x: 380, y: 540, angle: 1.1205, length: 160 }
    ],
    spectroscopes: [
      { id: 'L3_S1', x: 570, y: 176, radius: 36, bands: ['YELLOW'], label: 'He-I' },
      { id: 'L3_S2', x: 850, y: 380, radius: 36, bands: ['CYAN', 'VIOLET'], label: 'He-II' },
      { id: 'L3_S3', x: 580, y: 310, radius: 32, bands: ['RED', 'GREEN'], label: 'X-TRAP' }
    ],
    lock: { x: 520, y: 340, radius: 38 },
    barriers: [
      { x1: 315, y1: 415, x2: 315, y2: 515 },
      { x1: 430, y1: 255, x2: 430, y2: 365 }
    ],
    warpThreads: [
      {
        id: 'L3_W1', type: 'moving',
        x1: 730, y1: 70, x2: 730, y2: 155,
        dx: 0, dy: 72, speed: 1.45, phase: 0.0
      },
      {
        id: 'L3_W2', type: 'moving',
        x1: 550, y1: 415, x2: 550, y2: 495,
        dx: 0, dy: 72, speed: 1.35, phase: 2.4
      },
      { id: 'L3_W3', type: 'static', x1: 640, y1: 245, x2: 780, y2: 245 }
    ]
  },
  {
    id: 4,
    name: 'ENTANGLED SPECTRUM',
    difficulty: 'Medium - Hard',
    targetElement: 'OXYGEN',
    requiredSpectrum: ['RED', 'BLUE', 'VIOLET'],
    theme: {
      bgTop: '#060c1f',
      bgBottom: '#160926',
      glowA: 'rgba(236, 72, 153, 0.16)',
      glowB: 'rgba(59, 130, 246, 0.16)',
      threadColor: 'rgba(236, 72, 153, 0.2)',
      frameWood: '#3a344c',
      frameWoodLight: '#60587a'
    },
    emitter: { x: 120, y: 160, defaultAngle: 0.22 },
    penalties: { wall: 15, warp: 30, mismatch: 20, direct: 15 },
    beamSpeed: 730,
    bumpers: [
      { id: 'L4_B1', x: 380, y: 560, angle: 0.1920, length: 175 },
      { id: 'L4_B2', x: 780, y: 280, angle: -0.4920, length: 180 },
      { id: 'L4_B3', x: 1060, y: 170, angle: 0.6231, length: 180 },
      { id: 'L4_B4', x: 1040, y: 560, angle: -0.7767, length: 180 },
      { id: 'L4_B5', x: 740, y: 570, angle: 0.5061, length: 180 }
    ],
    spectroscopes: [
      { id: 'L4_S1', x: 580, y: 420, radius: 36, bands: ['RED'], label: 'O-I' },
      { id: 'L4_S2', x: 1050, y: 365, radius: 36, bands: ['BLUE', 'VIOLET'], label: 'O-II' },
      { id: 'L4_S3', x: 455, y: 270, radius: 32, bands: ['YELLOW', 'GREEN'], label: 'N-TRAP' }
    ],
    lock: { x: 520, y: 190, radius: 38 },
    barriers: [
      { x1: 310, y1: 100, x2: 310, y2: 275 },
      { x1: 350, y1: 260, x2: 350, y2: 360 }
    ],
    warpThreads: [
      {
        id: 'L4_W1', type: 'moving',
        x1: 685, y1: 215, x2: 685, y2: 300,
        dx: 0, dy: 70, speed: 1.55, phase: 0.4
      },
      {
        id: 'L4_W2', type: 'timed',
        x1: 890, y1: 500, x2: 890, y2: 630,
        cycle: 4.8, warnAt: 1.8, activeAt: 3.0, phase: 0.0
      },
      {
        id: 'L4_W3', type: 'moving',
        x1: 485, y1: 290, x2: 565, y2: 290,
        dx: 70, dy: 0, speed: 1.5, phase: 1.5
      },
      { id: 'L4_W4', type: 'static', x1: 840, y1: 350, x2: 960, y2: 350 }
    ]
  },
  {
    id: 5,
    name: 'MASTERWEAVE',
    difficulty: 'Hard / Final',
    targetElement: 'NEON',
    requiredSpectrum: ['RED', 'ORANGE', 'CYAN'],
    theme: {
      bgTop: '#08051a',
      bgBottom: '#1c0836',
      glowA: 'rgba(255, 140, 26, 0.16)',
      glowB: 'rgba(0, 240, 255, 0.18)',
      threadColor: 'rgba(255, 140, 26, 0.2)',
      frameWood: '#4e2f1e',
      frameWoodLight: '#9c6638'
    },
    emitter: { x: 130, y: 560, defaultAngle: -0.25 },
    penalties: { wall: 18, warp: 30, mismatch: 25, direct: 20 },
    beamSpeed: 760,
    bumpers: [
      { id: 'L5_B1', x: 240, y: 170, angle: -0.6475, length: 165 },
      { id: 'L5_B2', x: 640, y: 170, angle: 0.1379, length: 165 },
      { id: 'L5_B3', x: 960, y: 260, angle: 1.0681, length: 165 },
      { id: 'L5_B4', x: 870, y: 560, angle: -0.6615, length: 165 },
      { id: 'L5_B5', x: 400, y: 580, angle: 0.9058, length: 165 },
      { id: 'L5_B6', x: 470, y: 340, angle: -0.5201, length: 160 },
      { id: 'L5_B7', x: 780, y: 330, angle: 0.72, length: 105 }
    ],
    spectroscopes: [
      { id: 'L5_S1', x: 440, y: 170, radius: 36, bands: ['RED'], label: 'Ne-I' },
      { id: 'L5_S2', x: 915, y: 410, radius: 36, bands: ['ORANGE'], label: 'Ne-II' },
      { id: 'L5_S3', x: 635, y: 570, radius: 36, bands: ['CYAN'], label: 'Ne-III' },
      { id: 'L5_S4', x: 580, y: 270, radius: 30, bands: ['VIOLET', 'YELLOW'], label: 'VOID-TRAP' }
    ],
    lock: { x: 670, y: 390, radius: 40 },
    barriers: [
      { x1: 290, y1: 380, x2: 290, y2: 620 },
      { x1: 350, y1: 255, x2: 350, y2: 370 }
    ],
    warpThreads: [
      {
        id: 'L5_W1', type: 'moving',
        x1: 535, y1: 75, x2: 535, y2: 145,
        dx: 0, dy: 55, speed: 1.65, phase: 0.2
      },
      {
        id: 'L5_W2', type: 'timed',
        x1: 745, y1: 510, x2: 745, y2: 625,
        cycle: 4.5, warnAt: 1.7, activeAt: 2.9, phase: 0.8
      },
      {
        id: 'L5_W3', type: 'rotor',
        cx: 570, cy: 445, radius: 102, armCount: 1,
        angularSpeed: 1.35, phase: 1.8
      }
    ]
  }
];

// ============================================================================
// 3. PROCEDURAL WEB AUDIO ENGINE
// ============================================================================

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.soundEnabled = true;
    this.musicEnabled = true;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setSoundEnabled(enabled) {
    this.soundEnabled = enabled;
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
  }

  playTone(freq, duration, type = 'sine', volume = 0.14, freqEnd = null, delay = 0) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playClick() {
    this.playTone(620, 0.07, 'triangle', 0.08, 860);
  }

  playLaunch() {
    this.playTone(340, 0.22, 'sine', 0.14, 920);
    this.playTone(680, 0.18, 'triangle', 0.07, 1280, 0.02);
  }

  playBounce(bounceCount = 1) {
    const base = 440 * Math.pow(1.09, Math.min(bounceCount, 8));
    this.playTone(base, 0.16, 'triangle', 0.14, base * 1.25);
    this.playTone(base * 2, 0.1, 'sine', 0.06, base * 1.5);
  }

  playSpectroscope(bandCount = 2) {
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
    const count = Math.min(notes.length, Math.max(2, bandCount + 1));
    for (let i = 0; i < count; i++) {
      this.playTone(notes[i], 0.34, 'sine', 0.09, notes[i] * 1.03, i * 0.045);
    }
  }

  playMatch() {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      this.playTone(f, 0.55, 'triangle', 0.1, f * 1.01, idx * 0.05);
    });
  }

  playMismatch() {
    this.playTone(210, 0.25, 'sawtooth', 0.08, 130);
    this.playTone(196, 0.28, 'triangle', 0.1, 115, 0.04);
  }

  playWarpHit() {
    this.playTone(280, 0.24, 'sawtooth', 0.11, 75);
    this.playTone(170, 0.3, 'square', 0.06, 55, 0.03);
  }

  playLevelComplete() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    fanfare.forEach((f, i) => {
      this.playTone(f, 0.45, 'sine', 0.11, f, i * 0.075);
    });
  }

  playGameOver() {
    const descend = [392.0, 349.23, 293.66, 220.0];
    descend.forEach((f, i) => {
      this.playTone(f, 0.42, 'triangle', 0.1, f * 0.96, i * 0.11);
    });
  }

  playVictory() {
    const chords = [
      [523.25, 659.25, 783.99],
      [587.33, 739.99, 880.0],
      [659.25, 830.61, 987.77],
      [783.99, 987.77, 1174.66, 1567.98]
    ];
    chords.forEach((chord, ci) => {
      chord.forEach((f) => {
        this.playTone(f, 0.72, 'sine', 0.08, f * 1.005, ci * 0.18);
      });
    });
  }

  startMusic() {
    if (!this.musicEnabled || this.musicTimer !== null) return;
    const scale = [196.0, 246.94, 293.66, 329.63, 392.0, 440.0, 587.33, 493.88];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const note = scale[this.musicStep % scale.length];
      this.musicStep++;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.028, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.6);
    }, 1150);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

// ============================================================================
// 4. PARTICLE & FLOATING FEEDBACK SYSTEMS
// ============================================================================

class ParticleSystem {
  constructor(maxParticles = 420) {
    this.particles = [];
    this.rings = [];
    this.maxParticles = maxParticles;
  }

  clear() {
    this.particles.length = 0;
    this.rings.length = 0;
  }

  spawnBurst(x, y, color, count = 16, speedMin = 50, speedMax = 220, size = 3.2, life = 0.65) {
    const scale = game.settings.effectsEnabled ? 1 : 0.35;
    const total = Math.max(2, Math.round(count * scale));
    for (let i = 0; i < total; i++) {
      if (this.particles.length >= this.maxParticles) {
        this.particles.shift();
      }
      const angle = Math.random() * Math.PI * 2;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: size * (0.65 + Math.random() * 0.7),
        color,
        life,
        maxLife: life,
        drag: 0.94
      });
    }
  }

  spawnSpectralBurst(x, y, bandNames, countPerBand = 8) {
    const list = bandNames && bandNames.length ? bandNames : BAND_ORDER;
    list.forEach((name) => {
      const band = SPECTRAL_BANDS[name];
      if (band) {
        this.spawnBurst(x, y, band.hex, countPerBand, 70, 260, 3.6, 0.78);
      }
    });
  }

  spawnTrailDot(x, y, color) {
    if (!game.settings.effectsEnabled && Math.random() > 0.35) return;
    if (this.particles.length >= this.maxParticles) {
      this.particles.shift();
    }
    this.particles.push({
      x: x + (Math.random() - 0.5) * 4,
      y: y + (Math.random() - 0.5) * 4,
      vx: (Math.random() - 0.5) * 28,
      vy: (Math.random() - 0.5) * 28,
      size: 2.2 + Math.random() * 1.6,
      color,
      life: 0.42,
      maxLife: 0.42,
      drag: 0.92
    });
  }

  spawnRing(x, y, color, maxRadius = 70, duration = 0.55) {
    this.rings.push({ x, y, color, radius: 10, maxRadius, life: duration, maxLife: duration });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      const damp = Math.pow(p.drag, dt * 60);
      p.vx *= damp;
      p.vy *= damp;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      const progress = 1 - r.life / r.maxLife;
      r.radius = 8 + (r.maxRadius - 8) * (1 - Math.pow(1 - progress, 2));
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      const alpha = Math.max(0, r.life / r.maxLife);
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}

// ============================================================================
// 5. BACKGROUND WEAVE & ATMOSPHERE
// ============================================================================

class BackgroundWeave {
  constructor() {
    this.dust = [];
    this.threads = [];
    this.menuBeams = [];
    this.init();
  }

  init() {
    for (let i = 0; i < 55; i++) {
      this.dust.push({
        x: Math.random() * WORLD_W,
        y: Math.random() * WORLD_H,
        r: 0.9 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 14,
        vy: -6 - Math.random() * 14,
        alpha: 0.15 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2
      });
    }

    const threadColors = ['#00f0ff', '#a855f7', '#ec4899', '#fbbf24', '#10b981'];
    for (let i = 0; i < 12; i++) {
      this.threads.push({
        yBase: 60 + (i / 11) * (WORLD_H - 120),
        amp: 16 + Math.random() * 24,
        freq: 0.004 + Math.random() * 0.003,
        speed: 0.45 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        color: threadColors[i % threadColors.length]
      });
    }

    for (let i = 0; i < 5; i++) {
      this.menuBeams.push({
        x: 150 + i * 220,
        angle: -0.25 + (i % 3) * 0.16,
        width: 48 + (i % 2) * 32,
        color: threadColors[i % threadColors.length],
        speed: 0.25 + i * 0.07
      });
    }
  }

  update(dt) {
    for (let i = 0; i < this.dust.length; i++) {
      const d = this.dust[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y < -10) d.y = WORLD_H + 10;
      if (d.x < -10) d.x = WORLD_W + 10;
      if (d.x > WORLD_W + 10) d.x = -10;
    }
  }

  draw(ctx, time, theme, isMenuMode) {
    const grad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
    grad.addColorStop(0, theme ? theme.bgTop : '#050a1e');
    grad.addColorStop(1, theme ? theme.bgBottom : '#190a32');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Subtle radial atmospheric glows
    const g1 = ctx.createRadialGradient(260, 180, 20, 260, 180, 420);
    g1.addColorStop(0, theme ? theme.glowA : 'rgba(0, 240, 255, 0.15)');
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    const g2 = ctx.createRadialGradient(940, 540, 20, 940, 540, 460);
    g2.addColorStop(0, theme ? theme.glowB : 'rgba(168, 85, 247, 0.16)');
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Distant rotating spectroscope gears & loom scaffolding
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
    ctx.lineWidth = 1.5;
    this.drawDistantLoomGear(ctx, 600, 360, 230, time * 0.08, 12);
    this.drawDistantLoomGear(ctx, 600, 360, 155, -time * 0.13, 8);
    if (isMenuMode) {
      this.drawDistantLoomGear(ctx, 210, 210, 120, time * 0.15, 6);
      this.drawDistantLoomGear(ctx, 990, 510, 130, -time * 0.12, 10);
    }
    ctx.restore();

    // Menu mode animated spectral weaving beams & prism nodes
    if (isMenuMode) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const nodes = [
        { x: 180 + Math.sin(time * 0.45) * 35, y: 170 + Math.cos(time * 0.35) * 20, color: '#00f0ff' },
        { x: 980 + Math.cos(time * 0.4) * 35, y: 190 + Math.sin(time * 0.5) * 25, color: '#a855f7' },
        { x: 1020 + Math.sin(time * 0.35) * 30, y: 550 + Math.cos(time * 0.42) * 22, color: '#fbbf24' },
        { x: 210 + Math.cos(time * 0.5) * 30, y: 540 + Math.sin(time * 0.38) * 24, color: '#ec4899' }
      ];
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const b = nodes[(i + 1) % nodes.length];
        const gradLine = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        gradLine.addColorStop(0, a.color);
        gradLine.addColorStop(1, b.color);
        ctx.globalAlpha = 0.24 + 0.1 * Math.sin(time * 1.4 + i);
        ctx.strokeStyle = gradLine;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        ctx.globalAlpha = 0.45;
        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 18, time * 0.8 + i, time * 0.8 + i + Math.PI * 1.4);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Volumetric subtle light rays
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.menuBeams.length; i++) {
      const b = this.menuBeams[i];
      const sway = Math.sin(time * b.speed + i) * 55;
      const rayGrad = ctx.createLinearGradient(b.x + sway, 0, b.x + sway + 180, WORLD_H);
      rayGrad.addColorStop(0, 'rgba(255,255,255,0)');
      rayGrad.addColorStop(0.5, isMenuMode ? 'rgba(0, 240, 255, 0.055)' : 'rgba(168, 85, 247, 0.025)');
      rayGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(b.x + sway, 0);
      ctx.lineTo(b.x + sway + b.width, 0);
      ctx.lineTo(b.x + sway + b.width + 210, WORLD_H);
      ctx.lineTo(b.x + sway + 210, WORLD_H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Vertical faint loom warp guide grid
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.028)';
    ctx.lineWidth = 1;
    for (let x = 80; x < WORLD_W; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, WORLD_H);
      ctx.stroke();
    }
    ctx.restore();

    // Gently undulating tapestry threads
    ctx.save();
    for (let i = 0; i < this.threads.length; i++) {
      const t = this.threads[i];
      ctx.strokeStyle = isMenuMode ? t.color : (theme ? theme.threadColor : t.color);
      ctx.globalAlpha = isMenuMode ? 0.22 : 0.15;
      ctx.lineWidth = isMenuMode ? 1.5 : 1.0;
      ctx.beginPath();
      for (let x = 0; x <= WORLD_W; x += 40) {
        const y = t.yBase + Math.sin(x * t.freq + time * t.speed + t.phase) * t.amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Floating dust motes
    ctx.save();
    for (let i = 0; i < this.dust.length; i++) {
      const d = this.dust[i];
      const twinkle = 0.55 + 0.45 * Math.sin(time * 2.1 + d.phase);
      ctx.globalAlpha = d.alpha * twinkle * (isMenuMode ? 1.2 : 0.85);
      ctx.fillStyle = i % 3 === 0 ? '#00f0ff' : i % 3 === 1 ? '#fde68a' : '#e9d5ff';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawDistantLoomGear(ctx, cx, cy, r, angle, spokes) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    for (let s = 0; s < spokes; s++) {
      const a = (s / spokes) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ============================================================================
// 6. GEOMETRY & COLLISION MATH
// ============================================================================

function getBumperEndpoints(bumper) {
  const half = bumper.length * 0.5;
  const cos = Math.cos(bumper.angle);
  const sin = Math.sin(bumper.angle);
  return {
    x1: bumper.x - cos * half,
    y1: bumper.y - sin * half,
    x2: bumper.x + cos * half,
    y2: bumper.y + sin * half
  };
}

function intersectSegments(ax, ay, bx, by, cx, cy, dx, dy) {
  const rdx = bx - ax;
  const rdy = by - ay;
  const sdx = dx - cx;
  const sdy = dy - cy;
  const denom = rdx * sdy - rdy * sdx;
  if (Math.abs(denom) < 1e-8) return null;

  const qpx = cx - ax;
  const qpy = cy - ay;
  const t = (qpx * sdy - qpy * sdx) / denom;
  const u = (qpx * rdy - qpy * rdx) / denom;

  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return {
      t,
      u,
      x: ax + t * rdx,
      y: ay + t * rdy
    };
  }
  return null;
}

function intersectSegmentCircle(ax, ay, bx, by, cx, cy, r) {
  const dx = bx - ax;
  const dy = by - ay;
  const fx = ax - cx;
  const fy = ay - cy;

  const a = dx * dx + dy * dy;
  if (a < 1e-9) return null;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;

  if (c <= 0) {
    return { t: 0, x: ax, y: ay };
  }

  let disc = b * b - 4 * a * c;
  if (disc < 0) return null;

  disc = Math.sqrt(disc);
  const t1 = (-b - disc) / (2 * a);
  const t2 = (-b + disc) / (2 * a);

  if (t1 >= 0 && t1 <= 1) {
    return { t: t1, x: ax + t1 * dx, y: ay + t1 * dy };
  }
  if (t2 >= 0 && t2 <= 1) {
    return { t: t2, x: ax + t2 * dx, y: ay + t2 * dy };
  }
  return null;
}

function distancePointToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-9) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function getWarpSegmentState(warp, time) {
  if (warp.type === 'static') {
    return {
      segments: [{ x1: warp.x1, y1: warp.y1, x2: warp.x2, y2: warp.y2 }],
      hazardous: true,
      warning: false
    };
  }

  if (warp.type === 'moving') {
    const wave = Math.sin(time * warp.speed + warp.phase);
    const ox = warp.dx * wave;
    const oy = warp.dy * wave;
    return {
      segments: [{
        x1: warp.x1 + ox,
        y1: warp.y1 + oy,
        x2: warp.x2 + ox,
        y2: warp.y2 + oy
      }],
      hazardous: true,
      warning: Math.abs(wave) > 0.45
    };
  }

  if (warp.type === 'timed') {
    const local = ((time + warp.phase) % warp.cycle + warp.cycle) % warp.cycle;
    const hazardous = local >= warp.activeAt;
    const warning = !hazardous && local >= warp.warnAt;
    return {
      segments: [{ x1: warp.x1, y1: warp.y1, x2: warp.x2, y2: warp.y2 }],
      hazardous,
      warning
    };
  }

  if (warp.type === 'rotor') {
    const segs = [];
    const baseAngle = time * warp.angularSpeed + warp.phase;
    for (let i = 0; i < warp.armCount; i++) {
      const a = baseAngle + (i * Math.PI * 2) / warp.armCount;
      segs.push({
        x1: warp.cx,
        y1: warp.cy,
        x2: warp.cx + Math.cos(a) * warp.radius,
        y2: warp.cy + Math.sin(a) * warp.radius
      });
    }
    return {
      segments: segs,
      hazardous: true,
      warning: true
    };
  }

  return { segments: [], hazardous: false, warning: false };
}

// ============================================================================
// 7. GLOBAL GAME INSTANCE & STATE
// ============================================================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const demoCanvas = document.getElementById('demoCanvas');
const demoCtx = demoCanvas ? demoCanvas.getContext('2d') : null;

const sound = new SoundEngine();
const particles = new ParticleSystem(450);
const background = new BackgroundWeave();

const game = {
  state: GAME_STATES.MENU,
  currentLevelIndex: 0,
  level: null,
  energy: 100,
  score: 0,
  attempts: 0,
  totalAttempts: 0,
  runStartTime: null,
  elapsedRunSeconds: 0,
  time: 0,
  aimAngle: 0,
  keys: Object.create(null),
  mouseWorld: { x: 600, y: 360 },
  beam: null,
  alerts: [],
  fireworksTimer: 0,
  shakeTime: 0,
  shakeIntensity: 0,
  levelSolvedPending: false,
  solveDelayTimer: 0,
  lastReqLevelId: -1,
  lastCurSpecStr: '__init__',
  settings: {
    soundEnabled: true,
    musicEnabled: true,
    effectsEnabled: true
  },
  progress: {
    unlockedLevel: 1,
    completedLevels: [],
    bestScores: {}
  },
  hudSnapshot: ''
};

// ============================================================================
// 8. PERSISTENCE (localStorage)
// ============================================================================

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (typeof data.unlockedLevel === 'number') {
      game.progress.unlockedLevel = Math.max(1, Math.min(5, data.unlockedLevel));
    }
    if (Array.isArray(data.completedLevels)) {
      game.progress.completedLevels = data.completedLevels.filter(n => n >= 1 && n <= 5);
    }
    if (data.bestScores && typeof data.bestScores === 'object') {
      game.progress.bestScores = data.bestScores;
    }
    if (data.settings && typeof data.settings === 'object') {
      game.settings.soundEnabled = data.settings.soundEnabled !== false;
      game.settings.musicEnabled = data.settings.musicEnabled !== false;
      game.settings.effectsEnabled = data.settings.effectsEnabled !== false;
    }
  } catch (err) {
    // Graceful fallback if localStorage unavailable
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      unlockedLevel: game.progress.unlockedLevel,
      completedLevels: game.progress.completedLevels,
      bestScores: game.progress.bestScores,
      settings: game.settings
    }));
  } catch (err) {
    // Ignore storage quota errors
  }
}

function resetProgress() {
  game.progress = {
    unlockedLevel: 1,
    completedLevels: [],
    bestScores: {}
  };
  saveProgress();
  renderLevelSelectCards();
}

// ============================================================================
// 9. UI & STATE MANAGEMENT
// ============================================================================

const screens = {
  [GAME_STATES.MENU]: document.getElementById('screen-menu'),
  [GAME_STATES.LEVEL_SELECT]: document.getElementById('screen-levels'),
  [GAME_STATES.HOW_TO_PLAY]: document.getElementById('screen-howto'),
  [GAME_STATES.SETTINGS]: document.getElementById('screen-settings'),
  [GAME_STATES.PAUSED]: document.getElementById('screen-pause'),
  [GAME_STATES.LEVEL_COMPLETE]: document.getElementById('screen-level-complete'),
  [GAME_STATES.GAME_OVER]: document.getElementById('screen-game-over'),
  [GAME_STATES.GAME_COMPLETE]: document.getElementById('screen-victory')
};

const hudEl = document.getElementById('hud');
const tutorialBannerEl = document.getElementById('tutorial-banner');
const tutorialTextEl = document.getElementById('tutorial-text');
const controlsStripEl = document.getElementById('controls-strip');

function setGameState(nextState) {
  game.state = nextState;

  Object.entries(screens).forEach(([key, el]) => {
    if (!el) return;
    const active = key === nextState;
    el.classList.toggle('hidden', !active);
    el.classList.toggle('active', active);
  });

  const inGameplay = (
    nextState === GAME_STATES.PLAYING ||
    nextState === GAME_STATES.PAUSED ||
    nextState === GAME_STATES.LEVEL_COMPLETE ||
    nextState === GAME_STATES.GAME_OVER
  );

  hudEl.classList.toggle('hidden', !inGameplay);
  controlsStripEl.classList.toggle('hidden', nextState !== GAME_STATES.PLAYING);
  document.body.classList.toggle('menu-mode', !inGameplay);

  if (nextState !== GAME_STATES.PLAYING) {
    tutorialBannerEl.classList.add('hidden');
  }

  if (nextState !== GAME_STATES.SETTINGS) {
    document.getElementById('reset-confirm-box').classList.add('hidden');
  }

  resizeCanvas();
}

function showMenu() {
  particles.clear();
  setGameState(GAME_STATES.MENU);
}

function showLevelSelect() {
  renderLevelSelectCards();
  setGameState(GAME_STATES.LEVEL_SELECT);
}

function showHowToPlay() {
  setGameState(GAME_STATES.HOW_TO_PLAY);
}

function showSettings() {
  syncSettingsUI();
  setGameState(GAME_STATES.SETTINGS);
}

function pauseGame() {
  if (game.state === GAME_STATES.PLAYING) {
    setGameState(GAME_STATES.PAUSED);
  }
}

function resumeGame() {
  if (game.state === GAME_STATES.PAUSED) {
    setGameState(GAME_STATES.PLAYING);
  }
}

function renderSpectrumChips(container, bands, emptyText = 'NONE') {
  container.innerHTML = '';
  if (!bands || bands.length === 0) {
    const span = document.createElement('span');
    span.className = 'spec-empty';
    span.textContent = emptyText;
    container.appendChild(span);
    return;
  }
  bands.forEach((name) => {
    const band = SPECTRAL_BANDS[name];
    if (!band) return;
    const chip = document.createElement('span');
    chip.className = 'spec-chip';
    chip.style.background = band.hex;
    chip.style.color = band.text;
    chip.style.boxShadow = `0 0 10px ${band.hex}`;
    chip.textContent = name;
    container.appendChild(chip);
  });
}

function renderLevelSelectCards() {
  const grid = document.getElementById('levels-grid');
  grid.innerHTML = '';

  LEVEL_DEFINITIONS.forEach((lvl, idx) => {
    const unlocked = lvl.id <= game.progress.unlockedLevel;
    const completed = game.progress.completedLevels.includes(lvl.id);
    const best = game.progress.bestScores[lvl.id] || 0;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = `level-card ${completed ? 'completed' : unlocked ? 'unlocked' : 'locked'}`;
    card.disabled = !unlocked;

    const dotsHtml = lvl.requiredSpectrum.map((b) => {
      const hex = SPECTRAL_BANDS[b].hex;
      return `<span class="lc-dot" style="background:${hex}; color:${hex};" title="${b}"></span>`;
    }).join('');

    const statusHtml = completed
      ? `<span class="status-completed">&#10003; COMPLETED</span><span>BEST: ${best}</span>`
      : unlocked
        ? `<span class="status-unlocked">PLAYABLE</span><span>${lvl.difficulty}</span>`
        : `<span class="status-locked">&#128274; LOCKED</span><span>STAGE ${lvl.id}</span>`;

    card.innerHTML = `
      <div>
        <div class="lc-num">LEVEL ${lvl.id}</div>
        <div class="lc-name">${lvl.name}</div>
      </div>
      <div>
        <div class="lc-element">${lvl.targetElement}</div>
        <div class="lc-dots">${dotsHtml}</div>
      </div>
      <div class="lc-status">${statusHtml}</div>
    `;

    if (unlocked) {
      card.addEventListener('click', () => {
        sound.ensureContext();
        sound.playClick();
        if (lvl.id === 1 && game.runStartTime === null) {
          game.score = 0;
          game.totalAttempts = 0;
          game.elapsedRunSeconds = 0;
        }
        loadLevel(idx);
      });
    }

    grid.appendChild(card);
  });
}

function syncSettingsUI() {
  const soundBtn = document.getElementById('toggle-sound');
  const musicBtn = document.getElementById('toggle-music');
  const fxBtn = document.getElementById('toggle-effects');

  soundBtn.textContent = game.settings.soundEnabled ? 'ON' : 'OFF';
  soundBtn.classList.toggle('on', game.settings.soundEnabled);

  musicBtn.textContent = game.settings.musicEnabled ? 'ON' : 'OFF';
  musicBtn.classList.toggle('on', game.settings.musicEnabled);

  fxBtn.textContent = game.settings.effectsEnabled ? 'ON' : 'OFF';
  fxBtn.classList.toggle('on', game.settings.effectsEnabled);
}

// ============================================================================
// 10. LEVEL LOADING & RESETTING
// ============================================================================

function loadLevel(index) {
  const def = LEVEL_DEFINITIONS[index];
  if (!def) return;

  game.currentLevelIndex = index;
  game.level = {
    ...def,
    bumpers: def.bumpers.map(b => ({ ...b, flash: 0 })),
    spectroscopes: def.spectroscopes.map(s => ({ ...s, flash: 0, burstTimer: 0 })),
    lock: { ...def.lock, pulse: 0, unlockAnim: 0, rejectAnim: 0 }
  };

  game.energy = 100;
  game.attempts = 0;
  game.aimAngle = def.emitter.defaultAngle;
  game.beam = createIdleBeam();
  game.alerts = [];
  game.levelSolvedPending = false;
  game.solveDelayTimer = 0;
  game.hudSnapshot = '';
  game.lastReqLevelId = -1;
  game.lastCurSpecStr = '__init__';
  particles.clear();

  if (game.runStartTime === null) {
    game.runStartTime = performance.now();
  }

  setGameState(GAME_STATES.PLAYING);
  drawHUD(true);
}

function createIdleBeam() {
  return {
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    bounces: 0,
    dispersed: false,
    spectrum: [],
    points: [],
    visitedSpecs: new Set(),
    lastBumperId: null,
    age: 0,
    fadeTimer: 0,
    fading: false
  };
}

function resetLevel() {
  if (!game.level) return;
  game.energy = 100;
  game.beam = createIdleBeam();
  game.alerts = [];
  game.levelSolvedPending = false;
  game.solveDelayTimer = 0;
  game.level.bumpers.forEach(b => { b.flash = 0; });
  game.level.spectroscopes.forEach(s => { s.flash = 0; s.burstTimer = 0; });
  game.level.lock.unlockAnim = 0;
  game.level.lock.rejectAnim = 0;
  particles.clear();
  game.hudSnapshot = '';
  game.lastCurSpecStr = '__init__';
  drawHUD(true);
}

function restartLevel() {
  resetLevel();
  setGameState(GAME_STATES.PLAYING);
}

function nextLevel() {
  const nextIdx = game.currentLevelIndex + 1;
  if (nextIdx < LEVEL_DEFINITIONS.length) {
    loadLevel(nextIdx);
  } else {
    completeGame();
  }
}

// ============================================================================
// 11. GAMEPLAY ACTIONS & OUTCOMES
// ============================================================================

function launchBeam() {
  if (game.state !== GAME_STATES.PLAYING || game.levelSolvedPending) return;
  if (game.beam && game.beam.active) return;

  sound.ensureContext();
  sound.startMusic();
  sound.playLaunch();

  const em = game.level.emitter;
  const nozzleDist = 26;
  const startX = em.x + Math.cos(game.aimAngle) * nozzleDist;
  const startY = em.y + Math.sin(game.aimAngle) * nozzleDist;

  game.attempts += 1;
  game.totalAttempts += 1;

  game.beam = {
    active: true,
    x: startX,
    y: startY,
    vx: Math.cos(game.aimAngle),
    vy: Math.sin(game.aimAngle),
    bounces: 0,
    dispersed: false,
    spectrum: [],
    points: [{ x: startX, y: startY, spectrum: [] }],
    visitedSpecs: new Set(),
    lastBumperId: null,
    age: 0,
    fadeTimer: 0,
    fading: false
  };

  particles.spawnBurst(startX, startY, '#00f0ff', 14, 40, 160, 2.8, 0.45);
  drawHUD(true);
}

function addFloatingAlert(x, y, text, color = '#fbbf24') {
  game.alerts.push({
    x: Math.max(150, Math.min(WORLD_W - 150, x)),
    y: Math.max(70, Math.min(WORLD_H - 50, y)),
    text,
    color,
    life: 1.55,
    maxLife: 1.55
  });
}

function reduceEnergy(amount, reasonText, x, y, color = '#ff3b6b') {
  game.energy = Math.max(0, game.energy - amount);
  game.shakeTime = 0.22;
  game.shakeIntensity = amount >= 20 ? 7 : 4;
  addFloatingAlert(x, y, reasonText, color);
  drawHUD(true);

  if (game.energy <= 0) {
    gameOver(reasonText);
  }
}

function failCurrentBeam(reasonText, energyCost, x, y, color = '#ff3b6b') {
  if (!game.beam || !game.beam.active) return;
  game.beam.active = false;
  game.beam.fading = true;
  game.beam.fadeTimer = 0.42;
  reduceEnergy(energyCost, reasonText, x, y, color);
}

function checkSpectrumMatch(current, required) {
  if (!current || current.length !== required.length) return false;
  const set = new Set(current);
  for (let i = 0; i < required.length; i++) {
    if (!set.has(required[i])) return false;
  }
  return true;
}

function completeLevel() {
  const lvl = game.level;
  const levelBonus = 1000 + Math.round(game.energy * 10) + Math.max(0, 500 - (game.attempts - 1) * 100);
  game.score += levelBonus;

  if (!game.progress.completedLevels.includes(lvl.id)) {
    game.progress.completedLevels.push(lvl.id);
  }
  if (lvl.id < LEVEL_DEFINITIONS.length && game.progress.unlockedLevel < lvl.id + 1) {
    game.progress.unlockedLevel = lvl.id + 1;
  }
  const prevBest = game.progress.bestScores[lvl.id] || 0;
  if (game.score > prevBest) {
    game.progress.bestScores[lvl.id] = game.score;
  }
  saveProgress();

  if (lvl.id === LEVEL_DEFINITIONS.length) {
    completeGame();
    return;
  }

  sound.playLevelComplete();

  document.getElementById('lc-title').textContent = `LEVEL ${lvl.id} COMPLETE`;
  document.getElementById('lc-subtitle').textContent = `${lvl.targetElement} LOCK UNLOCKED`;
  renderSpectrumChips(document.getElementById('lc-spectrum'), lvl.requiredSpectrum);
  document.getElementById('lc-score').textContent = game.score;
  document.getElementById('lc-energy').textContent = `${Math.round(game.energy)}%`;
  document.getElementById('lc-attempts').textContent = game.attempts;

  setGameState(GAME_STATES.LEVEL_COMPLETE);
}

function gameOver(reasonText) {
  sound.playGameOver();
  if (game.beam) game.beam.active = false;
  document.getElementById('go-reason').textContent = reasonText || 'Energy reached 0%. Realign and weave again.';
  document.getElementById('go-score').textContent = game.score;
  document.getElementById('go-attempts').textContent = game.attempts;
  setGameState(GAME_STATES.GAME_OVER);
}

function completeGame() {
  sound.playVictory();
  const totalSeconds = Math.max(1, Math.round(game.elapsedRunSeconds));
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');

  document.getElementById('vic-score').textContent = game.score;
  document.getElementById('vic-attempts').textContent = Math.max(game.totalAttempts, game.attempts);
  document.getElementById('vic-energy').textContent = `${Math.round(game.energy)}%`;
  document.getElementById('vic-levels').textContent = `${LEVEL_DEFINITIONS.length} / ${LEVEL_DEFINITIONS.length}`;
  document.getElementById('vic-time').textContent = `${mins}:${secs}`;

  game.fireworksTimer = 0.05;
  setGameState(GAME_STATES.GAME_COMPLETE);
}

// ============================================================================
// 12. PHYSICS, REFLECTION & COLLISION LOOP
// ============================================================================

function reflectBeam(vx, vy, nx, ny) {
  const dot = vx * nx + vy * ny;
  return {
    vx: vx - 2 * dot * nx,
    vy: vy - 2 * dot * ny
  };
}

function updateBeam(dt) {
  const beam = game.beam;
  if (!beam) return;

  if (beam.fading) {
    beam.fadeTimer -= dt;
    if (beam.fadeTimer <= 0) {
      game.beam = createIdleBeam();
    }
    return;
  }

  if (!beam.active) return;

  beam.age += dt;
  if (beam.age > 7.5 || beam.bounces > 18) {
    failCurrentBeam('BEAM DISSIPATED', game.level.penalties.wall, beam.x, beam.y, '#fbbf24');
    return;
  }

  // Spawn glowing trail particles along active beam head
  const activeColor = beam.dispersed && beam.spectrum.length
    ? SPECTRAL_BANDS[beam.spectrum[Math.floor(game.time * 16) % beam.spectrum.length]].hex
    : '#e0faff';
  particles.spawnTrailDot(beam.x, beam.y, activeColor);

  let remainingDist = game.level.beamSpeed * dt;
  let safetyIters = 0;

  while (remainingDist > 0.01 && beam.active && safetyIters < 8) {
    safetyIters++;
    const step = checkCollisions(beam, remainingDist);

    if (!step.hit) {
      beam.x += beam.vx * remainingDist;
      beam.y += beam.vy * remainingDist;
      remainingDist = 0;
      break;
    }

    // Advance beam to exact impact point
    beam.x = step.hit.x;
    beam.y = step.hit.y;
    remainingDist *= (1 - step.hit.t);

    if (step.type === 'bumper') {
      const b = step.obj;
      const ep = getBumperEndpoints(b);
      const tx = (ep.x2 - ep.x1) / b.length;
      const ty = (ep.y2 - ep.y1) / b.length;
      let nx = -ty;
      let ny = tx;
      if (beam.vx * nx + beam.vy * ny > 0) {
        nx = -nx;
        ny = -ny;
      }

      const refl = reflectBeam(beam.vx, beam.vy, nx, ny);
      beam.vx = refl.vx;
      beam.vy = refl.vy;
      beam.x += nx * 0.9;
      beam.y += ny * 0.9;
      beam.bounces += 1;
      beam.lastBumperId = b.id;
      beam.points.push({ x: beam.x, y: beam.y, spectrum: [...beam.spectrum] });

      b.flash = 1.0;
      game.score += 75;
      sound.playBounce(beam.bounces);
      particles.spawnBurst(beam.x, beam.y, '#00f0ff', 18, 60, 220, 3.0, 0.55);
      particles.spawnRing(beam.x, beam.y, '#7dd3fc', 44, 0.35);
      drawHUD(true);
    } else if (step.type === 'spectroscope') {
      const spec = step.obj;
      beam.visitedSpecs.add(spec.id);
      beam.lastBumperId = null;

      if (beam.bounces < 1) {
        sound.playMismatch();
        particles.spawnBurst(beam.x, beam.y, '#fbbf24', 18, 60, 190, 3.0, 0.5);
        failCurrentBeam('REBOUND OFF A BUMPER FIRST!', game.level.penalties.direct, beam.x, beam.y, '#fbbf24');
        break;
      }

      // Optical lens collimation: smoothly pull transverse offset 50% toward prism focal center
      // while strictly preserving incoming direction vector.
      const relX = spec.x - beam.x;
      const relY = spec.y - beam.y;
      const proj = relX * beam.vx + relY * beam.vy;
      const perpX = relX - proj * beam.vx;
      const perpY = relY - proj * beam.vy;
      beam.x += perpX * 0.5;
      beam.y += perpY * 0.5;

      beam.dispersed = true;
      spec.bands.forEach((band) => {
        if (!beam.spectrum.includes(band)) {
          beam.spectrum.push(band);
        }
      });
      beam.points.push({ x: beam.x, y: beam.y, spectrum: [...beam.spectrum] });

      spec.flash = 1.0;
      spec.burstTimer = 0.7;
      game.score += 150;
      sound.playSpectroscope(beam.spectrum.length);
      particles.spawnSpectralBurst(spec.x, spec.y, spec.bands, 10);
      particles.spawnRing(spec.x, spec.y, SPECTRAL_BANDS[spec.bands[0]].hex, 68, 0.55);
      drawHUD(true);
    } else if (step.type === 'lock') {
      const lock = game.level.lock;
      beam.points.push({ x: beam.x, y: beam.y, spectrum: [...beam.spectrum] });

      if (beam.bounces < 1 || !beam.dispersed) {
        lock.rejectAnim = 1.0;
        sound.playMismatch();
        particles.spawnBurst(lock.x, lock.y, '#fbbf24', 24, 80, 240, 3.2, 0.6);
        particles.spawnRing(lock.x, lock.y, '#fbbf24', 75, 0.45);
        failCurrentBeam(
          'REBOUND & DISPERSION REQUIRED!',
          game.level.penalties.direct,
          lock.x,
          lock.y - 44,
          '#fbbf24'
        );
        break;
      }

      if (checkSpectrumMatch(beam.spectrum, game.level.requiredSpectrum)) {
        // UNLOCKED!
        beam.active = false;
        lock.unlockAnim = 1.0;
        game.levelSolvedPending = true;
        game.solveDelayTimer = 0.92;
        sound.playMatch();
        particles.spawnSpectralBurst(lock.x, lock.y, game.level.requiredSpectrum, 16);
        particles.spawnRing(lock.x, lock.y, '#10b981', 125, 0.8);
        particles.spawnRing(lock.x, lock.y, '#fbbf24', 90, 0.65);
        addFloatingAlert(lock.x, lock.y - 52, `${game.level.targetElement} UNLOCKED!`, '#10b981');
        break;
      } else {
        lock.rejectAnim = 1.0;
        sound.playMismatch();
        particles.spawnBurst(lock.x, lock.y, '#ff3b6b', 24, 70, 220, 3.2, 0.6);
        const missing = game.level.requiredSpectrum.filter(b => !beam.spectrum.includes(b));
        const extra = beam.spectrum.filter(b => !game.level.requiredSpectrum.includes(b));
        const msg = extra.length
          ? `WRONG SPECTRUM! AVOID ${extra.join('+')}`
          : `MISSING ${missing.join('+')}`;
        failCurrentBeam(msg, game.level.penalties.mismatch, lock.x, lock.y - 46, '#ff3b6b');
        break;
      }
    } else if (step.type === 'warp') {
      beam.points.push({ x: beam.x, y: beam.y, spectrum: [...beam.spectrum] });
      sound.playWarpHit();
      particles.spawnBurst(beam.x, beam.y, '#ec4899', 26, 80, 260, 3.4, 0.65);
      particles.spawnRing(beam.x, beam.y, '#ff3b6b', 64, 0.45);
      failCurrentBeam('WARP ENTANGLEMENT!', game.level.penalties.warp, beam.x, beam.y - 24, '#ff3b6b');
      break;
    } else if (step.type === 'barrier' || step.type === 'bounds') {
      beam.points.push({ x: beam.x, y: beam.y, spectrum: [...beam.spectrum] });
      sound.playMismatch();
      particles.spawnBurst(beam.x, beam.y, '#94a3b8', 14, 50, 170, 2.5, 0.45);
      const label = step.type === 'barrier' ? 'BLOCKED BY LOOM FRAME' : 'BEAM LOST IN LOOM';
      failCurrentBeam(label, game.level.penalties.wall, beam.x, beam.y - 18, '#fbbf24');
      break;
    }
  }
}

function checkCollisions(beam, dist) {
  const ax = beam.x;
  const ay = beam.y;
  const bx = ax + beam.vx * dist;
  const by = ay + beam.vy * dist;

  let earliest = null;
  const consider = (type, obj, hit) => {
    if (!hit) return;
    if (!earliest || hit.t < earliest.hit.t) {
      earliest = { type, obj, hit };
    }
  };

  // 1. Angled Bumpers
  for (let i = 0; i < game.level.bumpers.length; i++) {
    const b = game.level.bumpers[i];
    if (b.id === beam.lastBumperId) continue;
    const ep = getBumperEndpoints(b);
    const hit = intersectSegments(ax, ay, bx, by, ep.x1, ep.y1, ep.x2, ep.y2);
    consider('bumper', b, hit);
  }

  // 2. Wooden / Obsidian Loom Barriers
  for (let i = 0; i < game.level.barriers.length; i++) {
    const w = game.level.barriers[i];
    const hit = intersectSegments(ax, ay, bx, by, w.x1, w.y1, w.x2, w.y2);
    consider('barrier', w, hit);
  }

  // 3. Warp Threads (Static, Moving, Timed, Rotating)
  for (let i = 0; i < game.level.warpThreads.length; i++) {
    const warp = game.level.warpThreads[i];
    const state = getWarpSegmentState(warp, game.time);
    if (!state.hazardous) continue;
    for (let s = 0; s < state.segments.length; s++) {
      const seg = state.segments[s];
      const hit = intersectSegments(ax, ay, bx, by, seg.x1, seg.y1, seg.x2, seg.y2);
      consider('warp', warp, hit);
    }
  }

  // 4. Spectroscope Nodes
  for (let i = 0; i < game.level.spectroscopes.length; i++) {
    const spec = game.level.spectroscopes[i];
    if (beam.visitedSpecs.has(spec.id)) continue;
    const hit = intersectSegmentCircle(ax, ay, bx, by, spec.x, spec.y, spec.radius * 0.88);
    consider('spectroscope', spec, hit);
  }

  // 5. Elemental Lock
  const lock = game.level.lock;
  const lockHit = intersectSegmentCircle(ax, ay, bx, by, lock.x, lock.y, lock.radius * 0.92);
  consider('lock', lock, lockHit);

  // 6. Outer Chamber Boundaries
  const pad = 12;
  const walls = [
    { x1: pad, y1: pad, x2: WORLD_W - pad, y2: pad },
    { x1: WORLD_W - pad, y1: pad, x2: WORLD_W - pad, y2: WORLD_H - pad },
    { x1: WORLD_W - pad, y1: WORLD_H - pad, x2: pad, y2: WORLD_H - pad },
    { x1: pad, y1: WORLD_H - pad, x2: pad, y2: pad }
  ];
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i];
    const hit = intersectSegments(ax, ay, bx, by, w.x1, w.y1, w.x2, w.y2);
    consider('bounds', w, hit);
  }

  return earliest || { hit: null };
}

function updateParticles(dt) {
  particles.update(dt);
}

function updateGame(dt) {
  game.time += dt;
  background.update(dt);
  updateParticles(dt);

  if (game.state === GAME_STATES.GAME_COMPLETE) {
    game.fireworksTimer -= dt;
    if (game.fireworksTimer <= 0) {
      game.fireworksTimer = 0.42 + Math.random() * 0.45;
      const fx = 140 + Math.random() * (WORLD_W - 280);
      const fy = 100 + Math.random() * (WORLD_H - 280);
      const band = BAND_ORDER[Math.floor(Math.random() * BAND_ORDER.length)];
      particles.spawnSpectralBurst(fx, fy, [band, BAND_ORDER[(BAND_ORDER.indexOf(band) + 2) % 7]], 14);
      particles.spawnRing(fx, fy, SPECTRAL_BANDS[band].hex, 95, 0.75);
    }
    return;
  }

  if (game.state !== GAME_STATES.PLAYING) return;

  game.elapsedRunSeconds += dt;

  // Keyboard aiming controls (W/A/S/D + Arrows)
  if (!game.beam.active && !game.levelSolvedPending) {
    const precision = game.keys['ShiftLeft'] || game.keys['ShiftRight'] ? 0.35 : 1.0;
    const fastSpeed = 1.65 * precision;
    const fineSpeed = 0.55 * precision;
    if (game.keys['ArrowLeft'] || game.keys['KeyA']) {
      game.aimAngle -= fastSpeed * dt;
    }
    if (game.keys['ArrowRight'] || game.keys['KeyD']) {
      game.aimAngle += fastSpeed * dt;
    }
    if (game.keys['ArrowUp'] || game.keys['KeyW']) {
      game.aimAngle -= fineSpeed * dt;
    }
    if (game.keys['ArrowDown'] || game.keys['KeyS']) {
      game.aimAngle += fineSpeed * dt;
    }
  }

  // Decay visual flashes
  game.level.bumpers.forEach(b => {
    if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 3.5);
  });
  game.level.spectroscopes.forEach(s => {
    if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 2.2);
    if (s.burstTimer > 0) s.burstTimer = Math.max(0, s.burstTimer - dt);
  });
  if (game.level.lock.rejectAnim > 0) {
    game.level.lock.rejectAnim = Math.max(0, game.level.lock.rejectAnim - dt * 2.5);
  }
  if (game.level.lock.unlockAnim > 0) {
    game.level.lock.unlockAnim = Math.min(2.5, game.level.lock.unlockAnim + dt * 2.2);
  }
  if (game.shakeTime > 0) {
    game.shakeTime = Math.max(0, game.shakeTime - dt);
  }

  // Floating alerts
  for (let i = game.alerts.length - 1; i >= 0; i--) {
    const a = game.alerts[i];
    a.life -= dt;
    a.y -= 26 * dt;
    if (a.life <= 0) game.alerts.splice(i, 1);
  }

  // Handle post-unlock animation before transition
  if (game.levelSolvedPending) {
    game.solveDelayTimer -= dt;
    if (game.solveDelayTimer <= 0) {
      game.levelSolvedPending = false;
      completeLevel();
    }
    return;
  }

  updateBeam(dt);
  updateTutorialBanner();
}

function updateTutorialBanner() {
  if (!game.level || game.level.id !== 1 || game.state !== GAME_STATES.PLAYING) {
    tutorialBannerEl.classList.add('hidden');
    return;
  }

  tutorialBannerEl.classList.remove('hidden');
  const beam = game.beam;
  let text = 'AIM THE LIGHT — USE THE ANGLED BUMPER';
  if (beam && beam.active) {
    if (beam.dispersed) {
      text = 'MATCH THE ABSORPTION LINES';
    } else if (beam.bounces >= 1) {
      text = 'REBOUND INTO THE SPECTROSCOPE';
    } else {
      text = 'USE THE ANGLED BUMPER';
    }
  }
  if (tutorialTextEl.textContent !== text) {
    tutorialTextEl.textContent = text;
  }
}

// ============================================================================
// 13. CANVAS RENDERING
// ============================================================================

function drawBackground() {
  const isMenu = (
    game.state === GAME_STATES.MENU ||
    game.state === GAME_STATES.LEVEL_SELECT ||
    game.state === GAME_STATES.HOW_TO_PLAY ||
    game.state === GAME_STATES.SETTINGS ||
    game.state === GAME_STATES.GAME_COMPLETE
  );
  background.draw(ctx, game.time, game.level ? game.level.theme : null, isMenu);
}

function drawArenaFrame() {
  const theme = game.level.theme;
  ctx.save();
  ctx.strokeStyle = theme.frameWoodLight;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, WORLD_W - 16, WORLD_H - 16);

  ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(14, 14, WORLD_W - 28, WORLD_H - 28);

  // Corner brass weaving ornaments
  const corners = [
    [16, 16], [WORLD_W - 16, 16],
    [16, WORLD_H - 16], [WORLD_W - 16, WORLD_H - 16]
  ];
  corners.forEach(([cx, cy]) => {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawBarriers() {
  const theme = game.level.theme;
  game.level.barriers.forEach((w) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
    ctx.shadowBlur = 10;

    // Outer wooden loom beam
    ctx.strokeStyle = theme.frameWood;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(w.x1, w.y1);
    ctx.lineTo(w.x2, w.y2);
    ctx.stroke();

    // Inner highlighted grain
    ctx.shadowBlur = 0;
    ctx.strokeStyle = theme.frameWoodLight;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w.x1, w.y1);
    ctx.lineTo(w.x2, w.y2);
    ctx.stroke();

    // Brass end studs
    [[w.x1, w.y1], [w.x2, w.y2]].forEach(([px, py]) => {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  });
}

function drawBumpers() {
  game.level.bumpers.forEach((b) => {
    const ep = getBumperEndpoints(b);
    const flash = b.flash;
    ctx.save();
    ctx.lineCap = 'round';

    // Outer neon mirror glow
    ctx.shadowColor = flash > 0.05 ? '#ffffff' : '#00f0ff';
    ctx.shadowBlur = 14 + flash * 18;

    // Mirror backing plate
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(ep.x1, ep.y1);
    ctx.lineTo(ep.x2, ep.y2);
    ctx.stroke();

    // Reflective crystal edge
    const grad = ctx.createLinearGradient(ep.x1, ep.y1, ep.x2, ep.y2);
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(0.5, flash > 0.1 ? '#ffffff' : '#a5f3fc');
    grad.addColorStop(1, '#38bdf8');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 6 + flash * 3;
    ctx.beginPath();
    ctx.moveTo(ep.x1, ep.y1);
    ctx.lineTo(ep.x2, ep.y2);
    ctx.stroke();

    // Brass end mounts
    ctx.shadowBlur = 0;
    [[ep.x1, ep.y1], [ep.x2, ep.y2]].forEach(([px, py]) => {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    ctx.restore();
  });
}

function drawSpectroscope() {
  game.level.spectroscopes.forEach((spec) => {
    ctx.save();
    ctx.translate(spec.x, spec.y);

    // Dispersion fan burst when recently activated
    if (spec.burstTimer > 0) {
      const alpha = spec.burstTimer / 0.7;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.75;
      BAND_ORDER.forEach((name, idx) => {
        const a = (idx - 3) * 0.18 + game.time * 1.4;
        ctx.strokeStyle = SPECTRAL_BANDS[name].hex;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 85, Math.sin(a) * 85);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Outer rotating calibration ring
    ctx.save();
    ctx.rotate(game.time * 0.65);
    ctx.strokeStyle = spec.flash > 0.1 ? '#ffffff' : 'rgba(0, 240, 255, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, spec.radius + 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Main spectroscope housing
    const bodyGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, spec.radius);
    bodyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    bodyGrad.addColorStop(0.45, 'rgba(30, 58, 138, 0.8)');
    bodyGrad.addColorStop(1, 'rgba(11, 15, 38, 0.95)');
    ctx.fillStyle = bodyGrad;
    ctx.shadowColor = spec.bands.length ? SPECTRAL_BANDS[spec.bands[0]].hex : '#00f0ff';
    ctx.shadowBlur = 16 + spec.flash * 16;
    ctx.beginPath();
    ctx.arc(0, 0, spec.radius, 0, Math.PI * 2);
    ctx.fill();

    // Inner prism hexagon
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * (spec.radius * 0.52);
      const py = Math.sin(a) * (spec.radius * 0.52);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    // Colored spectral band arcs inside the ring
    const segAngle = (Math.PI * 2) / spec.bands.length;
    spec.bands.forEach((bName, idx) => {
      const hex = SPECTRAL_BANDS[bName].hex;
      ctx.strokeStyle = hex;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, spec.radius - 4, idx * segAngle + 0.12, (idx + 1) * segAngle - 0.12);
      ctx.stroke();
    });

    // Label & spectral swatches underneath
    ctx.font = '700 11px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(spec.label, 0, spec.radius + 22);

    const swatchW = 14;
    const totalW = spec.bands.length * swatchW + (spec.bands.length - 1) * 4;
    spec.bands.forEach((bName, idx) => {
      const sx = -totalW / 2 + idx * (swatchW + 4);
      ctx.fillStyle = SPECTRAL_BANDS[bName].hex;
      ctx.fillRect(sx, spec.radius + 27, swatchW, 5);
    });

    ctx.restore();
  });
}

function drawWarpThreads() {
  const beamPreviewSegs = (!game.beam.active && game.state === GAME_STATES.PLAYING)
    ? computeAimPreviewSegments()
    : [];

  game.level.warpThreads.forEach((warp) => {
    const state = getWarpSegmentState(warp, game.time);

    // Draw movement rail guide for moving threads
    if (warp.type === 'moving') {
      ctx.save();
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.16)';
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(warp.x1 - warp.dx, warp.y1 - warp.dy);
      ctx.lineTo(warp.x1 + warp.dx, warp.y1 + warp.dy);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(warp.x2 - warp.dx, warp.y2 - warp.dy);
      ctx.lineTo(warp.x2 + warp.dx, warp.y2 + warp.dy);
      ctx.stroke();
      ctx.restore();
    }

    // Draw rotor hub & circular sweep boundary
    if (warp.type === 'rotor') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 59, 107, 0.18)';
      ctx.setLineDash([6, 8]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(warp.cx, warp.cy, warp.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#331238';
      ctx.strokeStyle = '#ff3b6b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(warp.cx, warp.cy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    state.segments.forEach((seg) => {
      ctx.save();
      ctx.lineCap = 'round';

      if (!state.hazardous) {
        // Dormant or Warning phase (timed warp gate)
        const pulse = state.warning ? (0.45 + 0.55 * Math.sin(game.time * 18)) : 0.3;
        ctx.strokeStyle = state.warning
          ? `rgba(251, 191, 36, ${pulse})`
          : 'rgba(168, 85, 247, 0.25)';
        ctx.lineWidth = state.warning ? 3.5 : 2;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();

        if (state.warning) {
          const mx = (seg.x1 + seg.x2) * 0.5;
          const my = (seg.y1 + seg.y2) * 0.5;
          drawWarningBadge(ctx, mx, my, 'SURGE!');
        }
      } else {
        // Active dangerous woven warp thread
        ctx.shadowColor = '#ff2e7a';
        ctx.shadowBlur = 14;
        ctx.strokeStyle = '#ff2e7a';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();

        // Braided inner energy core
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ffd1e8';
        ctx.lineWidth = 1.6;
        const steps = 10;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const px = seg.x1 + (seg.x2 - seg.x1) * t;
          const py = seg.y1 + (seg.y2 - seg.y1) * t;
          const dx = seg.x2 - seg.x1;
          const dy = seg.y2 - seg.y1;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const wave = Math.sin(t * Math.PI * 4 + game.time * 9) * 3.5;
          if (i === 0) ctx.moveTo(px + nx * wave, py + ny * wave);
          else ctx.lineTo(px + nx * wave, py + ny * wave);
        }
        ctx.stroke();
      }

      // Pegs
      ctx.fillStyle = state.hazardous ? '#ff3b6b' : '#94a3b8';
      [[seg.x1, seg.y1], [seg.x2, seg.y2]].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Check proximity warning against current aim preview path
      if (beamPreviewSegs.length > 0 && (warp.type === 'moving' || warp.type === 'timed' || warp.type === 'rotor')) {
        for (let p = 0; p < beamPreviewSegs.length; p++) {
          const ps = beamPreviewSegs[p];
          const hit = intersectSegments(ps.x1, ps.y1, ps.x2, ps.y2, seg.x1, seg.y1, seg.x2, seg.y2);
          if (hit) {
            drawWarningBadge(ctx, hit.x, hit.y, 'WARP PATH!');
            break;
          }
        }
      }

      ctx.restore();
    });
  });
}

function drawWarningBadge(context, x, y, label) {
  context.save();
  const pulse = 0.6 + 0.4 * Math.sin(game.time * 14);
  context.globalAlpha = pulse;
  context.fillStyle = '#f59e0b';
  context.strokeStyle = '#090d16';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x, y - 14);
  context.lineTo(x + 12, y + 8);
  context.lineTo(x - 12, y + 8);
  context.closePath();
  context.fill();
  context.stroke();

  context.font = '800 10px "Segoe UI", sans-serif';
  context.textAlign = 'center';
  context.fillStyle = '#fde68a';
  context.fillText(label, x, y - 18);
  context.restore();
}

function drawElementalLock() {
  const lock = game.level.lock;
  const req = game.level.requiredSpectrum;
  const sym = ELEMENT_SYMBOLS[game.level.targetElement] || '?';

  ctx.save();
  ctx.translate(lock.x, lock.y);

  const unlockedScale = 1 + lock.unlockAnim * 0.14;
  ctx.scale(unlockedScale, unlockedScale);

  // Outer rotating vault ring
  ctx.save();
  ctx.rotate(-game.time * (0.45 + lock.unlockAnim * 1.5));
  ctx.strokeStyle = lock.rejectAnim > 0.1
    ? '#ff3b6b'
    : lock.unlockAnim > 0.1
      ? '#10b981'
      : 'rgba(251, 191, 36, 0.65)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, lock.radius + 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Main lock body
  const glowColor = lock.rejectAnim > 0.1
    ? '#ff3b6b'
    : lock.unlockAnim > 0.1
      ? '#10b981'
      : '#fbbf24';
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 18 + lock.unlockAnim * 20;

  const grad = ctx.createRadialGradient(0, 0, 5, 0, 0, lock.radius);
  grad.addColorStop(0, lock.unlockAnim > 0.1 ? '#d1fae5' : '#1e1b4b');
  grad.addColorStop(1, '#090d1f');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, lock.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 3;
  ctx.strokeStyle = glowColor;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Spectral socket notches around the lock
  const arcStep = (Math.PI * 2) / req.length;
  req.forEach((bandName, idx) => {
    const matched = game.beam && game.beam.spectrum.includes(bandName);
    const band = SPECTRAL_BANDS[bandName];
    ctx.strokeStyle = band.hex;
    ctx.globalAlpha = matched ? 1.0 : 0.48;
    ctx.lineWidth = matched ? 7 : 4.5;
    ctx.beginPath();
    ctx.arc(0, 0, lock.radius - 6, idx * arcStep + 0.14, (idx + 1) * arcStep - 0.14);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  // Element symbol
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = lock.unlockAnim > 0.1 ? '#10b981' : '#fde68a';
  ctx.fillText(sym, 0, -1);

  // Caption under lock
  ctx.font = '700 11px "Segoe UI", sans-serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#fde68a';
  ctx.fillText(`LOCK: ${game.level.targetElement}`, 0, lock.radius + 24);

  ctx.restore();
}

function drawPlayer() {
  const em = game.level.emitter;
  ctx.save();
  ctx.translate(em.x, em.y);

  // Wooden weaving shuttle base
  ctx.fillStyle = game.level.theme.frameWood;
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rotating spectroscope emitter nozzle
  ctx.rotate(game.aimAngle);
  ctx.shadowColor = '#00f0ff';
  ctx.shadowBlur = 14;

  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-14, -11);
  ctx.lineTo(18, -7);
  ctx.lineTo(28, 0);
  ctx.lineTo(18, 7);
  ctx.lineTo(-14, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing core crystal
  ctx.fillStyle = '#e0faff';
  ctx.beginPath();
  ctx.arc(4, 0, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function computeAimPreviewSegments() {
  if (!game.level) return [];
  const em = game.level.emitter;
  let ox = em.x + Math.cos(game.aimAngle) * 26;
  let oy = em.y + Math.sin(game.aimAngle) * 26;
  let dx = Math.cos(game.aimAngle);
  let dy = Math.sin(game.aimAngle);

  const segments = [];
  let maxPreviewDist = game.level.id === 1 ? 880 : 650;
  let lastBumperId = null;

  for (let bounce = 0; bounce < 2 && maxPreviewDist > 10; bounce++) {
    const ex = ox + dx * maxPreviewDist;
    const ey = oy + dy * maxPreviewDist;
    let best = null;

    // Check bumpers
    for (let i = 0; i < game.level.bumpers.length; i++) {
      const b = game.level.bumpers[i];
      if (b.id === lastBumperId) continue;
      const ep = getBumperEndpoints(b);
      const hit = intersectSegments(ox, oy, ex, ey, ep.x1, ep.y1, ep.x2, ep.y2);
      if (hit && (!best || hit.t < best.hit.t)) {
        best = { type: 'bumper', obj: b, hit };
      }
    }

    // Check barriers
    for (let i = 0; i < game.level.barriers.length; i++) {
      const w = game.level.barriers[i];
      const hit = intersectSegments(ox, oy, ex, ey, w.x1, w.y1, w.x2, w.y2);
      if (hit && (!best || hit.t < best.hit.t)) {
        best = { type: 'barrier', obj: w, hit };
      }
    }

    // Check arena bounds
    const pad = 12;
    const bounds = [
      { x1: pad, y1: pad, x2: WORLD_W - pad, y2: pad },
      { x1: WORLD_W - pad, y1: pad, x2: WORLD_W - pad, y2: WORLD_H - pad },
      { x1: WORLD_W - pad, y1: WORLD_H - pad, x2: pad, y2: WORLD_H - pad },
      { x1: pad, y1: WORLD_H - pad, x2: pad, y2: pad }
    ];
    for (let i = 0; i < bounds.length; i++) {
      const hit = intersectSegments(ox, oy, ex, ey, bounds[i].x1, bounds[i].y1, bounds[i].x2, bounds[i].y2);
      if (hit && (!best || hit.t < best.hit.t)) {
        best = { type: 'bounds', obj: bounds[i], hit };
      }
    }

    if (!best) {
      segments.push({ x1: ox, y1: oy, x2: ex, y2: ey, blocked: false });
      break;
    }

    segments.push({
      x1: ox,
      y1: oy,
      x2: best.hit.x,
      y2: best.hit.y,
      blocked: best.type === 'barrier'
    });

    if (best.type !== 'bumper') {
      break;
    }

    const used = best.hit.t * maxPreviewDist;
    maxPreviewDist -= used;

    const b = best.obj;
    const ep = getBumperEndpoints(b);
    const tx = (ep.x2 - ep.x1) / b.length;
    const ty = (ep.y2 - ep.y1) / b.length;
    let nx = -ty;
    let ny = tx;
    if (dx * nx + dy * ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    const refl = reflectBeam(dx, dy, nx, ny);
    ox = best.hit.x + nx * 0.9;
    oy = best.hit.y + ny * 0.9;
    dx = refl.vx;
    dy = refl.vy;
    lastBumperId = b.id;
  }

  return segments;
}

function drawAimLine() {
  if ((game.beam && game.beam.active) || game.levelSolvedPending) return;

  const segs = computeAimPreviewSegments();
  if (!segs.length) return;

  ctx.save();
  ctx.lineCap = 'round';
  segs.forEach((seg, idx) => {
    const alpha = idx === 0 ? 0.65 : 0.36;
    ctx.strokeStyle = seg.blocked
      ? `rgba(255, 59, 107, ${alpha})`
      : `rgba(0, 240, 255, ${alpha})`;
    ctx.lineWidth = idx === 0 ? 2.2 : 1.7;
    ctx.setLineDash(idx === 0 ? [8, 7] : [5, 8]);
    ctx.lineDashOffset = -game.time * 36;
    ctx.beginPath();
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
    ctx.stroke();

    if (seg.blocked) {
      ctx.setLineDash([]);
      ctx.fillStyle = '#ff3b6b';
      ctx.beginPath();
      ctx.arc(seg.x2, seg.y2, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.restore();
}

function drawBeam() {
  const beam = game.beam;
  if (!beam || (!beam.active && !beam.fading)) return;
  if (!beam.points.length) return;

  const fadeAlpha = beam.fading ? Math.max(0, beam.fadeTimer / 0.42) : 1.0;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = fadeAlpha;

  const pts = [...beam.points, { x: beam.x, y: beam.y, spectrum: beam.spectrum }];

  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const segSpec = p1.spectrum;

    if (!segSpec || segSpec.length === 0) {
      // Undispersed luminous shuttle beam
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 18;
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.55)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    } else {
      // Dispersed braided spectral threads
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const count = segSpec.length;

      segSpec.forEach((bandName, bi) => {
        const hex = SPECTRAL_BANDS[bandName].hex;
        const offset = (bi - (count - 1) / 2) * 3.6;
        ctx.shadowColor = hex;
        ctx.shadowBlur = 14;
        ctx.strokeStyle = hex;
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(p1.x + nx * offset, p1.y + ny * offset);
        ctx.lineTo(p2.x + nx * offset, p2.y + ny * offset);
        ctx.stroke();
      });

      // Radiant white core
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
  }

  // Photon head
  if (beam.active) {
    const headColor = beam.dispersed && beam.spectrum.length
      ? SPECTRAL_BANDS[beam.spectrum[0]].hex
      : '#00f0ff';
    ctx.shadowColor = headColor;
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(beam.x, beam.y, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawFloatingAlerts() {
  if (!game.alerts.length) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '800 15px "Segoe UI", sans-serif';
  game.alerts.forEach((a) => {
    const alpha = Math.min(1, a.life / 0.4);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(6, 10, 26, 0.85)';
    const w = ctx.measureText(a.text).width + 24;
    ctx.fillRect(a.x - w / 2, a.y - 16, w, 24);
    ctx.strokeStyle = a.color;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(a.x - w / 2, a.y - 16, w, 24);
    ctx.fillStyle = a.color;
    ctx.fillText(a.text, a.x, a.y + 1);
  });
  ctx.restore();
}

function drawHUD(force = false) {
  if (!game.level) return;
  const specStr = game.beam && game.beam.spectrum.length ? game.beam.spectrum.join(',') : '';
  const snap = `${game.level.id}|${game.score}|${game.attempts}|${Math.round(game.energy)}|${specStr}`;
  if (!force && snap === game.hudSnapshot) return;
  game.hudSnapshot = snap;

  document.getElementById('hud-level-num').textContent = `LEVEL ${game.level.id} / ${LEVEL_DEFINITIONS.length}`;
  document.getElementById('hud-level-name').textContent = game.level.name;
  document.getElementById('hud-score').textContent = game.score;
  document.getElementById('hud-attempts').textContent = game.attempts;
  document.getElementById('hud-target').textContent = game.level.targetElement;

  const pct = Math.max(0, Math.min(100, Math.round(game.energy)));
  document.getElementById('hud-energy-text').textContent = `${pct}%`;
  const fill = document.getElementById('hud-energy-fill');
  fill.style.width = `${pct}%`;
  fill.classList.toggle('warn', pct <= 50 && pct > 25);
  fill.classList.toggle('critical', pct <= 25);

  if (force || game.lastReqLevelId !== game.level.id) {
    game.lastReqLevelId = game.level.id;
    renderSpectrumChips(document.getElementById('hud-req-spectrum'), game.level.requiredSpectrum);
  }
  if (force || game.lastCurSpecStr !== specStr) {
    game.lastCurSpecStr = specStr;
    renderSpectrumChips(
      document.getElementById('hud-cur-spectrum'),
      game.beam ? game.beam.spectrum : [],
      'UNDISPERSED'
    );
  }
}

function drawGame() {
  ctx.save();

  if (game.shakeTime > 0 && game.settings.effectsEnabled) {
    const mag = game.shakeIntensity * (game.shakeTime / 0.22);
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
  }

  drawBackground();

  if (
    game.level &&
    (game.state === GAME_STATES.PLAYING ||
     game.state === GAME_STATES.PAUSED ||
     game.state === GAME_STATES.LEVEL_COMPLETE ||
     game.state === GAME_STATES.GAME_OVER)
  ) {
    drawArenaFrame();
    drawBarriers();
    drawWarpThreads();
    drawBumpers();
    drawSpectroscope();
    drawElementalLock();
    drawAimLine();
    drawPlayer();
    drawBeam();
    particles.draw(ctx);
    drawFloatingAlerts();
    drawHUD(false);
  } else {
    particles.draw(ctx);
  }

  ctx.restore();
}

// ============================================================================
// 14. HOW TO PLAY ANIMATED MINI DEMONSTRATION
// ============================================================================

function drawDemo(time) {
  if (!demoCtx || game.state !== GAME_STATES.HOW_TO_PLAY) return;

  const w = demoCanvas.width;
  const h = demoCanvas.height;

  demoCtx.clearRect(0, 0, w, h);
  const bg = demoCtx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#07112b');
  bg.addColorStop(1, '#190b35');
  demoCtx.fillStyle = bg;
  demoCtx.fillRect(0, 0, w, h);

  // Path: Emitter (65, 235) -> Bumper (155, 70) -> Spectroscope (275, 95) -> Lock (395, 215)
  // Wait: let's make it bounce cleanly at Bumper (180, 65) -> Spectroscope (285, 130) -> Lock (395, 200)!
  const em = { x: 65, y: 235 };
  const bmp = { x: 175, y: 72 };
  const spec = { x: 290, y: 145 };
  const lock = { x: 395, y: 215 };

  // Barrier blocking direct shot
  demoCtx.strokeStyle = '#7c4e28';
  demoCtx.lineWidth = 10;
  demoCtx.lineCap = 'round';
  demoCtx.beginPath();
  demoCtx.moveTo(220, 175);
  demoCtx.lineTo(220, 265);
  demoCtx.stroke();

  // Bumper (exact optical angle for em->bmp->spec->lock)
  demoCtx.strokeStyle = '#00f0ff';
  demoCtx.lineWidth = 6;
  demoCtx.beginPath();
  demoCtx.moveTo(128, 82);
  demoCtx.lineTo(222, 62);
  demoCtx.stroke();

  // Cycle progress [0..1] every 3.4s (offset so beam is immediately visible on open)
  const cycle = ((time + 1.1) % 3.4) / 3.4;

  // Seg 1: em -> bmp (0.0 -> 0.30)
  // Seg 2: bmp -> spec (0.30 -> 0.60)
  // Seg 3: spec -> lock (0.60 -> 0.88)
  const lerpPt = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

  demoCtx.lineCap = 'round';
  if (cycle > 0.05) {
    const p1End = cycle < 0.30 ? lerpPt(em, bmp, (cycle - 0.05) / 0.25) : bmp;
    demoCtx.strokeStyle = '#e0faff';
    demoCtx.lineWidth = 3;
    demoCtx.beginPath();
    demoCtx.moveTo(em.x, em.y);
    demoCtx.lineTo(p1End.x, p1End.y);
    demoCtx.stroke();
  }
  if (cycle >= 0.30) {
    const p2End = cycle < 0.60 ? lerpPt(bmp, spec, (cycle - 0.30) / 0.30) : spec;
    demoCtx.strokeStyle = '#00f0ff';
    demoCtx.lineWidth = 3;
    demoCtx.beginPath();
    demoCtx.moveTo(bmp.x, bmp.y);
    demoCtx.lineTo(p2End.x, p2End.y);
    demoCtx.stroke();
  }
  if (cycle >= 0.60) {
    const p3End = cycle < 0.88 ? lerpPt(spec, lock, (cycle - 0.60) / 0.28) : lock;
    demoCtx.strokeStyle = '#ff3355';
    demoCtx.lineWidth = 2.6;
    demoCtx.beginPath();
    demoCtx.moveTo(spec.x, spec.y - 2);
    demoCtx.lineTo(p3End.x, p3End.y - 2);
    demoCtx.stroke();

    demoCtx.strokeStyle = '#00f0ff';
    demoCtx.beginPath();
    demoCtx.moveTo(spec.x, spec.y + 2);
    demoCtx.lineTo(p3End.x, p3End.y + 2);
    demoCtx.stroke();
  }

  // Emitter
  demoCtx.fillStyle = '#0f172a';
  demoCtx.strokeStyle = '#00f0ff';
  demoCtx.lineWidth = 2.5;
  demoCtx.beginPath();
  demoCtx.arc(em.x, em.y, 14, 0, Math.PI * 2);
  demoCtx.fill();
  demoCtx.stroke();

  // Spectroscope
  demoCtx.fillStyle = cycle >= 0.60 ? '#1e3a8a' : '#0b1128';
  demoCtx.strokeStyle = '#a855f7';
  demoCtx.beginPath();
  demoCtx.arc(spec.x, spec.y, 18, 0, Math.PI * 2);
  demoCtx.fill();
  demoCtx.stroke();

  // Lock
  const unlocked = cycle >= 0.88;
  demoCtx.fillStyle = unlocked ? '#064e3b' : '#1e1b4b';
  demoCtx.strokeStyle = unlocked ? '#10b981' : '#fbbf24';
  demoCtx.lineWidth = 3;
  demoCtx.beginPath();
  demoCtx.arc(lock.x, lock.y, 20, 0, Math.PI * 2);
  demoCtx.fill();
  demoCtx.stroke();

  demoCtx.font = '700 11px "Segoe UI", sans-serif';
  demoCtx.textAlign = 'center';
  demoCtx.fillStyle = '#cbd5e1';
  demoCtx.fillText('EMITTER', em.x, em.y + 30);
  demoCtx.fillText('BUMPER', bmp.x, bmp.y - 22);
  demoCtx.fillText('SPECTROSCOPE', spec.x, spec.y - 26);
  demoCtx.fillStyle = unlocked ? '#10b981' : '#fbbf24';
  demoCtx.fillText(unlocked ? 'UNLOCKED!' : 'LOCK', lock.x, lock.y + 36);
}

// ============================================================================
// 15. RESPONSIVE CANVAS SIZING & INPUT HANDLERS
// ============================================================================

function resizeCanvas() {
  const wrap = document.getElementById('canvas-wrap');
  if (!wrap) return;
  const rect = wrap.getBoundingClientRect();
  const availW = Math.max(320, rect.width - (document.body.classList.contains('menu-mode') ? 0 : 16));
  const availH = Math.max(240, rect.height - (document.body.classList.contains('menu-mode') ? 0 : 16));

  const targetRatio = WORLD_W / WORLD_H;
  let cssW = availW;
  let cssH = cssW / targetRatio;
  if (cssH > availH) {
    cssH = availH;
    cssW = cssH * targetRatio;
  }

  if (document.body.classList.contains('menu-mode')) {
    cssW = availW;
    cssH = availH;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.style.width = `${Math.floor(cssW)}px`;
  canvas.style.height = `${Math.floor(cssH)}px`;
  canvas.width = Math.floor(cssW * dpr);
  canvas.height = Math.floor(cssH * dpr);
  ctx.setTransform(canvas.width / WORLD_W, 0, 0, canvas.height / WORLD_H, 0, 0);
}

function getWorldCoordsFromMouse(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * WORLD_W,
    y: ((e.clientY - rect.top) / rect.height) * WORLD_H
  };
}

function bindEvents() {
  window.addEventListener('resize', resizeCanvas);

  canvas.addEventListener('mousemove', (e) => {
    const pt = getWorldCoordsFromMouse(e);
    game.mouseWorld = pt;
    if (game.state === GAME_STATES.PLAYING && game.level && !game.beam.active && !game.levelSolvedPending) {
      const em = game.level.emitter;
      game.aimAngle = Math.atan2(pt.y - em.y, pt.x - em.x);
    }
  });

  canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    sound.ensureContext();
    if (game.state === GAME_STATES.PLAYING) {
      const pt = getWorldCoordsFromMouse(e);
      const em = game.level.emitter;
      if (!game.beam.active && !game.levelSolvedPending) {
        game.aimAngle = Math.atan2(pt.y - em.y, pt.x - em.x);
      }
      launchBeam();
    }
  });

  window.addEventListener('keydown', (e) => {
    game.keys[e.code] = true;

    if (e.code === 'Escape') {
      if (game.state === GAME_STATES.PLAYING) {
        sound.playClick();
        pauseGame();
      } else if (game.state === GAME_STATES.PAUSED) {
        sound.playClick();
        resumeGame();
      } else if (
        game.state === GAME_STATES.LEVEL_SELECT ||
        game.state === GAME_STATES.HOW_TO_PLAY ||
        game.state === GAME_STATES.SETTINGS
      ) {
        sound.playClick();
        showMenu();
      }
      return;
    }

    if (game.state === GAME_STATES.PLAYING) {
      if (e.code === 'Space') {
        e.preventDefault();
        launchBeam();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        sound.playClick();
        restartLevel();
      } else if (
        e.code === 'ArrowUp' || e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' || e.code === 'ArrowRight'
      ) {
        e.preventDefault();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    game.keys[e.code] = false;
  });

  // Main Menu buttons
  document.getElementById('btn-play').addEventListener('click', () => {
    sound.ensureContext();
    sound.startMusic();
    sound.playClick();
    game.score = 0;
    game.totalAttempts = 0;
    game.elapsedRunSeconds = 0;
    game.runStartTime = performance.now();
    const startIndex = Math.min(game.progress.unlockedLevel - 1, LEVEL_DEFINITIONS.length - 1);
    loadLevel(game.progress.completedLevels.length === LEVEL_DEFINITIONS.length ? 0 : startIndex);
  });

  document.getElementById('btn-level-select').addEventListener('click', () => {
    sound.ensureContext();
    sound.playClick();
    showLevelSelect();
  });

  document.getElementById('btn-how-to-play').addEventListener('click', () => {
    sound.ensureContext();
    sound.playClick();
    showHowToPlay();
  });

  document.getElementById('btn-settings').addEventListener('click', () => {
    sound.ensureContext();
    sound.playClick();
    showSettings();
  });

  // Back buttons
  document.getElementById('btn-levels-back').addEventListener('click', () => {
    sound.playClick();
    showMenu();
  });
  document.getElementById('btn-howto-back').addEventListener('click', () => {
    sound.playClick();
    showMenu();
  });
  document.getElementById('btn-settings-back').addEventListener('click', () => {
    sound.playClick();
    showMenu();
  });

  // Settings toggles
  document.getElementById('toggle-sound').addEventListener('click', () => {
    sound.ensureContext();
    game.settings.soundEnabled = !game.settings.soundEnabled;
    sound.setSoundEnabled(game.settings.soundEnabled);
    sound.playClick();
    saveProgress();
    syncSettingsUI();
  });

  document.getElementById('toggle-music').addEventListener('click', () => {
    sound.ensureContext();
    game.settings.musicEnabled = !game.settings.musicEnabled;
    sound.setMusicEnabled(game.settings.musicEnabled);
    sound.playClick();
    saveProgress();
    syncSettingsUI();
  });

  document.getElementById('toggle-effects').addEventListener('click', () => {
    sound.ensureContext();
    game.settings.effectsEnabled = !game.settings.effectsEnabled;
    sound.playClick();
    saveProgress();
    syncSettingsUI();
  });

  document.getElementById('btn-reset-progress').addEventListener('click', () => {
    sound.playClick();
    document.getElementById('reset-confirm-box').classList.remove('hidden');
  });

  document.getElementById('btn-cancel-reset').addEventListener('click', () => {
    sound.playClick();
    document.getElementById('reset-confirm-box').classList.add('hidden');
  });

  document.getElementById('btn-confirm-reset').addEventListener('click', () => {
    sound.playClick();
    resetProgress();
    document.getElementById('reset-confirm-box').classList.add('hidden');
  });

  // HUD quick actions
  document.getElementById('btn-hud-restart').addEventListener('click', () => {
    sound.playClick();
    restartLevel();
  });
  document.getElementById('btn-hud-pause').addEventListener('click', () => {
    sound.playClick();
    pauseGame();
  });

  // Pause overlay buttons
  document.getElementById('btn-resume').addEventListener('click', () => {
    sound.playClick();
    resumeGame();
  });
  document.getElementById('btn-pause-restart').addEventListener('click', () => {
    sound.playClick();
    restartLevel();
  });
  document.getElementById('btn-pause-levels').addEventListener('click', () => {
    sound.playClick();
    showLevelSelect();
  });
  document.getElementById('btn-pause-menu').addEventListener('click', () => {
    sound.playClick();
    showMenu();
  });

  // Level Complete overlay buttons
  document.getElementById('btn-next-level').addEventListener('click', () => {
    sound.playClick();
    nextLevel();
  });
  document.getElementById('btn-lc-replay').addEventListener('click', () => {
    sound.playClick();
    restartLevel();
  });
  document.getElementById('btn-lc-levels').addEventListener('click', () => {
    sound.playClick();
    showLevelSelect();
  });

  // Game Over overlay buttons
  document.getElementById('btn-try-again').addEventListener('click', () => {
    sound.playClick();
    restartLevel();
  });
  document.getElementById('btn-go-levels').addEventListener('click', () => {
    sound.playClick();
    showLevelSelect();
  });
  document.getElementById('btn-go-menu').addEventListener('click', () => {
    sound.playClick();
    showMenu();
  });

  // Final Victory overlay buttons
  document.getElementById('btn-play-again').addEventListener('click', () => {
    sound.playClick();
    game.score = 0;
    game.totalAttempts = 0;
    game.elapsedRunSeconds = 0;
    game.runStartTime = performance.now();
    loadLevel(0);
  });
  document.getElementById('btn-vic-levels').addEventListener('click', () => {
    sound.playClick();
    showLevelSelect();
  });

  // Subtle button click particles on overlay buttons
  document.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (!game.settings.effectsEnabled) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const wx = ((e.clientX - rect.left) / rect.width) * WORLD_W;
        const wy = ((e.clientY - rect.top) / rect.height) * WORLD_H;
        if (wx >= 0 && wx <= WORLD_W && wy >= 0 && wy <= WORLD_H) {
          particles.spawnBurst(wx, wy, '#00f0ff', 8, 30, 120, 2.4, 0.45);
        }
      }
    });
  });
}

// ============================================================================
// 16. MAIN ANIMATION LOOP & BOOTSTRAP
// ============================================================================

let lastFrameTs = 0;

function gameLoop(ts) {
  if (!lastFrameTs) lastFrameTs = ts;
  const dt = Math.min(0.05, Math.max(0.001, (ts - lastFrameTs) / 1000));
  lastFrameTs = ts;

  updateGame(dt);
  drawGame();
  drawDemo(game.time);

  requestAnimationFrame(gameLoop);
}

function initGame() {
  loadProgress();
  sound.setSoundEnabled(game.settings.soundEnabled);
  sound.setMusicEnabled(game.settings.musicEnabled);
  syncSettingsUI();
  bindEvents();
  showMenu();
  resizeCanvas();
  requestAnimationFrame(gameLoop);
}

initGame();
