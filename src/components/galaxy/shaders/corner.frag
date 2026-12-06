uniform vec3 uCornerBlue;
uniform vec3 uCornerOrange;
uniform vec3 uRimColor;
uniform float uTime;
uniform float uTwinkleAmount;
uniform float uTwinkleSpeed;
uniform vec2 uResolution;

varying vec2 vUv;

float hash(float n) {
  return fract(sin(n) * 43758.5453);
}

float hash2(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i.x + i.y * 57.0);
  float b = hash(i.x + 1.0 + i.y * 57.0);
  float c = hash(i.x + (i.y + 1.0) * 57.0);
  float d = hash(i.x + 1.0 + (i.y + 1.0) * 57.0);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = vUv;
  vec2 centered = uv - 0.5;

  float distFromCenter = length(centered) * 2.0;
  float cornerDist = 1.0 - max(abs(centered.x), abs(centered.y)) * 2.0;

  float noiseVal = fbm(uv * 8.0 + uTime * 0.05);
  float noiseVal2 = fbm(uv * 4.0 - uTime * 0.03);

  float cornerBlueMask = smoothstep(0.0, 0.6, cornerDist) * noiseVal;
  float cornerOrangeMask = smoothstep(0.0, 0.5, cornerDist) * noiseVal2;

  float vignette = 1.0 - distFromCenter * 0.5;
  vignette = pow(vignette, 2.0);

  vec3 color = uRimColor * vignette;
  color += uCornerBlue * cornerBlueMask * 0.6;
  color += uCornerOrange * cornerOrangeMask * 0.5;

  float twinkle = 1.0 + sin(uTime * uTwinkleSpeed + uv.x * 20.0 + uv.y * 20.0) * 0.5 * uTwinkleAmount * 0.1;
  color *= twinkle;

  gl_FragColor = vec4(color, 1.0);
}