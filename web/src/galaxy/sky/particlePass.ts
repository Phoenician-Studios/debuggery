import type { Vec3 } from '../vec3.ts';
import type { Lens } from '../camera.ts';
import { createProgram } from './gl.ts';
import { lensGlsl, lensUniformNames, setLens, type View } from './lensUniforms.ts';
import type { Orientation } from './orientation.ts';
import { floatsPerParticle } from './particles.ts';

const vertex = `
layout(location = 0) in vec3 position;
layout(location = 1) in float size;
layout(location = 2) in vec4 color;
layout(location = 3) in float phase;
${lensGlsl}
uniform vec3 galaxyCenter;
uniform mat3 orientation;
uniform vec3 lastEye, lastRight, lastUp, lastForward;
uniform float time, twinkle, pixelRatio, energy, shutter;

out vec2 offset;
out vec4 tint;

void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  vec3 inSpace = galaxyCenter + orientation * position;
  vec3 fromEye = inSpace - eye;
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
  // Close to the camera a star is still a point of light, not a ball. Haze has no such limit.
  float largest = size > 0.3 ? 1e5 : 5.0;
  radius = clamp(radius, smallest, largest);
  vec2 middle = center + vec2(dot(fromEye, right), -dot(fromEye, up)) * pixelsPerUnit;

  // In flight, stars smear along the path they took since the last frame, as on film.
  vec2 along = vec2(1.0, 0.0);
  float smear = 0.0;
  vec3 fromLastEye = inSpace - lastEye;
  float lastDepth = dot(fromLastEye, lastForward);
  if (shutter > 0.0 && lastDepth > 0.05 && radius < 12.0) {
    vec2 last = center + vec2(dot(fromLastEye, lastRight), -dot(fromLastEye, lastUp)) * focal / lastDepth;
    vec2 path = (middle - last) * shutter;
    float travelled = length(path);
    if (travelled > 0.5) {
      along = path / travelled;
      smear = min(travelled, 160.0) * 0.5;
    }
  }
  vec2 across = vec2(-along.y, along.x);
  vec2 pixel = middle + along * corner.x * (radius + smear) + across * corner.y * radius;
  gl_Position = vec4(toClip(pixel), 0.0, 1.0);
  offset = corner;
  // The same light spread over a longer streak is fainter, though less than it should be.
  float spread = pow(radius / (radius + smear), 0.55);
  vec3 shown = mix(vec3(dot(color.rgb, vec3(0.3, 0.6, 0.1))), color.rgb, min(1.0, 0.35 + energy * 0.65));
  tint = vec4(shown, color.a * dimming * shimmer * nearFade * spread * energy);
}`;

const fragment = `
in vec2 offset;
in vec4 tint;
out vec4 result;
void main() {
  float fromMiddle = dot(offset, offset);
  if (fromMiddle > 1.0) discard;
  float strength = tint.a * (1.0 - fromMiddle) * exp(-3.0 * fromMiddle);
  result = vec4(tint.rgb * strength, 0.0);
}`;

/** What's the same for every particle in a frame. */
export interface ParticleFrame extends View {
  lastLens: Lens;
  seconds: number;
  twinkles: boolean;
  pixelRatio: number;
  /** How long the shutter stays open, in frames. 0 draws every star as a dot. */
  shutter: number;
}

/** Where a layer of particles sits, and how brightly it shines. */
export interface Placement {
  center: Vec3;
  orientation: Orientation;
  energy: number;
}

export interface ParticleLayer {
  attributes: WebGLVertexArrayObject;
  count: number;
}

/** Glowing points that add their light to whatever is behind them. */
export function createParticlePass(gl: WebGL2RenderingContext) {
  const program = createProgram(gl, { vertex, fragment }, [
    ...lensUniformNames,
    'galaxyCenter',
    'orientation',
    'lastEye',
    'lastRight',
    'lastUp',
    'lastForward',
    'time',
    'twinkle',
    'pixelRatio',
    'energy',
    'shutter',
  ]);
  const { uniforms } = program;

  return {
    createLayer: (data: Float32Array) => createLayer(gl, data),

    begin(frame: ParticleFrame) {
      gl.useProgram(program.handle);
      setLens(gl, program, frame);
      gl.uniform3fv(uniforms.lastEye, [...frame.lastLens.eye]);
      gl.uniform3fv(uniforms.lastRight, [...frame.lastLens.right]);
      gl.uniform3fv(uniforms.lastUp, [...frame.lastLens.up]);
      gl.uniform3fv(uniforms.lastForward, [...frame.lastLens.forward]);
      gl.uniform1f(uniforms.time, frame.seconds);
      gl.uniform1f(uniforms.twinkle, frame.twinkles ? 1 : 0);
      gl.uniform1f(uniforms.pixelRatio, frame.pixelRatio);
      gl.uniform1f(uniforms.shutter, frame.shutter);
      gl.blendFunc(gl.ONE, gl.ONE);
    },

    /** Draws one layer. Call `begin` first. */
    draw(layer: ParticleLayer, { center, orientation, energy }: Placement) {
      gl.uniform3fv(uniforms.galaxyCenter, [...center]);
      gl.uniformMatrix3fv(uniforms.orientation, false, [...orientation.flat()]);
      gl.uniform1f(uniforms.energy, energy);
      gl.bindVertexArray(layer.attributes);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, layer.count);
    },
  };
}

function createLayer(gl: WebGL2RenderingContext, data: Float32Array): ParticleLayer {
  const attributes = gl.createVertexArray();
  gl.bindVertexArray(attributes);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const bytesPerFloat = 4;
  const stride = floatsPerParticle * bytesPerFloat;
  let start = 0;
  // Matches the order `pack` writes: position, size, colour with opacity, twinkle phase.
  [3, 1, 4, 1].forEach((floats, location) => {
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, floats, gl.FLOAT, false, stride, start * bytesPerFloat);
    gl.vertexAttribDivisor(location, 1);
    start += floats;
  });
  return { attributes, count: data.length / floatsPerParticle };
}
