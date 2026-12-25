2, 0.4, depth + 0.5,
mat(0x55565a)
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
            0.09, 1.8, 1.6,
            mat(
                windowColors[
                    Math.floor(Math.random() * windowColors.length)
                ],
                0.25, 0.15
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

// TREES
const trunkMat = mat(0x60412b);

const leafMats = [
    mat(0x286b37),
    mat(0x387e3b),
    mat(0x4b9146),
    mat(0x5b9849)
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
                (1.05 + Math.random() * 0.3) * scale, 1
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

// RAMPS
const ramps = [];

function createRamp(x, z, width, height, length) {
    const group = new THREE.Group();

    const vertices = new Float32Array([
        -width / 2, 0, length / 2,
        width / 2, 0, length / 2,
        -width / 2, height, -length / 2,
        width / 2, height, -length / 2,
        -width / 2, 0, -length / 2,
        width / 2, 0, -length / 2
    ]);

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(vertices, 3)
    );

    geometry.setIndex([
        0, 1, 3, 0, 3, 2,
        0, 2, 4,
        1, 5, 3,
        2, 3, 5, 2, 5, 4,
        0, 4, 5, 0, 5, 1
    ]);

    geometry.computeVertexNormals();

    const rampMesh = new THREE.Mesh(
        geometry,
        mat(0xff792e)
    );

    rampMesh.castShadow = true;
    rampMesh.receiveShadow = true;
    group.add(rampMesh);

    group.position.set(x, 0, z);
    world.add(group);

    ramps.push({
        x, z, width, length, height,
        entered: false,
        cooldown: 0
    });
}

createRamp(0, -28, 7, 2.5, 9);
createRamp(4, -65, 8, 3, 11);
createRamp(-4, 25, 7, 2.5, 9);

// BIKE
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

    wheel.position.set(0, 0.75, z);
    bike.add(wheel);
    wheels.push(wheel);

    return wheel;
}

createWheel(1.15);
const frontWheel = createWheel(-1.15);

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
    0.055, metalMat
);

rod(
    bike,
    new THREE.Vector3(0.1, 1.5, -0.85),
    new THREE.Vector3(0.1, 0.75, -1.15),
    0.055, metalMat
);

box(bike, 0, 1.72, 0.55, 0.38, 0.12, 0.58, blackMat);

rod(
    bike,
    new THREE.Vector3(-0.58, 1.58, -0.85),
    new THREE.Vector3(0.58, 1.58, -0.85),
    0.055, blackMat
);

for (const side of [-1, 1]) {
    sphere(bike, side * 0.58, 1.58, -0.85, 0.09, blackMat);
}

// RIDER
const rider = new THREE.Group();
bike.add(rider);

const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.27, 0.55, 5, 12),
    shirtMat
);

torso.position.set(0, 2.35, 0.1);
torso.rotation.x = -0.3;
rider.add(torso);

rod(
    rider,
    new THREE.Vector3(0, 2.65, 0),
    new THREE.Vector3(0, 2.85, -0.08),
    0.09, skinMat
);

sphere(rider, 0, 3.02, -0.08, 0.24, skinMat);

const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 20, 16),
    mat(0x202b39)
);

helmet.scale.set(1.1, 0.7, 1.1);
helmet.position.set(0, 3.15, -0.1);
rider.add(helmet);

for (const side of [-1, 1]) {
    rod(
        rider,
        new THREE.Vector3(side * 0.25, 2.55, 0),
        new THREE.Vector3(side * 0.35, 1.95, -0.42),
        0.105, shirtMat
    );

    rod(
        rider,
        new THREE.Vector3(side * 0.35, 1.95, -0.42),
        new THREE.Vector3(side * 0.48, 1.58, -0.85),
        0.085, skinMat
    );

    rod(
        rider,
        new THREE.Vector3(side * 0.18, 2.1, 0.2),
        new THREE.Vector3(side * 0.3, 1.4, 0.35),
        0.13, pantsMat
    );

    rod(
        rider,
        new THREE.Vector3(side * 0.3, 1.4, 0.35),
        new THREE.Vector3(side * 0.35, 0.85, 0.1),
        0.105, pantsMat
    );

    box(
        rider,
        side * 0.35, 0.82, 0.05,
        0.2, 0.12, 0.32, blackMat
    );
}

// GAME VARIABLES
const keys = Object.create(null);

