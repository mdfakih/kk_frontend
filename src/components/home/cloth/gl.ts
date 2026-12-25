const COMPILE_POLL_MS = 16
const pause = () => new Promise((resolve) => setTimeout(resolve, COMPILE_POLL_MS))

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('Could not create shader')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

/** One linked pair of shaders with its uniform locations looked up once. */
export class Program {
  private readonly handle: WebGLProgram
  private readonly uniforms = new Map<string, WebGLUniformLocation | null>()
  private disposed = false

  constructor(private readonly gl: WebGL2RenderingContext, vertex: string, fragment: string) {
    const program = gl.createProgram()
    if (!program) throw new Error('Could not create program')
    const shaders = [compile(gl, gl.VERTEX_SHADER, vertex), compile(gl, gl.FRAGMENT_SHADER, fragment)]
    shaders.forEach((shader) => gl.attachShader(program, shader))
    gl.linkProgram(program)
    // Marked for deletion now, freed together with the program.
    shaders.forEach((shader) => gl.deleteShader(shader))
    this.handle = program
  }

  /**
   * Waits until the graphics driver has compiled the shaders. Asking for the result too early makes
   * the page freeze until it is done, up to half a second on a first visit. Call before `use`.
   */
  async ready(): Promise<void> {
    const { gl, handle } = this
    const parallel = gl.getExtension('KHR_parallel_shader_compile')
    while (!this.disposed && parallel && !gl.isContextLost() && !gl.getProgramParameter(handle, parallel.COMPLETION_STATUS_KHR)) {
      await pause()
    }
    if (this.disposed) throw new Error('Left before the shaders were ready')
    if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
      const reasons = (gl.getAttachedShaders(handle) ?? []).map((shader) => gl.getShaderInfoLog(shader))
      throw new Error([gl.getProgramInfoLog(handle), ...reasons].filter(Boolean).join('\n') || 'Shaders failed')
    }
  }

  use() {
    this.gl.useProgram(this.handle)
  }

  set(name: string, ...values: number[]) {
    if (!this.uniforms.has(name)) this.uniforms.set(name, this.gl.getUniformLocation(this.handle, name))
    const at = this.uniforms.get(name) ?? null
    if (values.length === 1) this.gl.uniform1f(at, values[0])
    else if (values.length === 2) this.gl.uniform2fv(at, values)
    else if (values.length === 3) this.gl.uniform3fv(at, values)
    else this.gl.uniform4fv(at, values)
  }

  dispose() {
    this.disposed = true
    this.gl.deleteProgram(this.handle)
  }
}

export function createBuffer(gl: WebGL2RenderingContext): WebGLBuffer {
  const buffer = gl.createBuffer()
  if (!buffer) throw new Error('Could not create buffer')
  return buffer
}
