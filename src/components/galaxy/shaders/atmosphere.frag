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