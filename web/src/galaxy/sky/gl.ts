/** A compiled shader pair and the locations of its uniforms. */
export interface Program<Name extends string> {
  handle: WebGLProgram;
  uniforms: Record<Name, WebGLUniformLocation | null>;
}

/** Thrown when the browser can't build part of the sky, which the map can live without. */
export class SkyUnavailableError extends Error {}

export function createProgram<Name extends string>(
  gl: WebGL2RenderingContext,
  sources: { vertex: string; fragment: string },
  uniformNames: readonly Name[],
): Program<Name> {
  const handle = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, sources.vertex],
    [gl.FRAGMENT_SHADER, sources.fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new SkyUnavailableError('No shader could be created');
    gl.shaderSource(shader, `#version 300 es\nprecision highp float;\n${source}`);
    gl.compileShader(shader);
    gl.attachShader(handle, shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      throw new SkyUnavailableError(gl.getShaderInfoLog(shader) ?? 'Shader failed to compile');
    }
  }
  gl.linkProgram(handle);
  if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
    throw new SkyUnavailableError(gl.getProgramInfoLog(handle) ?? 'Shader failed to link');
  }
  const uniforms = Object.fromEntries(
    uniformNames.map((name) => [name, gl.getUniformLocation(handle, name)]),
  ) as Program<Name>['uniforms'];
  return { handle, uniforms };
}

/** An image that can be drawn into and then read by a later pass. */
export interface RenderTarget {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
}

interface TargetOptions {
  width: number;
  height: number;
  /** Half floats keep light brighter than white, so bloom knows how bright it really was. */
  isHalfFloat: boolean;
}

export function createTarget(
  gl: WebGL2RenderingContext,
  { width, height, isHalfFloat }: TargetOptions,
): RenderTarget {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    isHalfFloat ? gl.RGBA16F : gl.RGBA8,
    width,
    height,
    0,
    gl.RGBA,
    isHalfFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
    null,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  return { texture, framebuffer, width, height };
}

export function deleteTarget(gl: WebGL2RenderingContext, target: RenderTarget) {
  gl.deleteFramebuffer(target.framebuffer);
  gl.deleteTexture(target.texture);
}

export function drawInto(gl: WebGL2RenderingContext, target: RenderTarget) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
  gl.viewport(0, 0, target.width, target.height);
}

export function bindTexture(gl: WebGL2RenderingContext, unit: number, texture: WebGLTexture) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
}

/** One triangle that covers the whole target. Needs no buffers. */
export const fullScreenVertex = `
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID == 1 ? 2.0 : 0.0, gl_VertexID == 2 ? 2.0 : 0.0);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`;

export function drawFullScreen(gl: WebGL2RenderingContext) {
  gl.bindVertexArray(null);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
