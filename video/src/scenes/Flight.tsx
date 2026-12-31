/** Scene 6: 863 grades leave the file at once, each one finds its own cell on its own report card, and 91 lands last. Drawn in 3D, with a real shutter and lens. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import * as THREE from 'three';
import { GRADE_CELLS, SF9, TEXTS, at9 } from '../captured';
import { clamp, E, hash, keys, kick, lerp, noise, prog, spring } from '../lib/math';
import { SHUTTER, useFilm } from '../lib/film';
import { T } from '../timeline';

const NAMES = Object.keys(TEXTS), MARIA = NAMES.findIndex((n) => n.startsWith('Santos')); const W = SF9.w, H = SF9.h, WALL_Z = 11200;
/** Where each learner's card hangs: a 4 by 4 wall with Maria Clara near the middle. */
const PLACE = (() => { const free = Array.from({ length: 16 }, (_, i) => i).filter((i) => i !== 5); const out: number[] = []; NAMES.forEach((_, i) => { out.push(i === MARIA ? 5 : free.splice(Math.floor(hash(i * 3.7) * free.length), 1)[0]); }); return out; })();
type V3 = [number, number, number];
/** A smooth path through points in time. */
const track = (k: [number, number, number, number][]) => (t: number): V3 => {
  if (t <= k[0][0]) return [k[0][1], k[0][2], k[0][3]]; const n = k.length - 1; if (t >= k[n][0]) return [k[n][1], k[n][2], k[n][3]]; let i = 0; while (t > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], p = k[Math.max(0, i - 1)], q = k[Math.min(n, i + 2)], d = b[0] - a[0], u = (t - a[0]) / d, u2 = u * u, u3 = u2 * u; const out: number[] = [];
  for (let c = 1; c < 4; c++) { const ma = i === 0 ? 0 : ((b[c] - p[c]) / (b[0] - p[0])) * d, mb = i + 1 === n ? 0 : ((q[c] - a[c]) / (q[0] - a[0])) * d; out.push((2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * ma + (-2 * u3 + 3 * u2) * b[c] + (u3 - u2) * mb); }
  return out as V3;
};
const local = (ref: string): [number, number] => { const b = at9(ref); return [b.x + b.w / 2 - W / 2, H / 2 - (b.y + b.h / 2)]; };
const HOME: V3 = (() => { const [x, y] = local('AA9'); const c = PLACE[MARIA]; return [-((c % 4) * 1560 - 2340 + x), 1530 - Math.floor(c / 4) * 1100 + y, WALL_Z]; })();
const LAND_FROM = T.land - 0.75;
const hero = track([[T.burst, 0, 0, 0], [T.burst + 0.7, 260, 210, 1700], [47.7, -620, 330, 3500], [49.0, 820, -340, 5600], [50.3, -520, 420, 7600], [51.7, 700, 260, 9000], [LAND_FROM, HOME[0] + 34, HOME[1] + 46, WALL_Z - 700], [T.land, HOME[0], HOME[1], WALL_Z - 3]]);
const eye = track([[T.burst, 0, 0, 1350], [46.6, -60, 60, 2150], [47.35, -420, 260, 2050], [48.2, 240, 330, 2700], [49.4, -420, 330, 4700], [50.6, -1250, 760, 5950], [51.9, -260, 330, 5750], [LAND_FROM - 0.1, HOME[0] + 120, HOME[1] + 40, WALL_Z - 1500], [T.land, HOME[0] + 26, HOME[1] - 4, WALL_Z - 226]]);
/** Edges are smoothed by the many exposures; only quick previews need help from the graphics card. */
export const MSAA = 0;
const LENS = 46, TAN = Math.tan((LENS * Math.PI) / 360);
/** Pixels per card unit when 91 lands, so the next scene can pick the picture up at the same size. */
export const LAND_ZOOM = 1080 / (2 * 226 * TAN);

interface Grade { card: number; x: number; y: number; w: number; at: number; dur: number; h: number[]; text: string }
const GRADES: Grade[] = NAMES.flatMap((name, card) => GRADE_CELLS.map((ref, j) => ({ ref, j, text: TEXTS[name][ref] })).filter((g) => !(card === MARIA && g.ref === 'AA9') && !(name.startsWith('Penitente') && g.ref === 'AC11') && g.text).map((g) => { const n = card * 54 + g.j, [x, y] = local(g.ref); return { card, x, y, w: at9(g.ref).w, text: g.text, at: 50.1 + hash(card * 9.1) * 0.7 + (g.j / 54) * 2.25 + hash(n) * 0.12, dur: 1.25 + hash(n + 5) * 0.5, h: [1, 2, 3, 4, 5, 6, 7].map((k) => hash(n * 1.37 + k * 19.7)) }; }));
/** For the sound: when each grade lands, how far to the left or right, and what it says. */
export const GRADE_LIST = GRADES.map((g) => ({ at: g.at, pan: ((PLACE[g.card] % 4) - 1.5) / 1.5, text: g.text }));

/** Pictures of the numbers: a rounded tile (red = shape, green = digits) and plain ink as the form prints it. */
function atlas(labels: string[], hi = 1) {
  const cw = 256 * hi, chT = 116 * hi, chI = 68 * hi, cols = 8, rows = Math.ceil(labels.length / cols); const make = (h: number, draw: (c: CanvasRenderingContext2D, s: string, layer: 0 | 1) => void) => {
    const layers = [0, 1].map((layer) => { const c = document.createElement('canvas'); c.width = cw * cols; c.height = h * rows; const g = c.getContext('2d', { willReadFrequently: true })!; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; labels.forEach((s, i) => { g.save(); g.translate((i % cols) * cw, Math.floor(i / cols) * h); draw(g, s, layer as 0 | 1); g.restore(); }); return g.getImageData(0, 0, c.width, c.height); });
    const out = new Uint8Array(layers[0].data.length); for (let i = 0; i < out.length; i += 4) { out[i] = layers[0].data[i]; out[i + 1] = layers[1].data[i]; out[i + 3] = 255; }
    const t = new THREE.DataTexture(out, cw * cols, h * rows, THREE.RGBAFormat); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 2; t.needsUpdate = true; return t; };
  const tile = make(chT, (g, s, layer) => { if (layer === 0) { g.beginPath(); g.roundRect(3 * hi, 3 * hi, cw - 6 * hi, chT - 6 * hi, 17 * hi); g.fill(); } else { g.font = `750 ${84 * hi}px "Inter Big"`; g.fillText(s, cw / 2, chT * 0.54); } });
  const ink = make(chI, (g, s, layer) => { if (layer === 1) { g.font = `400 ${64 * hi}px Carlito`; g.fillText(s, cw / 2, chI * 0.54); } }); return { tile, ink, cols, rows };
}
const VERT = `attribute vec3 iPos; attribute vec4 iA; attribute vec4 iB; attribute vec3 iX; attribute vec3 iY; varying vec2 vT; varying vec2 vI; varying float vLand; varying float vGlow; varying float vHero; varying float vDepth; varying vec2 vQ; varying vec2 vG; varying float vIn; varying float vShade; uniform vec2 grid;
void main(){ vec4 c = viewMatrix*vec4(iPos,1.); float s=sin(iA.x), k=cos(iA.x); vec3 bx=vec3(k,s,0.)*iB.x, by=vec3(-s,k,0.); vec3 lx=(viewMatrix*vec4(iX,0.)).xyz, ly=(viewMatrix*vec4(iY,0.)).xyz; float L=iA.z; vec3 ax=mix(bx,lx,L), ay=normalize(mix(by,ly,L)); vec2 size=mix(vec2(62.,28.)*iA.y, vec2(iB.y,13.6), L*(1.-iB.z)); size=mix(size, mix(vec2(62.,28.)*iA.y, vec2(59.,17.), L), iB.z); c.xyz += ax*position.x*size.x + ay*position.y*size.y;
 float id=floor(iA.w); vShade=fract(iA.w); vec2 cell=vec2(mod(id,grid.x), floor(id/grid.x)); vec2 q=vec2(uv.x,1.-uv.y); vT=(cell+q)/grid; vI=vT; float kx=(size.x/size.y)/2.2143; vG=(cell+vec2(.5+(q.x-.5)*kx, q.y))/grid; vIn=(q.x-.5)*kx; vQ=uv; vLand=L; vGlow=iB.w; vHero=iB.z; vDepth=-c.z; gl_Position=projectionMatrix*c; }`;
const FRAG = `precision highp float; uniform sampler2D tile; uniform sampler2D ink; uniform vec3 navy; uniform vec3 fogC; uniform float fogA; varying vec2 vT; varying vec2 vI; varying float vLand; varying float vGlow; varying float vHero; varying float vDepth; varying vec2 vQ; varying vec2 vG; varying float vIn; varying float vShade;
void main(){ vec4 a=texture2D(tile,vT); a.g=abs(vIn)<.48?texture2D(tile,vG).g:0.; float land=vLand*(1.-vHero); if(mix(a.r,1.,land)<.5) discard; float g=mix(a.g,texture2D(ink,vI).g,land); vec3 body=mix(mix(vec3(.93,.95,1.),vec3(1.),land), vec3(.913,.376,.0176), vHero); body*=mix(1., (.82+.18*vQ.y)*mix(vec3(.50,.62,.92),vec3(1.),mix(smoothstep(.05,.75,vShade),1.,vHero)).b, 1.-land); body=mix(body*mix(vec3(.62,.76,1.),vec3(1.),mix(smoothstep(.05,.7,vShade),1.,vHero)), body, land); body+=vHero*vec3(.10,.07,.03)*smoothstep(.86,.97,vQ.y); vec3 digit=mix(navy, vec3(.004), land); vec3 col=mix(body,digit,g); col=mix(col, vec3(1.,.55,.08), vGlow*(1.-g)*.75); float f=mix(smoothstep(1300.,8200.,vDepth)*.9, smoothstep(5200.,13500.,vDepth), land)*fogA*(1.-vHero*.75); gl_FragColor=vec4(mix(col,fogC,f),1.); }`;

function build(canvas: HTMLCanvasElement) {
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: true }); gl.setPixelRatio(1); gl.setSize(1920, 1080, false); gl.autoClear = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(LENS, 16 / 9, 4, 30000); const deep = new THREE.Color('#0b1424'); scene.fog = new THREE.Fog(deep, 5200, 13500);
  // A room made of cells.
  const pts: number[] = []; for (const y of [-2500, 2700]) { for (let x = -9300; x <= 9300; x += 620) pts.push(x, y, -1500, x, y, 14500); for (let z = -1400; z <= 14500; z += 280) pts.push(-9300, y, z, 9300, y, z); }
  const room = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)), new THREE.LineBasicMaterial({ color: '#2c4270', transparent: true, opacity: 0.55 })); scene.add(room);
  const wall = new THREE.Group(); wall.rotation.y = Math.PI; wall.position.z = WALL_Z; scene.add(wall); const plane = new THREE.PlaneGeometry(W, H); const loader = new THREE.TextureLoader();
  const cards = NAMES.map((_, i) => { const m = new THREE.MeshBasicMaterial({ color: '#ffffff' }); const mesh = new THREE.Mesh(plane, m); const back = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ color: '#c9d5e8' })); back.rotation.y = Math.PI; back.position.z = -4; mesh.add(back); wall.add(mesh); return { mesh, m, i }; });
  const labels = [...new Set([...GRADES.map((g) => g.text), '91'])]; const at = atlas(labels); const n = GRADES.length + 1; const geo = new THREE.InstancedBufferGeometry(); geo.index = plane.index; geo.setAttribute('position', new THREE.PlaneGeometry(1, 1).attributes.position); geo.setAttribute('uv', plane.attributes.uv); geo.instanceCount = n;
  const attr = (name: string, size: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a; }; const iPos = attr('iPos', 3), iA = attr('iA', 4), iB = attr('iB', 4), iX = attr('iX', 3), iY = attr('iY', 3);
  const big = atlas(['91'], 4); const uniforms = { tile: { value: at.tile }, ink: { value: at.ink }, grid: { value: new THREE.Vector2(at.cols, at.rows) }, navy: { value: new THREE.Color('#14213d') }, fogC: { value: deep }, fogA: { value: 1 } };
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, side: THREE.DoubleSide }); const flock = new THREE.Mesh(geo, mat); flock.frustumCulled = false; scene.add(flock);
  const g1 = new THREE.InstancedBufferGeometry(); g1.index = plane.index; g1.setAttribute('position', geo.attributes.position); g1.setAttribute('uv', geo.attributes.uv); g1.instanceCount = 1; const one = (name: string, size: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(size), size); g1.setAttribute(name, a); return a; }; const hP = one('iPos', 3), hA = one('iA', 4), hB = one('iB', 4), hX = one('iX', 3), hY = one('iY', 3);
  const heroMesh = new THREE.Mesh(g1, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...uniforms, tile: { value: big.tile }, ink: { value: big.ink }, grid: { value: new THREE.Vector2(big.cols, big.rows) } }, side: THREE.DoubleSide })); heroMesh.frustumCulled = false; heroMesh.renderOrder = 2; scene.add(heroMesh);
  // Many quick exposures are added up into one frame.
  const rt = new THREE.WebGLRenderTarget(1920, 1080, { type: THREE.HalfFloatType, samples: MSAA }), sum = new THREE.WebGLRenderTarget(1920, 1080, { type: THREE.HalfFloatType, depthBuffer: false }); const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; const flat = new THREE.OrthographicCamera(); const FULL = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const add = new THREE.ShaderMaterial({ vertexShader: FULL, fragmentShader: 'uniform sampler2D m; uniform float k; varying vec2 v; void main(){ gl_FragColor=texture2D(m,v)*k; }', uniforms: { m: { value: rt.texture }, k: { value: 1 } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false });
  const show = new THREE.ShaderMaterial({ vertexShader: FULL, fragmentShader: 'uniform sampler2D m; uniform float t; uniform float vig; varying vec2 v; float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);} void main(){ vec4 c=texture2D(m,v); vec3 x=c.a>0.?c.rgb/c.a:vec3(0.); vec2 q=v-.5; x*=1.-dot(q,q)*.55*c.a*vig; x=clamp(x,0.,1.); vec3 s=mix(x*12.92, 1.055*pow(max(x,vec3(1e-5)),vec3(1./2.4))-.055, step(.0031308,x)); s+=(h(gl_FragCoord.xy)-.5)/255.*2.; gl_FragColor=vec4(s*c.a,c.a); }', uniforms: { m: { value: sum.texture }, t: { value: 0 }, vig: { value: 1 } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Vector3(), ax = new THREE.Vector3(), ay = new THREE.Vector3(), az = new THREE.Vector3();

  const pose = (t: number) => {
    const e = eye(t), hh = hero(t), clear = 430 * E.io2(prog(t, 46.7, 0.6)) * (1 - E.io2(prog(t, 52.2, 0.8))), sx = hh[0] - e[0], sy = hh[1] - e[1], sz = hh[2] - e[2], sl = sx * sx + sy * sy + sz * sz;
    const settle = E.io3(prog(t, 50.6, 2.2));
    cards.forEach(({ mesh, i }) => { const c = PLACE[i], r = (k: number) => hash(i * 7.3 + k) * 2 - 1, loose = 1 - settle, d = t - 46; mesh.position.set((c % 4) * 1560 - 2340 + r(1) * 260 * loose, 1530 - Math.floor(c / 4) * 1100 + (r(2) * 240 + Math.sin(d * 0.9 + i) * 50) * loose, (r(3) * 1300) * loose); mesh.rotation.set(r(4) * 0.42 * loose, (r(5) * 0.6 + Math.sin(d * 0.7 + i * 2) * 0.12) * loose, r(6) * 0.16 * loose); mesh.updateMatrix(); });
    wall.updateMatrixWorld(true);
    GRADES.forEach((g, k) => {
      const [h1, h2, h3, h4, h5, h6, h7] = g.h; M.copy(cards[g.card].mesh.matrixWorld); P.set(g.x, g.y, 1.2).applyMatrix4(M); M.extractBasis(ax, ay, az);
      const out = T.burst + h1 * h1 * 0.95, L = E.io3(prog(t, g.at - g.dur, g.dur)), grow = E.out3(prog(t, out, 1.5)); const b = hero(t - (h2 - 0.42) * 1.15); const a = h3 * 6.283 + (t - 46) * (0.7 + h4 * 1.1) * (h5 > 0.24 ? 1 : -1), r = (330 + 1500 * h6 * h6 + 260 * h6) * grow;
      Q.set(b[0] + Math.cos(a) * r + noise(t * 0.8, k) * 90, b[1] + Math.sin(a) * r * 0.66 + noise(t * 0.7, k + 900) * 80, Math.max(b[2], -40) + (h7 - 0.5) * 2100 * grow);
      if (clear > 1) { const u = clamp(((Q.x - e[0]) * sx + (Q.y - e[1]) * sy + (Q.z - e[2]) * sz) / sl, -0.25, 1.05), cx = Q.x - e[0] - sx * u, cy = Q.y - e[1] - sy * u, cz = Q.z - e[2] - sz * u, d = Math.hypot(cx, cy, cz) || 1, need = clear * (0.55 + 0.45 * (1 - Math.max(0, u))); if (d < need) { const push = ((need - d) / d) * 0.96; Q.x += cx * push; Q.y += cy * push; Q.z += cz * push * 0.3; } }
      const f = (1 - L) * (1 - L) * 700; P.addScaledVector(az, f); const lift = L >= 1 ? 0 : 1; iPos.setXYZ(k, lerp(Q.x, P.x, L), lerp(Q.y, P.y, L), lerp(Q.z, P.z, L));
      const born = E.out3(prog(t, out, 0.35)), turn = (noise(t * 0.55, k + 50) * 0.7 + (h4 - 0.5) * 0.5) * (1 - L), flash = t > g.at ? Math.exp(-(t - g.at) * 5) : 0; iA.setXYZW(k, turn, (1.35 + h5 * 0.75) * born * lift + (1 - lift), clamp((L - 0.86) / 0.14), labels.indexOf(g.text) + 0.02 + 0.9 * h7); iB.setXYZW(k, 0.55 + 0.45 * Math.abs(Math.cos(t * (0.5 + h2) + h3 * 6)) * (1 - L) + 0.45 * L, g.w - 6, 0, flash); iX.setXYZ(k, ax.x, ax.y, ax.z); iY.setXYZ(k, ay.x, ay.y, ay.z);
    });
    [iPos, iA, iB, iX, iY].forEach((x) => { x.needsUpdate = true; });
    // 91: always in the middle of it.
    const h = hero(t), near = E.io3(prog(t, LAND_FROM, T.land - LAND_FROM)); hP.setXYZ(0, h[0], h[1], h[2]); hA.setXYZW(0, noise(t * 0.9, 77) * 0.34 * (1 - near) + kick(t, LAND_FROM - 0.1, 1.6, 3) * 0.12, lerp(3.3 * E.out3(prog(t, T.burst, 0.3)), 1, near), near, 0); hB.setXYZW(0, 1, 59, 1, 0); hX.setXYZ(0, -1, 0, 0); hY.setXYZ(0, 0, 1, 0); [hP, hA, hB, hX, hY].forEach((x) => { x.needsUpdate = true; });
  };
  const aim = (t: number, jx: number, jy: number, px = 0, py = 0) => {
    const e = eye(t), h = hero(t + 0.12 * (1 - prog(t, 53, 1))); const turnAround = E.io3(prog(t, 46.28, 1.05)); const wide = E.io2(prog(t, 49.7, 0.9)) * (1 - E.io2(prog(t, 52.0, 0.9))); const go = E.io3(prog(t, 52.6, 1.1)); const lx = lerp(lerp(h[0], 0, wide), HOME[0] + 26, go), ly = lerp(lerp(h[1], -60, wide), HOME[1] - 4, go), lz = lerp(lerp(h[2], WALL_Z, wide), WALL_Z, go);
    const want = Math.atan2(lx - e[0], -(lz - e[2])), yaw = t < 47.6 ? lerp(0, want < 0 ? want + 2 * Math.PI : want, turnAround) : want; const dist = Math.hypot(lx - e[0], lz - e[2]), pitch = Math.atan2(ly - e[1], dist) * turnAround; const roll = keys(t, [[46.2, 0], [47.0, 0.26, E.io2], [48.3, -0.1, E.io2], [49.6, 0.12, E.io2], [51.0, -0.05, E.io2], [53, 0, E.io2]]);
    cam.position.set(e[0], e[1], e[2]); cam.rotation.set(0, 0, 0); cam.rotation.order = 'YXZ'; cam.rotation.y = -yaw; cam.rotation.x = pitch; cam.rotation.z = roll; cam.updateMatrixWorld(true);
    // The lens: look from a slightly different point, keep the plane of 91 still.
    const focus = Math.max(120, Math.hypot(h[0] - e[0], h[1] - e[1], h[2] - e[2])), open = keys(t, [[46, 10], [47.5, 16], [50.6, 10], [53, 7], [54, 1.2]]); const dx = jx * open, dy = jy * open; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] += -(dx / focus) / (TAN * (16 / 9)); cam.projectionMatrix.elements[9] += -(dy / focus) / TAN; cam.projectionMatrix.elements[8] += px / 960; cam.projectionMatrix.elements[9] += py / 540; cam.translateX(dx); cam.translateY(dy); cam.updateMatrixWorld(true);
  };
  const render = (t: number, N: number, k0 = 0, K = 1, parts = 1) => {
    const bg = E.io2(prog(t, T.burst + 0.05, 0.55)); uniforms.fogA.value = bg; (room.material as THREE.LineBasicMaterial).opacity = 0.55 * bg; wall.visible = t > 46.9; gl.setRenderTarget(sum); gl.setClearColor(0x000000, 0); gl.clear();
    for (let s = 0; s < N; s++) { const q = s * K + k0, all = N * K, u = N > 1 ? ((s + 0.5) / N - 0.5) * SHUTTER / 60 * 1.25 / parts : 0, r = all > 1 ? Math.sqrt((q + 0.5) / all) : 0, a = q * 2.399963; pose(t + u); aim(t + u, r * Math.cos(a), r * Math.sin(a), all > 1 ? ((q * 0.7548777) % 1) - 0.5 : 0, all > 1 ? ((q * 0.5698403) % 1) - 0.5 : 0); gl.setRenderTarget(rt); gl.setClearColor(deep, bg); gl.clear(); gl.render(scene, cam); add.uniforms.k.value = 1 / N; quad.material = add; gl.setRenderTarget(sum); gl.render(quad, flat); }
    quad.material = show; show.uniforms.t.value = (t * 60) % 97; show.uniforms.vig.value = 1 - E.io2(prog(t, 53.2, 0.7)); gl.setRenderTarget(null); gl.setClearColor(0x000000, 0); gl.clear(); gl.render(quad, flat);
  };
  return Promise.all(cards.map(async ({ m, i }) => { const tex = await loader.loadAsync(staticFile(`tex/card-${String(i).padStart(2, '0')}.jpg`)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; m.map = tex; m.needsUpdate = true; })).then(() => ({ render, dispose: () => { gl.dispose(); rt.dispose(); sum.dispose(); } }));
}
export function Flight({ t, quality = 16 }: { t: number; quality?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null), kit = useRef<Awaited<ReturnType<typeof build>> | null>(null); const [ready, setReady] = useState(false); const [handle] = useState(() => delayRender('the flight'));
  useEffect(() => { let live = true; void build(canvas.current!).then((k) => { if (!live) { k.dispose(); return; } kit.current = k; setReady(true); continueRender(handle); }); return () => { live = false; kit.current?.dispose(); kit.current = null; }; }, [handle]);
  const film = useFilm(); useLayoutEffect(() => { if (ready) kit.current?.render(t, quality, film.index, film.total, film.samples); });
  void spring; return <canvas ref={canvas} width={1920} height={1080} style={{ position: 'absolute', inset: 0, width: 1920, height: 1080 }} />;
}
