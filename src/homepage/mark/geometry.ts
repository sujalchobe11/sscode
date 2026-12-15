import earcut from 'earcut'

const enamel = 0
const titanium = 1
const signal = 2
const rubber = 3
const face = 4
const edge = 5
const turn = Math.PI * 2

// The two bends share a tangent across the centre of the S. Offsetting
// this same outline produces the gaskets, fins and rounded milled edges.
type Point = { x: number; y: number; nx: number; ny: number }

function contour(inset: number) {
  const half: Point[] = []
  const k = 0.67
  const angle = -Math.atan(k)
  const radius = 0.044
  const w = 1.66 - Math.hypot(1, k) * inset
  const height = 1.5
  const stroke = 0.73
  const gap = (2 * height - 3 * stroke) / 4
  const bend = stroke / 2 + gap
  const round = (x: number, y: number, r: number, a: number, b: number, n: number) => {
    for (let i = 0; i <= n; i++) {
      const t = a + (i * (b - a)) / n
      const u = Math.cos(t),
        v = Math.sin(t)
      const sign = Math.sign(b - a)
      half.push({ x: x + r * u, y: y + r * v, nx: sign * u, ny: sign * v })
    }
  }
  const cut = (y: number) => w - radius * Math.hypot(1, k) + k * (y - height)
  const bottom = height - stroke + inset + radius
  const top = height - inset - radius
  round(cut(bottom), bottom, radius, -turn / 4, angle, 5)
  round(cut(top), top, radius, angle, turn / 4, 9)
  round(-0.68, bend, gap + stroke - inset, turn / 4, turn * 0.75, 52)
  round(0.68, -bend, gap + inset, turn / 4, -turn / 4, 34)
  return half.concat(half.map((p) => ({ x: -p.x, y: -p.y, nx: -p.nx, ny: -p.ny })))
}

export function makeAssembly() {
  const vertices: number[] = []
  const indices: number[] = []
  let layer = 0
  const vertex = (
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    material: number,
    light: number,
  ) => {
    vertices.push(x, y, z, nx, ny, nz, material, layer, light)
  }

  // Sweep the profile round the perimeter. Separate normals at the caps
  // preserve the crisp highlight line between the satin and polished metal.
  function plate(z: number, d: number, inset: number, bevel: number, mat: number, light = 1, cover = false) {
    const path = contour(inset)
    const n = path.length
    const poly = path.flatMap((p) => [p.x - bevel * p.nx, p.y - bevel * p.ny])
    const tris = earcut(poly)
    const r = d / 2
    const steps = cover ? 7 : bevel >= 0.012 ? 4 : 2
    for (const side of [-1, 1]) {
      const cap = vertices.length / 9
      const front = cover && Math.sign(z) === side
      for (let i = 0; i < n; i++) {
        vertex(
          poly[i * 2],
          poly[i * 2 + 1],
          z + side * r,
          0,
          0,
          side,
          front ? face : mat,
          front ? 1 : light * 0.54,
        )
      }
      if (side < 0) {
        for (let i = tris.length - 1; i >= 0; i--) indices.push(cap + tris[i])
      } else {
        for (const i of tris) indices.push(cap + i)
      }
    }

    let previous = -1
    function ring(angle: number, offset: number) {
      const start = vertices.length / 9
      const u = Math.cos(angle),
        v = Math.sin(angle)
      const sink = bevel * (1 - u)
      for (let i = 0; i < n; i++) {
        const p = path[i]
        vertex(
          p.x - p.nx * sink,
          p.y - p.ny * sink,
          z + offset + bevel * v,
          p.nx * u,
          p.ny * u,
          v,
          cover ? edge : mat,
          light,
        )
        if (previous === -1) continue
        const j = (i + 1) % n
        indices.push(previous + i, previous + j, start + j, start + j, start + i, previous + i)
      }
      previous = start
    }
    for (let i = 0; i <= steps; i++) ring((turn * (i / steps - 1)) / 4, bevel - r)
    for (let i = 0; i <= steps; i++) ring((turn * i) / steps / 4, r - bevel)
  }

  plate(-0.884, 0.232, 0, 0.028, enamel, 1, true)
  plate(-0.756, 0.024, 0.036, 0.006, titanium)
  plate(-0.668, 0.152, 0.08, 0.012, rubber)
  plate(-0.646, 0.065, 0.004, 0.011, enamel)
  plate(-0.562, 0.064, 0, 0.012, enamel)
  layer = 1
  plate(-0.27, 0.49, 0.115, 0.014, rubber)
  for (let i = 0; i < 9; i++) plate(-0.49 + i * 0.055, 0.034, 0.002, 0.006, titanium)
  layer = 2
  plate(0.22, 0.47, 0.07, 0.015, rubber)
  plate(0.022, 0.082, 0.005, 0.01, enamel)
  plate(0.115, 0.082, 0.008, 0.008, signal)
  plate(0.26, 0.186, 0, 0.01, enamel)
  plate(0.39, 0.054, 0.002, 0.01, titanium)
  plate(0.447, 0.05, 0.02, 0.007, enamel)
  layer = 3
  plate(0.69, 0.4, 0.134, 0.01, rubber)
  for (let i = 0; i < 5; i++) plate(0.512 + i * 0.061, 0.032, 0.002, 0.007, enamel)
  plate(0.794, 0.018, 0.04, 0.003, titanium)
  plate(0.905, 0.19, 0, 0.026, enamel, 1, true)

  // Front-to-back order lets the depth buffer discard hidden surfaces
  // before the metal shader has to evaluate reflections on them.
  const order = new Uint16Array(indices.length)
  for (let i = 0; i < indices.length; i += 3) {
    const next = indices.length - i - 3
    order[i] = indices[next]
    order[i + 1] = indices[next + 1]
    order[i + 2] = indices[next + 2]
  }
  return { vertices: new Float32Array(vertices), indices: order }
}
