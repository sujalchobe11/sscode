import { useEffect, useRef } from 'react'

const TAU = Math.PI * 2
const count = 34
const steps = 100
const sq = (n: number) => Math.sign(n) * Math.pow(Math.abs(n), 0.26)

// Each object has the same number of contours and vertices, so changes of
// discipline can be drawn as a continuous deformation instead of a crossfade.
function surface(i: number, j: number, shape: number) {
  const u = i / (count - 1) - 0.5,
    a = (j / steps) * TAU
  const c = Math.cos(a),
    s = Math.sin(a)
  if (shape === 0) return [sq(c) * 1.36, sq(s) * 0.78, u * 1.15]
  if (shape === 1) {
    const twist = u * 0.57
    return [sq(c) * 0.52 - u * u * 0.35 + u * 0.52, sq(s) * 0.99 + twist * 0.14, u * 1.52 + sq(c) * twist]
  }
  if (shape === 2) {
    const k = u * TAU * 0.5
    return [s * Math.cos(k) * 1.25, c * 1.07, s * Math.sin(k) * 1.25]
  }
  const b = u * TAU,
    r = 0.38 * Math.sin(a) + 0.91
  return [Math.cos(b) * r, Math.sin(b) * r * 0.71, c * 0.37 + Math.sin(b * 3) * 0.35]
}

const points = Array.from({ length: 4 }, (_, shape) => {
  const result = new Float32Array(count * steps * 3)
  for (let i = 0; i < count; i++)
    for (let j = 0; j < steps; j++) {
      result.set(surface(i, j, shape), (i * steps + j) * 3)
    }
  return result
})

export function ServiceArt({ active }: { active: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const select = useRef<(i: number) => void>(() => {})

  useEffect(() => {
    const art = canvas.current
    const pen = art?.getContext('2d')
    if (!art || !pen) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mesh = points[0].slice()
    const coords = new Float32Array(count * steps * 2)
    let target = 0,
      start = points[0],
      since = -2000
    let over = 0,
      yaw = 0,
      frame = 0,
      visible = true
    const signal = getComputedStyle(art).getPropertyValue('--color-signal')
    const draw = (now: number) => {
      frame = 0
      if (!visible) return
      const progress = reduced.matches ? 1 : Math.max(0, Math.min(1, (now - since) / 740))
      const k = 1 - Math.pow(1 - progress, 4) * Math.cos(progress * 4)
      const to = points[target]
      yaw = reduced.matches ? 0 : yaw + (over - yaw) * 0.13
      const angle = 0.6 + yaw + (reduced.matches ? 0 : Math.sin(progress * Math.PI) * 0.32)
      const cos = Math.cos(angle),
        sin = Math.sin(angle)
      const w = art.width,
        h = art.height,
        zoom = Math.min(w / 3.6, h / 2.95)
      pen.clearRect(0, 0, w, h)
      pen.save()
      pen.translate(w / 2, h / 2)
      pen.rotate(-0.18)
      for (let i = 0; i < count; i++) {
        pen.beginPath()
        for (let j = 0; j < steps; j++) {
          const p = i * steps + j
          const idx = p * 3
          for (let q = idx; q < idx + 3; q++) mesh[q] = start[q] + k * (to[q] - start[q])
          const z = mesh[idx + 2] * cos - mesh[idx] * sin
          const perspective = (zoom * 7) / (7 + z)
          const x = (mesh[idx] * cos + mesh[idx + 2] * sin) * perspective
          const y = (mesh[idx + 1] * 0.94 + z * 0.34) * perspective
          coords[p * 2] = x
          coords[p * 2 + 1] = y
          pen.lineTo(x, y)
        }
        pen.closePath()
        const focus = i === Math.round((count - 1) / 3)
        pen.strokeStyle = focus ? signal : `rgba(242,243,240,${0.18 + 0.57 * (i / count)})`
        pen.lineWidth = ((focus ? 1.7 : 0.87) * w) / art.clientWidth
        pen.stroke()
      }
      pen.strokeStyle = 'rgba(225,227,223,.22)'
      pen.beginPath()
      for (let j = 0; j < steps; j += 5)
        for (let i = 0; i < count; i++) {
          const idx = (i * steps + j) * 2
          if (i === 0) pen.moveTo(coords[idx], coords[idx + 1])
          else pen.lineTo(coords[idx], coords[idx + 1])
        }
      pen.stroke()
      pen.restore()
      if (progress < 1 || (!reduced.matches && Math.abs(yaw - over) > 0.001))
        frame = requestAnimationFrame(draw)
    }
    const request = () => {
      if (!frame && visible) frame = requestAnimationFrame(draw)
    }
    select.current = (i: number) => {
      if (target === i) return
      target = i
      start = mesh.slice()
      since = performance.now()
      request()
    }
    const size = new ResizeObserver(() => {
      const scale = Math.min(2, window.devicePixelRatio || 1)
      art.width = art.clientWidth * scale
      art.height = art.clientHeight * scale
      request()
    })
    size.observe(art)
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      request()
    })
    visibility.observe(art)
    const move = (e: PointerEvent) => {
      over = e.offsetX / art.clientWidth - 0.5
      request()
    }
    const leave = () => {
      over = 0
      request()
    }
    art.addEventListener('pointermove', move)
    art.addEventListener('pointerleave', leave)
    reduced.addEventListener('change', request)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      visibility.disconnect()
      art.removeEventListener('pointermove', move)
      art.removeEventListener('pointerleave', leave)
      reduced.removeEventListener('change', request)
    }
  }, [])
  useEffect(() => select.current(active), [active])
  return <canvas className="service-art" ref={canvas} aria-hidden />
}
