// COSMOS 우주과학 - 태양계 3D (Three.js)
// 텍스처 이미지 없이 행성 표면을 코드로 직접 그려요.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

window.__space3dStarted = true;

/* =========================================================
   1. 천체 정보
   ========================================================= */
const EARTH_YEAR_SECONDS = 24;          // 속도 1x에서 지구가 태양을 한 바퀴 도는 시간(초)
const SPEEDS = [0, 0.5, 1, 2, 5, 10, 20, 50];

const SUN = {
  key: 'sun', name: '태양', color: '#f59e0b', radius: 6,
  desc: '태양계의 중심에 있는 별이에요. 스스로 빛과 열을 내서 행성들을 비춰요.',
  facts: [['지름', '지구의 약 109배'], ['표면 온도', '약 5,500°C'], ['나이', '약 46억 년']]
};

const PLANETS = [
  { key: 'mercury', name: '수성', color: '#9ca3af', radius: 0.6, distance: 14, period: 0.241, tilt: 0.03, spin: 0.08,
    desc: '태양에서 가장 가깝고 가장 작은 행성이에요. 공기가 거의 없어 낮과 밤의 온도 차이가 아주 커요.',
    facts: [['태양과의 거리', '지구의 약 0.4배'], ['크기 (지구=1)', '약 0.38'], ['태양 한 바퀴', '약 88일'], ['하루 (자전)', '약 59일']] },
  { key: 'venus', name: '금성', color: '#d6a756', radius: 1.1, distance: 19, period: 0.615, tilt: 177, spin: 0.05,
    desc: '두꺼운 이산화탄소 구름이 열을 가둬 태양계에서 가장 뜨거운 행성이에요. 다른 행성과 반대로 돌아요.',
    facts: [['태양과의 거리', '지구의 약 0.7배'], ['크기 (지구=1)', '약 0.95'], ['태양 한 바퀴', '약 225일'], ['하루 (자전)', '약 243일']] },
  { key: 'earth', name: '지구', color: '#3b82f6', radius: 1.2, distance: 25, period: 1, tilt: 23.4, spin: 0.5,
    desc: '우리가 사는 행성이에요. 액체 상태의 물과 공기가 있어 생명이 살 수 있어요.',
    facts: [['태양과의 거리', '약 1억 5천만 km'], ['크기 (지구=1)', '1'], ['태양 한 바퀴', '약 365일'], ['하루 (자전)', '약 24시간']] },
  { key: 'mars', name: '화성', color: '#dc2626', radius: 0.8, distance: 31, period: 1.881, tilt: 25.2, spin: 0.48,
    desc: '흙 속의 녹슨 철 성분 때문에 붉게 보여요. 태양계에서 가장 큰 화산인 올림푸스 화산이 있어요.',
    facts: [['태양과의 거리', '지구의 약 1.5배'], ['크기 (지구=1)', '약 0.53'], ['태양 한 바퀴', '약 687일'], ['하루 (자전)', '약 24시간 37분']] },
  { key: 'jupiter', name: '목성', color: '#c08552', radius: 3.4, distance: 46, period: 11.86, tilt: 3.1, spin: 1.1,
    desc: '태양계에서 가장 큰 행성이에요. 붉은 점(대적점)은 지구보다 큰 거대한 폭풍이에요.',
    facts: [['태양과의 거리', '지구의 약 5.2배'], ['크기 (지구=1)', '약 11'], ['태양 한 바퀴', '약 12년'], ['하루 (자전)', '약 10시간']] },
  { key: 'saturn', name: '토성', color: '#e5c07b', radius: 2.9, distance: 62, period: 29.46, tilt: 26.7, spin: 1.0,
    desc: '얼음과 암석 조각으로 된 멋진 고리가 있어요. 아주 가벼워서 물보다 밀도가 작아요.',
    facts: [['태양과의 거리', '지구의 약 9.5배'], ['크기 (지구=1)', '약 9.4'], ['태양 한 바퀴', '약 29년'], ['하루 (자전)', '약 10시간 30분']] },
  { key: 'uranus', name: '천왕성', color: '#5eead4', radius: 2.0, distance: 78, period: 84.0, tilt: 97.8, spin: 0.7,
    desc: '옆으로 거의 누운 채 도는 특이한 행성이에요. 대기 속 메테인 때문에 청록색으로 보여요.',
    facts: [['태양과의 거리', '지구의 약 19배'], ['크기 (지구=1)', '약 4.0'], ['태양 한 바퀴', '약 84년'], ['하루 (자전)', '약 17시간']] },
  { key: 'neptune', name: '해왕성', color: '#3b5bdb', radius: 1.95, distance: 92, period: 164.8, tilt: 28.3, spin: 0.75,
    desc: '태양에서 가장 먼 행성이에요. 태양계에서 가장 센 바람이 부는 푸른 행성이에요.',
    facts: [['태양과의 거리', '지구의 약 30배'], ['크기 (지구=1)', '약 3.9'], ['태양 한 바퀴', '약 165년'], ['하루 (자전)', '약 16시간']] }
];

