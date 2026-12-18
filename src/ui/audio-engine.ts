import type { ThemeMode } from '../engines';

export type SdvSoundEvent = 'click' | 'tab' | 'select' | 'open' | 'close' | 'reveal' | 'type';

interface BgmPattern {
  stepMs: number;
  melody: Array<number | null>; // MIDI note numbers
  bass: Array<number | null>;
  wave: OscillatorType;
  cutoffHz: number;
  melodyVol: number;
}

// Cozy Stardew-inspired pentatonic / folk-harp loops for each time of day
const BGM_PATTERNS: Record<ThemeMode, BgmPattern> = {
  // Day: Bright pastoral C Major folk harp (108 BPM eighth-notes)
  day: {
    stepMs: 280,
    wave: 'triangle',
    cutoffHz: 2100,
    melodyVol: 0.085,
    melody: [
      72, null, 76, 79, 81, null, 79, 76,
      74, null, 76, 72, null, 67, 72, null,
      76, null, 79, 81, 84, null, 81, 79,
      76, 74, 72, null, 74, null, null, null,
    ],
    bass: [
      48, null, null, null, 55, null, null, null,
      50, null, null, null, 55, null, null, null,
      45, null, null, null, 52, null, null, null,
      53, null, null, null, 55, null, null, null,
    ],
  },
  // Dusk: Nostalgic golden-hour ballad in D Minor / F Major
  dusk: {
    stepMs: 350,
    wave: 'triangle',
    cutoffHz: 1550,
    melodyVol: 0.08,
    melody: [
      69, null, 72, null, 74, null, 72, 69,
      67, null, 69, 65, null, null, 64, null,
      65, null, 69, null, 72, null, 74, 72,
      69, null, 67, null, 65, null, null, null,
    ],
    bass: [
      50, null, null, null, 57, null, null, null,
      46, null, null, null, 53, null, null, null,
      41, null, null, null, 48, null, null, null,
      48, null, null, null, 50, null, null, null,
    ],
  },
  // Night: Serene twinkling music-box lullaby in A Minor
  night: {
    stepMs: 410,
    wave: 'sine',
    cutoffHz: 1850,
    melodyVol: 0.075,
    melody: [
      76, null, 71, null, 72, null, 69, null,
      67, null, 71, null, 76, null, null, null,
      79, null, 76, null, 72, null, 71, null,
      69, null, 64, null, 69, null, null, null,
    ],
    bass: [
      45, null, null, null, 52, null, null, null,
      43, null, null, null, 50, null, null, null,
      41, null, null, null, 48, null, null, null,
      40, null, null, null, 45, null, null, null,
    ],
  },
};

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export interface CozyAudioController {
  isEnabled: () => boolean;
  toggle: () => boolean;
  setTheme: (theme: ThemeMode) => void;
  playSfx: (event: string) => void;
}

