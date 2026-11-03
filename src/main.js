import "./style.css";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  agents,
  groups,
  byId,
  nameOf,
  pathFor,
  edges,
  validateRoutes,
} from "./data.js";
const $ = (s) => document.querySelector(s),
  errors = [];
window.addEventListener("error", (e) => errors.push(e.message));
window.addEventListener("unhandledrejection", (e) =>
  errors.push(String(e.reason)),
);
const params = new URLSearchParams(location.search),
  probe = document.createElement("canvas").getContext("webgl2");
const debug = probe?.getExtension("WEBGL_debug_renderer_info"),
  software =
    debug &&
    /SwiftShader|llvmpipe|Software/i.test(
      probe.getParameter(debug.UNMASKED_RENDERER_WEBGL),
    );
probe?.getExtension("WEBGL_lose_context")?.loseContext();
const quality =
    params.get("quality") ||
    localStorage.getItem("inferno-quality") ||
    (software ? "low" : "high"),
  low = quality === "low";
$("#quality").value = low ? "low" : "high";
const renderer = new T.WebGLRenderer({
  antialias: !low,
  preserveDrawingBuffer: true,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(low ? 0.5 : Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = !low;
renderer.shadowMap.type = T.PCFSoftShadowMap;
$("#scene").append(renderer.domElement);
const scene = new T.Scene();
scene.background = new T.Color("#241c23");
scene.fog = new T.Fog("#241c23", 85, 210);
const sky = new T.Mesh(
  new T.SphereGeometry(230, 32, 16),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: new T.Color("#0d1627") },
      bottom: { value: new T.Color("#6a3231") },
    },
    vertexShader:
      "varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "varying vec3 v; uniform vec3 top;uniform vec3 bottom;void main(){float h=clamp(normalize(v).y*1.7,0.,1.);gl_FragColor=vec4(mix(bottom,top,h),1.);}",
  }),
);
scene.add(sky);
const camera = new T.PerspectiveCamera(44, innerWidth / innerHeight, 0.3, 260);
camera.position.set(42, 44, 60);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 2, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.minDistance = 6;
controls.maxDistance = 110;
controls.maxPolarAngle = Math.PI * 0.47;
controls.minPolarAngle = 0.16;
controls.enablePan = true;
controls.maxTargetRadius = 35;
controls.cursor.set(0, 2, 0);
const hemi = new T.HemisphereLight("#aabdd9", "#302024", low ? 2.0 : 1.2);
scene.add(hemi);
const key = new T.DirectionalLight("#ffdab0", 3.8);
key.position.set(-25, 45, 20);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, {
  left: -34,
  right: 34,
  top: 34,
  bottom: -34,
  near: 1,
  far: 110,
});
key.shadow.bias = -0.0005;
key.shadow.normalBias = 0.04;
scene.add(key);
const rim = new T.DirectionalLight("#de5f38", 2);
rim.position.set(0, 20, -35);
scene.add(rim);
let composer;
if (!low) {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(
    new ShaderPass({
      uniforms: { tDiffuse: { value: null } },
      vertexShader:
        "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);if(any(isnan(c))||any(isinf(c)))c=vec4(0.,0.,0.,1.);gl_FragColor=clamp(c,0.,32.);}",
    }),
  );
  composer.addPass(
    new UnrealBloomPass(
      new T.Vector2(innerWidth, innerHeight),
      0.3,
      0.35,
      1.05,
    ),
  );
  composer.addPass(new OutputPass());
}
const manager = new T.LoadingManager();
manager.onProgress = (url, done, total) => {
  $("#load-progress").textContent = `${done} / ${total} assets`;
};
const loader = new T.TextureLoader(manager),
  gltf = new GLTFLoader(manager),
  tex = {};
function texture(file, repeat = 1, color = false) {
  const t = loader.load("/assets/" + file);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (color) t.colorSpace = T.SRGBColorSpace;
  return t;
}
for (const type of ["stone", "floor", "metal"])
  tex[type] = {
    map: texture(type + "-color.jpg", 1, true),
    normalMap: texture(type + "-normal.jpg"),
    roughnessMap: texture(type + "-rough.jpg"),
  };
const stone = low
  ? new T.MeshLambertMaterial({ map: tex.stone.map, color: "#676f78" })
  : new T.MeshStandardMaterial({
      ...tex.stone,
      color: "#676f78",
      roughness: 0.88,
      normalScale: new T.Vector2(0.65, 0.65),
    });