const MOON = {
  key: 'moon', name: '달', color: '#d1d5db', radius: 0.32, distance: 2.4, period: 0.2, spin: 0.2,
  desc: '지구의 하나뿐인 위성이에요. 늘 같은 면을 지구 쪽으로 향하고 있어요.',
  facts: [['지구와의 거리', '약 38만 km'], ['크기 (지구=1)', '약 0.27'], ['지구 한 바퀴', '약 27일']]
};

/* =========================================================
   2. 화면 요소
   ========================================================= */
const stage = document.getElementById('space-stage');
const canvasBox = stage.querySelector('.space-canvas');
const labelsBox = stage.querySelector('.space-labels');
const loading = stage.querySelector('.space-loading');
const infoPanel = stage.querySelector('.space-info');
const infoBody = infoPanel.querySelector('.space-info-body');
const chipsBox = stage.querySelector('.space-planets');
const playBtn = stage.querySelector('[data-action="play"]');
const orbitsBtn = stage.querySelector('[data-action="orbits"]');
const labelsBtn = stage.querySelector('[data-action="labels"]');
const resetBtn = stage.querySelector('[data-action="reset"]');
const speedInput = stage.querySelector('.space-speed input');
const speedOut = stage.querySelector('.space-speed output');

function setLoading(text) { loading.textContent = text; }
const nextFrame = () => new Promise((r) => setTimeout(r, 0));

/* =========================================================
   3. 노이즈 (행성 표면 무늬용)
   ========================================================= */
