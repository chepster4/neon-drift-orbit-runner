// audio.js — all sound is synthesised with WebAudio; no audio files.
// The context is created on the first user gesture (browser rule) and
// every effect is a short oscillator/noise burst, so nothing loads.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  // Call from a click / keydown handler; safe to call repeatedly.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.14;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.14;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol, lowpass) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  // Pickup blip climbs in pitch with the combo, so a hot streak sounds hot.
  pickup(combo) {
    const base = 520 + Math.min(combo, 8) * 70;
    this.tone(base, 0.12, 'sine', 0.5, base * 1.6);
    this.tone(base * 2, 0.08, 'triangle', 0.18, base * 2.4);
  }

  hit() {
    this.noise(0.35, 0.9, 900);
    this.tone(160, 0.4, 'sawtooth', 0.5, 45);
  }

  waveUp() {
    this.tone(330, 0.1, 'square', 0.25, 330);
    setTimeout(() => this.tone(440, 0.1, 'square', 0.25, 440), 90);
    setTimeout(() => this.tone(660, 0.18, 'square', 0.3, 660), 180);
  }

  gameOver() {
    this.tone(392, 0.25, 'triangle', 0.4, 392);
    setTimeout(() => this.tone(311, 0.25, 'triangle', 0.4, 311), 220);
    setTimeout(() => this.tone(233, 0.6, 'triangle', 0.45, 180), 440);
  }

  start() {
    this.tone(262, 0.1, 'square', 0.25, 262);
    setTimeout(() => this.tone(523, 0.16, 'square', 0.28, 523), 100);
  }

  ringSwitch() {
    this.tone(740, 0.06, 'sine', 0.22, 980);
  }
}
