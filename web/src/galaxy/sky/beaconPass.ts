import type { Vec3 } from '../vec3.ts';
import { createProgram } from './gl.ts';
import { lensGlsl, lensUniformNames, setLens, type View } from './lensUniforms.ts';

/** A star the player can visit. Solved ones blaze, the rest smoulder. */
export interface Beacon {
  id: string;
  galaxyId: string;
  position: Vec3;
  color: Vec3;
  /** Size next to an ordinary star's. */
  magnitude: number;
  isLit: boolean;
}

const vertex = `
${lensGlsl}
uniform vec3 position;
uniform float size, smallest, largest;
out vec2 offset;
void main() {
  offset = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  vec3 fromEye = position - eye;
  float depth = dot(fromEye, forward);
  if (depth < 0.05) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  float pixelsPerUnit = focal / depth;
  vec2 middle = center + vec2(dot(fromEye, right), -dot(fromEye, up)) * pixelsPerUnit;
  float radius = clamp(size * pixelsPerUnit, smallest, largest);
  gl_Position = vec4(toClip(middle + offset * radius), 0.0, 1.0);
}`;

const fragment = `
in vec2 offset;
out vec4 result;
uniform vec3 color;
uniform float strength, spikes, burst;

float ray(vec2 at) {
  return exp(-abs(at.y) * 70.0) * pow(max(0.0, 1.0 - abs(at.x)), 3.0);
}

void main() {
  float reach = length(offset);
  if (reach > 1.0) discard;
  float edge = 1.0 - smoothstep(0.7, 1.0, reach);
  float heart = exp(-reach * reach * 260.0);
  float halo = 0.10 * exp(-reach * 7.0);
  vec2 slanted = vec2(offset.x + offset.y, offset.y - offset.x) * 0.7071;
  float flare = ray(offset) + ray(offset.yx) + 0.35 * (ray(slanted * 1.8) + ray(slanted.yx * 1.8));
  vec3 light = mix(color, vec3(1.0), heart * 0.8) * (heart * 5.0 + halo * 2.0 + flare * spikes);

  // A ring of light racing outwards, as a star is lit for the first time.
  if (burst >= 0.0) {
    float spread = 1.0 - pow(1.0 - burst, 3.0);
    float fade = (1.0 - burst) * (1.0 - burst);
    float width = 0.012 + 0.03 * spread;
    float ring = exp(-pow((reach - spread * 0.9) / width, 2.0));
    float flash = exp(-reach * 13.0) * (3.0 + 9.0 * smoothstep(0.2, 0.0, burst));
    light += (color * ring * 1.1 + mix(color, vec3(1.0), 0.6) * flash) * fade;
  }
  result = vec4(light * strength * edge, 0.0);
}`;

const burstSeconds = 2.4;

/** Draws the stars that stand for Levels, with the flare a telescope gives a bright star. */
export function createBeaconPass(gl: WebGL2RenderingContext) {
  const program = createProgram(gl, { vertex, fragment }, [
    ...lensUniformNames,
    'position',
    'size',
    'smallest',
    'largest',
    'color',
    'strength',
    'spikes',
    'burst',
  ]);
  const { uniforms } = program;

  function drawOne(
    beacon: Beacon,
    look: { size: number; strength: number; spikes: number; burst: number; smallest: number },
  ) {
    const smallest = look.smallest * beacon.magnitude;
    gl.uniform3fv(uniforms.position, [...beacon.position]);
    gl.uniform3fv(uniforms.color, [...beacon.color]);
    gl.uniform1f(uniforms.size, look.size * beacon.magnitude);
    gl.uniform1f(uniforms.smallest, smallest);
    gl.uniform1f(uniforms.largest, Math.max(smallest, 700));
    gl.uniform1f(uniforms.strength, look.strength);
    gl.uniform1f(uniforms.spikes, look.spikes);
    gl.uniform1f(uniforms.burst, look.burst);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  return {
    /** `ignition` is the star being lit right now and how many seconds ago that began. */
    draw(view: View, beacons: readonly Beacon[], ignition: { id: string; seconds: number } | null) {
      gl.useProgram(program.handle);
      setLens(gl, program, view);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindVertexArray(null);
      for (const beacon of beacons) {
        const igniting = ignition?.id === beacon.id ? ignition.seconds / burstSeconds : 1;
        // Until its moment comes, a star about to be lit still looks unlit.
        const isLit = beacon.isLit && igniting >= 0;
        drawOne(
          beacon,
          isLit
            ? { size: 2.6, strength: 1.6, spikes: 1, burst: -1, smallest: 26 }
            : { size: 1.7, strength: 0.95, spikes: 0.35, burst: -1, smallest: 16 },
        );
        if (igniting >= 0 && igniting < 1) {
          drawOne(beacon, { size: 5, strength: 1.2, spikes: 0.5, burst: igniting, smallest: 160 });
        }
      }
    },
  };
}
