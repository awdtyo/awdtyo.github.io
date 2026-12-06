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