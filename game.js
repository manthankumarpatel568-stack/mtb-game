```javascript
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ======================================
// MTB UNLEASHED - NEW YORK CITY
// ======================================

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
        new THREE.Vector
