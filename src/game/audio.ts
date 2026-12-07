/**
 * Procedural Web Audio: an engine synth plus one original synthesized soundtrack per
 * chapter (see soundtracks.ts), crossfaded on chapter changes.
 * Muted by default; the AudioContext is only created after a user gesture enables sound.
 */
import { SOUNDTRACKS, type Soundtrack } from './soundtracks';

type Ctx = AudioContext;

const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const MUSIC_LEVEL = 0.32;
const CROSSFADE = 2.5;

/** One playing soundtrack with its own bus, echo and sequencer position. */
interface Voice {
  track: Soundtrack;
  bus: GainNode;
  nodes: AudioNode[];
  step: number;
  nextNoteTime: number;
  /** AudioContext time after which the voice is silent and can be dropped. */
  endAt: number | null;
}

export class AudioEngine {
  private ctx: Ctx | null = null;
  private master: GainNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private oscA: OscillatorNode | null = null;
  private oscB: OscillatorNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer: number | null = null;
  private voices: Voice[] = [];
  private _enabled = false;
  private track = 0;

  /** Selects the chapter soundtrack, crossfading if music is playing. */
  setTrack(index: number): void {
    const next = Math.max(0, Math.min(SOUNDTRACKS.length - 1, index));
    if (next === this.track) return;
    this.track = next;
    if (this.timer === null || !this.ctx) return;
    const t = this.ctx.currentTime;
    for (const v of this.voices) this.fadeOut(v, t, CROSSFADE);
    this.voices.push(this.createVoice(SOUNDTRACKS[next], t, CROSSFADE));
  }

  get trackName(): string {
    return SOUNDTRACKS[this.track].name;
  }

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

  private kick(t: number, dest: AudioNode) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.18);
    g.gain.setValueAtTime(0.7, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + 0.35);
  }

  private createVoice(track: Soundtrack, t: number, fadeIn: number): Voice {
    const ctx = this.ctx!;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(fadeIn > 0 ? 0.0001 : MUSIC_LEVEL, t);
    if (fadeIn > 0) bus.gain.linearRampToValueAtTime(MUSIC_LEVEL, t + fadeIn);
    const delay = ctx.createDelay(2);
    delay.delayTime.value = (60 / track.bpm) * track.echo;
    const fb = ctx.createGain();
    fb.gain.value = track.echoFeedback;
    const wet = ctx.createGain();
    wet.gain.value = 0.3;
    bus.connect(this.master!);
    bus.connect(delay);
    delay.connect(fb).connect(delay);
    delay.connect(wet).connect(this.master!);
    return { track, bus, nodes: [bus, delay, fb, wet], step: 0, nextNoteTime: t + 0.1, endAt: null };
  }

  private fadeOut(v: Voice, t: number, dur: number) {
    if (v.endAt !== null) return;
    v.bus.gain.cancelScheduledValues(t);
    v.bus.gain.setValueAtTime(v.bus.gain.value, t);
    v.bus.gain.linearRampToValueAtTime(0.0001, t + dur);
    // Leave time for the echo tail before disconnecting.
    v.endAt = t + dur + 3;
  }

  private startMusic() {
    if (this.timer !== null || !this.ctx) return;
    this.voices.push(this.createVoice(SOUNDTRACKS[this.track], this.ctx.currentTime, 0.6));
    this.timer = window.setInterval(() => this.schedule(), 25);
  }

  private stopMusic() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    for (const v of this.voices) for (const n of v.nodes) n.disconnect();
    this.voices = [];
    if (this.engineGain && this.ctx) this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    this.voices = this.voices.filter((v) => {
      if (v.endAt !== null && now > v.endAt) {
        for (const n of v.nodes) n.disconnect();
        return false;
      }
      return true;
    });
    for (const v of this.voices) {
      const sixteenth = 60 / v.track.bpm / 4;
      while (v.nextNoteTime < now + 0.12) {
        // Stop sequencing a fading voice once it is inaudible; its echo keeps ringing.
        if (v.endAt === null || v.nextNoteTime < v.endAt - 3) this.playStep(v, v.nextNoteTime, sixteenth);
        v.nextNoteTime += sixteenth;
        v.step++;
      }
    }
  }

  private playStep(v: Voice, t: number, sixteenth: number) {
    const tr = v.track;
    const bus = v.bus;
    const s = v.step % 64;
    const chord = tr.chords[Math.floor(s / 16)];
    const inBar = s % 16;
    if (tr.kick.includes(inBar)) this.kick(t, bus);
    if (tr.snare.includes(inBar)) this.noiseHit(t, 0.18, 1800, 0.25, bus);
    if (tr.hat.includes(inBar)) this.noiseHit(t, 0.04, 7000, tr.hatVol, bus, true);
    if (tr.bass.includes(inBar)) {
      const root = chord[0] - 24 + (tr.bassUp.includes(inBar) ? 12 : 0);
      this.tone(midiToHz(root), t, sixteenth * 1.8, tr.bassType, tr.bassVol, bus);
    }
    const a = tr.arp[inBar % tr.arp.length];
    if (a !== null && a !== undefined) {
      const note = chord[a % chord.length] + tr.arpShift + (inBar >= 8 && tr.arp.length <= 8 ? 12 : 0);
      this.tone(midiToHz(note), t, sixteenth * 0.9, tr.arpType, tr.arpVol, bus);
    }
    if (tr.padVol > 0 && inBar === 0) {
      for (const m of chord) this.pad(midiToHz(m), t, sixteenth * 16, tr.padType, tr.padVol, bus);
    }
  }

  /** Slow-attack sustained note through a low-pass, for chord beds. */
  private pad(freq: number, t: number, dur: number, type: OscillatorType, vol: number, dest: AudioNode) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + dur * 0.3);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(dest);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  dispose(): void {
    this.stopMusic();
    void this.ctx?.close();
    this.ctx = null;
  }
}
