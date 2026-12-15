'use client';
import { useEffect, useRef } from 'react';

export default function Wave() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let w = 0,
      h = 0,
      frame = 0,
      aim = 0.65,
      focus = 0.65,
      active = false,
      last = 0;
    function render(instant: number) {
      const c = ctx!;
      const t = media.matches ? 0 : instant / 5600;
      focus += (aim - focus) * 0.05;
      c.clearRect(0, 0, w, h);
      c.globalCompositeOperation = 'multiply';
      const size = w > 750 ? 96 : 60;
      for (let a = 0; a <= size; a++) {
        const k = a / size;
        c.beginPath();
        c.strokeStyle = `hsla(${242 + 38 * k},${72 - 12 * k}%,${46 + 18 * k}%,${0.3 + 0.2 * Math.cos(k * 7)})`;
        c.lineWidth = w > 700 ? 1 : 0.85;
        for (let x = -4; x <= w + 8; x += w > 700 ? 7 : 4) {
          const u = x / w;
          const drift = Math.sin(9 * u + t + 3 * k) * 0.17 + Math.sin(17 * u - 2 * t - 2 * k) * 0.078;
          const jump = Math.exp(-Math.pow((u - focus) * 5.6, 2));
          const y =
            h *
            (0.55 +
              drift +
              Math.sin(u * 6 + k * 4 + t) * 0.095 +
              (0.5 - k) * 0.43 * Math.cos(5 * u + 2 * t) +
              jump * 0.22 * Math.sin(k * 3 + u * 4));
          if (x < 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.stroke();
      }
    }

    function tick(t: number) {
      if (!active) return;
      if (t - last > 40 || last === 0) {
        render(t);
        last = t;
      }
      if (!media.matches) frame = requestAnimationFrame(tick);
    }
    function resize() {
      const scale = Math.min(devicePixelRatio || 1, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = w * scale;
      el.height = h * scale;
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);
      render(performance.now());
    }
    const inside = new IntersectionObserver(([e]) => {
      active = e.isIntersecting;
      cancelAnimationFrame(frame);
      if (active) tick(performance.now());
    });
    const watcher = new ResizeObserver(resize);
    watcher.observe(el);
    inside.observe(el);
    const move = (e: PointerEvent) => {
      if (!media.matches) aim = e.clientX / window.innerWidth;
    };
    el.addEventListener('pointermove', move);
    return () => {
      active = false;
      el.removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
      watcher.disconnect();
      inside.disconnect();
    };
  }, []);
  return <canvas className="ai-wave" aria-hidden="true" ref={ref} />;
}
