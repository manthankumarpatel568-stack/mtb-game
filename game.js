import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// MTB UNLEASHED - NEW YORK CITY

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

document.body.appendChild(renderer.domElement);

// LIGHTING
const sun = new THREE.DirectionalLight(0xffedcf, 3);
sun.position.set(-80, 120, -50);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

scene.add(new THREE.HemisphereLight(0xd9efff, 0x59634b, 2));

// MATERIALS
const material = (color, roughness = 0.8) =>
    new THREE.MeshStandardMaterial({ color, roughness });

const grassMat = material(0x548b46);
const roadMat = material(0x30343a);
const sidewalkMat = material(0xb6b0a3);
const whiteMat = material(0xffffff);
const blackMat = material(0x15191e);
const metalMat = material(0xb9c4cc, 0.35);
const greenMat = material(0x76d42c);
const skinMat = material(0xd99b78);
const shirtMat = material(0xe33e36);
const pantsMat = material(0x263858);

const world = new THREE.Group();
scene.add(world);

// HELPERS
function box(parent, x, y, z, w, h, d, mat) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d), mat
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
}

function cylinderBetween(parent, a, b, radius, mat) {
    const direction = new THREE.Vector3().subVectors(b, a);

    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(
            radius, radius, direction.length(), 8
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

// GROUND
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1000, 1000),
    grassMat
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.15;
ground.receiveShadow = true;
world.add(ground);

// ROAD
box(world, 0, -0.02, 0, 18, 0.2, 1000, roadMat);

for (const side of [-1, 1]) {
    box(world, side * 11, 0.05, 0, 4, 0.3, 1000, sidewalkMat);
}

for (let z = -490; z < 500; z += 15) {
    box(world, 0, 0.095, z, 0.16, 0.025, 7, whiteMat);
}

// BUILDINGS
const palettes = [
    [0x9b6548, 0x86543d],
    [0xc6b59c, 0xd8c8ad],
    [0x687f91, 0x829eae],
    [0x77736e, 0x96918b],
    [0x9c8a70, 0xb09b7c]
];

const windowMats = [
    material(0x91c9df, 0.35),
    material(0xb9d7e2, 0.3),
    material(0xf4dca1, 0.4)
];

function createBuilding(x, z, width, depth, height, colors) {
    const group = new THREE.Group();
    world.add(group);

    box(group, x, height / 2, z,
        width, height, depth, material(colors[0]));

    box(group, x, height + 0.25, z,
        width + 0.4, 0.5, depth + 0.4,
        material(colors[1]));

    const facing = x > 0 ? -1 : 1;

    for (let y = 3; y < height - 2; y += 4) {
        for (let offset = -depth / 2 + 2;
             offset < depth / 2 - 1; offset += 3) {

            const win = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 1.7, 1.7),
                windowMats[Math.floor(Math.random() * 3)]
            );

            win.position.set(
                x + facing * (width / 2 + 0.06),
                y,
                z + offset
            );

            group.add(win);
        }
    }
}

for (let z = -450, i = 0; z <= 450; z += 30, i++) {
    const palette = palettes[Math.floor(i / 3) % palettes.length];

    for (const side of [-1, 1]) {
        const width = 12 + Math.random() * 5;
        const depth = 19 + Math.random() * 5;

        let height = 15 + Math.random() * 20;

        if (Math.abs(z) < 100) {
            height = 35 + Math.random() * 50;
        }

        createBuilding(
            side * (17 + width / 2),
            z, width, depth, height, palette
        );
    }
}

// TREES
const trunkMat = material(0x69432b);
const leavesMat = material(0x398c43);

function createTree(x, z, scale = 1) {
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.2 * scale, 0.32 * scale, 3 * scale, 8
        ),
        trunkMat
    );

    trunk.position.y = 1.5 * scale;
    tree.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.SphereGeometry(1.5 * scale, 10, 10),
        leavesMat
    );

    leaves.position.y = 3.5 * scale;
    tree.add(leaves);

    tree.position.set(x, 0, z);
    world.add(tree);
}

for (let z = -450; z < 450; z += 13) {
    createTree(-13, z, 1);
    createTree(13, z + 6, 1);
}

// STREETLIGHTS
const lampMat = material(0x35383d);