const floor = low
  ? new T.MeshLambertMaterial({ map: tex.floor.map, color: "#687078" })
  : new T.MeshStandardMaterial({
      ...tex.floor,
      color: "#687078",
      roughness: 0.92,
    });
const bronze = new T.MeshStandardMaterial({
  ...tex.metal,
  color: "#75634a",
  metalness: 0.7,
  roughness: 0.48,
  normalScale: new T.Vector2(0.2, 0.2),
});
const ember = new T.MeshStandardMaterial({
  color: "#dd8139",
  emissive: "#ff6025",
  emissiveIntensity: 0.9,
  roughness: 0.6,
});
const black = new T.MeshStandardMaterial({
  ...tex.stone,
  color: "#292833",
  roughness: 0.97,
});
const batches = new Map();
function add(geo, mat, x = 0, y = 0, z = 0, ry = 0, scale) {
  if (geo.index) {
    const indexed = geo;
    geo = geo.toNonIndexed();
    indexed.dispose();
  }
  const m = new T.Matrix4().compose(
    new T.Vector3(x, y, z),
    new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)),
    scale || new T.Vector3(1, 1, 1),
  );
  geo.applyMatrix4(m);
  if (!batches.has(mat)) batches.set(mat, []);
  batches.get(mat).push(geo);
}
function box(w, h, d, mat, x, y, z, ry = 0) {
  add(new T.BoxGeometry(w, h, d), mat, x, y, z, ry);
}
function cylinder(r, h, mat, x, y, z, r2 = r) {
  add(new T.CylinderGeometry(r, r2, h, 24), mat, x, y, z);
}
function annulus(ri, ro, y, h, mat, start = 0, len = Math.PI * 2) {
  const s = new T.Shape();
  s.absarc(0, 0, ro, start, start + len, false);
  s.absarc(0, 0, ri, start + len, start, true);
  s.closePath();
  const geo = new T.ExtrudeGeometry(s, {
    depth: h,
    bevelEnabled: mat !== ember,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.07,
    bevelThickness: 0.06,
    curveSegments: 96,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, y - h, 0);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3);
  add(geo, mat);
}
function curveTube(points, r, mat) {
  add(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points),
      points.length * 8,
      r,
      6,
      false,
    ),
    mat,
  );
}
function arch(x, y, z, rotation = 0, scale = 1) {
  const g = new T.Group();
  const local = [];
  function part(geo, px, py, pz = 0) {
    geo.translate(px, py, pz);
    geo.scale(scale, scale, scale);
    geo.rotateY(rotation);
    geo.translate(x, y, z);
    local.push(geo);
  }
  for (const side of [-1, 1]) {
    part(new T.CylinderGeometry(0.21, 0.29, 2.8, 10), side * 1.25, 1.5);
    part(new T.BoxGeometry(0.72, 0.25, 0.8), side * 1.25, 0.13);
    part(new T.BoxGeometry(0.6, 0.24, 0.65), side * 1.25, 2.8);
  }
  for (let j = 0; j < 11; j++) {
    const a = ((j + 0.5) * Math.PI) / 11;
    const geo = new T.BoxGeometry(0.39, 0.43, 0.58);
    geo.rotateZ(a - Math.PI / 2);
    part(geo, Math.cos(a) * 1.25, 2.8 + Math.sin(a) * 1.25);
  }
  local.forEach((geo) => add(geo, stone));
}
// Solid annular terraces: every top surface is backed by masonry, with capped parapets.
annulus(7, 14, 0, 3, floor);
annulus(14, 21, 3, 6, floor);
annulus(21, 28, 6, 9, floor);
cylinder(7, 3, floor, 0, -1.5, 0);
for (const [r, y] of [
  [7, 0],
  [14, 3],
  [21, 6],
  [28, 6],
]) {
  annulus(r - 0.18, r + 0.18, y + 0.22, 0.42, bronze);
  annulus(r - 0.022, r + 0.022, y + 0.45, 0.03, ember);
}
// Rising outer colonnade and broken inner ribs.
for (let i = 0; i < 34; i++) {
  const a = (i * Math.PI * 2) / 34;
  arch(Math.sin(a) * 26, 6, Math.cos(a) * 26, a, 1 + (i % 4) * 0.09);
}
for (let i = 0; i < 15; i++) {
  const a = (i * Math.PI * 2) / 15 + 0.1;
  if (i % 4 !== 0) arch(Math.sin(a) * 12.3, 0, Math.cos(a) * 12.3, a, 0.75);
}
// Five axial stairways descend towards the sanctuary. Steps remain visible between territories.
for (let k = 0; k < 5; k++) {
  const a = (k * Math.PI * 2) / 5 - 0.62;
  for (let j = 0; j < 18; j++) {
    const r = 11 + j * 0.67;
    box(
      2.1,
      0.21 + (j % 9) * 0.333,
      0.7,
      stone,
      Math.sin(a) * r,
      (j < 9 ? 0 : 3) + ((j % 9) * 0.333) / 2 + 0.105,
      Math.cos(a) * r,
      a,
    );
  }
}
const anchors = {
  0: new T.Vector3(0, 1.4, -8.6),
  12: new T.Vector3(0, 0, 2),
  11: new T.Vector3(-8, 0, 1),
};
const groupMats = {};
for (let k = 0; k < 5; k++) {
  const g = groups[k],
    a = (k * 2 * Math.PI) / 5 + 0.1;
  g.angle = a;
  g.center = new T.Vector3(Math.sin(a) * 17.5, 3, Math.cos(a) * 17.5);
  groupMats[g.id] = new T.MeshStandardMaterial({
    color: g.color,
    emissive: g.color,
    emissiveIntensity: 0.65,
    roughness: 0.5,
  });
  annulus(14.5, 14.6, 3.04, 0.05, groupMats[g.id], a - 0.41, 0.82);
  g.ids.forEach((id, j) => {
    const angle = a + (j === 0 ? 0 : j === 1 ? -0.23 : 0.23),
      r = j === 0 ? 16.1 : 18.7;
    anchors[id] = new T.Vector3(Math.sin(angle) * r, 3, Math.cos(angle) * r);
  });
  // Heraldic monument and flame-bowl columns define each territory.
  const bannerCanvas = document.createElement("canvas");
  bannerCanvas.width = 256;
  bannerCanvas.height = 512;
  const bc = bannerCanvas.getContext("2d");
  bc.fillStyle = "#202428";
  bc.fillRect(0, 0, 256, 512);
  bc.strokeStyle = g.color;
  bc.lineWidth = 5;
  bc.strokeRect(16, 16, 224, 480);
  bc.fillStyle = g.color;
  bc.font = "110px Georgia";
  bc.textAlign = "center";
  bc.fillText(g.id, 128, 220);
  bc.font = "18px sans-serif";
  bc.fillText("TERRITORY", 128, 290);
  bc.font = "16px sans-serif";
  bc.fillText("HEAD " + nameOf(g.head), 128, 330);
  const bt = new T.CanvasTexture(bannerCanvas);
  bt.colorSpace = T.SRGBColorSpace;
  bt.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const bannerGeo = new T.PlaneGeometry(1.5, 3, 8, 16);
  const bp = bannerGeo.attributes.position;
  for (let n = 0; n < bp.count; n++)
    bp.setZ(n, Math.sin(bp.getX(n) * 4) * 0.055);
  bannerGeo.computeVertexNormals();
  const banner = new T.Mesh(
    bannerGeo,
    new T.MeshStandardMaterial({
      map: bt,
      roughness: 0.95,
      side: T.DoubleSide,
    }),
  );
  banner.position.set(Math.sin(a) * 23.5, 10.5, Math.cos(a) * 23.5);
  banner.rotation.y = a;
  banner.castShadow = true;
  scene.add(banner);
  box(0.12, 6, 0.12, bronze, Math.sin(a) * 23.5, 9, Math.cos(a) * 23.5, a);
  box(1.9, 0.09, 0.09, bronze, Math.sin(a) * 23.5, 12, Math.cos(a) * 23.5, a);
  arch(Math.sin(a) * 22.7, 6, Math.cos(a) * 22.7, a, 1.4);
  for (const side of [-1, 1]) {
    const b = a + side * 0.42,
      x = Math.sin(b) * 19.7,
      z = Math.cos(b) * 19.7;
    cylinder(0.42, 1.1, stone, x, 3.55, z);
    cylinder(0.62, 0.22, bronze, x, 4.2, z, 0.32);
    cylinder(0.24, 0.25, ember, x, 4.42, z, 0.37);
  }
}
// Janus gate: paired doorways, archivolt, bronze threshold. Eray receives across one bridge.
arch(-1.7, 0, -0.1, 0, 1.2);
arch(1.7, 0, -0.1, 0, 1.2);
box(6.6, 0.45, 0.9, bronze, 0, 5.25, -0.1);
box(1.5, 0.25, 8.3, stone, 0, 0.13, -4.7);
for (let j = 0; j < 6; j++)
  box(3.4 - j * 0.25, 0.24, 3.3 - j * 0.25, stone, 0, 0.12 + j * 0.23, -8.6);
