import { AudioMetrics, SongId } from '../types';

interface NoteStep {
  melody: number | null; // MIDI note number
  bass?: number | null;
  chord?: number[];
  beats: number;
  sleigh?: boolean;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 4 Beloved Festive Melodies arranged with celesta melody, warm pad chords, bass & sleigh bells
const MELODIES: Record<SongId, { bpm: number; steps: NoteStep[] }> = {
  'jingle-bells': {
    bpm: 138,
    steps: [
      { melody: 76, bass: 48, chord: [60, 64, 67], beats: 1, sleigh: true },
      { melody: 76, beats: 1 },
      { melody: 76, bass: 55, beats: 2, sleigh: true },
      { melody: 76, bass: 48, chord: [60, 64, 67], beats: 1, sleigh: true },
      { melody: 76, beats: 1 },
      { melody: 76, bass: 55, beats: 2, sleigh: true },
      { melody: 76, bass: 48, chord: [60, 64, 67], beats: 1, sleigh: true },
      { melody: 79, beats: 1 },
      { melody: 72, beats: 1.5, sleigh: true },
      { melody: 74, beats: 0.5 },
      { melody: 76, bass: 48, chord: [60, 64, 67], beats: 4, sleigh: true },

      { melody: 77, bass: 53, chord: [60, 65, 69], beats: 1, sleigh: true },
      { melody: 77, beats: 1 },
      { melody: 77, beats: 1.5, sleigh: true },
      { melody: 77, beats: 0.5 },
      { melody: 77, bass: 48, chord: [60, 64, 67], beats: 1, sleigh: true },
      { melody: 76, beats: 1 },
      { melody: 76, beats: 1, sleigh: true },
      { melody: 76, beats: 0.5 },
      { melody: 76, beats: 0.5 },
      { melody: 76, bass: 50, chord: [62, 66, 69], beats: 1, sleigh: true },
      { melody: 74, beats: 1 },
      { melody: 74, beats: 1, sleigh: true },
      { melody: 76, beats: 1 },
      { melody: 74, bass: 55, chord: [59, 62, 67], beats: 2, sleigh: true },
      { melody: 79, beats: 2, sleigh: true },

      { melody: 76, bass: 48, chord: [60, 64, 67], beats: 1, sleigh: true },
      { melody: 76, beats: 1 },
      { melody: 76, bass: 55, beats: 2, sleigh: true },
      { melody: 76, bass: 48, chord: [60, 64, 67], beats: 1, sleigh: true },
      { melody: 76, beats: 1 },
      { melody: 76, bass: 55, beats: 2, sleigh: true },
      { melody: 76, bass: 48, chord: [60, 64, 67], beats: 1, sleigh: true },
      { melody: 79, beats: 1 },
      { melody: 72, beats: 1.5, sleigh: true },
      { melody: 74, beats: 0.5 },
      { melody: 76, bass: 48, chord: [60, 64, 67], beats: 4, sleigh: true },

      { melody: 77, bass: 53, chord: [60, 65, 69], beats: 1, sleigh: true },
      { melody: 77, beats: 1 },
      { melody: 77, beats: 1.5, sleigh: true },
      { melody: 77, beats: 0.5 },
      { melody: 77, bass: 48, chord: [60, 64, 67], beats: 1, sleigh: true },
      { melody: 76, beats: 1 },
      { melody: 76, beats: 1, sleigh: true },
      { melody: 76, beats: 1 },
      { melody: 79, bass: 55, chord: [59, 62, 67], beats: 1, sleigh: true },
      { melody: 79, beats: 1 },
      { melody: 77, beats: 1, sleigh: true },
      { melody: 74, beats: 1 },
      { melody: 72, bass: 48, chord: [60, 64, 67], beats: 4, sleigh: true },
    ],
  },
  'silent-night': {
    bpm: 84,
    steps: [
      { melody: 79, bass: 48, chord: [60, 64, 67], beats: 1.5 },
      { melody: 81, beats: 0.5 },
      { melody: 79, beats: 1 },
      { melody: 76, bass: 55, beats: 3 },
      { melody: 79, bass: 48, chord: [60, 64, 67], beats: 1.5 },
      { melody: 81, beats: 0.5 },
      { melody: 79, beats: 1 },
      { melody: 76, bass: 55, beats: 3 },

      { melody: 86, bass: 55, chord: [59, 62, 67], beats: 2 },
      { melody: 86, beats: 1 },
      { melody: 83, bass: 55, beats: 3 },
      { melody: 84, bass: 48, chord: [60, 64, 67], beats: 2 },
      { melody: 84, beats: 1 },
      { melody: 79, bass: 48, beats: 3 },

      { melody: 81, bass: 53, chord: [60, 65, 69], beats: 2 },
      { melody: 81, beats: 1 },
      { melody: 84, beats: 1.5 },
      { melody: 83, beats: 0.5 },
      { melody: 81, beats: 1 },
      { melody: 79, bass: 48, chord: [60, 64, 67], beats: 1.5 },
      { melody: 81, beats: 0.5 },
      { melody: 79, beats: 1 },
      { melody: 76, beats: 3 },

      { melody: 86, bass: 55, chord: [59, 62, 67], beats: 2 },
      { melody: 86, beats: 1 },
      { melody: 89, beats: 1.5 },
      { melody: 86, beats: 0.5 },
      { melody: 83, beats: 1 },
      { melody: 84, bass: 48, chord: [60, 64, 67], beats: 3 },
      { melody: 88, beats: 3 },

      { melody: 84, bass: 48, chord: [60, 64, 67], beats: 1.5 },
      { melody: 79, beats: 0.5 },
      { melody: 76, beats: 1 },
      { melody: 79, bass: 55, chord: [59, 62, 67], beats: 1.5 },
      { melody: 77, beats: 0.5 },
      { melody: 74, beats: 1 },
      { melody: 72, bass: 48, chord: [60, 64, 67], beats: 4 },
    ],
  },
  'we-wish': {
    bpm: 132,
    steps: [
      { melody: 67, beats: 1, sleigh: true },
      { melody: 72, bass: 48, chord: [60, 64, 67], beats: 1, sleigh: true },
      { melody: 72, beats: 0.5 },
      { melody: 74, beats: 0.5 },
      { melody: 72, beats: 0.5 },
      { melody: 71, beats: 0.5 },
      { melody: 69, bass: 53, chord: [60, 65, 69], beats: 1, sleigh: true },
      { melody: 69, beats: 1 },
      { melody: 69, beats: 1, sleigh: true },

      { melody: 74, bass: 50, chord: [62, 65, 69], beats: 1, sleigh: true },
      { melody: 74, beats: 0.5 },
      { melody: 76, beats: 0.5 },
      { melody: 74, beats: 0.5 },
      { melody: 72, beats: 0.5 },
      { melody: 71, bass: 55, chord: [59, 62, 67], beats: 1, sleigh: true },
      { melody: 67, beats: 1 },
      { melody: 67, beats: 1, sleigh: true },

      { melody: 76, bass: 52, chord: [60, 64, 67], beats: 1, sleigh: true },
      { melody: 76, beats: 0.5 },
      { melody: 77, beats: 0.5 },
      { melody: 76, beats: 0.5 },
      { melody: 74, beats: 0.5 },
      { melody: 72, bass: 53, chord: [60, 65, 69], beats: 1, sleigh: true },
      { melody: 69, beats: 1 },
      { melody: 67, beats: 0.5 },
      { melody: 67, beats: 0.5 },
      { melody: 69, bass: 50, chord: [62, 65, 69], beats: 1, sleigh: true },
      { melody: 74, bass: 55, chord: [59, 62, 67], beats: 1, sleigh: true },
      { melody: 71, beats: 1 },
      { melody: 72, bass: 48, chord: [60, 64, 67], beats: 3, sleigh: true },
    ],
  },
  'o-tannenbaum': {
    bpm: 102,
    steps: [
      { melody: 67, beats: 1 },
      { melody: 72, bass: 48, chord: [60, 64, 67], beats: 1.5, sleigh: true },
      { melody: 72, beats: 0.5 },
      { melody: 72, beats: 1 },
      { melody: 74, bass: 55, chord: [59, 62, 67], beats: 1.5, sleigh: true },
      { melody: 76, beats: 0.5 },
      { melody: 76, bass: 48, chord: [60, 64, 67], beats: 1.5 },
      { melody: 76, beats: 0.5 },
      { melody: 76, beats: 1 },
      { melody: 74, bass: 55, chord: [59, 62, 67], beats: 0.5, sleigh: true },
      { melody: 76, beats: 0.5 },
      { melody: 77, beats: 1 },
      { melody: 71, beats: 1 },
      { melody: 74, beats: 1 },
      { melody: 72, bass: 48, chord: [60, 64, 67], beats: 2, sleigh: true },

      { melody: 79, beats: 0.5 },
      { melody: 79, beats: 0.5 },
      { melody: 76, bass: 48, chord: [60, 64, 67], beats: 1, sleigh: true },
      { melody: 81, bass: 53, chord: [60, 65, 69], beats: 1.5, sleigh: true },
      { melody: 79, beats: 0.5 },
      { melody: 79, beats: 1 },
      { melody: 77, bass: 50, chord: [62, 65, 69], beats: 1.5, sleigh: true },
      { melody: 77, beats: 0.5 },
      { melody: 74, beats: 1 },
      { melody: 77, bass: 55, chord: [59, 62, 67], beats: 1.5, sleigh: true },
      { melody: 76, beats: 0.5 },
      { melody: 76, beats: 1 },
      { melody: 72, bass: 48, chord: [60, 64, 67], beats: 3, sleigh: true },
    ],
  },
};

export class HolidayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData = new Uint8Array(64);
  private noiseBuffer: AudioBuffer | null = null;

