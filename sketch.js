import * as T from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
// Random numbers and arrays (weeks 2–4).
const seed = Math.floor(Math.random() * 4294967296);
function r() { return Math.random(); }
function pick(array) { return array[Math.floor(r() * array.length)]; }
document.querySelector('#edition').textContent = 'ROOM / ' + seed.toString(16).toUpperCase();
const menu = document.querySelector('#menu'), menuToggle = document.querySelector('#menuToggle'), nav = document.querySelector('.nav'), introPanel = document.querySelector('#info');
function setMenu(open) { menu.hidden = !open; menuToggle.setAttribute('aria-expanded', String(open)); }
function closeMenu() { setMenu(false); }
nav.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse')
    setMenu(true); });
nav.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse')
    closeMenu(); });
menuToggle.onclick = e => { if (e.detail === 0 || !matchMedia('(hover: hover)').matches)
    setMenu(menu.hidden);
else
    setMenu(true); };
nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget))
    closeMenu(); });
document.addEventListener('pointerdown', e => { if (!e.target.closest('.nav'))
    closeMenu(); });
function closeIntro() { introPanel.hidden = true; menuToggle.focus(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') {
    closeMenu();
    if (!introPanel.hidden)
        closeIntro();
} });
document.querySelector('#intro').onclick = () => { introPanel.hidden = false; closeMenu(); document.querySelector('#closeIntro').focus(); };
document.querySelector('#closeIntro').onclick = closeIntro;
// Reload normally so the browser can reuse cached models.
document.querySelector('#resetRoom').onclick = function () { location.reload(); };
// Three.js setup: camera, scene and renderer (library-specific).
const scene = new T.Scene();
scene.background = new T.Color(0x071b1d);
const camera = new T.PerspectiveCamera(78, innerWidth / innerHeight, .05, 60);
camera.position.set(0, 1.65, 0);
const renderer = new T.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = .92;
document.body.prepend(renderer.domElement);
document.querySelector('#error').remove();
// Draw surface textures using the 2D canvas API.
function texture(type, base) { let c = document.createElement('canvas'); c.width = c.height = 512; let x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 19000; i++) {
    let a = r() * 512, b = r() * 512;
    x.fillStyle = r() < .5 ? 'rgba(0,0,0,.055)' : 'rgba(255,255,255,.045)';
    x.fillRect(a, b, type === 'wood' ? r() * 90 + 3 : r() * 5 + 1, type === 'wood' ? 1 : r() * 5 + 1);
} if (type === 'wood') {
    for (let y = 0; y < 512; y += 64) {
        x.fillStyle = '#0004';
        x.fillRect(0, y, 512, 2);
    }
} if (type === 'wall') {
    for (let i = 0; i < 70; i++) {
        let a = r() * 512, b = r() * 512, g = x.createRadialGradient(a, b, 0, a, b, 30 + r() * 60);
        g.addColorStop(0, '#17252255');
        g.addColorStop(1, '#17252200');
        x.fillStyle = g;
        x.fillRect(0, 0, 512, 512);
    }
} if (type === 'cloth') {
    x.fillStyle = '#ffffff13';
    for (let i = 0; i < 512; i += 4) {
        x.fillRect(i, 0, 1, 512);
        x.fillRect(0, i, 512, 1);
    }
} let t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; }
function mat(type, color, rough = .8, metal = 0) { let map = texture(type, color); return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: type === 'wall' ? .045 : .012, roughness: rough, metalness: metal }); }
const palettes = [['Deep petrol', '#234744', '#687e73', '#514637', '#365b58'], ['Oxidized teal', '#305652', '#829287', '#655440', '#466d68'], ['Dark jade', '#193b35', '#61786b', '#4b4134', '#32534b'], ['Weathered cyan', '#345653', '#8a9585', '#584b3b', '#50716b'], ['Smoked green', '#253f39', '#748174', '#463d32', '#3b5b51']];
let previous = {};
try {
    previous = JSON.parse(sessionStorage.getItem('roomDesign') || '{}');
}
catch { }
;
function different(a, last) { return pick(a.filter(v => v !== last)); }
const palette = different(palettes.map(v => v[0]), previous.palette), pal = palettes.find(v => v[0] === palette);
const wp = different(['Stripe', 'Botanical', 'Art Deco', 'Damask', 'Plaster'], previous.wp), fp = different(['Checker', 'Floral tile', 'Terrazzo', 'Herringbone', 'Geometric tile'], previous.fp);
const layout = different([0, 1, 2, 3], previous.layout);
try {
    sessionStorage.setItem('roomDesign', JSON.stringify({ palette, wp, fp, layout }));
}
catch { }
;
document.querySelector('#edition').textContent = `ROOM / ${seed.toString(16).toUpperCase()} · ${palette} / ${wp} / ${fp} / L${layout + 1}`;
function pattern(kind, base, accent, rx, ry) {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const x = c.getContext('2d');
    x.fillStyle = base;
    x.fillRect(0, 0, 512, 512);
    x.fillStyle = accent;
    x.strokeStyle = accent;
    function ellipse(a, b, rx, ry, rot = 0) { x.beginPath(); x.ellipse(a, b, rx, ry, rot, 0, Math.PI * 2); x.fill(); }
    function flower(a, b, size) { for (let j = 0; j < 8; j++) {
        let t = j * Math.PI / 4;
        ellipse(a + Math.cos(t) * size * .52, b + Math.sin(t) * size * .52, size * .53, size * .23, t);
    } ellipse(a, b, size * .22, size * .22); }
    if (kind === 'Stripe') {
        for (let i = 0; i < 512; i += 128) {
            x.globalAlpha = .42;
            x.fillRect(i, 0, 48, 512);
            x.globalAlpha = .8;
            x.fillRect(i + 55, 0, 3, 512);
        }
    }
    if (kind === 'Botanical' || kind === 'Damask') {
        x.globalAlpha = .55;
        for (let a = 64; a < 512; a += 128)
            for (let b = 64; b < 512; b += 128) {
                flower(a, b, 36);
                x.lineWidth = 2;
                x.beginPath();
                x.moveTo(a, b - 64);
                x.bezierCurveTo(a - 50, b - 20, a + 50, b + 20, a, b + 64);
                x.stroke();
                ellipse(a - 24, b - 36, 18, 6, -.7);
                ellipse(a + 24, b + 36, 18, 6, -.7);
            }
    }
    if (kind === 'Art Deco') {
        x.globalAlpha = .65;
        x.lineWidth = 3;
        for (let a = 0; a <= 512; a += 128)
            for (let b = 0; b <= 512; b += 128)
                for (let j = 12; j <= 64; j += 12) {
                    x.beginPath();
                    x.arc(a, b, j, Math.PI, 2 * Math.PI);
                    x.stroke();
                }
    }
    if (kind === 'Checker') {
        for (let a = 0; a < 4; a++)
            for (let b = 0; b < 4; b++)
                if ((a + b) % 2 === 0)
                    x.fillRect(a * 128, b * 128, 128, 128);
    }
    if (kind === 'Floral tile' || kind === 'Geometric tile') {
        for (let a = 0; a < 4; a++)
            for (let b = 0; b < 4; b++) {
                let u = a * 128, v = b * 128;
                x.strokeStyle = accent;
                x.lineWidth = 2;
                x.strokeRect(u + 5, v + 5, 118, 118);
                if (kind === 'Floral tile')
                    flower(u + 64, v + 64, 42);
                else {
                    x.beginPath();
                    x.moveTo(u + 64, v + 9);
                    x.lineTo(u + 119, v + 64);
                    x.lineTo(u + 64, v + 119);
                    x.lineTo(u + 9, v + 64);
                    x.closePath();
                    x.fill();
                }
            }
    }
    if (kind === 'Terrazzo') {
        for (let i = 0; i < 850; i++) {
            x.fillStyle = pick([accent, '#9b8972', '#374749', '#b07c60']);
            let a = r() * 512, b = r() * 512;
            x.beginPath();
            x.moveTo(a, b);
            x.lineTo(a + r() * 13, b + 3);
            x.lineTo(a + 3, b + r() * 13);
            x.fill();
        }
    }
    if (kind === 'Herringbone') {
        for (let a = -512; a < 1024; a += 128)
            for (let b = -512; b < 1024; b += 64) {
                x.save();
                x.translate(a, b);
                x.rotate((Math.floor(a / 128) % 2 === 0 ? 1 : -1) * Math.PI / 4);
                x.fillStyle = pick([base, accent, '#795b43', '#604733']);
                x.fillRect(0, 0, 128, 30);
                x.strokeStyle = '#30291f';
                x.strokeRect(0, 0, 128, 30);
                x.restore();
            }
    }
    x.globalAlpha = 1;
    for (let i = 0; i < 24000; i++) {
        x.fillStyle = r() < .5 ? '#00000012' : '#ffffff10';
        x.fillRect(r() * 512, r() * 512, r() * 5 + 1, r() * 4 + 1);
    }
    if (['Checker', 'Floral tile', 'Geometric tile'].includes(kind)) {
        x.fillStyle = '#302c29aa';
        for (let i = 0; i < 512; i += 128) {
            x.fillRect(i, 0, 3, 512);
            x.fillRect(0, i, 512, 3);
        }
    }
    let t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    return new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: .012, roughness: .86 });
}
const wall = mat('wall', pal[1]), wood = mat('wood', pal[3]), floor = pattern(fp, fp === 'Herringbone' ? pal[3] : pal[2], pal[1], 5, 4), wallpaper = pattern(wp, pal[1], pal[2], 4, 2), cloth = mat('cloth', pal[4]), linen = mat('cloth', pal[2]), metal = mat('wall', '#344344', .45, .65), paper = mat('cloth', '#c5bba2'), black = new T.MeshStandardMaterial({ color: 0x121b1c, roughness: .4 }), amber = new T.MeshStandardMaterial({ color: 0xd89936, roughness: .5 });
function mesh(g, m, x, y, z, p = scene) { let o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; }
function box(w, h, d, x, y, z, m, p = scene, rad = .025) { return mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(rad, w / 3, h / 3, d / 3)), m, x, y, z, p); }
function cyl(a, b, h, x, y, z, m, p = scene) { return mesh(new T.CylinderGeometry(a, b, h, 32), m, x, y, z, p); }
function group(x, y, z, rot = 0) { let g = new T.Group(); g.position.set(x, y, z); g.rotation.y = rot; scene.add(g); return g; }
function light(c, int, x, y, z, dist = 12) { let l = new T.PointLight(c, int, dist, 2); l.position.set(x, y, z); scene.add(l); return l; }
box(9, .15, 8, 0, -.08, 0, floor);
box(9, .15, 8, 0, 3.45, 0, wall);
box(9, 3.5, .15, 0, 1.7, -4, wall);
box(9, 3.5, .15, 0, 1.7, 4, wall);
box(.15, 3.5, 8, -4.5, 1.7, 0, wall);
box(.15, 3.5, 8, 4.5, 1.7, 0, wall);
for (let z of [-3.91, 3.91]) {
    let m = mesh(new T.PlaneGeometry(8.84, 3.34), wallpaper, 0, 1.67, z);
    m.rotation.y = z > 0 ? Math.PI : 0;
}
for (let x of [-4.41, 4.41]) {
    let m = mesh(new T.PlaneGeometry(7.82, 3.34), wallpaper, x, 1.67, 0);
    m.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
}
let fm = mesh(new T.PlaneGeometry(8.85, 7.85), floor, 0, .001, 0);
fm.rotation.x = -Math.PI / 2;
for (let z of [-3.9, 3.9])
    box(9, .14, .09, 0, .08, z, wood);