box(1.7, 2.2, 0.35, bronze, 0, 2.5, -9.1);
box(1.7, 0.4, 1.3, stone, 0, 1.6, -8.5);
for (const s of [-1, 1]) box(0.2, 0.7, 1.3, bronze, s * 0.9, 1.9, -8.5);
for (const x of [-0.82, 0.82]) box(0.05, 0.05, 7.5, ember, x, 0.3, -4.3);
// Continuous surrounding terrain, cliff buttresses and a silhouette horizon; never an exposed disk edge.
const terrain = new T.PlaneGeometry(480, 480, 80, 80);
terrain.rotateX(-Math.PI / 2);
const pa = terrain.attributes.position;
for (let i = 0; i < pa.count; i++) {
  const x = pa.getX(i),
    z = pa.getZ(i),
    r = Math.hypot(x, z);
  pa.setY(
    i,
    -4 +
      Math.max(0, r - 32) * 0.08 +
      (Math.sin(x * 0.17) * Math.cos(z * 0.14) +
        Math.sin(z * 0.06 + x * 0.09)) *
        Math.min(4, Math.max(0, r - 29) * 0.1),
  );
}
terrain.computeVertexNormals();
const tuv = terrain.attributes.uv;
for (let i = 0; i < tuv.count; i++)
  tuv.setXY(i, tuv.getX(i) * 80, tuv.getY(i) * 80);
