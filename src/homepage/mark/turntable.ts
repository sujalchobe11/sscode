import type { Anchor, LayerFocus } from './renderer'

// Top-crest normalized coordinates inside each 744x600 slice of parts.webp.
const SLICE_CREST: [number, number][] = [
  [0.44, 0.16],
  [0.49, 0.18],
  [0.54, 0.2],
  [0.6, 0.22],
]

// Canvas 2D for software GPUs. The four transparent masks and the two
// turntables are baked from the exact meshes and lighting in renderer.ts.
export function createTurntable(
  input: HTMLCanvasElement,
  posterEl: HTMLImageElement | null,
  request: () => void,
) {
  const canvas = document.createElement('canvas')
  canvas.style.pointerEvents = 'none'
  canvas.setAttribute('aria-hidden', 'true')
  input.after(canvas)
  const pen = canvas.getContext('2d')
  const sources = new Map<string, HTMLImageElement>()
  const anchors: Anchor[] = [
    { x: 0.5, y: 0.5, visible: false },
    { x: 0.5, y: 0.5, visible: false },
    { x: 0.5, y: 0.5, visible: false },
    { x: 0.5, y: 0.5, visible: false },
  ]

  function load(name: string) {
    let image = sources.get(name)
    if (!image) {
      image = new Image()
      image.decoding = 'async'
      image.onload = request
      image.src = `/mark/${name}.webp`
      sources.set(name, image)
    }
    return image.complete && image.naturalWidth ? image : null
  }

  function getPoster() {
    if (posterEl && posterEl.complete && posterEl.naturalWidth > 0) return posterEl
    return load('assembly')
  }

  return {
    warm() {
      load('parts')
    },
    draw(
      rotation: number,
      x: number,
      y: number,
      delta: number,
      focus: LayerFocus = [0, 0, 0, 0],
      anyFocus = 0,
    ): Anchor[] {
      if (!pen || !input.width) return anchors
      const index = ((Math.round(rotation / (Math.PI / 12)) % 24) + 24) % 24
      const expanded = delta > 0.5
      const useSlices = (delta > 0.001 || anyFocus > 0.001) && index === 0
      const views = index && load(expanded ? 'turn-expanded' : 'turn')
      const slices = useSlices ? load('parts') : null
      const poster = getPoster()
      if (!poster && !slices && !views) return anchors
      if (canvas.width !== input.width) {
        canvas.width = input.width
        canvas.height = input.height
      }
      const w = canvas.width,
        h = canvas.height
      pen.clearRect(0, 0, w, h)
      pen.save()
      pen.translate(w * 0.5, h * 0.5)
      pen.transform(1, 0.12 * x, -0.2 * x, 1 - y * 0.19, 0, 0)
      pen.rotate(y * 0.11)
      pen.translate(-w * 0.5, -h * 0.5)

      const showPins = delta > 0.42 && index === 0
      if (views) {
        const width = views.naturalWidth / 3,
          height = views.naturalHeight / 8
        pen.drawImage(
          views,
          (index % 3) * width,
          Math.floor(index / 3) * height,
          width,
          height,
          0,
          0,
          w,
          h,
        )
        for (let i = 0; i < 4; i++) anchors[i].visible = false
      } else if (slices) {
        const size = 1 - delta * 0.31
        const width = slices.naturalWidth / 2,
          height = slices.naturalHeight / 2
        for (let i = 0; i < 4; i++) {
          const offset = (i - 1.5) * delta
          const f = focus[i]
          const lift = -h * 0.048 * f
          const dx = w * ((1 - size) / 2 + offset * 0.133)
          const dy = h * ((1 - size) / 2 + offset * 0.063) + lift
          const dw = w * size
          const dh = h * size
          const alpha = 1 - 0.66 * anyFocus * (1 - f)
          pen.save()
          pen.globalAlpha = Math.max(0.26, Math.min(1, alpha))
          if (f > 0.08) {
            pen.shadowColor = `rgba(20, 21, 19, ${(0.24 * f).toFixed(3)})`
            pen.shadowBlur = 22 * f
            pen.shadowOffsetY = 14 * f
          }
          pen.drawImage(slices, (i % 2) * width, Math.floor(i / 2) * height, width, height, dx, dy, dw, dh)
          pen.restore()

          const [cx, cy] = SLICE_CREST[i]
          // Apply the same subtle skew/tilt approximation to the anchor point.
          const px = dx + dw * cx - w * 0.5
          const py = dy + dh * cy - h * 0.5
          const tx = px - 0.2 * x * py
          const ty = 0.12 * x * px + (1 - y * 0.19) * py
          const cos = Math.cos(y * 0.11),
            sin = Math.sin(y * 0.11)
          anchors[i].x = (tx * cos - ty * sin + w * 0.5) / w
          anchors[i].y = (tx * sin + ty * cos + h * 0.5) / h
          anchors[i].visible = showPins
        }
      } else if (poster) {
        pen.drawImage(poster, 0, 0, w, h)
        for (let i = 0; i < 4; i++) anchors[i].visible = false
      }
      pen.restore()
      canvas.classList.add('ready')
      return anchors
    },
    destroy() {
      sources.forEach((img) => {
        img.onload = null
      })
      canvas.remove()
    },
  }
}
