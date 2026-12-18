import type { ThemeMode } from '../engines';

const PIXEL_UNIT = 3; // Matches stardew-ui default 3px art-pixel grid
const MAX_PARTICLES = 64;

interface PointerParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  age: number;
  maxAge: number;
  color: string;
  shape: 'dot' | 'square' | 'cross';
}

const THEME_PALETTES: Record<ThemeMode, string[]> = {
  day: ['#FFF0BA', '#8AD454', '#FFD284', '#FA9305'],
  dusk: ['#FFE08C', '#FA9305', '#E8886F', '#FFF0BA'],
  night: ['#FFF8D6', '#8AC4FF', '#97E44B', '#F7BA00'],
};

export interface PointerParticlesController {
  setTheme: (theme: ThemeMode) => void;
  destroy: () => void;
}

export function initPointerParticles(
  canvas: HTMLCanvasElement,
  initialTheme: ThemeMode
): PointerParticlesController {
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (!ctx || reducedMotion) {
    return { setTheme: () => {}, destroy: () => {} };
  }

  let theme: ThemeMode = initialTheme;
  let particles: PointerParticle[] = [];
  let rafId = 0;
  let running = false;
  let lastMoveTime = 0;
  let lastMoveX = -999;
  let lastMoveY = -999;

  const resize = () => {
    canvas.width = Math.max(1, Math.ceil(window.innerWidth / PIXEL_UNIT));
    canvas.height = Math.max(1, Math.ceil(window.innerHeight / PIXEL_UNIT));
    ctx.imageSmoothingEnabled = false;
  };
  resize();

  const pickColor = () => {
    const pal = THEME_PALETTES[theme];
    return pal[Math.floor(Math.random() * pal.length)];
  };

  const ensureRunning = () => {
    if (running) return;
    running = true;
    rafId = window.requestAnimationFrame(step);
  };

  const pushParticle = (p: PointerParticle) => {
    if (particles.length >= MAX_PARTICLES) particles.shift();
    particles.push(p);
    ensureRunning();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || document.hidden) return;
    const now = performance.now();
    if (now - lastMoveTime < 36) return;
    const dist = Math.hypot(e.clientX - lastMoveX, e.clientY - lastMoveY);
    if (dist < 14) return;

    lastMoveTime = now;
    lastMoveX = e.clientX;
    lastMoveY = e.clientY;

    const gx = e.clientX / PIXEL_UNIT;
    const gy = e.clientY / PIXEL_UNIT;
    pushParticle({
      x: gx + (Math.random() - 0.5) * 2,
      y: gy + (Math.random() - 0.5) * 2,
      vx: (Math.random() - 0.5) * 0.25,
      vy: 0.12 + Math.random() * 0.22,
      gravity: 0.015,
      age: 0,
      maxAge: 24 + Math.floor(Math.random() * 10),
      color: pickColor(),
      shape: Math.random() < 0.35 ? 'square' : 'dot',
    });
  };

  const onPointerDown = (e: PointerEvent) => {
    if (document.hidden) return;
    const gx = e.clientX / PIXEL_UNIT;
    const gy = e.clientY / PIXEL_UNIT;
    const count = 7;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 0.65 + Math.random() * 0.85;
      pushParticle({
        x: gx,
        y: gy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.25,
        gravity: 0.045,
        age: 0,
        maxAge: 20 + Math.floor(Math.random() * 10),
        color: pickColor(),
        shape: i % 2 === 0 ? 'cross' : 'dot',
      });
    }
  };

  const step = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const alive: PointerParticle[] = [];
    for (const p of particles) {
      p.age++;
      if (p.age >= p.maxAge) continue;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.96;

      const life = 1 - p.age / p.maxAge;
      const ix = Math.round(p.x);
      const iy = Math.round(p.y);
      ctx.fillStyle = p.color;

      if (p.shape === 'cross' && life > 0.45) {
        ctx.fillRect(ix - 1, iy, 3, 1);
        ctx.fillRect(ix, iy - 1, 1, 3);
      } else if (p.shape === 'square' && life > 0.5) {
        ctx.fillRect(ix, iy, 2, 2);
      } else {
        ctx.fillRect(ix, iy, 1, 1);
      }
      alive.push(p);
    }

    particles = alive;
    if (particles.length > 0 && !document.hidden) {
      rafId = window.requestAnimationFrame(step);
    } else {
      running = false;
      if (particles.length === 0) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });

  return {
    setTheme(nextTheme: ThemeMode) {
      theme = nextTheme;
    },
    destroy() {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    },
  };
}
