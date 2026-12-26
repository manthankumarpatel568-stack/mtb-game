import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ==========================================
// MTB UNLEASHED - COMPLETE GAME
// ==========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91c7ed);
scene.fog = new THREE.Fog(0x91c7ed, 180, 1000);

const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 1800);

const renderer = new THREE.WebGLRenderer({
    antialias: false,
    powerPreference: 'high-performance'
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35));
renderer.shadowMap.enabled = false;
document.body.appendChild(renderer.domElement);

const clock = new THREE.Clock();

scene.add(new THREE.HemisphereLight(0xffffff, 0x52634c, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2.5);
sun.position.set(-150, 250, 100);
scene.add(sun);

// MATERIALS
const mat = (color, roughness = 0.85) =>
    new THREE.MeshStandardMaterial({ color, roughness });

const grassMat = mat(0x477d42);
const roadMat = mat(0x292d32);
const sidewalkMat = mat(0x999b9d);
const whiteMat = mat(0xffffff);
const blackMat = mat(0x151515);
const metalMat = mat(0x777e84);
const skinMat = mat(0xd8a477);
const shirtMat = mat(0xe02d2d);
const pantsMat = mat(0x202b3c);

const buildingColors = [
    0x9aabb9, 0xb9b2a5, 0x777f8d,
    0xd1c7b4, 0x687d91, 0xa0a0a0
];

// GROUND
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1200, 1200),
    grassMat
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.15;
scene.add(ground);

// ROADS
function makeRoad(x, z, width, length, rotation = 0) {
    const road = new THREE.Mesh(
        new THREE.PlaneGeometry(width, length),
        roadMat
    );

    road.rotation.x = -Math.PI / 2;
    road.rotation.z = rotation;
    road.position.set(x, 0, z);
    scene.add(road);

    for (let i = -length / 2 + 8; i < length / 2; i += 18) {
        const line = new THREE.Mesh(
            new THREE.PlaneGeometry(0.25, 7),
            whiteMat
        );

        line.rotation.x = -Math.PI / 2;
        line.rotation.z = rotation;
        line.position.set(
            x + Math.sin(rotation) * i,
            0.025,
            z + Math.cos(rotation) * i
        );
        scene.add(line);
    }
}

for (let z = -500; z <= 500; z += 100) {
    makeRoad(0, z, 24, 100);
    makeRoad(200, z, 18, 100);
    makeRoad(-200, z, 18, 100);
}

for (let x = -500; x <= 500; x += 100) {
    makeRoad(x, 0, 24, 100, Math.PI / 2);
    makeRoad(x, 200, 18, 100, Math.PI / 2);
    makeRoad(x, -200, 18, 100, Math.PI / 2);
}

// SIDEWALKS
for (let z = -500; z <= 500; z += 100) {
    for (const x of [-17, 17, 183, 217, -217, -183]) {
        const path = new THREE.Mesh(
            new THREE.BoxGeometry(3, 0.2, 100),
            sidewalkMat
        );

        path.position.set(x, 0.05, z);
        scene.add(path);
    }
}

// BUILDINGS AND COLLISION
const buildingColliders = [];

function createBuilding(x, z, width, depth, height) {
    const building = new THREE.Group();

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        mat(buildingColors[
            Math.floor(Math.random() * buildingColors.length)
        ])
    );

    body.position.y = height / 2;
    building.add(body);

    const windowMaterial = mat(0x8cc7df, 0.25);

    for (let y = 3; y < height - 2; y += 5) {
        for (let wx = -width / 2 + 2; wx < width / 2 - 1; wx += 4) {
            const windowMesh = new THREE.Mesh(
                new THREE.BoxGeometry(1.7, 2.3, 0.12),
                windowMaterial
            );

            windowMesh.position.set(wx, y, depth / 2 + 0.07);
            building.add(windowMesh);

            const backWindow = windowMesh.clone();
            backWindow.position.z = -depth / 2 - 0.07;
            building.add(backWindow);
        }
    }

    building.position.set(x, 0, z);
    scene.add(building);

    buildingColliders.push({
        x,
        z,
        halfW: width / 2 + 1.8,
        halfD: depth / 2 + 1.8
    });
}

