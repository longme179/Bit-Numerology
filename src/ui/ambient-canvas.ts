import type { ThemeMode } from '../engines';

const W = 480;
const H = 270;
const TARGET_FRAME_MS = 1000 / 18; // Cozy retro 18 FPS (<1% CPU)

interface LeafParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  color: string;
  size: 'leaf' | 'petal';
}

interface FireflyParticle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  phase: number;
  speed: number;
  core: string;
  glow: string;
}

interface SmokeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
}

interface BirdEntity {
  x: number;
  y: number;
  vx: number;
  wingPhase: number;
}

interface TwinkleStar {
  x: number;
  y: number;
  phase: number;
  speed: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface SunMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
}

// Measured native 480x270 pixel coordinates of cottage window panes (attic, main, door)
const CABIN_WINDOW_PANES: ReadonlyArray<readonly [number, number, number, number]> = [
  [86, 181, 2, 2], // Attic TL
  [89, 181, 2, 2], // Attic TR
  [86, 184, 2, 2], // Attic BL
  [89, 184, 2, 2], // Attic BR
  [76, 197, 2, 2], // Front window TL
  [79, 197, 2, 2], // Front window TR
  [76, 200, 2, 2], // Front window BL
  [79, 200, 2, 2], // Front window BR
  [90, 198, 2, 2], // Cottage door glass
];

export interface AmbientCanvasController {
  setTheme: (theme: ThemeMode) => void;
  destroy: () => void;
}

