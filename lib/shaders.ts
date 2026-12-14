// Shaders personnalisés pour effets visuels avancés

export const gradientBackgroundVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const gradientBackgroundFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform vec2 uResolution;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  // Bruit de Perlin 3D simplifié
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float n = i.x + i.y * 57.0 + 113.0 * i.z;
    float res = mix(
      mix(
        mix(hash(vec3(n, n + 1.0, n + 57.0)), hash(vec3(n + 1.0, n + 1.0, n + 57.0)), f.x),
        mix(hash(vec3(n, n + 58.0, n + 57.0)), hash(vec3(n + 1.0, n + 58.0, n + 57.0)), f.x),
        f.y
      ),
      mix(
        mix(hash(vec3(n, n + 1.0, n + 114.0)), hash(vec3(n + 1.0, n + 1.0, n + 114.0)), f.x),
        mix(hash(vec3(n, n + 58.0, n + 114.0)), hash(vec3(n + 1.0, n + 58.0, n + 114.0)), f.x),
        f.y
      ),
      f.z
    );
    return res * 2.0 - 1.0;
  }

  float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(p);
      p *= 2.0;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    // Coordonnées normalisées avec déformation bruit
    vec2 uv = vUv * 2.0 - 1.0;
    uv *= 1.5;

    float n = fbm(vec3(uv * 1.5, uTime * 0.05));
    float n2 = fbm(vec3(uv * 3.0 + n, uTime * 0.03));

    // Gradient radial avec perturbation
    float dist = length(uv);
    float gradient = smoothstep(1.5, 0.0, dist + n * 0.3 + n2 * 0.15);

    // Couleurs interpolées
    vec3 color = mix(uColorC, uColorB, gradient);
    color = mix(color, uColorA, pow(gradient, 2.0));

    // Vignette subtile
    float vig = smoothstep(1.2, 0.5, dist);
    color *= vig;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const fresnelVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vViewDir;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const fresnelFragment = /* glsl */ `
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;
  uniform float uPower;
  uniform float uIntensity;
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vViewDir;

  void main() {
    float fresnel = pow(1.0 - abs(dot(vNormal, vViewDir)), uPower);
    vec3 color = mix(uColorInner, uColorOuter, fresnel * uIntensity);

    // Animation subtile
    color += sin(vWorldPosition.y * 2.0 + uTime * 0.5) * 0.02;

    gl_FragColor = vec4(color, fresnel * 0.5);
  }
`;

export const particleVertex = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 originalPosition;
  attribute vec3 velocity;

  uniform float uTime;
  uniform float uProgress; // 0 à 1 pour scroll
  uniform vec3 uMouse;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec3 pos = position;

    // Animation organique
    float t = uTime + position.x * 0.01;
    pos.x += sin(t * 0.7) * 0.15;
    pos.y += cos(t * 0.5) * 0.15;
    pos.z += sin(t * 0.4) * 0.15;

    // Interaction souris
    if (length(uMouse) > 0.0) {
      vec3 toMouse = pos - uMouse * 3.0;
      float dist = length(toMouse);
      if (dist < 2.0 && dist > 0.01) {
        float force = 0.3 / (dist * dist);
        pos += toMouse * force;
      }
    }

    // Morphing basé sur scroll
    vec3 target = originalPosition;
    pos = mix(pos, target, uProgress * 0.5);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * uPixelRatio * (300.0 / -mvPosition.z);

    vAlpha = aAlpha * (1.0 - uProgress * 0.3);
    vColor = mix(vec3(0.9, 0.3, 0.2), vec3(1.0, 0.6, 0.3), vAlpha);
  }
`;

export const particleFragment = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    float alpha = smoothstep(0.5, 0.0, dist) * vAlpha;

    if (alpha < 0.01) discard;

    gl_FragColor = vec4(vColor, alpha);
  }
`;