import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// MTB UNLEASHED

const scene = new THREE.Scene();
const DAY = 0x9bc9e8;
const NIGHT = 0x101a35;

scene.background = new THREE.Color(DAY);
scene.fog = new THREE.Fog(DAY, 120, 460);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 1100);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.domElement.style.cssText = 'position:fixed;inset:0;z-index:0;';
document.body.appendChild(renderer.domElement);

// LIGHTS
const hemi = new THREE.HemisphereLight(0xddeeff, 0x526044, 2);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(-45, 85, 55);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -90;
sun.shadow.camera.right = 90;
sun.shadow.camera.top = 90;
sun.shadow.camera.bottom = -90;
sun.shadow.bias = -0.00015;
scene.add(sun);

// MATERIALS
const mat = (color, roughness = 0.85, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

const grass = mat(0x477b43);
const road = mat(0x303238);
const sidewalk = mat(0xb9b8ae);
const white = mat(0xf2f0df);
const dark = mat(0x20242a);
const metal = mat(0x777f87, 0.35, 0.75);

function box(w, h, d, material, x, y, z, parent = scene) {
    const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        material
    );
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
}

// GROUND
box(700, 0.5, 700, grass, 0, -0.35, 0);
box(18, 0.12, 650, road, 0, 0.02, 0);
box(650, 0.12, 18, road, 0, 0.025, 0);

box(2.2, 0.14, 650, sidewalk, -10.2, 0.03, 0);
box(2.2, 0.14, 650, sidewalk, 10.2, 0.03, 0);
box(650, 0.14, 2.2, sidewalk, 0, 0.03, -10.2);
box(650, 0.14, 2.2, sidewalk, 0, 0.03, 10.2);

// ROAD MARKINGS
for (let z = -310; z <= 310; z += 18) {
    box(0.22, 0.025, 8, white, 0, 0.095, z);
}

for (let x = -310; x <= 310; x += 18) {
    box(8, 0.025, 0.22, white, x, 0.10, 0);
}

// BUILDINGS
const buildingColors = [
    0x858b95, 0xb6a58e, 0x6e7f91,
    0xc0b9a9, 0x77716e, 0x9cabb2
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

        const win = mat(0x9ed5e8);

        for (let yy = 3; yy < h - 2; yy += 4) {
            for (let xx = -w / 2 + 1.5; xx < w / 2 - 1; xx += 3) {
                box(1.15, 1.6, 0.08, win,
                    x + xx, yy, z + d / 2 + 0.045);
            }
        }
    }
}

// TREES
const trunkMat = mat(0x65452d);
const leafMat = mat(0x286b3b);

function tree(x, z) {
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.32, 2.4, 8),
        trunkMat
    );
    trunk.position.set(x, 1.2, z);
    scene.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.SphereGeometry(1.35, 10, 8),
        leafMat
    );
    leaves.position.set(x, 3, z);
    scene.add(leaves);
}

for (let z = -280; z <= 280; z += 18) {
    tree(-13, z);
    tree(13, z);
}

// RAMPS WITH COLLISION
const ramps = [];

function makeRamp(x, z, width = 6, height = 2.3, length = 9, rotation = 0) {

    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotation;
    scene.add(group);

    const ramp = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.35, length),
        mat(0x343b43, 0.65, 0.2)
    );

    ramp.rotation.x = Math.atan2(height, length);
    ramp.position.y = height / 2;
    ramp.castShadow = true;
    ramp.receiveShadow = true;
    group.add(ramp);

    ramps.push({
        x, z, width, height, length, rotation,
        launched: false
    });
}

makeRamp(0, -28);
makeRamp(24, 0, 6, 2.4, 9, Math.PI / 2);
makeRamp(-24, 0, 6, 2.4, 9, -Math.PI / 2);
makeRamp(0, 28, 6, 2.3, 9, Math.PI);

// BIKE
const bike = new THREE.Group();
scene.add(bike);

const frame = mat(0xe43b35, 0.35, 0.25);
const rubber = mat(0x15171a, 0.95);

const wheels = [];

function makeWheel(z) {
    const wheel = new THREE.Group();

    const tire = new THREE.Mesh(
        new THREE.TorusGeometry(0.57, 0.075, 10, 28),
        rubber
    );

    tire.rotation.y = Math.PI / 2;
    wheel.add(tire);

    const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, 0.16, 12),
        metal
    );

    hub.rotation.z = Math.PI / 2;
    wheel.add(hub);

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

    parent.add(mesh);
}

