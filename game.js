import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ============================================
// MTB UNLEASHED
// ============================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc9e8);
scene.fog = new THREE.Fog(0x9bc9e8, 100, 480);

const camera = new THREE.PerspectiveCamera(
    70, window.innerWidth / window.innerHeight, 0.1, 1200
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

document.body.appendChild(renderer.domElement);

// ============================================
// LIGHTS
// ============================================

const sun = new THREE.DirectionalLight(0xffedcf, 3);
sun.position.set(-60, 100, -50);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

scene.add(
    new THREE.HemisphereLight(0xc9e8ff, 0x526044, 2)
);

// ============================================
// MATERIALS
// ============================================

function material(color, roughness = 0.8, metalness = 0) {
    return new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness
    });
}

const grassMat = material(0x527c42);
const roadMat = material(0x292d32);
const sidewalkMat = material(0xb9b5ac);
const whiteMat = material(0xf4f0df);
const blackMat = material(0x171a1e);
const metalMat = material(0xabbac5, 0.35, 0.7);
const frameMat = material(0x80c936, 0.35, 0.3);
const skinMat = material(0xd69a78);
const shirtMat = material(0xe34435);
const pantsMat = material(0x25364f);
const glassMat = material(0x77a9c4, 0.25, 0.2);

const world = new THREE.Group();
scene.add(world);

// ============================================
// HELPERS
// ============================================

function box(parent, x, y, z, w, h, d, mat) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        mat
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);

    return mesh;
}

function rod(parent, a, b, radius, mat) {
    const direction = new THREE.Vector3().subVectors(b, a);

    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(
            radius, radius, direction.length(), 10
        ),
        mat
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

function sphere(parent, x, y, z, radius, mat) {
    const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 16, 12),
        mat
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);

    return mesh;
}

// ============================================
// GROUND AND ROAD
// ============================================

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
    box(world, side * 11.5, 0.05, 0, 4, 0.3, 1100, sidewalkMat);
}

for (let z = -540; z < 550; z += 14) {
    box(world, 0, 0.095, z, 0.16, 0.025, 6, whiteMat);
}

for (const x of [-8.5, 8.5]) {
    box(world, x, 0.09, 0, 0.12, 0.025, 1100, whiteMat);
}

// ============================================
// NYC BUILDINGS
// ============================================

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
        width, height, depth,
        material(color)
    );

    box(
        group, x, height + 0.2, z,
        width + 0.5, 0.4, depth + 0.5,
        material(0x55565a)
    );

    const facing = x > 0 ? -1 : 1;

    for (let y = 3; y < height - 2; y += 3.5) {
        for (
            let offset = -depth / 2 + 2;
            offset < depth / 2 - 1;
            offset += 3
        ) {
            box(
                group,
                x + facing * (width / 2 + 0.04),
                y,
                z + offset,
                0.09,
                1.8,
                1.6,
                material(
                    windowColors[
                        Math.floor(Math.random() * windowColors.length)
                    ],
                    0.25,
                    0.15
                )
            );
        }
    }
}

for (let z = -500, i = 0; z <= 500; z += 32, i++) {
    for (const side of [-1, 1]) {
        const width = 13 + Math.random() * 5;
        const depth = 23 + Math.random() * 5;

        const height = Math.abs(z) < 120
            ? 45 + Math.random() * 65
            : 20 + Math.random() * 22;

        createBuilding(
            side * (19 + width / 2),
            z,
            width,
            depth,
            height,
            buildingColors[
                Math.floor(i / 3) % buildingColors.length
            ]
        );
    }
}

// ============================================
// TREES
// ============================================

const trunkMat = material(0x60412b);

const leafMats = [
    material(0x286b37),
    material(0x387e3b),
    material(0x4b9146),
    material(0x5b9849)
];

function createTree(x, z, scale = 1) {
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.18 * scale,
            0.3 * scale,
            3.2 * scale,
            10
        ),
        trunkMat
    );

    trunk.position.y = 1.6 * scale;
    trunk.castShadow = true;
    tree.add(trunk);

    for (let i = 0; i < 4; i++) {
        const leaves = new THREE.Mesh(
            new THREE.IcosahedronGeometry(
                (1.05 + Math.random() * 0.3) * scale,
                1
            ),
            leafMats[i]
        );

        leaves.position.set(
            (Math.random() - 0.5) * scale,
            (3.1 + i * 0.35) * scale,
            (Math.random() - 0.5) * scale
        );

        leaves.scale.y = 1.1;
        leaves.castShadow = true;
        tree.add(leaves);
    }

    tree.position.set(x, 0, z);
    world.add(tree);
}

