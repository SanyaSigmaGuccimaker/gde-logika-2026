import { useEffect, useRef } from 'react';

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  spin: number;
  shape: 'rect' | 'circle' | 'ribbon';
  life: number;
  maxLife: number;
};

type ConfettiBurstProps = {
  fireKey: number | null;
  colors: string[];
  intensity?: 'normal' | 'grand';
};

const STAGE_W = 1920;
const STAGE_H = 1080;

export function ConfettiBurst({ fireKey, colors, intensity = 'normal' }: ConfettiBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (fireKey === null) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    canvas.width = STAGE_W;
    canvas.height = STAGE_H;

    const particles: Particle[] = [];
    const palette = [...colors, '#ffffff', '#FFD43B', '#FF5CAA', '#3EE6FF'];
    const total = intensity === 'grand' ? 360 : 230;
    const random = (min: number, max: number) => min + Math.random() * (max - min);

    const spawn = (originX: number, originY: number, count: number, angleFrom: number, angleTo: number) => {
      for (let i = 0; i < count; i += 1) {
        const angle = random(angleFrom, angleTo);
        const speed = random(850, intensity === 'grand' ? 2300 : 1900);
        const maxLife = random(2.2, 3.8);
        const shapeRoll = Math.random();
        particles.push({
          x: originX + random(-50, 50),
          y: originY + random(-30, 30),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: random(12, shapeRoll > 0.82 ? 34 : 24),
          color: palette[Math.floor(Math.random() * palette.length)],
          rotation: random(0, Math.PI * 2),
          spin: random(-9, 9),
          shape: shapeRoll > 0.82 ? 'ribbon' : shapeRoll > 0.42 ? 'rect' : 'circle',
          life: maxLife,
          maxLife,
        });
      }
    };

    const sideCount = Math.round(total * 0.38);
    spawn(140, 1040, sideCount, -Math.PI * 0.44, -Math.PI * 0.1);
    spawn(1780, 1040, sideCount, -Math.PI * 0.9, -Math.PI * 0.56);
    spawn(960, 1000, total - sideCount * 2, -Math.PI * 0.68, -Math.PI * 0.32);

    let raf = 0;
    let previous = performance.now();
    const started = previous;

    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - previous) / 1000);
      previous = now;
      ctx.clearRect(0, 0, STAGE_W, STAGE_H);

      let alive = 0;
      for (const p of particles) {
        if (p.life <= 0) continue;
        alive += 1;
        p.life -= dt;
        p.vy += 1750 * dt;
        p.vx *= 1 - 0.7 * dt;
        p.vy *= 1 - 0.18 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.spin * dt;

        const alpha = Math.max(0, Math.min(1, p.life / 0.65));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.36, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ribbon') {
          ctx.beginPath();
          ctx.moveTo(-p.size * 0.7, 0);
          ctx.quadraticCurveTo(0, Math.sin(now / 90 + p.rotation) * p.size * 0.6, p.size * 0.7, 0);
          ctx.lineWidth = 7;
          ctx.strokeStyle = p.color;
          ctx.lineCap = 'round';
          ctx.stroke();
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
        }
        ctx.restore();
      }

      if (alive > 0 && now - started < 6500) {
        raf = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, STAGE_W, STAGE_H);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fireKey, colors, intensity]);

  return <canvas ref={canvasRef} className="confetti-layer" aria-hidden="true" />;
}
