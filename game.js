import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 45, 180);

const camera = new THREE.PerspectiveCamera(
    75, window.innerWidth / window.innerHeight, 0.1, 500
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// LIGHTS
const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(30, 60, 20);
sun.castShadow = true;
scene.add(sun);

const ambient = new THREE.HemisphereLight(0xffffff, 0x555566, 1.5);
scene.add(ambient);

// MATERIALS
const green = new THREE.MeshStandardMaterial({ color: 0x55bb22 });
const roadMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
const black = new THREE.MeshStandardMaterial({ color: 0x111111 });
const metal = new THREE.MeshStandardMaterial({ color: 0xcccccc });
const skin = new THREE.MeshStandardMaterial({ color: 0xd99b70 });
const shirt = new THREE.MeshStandardMaterial({ color: 0xff3333 });
const pants = new THREE.MeshStandardMaterial({ color: 0x222e55 });

// GROUND
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    new THREE.MeshStandardMaterial({ color: 0x477d38 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.08;
ground.receiveShadow = true;
scene.add(ground);

// ROAD
const road = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.15, 500),
    roadMat
);
road.position.y = 0;
road.receiveShadow = true;
scene.add(road);

// ROAD LINES
for (let z = -240; z < 250; z += 12) {
    const line = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.03, 5),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    line.position.set(0, 0.1, z);
    scene.add(line);
}

// CITY BUILDINGS
for (let z = -220; z < 230; z += 22) {
    for (const side of [-1, 1]) {
        const h = 12 + Math.random() * 25;
        const w = 9 + Math.random() * 5;

        const building = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, 14),
            new THREE.MeshStandardMaterial({
                color: new THREE.Color().setHSL(
                    Math.random() * 0.15 + 0.52,
                    0.3, 0.4 + Math.random() * 0.25
                )
            })
        );

        building.position.set(side * (13 + w / 2), h / 2, z);
        building.castShadow = true;
        building.receiveShadow = true;
        scene.add(building);

        // WINDOWS
        for (let y = 4; y < h - 2; y += 4) {
            const windowMesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.15, 1.5, 2),
                new THREE.MeshBasicMaterial({ color: 0x9eeeff })
            );
            windowMesh.position.set(
                side * (13 + w + 0.05),
                y,
                z
            );
            scene.add(windowMesh);
        }
    }
}

// STUNT RAMPS
function createRamp(x, z, width, height, length) {
    const ramp = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.5, length),
        new THREE.MeshStandardMaterial({ color: 0xff7700 })
    );

    ramp.position.set(x, height / 2, z);
    ramp.rotation.x = -Math.atan(height / length * 2);
    ramp.castShadow = true;
    scene.add(ramp);
}

createRamp(0, -25, 5, 3, 9);
createRamp(5, -60, 7, 4, 12);
createRamp(-5, 20, 6, 3, 10);

// BIKE
const bike = new THREE.Group();
scene.add(bike);

function cylinderBetween(parent, a, b, radius, material) {
    const direction = new THREE.Vector3().subVectors(b, a);
    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, direction.length(), 10),
        material
    );

    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.normalize()
    );

    parent.add(mesh);
    mesh.castShadow = true;
    return mesh;
}

// WHEELS
const wheels = [];

function createWheel(z) {
    const wheel = new THREE.Mesh(
        new THREE.TorusGeometry(0.48, 0.055, 10, 32),
        black
    );

    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(0, 0.55, z);
    bike.add(wheel);
    wheels.push(wheel);

    const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.07, 0.12, 16),
        metal
    );
    hub.rotation.z = Math.PI / 2;
    hub.position.copy(wheel.position);
    bike.add(hub);
}

createWheel(-0.9);
createWheel(0.9);

// BIKE FRAME
const rear = new THREE.Vector3(0, 0.55, 0.9);
const front = new THREE.Vector3(0, 0.55, -0.9);
const seat = new THREE.Vector3(0, 1.25, 0.25);
const crank = new THREE.Vector3(0, 0.55, 0.05);

cylinderBetween(bike, rear, seat, 0.045, green);
cylinderBetween(bike, seat, crank, 0.045, green);
cylinderBetween(bike, crank, rear, 0.045, green);
cylinderBetween(bike, seat, front, 0.045, green);
cylinderBetween(bike, front, crank, 0.045, green);
cylinderBetween(bike, front, new THREE.Vector3(0, 1.35, -0.9), 0.05, metal);

cylinderBetween(
    bike,
    new THREE.Vector3(-0.5, 1.35, -0.9),
    new THREE.Vector3(0.5, 1.35, -0.9),
    0.045, black
);