const rear = [0, 0.62, -0.95];
const front = [0, 0.62, 0.95];
const crank = [0, 0.75, -0.05];
const seat = [0, 1.42, -0.48];
const handle = [0, 1.45, 0.83];

rod(rear, crank, 0.045, frame);
rod(crank, front, 0.045, frame);
rod(rear, seat, 0.045, frame);
rod(seat, handle, 0.045, frame);
rod(handle, front, 0.045, metal);
rod(seat, crank, 0.045, frame);

box(0.42, 0.12, 0.22, dark, 0, 1.48, -0.52, bike);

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
    new THREE.SphereGeometry(0.25, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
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
// REMOVE OLD SPEED METERS
[
    'speedometer', 'speedMeter', 'speed-meter',
    'speedDisplay', 'speed-container', 'speedContainer'
].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
});

// ONE SPEEDOMETER
const hud = document.createElement('div');

hud.style.cssText = `
position:fixed;
top:16px;
left:16px;
z-index:10;
color:white;
font:bold 17px Arial;
text-shadow:0 2px 5px #000;
background:#0009;
padding:12px 16px;
border-radius:10px;
line-height:1.7;
pointer-events:none;
`;

hud.innerHTML = `
MTB UNLEASHED<br>
<span id="bikeSpeed">0</span> km/h<br>
<small>W Accelerate · S Brake<br>
A/D Steer · SPACE Jump · X 360<br>
E Stoppie · R Wheelie<br>
C Camera · N Day/Night</small><br>
<span id="bikeStatus">READY</span>
`;

document.body.appendChild(hud);

const speedLabel = hud.querySelector('#bikeSpeed');
const statusLabel = hud.querySelector('#bikeStatus');

// CONTROLS
const keys = {};

let speed = 0;
let heading = Math.PI;
let verticalVelocity = 0;
let onGround = true;
let cameraMode = 0;
let night = false;
let jumpPressed = false;
let spinActive = false;
let spinProgress = 0;
let airSpinAngle = 0;
let spinCompleted = false;
let stuntScore = 0;
let crashed = false;
let crashTimer = 0;
let crashTilt = 0;
let riderDetached = false;
let previousY = 0;

const spawnPosition = new THREE.Vector3(0, 0, 0);

addEventListener('keydown', e => {
    keys[e.code] = true;

    if (e.code === 'Space') e.preventDefault();

    if (e.code === 'KeyX' && !e.repeat && !onGround && !crashed && !spinActive) {
        spinActive = true;
        spinProgress = 0;
        spinCompleted = false;
        statusLabel.textContent = '360 IN AIR!';
    }

    if (e.code === 'KeyC' && !e.repeat) {
        cameraMode = (cameraMode + 1) % 2;
    }

    if (e.code === 'KeyN' && !e.repeat) {
        night = !night;

        const color = night ? NIGHT : DAY;
        scene.background.setHex(color);
        scene.fog.color.setHex(color);

        hemi.intensity = night ? 0.55 : 2;
        sun.intensity = night ? 0.25 : 2.2;
    }
});

addEventListener('keyup', e => {
    keys[e.code] = false;
});

addEventListener('blur', () => {
    for (const k in keys) keys[k] = false;
});

// GAME LOOP
const clock = new THREE.Clock();
const desiredCam = new THREE.Vector3();
const lookTarget = new THREE.Vector3();

function triggerCrash(reason = 'CRASH!') {
    if (crashed) return;

    crashed = true;
    crashTimer = 1.6;
    crashTilt = 0;
    speed = 0;
    verticalVelocity = 0;
    spinActive = false;

    if (!riderDetached) {
        bike.updateMatrixWorld(true);

        const worldPosition = new THREE.Vector3();
        const worldQuaternion = new THREE.Quaternion();

        rider.getWorldPosition(worldPosition);
        rider.getWorldQuaternion(worldQuaternion);

        bike.remove(rider);
        scene.add(rider);

        rider.position.copy(worldPosition);
        rider.position.x += 0.75;
        rider.quaternion.copy(worldQuaternion);

        riderDetached = true;
    }

    statusLabel.textContent = reason + '  RESPAWNING...';
}

