import type { Lens } from './camera.ts';
import { floatsPerParticle, parseColor, type SkyParticles } from './particles.ts';

const vertexShader = `#version 300 es
layout(location = 0) in vec2 corner;
layout(location = 1) in vec3 position;
layout(location = 2) in float size;
layout(location = 3) in vec4 color;
layout(location = 4) in float phase;

uniform vec3 eye, right, up, forward;
uniform vec2 canvasSize, center;
uniform float focal, time, twinkle, pixelRatio;

out vec2 offset;
out vec4 tint;

void main() {
  vec3 fromEye = position - eye;
  float depth = dot(fromEye, forward);
  if (depth < 0.05) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  float pixelsPerUnit = focal / depth;
  float radius = size * pixelsPerUnit;

  // Anything smaller than a pixel is drawn as one, but dimmer, so distant stars don't flicker.
  float smallest = 0.9 / pixelRatio;
  float dimming = min(1.0, radius / smallest);
  float shimmer = 1.0 - twinkle * 0.35 * (0.5 + 0.5 * sin(time * (0.6 + phase * 1.8) + phase * 40.0));
  float nearFade = smoothstep(size * 0.6, size * 2.5, depth);

  vec2 middle = center + vec2(dot(fromEye, right), -dot(fromEye, up)) * pixelsPerUnit;
  vec2 pixel = middle + corner * max(radius, smallest);
  gl_Position = vec4(pixel.x / canvasSize.x * 2.0 - 1.0, 1.0 - pixel.y / canvasSize.y * 2.0, 0.0, 1.0);
  offset = corner;
  tint = vec4(color.rgb, color.a * dimming * shimmer * nearFade);
}`;

const fragmentShader = `#version 300 es
precision mediump float;
in vec2 offset;
in vec4 tint;
out vec4 result;

void main() {
  float fromMiddle = dot(offset, offset);
  if (fromMiddle > 1.0) discard;
  float falloff = (1.0 - fromMiddle) * exp(-3.0 * fromMiddle);
  float strength = tint.a * falloff;
  result = vec4(tint.rgb * strength, strength);
}`;

/** The page's --space colour, so the sky has no visible edge. */
const spaceColor = parseColor('#090a12');

const uniformNames = [
  'eye',
  'right',
  'up',
  'forward',
  'canvasSize',
  'center',
  'focal',
  'time',
  'twinkle',
  'pixelRatio',
] as const;

export interface SkyFrame {
  lens: Lens;
  /** Canvas size in CSS pixels. */
  width: number;
  height: number;
  pixelRatio: number;
  seconds: number;
  twinkles: boolean;
}

export interface SkyRenderer {
  draw: (frame: SkyFrame) => void;
}

/**
 * Draws the sky with WebGL 2, or returns null when the browser can't. The map still works
 * without it: the stars you can visit are ordinary elements on top of this canvas.
 */
export function createSkyRenderer(
  canvas: HTMLCanvasElement,
  particles: SkyParticles,
): SkyRenderer | null {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) return null;
  const program = linkProgram(gl);
  if (!program) return null;

  const uniforms = Object.fromEntries(
    uniformNames.map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Record<(typeof uniformNames)[number], WebGLUniformLocation | null>;

  const corners = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const haze = createLayer(gl, corners, particles.haze);
  const dust = createLayer(gl, corners, particles.dust);
  const stars = createLayer(gl, corners, particles.stars);

  function drawLayer(layer: Layer) {
    gl?.bindVertexArray(layer.attributes);
    gl?.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, layer.count);
  }

  return {
    draw({ lens, width, height, pixelRatio, seconds, twinkles }) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(...spaceColor, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniform3fv(uniforms.eye, [...lens.eye]);
      gl.uniform3fv(uniforms.right, [...lens.right]);
      gl.uniform3fv(uniforms.up, [...lens.up]);
      gl.uniform3fv(uniforms.forward, [...lens.forward]);
      gl.uniform2f(uniforms.canvasSize, width, height);
      gl.uniform2f(uniforms.center, lens.centerX, lens.centerY);
      gl.uniform1f(uniforms.focal, lens.focal);
      gl.uniform1f(uniforms.time, seconds);
      gl.uniform1f(uniforms.twinkle, twinkles ? 1 : 0);
      gl.uniform1f(uniforms.pixelRatio, pixelRatio);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      drawLayer(haze);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      drawLayer(dust);
      gl.blendFunc(gl.ONE, gl.ONE);
      drawLayer(stars);
    },
  };
}

interface Layer {
  attributes: WebGLVertexArrayObject;
  count: number;
}

function createLayer(gl: WebGL2RenderingContext, corners: WebGLBuffer, data: Float32Array): Layer {
  const attributes = gl.createVertexArray();
  gl.bindVertexArray(attributes);
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const bytesPerFloat = 4;
  let start = 0;
  // Matches the order `pack` writes: position, size, colour with opacity, twinkle phase.
  [3, 1, 4, 1].forEach((floats, index) => {
    const location = index + 1;
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(
      location,
      floats,
      gl.FLOAT,
      false,
      floatsPerParticle * bytesPerFloat,
      start * bytesPerFloat,
    );
    gl.vertexAttribDivisor(location, 1);
    start += floats;
  });
  return { attributes, count: data.length / floatsPerParticle };
}

function linkProgram(gl: WebGL2RenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  // A lost context also fails to link; that one isn't a bug worth reporting.
  if (!gl.isContextLost()) console.error('Sky shader failed:', gl.getProgramInfoLog(program));
  return null;
}