let speed = 0;
let rotation = 0;
let steeringAngle = 0;
let verticalSpeed = 0;
let onGround = true;
let firstPerson = false;
let night = false;

const clock = new THREE.Clock();

// KEYBOARD
window.addEventListener('keydown', (e) => {
    keys[e.code] = true;

    if (e.code === 'Space') {
        e.preventDefault();

        if (!e.repeat && onGround) {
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
    for (const key in keys) keys[key] = false;
});

// BUTTONS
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

const speedElement = document.getElementById('speed');

function updateSpeed() {
    if (speedElement) {
        speedElement.textContent =
            Math.round(Math.abs(speed) * 3.6) + ' KM/H';
    }
}

// RAMP SYSTEM
function checkRamps(dt) {
    for (const ramp of ramps) {
        ramp.cooldown = Math.max(0, ramp.cooldown - dt);

        const dx = bike.position.x - ramp.x;

        const insideWidth =
            Math.abs(dx) < ramp.width / 2 - 0.5;

        const startEdge = ramp.z + ramp.length / 2;
        const endEdge = ramp.z - ramp.length / 2;

        if (!insideWidth || speed <= 3 || !onGround) continue;

        if (
            bike.position.z <= startEdge &&
            bike.position.z > endEdge &&
            ramp.cooldown <= 0
        ) {
            ramp.entered = true;
        }

        if (
            ramp.entered &&
            bike.position.z <= endEdge &&
            ramp.cooldown <= 0
        ) {
            verticalSpeed = 7 + Math.min(speed * 0.22, 5);
            onGround = false;
            ramp.entered = false;
            ramp.cooldown = 2;
        }
    }
}

// MAIN GAME LOOP
function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.04);

    if (keys['KeyW']) speed += 7 * dt;

    if (keys['KeyS']) {
        if (speed > 0) {
            speed = Math.max(0, speed - 13 * dt);
        } else {
            speed -= 4 * dt;
        }
    }

    if (!keys['KeyW'] && !keys['KeyS']) {
        speed *= Math.exp(-1.5 * dt);
    }

    speed = THREE.MathUtils.clamp(speed, -4, 15);

    // IMPROVED STEERING
    const steerInput =
        (keys['KeyA'] ? 1 : 0) -
        (keys['KeyD'] ? 1 : 0);

    const speedFactor = THREE.MathUtils.clamp(
        Math.abs(speed) / 15, 0, 1
    );

    const maxSteer = THREE.MathUtils.lerp(
        0.38, 0.13, speedFactor
    );

    const targetSteer = steerInput * maxSteer;

    steeringAngle +=
        (targetSteer - steeringAngle) *
        (1 - Math.exp(-9 * dt));

    const wheelBase = 2.3;

    if (Math.abs(speed) > 0.15) {
        const turnRate =
            (speed / wheelBase) * Math.tan(steeringAngle);

        rotation += turnRate * dt;
    }

    bike.rotation.y = rotation;
    frontWheel.rotation.y = steeringAngle;

    // MOVEMENT
    bike.position.x -= Math.sin(rotation) * speed * dt;
    bike.position.z -= Math.cos(rotation) * speed * dt;

    bike.position.x = THREE.MathUtils.clamp(
        bike.position.x, -45, 45
    );

    checkRamps(dt);

    // JUMP PHYSICS
    if (!onGround) {
        bike.position.y += verticalSpeed * dt;
        verticalSpeed -= 17 * dt;

        if (bike.position.y <= 0) {
            bike.position.y = 0;
            verticalSpeed = 0;
            onGround = true;
        }
    }

    wheels.forEach(wheel => {
        wheel.rotation.x += speed * dt / 0.68;
    });

    const leanTarget = -steerInput * 0.12;

    rider.rotation.z +=
        (leanTarget - rider.rotation.z) *
        (1 - Math.exp(-5 * dt));

    const bikeLean = -steerInput * 0.035;

    bike.rotation.z +=
        (bikeLean - bike.rotation.z) *
        (1 - Math.exp(-4 * dt));

    // CAMERA
    const target = new THREE.Vector3(
        bike.position.x,
        bike.position.y + 1.8,
        bike.position.z
    );

    let offset;

    if (firstPerson) {
        offset = new THREE.Vector3(0, 2.8, -0.45);
    } else {
        offset = new THREE.Vector3(0, 4.8, 9);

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

// START
camera.position.set(0, 5, 9);
camera.lookAt(0, 1.8, 0);

animate();

// RESIZE
window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
});
