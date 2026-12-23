import type { Galaxy } from '../galaxies.ts';
import { dot, subtract } from '../vec3.ts';
import { hashString } from '../../random.ts';
import {
  bindTexture,
  createProgram,
  createTarget,
  drawFullScreen,
  drawInto,
  fullScreenVertex,
} from './gl.ts';
import { lensGlsl, lensUniformNames, setLens, type View } from './lensUniforms.ts';
import { noiseGlsl } from './noise.ts';
import { innerReach, parseColor } from './particles.ts';
import type { Orientation } from './orientation.ts';

/** The picture reaches a little past the galaxy's radius, so its edge can fade to nothing. */
const pictureReach = 1.15;
const sliceCount = 7;

/**
 * Paints one galaxy seen from above: colour in rgb, dust in alpha. The spiral is the same
 * curve `discPoint` scatters stars along, so gas and stars line up.
 */
const paintFragment = `
in vec2 uv;
out vec4 result;
uniform vec3 core, disc, nursery;
uniform float arms, twist, seed, isRing;
${noiseGlsl}
void main() {
  vec2 place = (uv * 2.0 - 1.0) * ${pictureReach.toFixed(2)};
  float reach = length(place);
  float winding = twist * log(max(reach, ${innerReach.toFixed(2)}) / ${innerReach.toFixed(2)});
  float angle = atan(place.x, place.y) - winding;
  // Noise sampled where the arms are straight comes out stretched along them, like real gas.
  vec2 unwound = reach * vec2(sin(angle), cos(angle));

  float bend = fbm(vec3(unwound * 3.0, seed)) - 0.5;
  float phase = arms * angle + bend * 3.2;
  float arm = pow(0.5 + 0.5 * cos(phase), 2.4);
  float lane = pow(0.5 + 0.5 * cos(phase + arms * 0.2), 5.0);
  float clouds = smoothstep(0.36, 0.70, fbm(vec3(unwound * 9.0 + bend * 2.0, seed + 5.0)));
  float wisps = smoothstep(0.40, 0.66, fbm(vec3(unwound * 26.0, seed + 7.0)));
  float threads = 1.0 - abs(2.0 * fbm(vec3(unwound * 10.0 + bend * 5.0, seed + 11.0)) - 1.0);
  float edge = 1.0 - smoothstep(0.72, 1.08, reach + bend * 0.25);
  float glow = exp(-reach * 2.1) * edge;

  if (isRing > 0.5) {
    float fromRing = (reach - 0.78 + bend * 0.1) / 0.1;
    arm = exp(-fromRing * fromRing);
    lane = exp(-pow((reach - 0.66 + bend * 0.12) / 0.06, 2.0));
    glow = max(0.42 * arm, 0.05 * exp(-reach * 2.0));
  }

  // Old amber stars in the middle, young blue ones along the arms.
  float outness = smoothstep(0.08, 0.5, reach);
  vec3 old = core * core * vec3(1.0, 0.86, 0.68);
  vec3 young = pow(disc, vec3(1.6)) * vec3(0.84, 0.93, 1.08);
  float gas = clouds * (0.35 + 0.9 * wisps);
  vec3 light = mix(old, young, outness) * glow * (0.12 + 1.5 * arm * (0.12 + gas));

  float knots = smoothstep(0.52, 0.84, fbm(vec3(place * 26.0 + bend * 4.0, seed + 23.0)));
  light += mix(nursery, vec3(1.0), 0.45 * knots) * nursery * knots * arm * arm * smoothstep(0.2, 0.42, reach) * edge * 0.85;

  // Thick along the inside of each arm, with thin threads reaching across it.
  float filaments = smoothstep(0.78, 0.97, threads);
  float dust = max(lane * smoothstep(0.55, 0.9, threads), 0.6 * filaments * arm);
  dust *= smoothstep(0.05, 0.16, reach) * edge;
  result = vec4(sqrt(clamp(light, 0.0, 1.0)), dust);
}`;

const sliceVertex = `
${lensGlsl}
uniform vec3 galaxyCenter;
uniform mat3 orientation;
uniform float radius, height;
out vec2 spot;
out float depth;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  spot = corner * 0.5 + 0.5;
  vec3 local = vec3(corner.x * ${pictureReach.toFixed(2)}, height, corner.y * ${pictureReach.toFixed(2)}) * radius;
  vec3 fromEye = galaxyCenter + orientation * local - eye;
  depth = dot(fromEye, forward);
  vec2 onScreen = vec2(dot(fromEye, right), -dot(fromEye, up)) * focal;
  // Same as toClip, but left undivided so the picture keeps its perspective.
  vec2 clip = (center / canvasSize * 2.0 - 1.0) * depth + onScreen / canvasSize * 2.0;
  gl_Position = vec4(clip.x, -clip.y, depth - 0.1, depth);
}`;

