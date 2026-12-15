'use client';

import { useEffect, useRef, useState } from 'react';
import { Activity, Clock3, Grid2X2 } from 'lucide-react';

// Sample each glyph into a physical LED grid. The cached mask is updated only when the
// text changes; a pointer illuminates nearby diodes without re-rasterising the type.
export default function Matrix() {
  const [mode, setMode] = useState(0);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const out = canvas.getContext('2d', { alpha: false });
    const raster = document.createElement('canvas');
    const type = raster.getContext('2d', { willReadFrequently: true });
    if (!out || !type) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    let on = false,
      dead = false,
      frame = 0,
      timer = 0,
      cached = '',
      w = 1,
      h = 1,
      px = -1000,
      py = -1000;
    let cols = 230,
      rows = 32,
      mask = new Uint8ClampedArray(0);
    function sample(text: string) {
      if (!type || text === cached) return;
      cached = text;
      raster.width = cols;
      raster.height = rows;
      type.font = '700 120px Instrument, Arial, sans-serif';
      type.textBaseline = 'alphabetic';
      const box = type.measureText(text);
      const sx = (cols - 5) / (box.actualBoundingBoxLeft + box.actualBoundingBoxRight);
      const sy = (rows - 4) / (box.actualBoundingBoxAscent + box.actualBoundingBoxDescent);
      type.setTransform(
        sx,
        0,
        0,
        sy,
        2.5 + box.actualBoundingBoxLeft * sx,
        rows - 2 - box.actualBoundingBoxDescent * sy,
      );
      type.fillText(text, 0, 0);
      mask = type.getImageData(0, 0, cols, rows).data;
    }
    function draw(now: number) {
      if (!out || !on || dead) return;
      const t = motion.matches ? 0 : now / 650;
      if (mode !== 2) sample(mode === 0 ? 'SS CODE HUB' : fmt.format(new Date()) + ' IST');
      out.fillStyle = '#11120f';
      out.fillRect(0, 0, w, h);
      const dx = w / cols,
        dy = h / rows,
        rad = Math.min(dx, dy) * 0.412;
      for (let x = 0; x < cols; x++) {
        const u = x / cols;
        const amp =
          ((1.5 +
            Math.sin(u * 32 + t) * 0.58 +
            Math.cos(u * 52 - t) * 0.42 +
            Math.sin(u * 73 + t * 2) * 0.44) *
            rows) /
          8;
        for (let y = 0; y < rows; y++) {
          const highlight = (x - px) ** 2 + (y - py) ** 2;
          const lit = mode === 2 ? Math.abs(y - (rows - 1) / 2) < amp : mask[(y * cols + x) * 4 + 3] > 104;
          out.fillStyle = lit
            ? highlight < 65
              ? '#ffdea2'
              : highlight < 300
                ? '#ff8e50'
                : '#ff5718'
            : highlight < 60
              ? '#7a3218'
              : highlight < 300
                ? '#43251b'
                : '#242521';
          out.beginPath();
          out.arc((x + 0.5) * dx, (y + 0.5) * dy, rad, 0, Math.PI * 2);
          out.fill();
        }
      }
      canvas.dataset.ready = 'true';
    }
    function request() {
      if (!on || dead || frame) return;
      frame = requestAnimationFrame((t) => {
        frame = 0;
        draw(t);
      });
    }
    function size() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      const d = Math.min(2.5, window.devicePixelRatio || 1);
      w = canvas.width = Math.round(rect.width * d);
      h = canvas.height = Math.round(rect.height * d);
      cols = w / d < 640 ? 146 : 246;
      rows = Math.max(17, Math.round((h / w) * cols));
      cached = '';
      request();
    }
    const visible = new IntersectionObserver(
      ([e]) => {
        on = e.isIntersecting;
        window.clearInterval(timer);
        request();
        if (on && (mode === 1 || (mode === 2 && !motion.matches)))
          timer = window.setInterval(request, mode === 1 ? 1000 : 55);
      },
      { rootMargin: '160px' },
    );
    const resize = new ResizeObserver(size);
    resize.observe(canvas);
    visible.observe(canvas);
    const move = (e: PointerEvent) => {
      if (motion.matches) return;
      const r = canvas.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width) * cols;
      py = ((e.clientY - r.top) / r.height) * rows;
      request();
    };
    const leave = () => {
      px = py = -1000;
      request();
    };
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerleave', leave);
    document.fonts.ready.then(() => {
      if (!dead) size();
    });
    return () => {
      dead = true;
      visible.disconnect();
      resize.disconnect();
      window.clearInterval(timer);
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
    };
  }, [mode]);
  return (
    <div className="matrix">
      <div className="matrix-bar">
        <span className="mono">
          <i /> Studio display
        </span>
        <div className="matrix-switch" role="group" aria-label="Studio display mode">
          {['Wordmark', 'Clock', 'Signal'].map((text, i) => {
            const Icon = [Grid2X2, Clock3, Activity][i];
            return (
              <button
                type="button"
                onClick={() => setMode(i)}
                key={text}
                aria-label={text}
                title={text}
                aria-pressed={mode === i}
              >
                <Icon size={14} />
                <span>{text}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="screen" aria-hidden="true">
        <canvas ref={ref} />
        <span>SS CODE HUB</span>
      </div>
    </div>
  );
}