function respawnBike() {
    bike.position.copy(spawnPosition);
    bike.rotation.set(0, Math.PI, 0);

    if (riderDetached) {
        scene.remove(rider);
        bike.add(rider);
        rider.position.set(0, 0, 0);
        rider.rotation.set(0, 0, 0);
        riderDetached = false;
    }

    heading = Math.PI;
    speed = 0;
    verticalVelocity = 0;
    onGround = true;
    jumpPressed = false;
    spinActive = false;
    spinProgress = 0;
    airSpinAngle = 0;
    spinCompleted = false;
    crashed = false;
    crashTimer = 0;

    statusLabel.textContent = 'READY';
}

function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.04);

    // CRASH AND RESPAWN
    if (crashed) {
        crashTimer -= dt;
        crashTilt = THREE.MathUtils.lerp(
            crashTilt, 1.15, 1 - Math.exp(-5 * dt)
        );

        bike.rotation.z = crashTilt;
        bike.rotation.x = 0.15;

        if (riderDetached) {
            rider.position.y -= 1.8 * dt;
            rider.rotation.z += 2.4 * dt;
        }

        desiredCam.set(
            bike.position.x - Math.sin(heading) * 11,
            bike.position.y + 5.4,
            bike.position.z - Math.cos(heading) * 11
        );

        camera.position.lerp(
            desiredCam, 1 - Math.exp(-5.5 * dt)
        );

        lookTarget.set(
            bike.position.x,
            bike.position.y + 1.1,
            bike.position.z
        );

        camera.lookAt(lookTarget);
        speedLabel.textContent = '0';

        if (crashTimer <= 0) respawnBike();

        renderer.render(scene, camera);
        return;
    }

    previousY = bike.position.y;

    // SPEED
    if (keys.KeyW || keys.ArrowUp) {
        speed += 9.0 * dt;
    } else if (keys.KeyS || keys.ArrowDown) {
        speed -= 12 * dt;
    } else {
        speed *= Math.pow(0.992, dt * 60);
    }

    speed = THREE.MathUtils.clamp(speed, -4, 23.6);

    // STEERING
    const steer =
        (keys.KeyA || keys.ArrowLeft ? 1 : 0) -
        (keys.KeyD || keys.ArrowRight ? 1 : 0);

    if (Math.abs(speed) > 0.1) {
        heading += steer * dt * 1.05 *
            Math.min(Math.abs(speed) / 5, 1.15) *
            Math.sign(speed);
    }

    const forward = new THREE.Vector3(
        Math.sin(heading), 0, Math.cos(heading)
    );

    bike.position.addScaledVector(forward, speed * dt);

    // JUMP
    if (keys.Space && !jumpPressed && onGround) {
        verticalVelocity = 7;
        onGround = false;
        spinCompleted = false;
        statusLabel.textContent = 'AIRBORNE';
    }

    jumpPressed = !!keys.Space;

    // RAMP COLLISION
    let onRamp = false;

    for (const r of ramps) {
        const dx = bike.position.x - r.x;
        const dz = bike.position.z - r.z;

        const localX =
            dx * Math.cos(r.rotation) -
            dz * Math.sin(r.rotation);

        const localZ =
            dx * Math.sin(r.rotation) +
            dz * Math.cos(r.rotation);

        const inside =
            Math.abs(localX) < r.width / 2 &&
            localZ < r.length / 2 &&
            localZ > -r.length / 2;

        if (inside && bike.position.y <= r.height + 0.5) {
            const rampHeight =
                r.height * (0.5 - localZ / r.length);

            if (bike.position.y <= rampHeight + 0.25) {
                bike.position.y = rampHeight;
                verticalVelocity = 0;
                onGround = true;
                onRamp = true;
            }
        }

        if (
            !r.launched &&
            localZ <= -r.length / 2 &&
            localZ > -r.length / 2 - 1.5 &&
            Math.abs(localX) < r.width / 2 &&
            onGround &&
            speed > 3
        ) {
            verticalVelocity = 8.5;
            onGround = false;
            spinCompleted = false;
            r.launched = true;
            statusLabel.textContent = 'AIRBORNE';
        }

        if (localZ > -r.length / 2 + 3) {
            r.launched = false;
        }
    }
        // GRAVITY AND LANDING
    if (!onRamp && !onGround) {
        verticalVelocity -= 16 * dt;
        bike.position.y += verticalVelocity * dt;

        if (bike.position.y <= 0) {
            const impactSpeed = verticalVelocity;

            bike.position.y = 0;
            verticalVelocity = 0;
            onGround = true;

            if (impactSpeed < -22) {
                triggerCrash('HARD LANDING!');
            } else if (
                spinActive ||
                (airSpinAngle > 0.1 && !spinCompleted)
            ) {
                spinActive = false;
                airSpinAngle = 0;
                spinCompleted = false;
                statusLabel.textContent = 'SPIN NOT FINISHED';
            } else {
                airSpinAngle = 0;

                statusLabel.textContent = spinCompleted
                    ? '360 LANDED! +' + stuntScore
                    : 'LANDING!';

                spinCompleted = false;
            }
        }
    }

    // 360 SPIN
    if (spinActive && !onGround) {
        spinProgress = Math.min(
            1, spinProgress + dt / 0.68
        );

        const eased =
            spinProgress * spinProgress *
            (3 - 2 * spinProgress);

        airSpinAngle = Math.PI * 2 * eased;

        if (spinProgress >= 1) {
            spinActive = false;
            spinCompleted = true;
            stuntScore += 500;

            statusLabel.textContent =
                '360 COMPLETE! +' + stuntScore;
        }
    }

    // E = STOPPIE, R = WHEELIE
    const canStunt =
        onGround && !onRamp && Math.abs(speed) > 1.2;

    if (canStunt && keys.KeyE && !keys.KeyR) {
        bike.rotation.x -= 1.05 * dt;
        statusLabel.textContent = 'STOPPIE';
    } else if (canStunt && keys.KeyR && !keys.KeyE) {
        bike.rotation.x += 1.05 * dt;
        statusLabel.textContent = 'WHEELIE';
    } else {
        bike.rotation.x = THREE.MathUtils.lerp(
            bike.rotation.x,
            0,
            1 - Math.exp(-3.8 * dt)
        );
    }

    // TOO MUCH LIFT = CRASH
    if (canStunt && bike.rotation.x < -0.72) {
        triggerCrash('STOPPIE TOO HIGH!');
    } else if (canStunt && bike.rotation.x > 0.82) {
        triggerCrash('WHEELIE TOO HIGH!');
    }

    // KEEP WHEEL CLOSE TO GROUND
    if (onGround && !onRamp) {
        const pitch = bike.rotation.x;

        const frontWheelY =
            0.62 * Math.cos(pitch) -
            0.95 * Math.sin(pitch);

        const rearWheelY =
            0.62 * Math.cos(pitch) +
            0.95 * Math.sin(pitch);

        const lowestWheelY = Math.min(
            frontWheelY, rearWheelY
        );

        bike.position.y = Math.max(
            0, 0.645 - lowestWheelY
        );
    }

    // WHEEL ROTATION
    for (const wheel of wheels) {
        wheel.rotation.x -= speed * dt / 0.57;
    }

    // BIKE ORIENTATION
    bike.rotation.y = heading + airSpinAngle;
    bike.rotation.z =
        -steer * Math.min(Math.abs(speed) / 45, 0.18);

    // SPEEDOMETER
    speedLabel.textContent = Math.round(
        Math.abs(speed) * 2.4
    );

    // MAP BOUNDARIES
    bike.position.x = THREE.MathUtils.clamp(
        bike.position.x, -320, 320
    );

    bike.position.z = THREE.MathUtils.clamp(
        bike.position.z, -320, 320
    );

    // THIRD PERSON CAMERA
    if (cameraMode === 0) {
        desiredCam.set(
            bike.position.x - Math.sin(heading) * 11,
            bike.position.y + 5.4,
            bike.position.z - Math.cos(heading) * 11
        );
    } else {
        desiredCam.set(
            bike.position.x + Math.sin(heading) * 0.1,
            bike.position.y + 2.55,
            bike.position.z + Math.cos(heading) * 0.1
        );
    }

    camera.position.lerp(
        desiredCam, 1 - Math.exp(-5.5 * dt)
    );

    lookTarget.set(
        bike.position.x + Math.sin(heading) * 5,
        bike.position.y + 1.25,
        bike.position.z + Math.cos(heading) * 6.5
    );

    camera.lookAt(lookTarget);

    renderer.render(scene, camera);
}

animate();

// RESIZE
addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
});
