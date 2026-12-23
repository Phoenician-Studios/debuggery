import type { Lens } from '../camera.ts';
import type { Program } from './gl.ts';

/** The camera as the shaders see it. The sums match `project` in camera.ts. */
export const lensGlsl = `
uniform vec3 eye, right, up, forward;
uniform vec2 canvasSize, center;
uniform float focal;

vec2 toClip(vec2 pixel) {
  return vec2(pixel.x / canvasSize.x * 2.0 - 1.0, 1.0 - pixel.y / canvasSize.y * 2.0);
}
`;

export const lensUniformNames = [
  'eye',
  'right',
  'up',
  'forward',
  'canvasSize',
  'center',
  'focal',
] as const;

type LensUniform = (typeof lensUniformNames)[number];

export interface View {
  lens: Lens;
  /** Canvas size in CSS pixels. */
  width: number;
  height: number;
}

/** Points a program that includes `lensGlsl` through this lens. The program must be in use. */
export function setLens(
  gl: WebGL2RenderingContext,
  { uniforms }: Program<LensUniform>,
  { lens, width, height }: View,
) {
  gl.uniform3fv(uniforms.eye, [...lens.eye]);
  gl.uniform3fv(uniforms.right, [...lens.right]);
  gl.uniform3fv(uniforms.up, [...lens.up]);
  gl.uniform3fv(uniforms.forward, [...lens.forward]);
  gl.uniform2f(uniforms.canvasSize, width, height);
  gl.uniform2f(uniforms.center, lens.centerX, lens.centerY);
  gl.uniform1f(uniforms.focal, lens.focal);
}