function hash3(x, y, z) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}
const l = (a, b, t) => a + (b - a) * t;
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  return l(
    l(l(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u), l(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u), v),
    l(l(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u), l(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u), v),
    w
  );
}
function fbm(x, y, z, oct = 5) {
  let a = 0.5, f = 1, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, y * f, z * f); n += a; f *= 2; a *= 0.5; }
  return s / n;
}
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const smooth = (a, b, t) => { const x = clamp01((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/* =========================================================
   4. 행성 표면 그리기 (구 좌표로 그려서 이음새가 없어요)
   ========================================================= */
let renderer;

function paintSphere(w, h, fn) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let j = 0; j < h; j++) {
    const lat = (0.5 - (j + 0.5) / h) * Math.PI;
    const cl = Math.cos(lat), sl = Math.sin(lat);
    for (let i = 0; i < w; i++) {
      const lon = ((i + 0.5) / w) * Math.PI * 2;
      const col = fn(cl * Math.cos(lon), sl, cl * Math.sin(lon), lat, lon);
      const k = (j * w + i) * 4;
      d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = col.length > 3 ? col[3] : 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

const SURFACES = {
  mercury: () => paintSphere(512, 256, (x, y, z) => {
    const n = fbm(x * 4 + 11, y * 4, z * 4);
    const crater = smooth(0.62, 0.72, fbm(x * 14, y * 14 + 3, z * 14, 3));
    return mix(mix([88, 86, 84], [178, 172, 165], n), [60, 58, 56], crater * 0.6);
  }),
  venus: () => paintSphere(512, 256, (x, y, z) => {
    const warp = fbm(x * 3, y * 3, z * 3);
    const n = fbm(x * 2.5 + warp * 1.6, y * 7, z * 2.5 + warp * 1.6);
    return mix([196, 140, 70], [248, 222, 165], n);
  }),
  earth: () => paintSphere(768, 384, (x, y, z, lat) => {
    const n = fbm(x * 2.2 + 5, y * 2.2, z * 2.2, 5);
    if (Math.abs(lat) > 1.3 + (n - 0.5) * 0.5) return [236, 242, 248];
    if (n < 0.53) return mix([8, 34, 100], [28, 92, 170], smooth(0.38, 0.53, n));
    const dry = fbm(x * 5, y * 5 + 9, z * 5, 4);
    const land = mix([52, 112, 48], [150, 128, 82], smooth(0.45, 0.65, dry));
    return mix(land, [110, 96, 70], smooth(0.62, 0.72, n));
  }),
  earthClouds: () => paintSphere(512, 256, (x, y, z) => {
    const m = fbm(x * 3 + 20, y * 5, z * 3, 5);
    return [255, 255, 255, Math.round(smooth(0.5, 0.78, m) * 235)];
  }),
  mars: () => paintSphere(512, 256, (x, y, z, lat) => {
    if (Math.abs(lat) > 1.36) return [235, 228, 220];
    const n = fbm(x * 3 + 2, y * 3, z * 3);
    const dark = smooth(0.55, 0.7, fbm(x * 2, y * 2 + 7, z * 2, 4));
    return mix(mix([125, 52, 26], [210, 110, 62], n), [90, 40, 25], dark * 0.6);
  }),
  jupiter: () => paintSphere(768, 384, (x, y, z, lat, lon) => {
    const turb = (fbm(x * 3, y * 14, z * 3) - 0.5) * 1.4;
    const band = Math.sin((y * 7 + turb) * 3.2) * 0.5 + 0.5;
    let col = mix([238, 222, 196], [168, 112, 72], band);
    col = mix(col, [120, 80, 55], smooth(0.6, 0.8, fbm(x * 8, y * 20, z * 8, 3)) * 0.35);
    const dl = Math.atan2(Math.sin(lon - 1.0), Math.cos(lon - 1.0));
    const spot = (dl / 0.3) ** 2 + ((lat + 0.38) / 0.1) ** 2;
    if (spot < 1) col = mix(col, [196, 92, 60], (1 - spot) * 0.9);
    return col;
  }),
  saturn: () => paintSphere(512, 256, (x, y, z) => {
    const turb = (fbm(x * 2, y * 10, z * 2) - 0.5) * 0.8;
    const band = Math.sin((y * 6 + turb) * 3) * 0.5 + 0.5;
    return mix([232, 208, 152], [196, 162, 104], band);
  }),
  uranus: () => paintSphere(512, 256, (x, y, z) => {
    const band = Math.sin((y * 5 + (fbm(x * 2, y * 6, z * 2) - 0.5) * 0.4) * 3) * 0.5 + 0.5;
    return mix([150, 215, 222], [188, 236, 240], band * 0.6);
  }),
  neptune: () => paintSphere(512, 256, (x, y, z, lat, lon) => {
    const turb = (fbm(x * 3, y * 9, z * 3) - 0.5) * 0.9;
    const band = Math.sin((y * 6 + turb) * 3) * 0.5 + 0.5;
    let col = mix([42, 78, 190], [92, 140, 236], band);
    const dl = Math.atan2(Math.sin(lon - 2.2), Math.cos(lon - 2.2));
    const spot = (dl / 0.25) ** 2 + ((lat + 0.35) / 0.09) ** 2;
    if (spot < 1) col = mix(col, [22, 36, 110], (1 - spot) * 0.85);
    return col;
  }),
  moon: () => paintSphere(256, 128, (x, y, z) => {
    const n = fbm(x * 4 + 30, y * 4, z * 4);
    const maria = smooth(0.55, 0.65, fbm(x * 1.6, y * 1.6, z * 1.6 + 4, 3));
    return mix(mix([120, 118, 115], [200, 198, 192], n), [80, 80, 82], maria * 0.6);
  })
};

function ringTexture(kind) {
  const w = 1024;
  const c = document.createElement('canvas');
  c.width = w; c.height = 4;
  const ctx = c.getContext('2d');
  for (let x = 0; x < w; x++) {
    const t = x / w;
    let a = 0, col;
    if (kind === 'saturn') {
      a = t < 0.2 ? 0.22 : t < 0.58 ? 0.85 : t < 0.64 ? 0.06 : t < 0.97 ? 0.62 : 0;
      if (t > 0.875 && t < 0.885) a = 0.08;
      a *= 0.7 + 0.3 * vnoise(x * 0.35, 0.5, 0.5);
      col = mix([190, 170, 135], [238, 222, 190], smooth(0, 0.6, t));
    } else {
      [0.25, 0.45, 0.62, 0.93].forEach((p) => { if (Math.abs(t - p) < 0.012) a = 0.55; });
      col = [185, 205, 215];
    }
    ctx.fillStyle = `rgba(${col.map(Math.round).join(',')},${a})`;
    ctx.fillRect(x, 0, 1, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function glowTexture(stops) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  stops.forEach(([p, color]) => g.addColorStop(p, color));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function nebulaTexture(rgb) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  for (let i = 0; i < 70; i++) {
    const gx = 256 + (Math.random() + Math.random() + Math.random() - 1.5) * 220;
    const gy = 256 + (Math.random() + Math.random() + Math.random() - 1.5) * 160;
    const r = 40 + Math.random() * 120;
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
    g.addColorStop(0, `rgba(${rgb},${0.05 + Math.random() * 0.08})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
  }
  // 가장자리를 부드럽게 지워요
  ctx.globalCompositeOperation = 'destination-in';
  const mask = ctx.createRadialGradient(256, 256, 120, 256, 256, 256);
  mask.addColorStop(0, 'rgba(0,0,0,1)');
  mask.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* =========================================================
   5. 셰이더
   ========================================================= */
const NOISE_GLSL = `
  float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
`;

function sunMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec3 vObj; varying vec3 vN; varying vec3 vView;
      void main(){
        vObj = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vObj; varying vec3 vN; varying vec3 vView;
      ${NOISE_GLSL}
      void main(){
        vec3 p = normalize(vObj) * 3.0;
        float n = fbm(p + vec3(uTime * 0.06));
        float n2 = fbm(p * 2.6 - vec3(uTime * 0.1));
        float t = clamp(n * 0.75 + n2 * 0.55 - 0.15, 0.0, 1.0);
        vec3 col = mix(vec3(1.0, 0.3, 0.02), vec3(1.0, 0.75, 0.28), t);
        col = mix(col, vec3(1.0, 0.95, 0.75), smoothstep(0.68, 0.95, t));
        float mu = clamp(dot(vN, vView), 0.0, 1.0);
        col *= 0.55 + 0.45 * pow(mu, 0.5);
        gl_FragColor = vec4(col * 1.8, 1.0);
      }`
  });
}

function atmosphereMaterial(color, power, strength) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uPower: { value: power }, uStrength: { value: strength } },
    vertexShader: `
      varying vec3 vN; varying vec3 vView;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uPower; uniform float uStrength;
      varying vec3 vN; varying vec3 vView;
      void main(){
        float f = pow(1.0 - max(dot(vN, vView), 0.0), uPower);
        gl_FragColor = vec4(uColor * f * uStrength, f);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
}

function starMaterial(opacity) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: renderer.getPixelRatio() }, uOpacity: { value: opacity } },
    vertexShader: `
      attribute float size; attribute float phase; attribute vec3 starColor;
      uniform float uTime; uniform float uPixelRatio;
      varying vec3 vColor; varying float vTw;
      void main(){
        vColor = starColor;
        vTw = 0.7 + 0.3 * sin(uTime * (0.5 + phase) + phase * 6.2831);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * vTw * uPixelRatio;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uOpacity;
      varying vec3 vColor; varying float vTw;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = pow(smoothstep(0.5, 0.0, d), 1.6) * uOpacity;
        gl_FragColor = vec4(vColor * vTw, a);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
}

/* =========================================================
   6. 장면 만들기
   ========================================================= */
let scene, camera, controls, composer, bloom;
const bodies = [];            // 클릭·따라가기 가능한 천체
const pickables = [];
const timeUniforms = [];
let orbitGroup, belt, sunBody, earthBody, moonBody;

function randomOnSphere() {
  const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
  return new THREE.Vector3(s * Math.cos(th), u, s * Math.sin(th));
}

function buildStarfield() {
  const palette = [[1, 1, 1], [0.75, 0.85, 1], [1, 0.9, 0.75], [0.85, 0.75, 1]];
  const count = 7000;
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  const size = new Float32Array(count), phase = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const v = randomOnSphere().multiplyScalar(900 + Math.random() * 500);
    pos.set([v.x, v.y, v.z], i * 3);
    const c = palette[Math.floor(Math.random() * palette.length)];
    const b = 0.55 + Math.random() * 0.45;
    col.set([c[0] * b, c[1] * b, c[2] * b], i * 3);
    size[i] = Math.random() < 0.03 ? 3.5 + Math.random() * 2 : 1 + Math.random() * 1.8;
    phase[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('starColor', new THREE.BufferAttribute(col, 3));
  g.setAttribute('size', new THREE.BufferAttribute(size, 1));
  g.setAttribute('phase', new THREE.BufferAttribute(phase, 1));
  const m = starMaterial(1);
  timeUniforms.push(m.uniforms.uTime);
  scene.add(new THREE.Points(g, m));
}

function buildMilkyWay() {
  const count = 14000;
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  const size = new Float32Array(count), phase = new Float32Array(count);
  const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 2;
  for (let i = 0; i < count; i++) {
    const th = Math.random() * Math.PI * 2;
    const core = Math.exp(-((Math.atan2(Math.sin(th), Math.cos(th))) ** 2) * 1.2);
    const lat = gauss() * (0.08 + core * 0.14);
    const r = 1100 + Math.random() * 150;
    pos.set([Math.cos(th) * Math.cos(lat) * r, Math.sin(lat) * r, Math.sin(th) * Math.cos(lat) * r], i * 3);
    const tint = Math.random();
    const c = tint < 0.4 ? [0.7, 0.6, 1] : tint < 0.75 ? [0.65, 0.78, 1] : [1, 0.92, 0.85];
    const b = 0.35 + core * 0.4 + Math.random() * 0.25;
    col.set([c[0] * b, c[1] * b, c[2] * b], i * 3);
    size[i] = 0.8 + Math.random() * 1.6;
    phase[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('starColor', new THREE.BufferAttribute(col, 3));
  g.setAttribute('size', new THREE.BufferAttribute(size, 1));
  g.setAttribute('phase', new THREE.BufferAttribute(phase, 1));
  const m = starMaterial(0.8);
  timeUniforms.push(m.uniforms.uTime);
  const band = new THREE.Points(g, m);
  band.rotation.set(1.05, 0.4, 0.35);
  scene.add(band);
}

function buildNebulae() {
  const list = [
    ['139,92,246', new THREE.Vector3(-700, 260, -650), 900],
    ['59,130,246', new THREE.Vector3(820, -180, -420), 700],
    ['236,72,153', new THREE.Vector3(260, 420, 880), 650],
    ['124,58,237', new THREE.Vector3(-520, -360, 760), 800]
  ];
  list.forEach(([rgb, p, s]) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: nebulaTexture(rgb), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4
    }));
    sp.position.copy(p);
    sp.scale.set(s, s, 1);
    scene.add(sp);
  });
}

function buildSun() {
  const mat = sunMaterial();
  timeUniforms.push(mat.uniforms.uTime);
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(SUN.radius, 96, 64), mat);
  scene.add(mesh);

  const corona = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture([[0, 'rgba(255,214,140,0.9)'], [0.25, 'rgba(255,150,50,0.45)'], [0.55, 'rgba(255,100,20,0.12)'], [1, 'rgba(255,80,0,0)']]),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  corona.scale.set(SUN.radius * 6, SUN.radius * 6, 1);
  scene.add(corona);

  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture([[0, 'rgba(255,170,80,0.25)'], [0.5, 'rgba(167,139,250,0.06)'], [1, 'rgba(0,0,0,0)']]),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  halo.scale.set(SUN.radius * 16, SUN.radius * 16, 1);
  scene.add(halo);

  sunBody = { data: SUN, mesh, radius: SUN.radius };
  addPicker(sunBody, mesh, SUN.radius);
  bodies.push(sunBody);
}

function addPicker(body, parent, radius) {
  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(Math.max(radius * 1.5, 1.6), 16, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.userData.body = body;
  parent.add(hit);
  pickables.push(hit);
}

function orbitLine(radius) {
  const pts = [];
  for (let i = 0; i <= 256; i++) {
    const a = (i / 256) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, -Math.sin(a) * radius));
  }
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.22 })
  );
  orbitGroup.add(line);
  return line;
}