for (let z = -490; z < 500; z += 15) {
    createTree(-14, z, 1);
    createTree(14, z + 7, 1);
}

// ============================================
// STREET LIGHTS
// ============================================

const lampMat = material(0x34383c, 0.4, 0.5);

for (let z = -480; z < 500; z += 48) {
    for (const side of [-1, 1]) {
        const x = side * 10.8;

        box(world, x, 2.7, z, 0.14, 5.4, 0.14, lampMat);

        rod(
            world,
            new THREE.Vector3(x, 5.3, z),
            new THREE.Vector3(x - side * 1.1, 5.3, z),
            0.08,
            lampMat
        );

        sphere(
            world,
            x - side * 1.1,
            5.2,
            z,
            0.2,
            material(0xffe6a1)
        );
    }
}

// ============================================
// PARK
// ============================================

box(world, 75, -0.02, 0, 100, 0.12, 500, grassMat);
box(world, 75, 0.07, 0, 5, 0.15, 500, sidewalkMat);

for (let z = -220; z < 220; z += 17) {
    createTree(
        48 + Math.random() * 55,
        z,
        1 + Math.random() * 0.3
    );
}

// ============================================
// RAMPS WITH JUMP TRIGGERS
// ============================================

const ramps = [];

function createRamp(x, z, width, height, length) {
    const ramp = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.35, length),
        material(0xff792e)
    );

    ramp.position.set(x, height / 2, z);

    // Ramp rises toward the direction the bike travels (-Z)
    ramp.rotation.x = Math.atan(height / length);

    ramp.castShadow = true;
    ramp.receiveShadow = true;
    world.add(ramp);

    ramps.push({
        x,
        z,
        width,
        length,
        height,
        cooldown: 0
    });
}

createRamp(0, -28, 7, 2.5, 9);
createRamp(4, -65, 8, 3, 11);
createRamp(-4, 25, 7, 2.5, 9);

// ============================================
// BIKE
// ============================================

const bike = new THREE.Group();
scene.add(bike);

const wheels = [];

function createWheel(z) {
    const wheel = new THREE.Group();

    const tyre = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.13, 14, 36),
        blackMat
    );

    tyre.rotation.y = Math.PI / 2;
    wheel.add(tyre);

    const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.55, 0.035, 8, 36),
        metalMat
    );

    rim.rotation.y = Math.PI / 2;
    wheel.add(rim);

    const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.35, 12),
        metalMat
    );

    hub.rotation.z = Math.PI / 2;
    wheel.add(hub);

    for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;

        const spoke = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.012, 1.08, 5),
            metalMat
        );

        spoke.position.set(
            0,
            Math.cos(angle) * 0.27,
            Math.sin(angle) * 0.27
        );

        spoke.rotation.x = angle;
        wheel.add(spoke);
    }

    wheel.position.set(0, 0.75, z);
    bike.add(wheel);
    wheels.push(wheel);

    return wheel;
}

const rearWheel = createWheel(1.15);
const frontWheel = createWheel(-1.15);

// Bike frame
const rear = new THREE.Vector3(0, 0.75, 1.15);
const front = new THREE.Vector3(0, 0.75, -1.15);
const crank = new THREE.Vector3(0, 0.75, 0.1);
const seat = new THREE.Vector3(0, 1.65, 0.55);
const handle = new THREE.Vector3(0, 1.55, -0.85);

rod(bike, rear, seat, 0.06, frameMat);
rod(bike, seat, crank, 0.06, frameMat);
rod(bike, crank, rear, 0.06, frameMat);
rod(bike, crank, front, 0.06, frameMat);
rod(bike, seat, handle, 0.06, frameMat);
rod(bike, handle, front, 0.055, metalMat);

rod(
    bike,
    new THREE.Vector3(-0.1, 1.5, -0.85),
    new THREE.Vector3(-0.1, 0.75, -1.15),
    0.055,
    metalMat
);

rod(
    bike,
    new THREE.Vector3(0.1, 1.5, -0.85),
    new THREE.Vector3(0.1, 0.75, -1.15),
    0.055,
    metalMat
);

box(bike, 0, 1.72, 0.55, 0.38, 0.12, 0.58, blackMat);

rod(
    bike,
    new THREE.Vector3(-0.58, 1.58, -0.85),
    new THREE.Vector3(0.58, 1.58, -0.85),
    0.055,
    blackMat
);