for (let x of [-4.4, 4.4])
    box(.09, .14, 8, x, .08, 0, wood);
// painted city window, layered 2D texture inside 3D frame
let cv = document.createElement('canvas');
cv.width = 1024;
cv.height = 768;
let ctx = cv.getContext('2d');
let grad = ctx.createLinearGradient(0, 0, 0, 768);
grad.addColorStop(0, '#102c42');
grad.addColorStop(1, '#417e83');
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 1024, 768);
for (let i = 0; i < 38; i++) {
    let x = r() * 1024, w = 30 + r() * 100, h = 120 + r() * 600;
    ctx.fillStyle = pick(['#10242e', '#19363f', '#24424a']);
    ctx.fillRect(x, 768 - h, w, h);
    for (let a = x + 8; a < x + w - 5; a += 13)
        for (let b = 780 - h; b < 750; b += 20) {
            ctx.fillStyle = pick(['#15343c', '#15343c', '#8ab9ba', '#e2b16a', '#c16d67']);
            ctx.fillRect(a, b, 5, 9);
        }
}
for (let i = 0; i < 700; i++) {
    ctx.strokeStyle = '#b9e5e51c';
    let x = r() * 1024, y = r() * 768;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 15 + r() * 25);
    ctx.stroke();
}
let city = new T.CanvasTexture(cv);
city.colorSpace = T.SRGBColorSpace;
box(2.8, 1.8, .04, -1.5, 2.15, -3.88, new T.MeshBasicMaterial({ map: city }));
for (let x of [-2.94, -1.5, -.06])
    box(.08, 1.94, .12, x, 2.15, -3.79, wood);
