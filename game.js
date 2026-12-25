import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// MTB UNLEASHED — COMPLETE GAME

const scene = new THREE.Scene();
const DAY = 0x9bc9e8;
const NIGHT = 0x101a35;

scene.background = new THREE.Color(DAY);
scene.fog = new THREE.Fog(DAY, 90, 360);

const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 900);
camera.position.set(0, 5, 11);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.domElement.style.position = 'fixed';
renderer.domElement.style.inset = '0';
renderer.domElement.style.zIndex = '0';

document.body.appendChild(renderer.domElement);

// LIGHTING
const hemi = new THREE.HemisphereLight(0xddeeff, 0x526044, 2);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(-35, 70, 45);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

// MATERIALS
const mat = (color, roughness = 0.85, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

const grassMat = mat(0x477b43);
const roadMat = mat(0x303238);
const sidewalkMat = mat(0xb9b8ae);
const whiteMat = mat(0xf2f0df);
const darkMat = mat(0x20242a);
const metalMat = mat(0x777f87, 0.35, 0.75);

// BOX FUNCTION
function box(w, h, d, material, x, y, z, parent = scene) {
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

// GROUND AND ROADS
box(700, 0.5, 700, grassMat, 0, -0.35, 0);
box(18, 0.12, 650, roadMat, 0, 0.02, 0);
box(650, 0.12, 18, roadMat, 0, 0.025, 0);

box(2.2, 0.14, 650, sidewalkMat, -10.2, 0.03, 0);
box(2.2, 0.14, 650, sidewalkMat, 10.2, 0.03, 0);

box(650, 0.14, 2.2, sidewalkMat, 0, 0.03, -10.2);
box(650, 0.14, 2.2, sidewalkMat, 0, 0.03, 10.2);

// ROAD MARKINGS
for (let z = -310; z <= 310; z += 18) {
    box(0.22, 0.025, 8, whiteMat, 0, 0.095, z);
}

for (let x = -310; x <= 310; x += 18) {
    box(8, 0.025, 0.22, whiteMat, x, 0.10, 0);
}

// CITY BUILDINGS
const buildingColors = [
    0x858b95,
    0xb6a58e,
    0x6e7f91,
    0xc0b9a9,
    0x77716e,
    0x9cabb2
];

for (let x = -100; x <= 100; x += 25) {
    for (let z = -100; z <= 100; z += 25) {

        if (Math.abs(x) < 18 || Math.abs(z) < 18) continue;

        const w = 12 + Math.random() * 7;
        const d = 12 + Math.random() * 7;
        const h = 12 + Math.random() * 48;

        const color = buildingColors[
            Math.floor(Math.random() * buildingColors.length)
        ];

        box(w, h, d, mat(color), x, h / 2, z);

        const windowMat = new THREE.MeshStandardMaterial({
            color: 0x9ed5e8,
            emissive: 0x182b38,
            roughness: 0.35,
            metalness: 0.15
        });

        for (let yy = 3; yy < h - 2; yy += 4) {
            for (let xx = -w / 2 + 1.5; xx < w / 2 - 1; xx += 3) {
                box(
                    1.15, 1.6, 0.08,
                    windowMat,
                    x + xx,
                    yy,
                    z + d / 2 + 0.045
                );
            }
        }
    }
}

// TREES
const trunkMat = mat(0x65452d);
const leafMat = mat(0x286b3b);

function tree(x, z, scale = 1) {
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.22 * scale,
            0.32 * scale,
            2.4 * scale,
            8
        ),
        trunkMat
    );

    trunk.position.set(x, 1.2 * scale, z);
    trunk.castShadow = true;
    scene.add(trunk);

    const crown = new THREE.Mesh(
        new THREE.SphereGeometry(1.35 * scale, 10, 8),
        leafMat
    );

    crown.position.set(x, 3 * scale, z);
    crown.castShadow = true;
    scene.add(crown);
}

for (let z = -280; z <= 280; z += 18) {
    tree(-13, z, 0.9);
    tree(13, z, 0.9);
}

for (let x = -280; x <= 280; x += 22) {
    tree(x, -13, 0.8);
    tree(x, 13, 0.8);
}