export function createCozyAudioEngine(initialTheme: ThemeMode): CozyAudioController {
  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let bgmFilter: BiquadFilterNode | null = null;
  let enabled = false;
  let theme: ThemeMode = initialTheme;
  let stepIdx = 0;
  let bgmTimer: number | null = null;
  let lastTypeTick = 0;

  const ensureContext = (): AudioContext | null => {
    try {
      if (!ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = 0.0001;

        bgmFilter = ctx.createBiquadFilter();
        bgmFilter.type = 'lowpass';
        bgmFilter.frequency.value = BGM_PATTERNS[theme].cutoffHz;

        bgmFilter.connect(masterGain);
        masterGain.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      return ctx;
    } catch {
      return null;
    }
  };

  const playPluckNote = (
    hz: number,
    durationSec: number,
    volume: number,
    wave: OscillatorType,
    dest: AudioNode,
    delaySec = 0
  ) => {
    if (!ctx) return;
    const t0 = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(hz, t0);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);

    osc.connect(gain).connect(dest);
    osc.start(t0);
    osc.stop(t0 + durationSec + 0.03);
  };

  const stopBgmTimer = () => {
    if (bgmTimer !== null) {
      window.clearInterval(bgmTimer);
      bgmTimer = null;
    }
  };

  const startBgmTimer = () => {
    stopBgmTimer();
    if (!enabled) return;
    const pat = BGM_PATTERNS[theme];
    if (bgmFilter && ctx) {
      bgmFilter.frequency.setTargetAtTime(pat.cutoffHz, ctx.currentTime, 0.25);
    }

    const tickStep = () => {
      if (!enabled || document.hidden || !ctx || !bgmFilter) return;
      const curPat = BGM_PATTERNS[theme];
      const idx = stepIdx % curPat.melody.length;
      const mNote = curPat.melody[idx];
      const bNote = curPat.bass[idx];

      if (mNote !== null) {
        const hz = midiToHz(mNote);
        playPluckNote(hz, (curPat.stepMs / 1000) * 1.9, curPat.melodyVol, curPat.wave, bgmFilter);
        // Night music-box octave sparkle harmonic
        if (theme === 'night') {
          playPluckNote(hz * 2, (curPat.stepMs / 1000) * 1.1, curPat.melodyVol * 0.28, 'sine', bgmFilter, 0.01);
        }
      }
      if (bNote !== null) {
        playPluckNote(midiToHz(bNote), (curPat.stepMs / 1000) * 3.4, 0.065, 'triangle', bgmFilter);
      }
      stepIdx = (stepIdx + 1) % curPat.melody.length;
    };

    tickStep();
    bgmTimer = window.setInterval(tickStep, pat.stepMs);
  };

  const playSfx = (event: string) => {
    if (!enabled || document.hidden || !event || event === 'none') return;
    const ac = ensureContext();
    if (!ac || !masterGain) return;

    switch (event as SdvSoundEvent) {
      case 'click':
        // Soft warm wooden button click
        playPluckNote(360, 0.055, 0.11, 'triangle', masterGain);
        playPluckNote(520, 0.04, 0.05, 'sine', masterGain, 0.012);
        break;
      case 'tab':
        // Cozy parchment flip / wooden knock
        playPluckNote(460, 0.06, 0.09, 'triangle', masterGain);
        playPluckNote(620, 0.075, 0.07, 'sine', masterGain, 0.032);
        break;
      case 'select':
        // Bright golden confirmation chime
        playPluckNote(587.33, 0.09, 0.10, 'triangle', masterGain);
        playPluckNote(880.0, 0.14, 0.09, 'sine', masterGain, 0.05);
        break;
      case 'reveal':
        // Magical ascending Stardew harp flourish on reading reveal!
        [523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => {
          playPluckNote(hz, 0.24, 0.09, 'triangle', masterGain!, i * 0.055);
        });
        break;
      case 'open':
        playPluckNote(440, 0.08, 0.09, 'triangle', masterGain);
        playPluckNote(659.25, 0.13, 0.08, 'sine', masterGain, 0.045);
        break;
      case 'close':
        playPluckNote(523.25, 0.07, 0.08, 'triangle', masterGain);
        playPluckNote(349.23, 0.10, 0.08, 'triangle', masterGain, 0.04);
        break;
      case 'type': {
        // Gentle muted wooden dialogue blip (throttled every 55ms)
        const now = performance.now();
        if (now - lastTypeTick < 55) return;
        lastTypeTick = now;
        const pitch = 500 + Math.random() * 90;
        playPluckNote(pitch, 0.028, 0.03, 'triangle', masterGain);
        break;
      }
      default:
        playPluckNote(440, 0.05, 0.08, 'triangle', masterGain);
    }
  };

  // Auto-pause when tab is hidden, resume smoothly when returning
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !masterGain || !enabled) return;
    if (document.hidden) {
      masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
    } else {
      if (ctx.state === 'suspended') void ctx.resume();
      masterGain.gain.setTargetAtTime(0.9, ctx.currentTime, 0.2);
    }
  });

  return {
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      const ac = ensureContext();
      if (ac && masterGain) {
        if (enabled) {
          masterGain.gain.cancelScheduledValues(ac.currentTime);
          masterGain.gain.setTargetAtTime(0.9, ac.currentTime, 0.2);
          playSfx('select');
          stepIdx = 0;
          startBgmTimer();
        } else {
          masterGain.gain.cancelScheduledValues(ac.currentTime);
          masterGain.gain.setTargetAtTime(0.0001, ac.currentTime, 0.12);
          stopBgmTimer();
        }
      }
      return enabled;
    },
    setTheme(nextTheme: ThemeMode) {
      if (nextTheme === theme) return;
      theme = nextTheme;
      stepIdx = 0;
      if (enabled) startBgmTimer();
    },
    playSfx,
  };
}
