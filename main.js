import * as THREE from 'https://esm.sh/three@0.160.0';
import { OrbitControls } from 'https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

const MODEL_PATHS = {
  cake: 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f370.svg'
};

// ==========================================
// 1. HERO SAHNESI: ANTIKA YESIL FINCAN & KALPLI LATTE ART
// ==========================================
const heroCanvas = document.getElementById('scene');
const heroRenderer = new THREE.WebGLRenderer({
  canvas: heroCanvas,
  antialias: true,
  alpha: true
});
heroRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
heroRenderer.setSize(window.innerWidth, window.innerHeight);
heroRenderer.outputColorSpace = THREE.SRGBColorSpace;
heroRenderer.toneMapping = THREE.ACESFilmicToneMapping;
heroRenderer.toneMappingExposure = 1.12;

const heroScene = new THREE.Scene();
const heroCamera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
heroCamera.position.set(0, 1.55, 6.2);

heroScene.add(new THREE.AmbientLight(0xfff4e6, 1.7));

const heroKey = new THREE.DirectionalLight(0xfff1dc, 2.2);
heroKey.position.set(4, 6, 4);
heroScene.add(heroKey);

const heroRim = new THREE.DirectionalLight(0xffdcb8, 0.9);
heroRim.position.set(-4, 3, -3);
heroScene.add(heroRim);