add(terrain, black);
for (let i = 0; i < 60; i++) {
  const a = (i * 2 * Math.PI) / 60,
    r = 31 + (i % 5) * 1.4;
  const h = 5 + (i % 7) * 1.5;
  const geo = new T.CylinderGeometry(1.4, 2.7, h, 5, 1);
  add(
    geo,
    black,
    Math.sin(a) * r,
    h / 2 - 4,
    Math.cos(a) * r,
    a,
    new T.Vector3(1, 1, 1),
  );
}
// Continuous craggy mountain belt, with no disconnected cone bases.
const mountainVertices = [],
  mountainIndices = [];
for (let band = 0; band < 5; band++) {
  const r = 58 + band * 28;
  for (let i = 0; i <= 180; i++) {
    const a = (i * Math.PI * 2) / 180;
    const ridge =
      13 +
      Math.pow(Math.abs(Math.sin(a * 8.5) + 0.45 * Math.sin(a * 19)), 2) * 16;
    mountainVertices.push(
      Math.sin(a) * r,
      band === 0 ? -3 : band === 4 ? 2 : ridge * (band === 2 ? 1 : 0.45),
      Math.cos(a) * r,
    );
  }
}
for (let band = 0; band < 4; band++)
  for (let i = 0; i < 180; i++) {
    const a = band * 181 + i,
      b = a + 181;
    mountainIndices.push(a, b, a + 1, b, b + 1, a + 1);
  }
const mountains = new T.BufferGeometry();
mountains.setAttribute(
  "position",
  new T.Float32BufferAttribute(mountainVertices, 3),
);
mountains.setIndex(mountainIndices);
mountains.computeVertexNormals();
const mountainMesh = new T.Mesh(
  mountains,
  new T.MeshLambertMaterial({ color: "#292b32" }),
);
scene.add(mountainMesh);
// Tall skeletal buttresses create the descent's cathedral silhouette.
for (let i = 0; i < 5; i++) {
  const a = (i * Math.PI * 2) / 5 + 0.72;
  const pts = [
    new T.Vector3(Math.sin(a) * 27, 6, Math.cos(a) * 27),
    new T.Vector3(Math.sin(a) * 24, 12, Math.cos(a) * 24),
    new T.Vector3(Math.sin(a) * 17, 16, Math.cos(a) * 17),
    new T.Vector3(Math.sin(a) * 8, 13, Math.cos(a) * 8),
  ];
  curveTube(pts, 0.21, stone);
  curveTube(
    pts.map((p) => p.clone().add(new T.Vector3(0.3, 0, 0.3))),
    0.055,
    bronze,
  );
  cylinder(0.48, 3, stone, Math.sin(a) * 27, 7.5, Math.cos(a) * 27);
  cylinder(0.28, 13, stone, Math.sin(a) * 8, 6.5, Math.cos(a) * 8);
}
// Monumental gate towers and a radiant oculus, without blocking the receiving bridge.
for (const side of [-1, 1]) {
  box(1.1, 9.5, 1.2, stone, side * 2.5, 4.75, -0.25);
  box(1.5, 0.3, 1.6, bronze, side * 2.5, 9.6, -0.25);
  add(new T.ConeGeometry(0.7, 2, 4), stone, side * 2.5, 10.7, -0.25);
  for (let j = 0; j < 3; j++)
    box(0.1, 7.8, 0.1, bronze, side * 2.5 + (j - 1) * 0.26, 4.8, 0.4);
}
arch(0, 4.8, -0.25, 0, 2);
add(new T.TorusGeometry(0.78, 0.065, 8, 48), bronze, 0, 10.6, -0.3);
add(new T.TorusGeometry(0.55, 0.025, 6, 40), ember, 0, 10.6, -0.3);
// Scattered masonry fragments, not arbitrary floating debris.
for (let i = 0; i < 85; i++) {
  const a = i * 2.39996,
    r = 22 + (i % 7) * 0.65;
  box(
    0.4 + (i % 3) * 0.18,
    0.3 + (i % 4) * 0.11,
    0.6,
    stone,
    Math.sin(a) * r,
    6.15 + (i % 4) * 0.055,
    Math.cos(a) * r,
    a,
  );
}
for (const [mat, geos] of batches) {
  const merged = mergeGeometries(geos, false),
    m = new T.Mesh(merged, mat);
  m.castShadow = mat !== ember;
  m.receiveShadow = true;
  scene.add(m);
  geos.forEach((g) => g.dispose());
}
batches.clear();
// Soft contact AO for figures, also retained in LOW.
const aoCanvas = document.createElement("canvas");
aoCanvas.width = aoCanvas.height = 128;
const actx = aoCanvas.getContext("2d"),
  grad = actx.createRadialGradient(64, 64, 4, 64, 64, 63);
