/**
 * Procedural Web Audio: an engine synth plus a small original synthwave loop.
 * Muted by default; the AudioContext is only created after a user gesture enables sound.
 */
type Ctx = AudioContext;

const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

// A minor: Am – F – C – G (one bar each). Original pattern.
const CHORDS = [
  [57, 60, 64],
  [53, 57, 60],
  [48, 52, 55],
  [55, 59, 62],
];
const BPM = 104;

export class AudioEngine {
  private ctx: Ctx | null = null;
  private master: GainNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private oscA: OscillatorNode | null = null;
  private oscB: OscillatorNode | null = null;
  private musicBus: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer: number | null = null;
  private nextNoteTime = 0;
  private step = 0;
  private _enabled = false;

  get enabled(): boolean {
    return this._enabled;
  }

  static supported(): boolean {
    return typeof window !== 'undefined' && ('AudioContext' in window || 'webkitAudioContext' in window);
  }

  /** Must be called from a user gesture handler the first time. */
  async setEnabled(on: boolean): Promise<void> {
    this._enabled = on;
    if (on) {
      if (!this.ctx) this.init();
      await this.ctx?.resume();
      this.startMusic();
    } else {
      this.stopMusic();
      await this.ctx?.suspend();
    }
  }

  private init() {
    const AC: typeof AudioContext =
      window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    this.ctx = ctx;
    const master = ctx.createGain();
    master.gain.value = 0.5;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);
    this.master = master;

    // Engine: two detuned oscillators through a resonant low-pass.
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;
    filter.Q.value = 6;
    const eg = ctx.createGain();
    eg.gain.value = 0;
    const a = ctx.createOscillator();
    a.type = 'sawtooth';
    const b = ctx.createOscillator();
    b.type = 'square';
    b.detune.value = -1200;
    a.connect(filter);
    b.connect(filter);
    filter.connect(eg).connect(master);
    a.start();
    b.start();
    Object.assign(this, { oscA: a, oscB: b, engineFilter: filter, engineGain: eg });

    // Music bus with a feedback echo.
    const bus = ctx.createGain();
    bus.gain.value = 0.32;
    const delay = ctx.createDelay(1);
    delay.delayTime.value = (60 / BPM) * 0.75;
    const fb = ctx.createGain();
    fb.gain.value = 0.32;
    const wet = ctx.createGain();
    wet.gain.value = 0.3;
    bus.connect(master);
    bus.connect(delay);
    delay.connect(fb).connect(delay);
    delay.connect(wet).connect(master);
    this.musicBus = bus;

    const len = ctx.sampleRate * 0.5;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noise = buf;
  }

  /** Called every frame with 0..1 speed and throttle values. */
  update(speedPct: number, throttle: number, idle: boolean): void {
    const ctx = this.ctx;
    if (!ctx || !this._enabled || !this.oscA || !this.oscB || !this.engineFilter || !this.engineGain) return;
    const gears = 6;
    const g = Math.min(gears - 1, Math.floor(speedPct * gears));
    const within = speedPct * gears - g;
    const rpm = idle ? 0.12 : 0.18 + within * 0.72 + g * 0.02;
    const f = 38 + rpm * 150;
    const t = ctx.currentTime;
    this.oscA.frequency.setTargetAtTime(f, t, 0.05);
    this.oscB.frequency.setTargetAtTime(f * 1.005, t, 0.05);
    this.engineFilter.frequency.setTargetAtTime(260 + rpm * 1400 + throttle * 500, t, 0.08);
    this.engineGain.gain.setTargetAtTime(0.06 + throttle * 0.05 + rpm * 0.04, t, 0.1);
  }

  chime(): void {
    const ctx = this.ctx;
    if (!ctx || !this._enabled || !this.master) return;
    const t = ctx.currentTime;
    [69, 73, 76, 81].forEach((m, i) => this.tone(midiToHz(m), t + i * 0.08, 0.35, 'triangle', 0.18, this.master!));
  }

  bump(): void {
    const ctx = this.ctx;
    if (!ctx || !this._enabled || !this.master) return;
    this.noiseHit(ctx.currentTime, 0.15, 900, 0.35, this.master);
  }

  private tone(freq: number, t: number, dur: number, type: OscillatorType, vol: number, dest: AudioNode) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private noiseHit(t: number, dur: number, cutoff: number, vol: number, dest: AudioNode, highpass = false) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = highpass ? 'highpass' : 'lowpass';
    f.frequency.value = cutoff;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(dest);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  private kick(t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.18);
    g.gain.setValueAtTime(0.7, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g).connect(this.musicBus!);
    o.start(t);
    o.stop(t + 0.35);
  }

  private startMusic() {
    if (this.timer !== null || !this.ctx) return;
    this.nextNoteTime = this.ctx.currentTime + 0.1;
    this.timer = window.setInterval(() => this.schedule(), 25);
  }

  private stopMusic() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    if (this.engineGain && this.ctx) this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
  }

  private schedule() {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus) return;
    const sixteenth = 60 / BPM / 4;
    while (this.nextNoteTime < ctx.currentTime + 0.12) {
      const t = this.nextNoteTime;
      const s = this.step % 64;
      const chord = CHORDS[Math.floor(s / 16)];
      const inBar = s % 16;
      if (inBar % 4 === 0) this.kick(t);
      if (inBar === 4 || inBar === 12) this.noiseHit(t, 0.18, 1800, 0.25, bus);
      if (inBar % 2 === 1) this.noiseHit(t, 0.04, 7000, 0.06, bus, true);
      if (inBar % 2 === 0) this.tone(midiToHz(chord[0] - 24 + (inBar % 8 === 6 ? 12 : 0)), t, sixteenth * 1.8, 'sawtooth', 0.12, bus);
      const arp = chord[[0, 1, 2, 1][inBar % 4]] + (inBar >= 8 ? 12 : 0);
      this.tone(midiToHz(arp + 12), t, sixteenth * 0.9, 'square', 0.035, bus);
      this.nextNoteTime += sixteenth;
      this.step++;
    }
  }

  dispose(): void {
    this.stopMusic();
    void this.ctx?.close();
    this.ctx = null;
  }
}
