import { mat4, vec4 } from 'gl-matrix'
import { makeAssembly } from './geometry'
import { fragmentSource, vertexSource } from './shaders'

export type Anchor = { x: number; y: number; visible: boolean }
export type LayerFocus = [number, number, number, number]

const LAYER_Z = [-0.74, -0.27, 0.22, 0.72]

function etchings() {
  const bitmap = document.createElement('canvas')
  const size = (bitmap.width = bitmap.height = 1024)
  const pen = bitmap.getContext('2d')!
  pen.translate(size / 2, size / 2)
  pen.scale(size / 340, size / 340)
  function slot(x: number, y: number, w: number, h: number, fill: string) {
    pen.fillStyle = fill
    pen.beginPath()
    pen.roundRect(x, y, w, h, Math.min(w, h) / 2)
    pen.fill()
  }

  function screw(x: number, y: number) {
    pen.save()
    pen.translate(x, y)
    slot(-3.8, -3.45, 7.6, 7.6, '#777')
    slot(-3.8, -3.8, 7.6, 7.6, '#070709')
    const light = pen.createLinearGradient(-1, -3, 1, 3)
    light.addColorStop(0, '#656569')
    light.addColorStop(0.6, '#18181a')
    light.addColorStop(1, '#37373a')
    pen.fillStyle = light
    pen.beginPath()
    pen.arc(0, 0, 3.1, 0, 2 * Math.PI)
    pen.fill()
    pen.fillStyle = '#020203'
    pen.beginPath()
    for (let i = 0; i < 6; i++)
      pen.lineTo(1.5 * Math.cos((i * Math.PI) / 3), 1.5 * Math.sin((i * Math.PI) / 3))
    pen.fill()
    pen.restore()
  }

  screw(142, -138)
  screw(-142, 138)
  screw(-143, -55)
  screw(143, 55)

  pen.fillStyle = '#e4e4e3'
  pen.font = 'bold 10px Arial, sans-serif'
  pen.letterSpacing = '0.35px'
  pen.fillText('SS CODE HUB', -86, -110)
  slot(71, -118, 43, 10, '#777')
  slot(71, -119, 43, 10, '#09090a')
  slot(74, -117, 37, 5.5, '#fb4a0b')
  slot(75, -116.5, 35, 3.9, '#ff681f')
  for (let i = 0; i < 15; i++) {
    slot(-99 + i * 4, 96, 2.3, 36, '#555557')
    slot(-99 + i * 4, 95, 2.3, 36, '#0c0c0d')
    slot(-99 + i * 4, 95, 1.5, 34, '#000')
  }
  return bitmap
}

let cachedMesh: ReturnType<typeof makeAssembly> | undefined
let cachedStamp: HTMLCanvasElement | undefined

export function createRenderer(canvas: HTMLCanvasElement, accelerated = false) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: accelerated,
  })
  if (!gl) return null
  // Software OpenGL can take seconds to draw the finely ribbed silhouette.
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  if (
    accelerated &&
    info &&
    /SwiftShader|llvmpipe|Software Renderer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
  )
    return null

  const program = gl.createProgram()!
  function compile(context: WebGLRenderingContext, type: number, source: string) {
    const shader = context.createShader(type)!
    context.shaderSource(shader, source)
    context.compileShader(shader)
    if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
      throw new Error(context.getShaderInfoLog(shader) || 'Shader compilation failed')
    }
    context.attachShader(program, shader)
    context.deleteShader(shader)
  }
  compile(gl, gl.VERTEX_SHADER, vertexSource)
  compile(gl, gl.FRAGMENT_SHADER, fragmentSource)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)

  const mesh = (cachedMesh ??= makeAssembly())
  const attributes = gl.createBuffer()
  const elements = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, attributes)
  gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW)
  for (const [offset, name] of ['position', 'normal', 'surface'].entries()) {
    const id = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(id)
    gl.vertexAttribPointer(id, 3, gl.FLOAT, false, 36, offset * 12)
  }

  const decal = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, decal)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, (cachedStamp ??= etchings()))
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.CULL_FACE)
  const view = mat4.create()
  const projection = mat4.create()
  const mvp = mat4.create()
  const pt = vec4.create()
  const viewLoc = gl.getUniformLocation(program, 'view')
  const projLoc = gl.getUniformLocation(program, 'projection')
  const spreadLoc = gl.getUniformLocation(program, 'separation')
  const focusLoc = gl.getUniformLocation(program, 'layerFocus')
  const anyFocusLoc = gl.getUniformLocation(program, 'anyFocus')
  const anchors: Anchor[] = [
    { x: 0.5, y: 0.5, visible: false },
    { x: 0.5, y: 0.5, visible: false },
    { x: 0.5, y: 0.5, visible: false },
    { x: 0.5, y: 0.5, visible: false },
  ]

  return {
    draw(
      yaw: number,
      pitch: number,
      tilt: number,
      spread: number,
      scale = 1,
      focus: LayerFocus = [0, 0, 0, 0],
      anyFocus = 0,
    ): Anchor[] {
      const ratio = canvas.width / canvas.height
      const size = (4.9 / scale) * (1 + spread * 0.37)
      const distance = 13
      const sep = spread * 0.88
      mat4.perspective(projection, 2 * Math.atan(size / (2 * distance)), ratio, 2, 20)
      mat4.identity(view)
      mat4.translate(view, view, [0, 0, -distance])
      mat4.rotateZ(view, view, tilt)
      mat4.rotateX(view, view, pitch)
      mat4.rotateY(view, view, yaw)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniformMatrix4fv(viewLoc, false, view)
      gl.uniformMatrix4fv(projLoc, false, projection)
      gl.uniform1f(spreadLoc, sep)
      gl.uniform4f(focusLoc, focus[0], focus[1], focus[2], focus[3])
      gl.uniform1f(anyFocusLoc, anyFocus)
      gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0)

      mat4.multiply(mvp, projection, view)
      for (let i = 0; i < 4; i++) {
        const z = LAYER_Z[i] + sep * (i - 1.5)
        const y = 1.54 + focus[i] * 0.24
        vec4.set(pt, 0.22, y, z, 1)
        vec4.transformMat4(pt, pt, mvp)
        const w = pt[3] || 1
        anchors[i].x = (pt[0] / w) * 0.5 + 0.5
        anchors[i].y = 0.5 - (pt[1] / w) * 0.5
        anchors[i].visible = spread > 0.42
      }
      return anchors
    },
    destroy() {
      gl.deleteTexture(decal)
      gl.deleteProgram(program)
      gl.deleteBuffer(attributes)
      gl.deleteBuffer(elements)
    },
  }
}
