/** Smooth noise for clouds and dust. Several octaves of it (`fbm`) look like gas. */
export const noiseGlsl = `
float hash(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

float noise(vec3 p) {
  vec3 cell = floor(p);
  vec3 t = fract(p);
  t = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  return mix(
    mix(mix(hash(cell), hash(cell + vec3(1, 0, 0)), t.x),
        mix(hash(cell + vec3(0, 1, 0)), hash(cell + vec3(1, 1, 0)), t.x), t.y),
    mix(mix(hash(cell + vec3(0, 0, 1)), hash(cell + vec3(1, 0, 1)), t.x),
        mix(hash(cell + vec3(0, 1, 1)), hash(cell + vec3(1, 1, 1)), t.x), t.y),
    t.z);
}

float fbm(vec3 p) {
  float total = 0.0;
  float strength = 0.5;
  for (int octave = 0; octave < 6; octave++) {
    total += strength * noise(p);
    p = p * 2.03 + 17.7;
    strength *= 0.5;
  }
  return total;
}
`;