for (const side of [-1, 1]) {
    sphere(bike, side * 0.58, 1.58, -0.85, 0.09, blackMat);
}

// Pedals
rod(
    bike,
    new THREE.Vector3(-0.42, 0.75, 0.1),
    new THREE.Vector3(0.42, 0.75, 0.1),
    0.055,
    metalMat
);

// ============================================
// RIDER
// ============================================

const rider = new THREE.Group();
bike.add(rider);

const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.27, 0.55, 5, 12),
    shirtMat
);

torso.position.set(0, 2.35, 0.1);
torso.rotation.x = -0.3;
torso.castShadow = true;
rider.add(torso);

rod(
    rider,
    new THREE.Vector3(0, 2.65, 0),
    new THREE.Vector3(0, 2.85, -0.08),
    0.09,
    skinMat
);

sphere(rider, 0, 3.02, -0.08, 0.24, skinMat);

const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 20, 16),
    material(0x202b39)
);

helmet.scale.set(1.1, 0.7, 1.1);
helmet.position.set(0, 3.15, -0.1);
rider.add(helmet);

for (const side of [-1, 1]) {
    rod(
        rider,
        new THREE.Vector3(side * 0.25, 2.55, 0),
        new THREE.Vector3(side * 0.35, 1.95, -0.42),
        0.105,
        shirtMat
    );

    rod(
        rider,
        new THREE.Vector3(side * 0.35, 1.95, -0.42),
        new THREE.Vector3(side * 0.48, 1.58, -0.85),
        0.085,
        skinMat
    );

    rod(
        rider,
        new THREE.Vector3(side * 0.18, 2.1, 0.2),
        new THREE.Vector3(side * 0.3, 1.4, 0.35),
        0.13,
        pantsMat
    );

    rod(
        rider,
        new THREE.Vector3(side * 0.3, 1.4, 0.35),
        new THREE.Vector3(side * 0.35, 0.85, 0.1),
        0.105,
        pantsMat
    );

    box(
        rider,
        side * 0.35, 0.82, 0.05,
        0.2, 0.12, 0.32,
        blackMat
    );
}

// ============================================
// GAME VARIABLES
// ============================================

const keys = {};

let speed = 0;
let rotation = 0;
let steeringAngle = 0;

let verticalSpeed = 0;
let onGround = true;

let firstPerson = false;
let night = false;

const clock = new THREE.Clock();

// ============================================
// KEYBOARD
// ============================================

