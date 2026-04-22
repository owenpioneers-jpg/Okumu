/* =====================================================
   CHICO PORTFOLIO — main.js
   Handles: cursor · navbar · mobile menu ·
            Three.js hero · scroll reveals · counters
   ===================================================== */

'use strict';

const isMobile = window.matchMedia('(pointer: coarse)').matches;

/* ─────────────────────────────────────────
   CUSTOM CURSOR (desktop only)
───────────────────────────────────────── */
if (!isMobile) {
  const cursor    = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursorDot');

  let cx = window.innerWidth  / 2;
  let cy = window.innerHeight / 2;
  let dx = cx, dy = cy;

  // Move dot instantly
  document.addEventListener('mousemove', e => {
    dx = e.clientX;
    dy = e.clientY;
    if (cursorDot) {
      cursorDot.style.left = dx + 'px';
      cursorDot.style.top  = dy + 'px';
    }
  });

  // Lag the ring
  function animateCursor() {
    cx += (dx - cx) * 0.12;
    cy += (dy - cy) * 0.12;
    if (cursor) {
      cursor.style.left = cx + 'px';
      cursor.style.top  = cy + 'px';
    }
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover grow
  document.querySelectorAll('a, button, [data-cursor]').forEach(el => {
    el.addEventListener('mouseenter', () => cursor && cursor.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => cursor && cursor.classList.remove('is-hover'));
  });
}

/* ─────────────────────────────────────────
   NAVBAR SCROLL
───────────────────────────────────────── */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (!navbar) return;
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

/* ─────────────────────────────────────────
   MOBILE MENU
───────────────────────────────────────── */
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* ─────────────────────────────────────────
   SCROLL REVEAL
───────────────────────────────────────── */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const delay = parseInt(entry.target.dataset.delay || 0);
    setTimeout(() => entry.target.classList.add('visible'), delay);
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ─────────────────────────────────────────
   COUNTER ANIMATION
───────────────────────────────────────── */
function runCounter(el) {
  const target   = parseInt(el.dataset.count, 10);
  const suffix   = el.dataset.suffix || '';
  const duration = 1800;
  const start    = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    el.textContent = Math.floor(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    runCounter(entry.target);
    counterObserver.unobserve(entry.target);
  });
}, { threshold: 0.6 });

document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