// Antika Zumrut Yesili & Altin Varakli Cicek Dokusu
function createVintagePorcelainTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Derin antik yesil sirli zemin
  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#1e5246');
  bg.addColorStop(0.5, '#174339');
  bg.addColorStop(1, '#103129');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  // Ust ve alt kenarda ince altin varak bordur
  ctx.strokeStyle = '#d9b56c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.lineTo(1024, 18);
  ctx.moveTo(0, 492);
  ctx.lineTo(1024, 492);
  ctx.stroke();

  // Geleneksel altin cizgili sakayik & yaprak motifleri
  function drawGoldBotanical(cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#e5c685';
    ctx.fillStyle = 'rgba(229, 198, 133, 0.12)';
    ctx.lineWidth = 2.6;

    // Cicek yapraklari
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(22, -26, 44, -10, 32, 16);
      ctx.bezierCurveTo(18, 28, 4, 14, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Orta tomurcuk
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();

    // Dal ve yapraklar
    ctx.beginPath();
    ctx.moveTo(26, 16);
    ctx.quadraticCurveTo(72, 42, 118, 18);
    ctx.moveTo(-24, 18);
    ctx.quadraticCurveTo(-68, 48, -112, 26);
    ctx.stroke();

    // Yaprak detaylari
    [
      [68, 28, -0.4],
      [98, 24, 0.35],
      [-64, 34, 0.45],
      [-94, 30, -0.3]
    ].forEach(([lx, ly, rot]) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(18, -14, 38, 0);
      ctx.quadraticCurveTo(18, 14, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }

  drawGoldBotanical(170, 245, 1.15);
  drawGoldBotanical(430, 220, 0.95);
  drawGoldBotanical(690, 250, 1.18);
  drawGoldBotanical(920, 225, 0.92);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

// Antika Tabak Ust Yuzey Dokusu (Krem Porselen + Cift Yesil Serit)
function createVintageSaucerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8f2e6';
  ctx.fillRect(0, 0, 512, 512);

  const cx = 256;
  const cy = 256;

  // Dis koyu yesil serit
  ctx.strokeStyle = '#1b4b3f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.stroke();

  // Ic ince yesil + altin cizgi
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 208, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#d4af66';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 126, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Katmanli Kalp / Lale Latte Art Dokusu
function createHeartLatteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(256, 256, 25, 256, 256, 256);
  grad.addColorStop(0, '#c78548');
  grad.addColorStop(0.75, '#b67134');
  grad.addColorStop(1, '#995721');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Mikro kopuk kabarciklari
  ctx.fillStyle = 'rgba(255, 245, 232, 0.14)';
  for (let i = 0; i < 65; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 230;
    ctx.beginPath();
    ctx.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 1.5 + Math.random() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFoamHeart(cx, cy, w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy + h * 0.48);
    ctx.bezierCurveTo(cx - w * 0.65, cy + h * 0.08, cx - w * 0.58, cy - h * 0.45, cx, cy - h * 0.16);
    ctx.bezierCurveTo(cx + w * 0.58, cy - h * 0.45, cx + w * 0.65, cy + h * 0.08, cx, cy + h * 0.48);
    ctx.closePath();
    ctx.fill();
  }

  // Ic ice katmanli lale / kalp sut kopugu
  drawFoamHeart(256, 266, 265, 245, '#fff9f0');
  drawFoamHeart(256, 254, 212, 195, '#be793b');
  drawFoamHeart(256, 244, 168, 155, '#fffaf3');
  drawFoamHeart(256, 232, 118, 108, '#b87235');
  drawFoamHeart(256, 220, 74, 72, '#fffcf7');

  // Ortadan yukari dogru ince dokus cizgisi
  ctx.strokeStyle = '#a66228';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(256, 155);
  ctx.lineTo(256, 355);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const cupGroup = new THREE.Group();
heroScene.add(cupGroup);

// Antika tabak
const saucerGeo = new THREE.CylinderGeometry(1.55, 1.05, 0.14, 64);
const saucerTopMat = new THREE.MeshStandardMaterial({
  map: createVintageSaucerTexture(),
  roughness: 0.2,
  metalness: 0.05
});
const saucerSideMat = new THREE.MeshStandardMaterial({
  color: 0xf6efe2,
  roughness: 0.22
});
const saucer = new THREE.Mesh(saucerGeo, [saucerSideMat, saucerTopMat, saucerSideMat]);
saucer.position.y = -0.82;
cupGroup.add(saucer);

// Altin yaldizli tabak kenari
const saucerGoldRim = new THREE.Mesh(
  new THREE.TorusGeometry(1.54, 0.016, 12, 64),
  new THREE.MeshStandardMaterial({ color: 0xd9b366, roughness: 0.28, metalness: 0.65 })
);
saucerGoldRim.rotation.x = Math.PI / 2;
saucerGoldRim.position.y = -0.75;
cupGroup.add(saucerGoldRim);

// Fincan dis govdesi (Antik yesil & altin cicek desenli)
const outerGeo = new THREE.CylinderGeometry(1.16, 0.66, 1.48, 64, 1, true);
const outerMat = new THREE.MeshStandardMaterial({
  map: createVintagePorcelainTexture(),
  roughness: 0.2,
  metalness: 0.08
});
const outerCup = new THREE.Mesh(outerGeo, outerMat);
cupGroup.add(outerCup);

// Fincan alt kaide halkasi
const footRing = new THREE.Mesh(
  new THREE.CylinderGeometry(0.68, 0.64, 0.14, 48),
  new THREE.MeshStandardMaterial({ color: 0x153e35, roughness: 0.22 })
);
footRing.position.y = -0.73;
cupGroup.add(footRing);

// Fincan ic krem porselen duvar
const innerGeo = new THREE.CylinderGeometry(1.07, 0.62, 1.44, 64, 1, true);
const innerMat = new THREE.MeshStandardMaterial({
  color: 0xfbf5ea,
  roughness: 0.22,
  side: THREE.BackSide
});
const innerCup = new THREE.Mesh(innerGeo, innerMat);
innerCup.position.y = 0.02;
cupGroup.add(innerCup);

// Ust dudak kismi (Krem porselen + ince altin cizgi)
const rimGeo = new THREE.TorusGeometry(1.115, 0.048, 20, 64);
const rimMat = new THREE.MeshStandardMaterial({ color: 0xfaf3e6, roughness: 0.18 });
const rim = new THREE.Mesh(rimGeo, rimMat);
rim.rotation.x = Math.PI / 2;
rim.position.y = 0.74;
cupGroup.add(rim);

const rimGold = new THREE.Mesh(
  new THREE.TorusGeometry(1.155, 0.014, 12, 64),
  new THREE.MeshStandardMaterial({ color: 0xd9b366, roughness: 0.25, metalness: 0.7 })
);
rimGold.rotation.x = Math.PI / 2;
rimGold.position.y = 0.74;
cupGroup.add(rimGold);

// Vintage kivrimli kulp
const handleGeo = new THREE.TorusGeometry(0.45, 0.072, 16, 36, Math.PI * 1.12);
const handleMat = new THREE.MeshStandardMaterial({ color: 0x19483d, roughness: 0.2 });
const handle = new THREE.Mesh(handleGeo, handleMat);
handle.position.set(1.02, 0.06, 0);
handle.rotation.z = -Math.PI * 0.56;
cupGroup.add(handle);

// Latte yuzeyi
const coffeeGeo = new THREE.CircleGeometry(1.06, 64);
const coffeeMat = new THREE.MeshStandardMaterial({
  map: createHeartLatteTexture(),
  roughness: 0.34
});
const coffee = new THREE.Mesh(coffeeGeo, coffeeMat);
coffee.rotation.x = -Math.PI / 2;
coffee.position.y = 0.57;
cupGroup.add(coffee);

// Kahve Damlasi
const dropletPoints = [
  new THREE.Vector2(0.0, -0.18),
  new THREE.Vector2(0.11, -0.10),
  new THREE.Vector2(0.13, 0.0),
  new THREE.Vector2(0.08, 0.12),
  new THREE.Vector2(0.02, 0.23),
  new THREE.Vector2(0.0, 0.27)
];
const dropletGeo = new THREE.LatheGeometry(dropletPoints, 32);
const dropletMat = new THREE.MeshStandardMaterial({
  color: 0x4b2814,
  roughness: 0.14,
  metalness: 0.05
});
const droplet = new THREE.Mesh(dropletGeo, dropletMat);
droplet.position.set(0, 0.55, 0);
droplet.visible = false;
cupGroup.add(droplet);

cupGroup.position.set(1.35, -0.05, 0);
cupGroup.rotation.set(0.38, -0.35, 0.04);

let dropletProgress = 0;
let dropletActive = false;
let cupClickCount = 0;
const cupHint = document.getElementById('cupHint');

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function triggerCupInteraction(clientX, clientY) {
  pointer.x = (clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, heroCamera);

  const hits = raycaster.intersectObjects(cupGroup.children, true);
  if (hits.length > 0) {
    dropletActive = true;
    dropletProgress = 0;
    droplet.visible = true;

    cupClickCount += 1;
    if (cupClickCount === 6) {
      document.body.classList.add('espresso-mode');
      if (cupHint) cupHint.textContent = 'Espresso Mode unlocked! (Click again to lighten)';
    } else if (cupClickCount > 6) {
      cupClickCount = 0;
      document.body.classList.remove('espresso-mode');
      if (cupHint) cupHint.textContent = 'Tip: Click the cup (6x for Espresso Mode)';
    } else if (cupHint) {
      cupHint.textContent = `Espresso Brew: ${cupClickCount} / 6 clicks`;
    }
  }
}

window.addEventListener('pointerdown', (e) => {
  triggerCupInteraction(e.clientX, e.clientY);
});

window.addEventListener('scroll', () => {
  const maxScroll = Math.max(1, document.body.scrollHeight - window.innerHeight);
  const progress = Math.min(1, window.scrollY / maxScroll);
  cupGroup.position.y = -0.05 + progress * 0.45;
  cupGroup.rotation.y = -0.35 + progress * Math.PI * 1.15;
  cupGroup.rotation.x = 0.38 - progress * 0.14;
}, { passive: true });

// ==========================================
// 2. MENU VITRINI: 6 TATLI & ICECEK SAHNESI
// ==========================================
const menuCanvas = document.getElementById('menuCanvas');
const menuButtons = document.querySelectorAll('.menu-item');
const activeTitle = document.getElementById('activeTitle');
const partTooltip = document.getElementById('partTooltip');
const tooltipImg = document.getElementById('tooltipImg');
const tooltipPart = document.getElementById('tooltipPart');
const tooltipHeading = document.getElementById('tooltipHeading');
const tooltipDesc = document.getElementById('tooltipDesc');
const tooltipRatio = document.getElementById('tooltipRatio');

const menuRenderer = new THREE.WebGLRenderer({
  canvas: menuCanvas,
  antialias: true,
  alpha: true
});
menuRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
menuRenderer.outputColorSpace = THREE.SRGBColorSpace;
menuRenderer.toneMapping = THREE.ACESFilmicToneMapping;
menuRenderer.toneMappingExposure = 1.1;

const menuScene = new THREE.Scene();
const menuCamera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
menuCamera.position.set(0, 2.2, 5.4);

const controls = new OrbitControls(menuCamera, menuCanvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.enableZoom = false;
controls.minPolarAngle = 0.35;
controls.maxPolarAngle = Math.PI * 0.48;

menuScene.add(new THREE.AmbientLight(0xfff5e8, 1.8));
const menuKey = new THREE.DirectionalLight(0xfff1dc, 2.0);
menuKey.position.set(4, 7, 5);
menuScene.add(menuKey);

const showcaseGroup = new THREE.Group();
menuScene.add(showcaseGroup);

const plate = new THREE.Mesh(
  new THREE.CylinderGeometry(1.75, 1.35, 0.12, 48),
  new THREE.MeshStandardMaterial({ color: 0xf7eee2, roughness: 0.25 })
);
plate.position.y = -0.82;
menuScene.add(plate);

const gltfLoader = new GLTFLoader();
let currentModel = null;

function createProceduralItem(key) {
  const group = new THREE.Group();

  if (key === 'cake') {
    const sponge = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.05, 0.72, 32),
      new THREE.MeshStandardMaterial({ color: 0xf5d69b, roughness: 0.65 })
    );
    sponge.position.y = -0.35;
    group.add(sponge);

    const cream = new THREE.Mesh(
      new THREE.CylinderGeometry(1.08, 1.08, 0.22, 32),
      new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 0.3 })
    );
    cream.position.y = 0.08;
    group.add(cream);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const berry = new THREE.Mesh(
        new THREE.ConeGeometry(0.16, 0.28, 16),
        new THREE.MeshStandardMaterial({ color: 0xd9383a, roughness: 0.35 })
      );
      berry.position.set(Math.cos(a) * 0.62, 0.3, Math.sin(a) * 0.62);
      group.add(berry);
    }
  } else if (key === 'latte') {
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.65, 1.25, 48),
      new THREE.MeshStandardMaterial({ color: 0xfcf6ed, roughness: 0.22 })
    );
    mug.position.y = -0.12;
    group.add(mug);

    const topFoam = new THREE.Mesh(
      new THREE.CircleGeometry(0.88, 48),
      new THREE.MeshStandardMaterial({ map: createHeartLatteTexture(), roughness: 0.35 })
    );
    topFoam.rotation.x = -Math.PI / 2;
    topFoam.position.y = 0.51;
    group.add(topFoam);
  } else if (key === 'tart') {
    const crust = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 0.92, 0.34, 36),
      new THREE.MeshStandardMaterial({ color: 0xd8a363, roughness: 0.7 })
    );
    crust.position.y = -0.58;
    group.add(crust);

    const matchaDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: 0x5c8a47, roughness: 0.55 })
    );
    matchaDome.position.y = -0.42;
    group.add(matchaDome);
  } else if (key === 'pancake') {
    for (let i = 0; i < 3; i++) {
      const layer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95 - i * 0.04, 0.98 - i * 0.04, 0.32, 36),
        new THREE.MeshStandardMaterial({ color: 0xe3a857, roughness: 0.6 })
      );
      layer.position.y = -0.56 + i * 0.33;
      group.add(layer);
    }
    const butter = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.12, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xffe484, roughness: 0.3 })
    );
    butter.position.y = 0.32;
    group.add(butter);
  } else if (key === 'pourover') {
    const server = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.85, 1.15, 36),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.45,
        roughness: 0.1
      })
    );
    server.position.y = -0.18;
    group.add(server);

    const brew = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.82, 0.55, 36),
      new THREE.MeshStandardMaterial({ color: 0x6f3518, roughness: 0.2 })
    );
    brew.position.y = -0.45;
    group.add(brew);
  } else {
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.48, 1.45, 36),
      new THREE.MeshStandardMaterial({
        color: 0xfff8f0,
        transparent: true,
        opacity: 0.55,
        roughness: 0.15
      })
    );
    glass.position.y = -0.02;
    group.add(glass);

    const pudding = new THREE.Mesh(
      new THREE.CylinderGeometry(0.66, 0.45, 0.95, 36),
      new THREE.MeshStandardMaterial({ color: 0xfff1d6, roughness: 0.3 })
    );
    pudding.position.y = -0.22;
    group.add(pudding);
  }

  return group;
}