for (let y of [1.2, 2.15, 3.1])
    box(2.95, .08, .12, -1.5, y, -3.79, wood);
box(3.05, .1, .32, -1.5, 1.15, -3.73, wood);
const steel = mat('wall', '#304b46', .72, .35), rust = mat('wall', '#685344', .86, .25);
let bed = group(-2.85, 0, -1.7);
box(1.85, .28, 2.35, 0, .28, 0, wood, bed, .05);
for (const x of [-.76, .76])
    for (const z of [-.95, .95])
        box(.12, .25, .12, x, .125, z, wood, bed);
box(1.85, 1.12, .12, 0, .83, -1.12, wood, bed, .04);
box(1.75, .25, 2.18, 0, .53, 0, linen, bed, .08);
// Soft sewn pillows and draped duvet
const duvetGeo = new T.PlaneGeometry(2.02, 1.85, 80, 80), dv = duvetGeo.attributes.position;
for (let i = 0; i < dv.count; i++) {
    const u = dv.getX(i), v = dv.getY(i), edge = Math.max(0, Math.abs(u) - .81);
    dv.setXYZ(i, u, .76 + .025 * Math.sin(u * 17 + v * 4) + .018 * Math.sin(v * 24 - u * 7) - edge * 1.45, -v + .20);
}
duvetGeo.computeVertexNormals();
cloth.side = T.DoubleSide;
mesh(duvetGeo, cloth, 0, 0, 0, bed);
for (const x of [-.43, .43]) {
    const g = new T.SphereGeometry(1, 64, 40), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
        const pow = v => Math.sign(v) * Math.pow(Math.abs(v), .48);
        const u = a.getX(i), v = a.getY(i), w = a.getZ(i);
        a.setXYZ(i, .39 * pow(u), .105 * pow(v) + .012 * Math.sin(u * 12 + w * 8), .25 * pow(w));
    }
    g.computeVertexNormals();
    const pillow = mesh(g, linen, x, .76, -.78, bed);
    pillow.rotation.y = (r() - .5) * .18;
    const points = [];
    for (let i = 0; i <= 100; i++) {
        let t = i / 100 * Math.PI * 2;
        points.push(new T.Vector3(.385 * Math.sign(Math.cos(t)) * Math.pow(Math.abs(Math.cos(t)), .48), 0, .245 * Math.sign(Math.sin(t)) * Math.pow(Math.abs(Math.sin(t)), .48)));
    }
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), 100, .004, 5, false), linen, 0, 0, 0, pillow);
}
let desk = group(2.65, 0, -2.9);
box(2.65, .12, .9, 0, .92, 0, wood, desk);
for (let x of [-1.19, 1.19])
    for (let z of [-.35, .35])
        box(.09, .86, .09, x, .43, z, steel, desk);
