import * as THREE from 'three';

export function initThreeBg() {
  const canvas = document.getElementById('three-canvas');
  if (!canvas) return;

  const heroSection = document.getElementById('home');
  if (!heroSection) return;

  // ── Renderer ────────────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  // ── Scene & Camera ──────────────────────────────────────────
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
  camera.position.set(0, 0, 50);

  // ── Particles ───────────────────────────────────────────────
  const PARTICLE_COUNT = 1400;
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const sizes = new Float32Array(PARTICLE_COUNT);
  const alphas = new Float32Array(PARTICLE_COUNT);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 120;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 80;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
    sizes[i]  = Math.random() * 1.8 + 0.4;
    alphas[i] = Math.random() * 0.6 + 0.2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));

  // Custom shader material for soft glowing dots
  const particleMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime:    { value: 0 },
      uColor1:  { value: new THREE.Color(0x3b82f6) },
      uColor2:  { value: new THREE.Color(0x0ea5e9) },
      uColor3:  { value: new THREE.Color(0x7c3aed) },
    },
    vertexShader: `
      attribute float size;
      attribute float alpha;
      varying float vAlpha;
      varying vec3 vPosition;
      uniform float uTime;

      void main() {
        vAlpha = alpha;
        vPosition = position;

        // Gentle drift
        vec3 pos = position;
        pos.x += sin(uTime * 0.18 + position.z * 0.05) * 0.6;
        pos.y += cos(uTime * 0.14 + position.x * 0.04) * 0.5;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = size * (280.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor1;
      uniform vec3 uColor2;
      uniform vec3 uColor3;
      varying float vAlpha;
      varying vec3 vPosition;

      void main() {
        // Soft circular dot
        vec2 uv = gl_PointCoord - vec2(0.5);
        float dist = length(uv);
        if (dist > 0.5) discard;
        float strength = 1.0 - (dist * 2.0);
        strength = pow(strength, 1.8);

        // Cycle through the 3 accent colors based on position + time
        float t = sin(vPosition.x * 0.04 + vPosition.y * 0.03 + uTime * 0.12) * 0.5 + 0.5;
        float t2 = sin(vPosition.z * 0.05 + uTime * 0.08) * 0.5 + 0.5;

        vec3 color = mix(uColor1, uColor2, t);
        color = mix(color, uColor3, t2 * 0.4);

        gl_FragColor = vec4(color, strength * vAlpha * 0.85);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const particles = new THREE.Points(geometry, particleMaterial);
  scene.add(particles);

  // ── Dark Point Lights (the "dark lights" effect) ────────────
  // These colored lights orbit the scene and illuminate the particles
  const lights = [
    { color: 0x1e40af, intensity: 80, radius: 30, speed: 0.22, phase: 0,          yOffset: 8  },
    { color: 0x0ea5e9, intensity: 60, radius: 22, speed: 0.17, phase: Math.PI * 0.66, yOffset: -5 },
    { color: 0x7c3aed, intensity: 50, radius: 26, speed: 0.13, phase: Math.PI * 1.33, yOffset: 3  },
  ];

  const lightMeshes = lights.map(cfg => {
    const light = new THREE.PointLight(cfg.color, cfg.intensity, 80);
    scene.add(light);

    // Visible glow sphere for each light
    const glowGeo = new THREE.SphereGeometry(0.5, 8, 8);
    const glowMat = new THREE.MeshBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: 0.6,
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    light.add(glow);

    return { light, ...cfg };
  });

  // ── Mouse parallax ──────────────────────────────────────────
  const mouse = { x: 0, y: 0 };
  const targetCamera = { x: 0, y: 0 };

  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth  - 0.5) * 2;
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  // ── Resize ──────────────────────────────────────────────────
  function resize() {
    const w = heroSection.clientWidth;
    const h = heroSection.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  // ── Scroll fade & pause ─────────────────────────────────────
  let isVisible = true;
  let canvasOpacity = 1;

  const scrollObserver = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0].isIntersecting;
    },
    { threshold: 0 }
  );
  scrollObserver.observe(heroSection);

  // ── Animation loop ──────────────────────────────────────────
  let rafId;
  const clock = new THREE.Clock();

  function animate() {
    rafId = requestAnimationFrame(animate);
    if (!isVisible) return;

    const elapsed = clock.getElapsedTime();

    // Update particle shader time
    particleMaterial.uniforms.uTime.value = elapsed;

    // Orbit lights
    lightMeshes.forEach(({ light, radius, speed, phase, yOffset }) => {
      light.position.x = Math.cos(elapsed * speed + phase) * radius;
      light.position.z = Math.sin(elapsed * speed + phase) * radius * 0.5;
      light.position.y = yOffset + Math.sin(elapsed * speed * 0.7 + phase) * 6;
    });

    // Smooth camera parallax
    targetCamera.x += (mouse.x * 3 - targetCamera.x) * 0.04;
    targetCamera.y += (-mouse.y * 2 - targetCamera.y) * 0.04;
    camera.position.x = targetCamera.x;
    camera.position.y = targetCamera.y;
    camera.lookAt(scene.position);

    // Slow particle rotation
    particles.rotation.y = elapsed * 0.018;
    particles.rotation.x = elapsed * 0.008;

    renderer.render(scene, camera);
  }

  animate();

  // ── Canvas CSS positioning ──────────────────────────────────
  canvas.style.position = 'absolute';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '0';
  canvas.style.opacity = '1';
  canvas.style.transition = 'opacity 0.6s ease';

  // Fade canvas out when scrolled past hero
  window.addEventListener('scroll', () => {
    const rect = heroSection.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, -rect.top / rect.height));
    canvas.style.opacity = String(1 - progress * 1.4);
  }, { passive: true });

  return () => {
    cancelAnimationFrame(rafId);
    scrollObserver.disconnect();
    renderer.dispose();
    geometry.dispose();
    particleMaterial.dispose();
  };
}
