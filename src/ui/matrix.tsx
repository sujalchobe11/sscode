'use client';

import { useEffect, useRef, useState } from 'react';
import { Activity, Clock3, Grid2X2 } from 'lucide-react';

interface Cell {
  x: number;
  y: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  arcX: number;
  arcY: number;
  delay: number;
  elapsed: number;
  duration: number; // >0 for synchronized eased clock digit morph, 0 for physics spring mode morph
  stiffness: number;
  damping: number;
  keep: number;
  slot: number; // -1 for full-board morph, >=0 for clock digit slot
  waveFrac: number; // -1 for static target, [0..1] vertical fraction inside signal wave
  waveSign: number; // -1 or +1 side of centerline
  settled: boolean;
}

interface SlotDef {
  x0: number;
  x1: number;
  char: string;
}

const LEVELS = 48;
const WORDMARK = 'SS CODE HUB';

function hash01(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const u = 1 - t;
  return 1 - u * u * u;
}

// Physical LED diode color ramp: unlit #242521 -> ember -> vivid #ff5718 -> hot #ffdea2
function ledRgb(v: number): [number, number, number] {
  if (v <= 0.35) {
    const k = v / 0.35;
    return [
      Math.round(lerp(36, 138, k)),
      Math.round(lerp(37, 42, k)),
      Math.round(lerp(33, 18, k)),
    ];
  }
  if (v <= 0.78) {
    const k = (v - 0.35) / 0.43;
    return [
      Math.round(lerp(138, 255, k)),
      Math.round(lerp(42, 87, k)),
      Math.round(lerp(18, 24, k)),
    ];
  }
  const k = (v - 0.78) / 0.22;
  return [
    255,
    Math.round(lerp(87, 222, k)),
    Math.round(lerp(24, 162, k)),
  ];
}

// Symmetric LED waveform half-height (in rows) matching the original Studio display silhouette,
// upgraded for smooth 60fps motion plus a subtle secondary inner core wave.
function signalAmplitudes(u: number, t: number, rows: number): [number, number] {
  const outer =
    ((1.55 +
      Math.sin(u * 32 + t * 1.55) * 0.58 +
      Math.cos(u * 52 - t * 1.35) * 0.42 +
      Math.sin(u * 73 + t * 2.8) * 0.44) *
      rows) /
    8.2;
  const inner =
    ((0.92 +
      Math.sin(u * 24 - t * 1.9) * 0.42 +
      Math.cos(u * 44 + t * 1.5) * 0.32) *
      rows) /
    10.5;
  return [Math.max(1.0, outer), Math.max(0.6, Math.min(outer * 0.72, inner))];
}

