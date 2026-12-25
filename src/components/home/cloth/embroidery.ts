import { createBuffer, Program } from './gl'
import { patchFragmentShader, patchVertexShader } from './shaders'
import type { Rgb } from './colours'

/** Centre and half size of the logo, in units of the heart. */
const PLACE = [-0.088, 0.02, 0.29, 0.354] as const
const COLUMNS = 36
const ROWS = 44

export type Threads = { dark: Rgb; accent: Rgb }

/** Two triangles per cell, so the logo can follow the curve of the heart. */
function gridCorners(): Float32Array {
  const corners = [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]
  const cells = Array.from({ length: COLUMNS * ROWS }, (_, i) => [i % COLUMNS, Math.floor(i / COLUMNS)])
  return new Float32Array(cells.flatMap(([x, y]) => corners.flatMap(([dx, dy]) => [(x + dx) / COLUMNS, (y + dy) / ROWS])))
}

/** The hospital's logo, sewn onto the heart in satin stitch. */
export class Embroidery {
  private readonly program: Program
  private readonly corners: WebGLBuffer
  private readonly shape: WebGLVertexArrayObject
  private readonly texture: WebGLTexture
  private loaded = false

  constructor(private readonly gl: WebGL2RenderingContext) {
    this.program = new Program(gl, patchVertexShader, patchFragmentShader)
    this.corners = createBuffer(gl)
    const [shape, texture] = [gl.createVertexArray(), gl.createTexture()]
    if (!shape || !texture) throw new Error('Could not set up the embroidery')
    this.shape = shape
    this.texture = texture
    gl.bindVertexArray(shape)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.corners)
    gl.bufferData(gl.ARRAY_BUFFER, gridCorners(), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.bindVertexArray(null)
  }

  /** The heart is complete without its logo, so a missing picture is not an error. */
  async ready(markUrl: string): Promise<void> {
    const picture = new Image()
    picture.src = markUrl
    const [found] = await Promise.all([picture.decode().then(() => true, () => false), this.program.ready()])
    if (!found) return
    const { gl } = this
    gl.bindTexture(gl.TEXTURE_2D, this.texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    this.loaded = true
  }

  /** `prepare` sets the uniforms this program shares with the cloth. */
  draw(prepare: (program: Program) => void, threads: Threads, sewn: number) {
    if (!this.loaded || sewn <= 0) return
    const { gl, program } = this
    program.use()
    prepare(program)
    program.set('uPatch', ...PLACE)
    program.set('uDark', ...threads.dark)
    program.set('uAccent', ...threads.accent)
    program.set('uSewn', sewn)
    gl.bindTexture(gl.TEXTURE_2D, this.texture)
    gl.bindVertexArray(this.shape)
    gl.disable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.drawArrays(gl.TRIANGLES, 0, COLUMNS * ROWS * 6)
    gl.disable(gl.BLEND)
    gl.enable(gl.DEPTH_TEST)
    gl.bindVertexArray(null)
  }

  dispose() {
    this.gl.deleteTexture(this.texture)
    this.gl.deleteBuffer(this.corners)
    this.gl.deleteVertexArray(this.shape)
    this.program.dispose()
  }
}
