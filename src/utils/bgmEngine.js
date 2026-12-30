// Zero-dependency Dynamic Cyberpunk Synthwave Web Audio BGM Engine
// Modes: 'menu' (92 BPM Lo-Fi Cyber), 'battle' (118 BPM Synthwave), 'fever' (132 BPM Overdrive)

const SCALES = {
  // D minor / Dorian cyber progression
  menuBass: [73.42, 73.42, 87.31, 87.31, 65.41, 65.41, 55.0, 55.0],
  menuArp: [293.66, 349.23, 440.0, 523.25, 349.23, 440.0, 523.25, 659.25, 261.63, 329.63, 392.0, 523.25, 220.0, 261.63, 329.63, 440.0],
  battleBass: [73.42, 73.42, 146.83, 73.42, 87.31, 87.31, 174.61, 87.31, 65.41, 65.41, 130.81, 65.41, 82.41, 82.41, 110.0, 98.0],
  battleLead: [587.33, 0, 523.25, 440.0, 523.25, 0, 440.0, 349.23, 392.0, 0, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0],
  feverLead: [587.33, 880.0, 698.46, 1046.5, 659.25, 987.77, 587.33, 880.0, 523.25, 783.99, 659.25, 1046.5, 880.0, 1046.5, 1174.66, 1318.51]
};

class BGMEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.freqData = null;
    this.noiseBuffer = null;
    this.enabled = false;
    this.isPlaying = false;
    this.mode = 'menu'; // 'menu' | 'battle' | 'fever'
    this.step = 0;
    this.timerId = null;
  }

  _init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.24;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.78;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 0.15);
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuffer = buf;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  getFrequencyBars(barCount = 12) {
    const out = new Array(barCount).fill(0);
    if (!this.isPlaying || !this.analyser || !this.freqData) return out;
    try {
      this.analyser.getByteFrequencyData(this.freqData);
      const bins = this.freqData.length;
      const usable = Math.max(barCount, Math.floor(bins * 0.85));
      for (let i = 0; i < barCount; i++) {
        const idx = Math.min(bins - 1, Math.floor((i / barCount) * usable));
        out[i] = this.freqData[idx] / 255;
      }
    } catch { /* ignore analyser errors */ }
    return out;
  }

  setEnabled(next) {
    this.enabled = Boolean(next);
    if (!this.enabled) {
      this.stop();
    } else {
      this.start(this.mode);
    }
  }

  setMode(nextMode) {
    if (this.mode === nextMode) return;
    this.mode = nextMode;
    if (this.isPlaying && this.enabled) {
      this._scheduleRestart();
    }
  }

  start(mode = null) {
    if (mode) this.mode = mode;
    if (!this.enabled) return;
    if (!this._init()) return;
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.step = 0;
    this._scheduleLoop();
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  _scheduleRestart() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this._scheduleLoop();
  }

  _scheduleLoop() {
    const bpm = this.mode === 'fever' ? 134 : (this.mode === 'battle' ? 118 : 92);
    const stepMs = Math.round((60 / bpm / 2) * 1000); // 8th-note steps
    this.timerId = setInterval(() => {
      if (!this.isPlaying || !this.enabled || !this.ctx) return;
      if (this.ctx.state === 'suspended') return;
      this._playStep(this.step);
      this.step = (this.step + 1) % 16;
    }, stepMs);
  }

  _playTone({ freq, type = 'triangle', duration = 0.2, volume = 0.12, cutoff = 1800, now }) {
    if (!freq || !this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(240, cutoff * 0.35), now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _playKick(now, heavy = false) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(heavy ? 145 : 115, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.13);
    g.gain.setValueAtTime(heavy ? 0.36 : 0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  _playHat(now, volume = 0.05) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6500;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(volume, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.06);
  }

  _playStep(step) {
    const now = this.ctx.currentTime;
    if (this.mode === 'menu') {
      // Soft cyber lo-fi pad bass every 2 steps + dreamy bell arp
      if (step % 2 === 0) {
        const bass = SCALES.menuBass[Math.floor(step / 2) % SCALES.menuBass.length];
        this._playTone({ freq: bass, type: 'sine', duration: 0.55, volume: 0.16, cutoff: 600, now });
      }
      const arp = SCALES.menuArp[step % SCALES.menuArp.length];
      this._playTone({ freq: arp, type: 'triangle', duration: 0.32, volume: 0.075, cutoff: 1900, now });
      if (step % 4 === 0) this._playKick(now, false);
      if (step % 2 === 1) this._playHat(now, 0.025);
      return;
    }

    if (this.mode === 'battle') {
      const bass = SCALES.battleBass[step % SCALES.battleBass.length];
      this._playTone({ freq: bass, type: 'sawtooth', duration: 0.21, volume: 0.14, cutoff: 950, now });
      const lead = SCALES.battleLead[step % SCALES.battleLead.length];
      if (lead > 0) {
        this._playTone({ freq: lead, type: 'triangle', duration: 0.2, volume: 0.09, cutoff: 2600, now });
      }
      if (step % 4 === 0) this._playKick(now, false);
      if (step % 2 === 1) this._playHat(now, 0.055);
      return;
    }

    // FEVER / BOSS / BLITZ high-octane synthwave
    const bass = SCALES.battleBass[step % SCALES.battleBass.length];
    this._playTone({ freq: bass, type: 'sawtooth', duration: 0.18, volume: 0.18, cutoff: 1450, now });
    const lead = SCALES.feverLead[step % SCALES.feverLead.length];
    this._playTone({ freq: lead, type: step % 2 === 0 ? 'sawtooth' : 'square', duration: 0.15, volume: 0.085, cutoff: 3400, now });
    if (step % 2 === 0) this._playKick(now, true);
    this._playHat(now, step % 2 === 1 ? 0.08 : 0.04);
  }
}

export const bgm = new BGMEngine();