function ringMesh(kind, inner, outer) {
  const geo = new THREE.RingGeometry(inner, outer, 192, 1);
  const p = geo.attributes.position, uv = geo.attributes.uv, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5);
  }
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    map: ringTexture(kind), transparent: true, side: THREE.DoubleSide, depthWrite: false
  }));
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function buildPlanet(data, index) {
  const group = new THREE.Group();          // 공전 위치
  const tiltGroup = new THREE.Group();      // 자전축 기울기
  tiltGroup.rotation.z = THREE.MathUtils.degToRad(data.tilt);
  group.add(tiltGroup);

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(data.radius, 64, 32),
    new THREE.MeshStandardMaterial({ map: SURFACES[data.key](), roughness: 0.92, metalness: 0 })
  );
  tiltGroup.add(mesh);

  const body = { data, group, tiltGroup, mesh, radius: data.radius, angle0: index * 2.1 + 0.6 };

  if (data.key === 'earth') {
    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(data.radius * 1.015, 64, 32),
      new THREE.MeshStandardMaterial({ map: SURFACES.earthClouds(), transparent: true, depthWrite: false, roughness: 1 })
    );
    tiltGroup.add(clouds);
    body.clouds = clouds;
    const atm = new THREE.Mesh(new THREE.SphereGeometry(data.radius * 1.08, 48, 24), atmosphereMaterial(0x4f8dff, 2.6, 1.4));
    tiltGroup.add(atm);
  }
  if (data.key === 'venus') tiltGroup.add(new THREE.Mesh(new THREE.SphereGeometry(data.radius * 1.07, 48, 24), atmosphereMaterial(0xffd28a, 2.8, 0.9)));
  if (data.key === 'uranus') tiltGroup.add(new THREE.Mesh(new THREE.SphereGeometry(data.radius * 1.06, 48, 24), atmosphereMaterial(0x9ff3ff, 3.0, 0.7)));
  if (data.key === 'neptune') tiltGroup.add(new THREE.Mesh(new THREE.SphereGeometry(data.radius * 1.06, 48, 24), atmosphereMaterial(0x5b7cff, 3.0, 0.9)));
  if (data.key === 'saturn') tiltGroup.add(ringMesh('saturn', data.radius * 1.25, data.radius * 2.35));
  if (data.key === 'uranus') tiltGroup.add(ringMesh('uranus', data.radius * 1.55, data.radius * 2.1));

  addPicker(body, group, data.radius);
  body.orbitLine = orbitLine(data.distance);
  scene.add(group);
  bodies.push(body);
  return body;
}