for (let x = -500; x <= 500; x += 55) {
    for (let z = -500; z <= 500; z += 55) {
        if (
            Math.abs(x % 100) < 25 ||
            Math.abs(z % 100) < 25 ||
            (Math.abs(x) < 50 && Math.abs(z) < 50)
        ) continue;

        createBuilding(x, z, 30, 30, 20 + Math.random() * 95);
    }
}

for (let i = 0; i < 30; i++) {
    const x = -450 + Math.random() * 900;
    const z = -450 + Math.random() * 900;

    if ([-200, 0, 200].some(
        r => Math.abs(x - r) < 22 || Math.abs(z - r) < 22
    )) continue;

    createBuilding(x, z, 22, 22, 100 + Math.random() * 120);
}

// TREES
function createTree(x, z, scale = 1) {
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.5, 4 * scale, 8),
        mat(0x68442a)
    );

    trunk.position.y = 2 * scale;
    tree.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.SphereGeometry(2.5 * scale, 9, 8),
        mat(0x286c30)
    );

    leaves.position.y = 5 * scale;
    tree.add(leaves);

    tree.position.set(x, 0, z);
    scene.add(tree);
}

const park = new THREE.Mesh(
    new THREE.PlaneGeometry(170, 170),
    mat(0x397c38)
);

park.rotation.x = -Math.PI / 2;
park.position.set(320, 0.02, 320);
scene.add(park);

for (let i = 0; i < 90; i++) {
    createTree(
        240 + Math.random() * 160,
        240 + Math.random() * 160,
        0.7 + Math.random() * 0.8
    );
}

for (let i = 0; i < 90; i++) {
    const x = (Math.random() - 0.5) * 1000;
    const z = (Math.random() - 0.5) * 1000;

    if (Math.abs(x % 100) < 20 || Math.abs(z % 100) < 20) continue;

    createTree(x, z, 0.7 + Math.random() * 0.5);
}

// BRIDGE
const bridge = new THREE.Group();

const bridgeRoad = new THREE.Mesh(
    new THREE.BoxGeometry(180, 1.5, 18),
    mat(0x777777)
);

bridgeRoad.position.y = 12;
bridge.add(bridgeRoad);

for (const x of [-65, 65]) {
    const tower = new THREE.Mesh(
        new THREE.BoxGeometry(5, 55, 5),
        mat(0x777f85)
    );

    tower.position.set(x, 39, 0);
    bridge.add(tower);
}

for (let x = -80; x <= 80; x += 10) {
    const pole = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 28, 0.5),
        metalMat
    );

    pole.position.set(x, 26, 0);
    bridge.add(pole);
}

bridge.position.set(0, 0, -300);
scene.add(bridge);

// RAMPS
const ramps = [];

function createRamp(x, z, width, height, rotation = 0) {
    const ramp = new THREE.Group();

    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(width / 2, 0);
    shape.lineTo(width / 2, 0.1);
    shape.lineTo(-width / 2, height);
    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 5,
        bevelEnabled: false
    });

    const mesh = new THREE.Mesh(geometry, mat(0x333b44));
    ramp.add(mesh);

    ramp.position.set(x, 0, z);
    ramp.rotation.y = rotation;
    scene.add(ramp);

    ramps.push({ x, z, width, height, rotation });
}

createRamp(30, 25, 7, 2.2);
createRamp(-30, -75, 7, 2);
createRamp(225, 30, 7, 2);
createRamp(-225, -30, 7, 2);

const stuntGround = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    mat(0x777777)
);

stuntGround.rotation.x = -Math.PI / 2;
stuntGround.position.set(320, 0.03, -250);
scene.add(stuntGround);

createRamp(290, -270, 18, 7);
createRamp(350, -230, 20, 9);
createRamp(320, -300, 16, 6);