for (let z = -440; z < 450; z += 45) {
    for (const side of [-1, 1]) {
        const x = side * 10.5;

        box(world, x, 2.5, z, 0.13, 5, 0.13, lampMat);
        box(world, x - side * 0.7, 5, z, 1.4, 0.13, 0.13, lampMat);
    }
}

// PARK
box(world, 65, -0.02, 0, 90, 0.12, 400, grassMat);
box(world, 65, 0.08, 0, 5, 0.12, 400, sidewalkMat);

for (let z = -180; z < 180; z += 18) {
    createTree(45 + Math.random() * 35, z, 1.2);
}

// RAMPS
function createRamp(x, z, width, height, length) {
    const ramp = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.5, length),
        material(0xff812d)
    );

    ramp.position.set(x, height / 2, z);
    ramp.rotation.x = -Math.atan(height / length);
    ramp.castShadow = true;
    world.add(ramp);
}

createRamp(0, -25, 6, 3, 9);
createRamp(5, -60, 7, 4, 12);
createRamp(-5, 20, 6, 3, 10);

// PART 2 WILL CONTINUE FROM HERE// ======================================
// MTB BIKE
// ======================================

const bike = new THREE.Group();
scene.add(bike);

const wheels = [];

function createWheel(z) {
    const wheel = new THREE.Group();

    const tire = new THREE.Mesh(
        new THREE.TorusGeometry(0.65, 0.12, 12, 32),
        blackMat
    );
    tire.rotation.y = Math.PI / 2;
    wheel.add(tire);

    const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.53, 0.035, 8, 32),
        metalMat
    );
    rim.rotation.y = Math.PI / 2;
    wheel.add(rim);

    const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.3, 12),
        metalMat
    );
    hub.rotation.z = Math.PI / 2;
    wheel.add(hub);

    // Wheel spokes
    for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4;

        const spoke = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.012, 1.05, 5),
            metalMat
        );

        spoke.position.set(
            0,
            Math.cos(angle) * 0.26,
            Math.sin(angle) * 0.26
        );

        spoke.rotation.x = angle;
        wheel.add(spoke);
    }

    wheel.position.set(0, 0.75, z);
    bike.add(wheel);
    wheels.push(wheel);
}

createWheel(-1.1);
createWheel(1.1);

// Bike frame
const rear = new THREE.Vector3(0, 0.75, 1.1);
const front = new THREE.Vector3(0, 0.75, -1.1);
const crank = new THREE.Vector3(0, 0.75, 0.1);
const seat = new THREE.Vector3(0, 1.65, 0.55);
const handle = new THREE.Vector3(0, 1.55, -0.85);

cylinderBetween(bike, rear, seat, 0.055, greenMat);
cylinderBetween(bike, seat, crank, 0.055, greenMat);
cylinderBetween(bike, crank, rear, 0.055, greenMat);
cylinderBetween(bike, crank, front, 0.055, greenMat);
cylinderBetween(bike, seat, handle, 0.055, greenMat);
cylinderBetween(bike, handle, front, 0.055, metalMat);

// Seat
box(bike, 0, 1.72, 0.55, 0.35, 0.12, 0.55, blackMat);

// Handlebar
cylinderBetween(
    bike,
    new THREE.Vector3(-0.55, 1.55, -0.85),
    new THREE.Vector3(0.55, 1.55, -0.85),
    0.055,
    blackMat
);

// Pedals
cylinderBetween(
    bike,
    new THREE.Vector3(-0.4, 0.75, 0.1),
    new THREE.Vector3(0.4, 0.75, 0.1),
    0.05,
    metalMat
);

// ======================================
// RIDER
// ======================================

const rider = new THREE.Group();
bike.add(rider);

// Body
const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.85, 0.35),
    shirtMat
);
body.position.set(0, 2.35, 0.15);
body.rotation.x = -0.25;
rider.add(body);

// Head
const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 16, 16),
    skinMat
);
head.position.set(0, 3, -0.05);
rider.add(head);

// Helmet
const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 16, 16),
    material(0x202b39)
);
helmet.scale.set(1, 0.65, 1);
helmet.position.set(0, 3.12, -0.05);
rider.add(helmet);