function buildMoon() {
  const pivot = new THREE.Group();
  earthBody.group.add(pivot);
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(MOON.radius, 32, 16),
    new THREE.MeshStandardMaterial({ map: SURFACES.moon(), roughness: 1 })
  );
  mesh.position.x = MOON.distance;
  pivot.add(mesh);
  moonBody = { data: MOON, mesh, pivot, radius: MOON.radius };
  addPicker(moonBody, mesh, MOON.radius);
  bodies.push(moonBody);
}

function buildAsteroidBelt() {
  const count = 1600;
  const geo = new THREE.IcosahedronGeometry(0.14, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x8d8680, roughness: 1, flatShading: true });
  belt = new THREE.InstancedMesh(geo, mat, count);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 35 + Math.random() * 6.5;
    p.set(Math.cos(a) * r, (Math.random() - 0.5) * 1.4, Math.sin(a) * r);
    e.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    q.setFromEuler(e);
    const k = 0.3 + Math.random() ** 3 * 1.3;
    s.set(k, k * (0.6 + Math.random() * 0.6), k);
    belt.setMatrixAt(i, m.compose(p, q, s));
  }
  scene.add(belt);
}

/* =========================================================
   7. 이름표 · 정보 패널 · 행성 버튼
   ========================================================= */
function makeLabel(body) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'space-label';
  b.textContent = body.data.name;
  b.addEventListener('click', () => focusBody(body));
  labelsBox.appendChild(b);
  body.label = b;
}