// ==========================================
// BIKE
// ==========================================

const bike = new THREE.Group();
scene.add(bike);

const wheelGeometry = new THREE.TorusGeometry(0.55, 0.09, 12, 32);

function createWheel(x) {
    const wheelGroup = new THREE.Group();

    const tyre = new THREE.Mesh(wheelGeometry, blackMat);
    wheelGroup.add(tyre);

    const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.43, 0.035, 8, 32),
        metalMat
    );

    wheelGroup.add(rim);

    const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.3, 16),
        metalMat
    );

    hub.rotation.x = Math.PI / 2;
    wheelGroup.add(hub);

    // FIXED SPOKES - PROPERLY INSIDE THE TYRE
    for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;

        const spokeLength = 0.82;

        const spoke = new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.009,
                0.009,
                spokeLength,
                5
            ),
            metalMat
        );

        const direction = new THREE.Vector3(
            0,
            Math.cos(angle),
            Math.sin(angle)
        );

        spoke.position.set(
            0,
            Math.cos(angle) * spokeLength / 2,
            Math.sin(angle) * spokeLength / 2
        );

        spoke.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            direction
        );

        wheelGroup.add(spoke);
    }

    wheelGroup.position.set(x, 0.65, 0);
    bike.add(wheelGroup);

    return wheelGroup;
}

const rearWheel = createWheel(-0.9);
const frontWheel = createWheel(0.9);

// BIKE FRAME
function rod(a, b, radius = 0.045, material = metalMat) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const direction = new THREE.Vector3().subVectors(end, start);

    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, direction.length(), 8),
        material
    );

    mesh.position.copy(start).add(end).multiplyScalar(0.5);

    mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.normalize()
    );

    bike.add(mesh);
    return mesh;
}

rod([-0.9, 0.65, 0], [-0.35, 1.15, 0], 0.055);
rod([-0.35, 1.15, 0], [0.9, 0.65, 0], 0.055);
rod([0.9, 0.65, 0], [0.2, 0.65, 0], 0.055);
rod([0.2, 0.65, 0], [-0.9, 0.65, 0], 0.055);
rod([-0.35, 1.15, 0], [0.2, 0.65, 0], 0.055);
rod([-0.35, 1.15, 0], [-0.45, 1.45, 0], 0.07);
rod([0.9, 0.65, 0], [1.05, 1.25, 0], 0.06);
rod([0.65, 1.25, 0], [1.35, 1.25, 0], 0.06);

const seat = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.12, 0.3),
    blackMat
);

seat.position.set(-0.45, 1.5, 0);
bike.add(seat);

// RIDER
const rider = new THREE.Group();
bike.add(rider);

function sphere(parent, x, y, z, sx, sy, sz, material) {
    const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(1, 12, 10),
        material
    );

    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    parent.add(mesh);

    return mesh;
}

const torso = sphere(
    rider, -0.15, 2.05, 0, 0.3, 0.48, 0.24, shirtMat
);

const head = sphere(
    rider, 0.12, 2.65, 0, 0.22, 0.25, 0.22, skinMat
);

const helmet = sphere(
    rider, 0.12, 2.82, 0, 0.26, 0.16, 0.25, mat(0xeeeeee)
);

rod([-0.2, 2.3, -0.18], [0.7, 1.35, -0.18], 0.09, shirtMat);
rod([-0.2, 2.3, 0.18], [0.7, 1.35, 0.18], 0.09, shirtMat);
rod([-0.2, 1.8, -0.13], [0.2, 0.75, -0.15], 0.11, pantsMat);
rod([-0.2, 1.8, 0.13], [0.2, 0.75, 0.15], 0.11, pantsMat);

// ==========================================
// CARS
// ==========================================

const cars = [];