grad.addColorStop(0, "rgba(0,0,0,.8)");
grad.addColorStop(1, "rgba(0,0,0,0)");
actx.fillStyle = grad;
actx.fillRect(0, 0, 128, 128);
const aoTexture = new T.CanvasTexture(aoCanvas);
const entities = {},
  mixers = [],
  hitTargets = [],
  routeVisuals = [],
  labelNodes = [];
let time = 0,
  paused = false,
  speed = 1,
  selected = null,
  focused = "ALL",
  frame = 0,
  labels = true,
  ready = false;
function colorFor(a) {
  return (
    groups.find((g) => g.id === a.group)?.color ||
    (a.id === 11 ? "#e87371" : "#f6d49b")
  );
}
function makeLabel(a) {
  const el = document.createElement("button");
  el.className = "agent-label";
  el.style.setProperty("--agent-color", colorFor(a));
  el.innerHTML = `<span>${a.head ? "◆" : a.id === 11 ? "◇" : "·"} ${String(a.id).padStart(2, "0")}</span>${a.name}`;
  el.setAttribute("aria-label", `Select ${a.name}`);
  el.onclick = () => selectAgent(a.id);
  $("#labels").append(el);
  labelNodes.push({ el, id: a.id });
  return el;
}
for (const a of agents) makeLabel(a);
const eray = document.createElement("div");
eray.className = "agent-label eray-label";
eray.textContent = "ERAY · RECEIVER";
$("#labels").append(eray);
labelNodes.push({ el: eray, id: 0 });
const glowMats = {};
for (const a of agents)
  glowMats[a.id] = new T.MeshStandardMaterial({
    color: colorFor(a),
    emissive: colorFor(a),
    emissiveIntensity: 0.7,
    roughness: 0.4,
  });
function curveFor(edge) {
  const p = anchors[edge.from].clone().add(new T.Vector3(0, 0.25, 0)),
    q = anchors[edge.to].clone().add(new T.Vector3(0, 0.25, 0));
  const mid = p.clone().lerp(q, 0.5);
  mid.y = Math.max(p.y, q.y) + 1.7;
  return new T.QuadraticBezierCurve3(p, mid, q);
}
for (const edge of edges) {
  const curve = curveFor(edge),
    mat = new T.LineBasicMaterial({
      color: colorFor(byId[edge.from]),
      transparent: true,
      opacity: edge.from === 12 ? 0.6 : 0.2,
    }),
    line = new T.Line(
      new T.BufferGeometry().setFromPoints(curve.getPoints(70)),
      mat,
    );
  scene.add(line);
  const packet = new T.Mesh(
    new T.OctahedronGeometry(0.13),
    glowMats[edge.from],
  );
  scene.add(packet);
  routeVisuals.push({ edge, curve, line, packet });
}
// Warm drifting embers are atmosphere only, not agents or live events.
const particles = new T.BufferGeometry(),
  parr = new Float32Array(480 * 3);
