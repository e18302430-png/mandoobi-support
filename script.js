import * as THREE from "three";

const canvas = document.getElementById("bg-canvas");

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x06070d, 0.06);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.z = 8;

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

// --- Particle field ---
const PARTICLE_COUNT = 1400;
const positions = new Float32Array(PARTICLE_COUNT * 3);
for (let i = 0; i < PARTICLE_COUNT; i++) {
  const radius = 12 * Math.cbrt(Math.random());
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
  positions[i * 3 + 2] = radius * Math.cos(phi);
}

const particleGeometry = new THREE.BufferGeometry();
particleGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(positions, 3)
);

const particleMaterial = new THREE.PointsMaterial({
  size: 0.045,
  color: 0x7c5cff,
  transparent: true,
  opacity: 0.75,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});

const particles = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particles);

// --- Floating wireframe shapes ---
const shapesGroup = new THREE.Group();
const geometries = [
  new THREE.IcosahedronGeometry(1.1, 0),
  new THREE.TorusGeometry(0.9, 0.28, 16, 64),
  new THREE.OctahedronGeometry(1, 0),
  new THREE.TetrahedronGeometry(1.1, 0),
];

const shapeColors = [0x7c5cff, 0x22d3ee, 0x22d3ee, 0x7c5cff];

geometries.forEach((geo, i) => {
  const mat = new THREE.MeshBasicMaterial({
    color: shapeColors[i],
    wireframe: true,
    transparent: true,
    opacity: 0.45,
  });
  const mesh = new THREE.Mesh(geo, mat);
  const angle = (i / geometries.length) * Math.PI * 2 + Math.PI / 4;
  const dist = 6.2;
  mesh.position.set(
    Math.cos(angle) * dist,
    Math.sin(angle) * dist * 0.55,
    (Math.random() - 0.5) * 4 - 1
  );
  mesh.userData.rotSpeed = {
    x: (Math.random() - 0.5) * 0.006,
    y: (Math.random() - 0.5) * 0.006,
  };
  mesh.userData.floatOffset = Math.random() * Math.PI * 2;
  shapesGroup.add(mesh);
});
scene.add(shapesGroup);

// --- Interaction state ---
const pointer = { x: 0, y: 0 };
const targetRotation = { x: 0, y: 0 };
let scrollProgress = 0;

window.addEventListener("pointermove", (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
});

window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress = max > 0 ? window.scrollY / max : 0;
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Animation loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();

  targetRotation.x += (pointer.y * 0.35 - targetRotation.x) * 0.04;
  targetRotation.y += (pointer.x * 0.35 - targetRotation.y) * 0.04;

  particles.rotation.x = targetRotation.x * 0.4 + elapsed * 0.015;
  particles.rotation.y = targetRotation.y * 0.4 + elapsed * 0.02;

  shapesGroup.rotation.y = targetRotation.y * 0.6;
  shapesGroup.rotation.x = targetRotation.x * 0.6;

  shapesGroup.children.forEach((mesh) => {
    mesh.rotation.x += mesh.userData.rotSpeed.x;
    mesh.rotation.y += mesh.userData.rotSpeed.y;
    mesh.position.y += Math.sin(elapsed + mesh.userData.floatOffset) * 0.0015;
  });

  camera.position.z = 8 - scrollProgress * 3;
  camera.position.y = -scrollProgress * 1.5;
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
}

animate();

document.getElementById("year").textContent = new Date().getFullYear();