window.addEventListener('keydown', (e) => {
    keys[e.code] = true;

    if (e.code === 'Space') {
        e.preventDefault();

        if (onGround) {
            verticalSpeed = 7;
            onGround = false;
        }
    }

    if (e.code === 'KeyC' && !e.repeat) {
        firstPerson = !firstPerson;
        updateCameraButton();
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

window.addEventListener('blur', () => {
    for (const key in keys) {
        keys[key] = false;
    }
});

// ============================================
// CAMERA BUTTON
// ============================================

const cameraBtn = document.getElementById('cameraBtn');

function updateCameraButton() {
    if (cameraBtn) {
        cameraBtn.textContent = firstPerson
            ? 'CAMERA: FIRST PERSON'
            : 'CAMERA: THIRD PERSON';
    }
}

if (cameraBtn) {
    cameraBtn.addEventListener('click', () => {
        firstPerson = !firstPerson;
        updateCameraButton();
    });
}

// ============================================
// DAY / NIGHT
// ============================================

const timeBtn = document.getElementById('timeBtn');

if (timeBtn) {
    timeBtn.addEventListener('click', () => {
        night = !night;

        if (night) {
            scene.background.set(0x071329);
            scene.fog.color.set(0x071329);
            sun.intensity = 0.35;
        } else {
            scene.background.set(0x9bc9e8);
            scene.fog.color.set(0x9bc9e8);
            sun.intensity = 3;
        }
    });
}

// ============================================
// SPEED DISPLAY
// ============================================

const speedElement = document.getElementById('speed');

function updateSpeed() {
    if (speedElement) {
        speedElement.textContent =
            Math.round(Math.abs(speed) * 3.6) + ' KM/H';
    }
}

// ============================================
// RAMP DETECTION
// ============================================

function checkRamps(dt) {
    for (const ramp of ramps) {
        ramp.cooldown = Math.max(0, ramp.cooldown - dt);

        const dx = bike.position.x - ramp.x;
        const dz = bike.position.z - ramp.z;

        const inside =
            Math.abs(dx) < ramp.width / 2 &&
            Math.abs(dz) < ramp.length / 2;

        if (
            inside &&
            ramp.cooldown <= 0 &&
            onGround &&
            speed > 3
        ) {
            verticalSpeed = 7 + Math.min(speed * 0.18, 3);
            onGround = false;
            ramp.cooldown = 1.5;
        }
    }
}

// ============================================
// MAIN GAME LOOP
// ============================================

function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.04);

    // ACCELERATION
    if (keys['KeyW']) {
        speed += 7 * dt;
    }

    // BRAKING / REVERSE
    if (keys['KeyS']) {
        if (speed > 0) {
            speed = Math.max(0, speed - 13 * dt);
        } else {
            speed -= 4 * dt;
        }
    }

    // FRICTION
    if (!keys['KeyW'] && !keys['KeyS']) {
        speed *= Math.exp(-1.5 * dt);
    }

    speed = THREE.MathUtils.clamp(speed, -4, 15);

    // ========================================
    // REALISTIC STEERING
    // ========================================

    // A = LEFT, D = RIGHT
    const steerInput =
        (keys['KeyA'] ? 1 : 0) -
        (keys['KeyD'] ? 1 : 0);

    // Less steering at higher speeds
    const speedFactor = THREE.MathUtils.clamp(
        Math.abs(speed) / 15,
        0,
        1
    );

    const maxSteer = THREE.MathUtils.lerp(
        0.42,
        0.16,
        speedFactor
    );

    const targetSteer = steerInput * maxSteer;

    steeringAngle = THREE.MathUtils.lerp(
        steeringAngle,
        targetSteer,
        1 - Math.exp(-5 * dt)
    );

    // Bicycle turning physics
    const wheelBase = 2.3;

    const turnRate =
        (speed / wheelBase) * Math.tan(steeringAngle);

    rotation += turnRate * dt;

    bike.rotation.y = rotation;

    // Front wheel visibly turns
    frontWheel.rotation.y = steeringAngle;

    // ========================================
    // BIKE MOVEMENT
    // ========================================

    bike.position.x -= Math.sin(rotation) * speed * dt;
    bike.position.z -= Math.cos(rotation) * speed * dt;

    // Road boundaries
    bike.position.x = THREE.MathUtils.clamp(
        bike.position.x,
        -7.5,
        7.5
    );

    // ========================================
    // RAMP JUMP
    // ========================================

    checkRamps(dt);

    if (!onGround) {
        bike.position.y += verticalSpeed * dt;
        verticalSpeed -= 17 * dt;

        if (bike.position.y <= 0) {
            bike.position.y = 0;
            verticalSpeed = 0;
            onGround = true;
        }
    }

    // ========================================
    // WHEELS
    // ========================================

    wheels.forEach(wheel => {
        wheel.rotation.x += speed * dt / 0.68;
    });

    // ========================================
    // RIDER LEAN
    // ========================================

    rider.rotation.z = THREE.MathUtils.lerp(
        rider.rotation.z,
        -steerInput * 0.13,
        1 - Math.exp(-4 * dt)
    );

    bike.rotation.z = THREE.MathUtils.lerp(
        bike.rotation.z,
        -steerInput * 0.035,
        1 - Math.exp(-4 * dt)
    );

    // ========================================
    // CAMERA FOLLOW
    // ========================================

    const target = new THREE.Vector3(
        bike.position.x,
        bike.position.y + 1.8,
        bike.position.z
    );

    const offset = new THREE.Vector3();

    if (firstPerson) {
        offset.set(0, 2.8, -0.45);
    } else {
        offset.set(0, 4.8, 9);

        offset.applyAxisAngle(
            new THREE.Vector3(0, 1, 0),
            rotation
        );
    }

    const desiredCamera = bike.position.clone().add(offset);

    camera.position.lerp(
        desiredCamera,
        1 - Math.exp(-5 * dt)
    );

    const forward = new THREE.Vector3(
        -Math.sin(rotation),
        0,
        -Math.cos(rotation)
    );

    if (firstPerson) {
        camera.lookAt(
            bike.position.clone()
                .add(forward.multiplyScalar(12))
                .add(new THREE.Vector3(0, 2, 0))
        );
    } else {
        camera.lookAt(target);
    }

    updateSpeed();

    renderer.render(scene, camera);
}

// ============================================
// START GAME
// ============================================

camera.position.set(0, 5, 9);
camera.lookAt(0, 1.8, 0);

animate();

// ============================================
// RESIZE
// ============================================

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});