for (let i = 0; i < 480; i++) {
  const a = i * 2.39996,
    r = 6 + (i % 37);
  parr[i * 3] = Math.sin(a) * r;
  parr[i * 3 + 1] = (i % 21) * 0.6;
  parr[i * 3 + 2] = Math.cos(a) * r;
}
particles.setAttribute("position", new T.BufferAttribute(parr, 3));
const sparks = new T.Points(
  particles,
  new T.PointsMaterial({
    color: "#f6a268",
    size: 0.065,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  }),
);
scene.add(sparks);
async function load() {
  try {
    const [env, body, walk] = await Promise.all([
      new RGBELoader(manager).loadAsync("/assets/sky.hdr"),
      gltf.loadAsync("/assets/emissary_rigged.glb"),
      gltf.loadAsync("/assets/emissary_walk.glb"),
    ]);
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(env).texture;
    scene.environmentIntensity = 0.45;
    env.dispose();
    pmrem.dispose();
    const bounds = new T.Box3().setFromObject(body.scene),
      height = bounds.max.y - bounds.min.y;
    console.info(
      "Emissary loaded",
      height,
      "walk clips",
      walk.animations.length,
    );
    if (!walk.animations.length) throw Error("Missing walk animation");
    for (const a of agents) {
      const root = new T.Group(),
        model = clone(body.scene);
      const size = a.id === 12 ? 2.25 : a.head ? 2.05 : 1.8;
      model.scale.setScalar(size / height);
      model.position.y = (-bounds.min.y * size) / height;
      model.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
          o.userData.agentId = a.id;
          if (o.material) {
            o.material = o.material.clone();
            o.material.envMapIntensity = 0.6;
          }
        }
      });
      root.add(model);
      root.position.copy(anchors[a.id]);
      scene.add(root);
      const mixer = new T.AnimationMixer(model);
      mixer.clipAction(walk.animations[0]).play();
      mixers.push(mixer);
      const shadow = new T.Mesh(
        new T.PlaneGeometry(1.9, 1.9),
        new T.MeshBasicMaterial({
          map: aoTexture,
          transparent: true,
          depthWrite: false,
        }),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.025;
      root.add(shadow);
      const halo = new T.Mesh(
        new T.TorusGeometry(a.head ? 0.65 : 0.5, 0.025, 6, 40),
        glowMats[a.id],
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.04;
      root.add(halo);
      // A color-coded lantern, hanging beside each distinct numbered emissary.
      const lantern = new T.Group();
      const stem = new T.Mesh(
        new T.CylinderGeometry(0.02, 0.02, 0.6, 6),
        bronze,
      );
      stem.position.y = 0.95;
      lantern.add(stem);
      const lamp = new T.Mesh(
        new T.CylinderGeometry(0.09, 0.09, 0.22, 6),
        glowMats[a.id],
      );
      lamp.position.y = 0.61;
      lantern.add(lamp);
      for (const y of [0.47, 0.75]) {
        const cap = new T.Mesh(new T.ConeGeometry(0.15, 0.12, 6), bronze);
        cap.position.y = y;
        lantern.add(cap);
      }
      lantern.position.x = 0.5;
      root.add(lantern);
      const hit = new T.Mesh(
        new T.CylinderGeometry(0.7, 0.7, 2.5, 8),
        new T.MeshBasicMaterial({ visible: false }),
      );
      hit.position.y = 1.25;
      hit.userData.agentId = a.id;
      root.add(hit);
      hitTargets.push(hit);
      entities[a.id] = { root, model, mixer, lantern };
    }
    ready = true;
    $("#loading").style.display = "none";
    selected = null;
    renderNav();
    if (params.get("view") === "detail") {
      selectAgent(13);
      focusGroup("E");
    }
    window.dispatchEvent(new Event("inferno-ready"));
  } catch (e) {
    errors.push(String(e));
    console.error(e);
    $("#loading p").textContent =
      "The scene could not load. Please reload to retry.";
  }
}
const destination = new T.Vector3(),
  desiredCamera = new T.Vector3();
