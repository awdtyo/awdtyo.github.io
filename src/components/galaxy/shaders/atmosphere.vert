attribute float aSize;
attribute float aSeed;
attribute vec3 aPosition;

uniform float uTime;
uniform float uAtmoSpeed;
uniform float uAtmoSize;
uniform mat4 projectionMatrix;
uniform mat4 modelViewMatrix;

varying float vSeed;
varying float vAlpha;

float hash(float n) {
  return fract(sin(n) * 43758.5453);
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
  vSeed = aSeed;

  vec3 pos = aPosition;
  pos.x += sin(uTime * uAtmoSpeed * 0.3 + aSeed * 10.0) * 0.5;
  pos.y += cos(uTime * uAtmoSpeed * 0.2 + aSeed * 20.0) * 0.5;
  pos.z += sin(uTime * uAtmoSpeed * 0.4 + aSeed * 30.0) * 0.3;

  float noiseVal = fbm(pos.xy * 0.5 + uTime * uAtmoSpeed * 0.1);
  pos.xyz += normalize(pos) * noiseVal * 0.3;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);

  float dist = length(mvPosition.xyz);
  float sizeAtten = 200.0 / (dist * dist + 1.0);
  float pointSize = aSize * uAtmoSize * sizeAtten * (1.0 + noiseVal * 0.5);

  gl_PointSize = max(pointSize, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  vAlpha = smoothstep(100.0, 10.0, dist) * (0.3 + 0.7 * noiseVal);
}