// Arms
cylinderBetween(
    rider,
    new THREE.Vector3(-0.3, 2.6, 0.1),
    new THREE.Vector3(-0.35, 1.6, -0.75),
    0.09,
    shirtMat
);

cylinderBetween(
    rider,
    new THREE.Vector3(0.3, 2.6, 0.1),
    new THREE.Vector3(0.35, 1.6, -0.75),
    0.09,
    shirtMat
);

// Legs
cylinderBetween(
    rider,
    new THREE.Vector3(-0.2, 2, 0.2),
    new THREE.Vector3(-0.3, 0.9, 0.1),
    0.12,
    pantsMat
);

cylinderBetween(
    rider,
    new THREE.Vector3(0.2, 2, 0.2),
    new THREE.Vector3(0.3, 0.9, 0.1),
    0.12,
    pantsMat
);

// ======================================
// CONTROLS
// ======================================

const keys = {};

let speed = 0;
let rotation = 0;
let verticalSpeed = 0;
let onGround = true;
let firstPerson = false;
let night = false;

const clock = new THREE.Clock();

bike.position.set(0, 0, 0);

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

// Camera button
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

// Day and night
const timeBtn = document.getElementById('timeBtn');

if (timeBtn) {
    timeBtn.addEventListener('click', () => {
        night = !night;

        if (night) {
            scene.background = new THREE.Color(0x071329);
            scene.fog.color.set(0x071329);
            sun.intensity = 0.35;
        } else {
            scene.background = new THREE.Color(0x9bc9e8);
            scene.fog.color.set(0x9bc9e8);
            sun.intensity = 3;
        }

        timeBtn.textContent = night ? 'NIGHT MODE' : 'DAY MODE';
    });
}

// Speedometer
const speedElement = document.getElementById('speed');

function updateSpeed() {
    if (speedElement) {
        speedElement.textContent =
            Math.round(Math.abs(speed) * 3.6) + ' KM/H';
    }
}

// ======================================
// GAME ANIMATION
// ======================================

function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.04);

    // Acceleration
    if (keys['KeyW']) {
        speed += 8 * dt;
    } else if (keys['KeyS']) {
        speed -= 10 * dt;
    } else {
        speed *= 0.985;
    }

    speed = THREE.MathUtils.clamp(speed, -5, 12.5);

    // Steering
    if (keys['KeyA']) {
        rotation += 1.8 * dt * (speed >= 0 ? 1 : -1);
    }

    if (keys['KeyD']) {
        rotation -= 1.8 * dt * (speed >= 0 ? 1 : -1);
    }

    bike.rotation.y = rotation;

    // Movement
    bike.position.x += Math.sin(rotation) * speed * dt;
    bike.position.z -= Math.cos(rotation) * speed * dt;

    // Jump physics
    if (!onGround) {
        bike.position.y += verticalSpeed * dt;
        verticalSpeed -= 17 * dt;

        if (bike.position.y <= 0) {
            bike.position.y = 0;
            verticalSpeed = 0;
            onGround = true;
        }
    }

    // Wheel animation
    wheels.forEach(wheel => {
        wheel.rotation.x += speed * dt;
    });

    // Rider lean
    rider.rotation.z = keys['KeyA'] ? 0.12 :
                       keys['KeyD'] ? -0.12 : 0;

    // Camera
    const target = new THREE.Vector3(
        bike.position.x,
        bike.position.y + 1.5,
        bike.position.z
    );

    const offset = new THREE.Vector3();

    if (firstPerson) {
        offset.set(0, 2.5, -0.15);
    } else {
        offset.set(
            Math.sin(rotation) * 7,
            4.2,
            Math.cos(rotation) * 7
        );
    }

    camera.position.lerp(
        bike.position.clone().add(offset),
        0.09
    );

    if (firstPerson) {
        camera.lookAt(
            target.clone().add(
                new THREE.Vector3(
                    Math.sin(rotation) * 10,
                    1,
                    -Math.cos(rotation) * 10
                )
            )
        );
    } else {
        camera.lookAt(target);
    }

    updateSpeed();
    renderer.render(scene, camera);
}

// Start game
camera.position.set(0, 4.2, 7);
camera.lookAt(0, 1.5, 0);

animate();

// Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
