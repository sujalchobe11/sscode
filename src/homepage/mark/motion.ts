import { createRenderer, type Anchor, type LayerFocus } from './renderer'
import { createTurntable } from './turntable'

const rad = Math.PI / 180
const base = { yaw: 35 * rad, pitch: 24 * rad, roll: 2 * rad }
const clamp = (x: number, limit = 1) => Math.max(-limit, Math.min(limit, x))

// Analytic, critically damped spring. Keeping the velocity in radians per
// second makes the gesture feel the same on a 60 Hz and a 120 Hz screen.
function spring(initial: number, speed: number) {
  let value = initial
  let velocity = 0
  return {
    get x() {
      return value
    },
    get moving() {
      return Math.abs(velocity) > 0.0004
    },
    unwind(origin: number) {
      const turn = 2 * Math.PI
      value -= Math.round((value - origin) / turn) * turn
      velocity = 0
    },
    step(target: number, dt: number, snap: boolean) {
      const delta = value - target
      const decay = Math.exp(-speed * dt)
      const impulse = (velocity + speed * delta) * dt
      value = snap ? target : target + (delta + impulse) * decay
      velocity = snap ? 0 : (velocity - speed * impulse) * decay
    },
  }
}

export interface InstrumentCallbacks {
  onTap: (nearestLayer: number | null) => void
  onAnchors?: (anchors: Anchor[], spread: number) => void
}

