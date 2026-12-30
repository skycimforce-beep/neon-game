const PENTATONIC_SCALE = [
  392.0,   // G4
  440.0,   // A4
  493.88,  // B4
  587.33,  // D5
  659.25,  // E5
  783.99,  // G5
  880.0,   // A5
  987.77,  // B5
  1174.66, // D6
  1318.51  // E6
];

class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.noiseBuffer = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.noiseBuffer) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.5);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
  }

  _ready() {
    if (!this.enabled) return false;
    this.init();
    return Boolean(this.ctx);
  }

  // 動態音階正確打擊音效（隨 Combo 爬升＋暴擊／超頻強化）
  playHit(combo = 1, isCrit = false, isFever = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const idx = Math.min(PENTATONIC_SCALE.length - 1, Math.max(0, (Number(combo) || 1) - 1));
    const baseFreq = PENTATONIC_SCALE[idx];

    // 1. Sub-bass punch
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(isCrit || isFever ? 160 : 120, now);
    subOsc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    subGain.gain.setValueAtTime(isCrit ? 0.28 : 0.18, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    subOsc.connect(subGain);
    subGain.connect(this.ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 0.16);

    // 2. Melodic cyber slash tone climbing the pentatonic scale
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isFever ? 'sawtooth' : 'triangle';
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isCrit || isFever ? 4200 : 2600, now);

    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * (isCrit ? 1.5 : 1.25), now + 0.11);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);

    // 3. Crit / Fever harmonic shimmer
    if (isCrit || isFever) {
      const shimmer = this.ctx.createOscillator();
      const sGain = this.ctx.createGain();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(baseFreq * 2, now + 0.03);
      shimmer.frequency.exponentialRampToValueAtTime(baseFreq * 3, now + 0.22);
      sGain.gain.setValueAtTime(0.14, now + 0.03);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      shimmer.connect(sGain);
      sGain.connect(this.ctx.destination);
      shimmer.start(now + 0.03);
      shimmer.stop(now + 0.26);
    }
  }

  // 怪物像素解體爆裂音
  playShatter() {
    if (!this._ready() || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(500, now + 0.18);
    filter.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.2);
  }

  // 回復護盾音效
  playHeal() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.13, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.26);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.27);
    });
  }

  // 錯誤警戒 / 護盾受損音效
  playError(isHeavy = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(isHeavy ? 180 : 155, now);
    osc.frequency.linearRampToValueAtTime(isHeavy ? 55 : 78, now + 0.28);
    gain.gain.setValueAtTime(isHeavy ? 0.28 : 0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.31);

    // Secondary dissonant crunch
    const osc2 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(112, now);
    osc2.frequency.linearRampToValueAtTime(62, now + 0.2);
    g2.gain.setValueAtTime(0.1, now);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc2.connect(g2);
    g2.connect(this.ctx.destination);
    osc2.start(now);
    osc2.stop(now + 0.23);
  }

  // FEVER 超頻啟動音
  playFeverStart() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, now + i * 0.035);
      filter.frequency.exponentialRampToValueAtTime(4800, now + i * 0.035 + 0.35);

      osc.frequency.setValueAtTime(freq, now + i * 0.035);
      gain.gain.setValueAtTime(0.11, now + i * 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.035 + 0.55);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.035);
      osc.stop(now + i * 0.035 + 0.58);
    });
  }

  // WARNING!! Boss / 宿敵登場警報
  playWarning() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.34;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1800;

      osc.frequency.setValueAtTime(520, t);
      osc.frequency.linearRampToValueAtTime(280, t + 0.28);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.31);
    }
  }

  // 黃金變異體亂入警報
  playGoldenAlert() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const notes = [659.25, 880, 1046.5, 1318.51, 1567.98];
    notes.forEach((f, i) => {
      const t = now + i * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  // 金幣噴發連響
  playCoinBurst(count = 5) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const clamped = Math.min(10, Math.max(2, count));
    for (let i = 0; i < clamped; i++) {
      const t = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const pitch = 1318.5 + (i % 3) * 180 + Math.random() * 60;
      osc.frequency.setValueAtTime(pitch, t);
      osc.frequency.setValueAtTime(pitch * 1.33, t + 0.03);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
    }
  }

  // 協議卡片／技能啟動音
  playSelect() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.09);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  // 抽卡連點加速電弧音
  playGachaTap(boost = 1) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    const freq = Math.min(1800, 320 + boost * 75);
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.4, now + 0.06);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // 抽卡蓄力充能嗡鳴 (Layered Riser)
  playCharge(duration = 2.0) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + duration);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.linearRampToValueAtTime(0.24, now + duration);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.14);

    // Subtle sawtooth harmonic bed
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g2 = this.ctx.createGain();
    osc2.type = 'sawtooth';
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(250, now);
    filter.frequency.exponentialRampToValueAtTime(3200, now + duration);
    osc2.frequency.setValueAtTime(55, now);
    osc2.frequency.exponentialRampToValueAtTime(440, now + duration);
    g2.gain.setValueAtTime(0.02, now);
    g2.gain.linearRampToValueAtTime(0.1, now + duration);
    g2.gain.exponentialRampToValueAtTime(0.001, now + duration + 0.1);
    osc2.connect(filter);
    filter.connect(g2);
    g2.connect(this.ctx.destination);
    osc2.start(now);
    osc2.stop(now + duration + 0.12);
  }

  // 昇格警報 (Fake-out Upgrade Glitch + Shatter Boom)
  playUpgradeGlitch() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const freqs = [920, 480, 1240, 1580];
    freqs.forEach((f, i) => {
      const t = now + i * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.005, t + 0.06);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.065);
    });
    // Heavy sub boom at the break moment
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now + 0.25);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.65);
    sg.gain.setValueAtTime(0.32, now + 0.25);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
    sub.connect(sg);
    sg.connect(this.ctx.destination);
    sub.start(now + 0.25);
    sub.stop(now + 0.7);
  }

  // 抽出 SSR / UR 輝煌清脆和弦 (Crystal Chime + Boom)
  playRareChime(isUR = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    // Impact bass
    const bass = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(isUR ? 150 : 120, now);
    bass.frequency.exponentialRampToValueAtTime(40, now + 0.4);
    bg.gain.setValueAtTime(isUR ? 0.3 : 0.2, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    bass.connect(bg);
    bg.connect(this.ctx.destination);
    bass.start(now);
    bass.stop(now + 0.46);

    const baseFreqs = isUR
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0]
      : [440, 554.37, 659.25, 880, 1108.73];
    baseFreqs.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.18, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 1.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 1.35);
    });
  }

  // 戰報評級印章重擊＋凱旋號角
  playRankStamp(grade = 'S') {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const thud = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(170, now);
    thud.frequency.exponentialRampToValueAtTime(38, now + 0.22);
    tg.gain.setValueAtTime(0.32, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    thud.connect(tg);
    tg.connect(this.ctx.destination);
    thud.start(now);
    thud.stop(now + 0.25);

    if (grade === 'SSS' || grade === 'SS' || grade === 'S') {
      const fanfare = grade === 'SSS'
        ? [523.25, 659.25, 783.99, 1046.5, 1567.98]
        : [440, 554.37, 659.25, 880];
      fanfare.forEach((f, i) => {
        const t = now + 0.08 + i * 0.07;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.72);
      });
    }
  }

  // 隱藏成就解鎖音效
  playAchievement() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((f, i) => {
      const t = now + i * 0.075;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.47);
    });
  }

  // 終極必殺技 LIMIT BREAK 爆發音效（重低音衝擊＋雷射掃頻＋動漫英雄和弦）
  playLimitBreak() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;

    // 1. Massive sub-bass drop
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(200, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.65);
    sg.gain.setValueAtTime(0.35, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    sub.connect(sg);
    sg.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + 0.75);

    // 2. Cyber laser sweep
    const sweep = this.ctx.createOscillator();
    const swFilter = this.ctx.createBiquadFilter();
    const swGain = this.ctx.createGain();
    sweep.type = 'sawtooth';
    swFilter.type = 'bandpass';
    swFilter.frequency.setValueAtTime(300, now);
    swFilter.frequency.exponentialRampToValueAtTime(5200, now + 0.45);
    sweep.frequency.setValueAtTime(220, now);
    sweep.frequency.exponentialRampToValueAtTime(1760, now + 0.45);
    swGain.gain.setValueAtTime(0.16, now);
    swGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    sweep.connect(swFilter);
    swFilter.connect(swGain);
    swGain.connect(this.ctx.destination);
    sweep.start(now);
    sweep.stop(now + 0.55);

    // 3. Heroic anime synth chord burst
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((freq, i) => {
      const t = now + 0.12 + i * 0.04;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.15, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.0);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 1.05);
    });
  }

  // 空投寶箱敲擊裂開音
  playBoxHit(step = 1) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const freq = 260 + step * 160;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.6, now + 0.1);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
    this.playShatter();
  }

  // 空投寶箱爆開慶祝音
  playBoxOpen(isJackpot = false) {
    if (!this._ready()) return;
    this.playRareChime(isJackpot);
    setTimeout(() => this.playCoinBurst(isJackpot ? 9 : 5), 140);
  }

  // 60 秒極限連斬倒數提示音（最後 10 秒）
  playBlitzTick(urgent = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(urgent ? 980 : 720, now);
    g.gain.setValueAtTime(0.07, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // 選項直擊雷射光束音效
  playLaserShot(isCrit = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(isCrit ? 1560 : 1200, now);
    osc.frequency.exponentialRampToValueAtTime(isCrit ? 190 : 240, now + 0.14);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isCrit ? 2200 : 1600, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.14);
    g.gain.setValueAtTime(isCrit ? 0.18 : 0.13, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  // Boss 護甲破防／全破爆發音
  playArmorBreak(isFullBreak = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    this.playShatter();
    const crack = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    crack.type = 'square';
    crack.frequency.setValueAtTime(isFullBreak ? 620 : 480, now);
    crack.frequency.exponentialRampToValueAtTime(isFullBreak ? 110 : 180, now + 0.18);
    cg.gain.setValueAtTime(0.14, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    crack.connect(cg);
    cg.connect(this.ctx.destination);
    crack.start(now);
    crack.stop(now + 0.22);

    if (isFullBreak) {
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(185, now);
      sub.frequency.exponentialRampToValueAtTime(34, now + 0.52);
      sg.gain.setValueAtTime(0.34, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      sub.connect(sg);
      sg.connect(this.ctx.destination);
      sub.start(now);
      sub.stop(now + 0.58);
      [783.99, 1046.5, 1318.51].forEach((f, i) => {
        const t = now + 0.06 + i * 0.045;
        const o = this.ctx.createOscillator();
        const og = this.ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, t);
        og.gain.setValueAtTime(0.12, t);
        og.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        o.connect(og);
        og.connect(this.ctx.destination);
        o.start(t);
        o.stop(t + 0.37);
      });
    }
  }

  // 聽力攔截雷達聲納提示音
  playSonarPing() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    [0, 0.14].forEach((offset, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 1320 : 1760, now + offset);
      g.gain.setValueAtTime(idx === 0 ? 0.14 : 0.07, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.28);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.3);
    });
  }

  // 幸運輪盤刻度滴答音
  playWheelTick(pitchFactor = 1) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640 * pitchFactor, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.035);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  // 十連抽封條翻牌音
  playCardFlip(isHigh = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(isHigh ? 1240 : 680, now + 0.12);
    g.gain.setValueAtTime(0.13, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
    if (isHigh) {
      [880, 1174.66, 1567.98].forEach((f, i) => {
        const t = now + 0.06 + i * 0.04;
        const ch = this.ctx.createOscillator();
        const cg = this.ctx.createGain();
        ch.type = 'triangle';
        ch.frequency.setValueAtTime(f, t);
        cg.gain.setValueAtTime(0.12, t);
        cg.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        ch.connect(cg);
        cg.connect(this.ctx.destination);
        ch.start(t);
        ch.stop(t + 0.44);
      });
    }
  }

  // 覺醒鍛造鐵砧共鳴音
  playForgeImpact(level = 1) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const metallic = this.ctx.createOscillator();
    const mg = this.ctx.createGain();
    metallic.type = 'square';
    metallic.frequency.setValueAtTime(220 + level * 45, now);
    metallic.frequency.exponentialRampToValueAtTime(95, now + 0.15);
    mg.gain.setValueAtTime(0.16, now);
    mg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    metallic.connect(mg);
    mg.connect(this.ctx.destination);
    metallic.start(now);
    metallic.stop(now + 0.2);

    const chord = [440, 554.37, 659.25, 880 + level * 60];
    chord.forEach((f, i) => {
      const t = now + 0.04 + i * 0.045;
      const o = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t);
      og.gain.setValueAtTime(0.13, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      o.connect(og);
      og.connect(this.ctx.destination);
      o.start(t);
      o.stop(t + 0.68);
    });
  }

  // 宿敵處決 ELIMINATED 印章重擊音
  playWantedStamp() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const thud = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(190, now);
    thud.frequency.exponentialRampToValueAtTime(30, now + 0.34);
    tg.gain.setValueAtTime(0.36, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    thud.connect(tg);
    tg.connect(this.ctx.destination);
    thud.start(now);
    thud.stop(now + 0.4);
    this.playShatter();
  }

  // 手機微震動觸感回饋（不支援的環境靜默略過）
  haptic(pattern = 15) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch { /* ignore unsupported haptic */ }
  }
}

export const sfx = new SoundFX();