box(.65, .79, .72, -.87, .43, 0, rust, desk);
for (let i = 0; i < 4; i++) {
    box(.59, .17, .035, -.87, .16 + i * .19, .38, steel, desk);
    box(.19, .035, .05, -.87, .16 + i * .19, .42, metal, desk);
}
cyl(.18, .2, .045, 1.04, 1.01, -.18, metal, desk);
function rod(a, b, radius, m, g) { let v = new T.Vector3(...b).sub(new T.Vector3(...a)); let o = cyl(radius, radius, v.length(), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, m, g); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); return o; }
rod([1.04, 1.04, -.18], [1.12, 1.85, -.2], .026, metal, desk);
rod([1.12, 1.85, -.2], [.25, 2.04, -.12], .026, metal, desk);
cyl(.12, .24, .16, .25, 1.98, -.12, steel, desk);
cyl(.19, .19, .025, .25, 1.89, -.12, new T.MeshStandardMaterial({ color: 0xc9ffed, emissive: 0x7affdf, emissiveIntensity: 2 }), desk);
let deskLight = new T.PointLight(0x9affdf, 7, 4, 2);
deskLight.position.set(.25, 1.8, -.12);
desk.add(deskLight);
// Actual uploaded TV, mounted in desk coordinates
const tvAnchor = new T.Group();
desk.add(tvAnchor);
tvAnchor.position.set(-.43, .98, -.04);
const tvCanvas = document.createElement('canvas');
tvCanvas.width = 256;
tvCanvas.height = 192;
const tvCtx = tvCanvas.getContext('2d');
const tvTex = new T.CanvasTexture(tvCanvas);
tvTex.colorSpace = T.SRGBColorSpace;
const tvScreen = mesh(new T.PlaneGeometry(.70, .55), new T.MeshBasicMaterial({ map: tvTex, toneMapped: false }), 0, .57, .278, tvAnchor);
tvScreen.visible = false;
const tvGlow = new T.PointLight(0x8edbd5, 0, 1.8, 2);
tvGlow.position.set(0, .57, .48);
tvAnchor.add(tvGlow);
const tvLoader = new GLTFLoader();
(async () => { for (const path of ['assets/television_02.glb', 'television_02.glb']) {
    try {
        const gltf = await tvLoader.loadAsync(path);
        const model = gltf.scene;
        model.scale.setScalar(2.25);
        tvAnchor.add(model);
        tvScreen.visible = true;
        return;
    }
    catch (e) {
        console.warn(path, e);
    }
} console.warn('TV missing: add television_02.glb to assets'); })();
let lastNoise = 0;
function tvNoise(now) { if (now - lastNoise < 100)
    return; lastNoise = now; const im = tvCtx.createImageData(256, 192), d = im.data, colors = [[190, 190, 190], [170, 160, 20], [20, 155, 165], [20, 150, 50], [155, 30, 150], [155, 25, 30], [30, 45, 150]]; for (let y = 0; y < 192; y++) {
    const shift = Math.sin(y * .14 + now * .002) * 8 + Math.sin(y * .047 + now * .001) * 10;
    for (let x = 0; x < 256; x++) {
        let c = colors[Math.min(6, Math.max(0, Math.floor((x + shift) / 37)))];
        if (y > 150)
            c = [100, 100, 100];
        const n = (Math.random() - .5) * 90;
        const k = (y * 256 + x) * 4;
        for (let j = 0; j < 3; j++)
            d[k + j] = c[j] + n - (y % 3 === 0 ? 24 : 0);
        d[k + 3] = 255;
    }
} tvCtx.putImageData(im, 0, 0); tvTex.needsUpdate = true; }
let wardrobe = group(3.85, 0, .6, -Math.PI / 2);
for (let x of [-.83, .83])
    box(.07, 2.5, .75, x, 1.25, 0, steel, wardrobe);
box(1.7, 2.5, .06, 0, 1.25, -.36, steel, wardrobe);
for (let y of [.06, .55, 1.05, 1.55, 2.05, 2.48])
    box(1.65, .07, .75, 0, y, 0, steel, wardrobe);
let door = group(0, 0, 0);
scene.remove(door);
wardrobe.add(door);
door.position.set(.84, 0, .38);
door.rotation.y = -1.2;
box(.8, 2.43, .06, .4, 1.25, 0, rust, door);
box(.04, .22, .07, .72, 1.2, .05, metal, door);
let shelf = group(-3.95, 0, 2.4, Math.PI / 2);
for (let x of [-.8, .8])
    box(.07, 2.6, .5, x, 1.3, 0, steel, shelf);
for (let y of [.1, .65, 1.2, 1.75, 2.35])
    box(1.7, .08, .55, 0, y, 0, wood, shelf);