/* ─────────────────────────────────────────
   THREE.JS HERO SCENE
───────────────────────────────────────── */
(function initHeroScene() {
  if (typeof THREE === 'undefined') return;
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  /* ── Renderer ── */
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile,
    alpha: true
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  /* ── Scene & Camera ── */
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, 7);

  /* ── Fog ── */
  scene.fog = new THREE.FogExp2(0x080808, 0.025);

  /* ── Lights ── */
  scene.add(new THREE.AmbientLight(0x111111, 3));

  const light1 = new THREE.PointLight(0xc8f135, 5, 40);
  light1.position.set(5, 5, 5);
  scene.add(light1);

  const light2 = new THREE.PointLight(0x3366ff, 2.5, 30);
  light2.position.set(-8, -4, 3);
  scene.add(light2);

  /* ── Floating Wireframe Objects ── */
  const shapes = [];
  const geos = [
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.OctahedronGeometry(0.9, 0),
    new THREE.TetrahedronGeometry(1.1, 0),
    new THREE.TorusGeometry(0.6, 0.22, 8, 40),
    new THREE.DodecahedronGeometry(0.8, 0)
  ];

  const shapeCount = isMobile ? 7 : 14;

  for (let i = 0; i < shapeCount; i++) {
    const geo = geos[i % geos.length];
    const mat = new THREE.MeshPhongMaterial({
      color: 0x111111,
      emissive: 0xc8f135,
      emissiveIntensity: 0,
      wireframe: true,
      transparent: true,
      opacity: 0.75
    });

    const mesh = new THREE.Mesh(geo, mat);

    const spread = isMobile ? 12 : 18;
    mesh.position.set(
      (Math.random() - 0.5) * spread,
      (Math.random() - 0.5) * spread,
      (Math.random() - 0.5) * 8 - 3
    );
    mesh.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );

    mesh.userData = {
      baseY:    mesh.position.y,
      phase:    Math.random() * Math.PI * 2,
      floatAmp: 0.3 + Math.random() * 0.4,
      floatSpd: 0.25 + Math.random() * 0.5,
      rotX:     (Math.random() - 0.5) * 0.018,
      rotY:     (Math.random() - 0.5) * 0.018
    };

    scene.add(mesh);
    shapes.push(mesh);
  }

  /* ── Large Central Icosahedron ── */
  const icoMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2, isMobile ? 0 : 1),
    new THREE.MeshPhongMaterial({
      color: 0x0a0a0a,
      emissive: 0xc8f135,
      emissiveIntensity: 0.06,
      wireframe: true,
      transparent: true,
      opacity: 0.28
    })
  );
  icoMesh.position.set(isMobile ? 0 : 6, 0, -4);
  scene.add(icoMesh);

  /* ── Grid of Tiny Cubes (depth layer) ── */
  const cubeGeo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
  const cubeMat = new THREE.MeshPhongMaterial({
    color: 0x1a1a1a,
    emissive: 0xc8f135,
    emissiveIntensity: 0,
    wireframe: false
  });

  const cubes = [];
  const cols  = isMobile ? 8  : 16;
  const rows  = isMobile ? 5  : 10;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const m = cubeMat.clone();
      const cube = new THREE.Mesh(cubeGeo, m);
      const ox = -(cols - 1) * 0.55 / 2;
      const oy = -(rows - 1) * 0.55 / 2;
      cube.position.set(
        ox + c * 0.55,
        oy + r * 0.55,
        -6 + (Math.random() - 0.5) * 2
      );
      cube.rotation.set(Math.random(), Math.random(), Math.random());
      cube.userData = {
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.8
      };
      scene.add(cube);
      cubes.push(cube);
    }
  }

  /* ── Particle Field ── */
  const pCount  = isMobile ? 300 : 900;
  const pBuffer = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount * 3; i++) {
    pBuffer[i] = (Math.random() - 0.5) * 30;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pBuffer, 3));
  const pMesh = new THREE.Points(pGeo, new THREE.PointsMaterial({
    size: 0.013,
    color: 0xc8f135,
    transparent: true,
    opacity: 0.35
  }));
  scene.add(pMesh);

  /* ── Mouse / Touch ── */
  let mouseX = 0, mouseY = 0;

  if (!isMobile) {
    document.addEventListener('mousemove', e => {
      mouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  /* ── Animation Loop ── */
  const clock     = new THREE.Clock();
  let   frameSkip = 0;

  function animate() {
    requestAnimationFrame(animate);

    // On mobile run at ~30fps
    if (isMobile && ++frameSkip % 2 !== 0) return;

    const t = clock.getElapsedTime();

    /* Floating shapes */
    shapes.forEach(s => {
      s.rotation.x += s.userData.rotX;
      s.rotation.y += s.userData.rotY;
      s.position.y  = s.userData.baseY +
        Math.sin(t * s.userData.floatSpd + s.userData.phase) * s.userData.floatAmp;

      // Pulse emissive based on distance from centre
      const dist = Math.sqrt(s.position.x ** 2 + s.position.y ** 2);
      s.material.emissiveIntensity =
        Math.max(0, 0.3 - dist * 0.03) * (0.5 + 0.5 * Math.sin(t * 1.2 + s.userData.phase));
    });

    /* Cube grid pulse */
    cubes.forEach(cube => {
      cube.rotation.x += 0.004;
      cube.rotation.y += 0.004;
      cube.material.emissiveIntensity =
        0.12 * (0.5 + 0.5 * Math.sin(t * cube.userData.speed + cube.userData.phase));
    });

    /* Central icosahedron */
    icoMesh.rotation.x += 0.003;
    icoMesh.rotation.y += 0.005;
    icoMesh.scale.setScalar(1 + Math.sin(t * 0.5) * 0.04);

    /* Lights orbit */
    light1.position.set(
      Math.sin(t * 0.4) * 8,
      Math.cos(t * 0.3) * 5,
      5
    );

    /* Particle drift */
    pMesh.rotation.y = t * 0.018;

    /* Camera parallax */
    camera.position.x += (mouseX * 0.7 - camera.position.x) * 0.04;
    camera.position.y += (-mouseY * 0.5 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  animate();

  /* ── Resize ── */
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

})();