function createCar(x, z, axis) {
    const car = new THREE.Group();

    const colors = [
        0xd83232, 0x2266bb, 0xeeeeee,
        0x222222, 0xe8b52d
    ];

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(4, 1.5, 2),
        mat(colors[Math.floor(Math.random() * colors.length)])
    );

    body.position.y = 1;
    car.add(body);

    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(2, 0.9, 1.7),
        mat(0x9ec4d7)
    );

    roof.position.y = 2;
    car.add(roof);

    for (const wx of [-1.2, 1.2]) {
        for (const wz of [-1.05, 1.05]) {
            const wheel = new THREE.Mesh(
                new THREE.CylinderGeometry(0.45, 0.45, 0.25, 12),
                blackMat
            );

            wheel.rotation.x = Math.PI / 2;
            wheel.position.set(wx, 0.55, wz);
            car.add(wheel);
        }
    }

    car.position.set(x, 0, z);
    car.rotation.y = axis === 'z' ? Math.PI / 2 : 0;

    scene.add(car);

    cars.push({
        object: car,
        axis,
        direction: Math.random() < 0.5 ? 1 : -1,
        speed: 46 + Math.random() * 10
    });
}

for (let i = 0; i < 24; i++) {
    const roadX = [-200, 0, 200][i % 3];
    const lane = i % 2 === 0 ? -5 : 5;

    createCar(roadX + lane, -480 + Math.random() * 960, 'z');
}

for (let i = 0; i < 24; i++) {
    const roadZ = [-200, 0, 200][i % 3];
    const lane = i % 2 === 0 ? -5 : 5;

    createCar(-480 + Math.random() * 960, roadZ + lane, 'x');
}

// PEDESTRIANS
const pedestrians = [];

function createPedestrian(x, z) {
    const person = new THREE.Group();

    sphere(person, 0, 1.5, 0, 0.22, 0.35, 0.2, mat(0x3978bb));
    sphere(person, 0, 2, 0, 0.18, 0.2, 0.18, skinMat);

    rod([0, 1.3, -0.1], [0, 0.3, -0.1], 0.08, pantsMat);
    rod([0, 1.3, 0.1], [0, 0.3, 0.1], 0.08, pantsMat);

    person.position.set(x, 0, z);
    scene.add(person);

    pedestrians.push({
        object: person,
        direction: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random()
    });
}

for (let i = 0; i < 32; i++) {
    createPedestrian(
        (Math.random() - 0.5) * 450,
        (Math.random() - 0.5) * 450
    );
}

// ==========================================
// HUD
// ==========================================

const hud = document.createElement('div');

hud.style.cssText = `
position:fixed;top:15px;left:15px;color:white;
font-family:Arial;background:#0009;padding:15px;
border-radius:12px;line-height:1.8;font-size:16px;
z-index:10;pointer-events:none;
`;

hud.innerHTML = `
<b>🚵 MTB UNLEASHED</b><br>
Speed: <span id="speed">0</span> km/h<br>
Stunt: <span id="stunt">None</span><br>
Score: <span id="score">0</span><br>
Turbo: <span id="turbo">OFF</span>
`;

document.body.appendChild(hud);

const controls = document.createElement('div');

controls.style.cssText = `
position:fixed;bottom:15px;left:15px;color:white;
font-family:Arial;background:#0009;padding:12px;
border-radius:10px;line-height:1.6;font-size:13px;
z-index:10;pointer-events:none;
`;

controls.innerHTML = `
<b>CONTROLS</b><br>
W / S - Accelerate / Brake<br>
A / D - Steer<br>
SHIFT - Turbo + Stand<br>
SPACE - Jump<br>
E - Stoppie | R - Wheelie<br>
X - 360 Spin | C - Camera<br>
N - Day / Night
`;

document.body.appendChild(controls);

// ==========================================
// INPUT
// ==========================================

const keys = {};

let closeCamera = false;
let night = false;
let spinActive = false;
let spinProgress = 0;

window.addEventListener('keydown', e => {
    keys[e.code] = true;

    if (e.code === 'KeyC' && !e.repeat) {
        closeCamera = !closeCamera;
    }

    if (e.code === 'KeyN' && !e.repeat) {
        toggleNight();
    }

    if (
        e.code === 'KeyX' &&
        !e.repeat &&
        !spinActive &&
        airborne
    ) {
        spinActive = true;
        spinProgress = 0;
    }
});

