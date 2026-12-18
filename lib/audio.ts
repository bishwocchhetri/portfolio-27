'use client';

/**
 * A tiny Web Audio synth for interface sounds.
 *
 * Chosen over audio files on purpose: zero network requests, zero licensing,
 * a few hundred bytes of code, and it never starts until the visitor turns
 * sound on (AudioContext creation requires a user gesture anyway).
 */

export type SoundName = 'hover' | 'click' | 'open' | 'close' | 'success' | 'error' | 'glitch';

type Voice = {
  frequency: number;
  endFrequency: number;
  duration: number;
  type: OscillatorType;
  gain: number;
};

const voices: Record<SoundName, Voice> = {
  hover: { frequency: 1280, endFrequency: 1560, duration: 0.045, type: 'sine', gain: 0.035 },
  click: { frequency: 720, endFrequency: 420, duration: 0.07, type: 'triangle', gain: 0.07 },
  open: { frequency: 320, endFrequency: 660, duration: 0.16, type: 'sine', gain: 0.06 },
  close: { frequency: 660, endFrequency: 300, duration: 0.14, type: 'sine', gain: 0.05 },
  success: { frequency: 520, endFrequency: 1040, duration: 0.34, type: 'sine', gain: 0.075 },
  error: { frequency: 220, endFrequency: 150, duration: 0.22, type: 'sawtooth', gain: 0.05 },
  glitch: { frequency: 90, endFrequency: 1800, duration: 0.4, type: 'square', gain: 0.04 },
};

export class SoundEngine {
  private context: AudioContext | null = null;

  private master: GainNode | null = null;

  private supported: boolean;

  constructor() {
    this.supported =
      typeof window !== 'undefined' &&
      typeof (window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) !==
        'undefined';
  }

  get isSupported(): boolean {
    return this.supported;
  }

  /** Must be called from a user gesture the first time. */
  async resume(): Promise<void> {
    if (!this.supported) return;

    if (!this.context) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;

      this.context = new Ctor();
      this.master = this.context.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.context.destination);
    }

    if (this.context.state === 'suspended') {
      await this.context.resume();
    }
  }

  play(name: SoundName): void {
    const ctx = this.context;
    const master = this.master;
    if (!ctx || !master || ctx.state !== 'running') return;

    const voice = voices[name];
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = voice.type;
    osc.frequency.setValueAtTime(voice.frequency, now);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, voice.endFrequency),
      now + voice.duration,
    );

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(voice.gain, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + voice.duration);

    osc.connect(gain);
    gain.connect(master);

    osc.start(now);
    osc.stop(now + voice.duration + 0.02);

    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  dispose(): void {
    void this.context?.close();
    this.context = null;
    this.master = null;
  }
}
