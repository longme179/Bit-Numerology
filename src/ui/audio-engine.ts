import type { ThemeMode } from '../engines';

export type SdvSoundEvent = 'click' | 'tab' | 'select' | 'open' | 'close' | 'reveal' | 'type';

interface BgmTrackSpec {
  url: string;
  loopDuration: number; // Exact 32-bar musical loop length in seconds
}

// Studio-rendered Still Frost winter-stillness BGM per theme (lazy-loaded on user toggle)
const BGM_TRACKS: Record<ThemeMode, BgmTrackSpec> = {
  day: { url: './audio/bgm-day.mp3', loopDuration: 101.0526 },
  dusk: { url: './audio/bgm-dusk.mp3', loopDuration: 109.7143 },
  night: { url: './audio/bgm-night.mp3', loopDuration: 116.3636 },
};

// Standard LAME MP3 encoder priming delay (~1152 samples @ 44.1 kHz)
const MP3_PRIMING_SEC = 0.026;

export interface CozyAudioController {
  isEnabled: () => boolean;
  toggle: () => boolean;
  setTheme: (theme: ThemeMode) => void;
  playSfx: (event: string) => void;
}

export function createCozyAudioEngine(initialTheme: ThemeMode): CozyAudioController {
  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let sfxGain: GainNode | null = null;
  let bgmBus: GainNode | null = null;

  let enabled = false;
  let theme: ThemeMode = initialTheme;
  let lastTypeTick = 0;
  let activeSeq = 0;
  let suspendTimer: number | null = null;

  let activeBgmSource: AudioBufferSourceNode | null = null;
  let activeBgmGain: GainNode | null = null;
  const bufferCache = new Map<ThemeMode, AudioBuffer>();
  const pendingLoads = new Map<ThemeMode, Promise<AudioBuffer | null>>();

  const ensureContext = (): AudioContext | null => {
    try {
      if (!ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        ctx = new AudioCtx();

        masterGain = ctx.createGain();
        masterGain.gain.value = 0.0001;
        masterGain.connect(ctx.destination);

        sfxGain = ctx.createGain();
        sfxGain.gain.value = 0.85;
        sfxGain.connect(masterGain);

        bgmBus = ctx.createGain();
        bgmBus.gain.value = 0.42; // 67% of initial 0.62 BGM gain
        bgmBus.connect(masterGain);
      }
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      return ctx;
    } catch {
      return null;
    }
  };

  const stopActiveBgm = (fadeSec = 0.55) => {
    const src = activeBgmSource;
    const gain = activeBgmGain;
    activeBgmSource = null;
    activeBgmGain = null;
    if (!src || !gain || !ctx) return;

    try {
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
      gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      src.stop(now + fadeSec + 0.05);
    } catch {
      try {
        src.stop();
      } catch {
        // Ignore already-stopped source
      }
    }
  };

  const loadThemeBuffer = async (target: ThemeMode, ac: AudioContext): Promise<AudioBuffer | null> => {
    const cached = bufferCache.get(target);
    if (cached) return cached;

    const inflight = pendingLoads.get(target);
    if (inflight) return inflight;

    const promise = (async () => {
      try {
        const res = await fetch(BGM_TRACKS[target].url);
        if (!res.ok) return null;
        const raw = await res.arrayBuffer();
        const decoded = await ac.decodeAudioData(raw);
        bufferCache.set(target, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        pendingLoads.delete(target);
      }
    })();

    pendingLoads.set(target, promise);
    return promise;
  };

  const startThemeBgm = async (target: ThemeMode, fadeInSec = 0.9) => {
    const ac = ensureContext();
    if (!ac || !bgmBus || !enabled) return;

    const seq = ++activeSeq;
    const buffer = await loadThemeBuffer(target, ac);
    if (!buffer || !enabled || seq !== activeSeq || theme !== target || !ctx || !bgmBus) {
      return;
    }

    stopActiveBgm(0.65);

    const spec = BGM_TRACKS[target];
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const loopStart = buffer.duration > 2 ? MP3_PRIMING_SEC : 0;
    const desiredEnd = loopStart + spec.loopDuration;
    const loopEnd = Math.min(buffer.duration - 0.02, desiredEnd);
    src.loopStart = loopStart;
    src.loopEnd = loopEnd > loopStart + 1 ? loopEnd : buffer.duration;

    const trackGain = ctx.createGain();
    const now = ctx.currentTime;
    trackGain.gain.setValueAtTime(0.0001, now);
    trackGain.gain.linearRampToValueAtTime(1.0, now + fadeInSec);

    src.connect(trackGain).connect(bgmBus);
    src.start(now, loopStart);

    activeBgmSource = src;
    activeBgmGain = trackGain;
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

  const playSfx = (event: string) => {
    if (!enabled || document.hidden || !event || event === 'none') return;
    const ac = ensureContext();
    if (!ac || !sfxGain) return;

    switch (event as SdvSoundEvent) {
      case 'click':
        playPluckNote(360, 0.055, 0.11, 'triangle', sfxGain);
        playPluckNote(520, 0.04, 0.05, 'sine', sfxGain, 0.012);
        break;
      case 'tab':
        playPluckNote(460, 0.06, 0.09, 'triangle', sfxGain);
        playPluckNote(620, 0.075, 0.07, 'sine', sfxGain, 0.032);
        break;
      case 'select':
        playPluckNote(587.33, 0.09, 0.10, 'triangle', sfxGain);
        playPluckNote(880.0, 0.14, 0.09, 'sine', sfxGain, 0.05);
        break;
      case 'reveal':
        [523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => {
          playPluckNote(hz, 0.24, 0.09, 'triangle', sfxGain!, i * 0.055);
        });
        break;
      case 'open':
        playPluckNote(440, 0.08, 0.09, 'triangle', sfxGain);
        playPluckNote(659.25, 0.13, 0.08, 'sine', sfxGain, 0.045);
        break;
      case 'close':
        playPluckNote(523.25, 0.07, 0.08, 'triangle', sfxGain);
        playPluckNote(349.23, 0.10, 0.08, 'triangle', sfxGain, 0.04);
        break;
      case 'type': {
        const now = performance.now();
        if (now - lastTypeTick < 55) return;
        lastTypeTick = now;
        const pitch = 500 + Math.random() * 90;
        playPluckNote(pitch, 0.028, 0.03, 'triangle', sfxGain);
        break;
      }
      default:
        playPluckNote(440, 0.05, 0.08, 'triangle', sfxGain);
    }
  };

  // Auto-pause smoothly when tab is hidden, resume cleanly when returning
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !masterGain || !enabled) return;
    if (document.hidden) {
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      if (suspendTimer !== null) window.clearTimeout(suspendTimer);
      suspendTimer = window.setTimeout(() => {
        if (document.hidden && ctx && ctx.state === 'running') {
          void ctx.suspend();
        }
      }, 240);
    } else {
      if (suspendTimer !== null) {
        window.clearTimeout(suspendTimer);
        suspendTimer = null;
      }
      if (ctx.state === 'suspended') void ctx.resume();
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setTargetAtTime(0.95, ctx.currentTime, 0.22);
    }
  });

  return {
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      const ac = ensureContext();
      if (ac && masterGain) {
        if (enabled) {
          if (suspendTimer !== null) {
            window.clearTimeout(suspendTimer);
            suspendTimer = null;
          }
          masterGain.gain.cancelScheduledValues(ac.currentTime);
          masterGain.gain.setTargetAtTime(0.95, ac.currentTime, 0.2);
          playSfx('select');
          void startThemeBgm(theme, 1.0);
        } else {
          activeSeq++;
          masterGain.gain.cancelScheduledValues(ac.currentTime);
          masterGain.gain.setTargetAtTime(0.0001, ac.currentTime, 0.12);
          stopActiveBgm(0.22);
        }
      }
      return enabled;
    },
    setTheme(nextTheme: ThemeMode) {
      if (nextTheme === theme) return;
      theme = nextTheme;
      if (enabled) {
        void startThemeBgm(theme, 0.9);
      }
    },
    playSfx,
  };
}