// RAMPS
function makeRamp(x, z, width = 5, height = 1.8, length = 7, rotation = 0) {
    const ramp = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.35, length),
        mat(0x343b43, 0.65, 0.2)
    );

    ramp.position.set(x, height / 2, z);
    ramp.rotation.x = -Math.atan2(height, length) * 0.8;
    ramp.rotation.y = rotation;
    ramp.castShadow = true;
    ramp.receiveShadow = true;

    scene.add(ramp);
}

makeRamp(0, -28, 6, 2.3, 9);
makeRamp(24, 0, 6, 2.4, 9, Math.PI / 2);
makeRamp(-24, 0, 6, 2.4, 9, Math.PI / 2);
makeRamp(0, 28, 6, 2.3, 9, Math.PI);
// BIKE
const bike = new THREE.Group();
scene.add(bike);

const frameMat = mat(0xe43b35, 0.35, 0.25);
const rubberMat = mat(0x15171a, 0.95);

const wheelGeo = new THREE.TorusGeometry(0.57, 0.075, 10, 28);
const wheels = [];

function makeWheel(z) {
    const wheel = new THREE.Group();

    const tire = new THREE.Mesh(wheelGeo, rubberMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    wheel.add(tire);

    const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, 0.16, 12),
        metalMat
    );

    hub.rotation.z = Math.PI / 2;
    wheel.add(hub);

    for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;

        const spoke = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.012, 0.54, 5),
            whiteMat
        );

        spoke.position.set(
            0,
            Math.cos(a) * 0.27,
            Math.sin(a) * 0.27
        );

        spoke.rotation.x = -a;
        wheel.add(spoke);
    }

    wheel.position.set(0, 0.62, z);
    bike.add(wheel);
    wheels.push(wheel);
}

makeWheel(-0.95);
makeWheel(0.95);

// BIKE FRAME
function rod(a, b, radius, material, parent = bike) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);

    const diff = new THREE.Vector3().subVectors(end, start);

    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, diff.length(), 8),
        material
    );

    mesh.position.copy(start).add(end).multiplyScalar(0.5);

    mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        diff.normalize()
    );

    mesh.castShadow = true;
    parent.add(mesh);

    return mesh;
}

const rear = [0, 0.62, -0.95];
const front = [0, 0.62, 0.95];
const crank = [0, 0.75, -0.05];
const seat = [0, 1.42, -0.48];
const handle = [0, 1.45, 0.83];

rod(rear, crank, 0.045, frameMat);
rod(crank, front, 0.045, frameMat);
rod(rear, seat, 0.045, frameMat);
rod(seat, handle, 0.045, frameMat);
rod(handle, front, 0.045, metalMat);
rod(seat, crank, 0.045, frameMat);

box(0.42, 0.12, 0.22, darkMat, 0, 1.48, -0.52, bike);
box(0.16, 0.16, 0.18, metalMat, 0, 0.74, -0.05, bike);

// RIDER
const rider = new THREE.Group();
bike.add(rider);

const skin = mat(0xc98e65);
const shirt = mat(0x1768bd);
const pants = mat(0x252a35);

const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 14, 12),
    skin
);

head.position.set(0, 2.05, -0.05);
rider.add(head);

const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(
        0.25, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2
    ),
    mat(0xf2c230)
);

helmet.position.set(0, 2.13, -0.05);
rider.add(helmet);

const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.62, 0.28),
    shirt
);

torso.position.set(0, 1.65, -0.18);
torso.rotation.x = -0.3;
rider.add(torso);

rod([0, 1.45, -0.1], [-0.28, 1.15, 0.65], 0.09, shirt, rider);
rod([0, 1.45, -0.1], [0.28, 1.15, 0.65], 0.09, shirt, rider);

rod([-0.28, 1.15, 0.65], [-0.32, 1.42, 0.83], 0.055, skin, rider);
rod([0.28, 1.15, 0.65], [0.32, 1.42, 0.83], 0.055, skin, rider);

rod([0, 1.45, -0.1], [-0.24, 0.95, -0.5], 0.08, pants, rider);
rod([0, 1.45, -0.1], [0.24, 0.95, -0.5], 0.08, pants, rider);

rod([-0.24, 0.95, -0.5], [-0.15, 0.78, -0.05], 0.07, pants, rider);
rod([0.24, 0.95, -0.5], [0.15, 0.78, -0.05], 0.07, pants, rider);

// HUD
const hud = document.createElement('div');