// Sample each glyph into a physical LED grid with snappy spring-particle morphs,
// synchronized per-digit clock transitions, subtle live wordmark LED shimmer, and a crisp 60fps LED signal wave.
export default function Matrix() {
  const [mode, setMode] = useState(0);
  const modeRef = useRef(0);
  const switchFnRef = useRef<((next: number) => void) | null>(null);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    modeRef.current = mode;
    switchFnRef.current?.(mode);
  }, [mode]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const out = canvas.getContext('2d', { alpha: false });
    const raster = document.createElement('canvas');
    const type = raster.getContext('2d', { willReadFrequently: true });
    const bgCanvas = document.createElement('canvas');
    const bgCtx = bgCanvas.getContext('2d', { alpha: false });
    const atlasCanvas = document.createElement('canvas');
    const atlasCtx = atlasCanvas.getContext('2d');
    if (!out || !type || !bgCtx || !atlasCtx) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    let on = false;
    let dead = false;
    let rafId = 0;
    let reducedTimer = 0;
    let lastNow = 0;
    let w = 1;
    let h = 1;
    let dx = 1;
    let dy = 1;
    let rad = 1;
    let cellW = 4;
    let cellH = 4;
    let cols = 230;
    let rows = 32;
    let px = -1000;
    let py = -1000;

    // Continuous phosphor brightness buffer [0..1] for each physical LED diode
    let glow = new Float32Array(cols * rows);
    // Static target grid for Wordmark or Clock (0 or 1 per cell)
    let staticGrid = new Float32Array(cols * rows);
    // Per-diode random phase for subtle live hardware shimmer
    let diodePhase = new Float32Array(cols * rows);

    // Cached masks and clock slot layout
    let wordmarkCells: Cell[] = [];
    let wordmarkGrid = new Float32Array(0);
    let clockSlots: SlotDef[] = [];
    let clockSlotCells: Cell[][] = [];
    let slotStayCells = new Map<number, Cell[]>();
    let glyphCache = new Map<string, Cell[]>();
    let currentTimeStr = '';
    let lastTickMs = 0;

    // Active particles (full-board mode morphs and synchronized per-digit clock morphs)
    let particles: Particle[] = [];
    let modeMorphActive = false;
    let modeMorphElapsed = 0;
    let morphingSlots = new Set<number>();

    function getTimeStr(): string {
      return fmt.format(new Date()) + ' IST';
    }

    function syncReducedTimer() {
      window.clearInterval(reducedTimer);
      reducedTimer = 0;
      if (on && motion.matches && modeRef.current === 1) {
        reducedTimer = window.setInterval(startLoop, 1000);
      }
    }

    function buildSprites() {
      dx = w / cols;
      dy = h / rows;
      rad = Math.min(dx, dy) * 0.412;
      cellW = Math.ceil(dx) + 2;
      cellH = Math.ceil(dy) + 2;

      bgCanvas.width = w;
      bgCanvas.height = h;
      bgCtx!.fillStyle = '#11120f';
      bgCtx!.fillRect(0, 0, w, h);
      bgCtx!.fillStyle = '#242521';
      for (let x = 0; x < cols; x++) {
        const cx = (x + 0.5) * dx;
        for (let y = 0; y < rows; y++) {
          bgCtx!.beginPath();
          bgCtx!.arc(cx, (y + 0.5) * dy, rad, 0, Math.PI * 2);
          bgCtx!.fill();
        }
      }

      atlasCanvas.width = cellW * LEVELS;
      atlasCanvas.height = cellH;
      atlasCtx!.clearRect(0, 0, atlasCanvas.width, atlasCanvas.height);
      const halfW = cellW * 0.5;
      const halfH = cellH * 0.5;
      for (let lvl = 0; lvl < LEVELS; lvl++) {
        const v = lvl / (LEVELS - 1);
        const [r, g, b] = ledRgb(v);
        const cx = lvl * cellW + halfW;
        atlasCtx!.fillStyle = `rgb(${r},${g},${b})`;
        atlasCtx!.beginPath();
        atlasCtx!.arc(cx, halfH, rad, 0, Math.PI * 2);
        atlasCtx!.fill();
      }
    }

    function rasterizeFullText(text: string): Cell[] {
      raster.width = cols;
      raster.height = rows;
      type!.setTransform(1, 0, 0, 1, 0, 0);
      type!.clearRect(0, 0, cols, rows);
      type!.font = '700 120px Instrument, Arial, sans-serif';
      type!.textBaseline = 'alphabetic';
      type!.fillStyle = '#ffffff';
      const box = type!.measureText(text);
      const textW = Math.max(1, box.actualBoundingBoxLeft + box.actualBoundingBoxRight);
      const textH = Math.max(1, box.actualBoundingBoxAscent + box.actualBoundingBoxDescent);
      const sx = (cols - 5) / textW;
      const sy = (rows - 4) / textH;
      type!.setTransform(
        sx,
        0,
        0,
        sy,
        2.5 + box.actualBoundingBoxLeft * sx,
        rows - 2 - box.actualBoundingBoxDescent * sy,
      );
      type!.fillText(text, 0, 0);
      const data = type!.getImageData(0, 0, cols, rows).data;
      const cells: Cell[] = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (data[(y * cols + x) * 4 + 3] > 104) {
            cells.push({ x, y });
          }
        }
      }
      return cells;
    }

    function buildClockLayout() {
      const weights = [1.0, 1.0, 0.46, 1.0, 1.0, 0.46, 1.0, 1.0, 0.54, 0.56, 0.94, 0.94];
      const totalWeight = weights.reduce((a, b) => a + b, 0);
      const marginX = 3;
      const usableW = Math.max(24, cols - marginX * 2);
      const slots: SlotDef[] = [];
      let acc = 0;
      for (let i = 0; i < weights.length; i++) {
        const x0 = Math.round(marginX + (acc / totalWeight) * usableW);
        acc += weights[i];
        const x1 = Math.round(marginX + (acc / totalWeight) * usableW);
        slots.push({ x0, x1, char: '' });
      }
      clockSlots = slots;
      clockSlotCells = slots.map(() => []);
      slotStayCells.clear();
      glyphCache = new Map<string, Cell[]>();
    }

    function rasterizeSlotGlyph(ch: string, slot: SlotDef): Cell[] {
      if (ch === ' ') return [];
      const sw = Math.max(2, slot.x1 - slot.x0);
      const key = `${ch}:${sw}:${rows}`;
      const hit = glyphCache.get(key);
      if (hit) {
        return hit.map((c) => ({ x: c.x + slot.x0, y: c.y }));
      }

      raster.width = sw;
      raster.height = rows;
      type!.setTransform(1, 0, 0, 1, 0, 0);
      type!.clearRect(0, 0, sw, rows);
      type!.font = '700 120px Instrument, Arial, sans-serif';
      type!.textBaseline = 'alphabetic';
      type!.fillStyle = '#ffffff';

      const refBox = type!.measureText('8');
      const refH = Math.max(1, refBox.actualBoundingBoxAscent + refBox.actualBoundingBoxDescent);
      const refW = Math.max(1, refBox.actualBoundingBoxLeft + refBox.actualBoundingBoxRight);

      const box = type!.measureText(ch);
      const chW = Math.max(1, box.actualBoundingBoxLeft + box.actualBoundingBoxRight);
      const padX = Math.max(1, sw * 0.08);
      const maxDrawW = Math.max(1, sw - padX * 2);
      const sy = (rows - 4) / refH;

      let sx = ch === ':' ? Math.min(sy * 0.9, maxDrawW / chW) : Math.min(maxDrawW / refW, maxDrawW / chW);
      if (ch === 'I' || ch === 'S' || ch === 'T') {
        sx = Math.min(maxDrawW / chW, (sw / refW) * 0.95);
      }
      const drawnW = chW * sx;
      const offsetX = (sw - drawnW) * 0.5 + box.actualBoundingBoxLeft * sx;
      const baselineY = rows - 2 - refBox.actualBoundingBoxDescent * sy;

      type!.setTransform(sx, 0, 0, sy, offsetX, baselineY);
      type!.fillText(ch, 0, 0);

      const data = type!.getImageData(0, 0, sw, rows).data;
      const localCells: Cell[] = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < sw; x++) {
          if (data[(y * sw + x) * 4 + 3] > 104) {
            localCells.push({ x, y });
          }
        }
      }
      glyphCache.set(key, localCells);
      return localCells.map((c) => ({ x: c.x + slot.x0, y: c.y }));
    }

    function rebuildStaticFromClockSlots() {
      staticGrid.fill(0);
      for (let i = 0; i < clockSlotCells.length; i++) {
        // For morphing slots, keep overlapping (unchanged) pixels anchored in place!
        const cells = morphingSlots.has(i) ? (slotStayCells.get(i) ?? []) : clockSlotCells[i];
        for (let j = 0; j < cells.length; j++) {
          const c = cells[j];
          if (c.x >= 0 && c.x < cols && c.y >= 0 && c.y < rows) {
            staticGrid[c.y * cols + c.x] = 1;
          }
        }
      }
    }

    function setClockInstant(timeStr: string): Cell[] {
      currentTimeStr = timeStr;
      const all: Cell[] = [];
      for (let i = 0; i < clockSlots.length && i < timeStr.length; i++) {
        const ch = timeStr[i];
        clockSlots[i].char = ch;
        const cells = rasterizeSlotGlyph(ch, clockSlots[i]);
        clockSlotCells[i] = cells;
        for (let j = 0; j < cells.length; j++) all.push(cells[j]);
      }
      return all;
    }

    function sampleWaveTargetCells(t: number): Array<{ x: number; y: number; frac: number; sign: number }> {
      const cells: Array<{ x: number; y: number; frac: number; sign: number }> = [];
      const mid = (rows - 1) * 0.5;
      for (let x = 0; x < cols; x++) {
        const [amp] = signalAmplitudes(x / cols, t, rows);
        for (let y = 0; y < rows; y++) {
          const dist = Math.abs(y - mid);
          if (dist < amp) {
            cells.push({
              x,
              y,
              frac: amp > 0.01 ? dist / amp : 0,
              sign: y < mid ? -1 : 1,
            });
          }
        }
      }
      return cells;
    }

    function captureActiveSourceCells(): Cell[] {
      const cells: Cell[] = [];
      if (particles.length > 0) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (p.keep || !p.settled) {
            cells.push({ x: p.x, y: p.y });
          }
        }
      }
      if (cells.length < 40) {
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            if (glow[y * cols + x] > 0.34) {
              cells.push({ x, y });
            }
          }
        }
      }
      return cells;
    }

    function sortCellsOrganically<T extends { x: number; y: number }>(arr: T[], jitter = 1.4): T[] {
      return arr
        .map((item, idx) => ({
          item,
          key: item.x + item.y * 0.32 + (jitter > 0 ? hash01(idx * 1.37 + item.x * 0.11) * jitter : 0),
        }))
        .sort((a, b) => a.key - b.key)
        .map((e) => e.item);
    }

    function findNearestCell(target: Cell, pool: Cell[]): Cell {
      let best = pool[0];
      let bestDist = Infinity;
      for (let i = 0; i < pool.length; i++) {
        const dxv = pool[i].x - target.x;
        const dyv = pool[i].y - target.y;
        const d = dxv * dxv + dyv * dyv;
        if (d < bestDist) {
          bestDist = d;
          best = pool[i];
        }
      }
      return best;
    }

    function spawnModeMorph(nextMode: number, nowSec: number) {
      syncReducedTimer();
      if (motion.matches) {
        particles = [];
        morphingSlots.clear();
        slotStayCells.clear();
        modeMorphActive = false;
        if (nextMode === 0) {
          staticGrid.set(wordmarkGrid);
          for (let i = 0; i < glow.length; i++) glow[i] = wordmarkGrid[i] ? 0.78 : 0;
        } else if (nextMode === 1) {
          setClockInstant(getTimeStr());
          rebuildStaticFromClockSlots();
          for (let i = 0; i < glow.length; i++) glow[i] = staticGrid[i] ? 0.78 : 0;
        }
        startLoop();
        return;
      }

      const srcRaw = captureActiveSourceCells();
      let dstRaw: Array<{ x: number; y: number; frac: number; sign: number }> = [];

      if (nextMode === 0) {
        dstRaw = wordmarkCells.map((c) => ({ x: c.x, y: c.y, frac: -1, sign: 1 }));
        staticGrid.set(wordmarkGrid);
      } else if (nextMode === 1) {
        const ts = getTimeStr();
        lastTickMs = performance.now();
        const clockCells = setClockInstant(ts);
        morphingSlots.clear();
        slotStayCells.clear();
        rebuildStaticFromClockSlots();
        dstRaw = clockCells.map((c) => ({ x: c.x, y: c.y, frac: -1, sign: 1 }));
      } else {
        dstRaw = sampleWaveTargetCells(nowSec);
      }

      if (srcRaw.length === 0 || dstRaw.length === 0) {
        particles = [];
        modeMorphActive = false;
        startLoop();
        return;
      }

      const src = sortCellsOrganically(srcRaw, 1.4);
      const dst = sortCellsOrganically(dstRaw, 1.4);
      const count = Math.max(src.length, dst.length);
      const nextParticles: Particle[] = new Array(count);

      const makeParticle = (
        i: number,
        s: Cell,
        d: { x: number; y: number; frac: number; sign: number },
        keep: number,
      ): Particle => {
        const h1 = hash01(i * 1.13 + 3.1);
        const h2 = hash01(i * 2.71 + 9.7);
        const h3 = hash01(i * 4.19 + 1.3);

        const vxRaw = d.x - s.x;
        const vyRaw = d.y - s.y;
        const dist = Math.hypot(vxRaw, vyRaw) + 0.001;
        const perpX = -vyRaw / dist;
        const perpY = vxRaw / dist;
        const arcDir = h1 > 0.5 ? 1 : -1;
        const arcMag = Math.min(22, dist * 0.32 + 4) * (0.4 + h2 * 0.7) * arcDir;

        return {
          x: s.x,
          y: s.y,
          vx: perpX * arcMag + (h3 - 0.5) * 10,
          vy: perpY * arcMag + (h1 - 0.5) * 8,
          sx: s.x,
          sy: s.y,
          tx: d.x,
          ty: d.y,
          arcX: 0,
          arcY: 0,
          delay: (s.x / cols) * 0.055 + h2 * 0.02,
          elapsed: 0,
          duration: 0,
          stiffness: 300 + h1 * 90,
          damping: 22.5 + h3 * 4.0,
          keep,
          slot: -1,
          waveFrac: d.frac,
          waveSign: d.sign,
          settled: false,
        };
      };

      // Every destination cell owns a particle that stays lit on arrival, so no
      // part of the next shape waits for the morph to finish and snap in.
      for (let i = 0; i < dst.length; i++) {
        const s = src[Math.floor((i * src.length) / dst.length)];
        nextParticles[i] = makeParticle(i, s, dst[i], 1);
      }
      // Extra source cells (the current shape has more lit cells than the next)
      // glide to their nearest destination cell and fade, instead of crowding
      // the 1:1 pairing and leaving the far end of the next shape dark.
      for (let i = dst.length; i < src.length; i++) {
        const s = src[i];
        let target = dst[0];
        let best = Infinity;
        for (let j = 0; j < dst.length; j++) {
          const dxv = dst[j].x - s.x;
          const dyv = dst[j].y - s.y;
          const d2 = dxv * dxv + dyv * dyv;
          if (d2 < best) {
            best = d2;
            target = dst[j];
          }
        }
        nextParticles[i] = makeParticle(i, s, target, 0);
      }

      particles = nextParticles;
      morphingSlots.clear();
      slotStayCells.clear();
      modeMorphActive = true;
      modeMorphElapsed = 0;
      startLoop();
    }

    // Synchronized per-digit clock morph: overlapping pixels stay anchored,
    // and only changed pixels glide smoothly into place together with zero stragglers.
    function spawnClockSlotMorph(slotIndex: number, oldCells: Cell[], newCells: Cell[]) {
      particles = particles.filter((p) => p.slot !== slotIndex);
      if (oldCells.length === 0 && newCells.length === 0) return;

      const oldMap = new Set<number>();
      for (let i = 0; i < oldCells.length; i++) oldMap.add(oldCells[i].y * cols + oldCells[i].x);
      const newMap = new Set<number>();
      for (let i = 0; i < newCells.length; i++) newMap.add(newCells[i].y * cols + newCells[i].x);

      const stay: Cell[] = [];
      const removed: Cell[] = [];
      const added: Cell[] = [];

      for (let i = 0; i < oldCells.length; i++) {
        const c = oldCells[i];
        if (newMap.has(c.y * cols + c.x)) stay.push(c);
        else removed.push(c);
      }
      for (let i = 0; i < newCells.length; i++) {
        const c = newCells[i];
        if (!oldMap.has(c.y * cols + c.x)) added.push(c);
      }

      slotStayCells.set(slotIndex, stay);

      if (removed.length === 0 && added.length === 0) {
        morphingSlots.delete(slotIndex);
        rebuildStaticFromClockSlots();
        return;
      }

      const slot = clockSlots[slotIndex];
      const fallback = [{ x: (slot.x0 + slot.x1) * 0.5, y: rows * 0.5 }];
      const srcSorted = sortCellsOrganically(removed, 0);
      const dstSorted = sortCellsOrganically(added, 0);
      const pairCount = Math.min(srcSorted.length, dstSorted.length);

      const pushSyncedParticle = (s: Cell, d: Cell, keep: number, idx: number) => {
        const dxv = d.x - s.x;
        const dyv = d.y - s.y;
        const dist = Math.hypot(dxv, dyv) + 0.001;
        const perpX = -dyv / dist;
        const perpY = dxv / dist;
        const h1 = hash01(slotIndex * 97 + idx * 1.73);
        const arc = Math.min(2.6, dist * 0.22) * (h1 > 0.5 ? 1 : -1);

        particles.push({
          x: s.x,
          y: s.y,
          vx: 0,
          vy: 0,
          sx: s.x,
          sy: s.y,
          tx: d.x,
          ty: d.y,
          arcX: perpX * arc,
          arcY: perpY * arc,
          delay: (d.y / rows) * 0.025,
          elapsed: 0,
          duration: 0.21,
          stiffness: 0,
          damping: 0,
          keep,
          slot: slotIndex,
          waveFrac: -1,
          waveSign: 1,
          settled: false,
        });
      };

      // 1. Direct 1-to-1 pixel migrations between removed and added strokes
      for (let i = 0; i < pairCount; i++) {
        pushSyncedParticle(srcSorted[i], dstSorted[i], 1, i);
      }
      // 2. Extra new pixels emerge smoothly from their nearest existing pixel
      const anchorPool = oldCells.length > 0 ? oldCells : fallback;
      for (let i = pairCount; i < dstSorted.length; i++) {
        const d = dstSorted[i];
        const s = findNearestCell(d, anchorPool);
        pushSyncedParticle(s, d, 1, i);
      }
      // 3. Extra old pixels glide smoothly into their nearest new pixel and absorb
      const targetPool = newCells.length > 0 ? newCells : fallback;
      for (let i = pairCount; i < srcSorted.length; i++) {
        const s = srcSorted[i];
        const d = findNearestCell(s, targetPool);
        pushSyncedParticle(s, d, 0, i + 1000);
      }

      morphingSlots.add(slotIndex);
      rebuildStaticFromClockSlots();
    }

    function updateClockIfNeeded(nowMs: number) {
      const nextTimeStr = getTimeStr();
      if (nextTimeStr === currentTimeStr) return;

      const prevTimeStr = currentTimeStr;
      currentTimeStr = nextTimeStr;
      lastTickMs = nowMs;

      if (motion.matches || modeMorphActive) {
        setClockInstant(nextTimeStr);
        rebuildStaticFromClockSlots();
        return;
      }

      for (let i = 0; i < clockSlots.length && i < nextTimeStr.length; i++) {
        const nextCh = nextTimeStr[i];
        const prevCh = prevTimeStr[i] || '';
        if (nextCh === prevCh) continue;

        const oldCells = clockSlotCells[i];
        const newCells = rasterizeSlotGlyph(nextCh, clockSlots[i]);
        clockSlots[i].char = nextCh;
        clockSlotCells[i] = newCells;
        spawnClockSlotMorph(i, oldCells, newCells);
      }
    }

    function depositSubpixel(x: number, y: number, strength: number) {
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      const fx = x - ix;
      const fy = y - iy;

      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;

      if (iy >= 0 && iy < rows) {
        const rowOff = iy * cols;
        if (ix >= 0 && ix < cols) {
          const v = strength * Math.min(1, w00 * 1.45);
          if (v > glow[rowOff + ix]) glow[rowOff + ix] = v;
        }
        if (ix + 1 >= 0 && ix + 1 < cols) {
          const v = strength * Math.min(1, w10 * 1.45);
          if (v > glow[rowOff + ix + 1]) glow[rowOff + ix + 1] = v;
        }
      }
      if (iy + 1 >= 0 && iy + 1 < rows) {
        const rowOff = (iy + 1) * cols;
        if (ix >= 0 && ix < cols) {
          const v = strength * Math.min(1, w01 * 1.45);
          if (v > glow[rowOff + ix]) glow[rowOff + ix] = v;
        }
        if (ix + 1 >= 0 && ix + 1 < cols) {
          const v = strength * Math.min(1, w11 * 1.45);
          if (v > glow[rowOff + ix + 1]) glow[rowOff + ix + 1] = v;
        }
      }
    }

    function stepAndRender(nowMs: number) {
      if (dead || !on) return;

      const dt = lastNow ? Math.min(0.033, Math.max(0.001, (nowMs - lastNow) / 1000)) : 0.016;
      lastNow = nowMs;
      const nowSec = motion.matches ? 0 : nowMs / 1000;
      const activeMode = modeRef.current;

      // 1. Crisp LED phosphor persistence decay
      const decayRate = activeMode === 2 ? 15.5 : modeMorphActive ? 16.0 : 18.0;
      const decay = motion.matches ? 0 : Math.exp(-dt * decayRate);
      for (let i = 0; i < glow.length; i++) {
        glow[i] *= decay;
        if (glow[i] < 0.008) glow[i] = 0;
      }

      // 2. Mode-specific updates
      if (activeMode === 1) {
        updateClockIfNeeded(nowMs);
      }

      // 3. Static layer deposition (Wordmark with subtle live LED hum + glint, or Clock with pulsing colons)
      if (!modeMorphActive && (activeMode === 0 || activeMode === 1)) {
        const colonPulse =
          activeMode === 1 && !motion.matches
            ? 0.68 + 0.32 * (0.5 + 0.5 * Math.cos(((nowMs - lastTickMs) / 1000) * Math.PI * 2))
            : 1.0;

        const sweepCycle = (nowSec % 5.6) / 5.6;
        const sweepX = sweepCycle < 0.32 ? (sweepCycle / 0.32) * (cols + 48) - 24 : -1000;

        for (let y = 0; y < rows; y++) {
          const rowOff = y * cols;
          for (let x = 0; x < cols; x++) {
            const idx = rowOff + x;
            if (staticGrid[idx] > 0) {
              let target = 0.78;

              if (activeMode === 0 && !motion.matches) {
                const shimmer = Math.sin(nowSec * 2.1 + diodePhase[idx]) * 0.028;
                let glint = 0;
                if (sweepX > -500) {
                  const diagDist = x - y * 0.85 - sweepX;
                  glint = Math.exp(-(diagDist * diagDist) / 42) * 0.14;
                }
                target = clamp01(0.77 + shimmer + glint);
              } else if (activeMode === 1 && clockSlots.length >= 6) {
                const inColon1 = x >= clockSlots[2].x0 && x < clockSlots[2].x1;
                const inColon2 = x >= clockSlots[5].x0 && x < clockSlots[5].x1;
                if (inColon1 || inColon2) {
                  target = 0.78 * colonPulse;
                } else if (!motion.matches) {
                  target = 0.77 + Math.sin(nowSec * 2.4 + diodePhase[idx]) * 0.018;
                }
              }

              if (target > glow[idx]) glow[idx] = target;
            }
          }
        }
      }

      // 4. Signal (Wave) layer: authentic crisp LED-matrix symmetric waveform at 60fps
      if (activeMode === 2) {
        const waveBlend = modeMorphActive ? clamp01((modeMorphElapsed - 0.16) / 0.24) : 1.0;
        if (waveBlend > 0.005) {
          const mid = (rows - 1) * 0.5;
          for (let x = 0; x < cols; x++) {
            const u = x / cols;
            const [outerAmp, innerAmp] = signalAmplitudes(u, nowSec, rows);
            for (let y = 0; y < rows; y++) {
              const dist = Math.abs(y - mid);
              if (dist < outerAmp + 0.65) {
                const edge = clamp01((outerAmp + 0.35 - dist) / 0.7);
                if (edge > 0.02) {
                  const coreBoost = dist < innerAmp ? 0.09 * (1 - dist / innerAmp) : 0;
                  const intensity = clamp01((0.78 + coreBoost) * edge * waveBlend);
                  const idx = y * cols + x;
                  if (intensity > glow[idx]) glow[idx] = intensity;
                }
              }
            }
          }
        }
      }

      // 5. Particle Physics (snappy full-board mode morphs + synchronized per-digit clock morphs)
      if (particles.length > 0) {
        if (modeMorphActive) modeMorphElapsed += dt;
        let activeCount = 0;
        const activeSlotsStillMoving = new Set<number>();
        const mid = (rows - 1) * 0.5;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          if (activeMode === 2 && p.waveFrac >= 0) {
            const [outerAmp] = signalAmplitudes(clamp01(p.tx / cols), nowSec, rows);
            p.ty = mid + p.waveSign * p.waveFrac * outerAmp;
          }

          if (p.delay > 0) {
            p.delay -= dt;
            depositSubpixel(p.x, p.y, 0.78);
            activeCount++;
            if (p.slot >= 0) activeSlotsStillMoving.add(p.slot);
            continue;
          }

          // Synchronized eased glide for per-digit clock transitions (all pixels lock in together)
          if (p.duration > 0) {
            p.elapsed += dt;
            const u = clamp01(p.elapsed / p.duration);
            const e = easeOutCubic(u);
            const arcLift = Math.sin(u * Math.PI);
            p.x = lerp(p.sx, p.tx, e) + p.arcX * arcLift;
            p.y = lerp(p.sy, p.ty, e) + p.arcY * arcLift;

            const strength = p.keep ? 0.78 + arcLift * 0.1 : (1 - u) * 0.76;
            if (strength > 0.02) depositSubpixel(p.x, p.y, clamp01(strength));

            if (u >= 1) {
              p.x = p.tx;
              p.y = p.ty;
              p.settled = true;
            } else {
              p.settled = false;
              activeCount++;
              if (p.slot >= 0) activeSlotsStillMoving.add(p.slot);
            }
            continue;
          }

          // Full-board spring physics for mode switching
          const ax = (p.tx - p.x) * p.stiffness - p.vx * p.damping;
          const ay = (p.ty - p.y) * p.stiffness - p.vy * p.damping;
          p.vx += ax * dt;
          p.vy += ay * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;

          const dist = Math.hypot(p.tx - p.x, p.ty - p.y);
          const speed = Math.hypot(p.vx, p.vy);

          const motionHeat = clamp01(speed / 65) * 0.16;
          const strength = p.keep ? 0.78 + motionHeat : clamp01(dist / 3.0) * 0.76;
          if (strength > 0.02) {
            depositSubpixel(p.x, p.y, clamp01(strength));
          }

          if (dist < 0.12 && speed < 0.5) {
            p.x = p.tx;
            p.y = p.ty;
            p.vx = 0;
            p.vy = 0;
            p.settled = true;
          } else {
            p.settled = false;
            activeCount++;
            if (p.slot >= 0) activeSlotsStillMoving.add(p.slot);
          }
        }

        if (morphingSlots.size > 0) {
          let changed = false;
          for (const slotIdx of morphingSlots) {
            if (!activeSlotsStillMoving.has(slotIdx)) {
              morphingSlots.delete(slotIdx);
              slotStayCells.delete(slotIdx);
              changed = true;
            }
          }
          if (changed) {
            particles = particles.filter((p) => p.slot === -1 || morphingSlots.has(p.slot));
            rebuildStaticFromClockSlots();
          }
        }

        if (modeMorphActive && (activeCount === 0 || modeMorphElapsed > 0.62)) {
          modeMorphActive = false;
          particles = [];
          morphingSlots.clear();
          slotStayCells.clear();
          if (activeMode === 0) staticGrid.set(wordmarkGrid);
          else if (activeMode === 1) rebuildStaticFromClockSlots();
        }
      }

      // 6. Render physical LED board via pre-rendered background + diode sprite atlas
      out!.drawImage(bgCanvas, 0, 0);

      const hasPointer = px > -500 && py > -500;
      const halfW = cellW * 0.5;
      const halfH = cellH * 0.5;

      for (let y = 0; y < rows; y++) {
        const rowOff = y * cols;
        const cy = (y + 0.5) * dy - halfH;
        const dyPtr = y - py;
        const dyPtrSq = dyPtr * dyPtr;

        for (let x = 0; x < cols; x++) {
          let b = glow[rowOff + x];

          if (hasPointer && dyPtrSq < 300) {
            const dxPtr = x - px;
            const dSq = dxPtr * dxPtr + dyPtrSq;
            if (dSq < 300) {
              if (b > 0.14) {
                b = dSq < 65 ? Math.max(b, 0.99) : Math.min(1, b + 0.16 * (1 - dSq / 300));
              } else {
                const hoverGlow = dSq < 60 ? 0.32 : 0.14 * (1 - dSq / 300);
                if (hoverGlow > b) b = hoverGlow;
              }
            }
          }

          if (b <= 0.015) continue;
          const lvl = Math.min(LEVELS - 1, Math.round(b * (LEVELS - 1)));
          if (lvl <= 0) continue;

          const cx = (x + 0.5) * dx - halfW;
          out!.drawImage(atlasCanvas, lvl * cellW, 0, cellW, cellH, cx, cy, cellW, cellH);
        }
      }

      canvas!.dataset.ready = 'true';

      if (!motion.matches) {
        rafId = requestAnimationFrame(stepAndRender);
      } else {
        rafId = 0;
        lastNow = 0;
      }
    }

    function startLoop() {
      if (dead || !on || rafId) return;
      lastNow = 0;
      rafId = requestAnimationFrame(stepAndRender);
    }

    function size() {
      const rect = canvas!.getBoundingClientRect();
      if (!rect.width) return;
      const d = Math.min(2.5, window.devicePixelRatio || 1);
      w = canvas!.width = Math.round(rect.width * d);
      h = canvas!.height = Math.round(rect.height * d);
      cols = w / d < 640 ? 146 : 246;
      rows = Math.max(17, Math.round((h / w) * cols));

      glow = new Float32Array(cols * rows);
      staticGrid = new Float32Array(cols * rows);
      diodePhase = new Float32Array(cols * rows);
      for (let i = 0; i < diodePhase.length; i++) {
        diodePhase[i] = hash01(i * 0.73 + 11.3) * Math.PI * 2;
      }
      particles = [];
      morphingSlots.clear();
      slotStayCells.clear();
      modeMorphActive = false;

      buildSprites();
      buildClockLayout();

      wordmarkCells = rasterizeFullText(WORDMARK);
      wordmarkGrid = new Float32Array(cols * rows);
      for (let i = 0; i < wordmarkCells.length; i++) {
        const c = wordmarkCells[i];
        wordmarkGrid[c.y * cols + c.x] = 1;
      }

      const activeMode = modeRef.current;
      if (activeMode === 0) {
        staticGrid.set(wordmarkGrid);
        for (let i = 0; i < glow.length; i++) glow[i] = wordmarkGrid[i] ? 0.78 : 0;
      } else if (activeMode === 1) {
        setClockInstant(getTimeStr());
        rebuildStaticFromClockSlots();
        for (let i = 0; i < glow.length; i++) glow[i] = staticGrid[i] ? 0.78 : 0;
      }

      syncReducedTimer();
      startLoop();
    }

    switchFnRef.current = (nextMode: number) => {
      if (dead) return;
      spawnModeMorph(nextMode, performance.now() / 1000);
    };

    const visible = new IntersectionObserver(
      ([e]) => {
        on = e.isIntersecting;
        syncReducedTimer();
        if (on) {
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
          lastNow = 0;
        }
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
      startLoop();
    };
    const leave = () => {
      px = py = -1000;
      startLoop();
    };
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerleave', leave);

    document.fonts.ready.then(() => {
      if (!dead) size();
    });

    return () => {
      dead = true;
      switchFnRef.current = null;
      visible.disconnect();
      resize.disconnect();
      window.clearInterval(reducedTimer);
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div className="matrix">
      <div className="matrix-bar">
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