window.addEventListener('keyup', e => {
    keys[e.code] = false;
});

window.addEventListener('blur', () => {
    for (const key in keys) keys[key] = false;
});

// DAY / NIGHT
function toggleNight() {
    night = !night;

    scene.background.set(night ? 0x080d25 : 0x91c7ed);
    scene.fog.color.set(night ? 0x080d25 : 0x91c7ed);
    sun.intensity = night ? 0.25 : 2.5;
}

// ==========================================
// PHYSICS
// ==========================================

let speed = 0;
let verticalSpeed = 0;
let airborne = false;
let crashed = false;
let crashTimer = 0;
let steering = 0;
let bikePitch = 0;
let score = 0;
let stuntName = 'None';
let jumpCooldown = 0;

const normalMaxSpeed = 30;
const turboMaxSpeed = 42;
const gravity = 22;

bike.position.set(0, 0, 0);

let lastCrashPosition = new THREE.Vector3(0, 0, 0);

// BUILDING COLLISION
function isInsideBuilding(x, z) {
    for (const b of buildingColliders) {
        if (
            Math.abs(x - b.x) < b.halfW &&
            Math.abs(z - b.z) < b.halfD
        ) {
            return true;
        }
    }

    return false;
}

// ROAD RESPAWN
function getRoadRespawnPoint(x, z) {
    const roads = [-200, 0, 200];

    let best = null;
    let bestDist = Infinity;

    for (const rx of roads) {
        for (const offset of [-5, 5]) {
            const candidate = new THREE.Vector3(
                rx + offset,
                0,
                THREE.MathUtils.clamp(z, -480, 480)
            );

            const d =
                (candidate.x - x) ** 2 +
                (candidate.z - z) ** 2;

            if (d < bestDist) {
                bestDist = d;
                best = candidate;
            }
        }
    }

    for (const rz of roads) {
        for (const offset of [-5, 5]) {
            const candidate = new THREE.Vector3(
                THREE.MathUtils.clamp(x, -480, 480),
                0,
                rz + offset
            );

            const d =
                (candidate.x - x) ** 2 +
                (candidate.z - z) ** 2;

            if (d < bestDist) {
                bestDist = d;
                best = candidate;
            }
        }
    }

    return best || new THREE.Vector3(0, 0, 0);
}

// RESPAWN
function respawn() {
    const safe = getRoadRespawnPoint(
        lastCrashPosition.x,
        lastCrashPosition.z
    );

    bike.position.copy(safe);
    bike.rotation.set(0, 0, 0);

    bikePitch = 0;
    speed = 0;
    verticalSpeed = 0;
    steering = 0;

    airborne = false;
    crashed = false;

    spinActive = false;
    spinProgress = 0;

    rider.visible = true;
    bike.visible = true;

    stuntName = 'Respawned on road';
}

// CRASH
function crash() {
    if (crashed) return;

    lastCrashPosition.set(
        bike.position.x,
        0,
        bike.position.z
    );

    crashed = true;
    crashTimer = 1.4;

    speed = 0;
    verticalSpeed = 0;
    airborne = false;

    bikePitch = 0;
    spinActive = false;

    bike.rotation.z = 0;
    bike.position.y = 0.05;

    stuntName = 'CRASH!';
}

// ==========================================
// BIKE UPDATE
// ==========================================

