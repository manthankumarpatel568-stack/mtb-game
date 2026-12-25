```javascript
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ==========================================
// MTB UNLEASHED
// ==========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc9e8);
scene.fog = new THREE.Fog(0x9bc9e8, 100, 480);

const camera = new THREE.PerspectiveCamera(
    70, innerWidth / innerHeight, 0.1, 1200
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

document.body.appendChild(renderer.domElement);

// ==========================================
// LIGHTS
// ==========================================

const sun = new THREE.DirectionalLight(0xffedcf, 3);
sun.position.set(-60, 100, -50);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

scene.add(
    new THREE.HemisphereLight(0xc9e8ff, 0x526044, 2)
);

// ==========================================
// MATERIALS
// ==========================================

function mat(color, roughness = 0.8, metalness = 0) {
    return new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness
    });
}

const grassMat = mat(0x527c42);
const roadMat = mat(0x292d32);
const sidewalkMat = mat(0xb9b5ac);
const whiteMat = mat(0xf4f0df);
const blackMat = mat(0x171a1e);
const metalMat = mat(0xabbac5, 0.35, 0.7);
const frameMat = mat(0x80c936, 0.35, 0.3);
const skinMat = mat(0xd69a78);
const shirtMat = mat(0xe34435);
const pantsMat = mat(0x25364f);

const world = new THREE.Group();
scene.add(world);

// ==========================================
// HELPERS
// ==========================================

function box(parent, x, y, z, w, h, d, material) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);

    return mesh;
}

function rod(parent, a, b, radius, material) {
    const direction = new THREE.Vector3().subVectors(b, a);

    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(
            radius, radius, direction.length(), 10
        ),
        material
    );

    mesh.position.copy(a).add(b).multiplyScalar(0.5);

    mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.clone().normalize()
    );

    mesh.castShadow = true;
    parent.add(mesh);

    return mesh;
}

function sphere(parent, x, y, z, radius, material) {
    const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 16, 12),
        material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);

    return mesh;
}

// ==========================================
// GROUND AND ROAD
// ==========================================

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1200, 1200),
    grassMat
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.15;
ground.receiveShadow = true;
world.add(ground);

box(world, 0, -0.02, 0, 19, 0.2, 1100, roadMat);

for (const side of [-1, 1]) {
    box(
        world, side * 11.5, 0.05, 0,
        4, 0.3, 1100, sidewalkMat
    );
}

for (let z = -540; z < 550; z += 14) {
    box(world, 0, 0.095, z, 0.16, 0.025, 6, whiteMat);
}

for (const x of [-8.5, 8.5]) {
    box(world, x, 0.09, 0, 0.12, 0.025, 1100, whiteMat);
}

// ==========================================
// BUILDINGS
// ==========================================

const buildingColors = [
    0x9b6548, 0xc8b69e, 0x687f91,
    0x77736e, 0xa18a70, 0x8c5140,
    0x526b7c, 0xd0c1ad
];

const windowColors = [
    0x8fc4df, 0x45677c, 0xb7d8e6
];

function createBuilding(x, z, width, depth, height, color) {
    const group = new THREE.Group();
    world.add(group);

    box(
        group, x, height / 2, z,
        width, height, depth, mat(color)
    );

    box(
        group, x, height + 0
