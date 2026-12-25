```javascript
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// =====================================
// MTB UNLEASHED v0.2
// NEW YORK CITY EDITION
// =====================================

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc9e8);
scene.fog = new THREE.Fog(0x9bc9e8, 100, 430);

const camera = new THREE.PerspectiveCamera(
    72, window.innerWidth / window.innerHeight, 0.1, 1000
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);

// LIGHTING
const sun = new THREE.DirectionalLight(0xffedcf, 3);
sun.position.set(-80, 120, -50);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -100;
sun.shadow.camera.right = 100;
sun.shadow.camera.top = 100;
sun.shadow.camera.bottom = -100;
scene.add(sun);

const ambient = new THREE.HemisphereLight(0xd9efff, 0x59634b, 2);
scene.add(ambient);

// MATERIALS
const mat = (color, roughness = 0.85) =>
    new THREE.MeshStandardMaterial({ color, roughness });

const grassMat = mat(0x548b46);
const roadMat = mat(0x30343a);
const sidewalkMat = mat(0xb6b0a3);
const whiteMat = mat(0xffffff);
const blackMat = mat(0x15191e);
const metalMat = mat(0xb9c4cc, 0.35);
const greenMat = mat(0x76d42c);
const skinMat = mat(0xd99b78);
const shirtMat = mat(0xe33e36);
const pantsMat = mat(0x263858);

// GROUPS
const world = new THREE.Group();
scene.add(world);

const city = new THREE.Group();
world.add(city);

// HELPERS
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

// GROUND
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1000, 1000),
    grassMat
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.15;
ground.receiveShadow = true;
world.add(ground);

// MAIN ROAD
box(world, 0, -0.02, 0, 18, 0.2, 1000, roadMat);

// SIDEWALKS
for (const side of [-1, 1]) {
    box(world, side * 11, 0.05, 0, 4, 0.3, 1000, sidewalkMat);
}

// ROAD MARKINGS
for (let z = -490; z < 500; z += 15) {
    box(world, 0, 0.095, z, 0.16, 0.025, 7, whiteMat);
}

for (const side of [-1, 1]) {
    box(world, side * 8.7, 0.1, 0, 0.12, 0.025, 1000, whiteMat);
}

// BUILDING PALETTES
const palettes = [
    [0x9b6548, 0x86543d, 0xb47b59], // Brooklyn brick
    [0xc6b59c, 0xd8c8ad, 0xa9987e], // Beige
    [0x687f91, 0x829eae, 0x536b80], // Blue glass
    [0x77736e, 0x96918b, 0x5e5a56], // Grey
    [0x9c8a70, 0xb09b7c, 0x806f59]  // Brownstone
];

const windowMaterials = [
    mat(0x91c9df, 0.35),
    mat(0xb9d7e2, 0.3),
    mat(0xf4dca1, 0.4)
];

function createBuilding(x, z, width, depth, height, palette) {
    const group = new THREE.Group();
    city.add(group);

    const mainMaterial = mat(palette[0]);
    const trimMaterial = mat(palette[1]);

    // Main structure
    box(
        group, x, height / 2, z,
        width, height, depth, mainMaterial
    );

    // Roof
    box(
        group, x, height + 0.25, z,
        width + 0.4, 0.5, depth + 0.4, trimMaterial
    );

    // Front facade facing road
    const facingX = x > 0 ? -1 : 1;

    const rows = Math.floor(height / 4);
    const columns = Math.max(2, Math.floor(depth / 3));

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
            const windowMesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.09, 1.65, 1.65),
                windowMaterials[(row + col) % 3]
            );

            windowMesh.position.set(
                x + facingX * (width / 2 + 0.06),
                2.5 + row * 4,
                z - depth / 2 + 2 + col * 3
            );

            group.add(windowMesh);
        }
    }

    // Side facade windows
    for (let y = 3; y < height - 2; y += 4) {
        for (let side = -1; side <= 1; side += 2) {
            const windowMesh = new THREE.Mesh(
                new THREE.BoxGeometry(1.5, 1.7, 0.08),
                windowMaterials[Math.floor(Math.random() * 3)]
            );

            windowMesh.position.set(
                x + side * (width / 2 + 0.06),
                y,
                z + depth / 2 + 0.05
            );

            group.add(windowMesh);
        }
    }

    // Rooftop structures
    if (height > 25) {
        box(
            group, x, height + 1.5, z,
            width * 0.35, 2.5, depth * 0.35,
            trimMaterial
        );
    }

    return group;
}

// NEW YORK CITY BUILDINGS
// 2-3 buildings share a similar local colour palette.
let buildingIndex = 0;
let paletteIndex = 0;

for (let z = -450; z <= 450; z += 30) {
    if (buildingIndex % 3 === 0) {
        paletteIndex = Math.floor(Math.random() * palettes.length);
    }

    for (const side of [-1, 1]) {
        const width = 12 + Math.random() * 5;
        const depth = 19 + Math.random() * 5;

        let height;

        if (Math.abs(z) < 100) {
            // Manhattan skyscrapers
            height = 35 + Math.random() * 50;
        } else if (Math.abs(z) < 230) {
            // Mixed city buildings
            height = 18 + Math.random() * 22;
        } else {
            // Brooklyn-style buildings
            height = 12 + Math.random() * 14;
        }

        const palette = palettes[paletteIndex];

        createBuilding(
            side * (17 + width / 2),
            z,
            width,
            depth,
            height,
            palette
        );
    }

    buildingIndex++;
}

// TREES
const trunkMat = mat(0x69432b);
const leafMaterials = [
    mat(0x287b3c),
    mat(0x398c43),
    mat(0x4a994b)
];

function createTree(x, z, scale = 1) {
    const tree = new THREE.Group();
    world.add(tree);

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.32, 3 * scale, 8),
        trunkMat
    );
    trunk.position.y = 1.5 * scale;
    tree.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.SphereGeometry(1.5 * scale, 10, 10),
        leafMaterials[Math.floor(Math.random() * 3)]
    );
    leaves.position.y = 3.5 * scale;
    leaves.scale.y = 1.15;
    leaves.castShadow = true;
    tree.add(leaves);

    tree.position.set(x, 0, z);
}

for (let z = -450; z < 450; z += 13) {
    createTree(-13, z, 0.9 + Math.random() * 0.3);
    createTree(13, z + 6, 0.9 + Math.random() * 0.3);
}

// STREETLIGHTS
const lampMat = mat(0x35383d);
const lampLightMat = new THREE.MeshStandardMaterial({
    color: 0xffe2a0,
    emissive: 0xffb64a,
    emissiveIntensity: 1.2
});

for (let z = -440; z < 450; z += 45) {
    for (const side of [-1, 1]) {
        const x = side * 10.5;

        box(world, x, 2.5, z, 0.13, 5, 0.13, lampMat);
        box(world, x - side * 0.7, 5, z, 1.4, 0.13, 0.13, lampMat);

        const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.2, 10, 10),
            lampLightMat
        );
        bulb.position.set(x - side * 1.2, 4.9, z);
        world.add(bulb);
    }
}

// PARK AREA
const park = box(world, 65, -0.02, 0, 90, 0.12, 400, grassMat);

// Park cycling path
box(world, 65, 0.08, 0, 5, 0.12, 400, sidewalkMat);

for (let z = -180; z < 180; z += 18) {
    createTree(45 + Math.random() * 35, z, 1.2);
}

// STUNT RAMPS
function createRamp(x, z, width, height, length) {
    const ramp = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.5, length),
        mat(0xff812d)
    );

    ramp.position.set(x, height / 2, z);
    ramp.rotation.x = -Math.atan(height / length);
    ramp.castShadow = true;
    ramp.receiveShadow = true;
    world.add(ramp);
}

createRamp(0, -25, 6, 3, 9);
createRamp(5, -60, 7, 4, 12);
createRamp(-5, 20, 6, 3, 10);

// =====================================
// MTB BIKE
// =====================================

const bike = new THREE.Group();
scene.add(bike);

function cylinderBetween(parent, a, b, radius, material) {
    const direction = new THREE.Vector3().subVectors(b, a);

    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(
            radius, radius,