let cameraTween = false;
function overview() {
  focused = "ALL";
  destination.set(0, 2, 0);
  desiredCamera.set(42, 44, 60);
  cameraTween = true;
  renderNav();
}
function focusGroup(id) {
  if (id === "ALL") return overview();
  focused = id;
  const g = groups.find((g) => g.id === id);
  destination.copy(g.center).add(new T.Vector3(0, 0.8, 0));
  desiredCamera
    .copy(g.center)
    .add(new T.Vector3(Math.sin(g.angle) * 6, 7, Math.cos(g.angle) * 6));
  cameraTween = true;
  renderNav();
  document.body.classList.remove("nav-open");
}
function selectAgent(id) {
  selected = id;
  const a = byId[id],
    g = groups.find((g) => g.id === a.group);
  const type =
    a.id === 12
      ? "CENTRAL GATEKEEPER"
      : a.id === 11
        ? "INDEPENDENT OVERSIGHT"
        : `GROUP ${a.group} · ${a.head ? "HEAD" : "MEMBER"}`;
  $("#detail").innerHTML =
    `<button class="close" aria-label="Close agent details">×</button><div class="eyebrow">${String(id).padStart(2, "0")} / ${type}</div><h3>${a.name}</h3><p class="role">${a.role}</p><dl><dt>Status</dt><dd>NOT CREATED</dd><dt>Head</dt><dd>${g ? nameOf(g.head) : a.id === 11 ? "Independent (no command head)" : "Eray · decision authority"}</dd><dt>Reports to</dt><dd>${nameOf(a.to)}</dd></dl><div class="path">${pathFor(id).map(nameOf).join(" → ")}</div><p class="note">${id === 11 ? "Analytically independent. Immutable review travels to Janus on a dedicated oversight lane; never directly to Eray." : id === 12 ? "Only Janus briefs Eray. Group summaries and immutable Momus review converge here." : a.group === "E" || id === 10 ? "Personal-domain confidentiality. No shared or external disclosure." : id === 9 ? "Existing connector-dependent workflows remain paused." : "Illustrative movement and briefs only. No autonomous work or external operations."}</p><p class="note">Approval required before communications, transactions, spending, contracts, disclosure or consequential changes. Never trade without specific authorization.</p>`;
  $("#detail .close").onclick = () => {
    $("#detail").innerHTML = "";
    selected = null;
    renderNav();
  };
  renderNav();
}
function renderNav() {
  $("#groups").innerHTML =
    `<button data-group="ALL" class="${focused === "ALL" ? "selected" : ""}"><b>◎</b> Entire descent</button>` +
    groups
      .map(
        (g) =>
          `<button data-group="${g.id}" style="--accent:${g.color}" class="${focused === g.id ? "selected" : ""}"><b>${g.id}</b> ${g.name}</button>`,
      )
      .join("");
  document
    .querySelectorAll("[data-group]")
    .forEach((b) => (b.onclick = () => focusGroup(b.dataset.group)));
  const list = agents.filter((a) => focused === "ALL" || a.group === focused);
  $("#count").textContent = list.length;
  $("#roster").innerHTML = list
    .map(
      (a) =>
        `<button data-agent="${a.id}" class="roster-row ${selected === a.id ? "selected" : ""}" style="--accent:${colorFor(a)}"><span class="num">${String(a.id).padStart(2, "0")}</span>${a.name}<span class="mark">${a.head ? "◆" : a.id === 11 ? "◇" : a.id === 12 ? "✦" : "●"}</span></button>`,
    )
    .join("");
  document.querySelectorAll("[data-agent]").forEach(
    (b) =>
      (b.onclick = () => {
        selectAgent(Number(b.dataset.agent));
        document.body.classList.remove("nav-open");
      }),
  );
}
renderNav();
$("#pause").onclick = () => {
  paused = !paused;
  $("#pause").textContent = paused ? "▶ Resume" : "Ⅱ Pause";
};
$("#reset").onclick = overview;
$("#speed").onchange = (e) => (speed = Number(e.target.value));
$("#labels-toggle").onclick = () => {
  labels = !labels;
  document.body.classList.toggle("labels-hidden", !labels);
  $("#labels-toggle").textContent = labels ? "Labels on" : "Labels off";
};
$("#quality").onchange = (e) => {
  localStorage.setItem("inferno-quality", e.target.value);
  const url = new URL(location);
  url.searchParams.set("quality", e.target.value);
  location.href = url;
};
$("#mobile-nav").onclick = () => document.body.classList.toggle("nav-open");
const ray = new T.Raycaster(),
  pointer = new T.Vector2();
let downX = 0,
  downY = 0;
renderer.domElement.addEventListener("pointerdown", (e) => {
  downX = e.clientX;
  downY = e.clientY;
  cameraTween = false;
});
renderer.domElement.addEventListener("pointerup", (e) => {
  if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return;
  pointer.set(
    (e.clientX / innerWidth) * 2 - 1,
    (-e.clientY / innerHeight) * 2 + 1,
  );
  ray.setFromCamera(pointer, camera);
  const hits = ray.intersectObjects(hitTargets);
  if (hits[0]) selectAgent(hits[0].object.userData.agentId);
});
window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer?.setSize(innerWidth, innerHeight);
});
const projected = new T.Vector3(),
  clock = new T.Clock();