function loadMenuItem(key, titleText) {
  activeTitle.textContent = titleText;
  if (currentModel) {
    showcaseGroup.remove(currentModel);
    currentModel = null;
  }

  const fallback = createProceduralItem(key);
  showcaseGroup.add(fallback);
  currentModel = fallback;
}

menuButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    menuButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const title = btn.querySelector('h3')?.textContent || '';
    loadMenuItem(btn.dataset.item, title);
  });
});

loadMenuItem('cake', 'Strawberry Shortcake');

function resizeMenuRenderer() {
  const width = menuCanvas.clientWidth || 600;
  const height = menuCanvas.clientHeight || 500;
  menuRenderer.setSize(width, height, false);
  menuCamera.aspect = width / height;
  menuCamera.updateProjectionMatrix();
}

resizeMenuRenderer();

window.addEventListener('resize', () => {
  heroCamera.aspect = window.innerWidth / window.innerHeight;
  heroCamera.updateProjectionMatrix();
  heroRenderer.setSize(window.innerWidth, window.innerHeight);
  resizeMenuRenderer();
});

// ==========================================
// 3. ATMOSPHERE GALERI LIGHTBOX
// ==========================================
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose = document.getElementById('lightboxClose');

document.querySelectorAll('.gallery-card').forEach((card) => {
  card.addEventListener('click', () => {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    lightboxImg.src = card.dataset.full || '';
    lightboxImg.alt = card.dataset.caption || '';
    lightboxCaption.textContent = card.dataset.caption || '';
    lightbox.classList.remove('hidden');
  });
});

function closeLightbox() {
  if (lightbox) lightbox.classList.add('hidden');
}

if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightbox) {
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});

// ==========================================
// 4. ANIMASYON DONGUSU
// ==========================================
function animate() {
  requestAnimationFrame(animate);

  if (dropletActive) {
    dropletProgress += 0.032;
    const arc = Math.sin(dropletProgress * Math.PI);
    droplet.position.y = 0.55 + arc * 1.15;
    if (dropletProgress >= 1) {
      dropletActive = false;
      droplet.visible = false;
    }
  }

  heroRenderer.render(heroScene, heroCamera);

  showcaseGroup.rotation.y += 0.004;
  controls.update();
  menuRenderer.render(menuScene, menuCamera);
}

animate();
