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

/** Paints gas in every direction onto one wide picture, longitude across and latitude up. */
const paintFragment = `
in vec2 uv;
out vec4 result;
${noiseGlsl}
void main() {
  float longitude = uv.x * 6.2831853;
  float latitude = (uv.y - 0.5) * 3.1415927;
  vec3 direction = vec3(cos(latitude) * sin(longitude), sin(latitude), cos(latitude) * cos(longitude));

  vec3 bend = vec3(fbm(direction * 2.1), fbm(direction * 2.1 + 40.0), fbm(direction * 2.1 + 80.0));
  float gas = fbm(direction * 2.6 + bend * 2.4);
  float threads = 1.0 - abs(2.0 * fbm(direction * 5.0 + bend * 3.0) - 1.0);
  float hue = fbm(direction * 1.6 + 120.0);

  float body = smoothstep(0.44, 0.86, gas);
  vec3 violet = vec3(0.24, 0.20, 0.46);
  vec3 blue = vec3(0.12, 0.24, 0.42);
  vec3 rose = vec3(0.42, 0.24, 0.24);
  vec3 tint = mix(blue, violet, smoothstep(0.38, 0.52, hue));
  tint = mix(tint, rose, smoothstep(0.52, 0.66, hue));
  vec3 light = tint * body * (0.35 + 1.1 * pow(threads, 3.5));
  // A square root spends the picture's 256 steps on the dark end, where banding shows.
  result = vec4(sqrt(light), 1.0);
}`;

const showFragment = `
in vec2 uv;
out vec4 result;
uniform sampler2D nebula;
uniform float brightness;
${lensGlsl}
void main() {
  vec2 pixel = vec2(uv.x, 1.0 - uv.y) * canvasSize - center;
  vec3 ray = normalize(forward * focal + right * pixel.x - up * pixel.y);
  vec2 spot = vec2(atan(ray.x, ray.z) / 6.2831853, asin(clamp(ray.y, -1.0, 1.0)) / 3.1415927 + 0.5);
  vec3 stored = texture(nebula, spot).rgb;
  result = vec4(stored * stored * brightness, 1.0);
}`;

/** Clouds of gas far behind everything. Painted once, so each frame only looks them up. */
export function createNebulaPass(gl: WebGL2RenderingContext) {
  const painter = createProgram(gl, { vertex: fullScreenVertex, fragment: paintFragment }, []);
  const picture = createTarget(gl, { width: 1536, height: 768, isHalfFloat: false });
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  drawInto(gl, picture);
  gl.useProgram(painter.handle);
  gl.disable(gl.BLEND);
  drawFullScreen(gl);
  gl.deleteProgram(painter.handle);

  const program = createProgram(gl, { vertex: fullScreenVertex, fragment: showFragment }, [
    ...lensUniformNames,
    'nebula',
    'brightness',
  ]);
  return {
    draw(view: View) {
      gl.useProgram(program.handle);
      setLens(gl, program, view);
      bindTexture(gl, 0, picture.texture);
      gl.uniform1i(program.uniforms.nebula, 0);
      gl.uniform1f(program.uniforms.brightness, 0.32);
      gl.disable(gl.BLEND);
      drawFullScreen(gl);
    },
  };
}