let chair = group(2.6, 0, -1.75);
cyl(.32, .32, .09, 0, .68, 0, wood, chair);
for (let i = 0; i < 4; i++) {
    let a = i * Math.PI / 2;
    rod([Math.cos(a) * .32, .04, Math.sin(a) * .32], [Math.cos(a) * .22, .65, Math.sin(a) * .22], .025, metal, chair);
}
mesh(new T.TorusGeometry(.26, .018, 10, 40), metal, 0, .25, 0, chair).rotation.x = Math.PI / 2;
// Four distinct furniture layouts, with independent size and finish variation.
const mirror = layout % 2 === 1 ? -1 : 1;
const back = layout >= 2 ? -1 : 1;
bed.position.set(-2.85 * mirror, 0, -1.7 * back);
bed.rotation.y = back === 1 ? 0 : Math.PI;
desk.position.set(2.65 * mirror, 0, -2.95 * back);
desk.rotation.y = back === 1 ? 0 : Math.PI;
chair.position.set(2.65 * mirror, 0, -1.75 * back);
chair.rotation.y = (back === 1 ? 0 : Math.PI) + (r() - .5) * .4;
wardrobe.position.set(3.85 * mirror, 0, .65 * back);
wardrobe.rotation.y = -Math.PI / 2 * mirror;
shelf.position.set(-3.95 * mirror, 0, 2.45 * back);
shelf.rotation.y = Math.PI / 2 * mirror;
for (const g of [bed, desk, chair, wardrobe, shelf]) {
    g.scale.set(.84 + r() * .15, .85 + r() * .22, .85 + r() * .14);
    const finish = mat('wood', pick([pal[3], '#594437', '#685c49', '#474b43']));
    g.traverse(o => { if (o.isMesh && o.material === wood)
        o.material = finish; });
}
// Random framed artwork
for (let i = 0; i < 3; i++) {
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 420;
    const x = c.getContext('2d');
    x.fillStyle = pick(['#bcb69e', '#31514a', '#a39172']);
    x.fillRect(0, 0, 320, 420);
    for (let j = 0; j < 12; j++) {
        x.fillStyle = pick(['#21413d', '#b58b51', '#758a79', '#d0c6ab']);
        x.beginPath();
        x.ellipse(r() * 320, r() * 420, 20 + r() * 85, 20 + r() * 100, r() * 6.28, 0, 6.28);
        x.fill();
    }
    if (i === 1) {
        x.fillStyle = '#bf902e';
        x.fillRect(0, 0, 320, 420);
        x.fillStyle = '#f4efdc';
        x.font = 'bold 86px Arial';
        x.fillText('12', 18, 90);
        x.font = 'bold 22px Arial';
        ['RESPONSIBLE', 'CONSUMPTION', 'AND PRODUCTION'].forEach((v, k) => x.fillText(v, 20, 125 + k * 28));
        x.strokeStyle = '#f4efdc';
        x.lineWidth = 18;
        x.lineCap = 'round';
        x.beginPath();
        for (let k = 0; k <= 240; k++) {
            const a = k / 240 * Math.PI * 2, xx = 160 + 112 * Math.sin(a), yy = 285 + 55 * Math.sin(2 * a);
            if (k === 0)
                x.moveTo(xx, yy);
            else
                x.lineTo(xx, yy);
        }
        x.stroke();
        x.font = 'bold 13px Arial';
        x.fillText('SUSTAINABLE DEVELOPMENT GOALS', 20, 390);
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    const g = group(-1.3 + i * 1.3, 2.15, 3.86, Math.PI);
    box(.82, 1.08, .04, 0, 0, 0, wood, g);
    mesh(new T.PlaneGeometry(.76, 1.02), new T.MeshStandardMaterial({ map: t }), 0, 0, .026, g);
}
// Random trash bin, attached portal
const bin = group((.65 + r() * .65) * mirror, 0, (2.45 + r() * .55) * back, r() * 6.28);
const binMat = new T.MeshStandardMaterial({ color: 0x244943, roughness: .65, metalness: .2, side: T.DoubleSide });
mesh(new T.CylinderGeometry(.36, .28, .65, 48, 1, true), binMat, 0, .325, 0, bin);
cyl(.28, .28, .035, 0, .025, 0, black, bin);
mesh(new T.TorusGeometry(.36, .025, 12, 48), binMat, 0, .65, 0, bin).rotation.x = Math.PI / 2;
const lid = cyl(.37, .37, .045, 0, .65, -.34, binMat, bin);
lid.rotation.x = -1.15;
const links = { tv: { title: 'THE HIDDEN LIFE', desc: 'Discover the hidden life of everyday objects.', url: 'hidden-life.html' }, bed: { title: 'THE RE-CREATION', desc: 'Explore how discarded materials can become something new.', url: 're-creation.html' }, bin: { title: 'THE DISCARD', desc: 'Where do the things we throw away go?', url: 'discard.html' } };
const interactive = [tvScreen];
tvScreen.userData.link = links.tv;
const portals = [];
const glowCanvas = document.createElement('canvas');
glowCanvas.width = glowCanvas.height = 128;
const gx = glowCanvas.getContext('2d'), gg = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
gg.addColorStop(0, '#fff');
gg.addColorStop(.12, '#fff');
gg.addColorStop(.35, '#ffffff88');
gg.addColorStop(1, '#ffffff00');
gx.fillStyle = gg;
gx.fillRect(0, 0, 128, 128);
const glowTex = new T.CanvasTexture(glowCanvas);
function portal(parent, x, y, z, link) {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    const core = mesh(new T.SphereGeometry(.018, 20, 16), new T.MeshBasicMaterial({ color: 0xfff4c7, toneMapped: false }), 0, 0, 0, g);
    core.castShadow = false;
    const sprite = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xffe9a0, transparent: true, opacity: .65, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
    sprite.scale.set(.24, .24, 1);
    g.add(sprite);
    const rings = [];
    const colors = [0x60d9ed, 0x79e8cf, 0xffd66e, 0xe779a6, 0x87b8ff, 0xf3a46b];
    for (let j = 0; j < 9; j++) {
        const ring = new T.Group();
        g.add(ring);
        const pts = [];
        const phase = j * 2.399;
        for (let i = 0; i <= 240; i++) {
            const a = i / 240 * Math.PI * 2;
            const rad = .17 + .045 * Math.sin(3 * a + phase) + .022 * Math.cos(5 * a - phase);
            pts.push(new T.Vector3(rad * Math.cos(a), rad * Math.sin(a), .055 * Math.sin(2 * a + phase) + .025 * Math.cos(5 * a)));
        }
        const geo = new T.BufferGeometry().setFromPoints(pts);
        const line = new T.Line(geo, new T.LineBasicMaterial({ color: colors[j % colors.length], transparent: true, opacity: .48, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
        ring.add(line);
        const dots = [];
        for (let k = 0; k < 4; k++)
            dots.push(pts[(k * 59 + j * 17) % 240]);
        const sparks = new T.Points(new T.BufferGeometry().setFromPoints(dots), new T.PointsMaterial({ color: colors[j % colors.length], size: .012, map: glowTex, transparent: true, opacity: .75, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
        ring.add(sparks);
        rings.push(ring);
    }
    const shell = mesh(new T.SphereGeometry(.24, 32, 24), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { strength: { value: .12 } }, vertexShader: `varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`, fragmentShader: `varying vec3 n; varying vec3 v; uniform float strength; void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),4.);gl_FragColor=vec4(.25,.65,.8,f*strength);}` }), 0, 0, 0, g);
    shell.castShadow = false;
    shell.receiveShadow = false;
    const hit = mesh(new T.SphereGeometry(.34, 20, 16), new T.MeshBasicMaterial({ visible: false }), 0, 0, 0, g);
    hit.castShadow = false;
    hit.userData.link = link;
    interactive.push(hit);
    g.scale.setScalar(.65);
    const aura = new T.PointLight(0x8deaff, .65, 1.5, 2);
    g.add(aura);
    portals.push({ g, y, rings, link, sprite, core, shell, aura, level: 0 });
}
portal(bed, 0, 1.35, .25, links.bed);
portal(bin, 0, 1.25, 0, links.bin);
let activeLink = null;
const hover = document.createElement('div');
hover.className = 'section-hover';
hover.style.cssText = 'position:fixed;right:4%;top:35%;width:260px;padding:22px;background:#071b1df2;border:1px solid #80c9c4;color:#e6ebdf;pointer-events:none;display:none;line-height:1.5';
document.body.append(hover);
scene.add(new T.HemisphereLight(0xa5e1df, 0x65523a, .48));
let key = new T.SpotLight(0x77e1ef, 65, 15, Math.PI / 3, .65, 2);
key.position.set(-1.5, 2.8, -3.5);
key.target.position.set(0, .4, 1.5);
scene.add(key, key.target);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
key.shadow.bias = -.0003;
light(0x78c6c7, 11, -1.5, 2.2, -3.3);
light(0xffbb75, 12, -3, 2.6, 2.7);
light(0x8bbec1, 6, 2, 2.9, 2);
// Static scanned objects: shared geometry and textures.
const scanSpecs = [['Brown shoes', .55], ['Tin container', .36], ['Makeup', .28], ['Food packaging', .42], ['Electronics', .65], ['Shoes', .52], ['Cigarette packaging', .28], ['Beverage container', .36]];
const loader = new GLTFLoader(), templates = [];
const heavy = new Set([4, 6, 7]);
// Turn on only after replacing the large scans with optimized models.
const loadHeavyScans = false;
let loaded = 0, failed = 0;
const countEl = document.querySelector('#loadcount');
function status() { countEl.textContent = `${staticCount} STATIC OBJECTS · ${loaded}/9 SCANS${failed ? ' · ' + failed + ' FAILED' : ''}`; }
scene.updateMatrixWorld(true);
const furniture = [bed, desk, wardrobe, shelf, chair, bin].map(g => new T.Box3().setFromObject(g));
const monitorClearZone = new T.Box3(new T.Vector3(-1.05, 1.05, -.15), new T.Vector3(.25, 2.1, 1.5)).applyMatrix4(desk.matrixWorld);
furniture.push(monitorClearZone);
// Layered floor clutter: irregular folded textiles, crumpled paper and open cartons.
const ragMats = ['#263e3b', '#52615a', '#71695a', '#374d49', '#827d6c', '#303b3a'].map(c => { const m = mat('cloth', c); m.side = T.DoubleSide; return m; });
const cardboard = mat('wood', '#786348');
function rag(x, y, z, w, d, m) { const geo = new T.PlaneGeometry(w, d, 22, 22), a = geo.attributes.position; const phase = r() * 6.28; for (let i = 0; i < a.count; i++) {
    let u = a.getX(i), v = a.getY(i);
    a.setXYZ(i, u + Math.sin(v * 13 + phase) * .035, v + Math.sin(u * 12) * .035, .035 * Math.sin(u * 25 + v * 9 + phase) + .055 * Math.sin(v * 16 + phase) + .04 * Math.cos(u * 11 - v * 12));
} geo.computeVertexNormals(); const o = mesh(geo, m, x, y, z); o.rotation.set(-Math.PI / 2, 0, r() * 6.28); return o; }
const pileCenters = [[-2.8 * mirror, 1.0 * back], [-2.2 * mirror, 2.8 * back], [1.4 * mirror, 2.8 * back], [3.0 * mirror, 1.9 * back], [.1, 2.8 * back]];
for (const [cx, cz] of pileCenters) {
    for (let j = 0; j < 13; j++) {
        let x = cx + (r() - .5) * .95, z = cz + (r() - .5) * .8;
        if (furniture.some(b => b.distanceToPoint(new T.Vector3(x, .12, z)) < .18))
            continue;
        rag(x, .10 + j * .032, z, .35 + r() * .48, .32 + r() * .55, pick(ragMats));
    }
}
for (let i = 0; i < 115; i++) {
    let x = (r() - .5) * 8.1, z = (r() - .5) * 7.1;
    if (furniture.some(b => b.distanceToPoint(new T.Vector3(x, .08, z)) < .15))
        continue;
    if (i % 4 === 0) {
        let g = group(x, .01, z, r() * 6.28), w = .24 + r() * .32, d = .22 + r() * .25, h = .12 + r() * .18;
        box(w, .018, d, 0, .01, 0, cardboard, g);
        for (const side of [-1, 1]) {
            box(.018, h, d, side * w / 2, h / 2, 0, cardboard, g);
            box(w, h, .018, 0, h / 2, side * d / 2, cardboard, g);
            let flap = box(w, .012, d * .45, 0, h, side * d * .65, cardboard, g);
            flap.rotation.x = side * .38;
        }
    }
    else {
        rag(x, .075, z, .15 + r() * .35, .15 + r() * .32, i % 3 === 0 ? pick(ragMats) : paper);
    }
}
// All scans are static, seated on their supporting surface.
let staticCount = 0, deskCount = 0, bedCount = 0;
const occupied = [];
function placeScan(t, parent, x, z, y, scale) { const o = t.model.clone(true); o.scale.multiplyScalar(scale); o.rotation.set(0, r() * 6.28, 0); parent.add(o); o.position.set(x, y, z); o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o); const target = parent.localToWorld(new T.Vector3(x, y, z)); const world = o.getWorldPosition(new T.Vector3()); world.y += target.y - b.min.y; parent.worldToLocal(world); o.position.copy(world); o.updateMatrixWorld(true); const final = new T.Box3().setFromObject(o); if (occupied.some(q => q.intersectsBox(final)) || (parent === scene && furniture.some(q => q.intersectsBox(final)))) {
    parent.remove(o);
    return false;
} occupied.push(final); staticCount++; return true; }
function populate(t) { for (let i = 0; i < (heavy.has(t.id) ? 2 : 9); i++) {
    for (let a = 0; a < 35; a++) {
        const x = (r() - .5) * 7.8, z = (r() - .5) * 6.8;
        if (placeScan(t, scene, x, z, .015, .55 + r() * .35))
            break;
    }
} if (bedCount < 5 && placeScan(t, bed, (r() - .5) * .95, .55 + r() * .32, .80, .35))
    bedCount++; if (deskCount < 2 && [1, 2, 3, 7].includes(t.id) && placeScan(t, desk, .72 + deskCount * .26, .27, .99, .24))
    deskCount++; }
const originalNames = ['brown shoes.glb', 'hop thiec.glb', 'makeup.glb', 'mi tron.glb', 'ps.glb', 'shoes.glb', 'thuoc la.glb', 'tiger.glb'];
// Reassemble oversized GLB files losslessly for static GitHub hosting.
const splitModels = {"tiger.glb": ["tiger.glb.part00", "tiger.glb.part01"], "ps.glb": ["ps.glb.part00", "ps.glb.part01", "ps.glb.part02", "ps.glb.part03", "ps.glb.part04", "ps.glb.part05"], "thuoc la.glb": ["thuoc la.glb.part00", "thuoc la.glb.part01", "thuoc la.glb.part02", "thuoc la.glb.part03", "thuoc la.glb.part04", "thuoc la.glb.part05"]};
async function loadSplitModel(name) {
    const parts = await Promise.all(splitModels[name].map(async part => {
        const response = await fetch('assets/' + encodeURIComponent(part));
        if (!response.ok) throw new Error('Missing model part: ' + part);
        return new Uint8Array(await response.arrayBuffer());
    }));
    const bytes = new Uint8Array(parts.reduce((n, part) => n + part.length, 0));
    let offset = 0;
    for (const part of parts) { bytes.set(part, offset); offset += part.length; }
    return loader.parseAsync(bytes.buffer, 'assets/');
}
const pending = new Set();
async function loadOne(id, file) { if (pending.has(id) || templates.some(t => t.id === id))
    return; pending.add(id); try {
    let gltf;
    if (file) {
        gltf = await loader.parseAsync(await file.arrayBuffer(), '');
    }
    else {
        let error;
        for (const path of [`assets/scan${id}.glb`, `assets/${originalNames[id]}`, originalNames[id], `assets/${originalNames[id].normalize("NFD")}`, `assets/${originalNames[id].replace(".glb", "(1).glb").normalize("NFD")}`]) {
            try {
                gltf = path === "assets/" + originalNames[id] && splitModels[originalNames[id]] ? await loadSplitModel(originalNames[id]) : await loader.loadAsync(path);
                break;
            }
            catch (e) {
                error = e;
            }
        }
        if (!gltf)
            throw error;
    }
    const raw = gltf.scene;
    raw.updateMatrixWorld(true);
    const bounds = new T.Box3().setFromObject(raw), center = bounds.getCenter(new T.Vector3()), size = bounds.getSize(new T.Vector3());
    const factor = scanSpecs[id][1] * 1.45 / Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(factor) || factor <= 0)
        throw Error('Invalid bounds');
    const model = new T.Group(), inner = new T.Group();
    inner.add(raw);
    inner.position.copy(center).multiplyScalar(-1);
    model.add(inner);
    model.scale.setScalar(factor);
    model.traverse(o => { if (o.isMesh) {
        o.castShadow = false;
        o.receiveShadow = false;
    } });
    const t = { id, model, radius: size.length() * factor / 2 };
    templates.push(t);
    populate(t);
    loaded = templates.length;
}
catch (e) {
    failed++;
    console.error('Scan failed', id, e);
}
finally {
    pending.delete(id);
    status();
} }
const norm = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
for (const id of [0, 1, 2, 3, 5])
    loadOne(id);
(async () => { for (const id of [7, 6, 4])
    if (loadHeavyScans) await loadOne(id); })();
(async () => { try {
    const raw = await new OBJLoader().loadAsync('assets/c2.obj').catch(() => new OBJLoader().loadAsync('c2.obj'));
    raw.updateMatrixWorld(true);
    const bounds = new T.Box3().setFromObject(raw), size = bounds.getSize(new T.Vector3()), center = bounds.getCenter(new T.Vector3());
    const factor = .48 / Math.max(size.x, size.y, size.z);
    const model = new T.Group(), inner = new T.Group();
    inner.add(raw);
    inner.position.copy(center).negate();
    model.add(inner);
    model.scale.setScalar(factor);
    raw.traverse(o => { if (o.isMesh)
        o.material = new T.MeshStandardMaterial({ color: 0x85877a, roughness: .85 }); });
    const t = { id: 8, model, radius: size.length() * factor / 2 };
    templates.push(t);
    populate(t);
    loaded = templates.length;
    status();
}
catch (e) {
    console.error('OBJ failed', e);
    failed++;
    status();
} })();
// Mouse interaction: drag to rotate and click to navigate.
let yaw = back === 1 ? 0 : Math.PI, pitch = -.06, drag = false, lastX, lastY, travel = 0;
const el = renderer.domElement, ray = new T.Raycaster();
function hitLink(e) { ray.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera); return ray.intersectObjects(interactive.filter(o => o.visible), false)[0]?.object.userData.link; }

function showHover(e) {
    const link = hitLink(e);

    if (link === activeLink &&
        hover.style.display === (link ? "block" : "none")) {
        return;
    }

    // Play sound when entering an interactive object
    if (link && link !== activeLink) {
        if (typeof window.playObjectSound === "function") {
            window.playObjectSound();
        }
    }

    activeLink = link;

    hover.style.display = link ? "block" : "none";
    el.style.cursor = link ? "pointer" : "grab";

    if (link) {
        hover.replaceChildren();

        const h = document.createElement("strong");
        h.textContent = link.title;

        const p = document.createElement("p");
        p.textContent = link.desc;

        hover.append(
            h,
            p,
            document.createTextNode("CLICK TO EXPLORE ↗")
        );
    }
}

el.addEventListener('pointerdown', e => { drag = true; travel = 0; lastX = e.clientX; lastY = e.clientY; el.setPointerCapture(e.pointerId); hover.style.display = 'none'; activeLink = null; });
el.addEventListener('pointermove', e => { if (!drag) {
    showHover(e);
    return;
} let dx = e.clientX - lastX, dy = e.clientY - lastY; travel += Math.abs(dx) + Math.abs(dy); yaw -= dx * .004; pitch = Math.max(-1.35, Math.min(1.35, pitch - dy * .004)); lastX = e.clientX; lastY = e.clientY; if (travel > 6 && (dx || dy) && typeof window.playDragSound === "function") { try { window.playDragSound(); } catch (error) { console.warn(error); } } });
el.addEventListener('pointerup', e => { drag = false; if (travel < 6) {
    const link = hitLink(e);
    if (link)
        location.href = link.url;
} showHover(e); });
el.addEventListener('pointercancel', () => { drag = false; activeLink = null; hover.style.display = 'none'; });
el.addEventListener('pointerleave', () => { activeLink = null; hover.style.display = 'none'; });
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
// Animation loop: like draw() in p5.js, runs every frame.
let tvLevel = 0;
function frame(now) { tvLevel += ((activeLink === links.tv ? 1 : 0) - tvLevel) * .12; tvScreen.material.color.setScalar(1.65 + .65 * tvLevel); tvGlow.intensity = 2.2 + 3.2 * tvLevel; tvNoise(now); for (const p of portals) {
    p.level += ((activeLink === p.link ? 1 : 0) - p.level) * .12;
    p.g.scale.setScalar(.65);
    p.sprite.material.opacity = .82 + .18 * p.level;
    p.core.material.color.setRGB(1.8, 1.5 + .5 * p.level, .9 + .7 * p.level);
    p.shell.material.uniforms.strength.value = .17 + .10 * p.level;
    p.rings.forEach(g => { g.children[0].material.opacity = .72 + .25 * p.level; g.children[1].material.opacity = .85 + .15 * p.level; });
    p.aura.intensity = .65 + 1.1 * p.level;
    p.g.position.y = p.y + Math.sin(now * .0015) * .065;
    p.rings.forEach((g, i) => { g.rotation.set(now * .00035 * (i + 1) + i, now * .00045 * (i % 2 ? 1 : -1), i * .8 + now * .0002); });
} camera.rotation.order = 'YXZ'; camera.rotation.set(pitch, yaw, 0); document.querySelector('#compass').textContent = 'VIEW · ' + String(Math.round(((-yaw * 180 / Math.PI) % 360 + 360) % 360) % 360).padStart(3, '0') + '°'; renderer.render(scene, camera); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
