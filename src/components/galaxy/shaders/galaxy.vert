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