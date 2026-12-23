import {
  bindTexture,
  createProgram,
  createTarget,
  deleteTarget,
  drawFullScreen,
  drawInto,
  fullScreenVertex,
  type RenderTarget,
} from './gl.ts';

const shrinkFragment = `
in vec2 uv;
out vec4 result;
uniform sampler2D source;
uniform vec2 texel;
void main() {
  vec3 total = texture(source, uv).rgb * 4.0;
  total += texture(source, uv + texel * vec2(-1.0, -1.0)).rgb;
  total += texture(source, uv + texel * vec2(1.0, -1.0)).rgb;
  total += texture(source, uv + texel * vec2(-1.0, 1.0)).rgb;
  total += texture(source, uv + texel * vec2(1.0, 1.0)).rgb;
  result = vec4(min(total / 8.0, vec3(24.0)), 1.0);
}`;

const growFragment = `
in vec2 uv;
out vec4 result;
uniform sampler2D source;
uniform vec2 texel;
void main() {
  vec3 total = vec3(0.0);
  total += texture(source, uv + texel * vec2(-2.0, 0.0)).rgb;
  total += texture(source, uv + texel * vec2(2.0, 0.0)).rgb;
  total += texture(source, uv + texel * vec2(0.0, -2.0)).rgb;
  total += texture(source, uv + texel * vec2(0.0, 2.0)).rgb;
  total += texture(source, uv + texel * vec2(-1.0, 1.0)).rgb * 2.0;
  total += texture(source, uv + texel * vec2(1.0, 1.0)).rgb * 2.0;
  total += texture(source, uv + texel * vec2(-1.0, -1.0)).rgb * 2.0;
  total += texture(source, uv + texel * vec2(1.0, -1.0)).rgb * 2.0;
  result = vec4(total / 12.0 * 0.62, 1.0);
}`;

const finishFragment = `
in vec2 uv;
out vec4 result;
uniform sampler2D scene, glow;
uniform vec3 space;
void main() {
  vec3 light = texture(scene, uv).rgb + texture(glow, uv).rgb * 0.34;
  // Film-like: bright light keeps its colour and rolls off instead of clipping to white.
  vec3 shown = 1.0 - exp(-light * 1.15);
  // The page's background is the darkest the sky gets, so the canvas has no visible edge.
  shown = space + shown * (1.0 - space);
  // A trace of noise hides the banding dark gradients get on most screens.
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  result = vec4(shown + (grain - 0.5) / 255.0, 1.0);
}`;

const levels = 5;

/**
 * Holds the frame while it's being drawn, then makes its bright parts glow and puts the
 * result on the canvas.
 */
export function createBloomPass(
  gl: WebGL2RenderingContext,
  spaceColor: readonly [number, number, number],
) {
  // Without this extension the sky still draws, only with flatter highlights.
  const isHalfFloat = gl.getExtension('EXT_color_buffer_float') !== null;
  const shrink = createProgram(gl, { vertex: fullScreenVertex, fragment: shrinkFragment }, [
    'source',
    'texel',
  ]);
  const grow = createProgram(gl, { vertex: fullScreenVertex, fragment: growFragment }, [
    'source',
    'texel',
  ]);
  const finish = createProgram(gl, { vertex: fullScreenVertex, fragment: finishFragment }, [
    'scene',
    'glow',
    'space',
  ]);
  /** The full frame, then smaller and smaller copies of it. */
  let targets: RenderTarget[] = [];

  function fit(width: number, height: number) {
    if (targets[0]?.width === width && targets[0].height === height) return;
    targets.forEach((target) => deleteTarget(gl, target));
    targets = Array.from({ length: levels + 1 }, (_, level) =>
      createTarget(gl, {
        width: Math.max(1, Math.round(width / 2 ** level)),
        height: Math.max(1, Math.round(height / 2 ** level)),
        isHalfFloat,
      }),
    );
  }

  function resample(program: typeof shrink, from: RenderTarget, to: RenderTarget) {
    drawInto(gl, to);
    gl.useProgram(program.handle);
    bindTexture(gl, 0, from.texture);
    gl.uniform1i(program.uniforms.source, 0);
    gl.uniform2f(program.uniforms.texel, 1 / from.width, 1 / from.height);
    drawFullScreen(gl);
  }

  return {
    /** Sends everything drawn from here on to the frame instead of the canvas. */
    begin(width: number, height: number) {
      fit(width, height);
      const [frame] = targets;
      if (frame) drawInto(gl, frame);
    },

    end() {
      gl.disable(gl.BLEND);
      targets.slice(1).forEach((target, index) => {
        const larger = targets[index];
        if (larger) resample(shrink, larger, target);
      });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      for (let level = levels; level > 1; level--) {
        const [small, large] = [targets[level], targets[level - 1]];
        if (small && large) resample(grow, small, large);
      }

      const [frame, glow] = targets;
      if (!frame || !glow) return;
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, frame.width, frame.height);
      gl.useProgram(finish.handle);
      bindTexture(gl, 0, frame.texture);
      bindTexture(gl, 1, glow.texture);
      gl.uniform1i(finish.uniforms.scene, 0);
      gl.uniform1i(finish.uniforms.glow, 1);
      gl.uniform3f(finish.uniforms.space, ...spaceColor);
      drawFullScreen(gl);
    },
  };
}