export function instrument(
  canvas: HTMLCanvasElement,
  poster: HTMLImageElement | null,
  callbacks: InstrumentCallbacks,
) {
  let renderer: ReturnType<typeof createRenderer> = null
  try {
    renderer = createRenderer(canvas, true)
  } catch {
    /* Fall back to Canvas 2D. */
  }
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const gesture = { active: false, id: -1, last: 0, lastY: 0, at: 0, travelled: 0 }
  const yaw = spring(base.yaw + (renderer ? 0.19 : 0), 13)
  const pitch = spring(base.pitch - (renderer ? 0.09 : 0), 13)
  // Keep software-GPU fallback on the preloaded poster at t=0 so parts.webp stays deferred to idle/interaction.
  const spread = spring(renderer ? 0.32 : 0.035, 11)
  const layerSprings = [spring(0, 14), spring(0, 14), spring(0, 14), spring(0, 14)]
  const anyFocus = spring(0, 14)

  let spin = 0,
    lift = 0,
    speed = 0,
    dx = 0,
    dy = 0,
    scroll = 0,
    last = 0
  let expanded = false,
    activeLayer: number | null = null,
    frame = 0,
    visible = true,
    alive = true
  let fallback = renderer ? null : createTurntable(canvas, poster, request)
  let lastAngle = -1
  let lastAnchors: Anchor[] = []

  // Wait for the DOM poster if it finishes loading after mount.
  const onPosterLoad = () => request()
  if (poster && !poster.complete) poster.addEventListener('load', onPosterLoad)

  // Warm the 4-slice sheet during idle time after initial paint so Explode is instant.
  let warmTimer = 0
  if (fallback) {
    warmTimer = window.setTimeout(() => {
      if ('requestIdleCallback' in window) {
        ;(window as Window & { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback(() =>
          fallback?.warm(),
        )
      } else {
        fallback?.warm()
      }
    }, 1800)
  }

  function request() {
    if (alive && !frame && visible && !document.hidden) {
      if (performance.now() - last > 300) last = 0
      frame = requestAnimationFrame(tick)
    }
  }

  function tick(now: number) {
    frame = 0
    const dt = last === 0 ? 1 / 60 : Math.min(0.14, Math.max(0.002, (now - last) / 1000))
    last = now
    if (!gesture.active) {
      if (motion.matches || Math.abs(speed) < 0.001) speed = 0
      spin += (speed * (1 - Math.exp(-dt * 6))) / 6
      speed *= Math.exp(-dt * 6)
    }
    const pointer = motion.matches || gesture.active ? 0 : 1
    const isOpen = expanded || activeLayer !== null
    // Subtle scroll-driven separation hints at the 4-layer stack as the user leaves the hero.
    const scrollSpread = !isOpen && !motion.matches ? Math.min(0.36, scroll * 0.55) : 0
    const targetSpread = isOpen ? 1 : 0.035 + scrollSpread
    const turn = (renderer ? spin + (isOpen ? 0.29 : 0) : 0) + pointer * (dx * 0.135 + scroll * 0.19)
    yaw.step(base.yaw + turn, dt, motion.matches || gesture.active)
    pitch.step(
      clamp(base.pitch + lift + pointer * (dy * 0.09 - scroll * 0.18) - (isOpen ? 0.11 : 0), 1.07),
      dt,
      motion.matches || gesture.active,
    )
    spread.step(targetSpread, dt, motion.matches)

    const focusValues: LayerFocus = [0, 0, 0, 0]
    let focusMoving = false
    for (let i = 0; i < 4; i++) {
      layerSprings[i].step(activeLayer === i ? 1 : 0, dt, motion.matches)
      focusValues[i] = layerSprings[i].x
      if (layerSprings[i].moving) focusMoving = true
    }
    anyFocus.step(activeLayer !== null ? 1 : 0, dt, motion.matches)

    if (renderer) {
      lastAnchors = renderer.draw(yaw.x, pitch.x, base.roll, spread.x, 1, focusValues, anyFocus.x)
      canvas.classList.add('ready')
    } else if (fallback) {
      lastAnchors = fallback.draw(
        spin,
        yaw.x - base.yaw,
        pitch.x - base.pitch,
        Math.max(0, (spread.x - 0.035) / 0.965),
        focusValues,
        anyFocus.x,
      )
    }
    callbacks.onAnchors?.(lastAnchors, spread.x)

    const angle = ((Math.round(spin / rad) % 360) + 360) % 360
    if (lastAngle !== angle) {
      canvas.setAttribute('aria-valuenow', String(angle))
      lastAngle = angle
    }
    if (yaw.moving || pitch.moving || spread.moving || focusMoving || anyFocus.moving || speed) request()
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1.5, 2)
    const w = Math.min(1500, Math.round(canvas.clientWidth * Math.max(ratio, 1.5)))
    if (w && canvas.width !== w) {
      canvas.width = w
      canvas.height = Math.round(w / 1.24)
    }
    request()
  }

  function leave() {
    dx = 0
    dy = 0
    request()
  }
  function press(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return
    fallback?.warm()
    canvas.setPointerCapture(e.pointerId)
    gesture.id = e.pointerId
    gesture.active = true
    gesture.last = e.clientX
    gesture.lastY = e.clientY
    gesture.at = e.timeStamp
    gesture.travelled = 0
    speed = 0
  }
  function move(e: PointerEvent) {
    if (!e.isPrimary || !visible) return
    if (gesture.active && e.pointerId === gesture.id) {
      const delta = ((e.clientX - gesture.last) * 6.5) / canvas.clientWidth
      const vertical = e.clientY - gesture.lastY
      gesture.travelled += Math.abs(e.clientX - gesture.last) + Math.abs(vertical)
      if (gesture.travelled > 3) {
        spin += delta
        lift = clamp(lift + vertical * 0.006, 0.55)
        speed = clamp((delta * 1000) / Math.max(8, e.timeStamp - gesture.at), 4.5)
      }
      gesture.last = e.clientX
      gesture.lastY = e.clientY
      gesture.at = e.timeStamp
      request()
    } else if (!motion.matches && e.pointerType === 'mouse') {
      dx = clamp((e.clientX / window.innerWidth) * 2 - 1)
      dy = clamp((e.clientY / window.innerHeight) * 2 - 1)
      request()
    }
  }
  function pickNearestLayer(clientX: number, clientY: number): number | null {
    if (spread.x < 0.55 || lastAnchors.length !== 4) return null
    const rect = canvas.getBoundingClientRect()
    const nx = (clientX - rect.left) / rect.width
    const ny = (clientY - rect.top) / rect.height
    if (ny < 0.1 || ny > 0.9) return null
    let best = -1
    let bestDist = 0.18
    for (let i = 0; i < 4; i++) {
      if (!lastAnchors[i].visible) continue
      const d = Math.abs(nx - lastAnchors[i].x)
      if (d < bestDist) {
        bestDist = d
        best = i
      }
    }
    return best >= 0 ? best : null
  }
  function release(e: PointerEvent) {
    if (!gesture.active || gesture.id !== e.pointerId) return
    gesture.active = false
    if (e.timeStamp - gesture.at > 80 || e.type !== 'pointerup') speed = 0
    if (gesture.travelled < 4 && e.type === 'pointerup') {
      callbacks.onTap(pickNearestLayer(e.clientX, e.clientY))
    }
    request()
  }
  function reset() {
    yaw.unwind(base.yaw)
    speed = spin = lift = 0
    gesture.travelled = 0
    request()
  }
  function key(e: KeyboardEvent) {
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        spin += rad * 15
        break
      case 'ArrowLeft':
      case 'ArrowDown':
        spin -= rad * 15
        break
      case 'Home':
      case 'End':
        reset()
        break
      case ' ':
      case 'Enter':
        callbacks.onTap(null)
        break
      default:
        return
    }
    e.preventDefault()
    request()
  }

  function onScroll() {
    if (motion.matches || !visible) return
    scroll = clamp(window.scrollY / window.innerHeight)
    request()
  }
  function hardwareLost(e: Event) {
    e.preventDefault()
    renderer?.destroy()
    renderer = null
    fallback ??= createTurntable(canvas, poster, request)
    spin = 0
    yaw.step(base.yaw, 0, true)
    canvas.classList.remove('ready')
    request()
  }
  const inView = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) {
      onScroll()
      request()
    }
  })
  const dimensions = new ResizeObserver(resize)
  inView.observe(canvas)
  dimensions.observe(canvas)
  canvas.addEventListener('webglcontextlost', hardwareLost)
  canvas.addEventListener('pointerdown', press)
  canvas.addEventListener('pointerup', release)
  canvas.addEventListener('pointercancel', release)
  canvas.addEventListener('keydown', key)
  motion.addEventListener('change', request)
  document.addEventListener('visibilitychange', request)
  document.addEventListener('pointerleave', leave)
  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  resize()

  return {
    expand(value: boolean) {
      if (expanded !== value) reset()
      expanded = value
      request()
    },
    selectLayer(layer: number | null) {
      if (activeLayer !== layer) {
        activeLayer = layer
        if (layer !== null) {
          expanded = true
          reset()
        }
        request()
      }
    },
    reset,
    dispose() {
      alive = false
      window.clearTimeout(warmTimer)
      cancelAnimationFrame(frame)
      inView.disconnect()
      dimensions.disconnect()
      renderer?.destroy()
      fallback?.destroy()
      poster?.removeEventListener('load', onPosterLoad)
      motion.removeEventListener('change', request)
      document.removeEventListener('visibilitychange', request)
      document.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('webglcontextlost', hardwareLost)
      canvas.removeEventListener('pointerdown', press)
      canvas.removeEventListener('pointerup', release)
      canvas.removeEventListener('pointercancel', release)
      canvas.removeEventListener('keydown', key)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', onScroll)
    },
  }
}