function updateBike(dt) {
    if (crashed) {
        crashTimer -= dt;

        bike.rotation.x = THREE.MathUtils.lerp(
            bike.rotation.x,
            1.15,
            dt * 5
        );

        bike.rotation.z = THREE.MathUtils.lerp(
            bike.rotation.z,
            0,
            dt * 5
        );

        bike.position.y = 0.05;

        if (crashTimer <= 0) {
            respawn();
        }

        return;
    }

    const turbo = keys.ShiftLeft || keys.ShiftRight;
    const maxSpeed = turbo ? turboMaxSpeed : normalMaxSpeed;

    // FIX: RELEASE W = SLOW DOWN WITHOUT AUTOMATIC REVERSE
    if (keys.KeyW) {
        speed += (turbo ? 19 : 13) * dt;
    } else if (keys.KeyS) {
        speed -= 20 * dt;
    } else {
        // Gradually bring speed towards zero.
        // Never cross zero just because W was released.
        if (speed > 0) {
            speed = Math.max(0, speed - 2.5 * dt);
        } else if (speed < 0) {
            speed = Math.min(0, speed + 2.5 * dt);
        }
    }

    speed = THREE.MathUtils.clamp(speed, -8, maxSpeed);

    if (keys.KeyA) steering += 2.5 * dt;
    if (keys.KeyD) steering -= 2.5 * dt;

    if (!keys.KeyA && !keys.KeyD) {
        steering *= Math.pow(0.03, dt);
    }

    steering = THREE.MathUtils.clamp(steering, -1, 1);

    if (Math.abs(speed) > 0.2) {
        bike.rotation.y += steering * speed * 0.025 * dt;
    }

    const nextX =
        bike.position.x +
        Math.cos(bike.rotation.y) * speed * dt;

    const nextZ =
        bike.position.z -
        Math.sin(bike.rotation.y) * speed * dt;

    if (isInsideBuilding(nextX, nextZ)) {
        crash();
        return;
    }

    bike.position.x = nextX;
    bike.position.z = nextZ;

    // TURBO RIDER STANDING
    const standAmount = turbo ? 1 : 0;

    torso.position.y = THREE.MathUtils.lerp(
        torso.position.y,
        2.05 + standAmount * 0.35,
        dt * 6
    );

    torso.position.x = THREE.MathUtils.lerp(
        torso.position.x,
        -0.15 - standAmount * 0.15,
        dt * 6
    );

    head.position.y = THREE.MathUtils.lerp(
        head.position.y,
        2.65 + standAmount * 0.35,
        dt * 6
    );

    helmet.position.y = head.position.y + 0.17;

    rearWheel.rotation.x -= speed * dt;
    frontWheel.rotation.x -= speed * dt;

    // WHEELIE AND STOPPIE
    if (!airborne) {
        if (keys.KeyR) {
            bikePitch = Math.min(
                bikePitch + dt * 1.0,
                0.9
            );

            stuntName = 'WHEELIE';
        } else if (keys.KeyE) {
            bikePitch = Math.max(
                bikePitch - dt * 1.0,
                -0.9
            );

            stuntName = 'STOPPIE';
        } else {
            bikePitch = THREE.MathUtils.lerp(
                bikePitch,
                0,
                dt * 2.5
            );

            if (Math.abs(bikePitch) < 0.08) {
                stuntName = 'None';
            }
        }

        if (bikePitch >= 0.86 || bikePitch <= -0.86) {
            crash();
            return;
        }

        const supportX = bikePitch >= 0 ? -0.9 : 0.9;

        const supportWheelHeight =
            0.65 * Math.cos(bikePitch) +
            supportX * Math.sin(bikePitch);

        bike.position.y = Math.max(
            0,
            0.65 - supportWheelHeight
        );

        bike.rotation.z = bikePitch;
    }

    // JUMP
    if (keys.Space && !airborne && jumpCooldown <= 0) {
        verticalSpeed = 9;
        airborne = true;
        jumpCooldown = 0.4;
    }

    jumpCooldown -= dt;

    // RAMP LAUNCH
    if (!airborne) {
        for (const ramp of ramps) {
            const dx = bike.position.x - ramp.x;
            const dz = bike.position.z - ramp.z;

            if (
                Math.abs(dx) < ramp.width / 2 &&
                Math.abs(dz) < 5 &&
                speed > 5
            ) {
                verticalSpeed = 8.5;
                airborne = true;
                bikePitch = 0;
                break;
            }
        }
    }

    // AIR PHYSICS
    if (airborne) {
        verticalSpeed -= gravity * dt;
        bike.position.y += verticalSpeed * dt;

        if (spinActive) {
            spinProgress += dt / 0.75;
            bike.rotation.y += Math.PI * 2 * dt / 0.75;

            if (spinProgress >= 1) {
                spinActive = false;
                score += 500;
                stuntName = '360 COMPLETE!';
            }
        }

        if (bike.position.y <= 0) {
            bike.position.y = 0;

            if (verticalSpeed < -22) {
                crash();
                return;
            } else {
                airborne = false;
                verticalSpeed = 0;
                bikePitch = 0;

                bike.rotation.z = 0;
                bike.rotation.x = 0;

                if (!spinActive) {
                    stuntName = 'Landing!';
                }
            }
        }
    }

    bike.position.x = THREE.MathUtils.clamp(
        bike.position.x, -550, 550
    );

    bike.position.z = THREE.MathUtils.clamp(
        bike.position.z, -550, 550
    );

    document.getElementById('speed').textContent =
        Math.round(Math.abs(speed) * 3.6);

    document.getElementById('stunt').textContent = stuntName;
    document.getElementById('score').textContent = score;

    document.getElementById('turbo').textContent =
        turbo ? 'ON 🔥' : 'OFF';
}