let lastTransit = -1;
const scratch = new T.Vector3();
function advance(dt) {
  if (paused || document.hidden) return;
  time += dt * speed;
  for (const a of agents) {
    const ent = entities[a.id];
    if (!ent) continue;
    const t = time * 0.35 + a.id * 0.8,
      r = a.id === 12 ? 0.55 : a.id === 11 ? 0.8 : a.head ? 0.65 : 0.85;
    ent.root.position.copy(anchors[a.id]);
    ent.root.position.x += Math.sin(t) * r;
    ent.root.position.z += Math.cos(t) * r;
    ent.root.rotation.y = t + Math.PI / 2;
    ent.mixer.update(dt * speed * 0.55);
    ent.lantern.rotation.z = Math.sin(t * 6) * 0.05;
  }
  sparks.rotation.y = time * 0.008;
}
function draw() {
  const dt = Math.min(clock.getDelta(), 0.05);
  advance(dt);
  if (cameraTween) {
    camera.position.lerp(desiredCamera, 0.065);
    controls.target.lerp(destination, 0.065);
    if (camera.position.distanceTo(desiredCamera) < 0.04) cameraTween = false;
  }
  controls.update();
  camera.updateMatrixWorld();
  // Sequential phases: members -> heads; heads/review -> Janus; Janus -> Eray. No shortcut edges exist.
  const phase = Math.floor((time % 18) / 6);
  for (const r of routeVisuals) {
    const active =
      (phase === 0 && r.edge.kind === "member brief") ||
      (phase === 1 &&
        ["group brief", "immutable review"].includes(r.edge.kind)) ||
      (phase === 2 && r.edge.kind === "synthesis");
    r.packet.visible = active;
    const t = (time % 6) / 6;
    r.curve.getPoint(t, r.packet.position);
    r.line.material.opacity =
      selected && pathFor(selected).includes(r.edge.from) ? 0.65 : 0.16;
  }
  if (phase !== lastTransit) {
    $("#transit").textContent = [
      "Members → group heads",
      "Group heads + Momus review → Janus",
      "Janus → Eray · one synthesized brief",
    ][phase];
    lastTransit = phase;
  }
  const occupied = [];
  for (const l of labelNodes) {
    const a = byId[l.id],
      pos = entities[l.id]?.root.position || anchors[l.id];
    projected
      .copy(pos)
      .add(scratch.set(0, l.id === 0 ? 3.4 : a?.head ? 2.6 : 2.35, 0))
      .project(camera);
    const show =
      projected.z < 1 &&
      projected.z > -1 &&
      (focused === "ALL" ||
        !a ||
        a.group === focused ||
        a.id === 12 ||
        a.id === 11);
    l.el.style.display = show ? "block" : "none";
    const lx = (projected.x * 0.5 + 0.5) * innerWidth;
    let ly = (-projected.y * 0.5 + 0.5) * innerHeight;
    const w = l.el.offsetWidth || 100;
    for (
      let tries = 0;
      tries < 8 &&
      occupied.some(
        (b) =>
          Math.abs(b.x - lx) < (b.w + w) / 2 + 4 && Math.abs(b.y - ly) < 27,
      );
      tries++
    )
      ly -= 28;
    if (show) occupied.push({ x: lx, y: ly, w });
    l.el.style.left = lx + "px";
    l.el.style.top = ly + "px";
    l.el.classList.toggle("active", selected === l.id);
  }
  if (composer) composer.render();
  else renderer.render(scene, camera);
  frame++;
  requestAnimationFrame(draw);
}
window.__INFERNO__ = {
  getState: () => ({
    ready,
    quality,
    paused,
    speed,
    time,
    selected,
    focused,
    frame,
    agents: agents.map((a) => ({
      id: a.id,
      name: a.name,
      status: a.status,
      position: entities[a.id]?.root.position.toArray(),
    })),
    edges,
    routeValid: validateRoutes(),
    camera: camera.position.toArray(),
    target: controls.target.toArray(),
    errors,
  }),
  selectAgent,
  focusGroup,
  reset: overview,
  step: advance,
  frameStats: () => ({
    frame,
    calls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    geometries: renderer.info.memory.geometries,
    textures: renderer.info.memory.textures,
  }),
  setPaused: (p) => {
    if (paused !== p) $("#pause").click();
  },
};
load();
draw();