// SEAT
const saddle = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.08, 0.4),
    black
);
saddle.position.set(0, 1.32, 0.25);
bike.add(saddle);

// RIDER
const rider = new THREE.Group();
bike.add(rider);

const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.7, 0.32),
    shirt
);
torso.position.set(0, 1.85, 0.25);
torso.rotation.x = -0.25;
rider.add(torso);

const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 20, 20),
    skin
);
head.position.set(0, 2.35, -0.05);
rider.add(head);

// HELMET
const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.23, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xffff00 })
);
helmet.position.set(0, 2.48, -0.05);
helmet.scale.set(1, 0.7, 1.1);
rider.add(helmet);

// LEGS
const legs = [];

for (const side of [-1, 1]) {
    const leg = cylinderBetween(
        rider,
        new THREE.Vector3(side * 0.15, 1.55, 0.3),
        new THREE.Vector3(side * 0.15, 0.95, 0.05),
        0.09, pants
    );
    legs.push(leg);
}

// ARMS
for (const side of [-1, 1]) {
    cylinderBetween(
        rider,
        new THREE.Vector3(side * 0.22, 2.05, 0.1),
        new THREE.Vector3(side * 0.25, 1.35, -0.75),
        0.07, skin
    );
}

// PHYSICS
let speed = 0;
let verticalVelocity = 0;
let onGround = true;
let cameraMode = 0;
let night = false;

const keys = {};

window.addEventListener('keydown', e => {
    keys[e.code] = true;

    if (e.code === 'KeyC') {
        cameraMode = 1 - cameraMode;
    }

    if (e.code === 'Space' && onGround) {
        verticalVelocity = 8;
        onGround = false;
    }
});

window.addEventListener('keyup', e => {
    keys[e.code] = false;
});

// CAMERA BUTTON
document.getElementById('cameraBtn').onclick = () => {
    cameraMode = 1 - cameraMode;
};

// DAY / NIGHT
document.getElementById('timeBtn').onclick = () => {
    night = !night;

    scene.background.set(night ? 0x080d25 : 0x87ceeb);
    scene.fog.color.set(night ? 0x080d25 : 0x87ceeb);
    sun.intensity = night ? 0.15 : 2;
    ambient.intensity = night ? 0.35 : 1.5;
};

// ANIMATION
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.04);

    if (keys['KeyW']) speed += 10 * delta;
    if (keys['KeyS']) speed -= 15 * delta;
    if (!keys['KeyW'] && !keys['KeyS']) {
        speed *= Math.pow(0.97, delta * 60);
    }

    speed = THREE.MathUtils.clamp(speed, -8, 25);

    if (keys['KeyA']) bike.rotation.y += 1.8 * delta;
    if (keys['KeyD']) bike.rotation.y -= 1.8 * delta;

    const forward = new THREE.Vector3(0, 0, 1)
        .applyQuaternion(bike.quaternion);

    bike.position.addScaledVector(forward, speed * delta);

    // JUMP
    verticalVelocity -= 18 * delta;
    bike.position.y += verticalVelocity * delta;

    if (bike.position.y <= 0) {
        bike.position.y = 0;
        verticalVelocity = 0;
        onGround = true;
    }

    // PEDALLING
    const pedal = Math.sin(clock.elapsedTime * 12 * Math.max(0.2, Math.abs(speed) / 5));

    legs.forEach((leg, i) => {
        leg.rotation.x = pedal * 0.5 * (i === 0 ? 1 : -1);
    });

    wheels.forEach(wheel => {
        wheel.rotation.x += speed * delta * 2;
    });

    // CAMERA
    const target = new THREE.Vector3();

    if (cameraMode === 0) {
        target.set(0, 4, -7);
    } else {
        target.set(0, 2.2, 0.5);
    }

    const desiredCamera = target
        .applyQuaternion(bike.quaternion)
        .add(bike.position);

    camera.position.lerp(desiredCamera, 5 * delta);

    const lookTarget = bike.position.clone();
    lookTarget.y += cameraMode === 0 ? 1.5 : 2.1;

    camera.lookAt(lookTarget);

    // UI
    document.getElementById('speed').textContent =
        Math.abs(Math.round(speed * 3.6)) + ' KM/H';

    document.getElementById('cameraBtn').textContent =
        cameraMode === 0 ? 'CAMERA: THIRD PERSON' : 'CAMERA: FIRST PERSON';

    renderer.render(scene, camera);
}

document.getElementById('loading').style.display = 'none';
animate();

// RESPONSIVE
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
