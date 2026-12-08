import {
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';

// A sheet of silk in Rosé Pine colors. The plane is displaced in the vertex
// shader by layered simplex noise and a soft bump that follows the pointer;
// normals come from finite differences so the sheen reads as real folds.

const VERTEX = /* glsl */ `
uniform float uTime;
uniform vec2 uPointer;
uniform float uPointerStrength;
varying float vHeight;
varying vec3 vNormalView;
varying vec3 vViewPosition;
varying vec2 vUv;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float field(vec2 p) {
  float t = uTime * 0.075;
  float h = snoise(vec3(p * 0.22, t)) * 0.95;
  h += snoise(vec3(p * 0.55 + 4.7, t * 1.7)) * 0.28;
  h += sin(p.x * 0.42 + p.y * 0.18 + t * 2.6) * 0.32;
  vec2 d = p - uPointer;
  h += exp(-dot(d, d) * 0.16) * 0.7 * uPointerStrength;
  return h;
}

void main() {
  vUv = uv;
  vec3 pos = position;
  float e = 0.06;
  float h = field(pos.xy);
  float hx = field(pos.xy + vec2(e, 0.0));
  float hy = field(pos.xy + vec2(0.0, e));
  vec3 n = normalize(vec3(-(hx - h) / e, -(hy - h) / e, 1.0));
  pos.z += h;
  vHeight = h;
  vNormalView = normalize(normalMatrix * n);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vViewPosition = mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
uniform vec3 uPine;
uniform vec3 uIris;
uniform vec3 uRose;
uniform vec3 uFoam;
uniform vec3 uBase;
uniform float uOpacity;
varying float vHeight;
varying vec3 vNormalView;
varying vec3 vViewPosition;
varying vec2 vUv;

void main() {
  vec3 n = normalize(vNormalView);
  vec3 v = normalize(-vViewPosition);
  vec3 l = normalize(vec3(-0.35, 0.75, 0.55));
  float diffuse = clamp(dot(n, l), 0.0, 1.0);
  vec3 halfway = normalize(l + v);
  float sheen = pow(clamp(dot(n, halfway), 0.0, 1.0), 42.0);
  float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0);

  float k = smoothstep(-1.1, 1.1, vHeight);
  vec3 color = mix(uBase, uPine, smoothstep(0.0, 0.45, k));
  color = mix(color, uIris, smoothstep(0.35, 0.85, k));
  color = mix(color, uRose, smoothstep(0.72, 1.0, k) * 0.7);
  color *= 0.28 + diffuse * 0.62;
  color += uRose * sheen * 0.42;
  color += uFoam * fresnel * 0.16;

  float edge = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
  edge *= smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
  gl_FragColor = vec4(color, edge * uOpacity);
}
`;

const rgb = (hex: number) => new Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);

export interface SilkSceneOptions {
  /** Upper bound for the device pixel ratio used by the renderer. */
  readonly maxDpr: number;
  /** Plane segments along x and y. Fewer on small screens. */
  readonly segments: readonly [number, number];
  /** Called once, after the first frame is on screen. */
  readonly onFirstFrame?: () => void;
}

export interface SilkScene {
  setRunning(running: boolean): void;
  setPointer(x: number, y: number): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

export function createSilkScene(canvas: HTMLCanvasElement, options: SilkSceneOptions): SilkScene | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
      premultipliedAlpha: false,
      stencil: false,
      depth: true,
    });
  } catch {
    return null;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, options.maxDpr));

  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 60);
  camera.position.set(0, 0.2, 7.2);

  const uniforms = {
    uTime: { value: 0 },
    uPointer: { value: new Vector2(0, 0) },
    uPointerStrength: { value: 0 },
    uPine: { value: rgb(0x31748f) },
    uIris: { value: rgb(0xc4a7e7) },
    uRose: { value: rgb(0xebbcba) },
    uFoam: { value: rgb(0x9ccfd8) },
    uBase: { value: rgb(0x191724) },
    uOpacity: { value: 0.92 },
  };

  const geometry = new PlaneGeometry(18, 11, options.segments[0], options.segments[1]);
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new Mesh(geometry, material);
  mesh.rotation.set(-1.02, 0, 0.18);
  mesh.position.set(0.9, -0.35, 0);
  scene.add(mesh);

  const target = new Vector2(0, 0);
  let targetStrength = 0;
  let frame = 0;
  let running = false;
  let firstFrame = true;
  let last = performance.now();

  const render = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    uniforms.uTime.value += dt;
    uniforms.uPointer.value.lerp(target, 1 - Math.pow(0.02, dt));
    uniforms.uPointerStrength.value += (targetStrength - uniforms.uPointerStrength.value) * (1 - Math.pow(0.05, dt));
    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      options.onFirstFrame?.();
    }
    if (running) frame = requestAnimationFrame(render);
  };

  return {
    setRunning(next) {
      if (next === running) return;
      running = next;
      if (running) {
        last = performance.now();
        frame = requestAnimationFrame(render);
      } else {
        cancelAnimationFrame(frame);
      }
    },
    setPointer(x, y) {
      // x and y arrive normalized to -1..1; map them onto the plane.
      target.set(x * 7.5 - 0.9, -y * 4 + 1.6);
      targetStrength = 1;
    },
    resize(width, height) {
      if (width === 0 || height === 0) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.fov = width < 700 ? 52 : 38;
      camera.updateProjectionMatrix();
      if (!running) renderer.render(scene, camera);
    },
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
