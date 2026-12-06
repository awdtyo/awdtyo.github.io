export const galaxyVertexShader = `
attribute float aSize;
attribute float aGalaxyId;
attribute float aSeed;
attribute vec3 aOffset;
attribute float aAngle;
attribute float aFlattenY;
attribute float aWobbleSpeed;
attribute float aWobbleAmount;

uniform float uTime;
uniform float uConcentration;
uniform float uSpread;
uniform float uWobbleSpeed;
uniform float uWobbleAmount;
uniform float uTumbleSpeed;
uniform float uScrollProgress;
uniform float uScrollSpin;
uniform float uScrollDiveZ;
uniform float uScrollExpand;
uniform float uPointCount;
uniform float uRadius;
uniform mat4 projectionMatrix;
uniform mat4 modelViewMatrix;

varying float vGalaxyId;
varying float vSeed;
varying float vBaseSize;
varying float vTwinkle;

mat2 rotate2d(float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return mat2(c, -s, s, c);
}

float hash(float n) {
  return fract(sin(n) * 43758.5453);
}

float hash2(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec3 hash3(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)),
           dot(p, vec3(269.5, 183.3, 246.1)),
           dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453);
}

void main() {
  vGalaxyId = aGalaxyId;
  vSeed = aSeed;
  vBaseSize = aSize;

  float galaxyIndex = aGalaxyId;
  float totalGalaxies = uPointCount / 100.0;

  vec3 galaxyCenter = aOffset * uSpread;

  float tumbleAngle = uTime * uTumbleSpeed * (0.5 + 0.5 * hash(galaxyIndex * 1.7));
  mat2 tumbleRot = rotate2d(tumbleAngle);

  float wobble = sin(uTime * aWobbleSpeed + aSeed * 6.283) * aWobbleAmount * uWobbleAmount;
  float wobbleX = cos(uTime * aWobbleSpeed * 1.3 + aSeed * 3.14) * aWobbleAmount * uWobbleAmount;
  float wobbleY = sin(uTime * aWobbleSpeed * 0.7 + aSeed * 1.57) * aWobbleAmount * uWobbleAmount;

  float concentration = uConcentration;
  float radius = length(aOffset.xy) * uRadius;
  float densityFalloff = smoothstep(0.0, 1.0, 1.0 - radius / uRadius);
  float concentrationFactor = pow(densityFalloff, concentration);

  vec3 localPos = aOffset;
  localPos.xy *= rotate2d(aAngle);
  localPos.y *= aFlattenY;

  localPos.x += wobbleX;
  localPos.y += wobbleY;
  localPos.z += wobble;

  localPos.xy = tumbleRot * localPos.xy;

  vec3 worldPos = galaxyCenter + localPos;

  float scrollSpinAmount = uScrollProgress * uScrollSpin * (0.5 + 0.5 * hash(galaxyIndex * 2.3));
  worldPos.xy = rotate2d(scrollSpinAmount) * worldPos.xy;
  worldPos.z -= uScrollProgress * uScrollDiveZ * (0.5 + 0.5 * hash(galaxyIndex * 3.1));
  worldPos.xy *= 1.0 + uScrollProgress * uScrollExpand * 0.5;

  vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);

  float dist = length(mvPosition.xyz);
  float sizeAtten = 300.0 / (dist * dist + 1.0);
  float pointSize = aSize * sizeAtten * (1.0 + concentrationFactor * 0.5) * (1.0 + uScrollProgress * 0.3);

  gl_PointSize = max(pointSize, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float twinklePhase = uTime * 4.0 + aSeed * 62.83;
  vTwinkle = 0.5 + 0.5 * sin(twinklePhase);
}
`;

export const galaxyFragmentShader = `
uniform vec3 uCoreColor;
uniform vec3 uMidColor;
uniform vec3 uCornerBlue;
uniform vec3 uCornerOrange;
uniform vec3 uRimColor;
uniform float uGradientPow;
uniform float uTwinkleAmount;
uniform float uTime;

varying float vGalaxyId;
varying float vSeed;
varying float vBaseSize;
varying float vTwinkle;

float hash(float n) {
  return fract(sin(n) * 43758.5453);
}

float hash2(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float dist = length(uv) * 2.0;

  if (dist > 1.0) discard;

  float coreMask = smoothstep(0.0, 0.15, 1.0 - dist);
  float midMask = smoothstep(0.15, 0.5, 1.0 - dist);
  float rimMask = smoothstep(0.5, 1.0, 1.0 - dist);

  float gradient = pow(1.0 - dist, uGradientPow);

  vec3 color = uRimColor;
  color = mix(color, uCornerOrange, rimMask * hash2(vec2(vGalaxyId, vSeed * 100.0)));
  color = mix(color, uCornerBlue, rimMask * hash2(vec2(vGalaxyId + 100.0, vSeed * 100.0)));
  color = mix(color, uMidColor, midMask);
  color = mix(color, uCoreColor, coreMask);

  color *= gradient;

  float twinkle = 1.0 + (vTwinkle - 0.5) * 2.0 * uTwinkleAmount * 0.3;
  color *= twinkle;

  float alpha = gradient * (0.4 + 0.6 * coreMask);

  gl_FragColor = vec4(color, alpha);
}
`;

export const atmosphereVertexShader = `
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
`;

export const atmosphereFragmentShader = `
uniform vec3 uAtmoColor;
uniform float uTime;

varying float vSeed;
varying float vAlpha;

float hash(float n) {
  return fract(sin(n) * 43758.5453);
}

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float dist = length(uv) * 2.0;

  if (dist > 1.0) discard;

  float alpha = (1.0 - dist) * (1.0 - dist) * vAlpha;
  alpha *= 0.5 + 0.5 * sin(uTime * 0.5 + vSeed * 6.283);

  vec3 color = uAtmoColor * (0.5 + 0.5 * (1.0 - dist));

  gl_FragColor = vec4(color, alpha);
}
`;

export const cornerVertexShader = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const cornerFragmentShader = `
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
`;