// ==========================================
// TRAFFIC AND PEOPLE
// ==========================================

function updateTraffic(dt) {
    for (const car of cars) {
        if (car.axis === 'z') {
            car.object.position.z +=
                car.speed * car.direction * dt;

            if (car.direction > 0 && car.object.position.z > 500) {
                car.object.position.z = -500;
            }

            if (car.direction < 0 && car.object.position.z < -500) {
                car.object.position.z = 500;
            }
        } else {
            car.object.position.x +=
                car.speed * car.direction * dt;

            if (car.direction > 0 && car.object.position.x > 500) {
                car.object.position.x = -500;
            }

            if (car.direction < 0 && car.object.position.x < -500) {
                car.object.position.x = 500;
            }
        }

        // ACCURATE CAR COLLISION
        if (!crashed && !airborne) {
            const dx = Math.abs(
                bike.position.x - car.object.position.x
            );

            const dz = Math.abs(
                bike.position.z - car.object.position.z
            );

            const halfWidth = car.axis === 'z' ? 1 : 2;
            const halfLength = car.axis === 'z' ? 2 : 1;

            const touchingX = dx < halfWidth + 0.65;
            const touchingZ = dz < halfLength + 0.65;

            if (touchingX && touchingZ) {
                crash();
                break;
            }
        }
    }

    // PEDESTRIANS
    for (const person of pedestrians) {
        person.direction +=
            (Math.random() - 0.5) * dt * 0.4;

        person.object.position.x +=
            Math.sin(person.direction) * person.speed * dt;

        person.object.position.z +=
            Math.cos(person.direction) * person.speed * dt;

        if (Math.abs(person.object.position.x) > 500) {
            person.object.position.x *= 0.95;
        }

        if (Math.abs(person.object.position.z) > 500) {
            person.object.position.z *= 0.95;
        }

        person.object.rotation.y = person.direction;
    }
}

// CAMERA
function updateCamera(dt) {
    const distance = closeCamera ? 5 : 10;
    const height = closeCamera ? 3 : 5;

    const behind = new THREE.Vector3(
        -Math.cos(bike.rotation.y) * distance,
        height,
        Math.sin(bike.rotation.y) * distance
    );

    const target = bike.position.clone().add(behind);

    camera.position.lerp(target, dt * 4);

    camera.lookAt(
        bike.position.x,
        bike.position.y + 1.3,
        bike.position.z
    );
}

// GAME LOOP
function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.04);

    updateBike(dt);
    updateTraffic(dt);
    updateCamera(dt);

    renderer.render(scene, camera);
}

animate();

// RESIZE
window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
});
