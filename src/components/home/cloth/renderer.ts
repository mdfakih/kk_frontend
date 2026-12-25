import type { ClothColours } from './colours'
import { Embroidery } from './embroidery'
import { createBuffer, Program } from './gl'
import { fragmentShader, vertexShader } from './shaders'

/** Heart position in CSS pixels inside the canvas. */
export type ClothLayout = { width: number; height: number; heartX: number; heartY: number; heartSize: number; stacked: boolean }

const PITCH_PX = 12
const OVERSCAN = 1.3
const BEAT_SECONDS = 1.15
const INTRO_SECONDS = 1.7
/** The logo is sewn on while the last threads arrive. */
const SEWING_STARTS = 1.3
const SEWING_SECONDS = 1.6

/** Two short pushes, like a heartbeat: lub, dub. */
function beatShape(t: number): number {
  const push = (at: number, width: number) => Math.exp(-(((t - at) / width) ** 2))
  return push(0.12, 0.07) + 0.55 * push(0.36, 0.09)
}

/** True when the processor does the drawing: a missing driver, a remote desktop, an old office PC. */
function isSoftware(gl: WebGL2RenderingContext): boolean {
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)
}

export class ClothRenderer {
  /** False when the browser draws without a graphics chip, which is far too slow to animate. */
  readonly accelerated: boolean
  private readonly gl: WebGL2RenderingContext
  private readonly program: Program
  private logo?: Embroidery
  private sewFrom = Infinity
  private disposed = false
  private readonly shape: WebGLVertexArrayObject
  private readonly strip: WebGLBuffer
  private readonly threads: WebGLBuffer
  private stripVertices = 0
  private threadCount = 0
  private layout: ClothLayout = { width: 1, height: 1, heartX: 0, heartY: 0, heartSize: 1, stacked: false }
  private touch = { x: 0, y: 0, strength: 0, targetX: 0, targetY: 0, target: 0 }

  constructor(private readonly canvas: HTMLCanvasElement, private colours: ClothColours) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' })
    if (!gl) throw new Error('WebGL2 is not available')
    this.accelerated = !isSoftware(gl)
    this.gl = gl
    const shape = gl.createVertexArray()
    if (!shape) throw new Error('Could not set up WebGL')
    this.shape = shape
    this.strip = createBuffer(gl)
    this.threads = createBuffer(gl)
    this.program = new Program(gl, vertexShader, fragmentShader)
  }

  /** Compiles without blocking the page. Call before `draw`. */
  async ready(): Promise<void> {
    await this.program.ready()
    this.gl.enable(this.gl.DEPTH_TEST)
  }

  /** Comes after the cloth is on screen, so a slow phone does the two pieces of work apart. */
  async addLogo(markUrl: string): Promise<void> {
    const logo = new Embroidery(this.gl)
    try {
      await logo.ready(markUrl)
    } catch (error) {
      logo.dispose()
      throw error
    }
    if (this.disposed) logo.dispose()
    else this.logo = logo
  }

  setColours(colours: ClothColours) {
    this.colours = colours
  }

  resize(layout: ClothLayout, pixelRatio: number) {
    this.layout = layout
    this.canvas.width = Math.round(layout.width * pixelRatio)
    this.canvas.height = Math.round(layout.height * pixelRatio)
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    this.buildThreads()
  }

  moveTouch(x: number, y: number, active: boolean) {
    const [wx, wy] = this.toWorld(x, y)
    this.touch.targetX = wx
    this.touch.targetY = wy
    this.touch.target = active ? 1 : 0
  }

  /** `seconds` counts from the first frame; pass `still` to draw the finished cloth once. */
  draw(seconds: number, still = false) {
    const { gl, layout, touch, colours, program } = this
    touch.x += (touch.targetX - touch.x) * 0.12
    touch.y += (touch.targetY - touch.y) * 0.12
    touch.strength += (touch.target * 0.07 - touch.strength) * 0.06

    gl.clearColor(...colours.gap, 1)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    const prepare = (target: Program) => this.setSurface(target, seconds, still)

    program.use()
    prepare(program)
    program.set('uView', (layout.width / layout.height) * OVERSCAN, OVERSCAN)
    program.set('uIntro', still ? 1 : Math.min(seconds / INTRO_SECONDS, 1))
    program.set('uWarp', ...colours.warp)
    program.set('uWeft', ...colours.weft)
    program.set('uFigure', ...colours.figure)
    program.set('uCalm', ...colours.calm)
    if (layout.stacked) program.set('uCalmBox', 0.5, 0.72, 0.9, 1)
    else program.set('uCalmBox', 0.3, 0.66, 0.86, 0)
    gl.bindVertexArray(this.shape)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, this.stripVertices, this.threadCount)

    if (!this.logo) return
    if (this.sewFrom === Infinity) this.sewFrom = Math.max(seconds, SEWING_STARTS)
    const sewn = still ? 1 : Math.min(Math.max((seconds - this.sewFrom) / SEWING_SECONDS, 0), 1)
    this.logo.draw(prepare, colours, sewn)
  }

  dispose() {
    const { gl } = this
    this.disposed = true
    gl.deleteBuffer(this.strip)
    gl.deleteBuffer(this.threads)
    gl.deleteVertexArray(this.shape)
    this.program.dispose()
    this.logo?.dispose()
  }

  /** The moving surface, the same for the cloth and for the logo sewn onto it. */
  private setSurface(program: Program, seconds: number, still: boolean) {
    const { layout, touch } = this
    const cycle = seconds % BEAT_SECONDS
    const [x, y] = this.toWorld(layout.heartX, layout.heartY)
    const scale = (layout.heartSize / layout.height) * 1.75
    program.set('uAspect', layout.width / layout.height)
    program.set('uPitch', this.pitch())
    program.set('uTime', seconds)
    program.set('uBeat', still ? 0 : beatShape(cycle))
    program.set('uRing', still ? 9 : cycle)
    program.set('uHeart', x, y, scale, scale * 0.36)
    program.set('uTouch', touch.x, touch.y, touch.strength, 0.3)
  }

  private pitch() {
    return (PITCH_PX / this.layout.height) * 2
  }

  private toWorld(x: number, y: number): [number, number] {
    const { width, height } = this.layout
    return [((x / width) * 2 - 1) * (width / height), 1 - (y / height) * 2]
  }

  private buildThreads() {
    const { gl } = this
    const aspect = this.layout.width / this.layout.height
    const warp = Math.ceil((aspect * OVERSCAN * 2) / this.pitch())
    const weft = Math.ceil((OVERSCAN * 2) / this.pitch())
    const segments = Math.min(Math.max(warp, weft) * 4, 900)

    const strip = new Float32Array((segments + 1) * 4)
    for (let i = 0; i <= segments; i++) strip.set([i / segments, -1, i / segments, 1], i * 4)
    const threads = new Float32Array((warp + weft) * 3)
    for (let i = 0; i < warp; i++) threads.set([i, warp, 0], i * 3)
    for (let i = 0; i < weft; i++) threads.set([i, weft, 1], (warp + i) * 3)

    gl.bindVertexArray(this.shape)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.strip)
    gl.bufferData(gl.ARRAY_BUFFER, strip, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.threads)
    gl.bufferData(gl.ARRAY_BUFFER, threads, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0)
    gl.vertexAttribDivisor(1, 1)

    this.stripVertices = (segments + 1) * 2
    this.threadCount = warp + weft
  }
}
