import * as THREE from 'https://esm.sh/three@0.160.0';
import { OrbitControls } from 'https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

// ==========================================
// 1. HERO SAHNESI: KIRBY'LI BARDAK & KALP LATTE ART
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

// Kirby cizimli fincan dokusu
function createKirbyCupTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fbf6ee';
  ctx.fillRect(0, 0, 1024, 512);

  function drawKirby(cx, cy, flip = false) {
    ctx.save();
    ctx.translate(cx, cy);
    if (flip) ctx.scale(-1, 1);

    // Ayaklar
    ctx.fillStyle = '#d9536f';
    ctx.beginPath();
    ctx.ellipse(-36, 68, 30, 16, -0.22, 0, Math.PI * 2);
    ctx.ellipse(38, 66, 30, 16, 0.22, 0, Math.PI * 2);
    ctx.fill();

    // Govde
    ctx.fillStyle = '#f6a7ba';
    ctx.beginPath();
    ctx.arc(0, 8, 64, 0, Math.PI * 2);
    ctx.fill();

    // Kollar
    ctx.beginPath();
    ctx.ellipse(-62, 2, 20, 14, -0.5, 0, Math.PI * 2);
    ctx.ellipse(62, -2, 20, 14, 0.5, 0, Math.PI * 2);
    ctx.fill();

    // Gozler
    ctx.fillStyle = '#1b2845';
    ctx.beginPath();
    ctx.ellipse(-18, -4, 7.5, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(18, -4, 7.5, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Goz parlamasi
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-18, -9, 3.5, 6.5, 0, 0, Math.PI * 2);
    ctx.ellipse(18, -9, 3.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Yanaklar
    ctx.fillStyle = '#ec6d8b';
    ctx.beginPath();
    ctx.ellipse(-34, 12, 10, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(34, 12, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Agiz
    ctx.strokeStyle = '#6e2338';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 11, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    ctx.restore();
  }

  drawKirby(235, 250, false);
  drawKirby(745, 255, true);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

// Kalp seklinde latte art dokusu
function createHeartLatteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(256, 256, 25, 256, 256, 256);
  grad.addColorStop(0, '#c68245');
  grad.addColorStop(0.75, '#b56e32');
  grad.addColorStop(1, '#98551f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  function drawHeart(cx, cy, w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy + h * 0.48);
    ctx.bezierCurveTo(cx - w * 0.65, cy + h * 0.08, cx - w * 0.58, cy - h * 0.45, cx, cy - h * 0.16);
    ctx.bezierCurveTo(cx + w * 0.58, cy - h * 0.45, cx + w * 0.65, cy + h * 0.08, cx, cy + h * 0.48);
    ctx.closePath();
    ctx.fill();
  }

  drawHeart(256, 265, 250, 230, '#fff9f0');
  drawHeart(256, 254, 195, 180, '#be783b');
  drawHeart(256, 244, 145, 134, '#fffaf3');
  drawHeart(256, 234, 92, 86, '#b77134');

  ctx.strokeStyle = '#a46026';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(256, 175);
  ctx.lineTo(256, 355);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const cupGroup = new THREE.Group();
heroScene.add(cupGroup);

const saucerMat = new THREE.MeshStandardMaterial({ color: 0xfbf6ee, roughness: 0.25 });
const saucer = new THREE.Mesh(
  new THREE.CylinderGeometry(1.55, 1.05, 0.14, 64),
  saucerMat
);
saucer.position.y = -0.82;
cupGroup.add(saucer);

const outerMat = new THREE.MeshStandardMaterial({
  map: createKirbyCupTexture(),
  roughness: 0.22
});
const outerCup = new THREE.Mesh(
  new THREE.CylinderGeometry(1.16, 0.66, 1.48, 64, 1, true),
  outerMat
);
cupGroup.add(outerCup);

const innerMat = new THREE.MeshStandardMaterial({
  color: 0xfaf4ea,
  roughness: 0.22,
  side: THREE.BackSide
});
const innerCup = new THREE.Mesh(
  new THREE.CylinderGeometry(1.07, 0.62, 1.44, 64, 1, true),
  innerMat
);
innerCup.position.y = 0.02;
cupGroup.add(innerCup);

const rimMat = new THREE.MeshStandardMaterial({ color: 0xfbf6ee, roughness: 0.2 });
const rim = new THREE.Mesh(
  new THREE.TorusGeometry(1.115, 0.048, 20, 64),
  rimMat
);
rim.rotation.x = Math.PI / 2;
rim.position.y = 0.74;
cupGroup.add(rim);

const handleMat = new THREE.MeshStandardMaterial({ color: 0xfbf6ee, roughness: 0.22 });
const handle = new THREE.Mesh(
  new THREE.TorusGeometry(0.45, 0.072, 16, 36, Math.PI * 1.12),
  handleMat
);
handle.position.set(1.02, 0.06, 0);
handle.rotation.z = -Math.PI * 0.56;
cupGroup.add(handle);

const coffeeMat = new THREE.MeshStandardMaterial({
  map: createHeartLatteTexture(),
  roughness: 0.35
});
const coffee = new THREE.Mesh(
  new THREE.CircleGeometry(1.06, 64),
  coffeeMat
);
coffee.rotation.x = -Math.PI / 2;
coffee.position.y = 0.57;
cupGroup.add(coffee);

const dropletPoints = [
  new THREE.Vector2(0.0, -0.18),
  new THREE.Vector2(0.11, -0.10),
  new THREE.Vector2(0.13, 0.0),
  new THREE.Vector2(0.08, 0.12),
  new THREE.Vector2(0.02, 0.23),
  new THREE.Vector2(0.0, 0.27)
];
const dropletMat = new THREE.MeshStandardMaterial({
  color: 0xb97338,
  roughness: 0.18
});
const droplet = new THREE.Mesh(
  new THREE.LatheGeometry(dropletPoints, 32),
  dropletMat
);
droplet.position.set(0, 0.55, 0);
droplet.visible = false;
cupGroup.add(droplet);

cupGroup.position.set(1.35, -0.05, 0);
cupGroup.rotation.set(0.38, -0.35, 0.04);

// Sayfa asagi kaydirildikca bardak hafif saydamlassin
function updateScrollOpacity() {
  const scrollY = window.scrollY || 0;
  const fadeRange = Math.max(320, window.innerHeight * 0.65);
  const t = Math.min(1, Math.max(0, scrollY / fadeRange));
  // En ustte 1.0, asagi inildikce 0.26'ya kadar yumusak saydamlik
  const opacity = 1 - t * 0.74;
  document.documentElement.style.setProperty('--cup-opacity', opacity.toFixed(3));
}

updateScrollOpacity();
window.addEventListener('scroll', updateScrollOpacity, { passive: true });

let dropletProgress = 0;
let dropletActive = false;
let cupClickCount = 0;
let espressoActive = false;
const cupHint = document.getElementById('cupHint');

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function setEspressoMode(enabled) {
  espressoActive = enabled;
  document.body.classList.toggle('espresso-mode', enabled);
  document.body.style.backgroundColor = enabled ? '#24140c' : '';
}

window.addEventListener('pointerdown', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, heroCamera);

  const hits = raycaster.intersectObjects(cupGroup.children, true);
  if (hits.length > 0) {
    dropletActive = true;
    dropletProgress = 0;
    droplet.visible = true;

    cupClickCount += 1;
    if (cupClickCount >= 6 && !espressoActive) {
      setEspressoMode(true);
      if (cupHint) cupHint.textContent = 'Espresso Mode ON! (Click cup again to reset)';
    } else if (espressoActive) {
      cupClickCount = 0;
      setEspressoMode(false);
      if (cupHint) cupHint.textContent = 'Tip: Click the cup (6x for Espresso Mode)';
    } else if (cupHint) {
      cupHint.textContent = `Espresso Brew: ${cupClickCount} / 6 clicks`;
    }
  }
});

// ==========================================
// 2. MENU VITRINI (GLTF / MEVCUT YAPI KORUNDU)
// ==========================================
const menuCanvas = document.getElementById('menuCanvas');
const menuButtons = document.querySelectorAll('.menu-item');
const activeTitle = document.getElementById('activeTitle');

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
  if (key === 'latte') {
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
  }
  return group;
}

function loadMenuItem(key, titleText) {
  if (activeTitle) activeTitle.textContent = titleText;
  if (currentModel) {
    showcaseGroup.remove(currentModel);
    currentModel = null;
  }
  const fallback = createProceduralItem(key);
  if (fallback.children.length > 0) {
    showcaseGroup.add(fallback);
    currentModel = fallback;
  }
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
  if (!menuCanvas) return;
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
  updateScrollOpacity();
});

// ==========================================
// 3. FILM SERIDI YATAY KAYDIRMA & LIGHTBOX
// ==========================================
const filmTrack = document.getElementById('galleryGrid');
if (filmTrack) {
  filmTrack.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      filmTrack.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }, { passive: false });
}

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose = document.getElementById('lightboxClose');

document.querySelectorAll('.film-frame').forEach((card) => {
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