function makeChip(body) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'space-chip';
  const dot = document.createElement('i');
  dot.style.background = body.data.color;
  b.append(dot, document.createTextNode(body.data.name));
  b.addEventListener('click', () => focusBody(body));
  chipsBox.appendChild(b);
  body.chip = b;
}

function showInfo(body) {
  const d = body.data;
  infoBody.innerHTML = '';
  const h = document.createElement('h3');
  const dot = document.createElement('i');
  dot.style.background = d.color;
  h.append(dot, document.createTextNode(d.name));
  const p = document.createElement('p');
  p.className = 'space-info-desc';
  p.textContent = d.desc;
  const ul = document.createElement('ul');
  ul.className = 'facts';
  d.facts.forEach(([k, v]) => {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = k;
    li.append(span, document.createTextNode(v));
    ul.appendChild(li);
  });
  infoBody.append(h, p, ul);
  infoPanel.hidden = false;
}

/* =========================================================
   8. 카메라 이동 (행성 따라가기)
   ========================================================= */
const OVERVIEW = new THREE.Vector3(0, 70, 150);
const state = { playing: true, speed: 1, simT: 0, focus: null };
const fly = { active: false, t: 0, dur: 1.6, fromCam: new THREE.Vector3(), fromTarget: new THREE.Vector3(), offset: new THREE.Vector3() };
const anchor = new THREE.Vector3();
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();