  private isPlaying = false;
  private currentSong: SongId = 'jingle-bells';
  private volume = 0.65;
  private stepIndex = 0;
  private nextNoteTime = 0;
  private timerId: number | null = null;
  private beatPulse = 0;
  private fastBeatPulse = 0;
  private beatCounter = 0;
  private playGeneration = 0;

  private readonly metrics: AudioMetrics = {
    bass: 0,
    mid: 0,
    treble: 0,
    energy: 0,
    beatPulse: 0,
    fastBeatPulse: 0,
    beatCounter: 0,
    currentBpm: 138,
    bands: [0, 0, 0, 0, 0, 0, 0, 0],
  };

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.78;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Build reusable sleigh-bell shimmer noise buffer
      const bufferSize = this.ctx.sampleRate * 0.14;
      this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
  }

  public setSong(song: SongId): void {
    const wasPlaying = this.isPlaying;
    this.currentSong = song;
    this.stepIndex = 0;
    if (wasPlaying) {
      this.stop();
      this.play(song);
    }
  }

  public play(song?: SongId): void {
    if (song) {
      this.currentSong = song;
    }
    const ctx = this.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.playGeneration += 1;
    this.stepIndex = 0;
    this.beatCounter = 0;
    this.nextNoteTime = ctx.currentTime + 0.05;
    this.scheduler();
  }

  public stop(): void {
    this.isPlaying = false;
    this.playGeneration += 1;
    this.fastBeatPulse = 0;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  private scheduler(): void {
    if (!this.isPlaying || !this.ctx) return;

    const songData = MELODIES[this.currentSong];
    const secondsPerBeat = 60 / songData.bpm;
    const lookahead = 0.14;

    while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
      const step = songData.steps[this.stepIndex];
      const duration = step.beats * secondsPerBeat;
      this.scheduleStep(step, this.nextNoteTime, duration);
      this.nextNoteTime += duration;
      this.stepIndex = (this.stepIndex + 1) % songData.steps.length;
    }

    this.timerId = window.setTimeout(() => this.scheduler(), 40);
  }

  private scheduleStep(step: NoteStep, time: number, duration: number): void {
    if (!this.ctx || !this.masterGain) return;

    // Trigger visual beat & fast strobe pulses aligned precisely to scheduled audio
    const gen = this.playGeneration;
    const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
    const isStrongBeat = Boolean(step.chord || step.sleigh || step.beats <= 0.5);

    window.setTimeout(() => {
      if (this.isPlaying && this.playGeneration === gen) {
        this.beatPulse = step.chord || step.sleigh ? 1.0 : 0.62;
        this.fastBeatPulse = isStrongBeat ? 1.0 : 0.84;
        this.beatCounter += 1;
      }
    }, delayMs);

    // Sub-divide longer notes into crisp eighth-note strobe beats for energetic fast-beat sync
    const secondsPerBeat = 60 / MELODIES[this.currentSong].bpm;
    const subDivisions = Math.min(6, Math.floor(step.beats * 2));
    for (let sub = 1; sub < subDivisions; sub++) {
      const subDelayMs = delayMs + sub * (secondsPerBeat * 0.5) * 1000;
      const isDownSub = sub % 2 === 0;
      window.setTimeout(() => {
        if (this.isPlaying && this.playGeneration === gen) {
          this.fastBeatPulse = isDownSub ? 0.94 : 0.72;
          this.beatCounter += 1;
        }
      }, subDelayMs);
    }

    // 1. Celesta / Music Box Bell Melody
    if (step.melody !== null) {
      const freq = midiToFreq(step.melody);
      this.playBellNote(freq, time, Math.min(duration * 1.15, 1.4), 0.24);
    }

    // 2. Warm Bass Note
    if (step.bass) {
      const bassFreq = midiToFreq(step.bass);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(bassFreq, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.18, time + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + Math.min(duration * 1.6, 1.8));
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + Math.min(duration * 1.7, 1.9));
    }

    // 3. Soft Holiday Pad Chord
    if (step.chord) {
      for (const note of step.chord) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(midiToFreq(note), time);
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(0.055, time + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0008, time + Math.min(duration * 2.2, 2.2));
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(time);
        osc.stop(time + Math.min(duration * 2.3, 2.3));
      }
    }

    // 4. Sleigh Bell Shimmer
    if (step.sleigh && this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(7400, time);
      filter.Q.setValueAtTime(4.5, time);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.09, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(time);
    }
  }

  private playBellNote(freq: number, time: number, duration: number, peak: number): void {
    if (!this.ctx || !this.masterGain) return;

    // Fundamental + bright bell harmonic overtone
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    const gain2 = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, time);

    gain1.gain.setValueAtTime(0.0001, time);
    gain1.gain.linearRampToValueAtTime(peak, time + 0.012);
    gain1.gain.exponentialRampToValueAtTime(0.0008, time + duration);

    gain2.gain.setValueAtTime(0.0001, time);
    gain2.gain.linearRampToValueAtTime(peak * 0.25, time + 0.008);
    gain2.gain.exponentialRampToValueAtTime(0.0005, time + duration * 0.55);

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(this.masterGain);
    gain2.connect(this.masterGain);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration + 0.05);
    osc2.stop(time + duration * 0.6 + 0.05);
  }

  // Interactive SFX: placing an ornament
  public playPlaceChime(): void {
    try {
      const ctx = this.ensureContext();
      const now = ctx.currentTime;
      const notes = [84, 88, 91]; // C6-E6-G6 sparkle arpeggio
      notes.forEach((midi, idx) => {
        this.playBellNote(midiToFreq(midi), now + idx * 0.045, 0.42, 0.14);
      });
    } catch {
      // Ignore audio errors if blocked before interaction
    }
  }

  // Interactive SFX: magic burst (auto-decorate / AR anchor)
  public playMagicBurst(): void {
    try {
      const ctx = this.ensureContext();
      const now = ctx.currentTime;
      const sparkle = [79, 83, 86, 91, 95];
      sparkle.forEach((midi, idx) => {
        this.playBellNote(midiToFreq(midi), now + idx * 0.055, 0.55, 0.12);
      });
    } catch {
      // Ignore audio errors
    }
  }

  // Interactive SFX: festive 3D firework starburst pop & crackle shimmer
  public playFireworkBurst(): void {
    try {
      const ctx = this.ensureContext();
      const now = ctx.currentTime;
      if (!this.masterGain) return;

      // 1. Soft festive low-mid pop (pitch-dropping sine)
      const popOsc = ctx.createOscillator();
      const popGain = ctx.createGain();
      popOsc.type = 'sine';
      popOsc.frequency.setValueAtTime(165 + Math.random() * 45, now);
      popOsc.frequency.exponentialRampToValueAtTime(42, now + 0.24);
      popGain.gain.setValueAtTime(0.001, now);
      popGain.gain.linearRampToValueAtTime(0.24, now + 0.012);
      popGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
      popOsc.connect(popGain);
      popGain.connect(this.masterGain);
      popOsc.start(now);
      popOsc.stop(now + 0.3);

      // 2. Sparkling high-frequency crackle scatter
      if (this.noiseBuffer) {
        const crackleCount = 4;
        for (let i = 0; i < crackleCount; i++) {
          const offset = 0.03 + i * 0.055 + Math.random() * 0.04;
          const src = ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(3200 + Math.random() * 3800, now + offset);
          filter.Q.setValueAtTime(2.4, now + offset);

          const g = ctx.createGain();
          g.gain.setValueAtTime(0.11, now + offset);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.13);

          src.connect(filter);
          filter.connect(g);
          g.connect(this.masterGain);
          src.start(now + offset);
        }
      }
    } catch {
      // Ignore audio errors if blocked
    }
  }

  // Interactive SFX: delicate crystalline winter snow flurry chime
  public playSnowChime(): void {
    try {
      const ctx = this.ensureContext();
      const now = ctx.currentTime;
      const crystalNotes = [91, 96, 100, 98]; // G6-C7-E7-D7 frosty glisten
      crystalNotes.forEach((midi, idx) => {
        this.playBellNote(midiToFreq(midi), now + idx * 0.04, 0.36, 0.075);
      });
    } catch {
      // Ignore audio errors
    }
  }

  public getMetrics(delta: number): AudioMetrics {
    this.beatPulse = Math.max(0, this.beatPulse - delta * 2.8);
    this.fastBeatPulse = Math.max(0, this.fastBeatPulse - delta * 7.8);
    this.metrics.currentBpm = MELODIES[this.currentSong].bpm;
    this.metrics.fastBeatPulse = this.fastBeatPulse;
    this.metrics.beatCounter = this.beatCounter;

    if (this.analyser && this.isPlaying) {
      this.analyser.getByteFrequencyData(this.freqData);
      const len = this.freqData.length;
      let bassSum = 0;
      let midSum = 0;
      let trebleSum = 0;

      for (let i = 0; i < 8; i++) bassSum += this.freqData[i];
      for (let i = 8; i < 24; i++) midSum += this.freqData[i];
      for (let i = 24; i < len; i++) trebleSum += this.freqData[i];

      this.metrics.bass = bassSum / (8 * 255);
      this.metrics.mid = midSum / (16 * 255);
      this.metrics.treble = trebleSum / (Math.max(1, len - 24) * 255);
      this.metrics.energy =
        this.metrics.bass * 0.45 + this.metrics.mid * 0.35 + this.metrics.treble * 0.2;
      this.metrics.beatPulse = this.beatPulse;

      for (let b = 0; b < 8; b++) {
        const start = b * 4;
        let acc = 0;
        for (let k = 0; k < 4; k++) {
          acc += this.freqData[Math.min(len - 1, start + k)];
        }
        this.metrics.bands[b] = Math.min(1, (acc / (4 * 255)) * 1.45);
      }
    } else {
      this.metrics.bass *= 0.9;
      this.metrics.mid *= 0.9;
      this.metrics.treble *= 0.9;
      this.metrics.energy *= 0.9;
      this.metrics.beatPulse = this.beatPulse;
      for (let b = 0; b < 8; b++) {
        this.metrics.bands[b] *= 0.88;
      }
    }

    return this.metrics;
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
