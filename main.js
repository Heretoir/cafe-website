(async () => {
  const THREE = await import('https://esm.sh/three@0.160.0');
  const { GLTFLoader } = await import(
    'https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js'
  );

  const CAKE_GLB_URL =
    'https://raw.githubusercontent.com/Heretoir/cafe-3d-assets/main/animal_crossing_new_leaf_cake.glb';

  /* =========================================================
     1. HERO SAHNESİ: KIRBY FİNCANI, FULL ROSETTA LATTE & DAMLA
  ========================================================= */
  const canvas = document.querySelector('#scene');
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    40,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 2.55, 4.75);
  camera.lookAt(0.45, 0.05, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  scene.add(new THREE.AmbientLight(0xfffaf4, 1.4));
  const keyLight = new THREE.DirectionalLight(0xfff3e4, 1.75);
  keyLight.position.set(3, 7, 4);
  scene.add(keyLight);

  const fillLight = new THREE.PointLight(0xfde8d7, 1.15, 14);
  fillLight.position.set(-3, 3, 3);
  scene.add(fillLight);

  // Ust tabakayi neredeyse kenarlara kadar saran gercekci rosetta latte art
  function createFullRosettaLatteTexture() {
    const texCanvas = document.createElement('canvas');
    texCanvas.width = 1024;
    texCanvas.height = 1024;
    const ctx = texCanvas.getContext('2d');

    // Kenarlarda koyu crema, ortada sicak sutlu kahve tonlari
    const cremaGrad = ctx.createRadialGradient(512, 512, 80, 512, 512, 512);
    cremaGrad.addColorStop(0, '#c88749');
    cremaGrad.addColorStop(0.65, '#b16b31');
    cremaGrad.addColorStop(0.92, '#8b4d20');
    cremaGrad.addColorStop(1, '#6f3b15');
    ctx.fillStyle = cremaGrad;
    ctx.fillRect(0, 0, 1024, 1024);

    // Gercekci mikro kopuk & espresso noktalamalari
    for (let i = 0; i < 1400; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 1024;
      const r = 1.2 + Math.random() * 6.5;
      ctx.fillStyle =
        i % 3 === 0
          ? 'rgba(255, 250, 242, 0.05)'
          : i % 3 === 1
          ? 'rgba(235, 188, 138, 0.045)'
          : 'rgba(62, 32, 12, 0.055)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(512, 512);

    // Dis kenarda fincan duvarina kadar yayilan sutlu halkalar
    for (let ring = 0; ring < 3; ring++) {
      ctx.strokeStyle = `rgba(252, 246, 236, ${0.42 - ring * 0.1})`;
      ctx.lineWidth = 14 - ring * 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, 442 - ring * 18, -0.82 * Math.PI, -0.18 * Math.PI);
      ctx.stroke();
    }

    // Fincan yuzeyini dolduran sik ve akiskan rosetta yapraklari
    const leafCount = 9;
    const startY = 335;
    const endY = -235;

    for (let i = 0; i < leafCount; i++) {
      const t = i / (leafCount - 1);
      const yBase = startY + (endY - startY) * t;
      // Ortada en genis, uca dogru zarifce daralan genislik
      const spreadX = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.86 + 0.25) * 355 + 55;
      const liftY = 92 * (1 - t * 0.45);

      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, yBase);
        ctx.bezierCurveTo(
          side * spreadX * 0.52,
          yBase - liftY * 0.35,
          side * spreadX * 0.98,
          yBase - liftY * 0.95,
          side * spreadX * 0.72,
          yBase - liftY * 1.35
        );
        ctx.bezierCurveTo(
          side * spreadX * 0.42,
          yBase - liftY * 1.18,
          side * spreadX * 0.16,
          yBase - liftY * 0.62,
          0,
          yBase - 24
        );
        ctx.closePath();

        // Yaprak ici sut kopugu + espresso damar golgesi
        ctx.fillStyle = 'rgba(253, 248, 240, 0.92)';
        ctx.fill();

        ctx.strokeStyle = 'rgba(156, 94, 45, 0.42)';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      });
    }

    // En ustte fotoğraftaki gibi kucuk kalp / taç ucu dokumu
    ctx.fillStyle = 'rgba(254, 250, 243, 0.96)';
    ctx.beginPath();
    ctx.moveTo(0, -210);
    ctx.bezierCurveTo(-65, -265, -95, -345, 0, -312);
    ctx.bezierCurveTo(95, -345, 65, -265, 0, -210);
    ctx.closePath();
    ctx.fill();

    // Merkezden akip gesen ince espresso cekme cizgisi
    const stemGrad = ctx.createLinearGradient(0, 355, 0, -305);
    stemGrad.addColorStop(0, 'rgba(122, 68, 28, 0.35)');
    stemGrad.addColorStop(0.55, 'rgba(118, 64, 26, 0.72)');
    stemGrad.addColorStop(1, 'rgba(150, 88, 42, 0.25)');
    ctx.strokeStyle = stemGrad;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 350);
    ctx.lineTo(0, -295);
    ctx.stroke();

    ctx.restore();

    const tex = new THREE.CanvasTexture(texCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.center.set(0.5, 0.5);
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }

  const latteTexture = createFullRosettaLatteTexture();

  const cupGroup = new THREE.Group();
  cupGroup.position.set(1.15, -0.05, 0);
  scene.add(cupGroup);

  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0xfaf6f0,
    roughness: 0.3,
    metalness: 0.02,
    transparent: true,
    opacity: 1
  });

  const profilePoints = [
    new THREE.Vector2(0.0, -0.92),
    new THREE.Vector2(0.66, -0.92),
    new THREE.Vector2(0.74, -0.84),
    new THREE.Vector2(0.84, -0.55),
    new THREE.Vector2(1.06, -0.15),
    new THREE.Vector2(1.24, 0.25),
    new THREE.Vector2(1.34, 0.62),
    new THREE.Vector2(1.31, 0.69),
    new THREE.Vector2(1.22, 0.67),
    new THREE.Vector2(1.13, 0.32),
    new THREE.Vector2(0.96, -0.15),
    new THREE.Vector2(0.76, -0.58),
    new THREE.Vector2(0.0, -0.66)
  ];

  const cupBodyGeo = new THREE.LatheGeometry(profilePoints, 72);
  cupBodyGeo.computeVertexNormals();
  const cupBody = new THREE.Mesh(cupBodyGeo, ceramicMat);
  cupGroup.add(cupBody);

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.25, 0.38, 0),
    new THREE.Vector3(1.74, 0.36, 0),
    new THREE.Vector3(1.72, -0.16, 0),
    new THREE.Vector3(1.12, -0.46, 0)
  ]);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 36, 0.09, 20, false), ceramicMat);
  cupGroup.add(handle);

  const latteMat = new THREE.MeshStandardMaterial({
    map: latteTexture,
    roughness: 0.24,
    metalness: 0.02,
    transparent: true,
    opacity: 1
  });
  const latteSurface = new THREE.Mesh(
    new THREE.CircleGeometry(1.19, 72),
    latteMat
  );
  latteSurface.rotation.x = -Math.PI / 2;
  latteSurface.rotation.z = Math.PI / 2;
  latteSurface.position.y = 0.56;
  cupGroup.add(latteSurface);

  const dropGeo = new THREE.SphereGeometry(0.12, 24, 24);
  dropGeo.scale(0.85, 1.35, 0.85);
  const dropMat = new THREE.MeshStandardMaterial({
    color: 0xc98448,
    roughness: 0.18,
    metalness: 0.04,
    transparent: true,
    opacity: 1
  });
  const dropMesh = new THREE.Mesh(dropGeo, dropMat);
  dropMesh.visible = false;
  cupGroup.add(dropMesh);

  let dropActive = false;
  let dropProgress = 0;
  let dropOrigin = new THREE.Vector3(0, 0.58, 0);

  let cupClickCount = 0;
  let espressoActive = false;

  function setEspressoMode(enabled) {
    espressoActive = enabled;
    document.body.classList.toggle('espresso-mode', enabled);
    document.body.style.backgroundColor = enabled ? '#24140c' : '';
  }

  const heroRaycaster = new THREE.Raycaster();
  const heroPointer = new THREE.Vector2();

  window.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    heroPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    heroPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    heroRaycaster.setFromCamera(heroPointer, camera);
    const hits = heroRaycaster.intersectObjects([latteSurface, cupBody, handle], false);
    if (hits.length > 0) {
      const localPoint = cupGroup.worldToLocal(hits[0].point.clone());
      const clampedR = Math.min(Math.hypot(localPoint.x, localPoint.z), 0.78);
      const ang = Math.atan2(localPoint.z, localPoint.x);
      dropOrigin.set(Math.cos(ang) * clampedR, 0.58, Math.sin(ang) * clampedR);
      dropActive = true;
      dropProgress = 0;
      dropMesh.position.copy(dropOrigin);
      dropMesh.visible = true;

      cupClickCount += 1;
      if (cupClickCount >= 6 && !espressoActive) {
        setEspressoMode(true);
      } else if (espressoActive) {
        cupClickCount = 0;
        setEspressoMode(false);
      }
    }
  });

  let mouseX = 0;
  let mouseY = 0;
  let scrollY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  window.addEventListener('scroll', () => {
    scrollY = window.scrollY || 0;
  });

  /* =========================================================
     2. YÜKSEK DETAYLI 3D MENÜ VİTRİNİ & PROSEDÜREL DOKULAR
  ========================================================= */
  function makeCardDataURL(bg1, bg2, emoji, label) {
    const c = document.createElement('canvas');
    c.width = 240;
    c.height = 240;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 240, 240);
    grd.addColorStop(0, bg1);
    grd.addColorStop(1, bg2);
    g.fillStyle = grd;
    g.fillRect(0, 0, 240, 240);
    g.font = '80px serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(emoji, 120, 102);
    g.fillStyle = '#3b281c';
    g.font = 'bold 17px sans-serif';
    g.fillText(label, 120, 186);
    return c.toDataURL();
  }

  const PHOTOS = {
    strawberryFarmer: makeCardDataURL('#d9edd2', '#9ec795', '🍓👨‍🌾', 'Tochigi Greenhouse'),
    whippedCream: makeCardDataURL('#fff8ee', '#f5dfca', '🥛✨', 'Hokkaido 42% Cream'),
    spongeCake: makeCardDataURL('#f9e6c4', '#e5be84', '🍰🌾', '165°C Steam Sponge'),
    coffeeFarmer: makeCardDataURL('#e7d3be', '#c29973', '☕🌱', 'Yirgacheffe 2,150m'),
    matchaMill: makeCardDataURL('#dcebd0', '#9bbd86', '🍵🪨', 'Uji Stone-Ground'),
    honeyApiary: makeCardDataURL('#fbe8be', '#e8be6b', '🍯🐝', 'Wildflower Apiary')
  };

  function makeStrawberryTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, '#f59b78');
    grd.addColorStop(0.28, '#e3293b');
    grd.addColorStop(1, '#a81124');
    g.fillStyle = grd;
    g.fillRect(0, 0, 512, 512);
    for (let y = 24; y < 500; y += 26) {
      const offset = (y / 26) % 2 === 0 ? 13 : 0;
      for (let x = 20 + offset; x < 500; x += 26) {
        g.fillStyle = 'rgba(120, 10, 22, 0.35)';
        g.beginPath();
        g.ellipse(x, y + 2, 4, 6, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#f7d674';
        g.beginPath();
        g.ellipse(x, y, 2.3, 4, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    return new THREE.CanvasTexture(c);
  }

  function makePancakeTopTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(256, 256, 40, 256, 256, 250);
    grd.addColorStop(0, '#c87d3b');
    grd.addColorStop(0.78, '#b46829');
    grd.addColorStop(1, '#f4dfb6');
    g.fillStyle = grd;
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.random() * 235;
      const x = 256 + Math.cos(ang) * rad;
      const y = 256 + Math.sin(ang) * rad;
      g.fillStyle = 'rgba(255, 253, 250, 0.72)';
      g.beginPath();
      g.arc(x, y, 0.8 + Math.random() * 1.6, 0, Math.PI * 2);
      g.fill();
    }
    return new THREE.CanvasTexture(c);
  }

  function makeMatchaTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#5f7f38';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      g.fillStyle = i % 2 === 0 ? 'rgba(138, 174, 72, 0.25)' : 'rgba(48, 68, 26, 0.25)';
      g.fillRect(x, y, 3, 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  const berryTex = makeStrawberryTexture();
  const pancakeTopTex = makePancakeTopTexture();
  const matchaTex = makeMatchaTexture();
  const gltfLoader = new GLTFLoader();

  const menuCanvas = document.querySelector('#menuCanvas');
  const menuScene = new THREE.Scene();
  const menuCamera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
  menuCamera.position.set(0, 1.9, 4.3);
  menuCamera.lookAt(0, 0.05, 0);

  const menuRenderer = new THREE.WebGLRenderer({ canvas: menuCanvas, antialias: true, alpha: true });
  menuRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  menuScene.add(new THREE.AmbientLight(0xfffaf4, 1.45));
  const mKey = new THREE.DirectionalLight(0xfff2e2, 1.75);
  mKey.position.set(3.5, 6.5, 4.5);
  menuScene.add(mKey);
  const mRim = new THREE.PointLight(0xf9d5e0, 1.05, 10);
  mRim.position.set(-3, 2, -2);
  menuScene.add(mRim);

  function resizeMenuRenderer() {
    const rect = menuCanvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      menuCamera.aspect = rect.width / rect.height;
      menuCamera.updateProjectionMatrix();
      menuRenderer.setSize(rect.width, rect.height, false);
    }
  }
  resizeMenuRenderer();

  let currentShowcaseGroup = new THREE.Group();
  menuScene.add(currentShowcaseGroup);
  let hoverTargets = [];
  let activeLiquidMesh = null;
  let activeItemType = 'cake';
  let liquidRippleBoost = 0;

  function registerPart(mesh, info) {
    mesh.userData.info = info;
    hoverTargets.push(mesh);
  }

  function createWholeStrawberry(info) {
    const group = new THREE.Group();
    const berryPts = [
      new THREE.Vector2(0.0, -0.2),
      new THREE.Vector2(0.065, -0.15),
      new THREE.Vector2(0.13, -0.04),
      new THREE.Vector2(0.14, 0.07),
      new THREE.Vector2(0.10, 0.15),
      new THREE.Vector2(0.0, 0.17)
    ];
    const berryMesh = new THREE.Mesh(
      new THREE.LatheGeometry(berryPts, 32),
      new THREE.MeshStandardMaterial({ map: berryTex, roughness: 0.25, metalness: 0.04 })
    );
    registerPart(berryMesh, info);
    group.add(berryMesh);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f7d32, roughness: 0.55 });
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.11, 6), leafMat);
      leaf.position.set(Math.cos(ang) * 0.04, 0.18, Math.sin(ang) * 0.04);
      leaf.rotation.z = -Math.cos(ang) * 1.15;
      leaf.rotation.x = Math.sin(ang) * 1.15;
      group.add(leaf);
    }
    return group;
  }

  function loadGlbCake(targetGroup, url) {
    gltfLoader.load(
      url,
      (gltf) => {
        if (currentShowcaseGroup !== targetGroup) return;

        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        model.scale.setScalar(1.35 / maxDim);

        const scaledBox = new THREE.Box3().setFromObject(model);
        const scaledCenter = new THREE.Vector3();
        scaledBox.getCenter(scaledCenter);

        model.position.x -= scaledCenter.x;
        model.position.z -= scaledCenter.z;
        model.position.y += -0.57 - scaledBox.min.y;

        model.traverse((child) => {
          if (child.isMesh) {
            registerPart(child, {
              part: 'STRAWBERRY SHORTCAKE',
              heading: 'Animal Crossing Cake (.glb)',
              desc: 'Loaded from GitHub repository via GLTFLoader.',
              ratio: 'glTF 2.0 Binary (.glb)',
              img: PHOTOS.spongeCake
            });
          }
        });

        targetGroup.add(model);
      },
      undefined,
      (err) => {
        console.warn('GLB kek yüklenemedi:', err);
      }
    );
  }

  function buildShowcaseModel(type) {
    activeItemType = type;
    activeLiquidMesh = null;
    menuScene.remove(currentShowcaseGroup);
    currentShowcaseGroup = new THREE.Group();
    hoverTargets = [];

    const platePts = [
      new THREE.Vector2(0.0, -0.62),
      new THREE.Vector2(0.95, -0.62),
      new THREE.Vector2(1.38, -0.52),
      new THREE.Vector2(1.42, -0.49),
      new THREE.Vector2(0.95, -0.57),
      new THREE.Vector2(0.0, -0.57)
    ];
    const plate = new THREE.Mesh(
      new THREE.LatheGeometry(platePts, 64),
      new THREE.MeshStandardMaterial({ color: 0xfffdf9, roughness: 0.28 })
    );
    currentShowcaseGroup.add(plate);

    if (type === 'cake') {
      loadGlbCake(currentShowcaseGroup, CAKE_GLB_URL);
    } else if (type === 'latte') {
      const mug = new THREE.Mesh(
        new THREE.LatheGeometry(profilePoints, 64),
        new THREE.MeshStandardMaterial({ color: 0xfaf6f0, roughness: 0.3 })
      );
      mug.scale.set(0.75, 0.75, 0.75);
      mug.position.y = 0.15;
      registerPart(mug, {
        part: 'PORCELAIN CUP',
        heading: 'Hasami-Style Thick Rim Cup (240ml)',
        desc: 'Retains ideal 62°C serving temperature so microfoam stays velvety to the last sip.',
        ratio: 'Total Volume: 240ml · Served at 62°C',
        img: PHOTOS.whippedCream
      });
      currentShowcaseGroup.add(mug);

      const foam = new THREE.Mesh(
        new THREE.CircleGeometry(0.89, 64),
        new THREE.MeshStandardMaterial({ map: latteTexture, roughness: 0.25 })
      );
      foam.rotation.x = -Math.PI / 2;
      foam.rotation.z = Math.PI / 2;
      foam.position.y = 0.57;
      registerPart(foam, {
        part: 'ESPRESSO & MICROFOAM',
        heading: '60% Brazil Bourbon · 40% Ethiopia Worka',
        desc: '18g double shot extracted at 9 bars, folded into 165ml silky steamed Hokkaido milk.',
        ratio: 'Ratio: 36g Espresso : 165ml Steamed Milk : 15mm Foam',
        img: PHOTOS.coffeeFarmer
      });
      currentShowcaseGroup.add(foam);
    } else if (type === 'tart') {
      const crustInfo = {
        part: 'BUTTER TART SHELL',
        heading: 'Cultured Butter Pate Sucrée',
        desc: 'Baked golden at 175°C with roasted almond flour for a crisp, nutty base.',
        ratio: 'Ratio: 50% Flour · 30% Cultured Butter · 20% Almond Meal',
        img: PHOTOS.spongeCake
      };
      const matchaInfo = {
        part: 'UJI MATCHA MONT BLANC',
        heading: 'First-Harvest Stone-Ground Uji Matcha',
        desc: 'Shade-grown Kyoto tencha leaves ground on granite wheels, piped into silky Mont Blanc ribbons over red bean & cream.',
        ratio: 'Origin: Uji, Kyoto · 14% Ceremonial Matcha Concentration',
        img: PHOTOS.matchaMill
      };

      const crustPts = [
        new THREE.Vector2(0.0, -0.55),
        new THREE.Vector2(0.84, -0.55),
        new THREE.Vector2(0.88, -0.50),
        new THREE.Vector2(0.88, -0.24),
        new THREE.Vector2(0.81, -0.24),
        new THREE.Vector2(0.80, -0.47),
        new THREE.Vector2(0.0, -0.47)
      ];
      const crust = new THREE.Mesh(
        new THREE.LatheGeometry(crustPts, 64),
        new THREE.MeshStandardMaterial({ color: 0xd89c52, roughness: 0.72 })
      );
      registerPart(crust, crustInfo);
      currentShowcaseGroup.add(crust);

      const matchaMat = new THREE.MeshStandardMaterial({
        map: matchaTex,
        roughness: 0.48
      });
      const innerDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.8, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2),
        matchaMat
      );
      innerDome.scale.set(1, 1.08, 1);
      innerDome.position.y = -0.25;
      registerPart(innerDome, matchaInfo);
      currentShowcaseGroup.add(innerDome);

      const spiralPts = [];
      const turns = 11.5;
      const steps = 260;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const angle = t * turns * Math.PI * 2;
        const y = -0.22 + t * 0.84;
        const r = Math.cos(t * (Math.PI / 2)) * 0.83 + 0.03;
        spiralPts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
      }
      const spiralCurve = new THREE.CatmullRomCurve3(spiralPts);
      const noodles = new THREE.Mesh(
        new THREE.TubeGeometry(spiralCurve, 260, 0.036, 10, false),
        matchaMat
      );
      registerPart(noodles, matchaInfo);
      currentShowcaseGroup.add(noodles);

      const topDot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), matchaMat);
      topDot.position.y = 0.64;
      registerPart(topDot, matchaInfo);
      currentShowcaseGroup.add(topDot);
    } else if (type === 'pancake') {
      const pInfo = {
        part: 'SOUFFLÉ PANCAKE STACK',
        heading: 'Low-Heat Covered Griddle Soufflé',
        desc: 'Meringue-folded batter steamed under copper lids at 145°C for 12 minutes, finished with snow-sugar dusting.',
        ratio: 'Ratio: 3 Whipped Egg Whites : 1 Yolk · 28g Cake Flour',
        img: PHOTOS.spongeCake
      };
      const honeyInfo = {
        part: 'BUTTER & WILDFLOWER HONEY',
        heading: 'Cultured Sea-Salt Butter & Raw Honey',
        desc: 'Slow-melted salted butter crowned with warm, unfiltered mountain blossom honey pooling gently on the plate.',
        ratio: 'Origin: Mountain Blossom Apiary · Unfiltered',
        img: PHOTOS.honeyApiary
      };

      const sideMat = new THREE.MeshStandardMaterial({ color: 0xf7e6be, roughness: 0.72 });
      const topMat = new THREE.MeshStandardMaterial({ map: pancakeTopTex, roughness: 0.65 });

      const stackConfigs = [
        { y: -0.41, rad: 0.78 },
        { y: -0.11, rad: 0.755 },
        { y: 0.19, rad: 0.73 }
      ];

      stackConfigs.forEach(({ y, rad }) => {
        const pPts = [
          new THREE.Vector2(0.0, -0.14),
          new THREE.Vector2(rad - 0.08, -0.14),
          new THREE.Vector2(rad, -0.07),
          new THREE.Vector2(rad + 0.02, 0.0),
          new THREE.Vector2(rad, 0.07),
          new THREE.Vector2(rad - 0.08, 0.14),
          new THREE.Vector2(0.0, 0.14)
        ];
        const sideMesh = new THREE.Mesh(new THREE.LatheGeometry(pPts, 56), sideMat);
        sideMesh.position.y = y;
        registerPart(sideMesh, pInfo);
        currentShowcaseGroup.add(sideMesh);

        const cap = new THREE.Mesh(new THREE.CircleGeometry(rad - 0.06, 56), topMat);
        cap.rotation.x = -Math.PI / 2;
        cap.position.y = y + 0.142;
        registerPart(cap, pInfo);
        currentShowcaseGroup.add(cap);
      });

      const butterMat = new THREE.MeshStandardMaterial({ color: 0xfbe594, roughness: 0.25 });
      const butter = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.12, 0.30), butterMat);
      butter.position.y = 0.385;
      butter.rotation.y = 0.35;
      registerPart(butter, honeyInfo);
      currentShowcaseGroup.add(butter);

      const honeyMat = new THREE.MeshStandardMaterial({
        color: 0xd97b16,
        roughness: 0.1,
        metalness: 0.04,
        transparent: true,
        opacity: 0.92
      });

      const honeyTopPool = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.015, 36), honeyMat);
      honeyTopPool.position.y = 0.335;
      registerPart(honeyTopPool, honeyInfo);
      currentShowcaseGroup.add(honeyTopPool);

      const drips = [
        { ang: 0.35, endY: -0.56, radScale: 1.015, thick: 0.024 },
        { ang: 1.65, endY: -0.24, radScale: 1.015, thick: 0.020 },
        { ang: 2.95, endY: -0.56, radScale: 1.015, thick: 0.026 },
        { ang: 4.55, endY: -0.38, radScale: 1.015, thick: 0.022 }
      ];

      drips.forEach(({ ang, endY, radScale, thick }, idx) => {
        const cos = Math.cos(ang);
        const sin = Math.sin(ang);
        const pts = [
          new THREE.Vector3(cos * 0.32, 0.336, sin * 0.32),
          new THREE.Vector3(cos * 0.66, 0.334, sin * 0.66),
          new THREE.Vector3(cos * 0.745 * radScale, 0.24, sin * 0.745 * radScale),
          new THREE.Vector3(cos * 0.768 * radScale, 0.19, sin * 0.768 * radScale),
          new THREE.Vector3(cos * 0.77 * radScale, 0.04, sin * 0.77 * radScale),
          new THREE.Vector3(cos * 0.795 * radScale, -0.11, sin * 0.795 * radScale),
          new THREE.Vector3(cos * 0.795 * radScale, -0.26, sin * 0.795 * radScale),
          new THREE.Vector3(cos * 0.82 * radScale, -0.41, sin * 0.82 * radScale),
          new THREE.Vector3(cos * (0.83 + idx * 0.015), endY, sin * (0.83 + idx * 0.015))
        ];
        const curve = new THREE.CatmullRomCurve3(pts);
        const dripMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, thick, 12, false), honeyMat);
        registerPart(dripMesh, honeyInfo);
        currentShowcaseGroup.add(dripMesh);
      });

      const plateHoney = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.01, 48), honeyMat);
      plateHoney.position.y = -0.565;
      registerPart(plateHoney, honeyInfo);
      currentShowcaseGroup.add(plateHoney);

      const berrySide1 = createWholeStrawberry(honeyInfo);
      berrySide1.scale.set(0.8, 0.8, 0.8);
      berrySide1.position.set(-0.92, -0.41, 0.34);
      berrySide1.rotation.z = 0.55;
      currentShowcaseGroup.add(berrySide1);

      const berrySide2 = createWholeStrawberry(honeyInfo);
      berrySide2.scale.set(0.8, 0.8, 0.8);
      berrySide2.position.set(0.93, -0.41, 0.24);
      berrySide2.rotation.z = -0.48;
      currentShowcaseGroup.add(berrySide2);

      const bbMat = new THREE.MeshStandardMaterial({ color: 0x2c3859, roughness: 0.35 });
      [
        [-0.82, -0.49, 0.62],
        [-0.69, -0.49, 0.74],
        [0.79, -0.49, 0.58],
        [0.66, -0.49, 0.71]
      ].forEach(([bx, by, bz]) => {
        const bb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 18, 18), bbMat);
        bb.position.set(bx, by, bz);
        registerPart(bb, honeyInfo);
        currentShowcaseGroup.add(bb);
      });

      const mintMat = new THREE.MeshStandardMaterial({
        color: 0x3b7a34,
        roughness: 0.45,
        side: THREE.DoubleSide
      });
      [0.2, 0.8].forEach((rot, i) => {
        const mint = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), mintMat);
        mint.scale.set(0.65, 1.2, 1);
        mint.rotation.x = -Math.PI / 2 + 0.15;
        mint.rotation.z = rot;
        mint.position.set(i === 0 ? -0.95 : 0.96, -0.555, i === 0 ? -0.1 : -0.05);
        registerPart(mint, honeyInfo);
        currentShowcaseGroup.add(mint);
      });
    } else if (type === 'pourover') {
      const glassInfo = {
        part: 'BOROSILICATE GLASS',
        heading: 'Thin-Walled Tasting Vessel (220ml)',
        desc: 'Flared aroma lip channels delicate aromatics directly to the nose.',
        ratio: 'Brew Ratio: 15g Coffee : 225ml Water (1:15)',
        img: PHOTOS.coffeeFarmer
      };
      const brewInfo = {
        part: 'YIRGACHEFFE HAND DRIP',
        heading: 'Ethiopia Worka Sakaro · Washed Filter',
        desc: 'Hand-poured at 92°C. Click or drag to swirl the amber liquid!',
        ratio: 'Origin: Gedeb, Yirgacheffe · Altitude: 2,150m',
        img: PHOTOS.coffeeFarmer
      };

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.08,
        metalness: 0.0,
        transmission: 0.85,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide
      });

      const glassPts = [
        new THREE.Vector2(0.0, -0.56),
        new THREE.Vector2(0.62, -0.56),
        new THREE.Vector2(0.76, 0.05),
        new THREE.Vector2(0.84, 0.58),
        new THREE.Vector2(0.80, 0.58),
        new THREE.Vector2(0.72, 0.05),
        new THREE.Vector2(0.57, -0.45),
        new THREE.Vector2(0.0, -0.45)
      ];
      const glassCup = new THREE.Mesh(new THREE.LatheGeometry(glassPts, 64), glassMat);
      registerPart(glassCup, glassInfo);
      currentShowcaseGroup.add(glassCup);

      const coffeeLiquidPts = [
        new THREE.Vector2(0.0, -0.45),
        new THREE.Vector2(0.57, -0.45),
        new THREE.Vector2(0.66, -0.10),
        new THREE.Vector2(0.74, 0.26),
        new THREE.Vector2(0.0, 0.26)
      ];
      const liquidBody = new THREE.Mesh(
        new THREE.LatheGeometry(coffeeLiquidPts, 64),
        new THREE.MeshStandardMaterial({
          color: 0x6b3114,
          roughness: 0.12,
          metalness: 0.04,
          transparent: true,
          opacity: 0.68
        })
      );
      registerPart(liquidBody, brewInfo);
      currentShowcaseGroup.add(liquidBody);

      const rippleGeo = new THREE.RingGeometry(0.001, 0.74, 64, 18);
      rippleGeo.rotateX(-Math.PI / 2);
      rippleGeo.userData.basePos = rippleGeo.attributes.position.array.slice();

      const rippleSurface = new THREE.Mesh(
        rippleGeo,
        new THREE.MeshStandardMaterial({
          color: 0x8a421e,
          roughness: 0.08,
          metalness: 0.1,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide
        })
      );
      rippleSurface.position.y = 0.262;
      registerPart(rippleSurface, brewInfo);
      currentShowcaseGroup.add(rippleSurface);
      activeLiquidMesh = rippleSurface;
    } else if (type === 'parfait') {
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.72, 0.44, 1.25, 48, 1, true),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.12,
          transparent: true,
          opacity: 0.38,
          side: THREE.DoubleSide
        })
      );
      glass.position.y = 0.08;
      currentShowcaseGroup.add(glass);

      const pudding = new THREE.Mesh(
        new THREE.CylinderGeometry(0.54, 0.42, 0.46, 48),
        new THREE.MeshStandardMaterial({ color: 0xf7e6c4, roughness: 0.3 })
      );
      pudding.position.y = -0.28;
      registerPart(pudding, {
        part: 'SILK MILK PUDDING',
        heading: 'Slow-Set Vanilla Bean Milk Pudding',
        desc: 'Steamed gently with pasture milk and Madagascar vanilla.',
        ratio: 'Ratio: 70% Whole Milk · 20% Cream · 10% Egg Custard',
        img: PHOTOS.whippedCream
      });
      currentShowcaseGroup.add(pudding);
    }

    menuScene.add(currentShowcaseGroup);
  }

  buildShowcaseModel('cake');

  const menuButtons = document.querySelectorAll('.menu-item');
  const activeTitleEl = document.querySelector('#activeTitle');

  menuButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      menuButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const itemKey = btn.dataset.item;
      if (activeTitleEl && btn.querySelector('h3')) {
        activeTitleEl.textContent = btn.querySelector('h3').textContent;
      }
      buildShowcaseModel(itemKey);
    });
  });

  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let rotY = 0.55;
  let rotX = 0.14;

  const menuRaycaster = new THREE.Raycaster();
  const menuPointer = new THREE.Vector2();
  const tooltipEl = document.querySelector('#partTooltip');
  const tooltipImg = document.querySelector('#tooltipImg');
  const tooltipPart = document.querySelector('#tooltipPart');
  const tooltipHeading = document.querySelector('#tooltipHeading');
  const tooltipDesc = document.querySelector('#tooltipDesc');
  const tooltipRatio = document.querySelector('#tooltipRatio');

  menuCanvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
    if (activeItemType === 'pourover') {
      liquidRippleBoost = 1.0;
    }
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  menuCanvas.addEventListener('pointermove', (e) => {
    const rect = menuCanvas.getBoundingClientRect();

    if (isDragging) {
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      rotY += dx * 0.012;
      rotX = Math.max(-0.45, Math.min(0.65, rotX + dy * 0.008));
      prevX = e.clientX;
      prevY = e.clientY;
      if (activeItemType === 'pourover') {
        liquidRippleBoost = Math.min(1.0, liquidRippleBoost + 0.15);
      }
    }

    menuPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    menuPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    menuRaycaster.setFromCamera(menuPointer, menuCamera);

    const hits = menuRaycaster.intersectObjects(hoverTargets, false);
    if (hits.length > 0 && hits[0].object.userData.info && tooltipEl) {
      const info = hits[0].object.userData.info;
      if (tooltipImg) tooltipImg.src = info.img;
      if (tooltipPart) tooltipPart.textContent = info.part;
      if (tooltipHeading) tooltipHeading.textContent = info.heading;
      if (tooltipDesc) tooltipDesc.textContent = info.desc;
      if (tooltipRatio) tooltipRatio.textContent = info.ratio;
      tooltipEl.classList.remove('hidden');
      menuCanvas.style.cursor = isDragging ? 'grabbing' : 'pointer';
    } else if (tooltipEl) {
      tooltipEl.classList.add('hidden');
      menuCanvas.style.cursor = isDragging ? 'grabbing' : 'grab';
    }
  });

  menuCanvas.addEventListener('pointerleave', () => {
    if (tooltipEl) tooltipEl.classList.add('hidden');
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    resizeMenuRenderer();
  });

  /* =========================================================
     3. FİLM ŞERİDİ KAYDIRMA & LIGHTBOX
  ========================================================= */
  const filmTrack = document.getElementById('galleryGrid');
  if (filmTrack) {
    filmTrack.addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          filmTrack.scrollLeft += e.deltaY;
          e.preventDefault();
        }
      },
      { passive: false }
    );
  }

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  document.querySelectorAll('.film-frame, .gallery-card').forEach((card) => {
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

  /* =========================================================
     4. ANİMASYON DÖNGÜSÜ
  ========================================================= */
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    const scrollProgress = Math.min(scrollY / 850, 1);
    const targetX = 1.15 - scrollProgress * 0.65;
    cupGroup.position.x += (targetX - cupGroup.position.x) * 0.06;

    const cupOpacity = 1 - scrollProgress * 0.72;
    ceramicMat.opacity = cupOpacity;
    latteMat.opacity = cupOpacity;
    dropMat.opacity = cupOpacity;

    cupGroup.rotation.y += 0.0035;
    cupGroup.rotation.x += (mouseY * 0.14 - cupGroup.rotation.x) * 0.05;
    cupGroup.rotation.z += (-mouseX * 0.1 - cupGroup.rotation.z) * 0.05;

    if (dropActive) {
      dropProgress += dt * 1.15;
      if (dropProgress >= 1) {
        dropActive = false;
        dropMesh.visible = false;
      } else {
        const lift = Math.sin(dropProgress * Math.PI) * 1.35;
        dropMesh.position.set(dropOrigin.x, dropOrigin.y + lift, dropOrigin.z);
        const stretchY = dropProgress < 0.55 ? 1.25 : 0.95;
        const stretchXZ = dropProgress < 0.55 ? 0.9 : 1.12;
        dropMesh.scale.set(0.85 * stretchXZ, 1.35 * stretchY, 0.85 * stretchXZ);
      }
    }

    renderer.render(scene, camera);

    if (activeLiquidMesh && activeLiquidMesh.geometry.userData.basePos) {
      const pos = activeLiquidMesh.geometry.attributes.position;
      const base = activeLiquidMesh.geometry.userData.basePos;
      const amp = 0.006 + liquidRippleBoost * 0.018;
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3];
        const z = base[i * 3 + 2];
        const dist = Math.hypot(x, z);
        pos.array[i * 3 + 1] =
          Math.sin(dist * 18 - elapsed * (4 + liquidRippleBoost * 6)) * amp * (1 - dist * 0.6);
      }
      pos.needsUpdate = true;
      liquidRippleBoost = Math.max(0, liquidRippleBoost - dt * 0.65);
    }

    if (!isDragging) {
      rotY += 0.004;
    }
    currentShowcaseGroup.rotation.y += (rotY - currentShowcaseGroup.rotation.y) * 0.12;
    currentShowcaseGroup.rotation.x += (rotX - currentShowcaseGroup.rotation.x) * 0.12;
    menuRenderer.render(menuScene, menuCamera);
  }

  animate();
})();