const sliceFragment = `
${noiseGlsl}
in vec2 spot;
in float depth;
out vec4 result;
uniform sampler2D picture;
uniform float radius, layer, energy;
void main() {
  vec4 stored = texture(picture, spot);
  vec3 light = stored.rgb * stored.rgb;
  // Up close the picture runs out of detail, so finer clouds fade in on top of it.
  float closeness = smoothstep(radius * 1.3, radius * 0.5, depth);
  if (closeness > 0.0) {
    float fine = 0.6 * noise(vec3(spot * 190.0, layer)) + 0.4 * noise(vec3(spot * 430.0, layer));
    light *= mix(1.0, smoothstep(0.15, 0.8, fine) * 1.7, closeness * 0.75);
  }
  float brightest = max(light.r, max(light.g, light.b));
  // Only the thickest clouds reach the top and bottom slices, which gives the disc its depth.
  float isThickEnough = smoothstep(abs(layer) * 0.16, abs(layer) * 0.16 + 0.12, brightest);
  float nearFade = smoothstep(0.0, radius * 0.3, depth);
  float weight = exp(-2.0 * layer * layer) * nearFade;
  vec3 color = mix(vec3(dot(light, vec3(0.3, 0.6, 0.1))), light, min(1.0, 0.35 + energy * 0.65));
  float dust = stored.a * weight * nearFade * 0.42;
  result = vec4(color * isThickEnough * weight * energy * 0.85, dust);
}`;

export interface DiscPass {
  draw: (view: View, galaxy: Galaxy, orientation: Orientation, energy: number) => void;
}

/** The gas and dust of each galaxy: one detailed picture, drawn as a stack of thin slices. */
export function createDiscPass(gl: WebGL2RenderingContext, galaxies: readonly Galaxy[]): DiscPass {
  const pictures = paintGalaxies(gl, galaxies);
  const program = createProgram(gl, { vertex: sliceVertex, fragment: sliceFragment }, [
    ...lensUniformNames,
    'galaxyCenter',
    'orientation',
    'radius',
    'height',
    'layer',
    'energy',
    'picture',
  ]);
  const { uniforms } = program;

  return {
    draw(view, galaxy, orientation, energy) {
      const picture = pictures.get(galaxy.id);
      if (!picture) return;
      gl.useProgram(program.handle);
      setLens(gl, program, view);
      gl.uniform3fv(uniforms.galaxyCenter, [...galaxy.center]);
      gl.uniformMatrix3fv(uniforms.orientation, false, [...orientation.flat()]);
      gl.uniform1f(uniforms.radius, galaxy.radius);
      gl.uniform1f(uniforms.energy, energy);
      bindTexture(gl, 0, picture);
      gl.uniform1i(uniforms.picture, 0);
      gl.bindVertexArray(null);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      // Dust hides what's behind it, so the slice farthest from the camera goes first.
      const isSeenFromAbove = dot(subtract(view.lens.eye, galaxy.center), orientation[1]) > 0;
      for (let index = 0; index < sliceCount; index++) {
        const fromBottom = (index / (sliceCount - 1)) * 2 - 1;
        const layer = isSeenFromAbove ? fromBottom : -fromBottom;
        gl.uniform1f(uniforms.layer, layer);
        gl.uniform1f(uniforms.height, layer * 0.014);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    },
  };
}

function paintGalaxies(gl: WebGL2RenderingContext, galaxies: readonly Galaxy[]) {
  const painter = createProgram(gl, { vertex: fullScreenVertex, fragment: paintFragment }, [
    'core',
    'disc',
    'nursery',
    'arms',
    'twist',
    'seed',
    'isRing',
  ]);
  const { uniforms } = painter;
  const sharpen = gl.getExtension('EXT_texture_filter_anisotropic');
  gl.disable(gl.BLEND);

  const pictures = new Map<string, WebGLTexture>();
  for (const { id, look, radius } of galaxies) {
    // An elliptical galaxy is a smooth ball of old stars with no gas to paint.
    if (look.shape === 'elliptical') continue;
    const size = radius > 7 ? 1024 : 512;
    const target = createTarget(gl, { width: size, height: size, isHalfFloat: false });
    drawInto(gl, target);
    gl.useProgram(painter.handle);
    gl.uniform3fv(uniforms.core, [...parseColor(look.core)]);
    gl.uniform3fv(uniforms.disc, [...parseColor(look.disc)]);
    gl.uniform3fv(uniforms.nursery, [...parseColor(look.nursery)]);
    gl.uniform1f(uniforms.arms, look.arms);
    gl.uniform1f(uniforms.twist, look.twist);
    gl.uniform1f(uniforms.seed, hashString(id) % 97);
    gl.uniform1f(uniforms.isRing, look.shape === 'ring' ? 1 : 0);
    drawFullScreen(gl);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (sharpen) gl.texParameteri(gl.TEXTURE_2D, sharpen.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    gl.deleteFramebuffer(target.framebuffer);
    pictures.set(id, target.texture);
  }
  gl.deleteProgram(painter.handle);
  return pictures;
}