function bodyPos(body, out) { return body.mesh.getWorldPosition(out); }

function setActive(body) {
  bodies.forEach((b) => {
    if (b.chip) b.chip.classList.toggle('active', b === body);
    if (b.label) b.label.classList.toggle('active', b === body);
    if (b.orbitLine) b.orbitLine.material.opacity = b === body ? 0.75 : 0.22;
  });
}

function startFly(dur) {
  fly.active = true;
  fly.t = 0;
  fly.dur = dur;
  fly.fromCam.copy(camera.position);
  fly.fromTarget.copy(controls.target);
  controls.enabled = false;
}

function focusBody(body) {
  state.focus = body;
  const p = bodyPos(body, tmpV);
  const dir = tmpV2;
  if (body === sunBody) {
    dir.copy(camera.position).sub(p).normalize();
    dir.y = Math.max(dir.y, 0.3);
  } else {
    // 햇빛을 받는 낮 쪽에서 비스듬히 보도록 카메라를 놓아요
    const toSun = new THREE.Vector3(-p.x, 0, -p.z).normalize();
    const side = new THREE.Vector3(0, 1, 0).cross(toSun).normalize();
    dir.copy(toSun).multiplyScalar(0.75).addScaledVector(side, 0.5).add(new THREE.Vector3(0, 0.25, 0));
  }
  dir.normalize();
  fly.offset.copy(dir).multiplyScalar(body.radius * 5 + 4);
  controls.minDistance = body.radius * 1.6 + 0.6;
  startFly(1.6);
  showInfo(body);
  setActive(body);
}

function resetView(dur = 1.8) {
  state.focus = null;
  fly.offset.copy(OVERVIEW);
  controls.minDistance = 12;
  startFly(dur);
  infoPanel.hidden = true;
  setActive(null);
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function updateCamera(dt) {
  const p = state.focus ? bodyPos(state.focus, tmpV) : tmpV.set(0, 0, 0);
  if (fly.active) {
    fly.t = Math.min(1, fly.t + dt / fly.dur);
    const e = ease(fly.t);
    controls.target.lerpVectors(fly.fromTarget, p, e);
    camera.position.lerpVectors(fly.fromCam, tmpV2.copy(p).add(fly.offset), e);
    camera.lookAt(controls.target);
    if (fly.t >= 1) {
      fly.active = false;
      controls.enabled = true;
      anchor.copy(p);
    }
    return;
  }
  if (state.focus) {
    tmpV2.subVectors(p, anchor);
    camera.position.add(tmpV2);
    controls.target.add(tmpV2);
    anchor.copy(p);
  }
  controls.update();
}

/* =========================================================
   9. 이름표 위치
   ========================================================= */
function updateLabels(w, h) {
  if (labelsBox.hidden) return;
  bodies.forEach((b) => {
    if (!b.label) return;
    const showMoon = b !== moonBody || state.focus === earthBody || state.focus === moonBody;
    b.mesh.getWorldPosition(tmpV);
    tmpV.y += b.radius * 1.3;
    tmpV.project(camera);
    const visible = showMoon && tmpV.z < 1 && Math.abs(tmpV.x) < 1.05 && Math.abs(tmpV.y) < 1.05;
    b.label.style.display = visible ? '' : 'none';
    if (visible) {
      const x = (tmpV.x * 0.5 + 0.5) * w;
      const y = (-tmpV.y * 0.5 + 0.5) * h;
      b.label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    }
  });
}

/* =========================================================
   10. 시작
   ========================================================= */
async function init() {
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  } catch (err) {
    setLoading('이 브라우저에서는 3D(WebGL)를 쓸 수 없어요. 크롬 최신 버전으로 열어 주세요.');
    return;
  }
  const w = canvasBox.clientWidth, h = canvasBox.clientHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  canvasBox.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 5000);
  camera.position.set(0, 380, 640);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 12;
  controls.maxDistance = 420;
  controls.rotateSpeed = 0.6;

  scene.add(new THREE.PointLight(0xfff1dd, 3.2, 0, 0));
  scene.add(new THREE.AmbientLight(0x8a8fb5, 0.14));

  orbitGroup = new THREE.Group();
  scene.add(orbitGroup);

  setLoading('별과 은하를 뿌리고 있어요…');
  await nextFrame();
  buildStarfield();
  buildMilkyWay();
  buildNebulae();
  buildSun();
  buildAsteroidBelt();

  for (let i = 0; i < PLANETS.length; i++) {
    setLoading(`${PLANETS[i].name} 표면을 그리고 있어요… (${i + 1}/${PLANETS.length})`);
    await nextFrame();
    const body = buildPlanet(PLANETS[i], i);
    if (PLANETS[i].key === 'earth') earthBody = body;
  }
  buildMoon();

  bodies.forEach(makeLabel);
  [sunBody, ...bodies.filter((b) => PLANETS.includes(b.data))].forEach(makeChip);

  // 후처리: 태양이 빛나 보이도록 Bloom
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(w, h);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.95, 0.55, 0.9);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  bindUI();
  new ResizeObserver(onResize).observe(canvasBox);

  const clock = new THREE.Clock();
  let elapsed = 0;
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;
    const speed = state.playing ? state.speed : 0;
    state.simT += dt * speed;
    timeUniforms.forEach((u) => { u.value = elapsed; });

    const spinMul = Math.min(speed, 4);
    bodies.forEach((b) => {
      if (!b.group) return;
      const a = b.angle0 + (state.simT * Math.PI * 2) / (b.data.period * EARTH_YEAR_SECONDS);
      b.group.position.set(Math.cos(a) * b.data.distance, 0, -Math.sin(a) * b.data.distance);
      b.mesh.rotation.y += b.data.spin * dt * spinMul;
      if (b.clouds) b.clouds.rotation.y += b.data.spin * 1.15 * dt * spinMul;
    });
    moonBody.pivot.rotation.y = (state.simT * Math.PI * 2) / (MOON.period * EARTH_YEAR_SECONDS);
    sunBody.mesh.rotation.y += 0.02 * dt;
    belt.rotation.y += 0.012 * dt * speed;

    updateCamera(dt);
    updateLabels(canvasBox.clientWidth, canvasBox.clientHeight);
    composer.render();
  });

  loading.classList.add('hide');
  resetView(3.2);   // 멀리서 날아 들어오는 시작 연출
  window.__space3dReady = true;
}