hud.style.cssText = `
position:fixed;
top:16px;
left:16px;
z-index:5;
color:white;
font:bold 17px Arial;
text-shadow:0 2px 5px #000;
background:#0008;
padding:12px 16px;
border-radius:10px;
line-height:1.7;
pointer-events:none;
`;

hud.innerHTML = `
MTB UNLEASHED<br>
<span id="speed">0</span> km/h<br>
<small>
W accelerate · S brake<br>
A/D steer · SPACE jump<br>
C camera · N day/night
</small>
`;

document.body.appendChild(hud);

const speedLabel = hud.querySelector('#speed');

// CONTROLS
const keys = {};

addEventListener('keydown', (e) => {
    keys[e.code] = true;

    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
    }

    if (e.code === 'KeyC' && !e.repeat) {
        cameraMode = (cameraMode + 1) % 2;
    }

    if (e.code === 'KeyN' && !e.repeat) {
        toggleNight();
    }
});

addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

addEventListener('blur', () => {
    for (const k in keys) keys[k] = false;
});

// GAME VARIABLES
let speed = 0;
let heading = Math.PI;
let verticalVelocity = 0;
let onGround = true;
let cameraMode = 0;
let night = false;
let jumpPressed = false;

// DAY AND NIGHT
function toggleNight() {
    night = !night;

    const bg = night ? NIGHT : DAY;

    scene.background.setHex(bg);
    scene.fog.color.setHex(bg);

    hemi.intensity = night ? 0.55 : 2;
    sun.intensity = night ? 0.25 : 2.2;
}

// GAME LOOP
const clock = new THREE.Clock();

const desiredCam = new THREE.Vector3();
const lookTarget = new THREE.Vector3();

function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.04);

    // ACCELERATION
    if (keys.KeyW || keys.ArrowUp) {
        speed += 17 * dt;
    } else if (keys.KeyS || keys.ArrowDown) {
        speed -= 22 * dt;
    } else {
        speed *= Math.pow(0.985, dt * 60);
    }

    speed = THREE.MathUtils.clamp(speed, -8, 42);

    // STEERING
    const steer =
        (keys.KeyA || keys.ArrowLeft ? 1 : 0) -
        (keys.KeyD || keys.ArrowRight ? 1 : 0);

    if (Math.abs(speed) > 0.25) {
        heading += steer * dt * 1.65 *
            Math.min(Math.abs(speed) / 8, 1.4) *
            Math.sign(speed);
    }

    const forward = new THREE.Vector3(
        Math.sin(heading),
        0,
        Math.cos(heading)
    );

    bike.position.addScaledVector(forward, speed * dt);

    bike.rotation.y = heading;
    bike.rotation.z = -steer * Math.min(Math.abs(speed) / 45, 0.18);

    // JUMP
    if (keys.Space && !jumpPressed && onGround) {
        verticalVelocity = 8.5;
        onGround = false;
    }

    jumpPressed = !!keys.Space;

    verticalVelocity -= 19 * dt;
    bike.position.y += verticalVelocity * dt;

    if (bike.position.y <= 0) {
        bike.position.y = 0;
        verticalVelocity = 0;
        onGround = true;
    }

    // WHEEL ROTATION
    for (const wheel of wheels) {
        wheel.rotation.x -= speed * dt / 0.57;
    }

    speedLabel.textContent = Math.round(Math.abs(speed) * 3.6);

    // CITY BOUNDARIES
    bike.position.x = THREE.MathUtils.clamp(
        bike.position.x, -320, 320
    );

    bike.position.z = THREE.MathUtils.clamp(
        bike.position.z, -320, 320
    );

    // CAMERA
    if (cameraMode === 0) {
        desiredCam.set(
            bike.position.x - Math.sin(heading) * 8,
            bike.position.y + 4.2,
            bike.position.z - Math.cos(heading) * 8
        );
    } else {
        desiredCam.set(
            bike.position.x + Math.sin(heading) * 0.1,
            bike.position.y + 2.35,
            bike.position.z + Math.cos(heading) * 0.1
        );
    }

    camera.position.lerp(
        desiredCam,
        1 - Math.pow(0.001, dt)
    );

    lookTarget.set(
        bike.position.x + Math.sin(heading) * 5,
        bike.position.y + 1.1,
        bike.position.z + Math.cos(heading) * 5
    );

    camera.lookAt(lookTarget);

    renderer.render(scene, camera);
}

animate();

// WINDOW RESIZE
addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
});