export function initAmbientCanvas(canvas: HTMLCanvasElement, initialTheme: ThemeMode): AmbientCanvasController {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { setTheme: () => {}, destroy: () => {} };
  }
  ctx.imageSmoothingEnabled = false;

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (reducedMotion) {
    return { setTheme: () => {}, destroy: () => {} };
  }

  let theme: ThemeMode = initialTheme;
  let leaves: LeafParticle[] = [];
  let fireflies: FireflyParticle[] = [];
  let smoke: SmokeParticle[] = [];
  let birds: BirdEntity[] = [];
  let stars: TwinkleStar[] = [];
  let sunMotes: SunMote[] = [];
  let shootingStar: ShootingStar | null = null;
  let shootCooldown = 55;
  let smokeTimer = 0;
  let tick = 0;
  let rafId = 0;
  let lastFrameTime = 0;
  let destroyed = false;

  const rand = (min: number, max: number) => min + Math.random() * (max - min);
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

  const seedScene = (nextTheme: ThemeMode) => {
    theme = nextTheme;
    leaves = [];
    fireflies = [];
    smoke = [];
    birds = [];
    stars = [];
    sunMotes = [];
    shootingStar = null;

    if (theme === 'day') {
      const cols = ['#69B645', '#8AD454', '#A8E068', '#FFF0BA', '#FFD4DE'];
      for (let i = 0; i < 16; i++) {
        const col = pick(cols);
        leaves.push({
          x: rand(0, W),
          y: rand(0, H),
          vx: rand(0.28, 0.58),
          vy: rand(0.24, 0.48),
          phase: rand(0, Math.PI * 2),
          color: col,
          size: col === '#FFF0BA' || col === '#FFD4DE' ? 'petal' : 'leaf',
        });
      }
      birds = [
        { x: 60, y: 42, vx: 0.42, wingPhase: 0 },
        { x: 72, y: 36, vx: 0.42, wingPhase: 1.5 },
        { x: 290, y: 54, vx: 0.36, wingPhase: 0.8 },
      ];
      for (let i = 0; i < 12; i++) {
        sunMotes.push({
          x: rand(12, 210),
          y: rand(14, 150),
          vx: rand(0.12, 0.24),
          vy: rand(0.08, 0.18),
          phase: rand(0, Math.PI * 2),
        });
      }
    } else if (theme === 'dusk') {
      const cols = ['#FA9305', '#F7BA00', '#E87A54', '#FFD284', '#D95B43'];
      for (let i = 0; i < 15; i++) {
        leaves.push({
          x: rand(0, W),
          y: rand(0, H),
          vx: rand(0.24, 0.50),
          vy: rand(0.20, 0.42),
          phase: rand(0, Math.PI * 2),
          color: pick(cols),
          size: 'leaf',
        });
      }
      for (let i = 0; i < 18; i++) {
        const leftSide = i % 2 === 0;
        const bx = leftSide ? rand(14, 155) : rand(325, 466);
        const by = rand(152, 256);
        fireflies.push({
          x: bx,
          y: by,
          baseX: bx,
          baseY: by,
          phase: rand(0, Math.PI * 2),
          speed: rand(0.05, 0.09),
          core: '#FFF8D2',
          glow: '#FA9305',
        });
      }
    } else {
      // Night: twinkling stars + bioluminescent fireflies + occasional shooting star
      const starCols = ['#FFF6D2', '#8AC4FF', '#CFE8FF', '#F7BA00'];
      for (let i = 0; i < 24; i++) {
        stars.push({
          x: Math.round(rand(12, W - 12)),
          y: Math.round(rand(8, 122)),
          phase: rand(0, Math.PI * 2),
          speed: rand(0.06, 0.13),
          color: pick(starCols),
        });
      }
      for (let i = 0; i < 22; i++) {
        const leftSide = i % 2 === 0;
        const bx = leftSide ? rand(14, 165) : rand(315, 466);
        const by = rand(148, 258);
        const lime = i % 3 === 0;
        fireflies.push({
          x: bx,
          y: by,
          baseX: bx,
          baseY: by,
          phase: rand(0, Math.PI * 2),
          speed: rand(0.04, 0.08),
          core: lime ? '#C6FF7A' : '#FFF8CC',
          glow: lime ? '#48B221' : '#FA9305',
        });
      }
    }
  };

  const drawFrame = () => {
    tick++;
    ctx.clearRect(0, 0, W, H);

    // 1. Farmhouse chimney smoke (Day & Dusk) positioned right over left cabin chimney (x=96, y=166)
    if (theme === 'day' || theme === 'dusk') {
      smokeTimer++;
      if (smokeTimer >= 16) {
        smokeTimer = 0;
        smoke.push({
          x: 96 + rand(-1, 1),
          y: 166,
          vx: rand(0.18, 0.34),
          vy: rand(-0.36, -0.24),
          age: 0,
          maxAge: Math.round(rand(32, 48)),
        });
      }
      const nextSmoke: SmokeParticle[] = [];
      for (const s of smoke) {
        s.age++;
        if (s.age > s.maxAge) continue;
        s.x += s.vx + Math.sin(s.age * 0.14) * 0.12;
        s.y += s.vy;
        const lifeRatio = 1 - s.age / s.maxAge;
        const ix = Math.round(s.x);
        const iy = Math.round(s.y);
        ctx.fillStyle =
          theme === 'day'
            ? `rgba(255, 250, 240, ${(lifeRatio * 0.65).toFixed(2)})`
            : `rgba(255, 218, 185, ${(lifeRatio * 0.5).toFixed(2)})`;
        if (lifeRatio > 0.55) {
          ctx.fillRect(ix, iy, 3, 2);
        } else if (lifeRatio > 0.25) {
          ctx.fillRect(ix, iy, 2, 2);
        } else {
          ctx.fillRect(ix, iy, 1, 1);
        }
        nextSmoke.push(s);
      }
      smoke = nextSmoke;
    }

    // 1b. Cozy hearth fireplace window glow (Dusk & Night) on measured cabin window panes
    if (theme === 'dusk' || theme === 'night') {
      const flickerWave = Math.sin(tick * 0.22) * 0.55 + Math.sin(tick * 0.51 + 1.3) * 0.45;
      // Quantize into 3 crisp retro ember levels (zero blur)
      const level = flickerWave > 0.35 ? 2 : flickerWave > -0.25 ? 1 : 0;
      const paneColors =
        theme === 'night'
          ? ['rgba(250, 147, 5, 0.52)', 'rgba(247, 186, 0, 0.72)', 'rgba(255, 240, 186, 0.86)']
          : ['rgba(250, 147, 5, 0.28)', 'rgba(247, 186, 0, 0.44)', 'rgba(255, 240, 186, 0.62)'];
      const spillAlpha = theme === 'night' ? (level === 2 ? 0.22 : 0.14) : level === 2 ? 0.14 : 0.08;

      ctx.fillStyle = `rgba(250, 147, 5, ${spillAlpha})`;
      ctx.fillRect(85, 180, 7, 7);
      ctx.fillRect(75, 196, 7, 7);

      ctx.fillStyle = paneColors[level];
      for (const [wx, wy, ww, wh] of CABIN_WINDOW_PANES) {
        ctx.fillRect(wx, wy, ww, wh);
      }
      if (level === 2) {
        ctx.fillStyle = 'rgba(255, 248, 214, 0.75)';
        ctx.fillRect(87, 184, 1, 1);
        ctx.fillRect(77, 200, 1, 1);
      }
    }

    // 2. Distant flapping pixel birds & soft sunbeam dust motes (Day)
    if (theme === 'day') {
      for (const m of sunMotes) {
        m.phase += 0.09;
        m.x += m.vx;
        m.y += m.vy + Math.sin(m.phase) * 0.08;
        if (m.x > 240 || m.y > 165) {
          m.x = rand(8, 175);
          m.y = rand(8, 88);
        }
        const alpha = 0.24 + (Math.sin(m.phase) * 0.5 + 0.5) * 0.34;
        ctx.fillStyle = `rgba(255, 248, 214, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1);
      }

      ctx.fillStyle = '#2F5B78';
      for (const b of birds) {
        b.x += b.vx;
        b.wingPhase += 0.22;
        if (b.x > W + 16) {
          b.x = -16;
          b.y = rand(24, 72);
        }
        const bx = Math.round(b.x);
        const by = Math.round(b.y + Math.sin(b.wingPhase * 0.5) * 1.2);
        const up = Math.sin(b.wingPhase) > 0;
        ctx.fillRect(bx, by, 1, 1);
        ctx.fillRect(bx - 1, up ? by - 1 : by + 1, 1, 1);
        ctx.fillRect(bx + 1, up ? by - 1 : by + 1, 1, 1);
      }
    }

    // 3. Falling pixel leaves & petals (Day & Dusk)
    for (const l of leaves) {
      l.phase += 0.12;
      l.x += l.vx + Math.sin(l.phase) * 0.35;
      l.y += l.vy;
      if (l.y > H + 4) {
        l.y = -4;
        l.x = rand(-20, W);
      }
      if (l.x > W + 4) {
        l.x = -4;
      }
      const lx = Math.round(l.x);
      const ly = Math.round(l.y);
      ctx.fillStyle = l.color;
      if (l.size === 'petal') {
        ctx.fillRect(lx, ly, 2, 2);
      } else {
        // 2-frame flipping diagonal pixel leaf
        const flip = Math.sin(l.phase) > 0;
        ctx.fillRect(lx, ly, 2, 1);
        ctx.fillRect(flip ? lx + 1 : lx - 1, ly + 1, 2, 1);
      }
    }

    // 4. Twinkling stars & occasional shooting star (Night)
    if (theme === 'night') {
      for (const st of stars) {
        st.phase += st.speed;
        const pulse = Math.sin(st.phase);
        if (pulse < -0.2) continue;
        ctx.fillStyle = st.color;
        ctx.fillRect(st.x, st.y, 1, 1);
        if (pulse > 0.72) {
          ctx.fillStyle = 'rgba(207, 232, 255, 0.7)';
          ctx.fillRect(st.x - 1, st.y, 1, 1);
          ctx.fillRect(st.x + 1, st.y, 1, 1);
          ctx.fillRect(st.x, st.y - 1, 1, 1);
          ctx.fillRect(st.x, st.y + 1, 1, 1);
        }
      }

      if (!shootingStar) {
        shootCooldown--;
        if (shootCooldown <= 0) {
          shootingStar = {
            x: rand(60, 340),
            y: rand(12, 56),
            vx: rand(3.2, 4.6),
            vy: rand(1.5, 2.3),
            life: 0,
            maxLife: 18,
          };
          shootCooldown = Math.round(rand(85, 165)); // ~5-9s at 18fps
        }
      } else {
        const s = shootingStar;
        s.x += s.vx;
        s.y += s.vy;
        s.life++;
        const sx = Math.round(s.x);
        const sy = Math.round(s.y);
        // Bright pixel head
        ctx.fillStyle = '#FFF8D6';
        ctx.fillRect(sx, sy, 2, 2);
        // Dotted pixel tail
        for (let t = 1; t <= 6; t++) {
          const tx = Math.round(s.x - s.vx * t * 0.75);
          const ty = Math.round(s.y - s.vy * t * 0.75);
          const alpha = Math.max(0.12, 0.85 - t * 0.13);
          ctx.fillStyle = `rgba(138, 196, 255, ${alpha.toFixed(2)})`;
          ctx.fillRect(tx, ty, 1, 1);
        }
        if (s.life >= s.maxLife || s.x > W || s.y > 130) {
          shootingStar = null;
        }
      }
    }

    // 5. Drifting fireflies (Dusk & Night)
    for (const f of fireflies) {
      f.phase += f.speed;
      f.x = f.baseX + Math.sin(f.phase) * 7;
      f.y = f.baseY + Math.cos(f.phase * 1.3) * 4;
      const fx = Math.round(f.x);
      const fy = Math.round(f.y);
      const glowPulse = Math.sin(f.phase * 2.1 + tick * 0.04);

      if (glowPulse > 0.25) {
        ctx.fillStyle = f.glow;
        ctx.fillRect(fx - 1, fy, 3, 1);
        ctx.fillRect(fx, fy - 1, 1, 3);
      }
      ctx.fillStyle = f.core;
      ctx.fillRect(fx, fy, 1, 1);
    }
  };

  const loop = (now: number) => {
    if (destroyed) return;
    rafId = window.requestAnimationFrame(loop);
    if (document.hidden) return;
    if (now - lastFrameTime < TARGET_FRAME_MS) return;
    lastFrameTime = now;
    drawFrame();
  };

  seedScene(initialTheme);
  rafId = window.requestAnimationFrame(loop);

  return {
    setTheme(nextTheme: ThemeMode) {
      if (nextTheme !== theme) seedScene(nextTheme);
    },
    destroy() {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
    },
  };
}
