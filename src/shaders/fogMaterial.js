import * as THREE from "three";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying float vWorldY;
  varying float vDepth;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldY = worldPos.y;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  uniform float uDepthBias;
  uniform float uLayerSeed;

  varying vec2 vUv;
  varying float vWorldY;
  varying float vDepth;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 flow = vec2(
      uTime * 0.012 + uLayerSeed,
      uTime * 0.008 - uLayerSeed * 0.5
    );

    float n1 = noise(vUv * 3.5 + flow);
    float n2 = noise(vUv * 6.0 - flow * 1.3);
    float density = mix(n1, n2, 0.45);

    float edge = smoothstep(0.0, 0.22, vUv.x)
      * smoothstep(1.0, 0.78, vUv.x)
      * smoothstep(0.0, 0.18, vUv.y)
      * smoothstep(1.0, 0.72, vUv.y);

    float depthFade = smoothstep(8.0, 45.0, vDepth);
    float heightFade = smoothstep(uDepthBias - 8.0, uDepthBias + 18.0, vWorldY);

    float alpha = density * edge * uOpacity;
    alpha *= mix(1.0, 0.55, depthFade);
    alpha *= mix(0.65, 1.15, 1.0 - heightFade);

    vec3 color = mix(uColorA, uColorB, density + vUv.y * 0.25);
    gl_FragColor = vec4(color, alpha);
  }
`;

export function createFogMaterial({
  colorA = "#2D1B69",
  colorB = "#1E3A8A",
  opacity = 0.35,
  depthBias = 20,
  layerSeed = 0,
} = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uOpacity: { value: opacity },
      uDepthBias: { value: depthBias },
      uLayerSeed: { value: layerSeed },
    },
    vertexShader,
    fragmentShader,
  });
}