function onResize() {
  const w = canvasBox.clientWidth, h = canvasBox.clientHeight;
  if (!w || !h) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
}

/* =========================================================
   11. 조작
   ========================================================= */
function bindUI() {
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const el = renderer.domElement;
  let down = null;

  function pick(e) {
    const r = el.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(pickables, false)[0];
    return hit ? hit.object.userData.body : null;
  }

  el.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  el.addEventListener('pointerup', (e) => {
    if (!down) return;
    const moved = (e.clientX - down[0]) ** 2 + (e.clientY - down[1]) ** 2;
    down = null;
    if (moved > 25) return;
    const body = pick(e);
    if (body) focusBody(body);
  });
  el.addEventListener('pointermove', (e) => {
    if (e.buttons) return;
    el.style.cursor = pick(e) ? 'pointer' : 'grab';
  });

  function setPlaying(on) {
    state.playing = on;
    playBtn.textContent = on ? '⏸ 일시정지' : '▶ 재생';
    playBtn.setAttribute('aria-pressed', on ? 'false' : 'true');
  }
  playBtn.addEventListener('click', () => setPlaying(!state.playing));

  function setSpeed() {
    state.speed = SPEEDS[Number(speedInput.value)];
    speedOut.textContent = state.speed === 0 ? '멈춤' : state.speed + 'x';
  }
  speedInput.addEventListener('input', setSpeed);
  setSpeed();

  orbitsBtn.addEventListener('click', () => {
    orbitGroup.visible = !orbitGroup.visible;
    orbitsBtn.setAttribute('aria-pressed', String(orbitGroup.visible));
  });
  labelsBtn.addEventListener('click', () => {
    labelsBox.hidden = !labelsBox.hidden;
    labelsBtn.setAttribute('aria-pressed', String(!labelsBox.hidden));
  });
  resetBtn.addEventListener('click', () => resetView());
  infoPanel.querySelector('.space-info-close').addEventListener('click', () => { infoPanel.hidden = true; });

  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, button, textarea')) return;
    if (e.key === ' ') { e.preventDefault(); setPlaying(!state.playing); }
    if (e.key === 'Escape') resetView();
  });
}

init().catch((err) => {
  console.error(err);
  setLoading('3D 우주를 만드는 중에 문제가 생겼어요. 새로고침해 주세요.');
});
