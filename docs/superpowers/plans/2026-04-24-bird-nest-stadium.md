# Bird Nest Stadium Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a self-contained `Vite + three.js` project that procedurally renders the exterior of Beijing National Stadium with automatic cruise camera behavior and manual user takeover.

**Architecture:** The app stays small and modular. `createScene()` owns renderer and runtime orchestration, `createBirdNest()` builds a layered stadium group from runtime geometry, and `createCameraRig()` arbitrates between automated cruise motion and `OrbitControls` user input. Styling and environment remain intentionally minimal so the building stays the focal point.

**Tech Stack:** Vite, three.js, JavaScript, CSS

---

## File Map

- Create: `package.json`
- Create: `index.html`
- Create: `src/main.js`
- Create: `src/scene/createScene.js`
- Create: `src/models/createBirdNest.js`
- Create: `src/controls/createCameraRig.js`
- Create: `src/styles/style.css`

## Task 1: Scaffold The Vite + three.js Project

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `src/main.js`
- Create: `src/styles/style.css`

- [ ] **Step 1: Write the failing project skeleton import**

Create `src/main.js` with an import that references scene setup before the file exists:

```js
import './styles/style.css';
import { createScene } from './scene/createScene.js';

createScene({
  mount: document.querySelector('#app'),
});
```

- [ ] **Step 2: Write the initial app shell files**

Create `package.json`:

```json
{
  "name": "bird-nest-stadium",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "three": "^0.180.0"
  },
  "devDependencies": {
    "vite": "^7.1.7"
  }
}
```

Create `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Bird Nest Stadium</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
  </html>
```

Create `src/styles/style.css`:

```css
:root {
  color: #d9ddd7;
  background:
    radial-gradient(circle at top, rgba(255, 255, 255, 0.45), rgba(255, 255, 255, 0) 35%),
    linear-gradient(180deg, #f6f2eb 0%, #d7d6d2 55%, #b8b9b6 100%);
  font-family: "Segoe UI", sans-serif;
}

* {
  box-sizing: border-box;
}

html,
body,
#app {
  width: 100%;
  height: 100%;
  margin: 0;
}

body {
  overflow: hidden;
}

canvas {
  display: block;
}
```

- [ ] **Step 3: Run the app to verify the import fails**

Run: `npm install`

Run: `npm run build`

Expected: FAIL with an error that `./scene/createScene.js` cannot be resolved.

- [ ] **Step 4: Create the minimal scene module so the build passes**

Create `src/scene/createScene.js`:

```js
export function createScene({ mount }) {
  if (!mount) {
    throw new Error('createScene requires a mount element.');
  }

  mount.textContent = 'Bird Nest Stadium scene bootstrap';
}
```

- [ ] **Step 5: Run the build to verify the scaffold passes**

Run: `npm run build`

Expected: PASS with Vite reporting a production bundle in `dist/`.

- [ ] **Step 6: Commit**

```bash
git add package.json index.html src/main.js src/scene/createScene.js src/styles/style.css
git commit -m "feat: scaffold bird nest stadium app"
```

## Task 2: Replace The Placeholder With A Minimal Three.js Scene

**Files:**
- Modify: `src/scene/createScene.js`
- Modify: `src/styles/style.css`

- [ ] **Step 1: Write the failing build expectation for OrbitControls usage**

Replace `src/scene/createScene.js` with code that imports `OrbitControls` and a stadium generator before those modules are fully ready:

```js
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createBirdNest } from '../models/createBirdNest.js';
import { createCameraRig } from '../controls/createCameraRig.js';

export function createScene({ mount }) {
  if (!mount) {
    throw new Error('createScene requires a mount element.');
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  mount.innerHTML = '';
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 800);
  camera.position.set(0, 18, 56);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 7, 0);

  scene.add(createBirdNest());
  createCameraRig({ camera, controls });

  renderer.render(scene, camera);
}
```

- [ ] **Step 2: Run the build to verify the missing modules fail**

Run: `npm run build`

Expected: FAIL with an error that `../models/createBirdNest.js` and `../controls/createCameraRig.js` cannot be resolved.

- [ ] **Step 3: Implement the minimal scene runtime and stubs**

Create `src/models/createBirdNest.js`:

```js
import * as THREE from 'three';

export function createBirdNest() {
  const group = new THREE.Group();
  const geometry = new THREE.CylinderGeometry(18, 22, 12, 48, 1, true);
  const material = new THREE.MeshStandardMaterial({
    color: '#5a5f63',
    roughness: 0.88,
    metalness: 0.18,
    side: THREE.DoubleSide,
  });

  const shell = new THREE.Mesh(geometry, material);
  shell.position.y = 6;
  group.add(shell);
  return group;
}
```

Create `src/controls/createCameraRig.js`:

```js
export function createCameraRig({ camera, controls }) {
  if (!camera || !controls) {
    throw new Error('createCameraRig requires camera and controls.');
  }

  return {
    update() {},
  };
}
```

Replace `src/scene/createScene.js`:

```js
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createBirdNest } from '../models/createBirdNest.js';
import { createCameraRig } from '../controls/createCameraRig.js';

export function createScene({ mount }) {
  if (!mount) {
    throw new Error('createScene requires a mount element.');
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  mount.innerHTML = '';
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d7d6d2');

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 800);
  camera.position.set(0, 18, 56);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 7, 0);

  const ambient = new THREE.AmbientLight('#ffffff', 1.2);
  const sun = new THREE.DirectionalLight('#fff6e7', 2.6);
  sun.position.set(28, 32, 18);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(120, 96),
    new THREE.MeshStandardMaterial({ color: '#5d5f61', roughness: 0.94, metalness: 0.08 }),
  );
  ground.rotation.x = -Math.PI / 2;

  scene.add(ambient, sun, ground, createBirdNest());

  const cameraRig = createCameraRig({ camera, controls });

  const handleResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };

  window.addEventListener('resize', handleResize);

  const clock = new THREE.Clock();

  const animate = () => {
    const delta = clock.getDelta();
    cameraRig.update(delta);
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  };

  animate();
}
```

Update `src/styles/style.css`:

```css
:root {
  color: #d9ddd7;
  background:
    radial-gradient(circle at top, rgba(255, 255, 255, 0.45), rgba(255, 255, 255, 0) 35%),
    linear-gradient(180deg, #f6f2eb 0%, #d7d6d2 55%, #b8b9b6 100%);
  font-family: "Segoe UI", sans-serif;
}

* {
  box-sizing: border-box;
}

html,
body,
#app {
  width: 100%;
  height: 100%;
  margin: 0;
}

body {
  overflow: hidden;
}

#app {
  position: relative;
}

#app::after {
  content: "Beijing National Stadium";
  position: absolute;
  left: 24px;
  bottom: 20px;
  color: rgba(34, 36, 39, 0.72);
  letter-spacing: 0.1em;
  font-size: 12px;
  text-transform: uppercase;
}

canvas {
  display: block;
}
```

- [ ] **Step 4: Run the build to verify the base scene passes**

Run: `npm run build`

Expected: PASS with no missing import errors.

- [ ] **Step 5: Commit**

```bash
git add src/scene/createScene.js src/models/createBirdNest.js src/controls/createCameraRig.js src/styles/style.css
git commit -m "feat: add base three scene runtime"
```

## Task 3: Implement The Layered Bird Nest Geometry

**Files:**
- Modify: `src/models/createBirdNest.js`

- [ ] **Step 1: Write the failing geometry interface**

Replace `src/models/createBirdNest.js` with an API that references helper builders before they exist:

```js
import * as THREE from 'three';

export function createBirdNest() {
  const group = new THREE.Group();
  group.name = 'bird-nest';
  group.add(createBaseBowl());
  group.add(createOuterShell());
  group.add(createSteelFrame());
  return group;
}
```

- [ ] **Step 2: Run the build to verify helper references fail**

Run: `npm run build`

Expected: FAIL with `createBaseBowl is not defined` or equivalent build-time reference errors.

- [ ] **Step 3: Implement the complete stadium generator**

Replace `src/models/createBirdNest.js`:

```js
import * as THREE from 'three';

const shellMaterial = new THREE.MeshStandardMaterial({
  color: '#4d5358',
  roughness: 0.92,
  metalness: 0.18,
});

const frameMaterial = new THREE.MeshStandardMaterial({
  color: '#8f959a',
  roughness: 0.62,
  metalness: 0.48,
});

export function createBirdNest() {
  const group = new THREE.Group();
  group.name = 'bird-nest';

  group.add(createBaseBowl());
  group.add(createOuterShell());
  group.add(createSteelFrame());
  group.add(createUndercutRing());

  return group;
}

function createBaseBowl() {
  const profile = [
    new THREE.Vector2(12, 0),
    new THREE.Vector2(14.5, 2),
    new THREE.Vector2(16.5, 6),
    new THREE.Vector2(17.5, 10),
    new THREE.Vector2(15.2, 13.5),
    new THREE.Vector2(11.5, 15.2),
  ];

  const geometry = new THREE.LatheGeometry(profile, 56);
  geometry.scale(1.36, 1, 1.02);

  const mesh = new THREE.Mesh(geometry, shellMaterial);
  mesh.position.y = 0.8;
  return mesh;
}

function createOuterShell() {
  const geometry = new THREE.TorusGeometry(24, 6.6, 28, 88, Math.PI * 2);
  geometry.scale(1.22, 0.46, 1);

  const shell = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      color: '#596066',
      roughness: 0.9,
      metalness: 0.22,
      side: THREE.DoubleSide,
    }),
  );

  shell.position.y = 13.6;
  shell.rotation.x = Math.PI / 2;
  return shell;
}

function createSteelFrame() {
  const frameGroup = new THREE.Group();

  const diagonalA = createBeamFamily({
    count: 22,
    yOffset: 8.6,
    twist: 0.48,
    length: 42,
    tilt: 0.88,
    radiusX: 28,
    radiusZ: 22,
  });

  const diagonalB = createBeamFamily({
    count: 22,
    yOffset: 8.2,
    twist: -0.44,
    length: 40,
    tilt: -0.84,
    radiusX: 27,
    radiusZ: 23.5,
  });

  const connectors = createConnectorFamily();

  frameGroup.add(diagonalA, diagonalB, connectors);
  return frameGroup;
}

function createBeamFamily({ count, yOffset, twist, length, tilt, radiusX, radiusZ }) {
  const family = new THREE.Group();
  const geometry = new THREE.CapsuleGeometry(0.26, length, 6, 10);

  for (let index = 0; index < count; index += 1) {
    const t = index / count;
    const angle = t * Math.PI * 2;
    const beam = new THREE.Mesh(geometry, frameMaterial);

    beam.position.set(
      Math.cos(angle) * radiusX,
      yOffset + Math.sin(angle * 2.1) * 1.9,
      Math.sin(angle) * radiusZ,
    );

    beam.rotation.z = tilt + Math.sin(angle * 3) * 0.08;
    beam.rotation.y = angle + twist;
    beam.rotation.x = Math.cos(angle * 2.4) * 0.1;

    family.add(beam);
  }

  return family;
}

function createConnectorFamily() {
  const family = new THREE.Group();
  const geometry = new THREE.CapsuleGeometry(0.18, 10, 5, 8);

  for (let index = 0; index < 16; index += 1) {
    const angle = (index / 16) * Math.PI * 2;
    const connector = new THREE.Mesh(geometry, frameMaterial);

    connector.position.set(
      Math.cos(angle) * 24.5,
      12 + Math.sin(angle * 1.7) * 2.1,
      Math.sin(angle) * 20.5,
    );

    connector.rotation.x = Math.PI / 2;
    connector.rotation.z = Math.sin(angle * 2) * 0.42;
    connector.rotation.y = angle;

    family.add(connector);
  }

  return family;
}

function createUndercutRing() {
  const geometry = new THREE.TorusGeometry(22, 1.8, 12, 72);
  geometry.scale(1.2, 0.18, 1);

  const ring = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      color: '#2d3135',
      roughness: 0.95,
      metalness: 0.08,
    }),
  );

  ring.position.y = 2.2;
  ring.rotation.x = Math.PI / 2;
  return ring;
}
```

- [ ] **Step 4: Run the build to verify the stadium generator passes**

Run: `npm run build`

Expected: PASS with the layered stadium module bundled successfully.

- [ ] **Step 5: Commit**

```bash
git add src/models/createBirdNest.js
git commit -m "feat: add layered bird nest geometry"
```

## Task 4: Implement Cruise Camera With Manual Takeover

**Files:**
- Modify: `src/controls/createCameraRig.js`
- Modify: `src/scene/createScene.js`

- [ ] **Step 1: Write the failing cruise camera contract**

Replace `src/controls/createCameraRig.js`:

```js
export function createCameraRig({ camera, controls }) {
  if (!camera || !controls) {
    throw new Error('createCameraRig requires camera and controls.');
  }

  return {
    update(delta) {
      advanceCruise(delta);
    },
  };
}
```

- [ ] **Step 2: Run the build to verify the undefined cruise helper fails**

Run: `npm run build`

Expected: FAIL with `advanceCruise is not defined`.

- [ ] **Step 3: Implement the complete camera rig**

Replace `src/controls/createCameraRig.js`:

```js
import * as THREE from 'three';

const IDLE_RETURN_DELAY = 3;

export function createCameraRig({ camera, controls }) {
  if (!camera || !controls) {
    throw new Error('createCameraRig requires camera and controls.');
  }

  const clock = new THREE.Clock();
  const orbitTarget = new THREE.Vector3(0, 8.5, 0);
  const desiredTarget = orbitTarget.clone();
  const desiredPosition = new THREE.Vector3();
  let cruiseAngle = Math.PI * 0.14;
  let idleSeconds = 0;
  let autoMode = true;

  controls.target.copy(orbitTarget);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 26;
  controls.maxDistance = 120;
  controls.maxPolarAngle = Math.PI * 0.48;

  const markUserInput = () => {
    idleSeconds = 0;
    autoMode = false;
  };

  controls.addEventListener('start', markUserInput);
  controls.addEventListener('change', () => {
    if (!autoMode) {
      idleSeconds = 0;
    }
  });

  return {
    update(delta) {
      const safeDelta = Number.isFinite(delta) ? delta : clock.getDelta();

      if (!autoMode) {
        idleSeconds += safeDelta;

        if (idleSeconds >= IDLE_RETURN_DELAY) {
          autoMode = true;
        }

        return;
      }

      cruiseAngle += safeDelta * 0.18;

      const radiusX = 64;
      const radiusZ = 48;
      const height = 18 + Math.sin(cruiseAngle * 1.8) * 2.4;

      desiredPosition.set(
        Math.cos(cruiseAngle) * radiusX,
        height,
        Math.sin(cruiseAngle) * radiusZ,
      );

      desiredTarget.set(
        Math.sin(cruiseAngle * 0.7) * 1.6,
        8.5 + Math.sin(cruiseAngle * 1.3) * 0.5,
        Math.cos(cruiseAngle * 0.6) * 1.2,
      );

      camera.position.lerp(desiredPosition, 0.035);
      controls.target.lerp(desiredTarget, 0.05);
    },
  };
}
```

Update the controls setup inside `src/scene/createScene.js` so the initial camera and controls align with the cruise target:

```js
  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 800);
  camera.position.set(30, 20, 52);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 8.5, 0);
```

- [ ] **Step 4: Run the build to verify the camera rig passes**

Run: `npm run build`

Expected: PASS with the camera rig bundled successfully.

- [ ] **Step 5: Run the dev server and verify interaction behavior**

Run: `npm run dev`

Expected: the camera begins orbiting automatically, drag input pauses the cruise, and after roughly three seconds of no interaction the camera resumes a smooth orbit.

- [ ] **Step 6: Commit**

```bash
git add src/controls/createCameraRig.js src/scene/createScene.js
git commit -m "feat: add cruise camera with manual takeover"
```

## Task 5: Polish The Scene For Recognizability And Presentation

**Files:**
- Modify: `src/scene/createScene.js`
- Modify: `src/models/createBirdNest.js`
- Modify: `src/styles/style.css`

- [ ] **Step 1: Write the failing presentation hooks**

Update `src/scene/createScene.js` to reference a sky helper before it exists:

```js
const sky = createSkyDome();
scene.add(sky);
```

- [ ] **Step 2: Run the build to verify the undefined helper fails**

Run: `npm run build`

Expected: FAIL with `createSkyDome is not defined`.

- [ ] **Step 3: Implement the final presentation pass**

Replace `src/scene/createScene.js`:

```js
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createBirdNest } from '../models/createBirdNest.js';
import { createCameraRig } from '../controls/createCameraRig.js';

export function createScene({ mount }) {
  if (!mount) {
    throw new Error('createScene requires a mount element.');
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;

  mount.innerHTML = '';
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#d7d5cf', 120, 220);

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 800);
  camera.position.set(30, 20, 52);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 8.5, 0);

  const hemi = new THREE.HemisphereLight('#f7f1e8', '#68615d', 1.5);
  const ambient = new THREE.AmbientLight('#ffffff', 0.5);
  const sun = new THREE.DirectionalLight('#fff3df', 2.8);
  sun.position.set(40, 38, 20);
  sun.castShadow = true;

  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(92, 98, 2.8, 96),
    new THREE.MeshStandardMaterial({
      color: '#666668',
      roughness: 0.9,
      metalness: 0.1,
    }),
  );
  plaza.receiveShadow = true;
  plaza.position.y = -1.4;

  const innerPlaza = new THREE.Mesh(
    new THREE.CylinderGeometry(60, 64, 0.8, 96),
    new THREE.MeshStandardMaterial({
      color: '#727577',
      roughness: 0.82,
      metalness: 0.14,
    }),
  );
  innerPlaza.receiveShadow = true;
  innerPlaza.position.y = -0.2;

  const birdNest = createBirdNest();
  birdNest.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  scene.add(createSkyDome(), hemi, ambient, sun, plaza, innerPlaza, birdNest);

  const cameraRig = createCameraRig({ camera, controls });
  const clock = new THREE.Clock();

  const handleResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };

  window.addEventListener('resize', handleResize);

  const animate = () => {
    const delta = clock.getDelta();
    cameraRig.update(delta);
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  };

  animate();
}

function createSkyDome() {
  const geometry = new THREE.SphereGeometry(260, 48, 32);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      topColor: { value: new THREE.Color('#f8f2e9') },
      bottomColor: { value: new THREE.Color('#c7cccf') },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition + vec3(0.0, 70.0, 0.0)).y;
        gl_FragColor = vec4(mix(bottomColor, topColor, max(h, 0.0)), 1.0);
      }
    `,
  });

  return new THREE.Mesh(geometry, material);
}
```

Update `src/models/createBirdNest.js` to add more silhouette separation:

```js
  const diagonalA = createBeamFamily({
    count: 24,
    yOffset: 8.8,
    twist: 0.52,
    length: 43,
    tilt: 0.92,
    radiusX: 28.5,
    radiusZ: 22.4,
  });

  const diagonalB = createBeamFamily({
    count: 24,
    yOffset: 8.4,
    twist: -0.47,
    length: 41,
    tilt: -0.86,
    radiusX: 27.2,
    radiusZ: 23.7,
  });
```

Update `src/styles/style.css` so the page reads as a clean architectural presentation:

```css
:root {
  color: #d9ddd7;
  background:
    radial-gradient(circle at top, rgba(255, 255, 255, 0.45), rgba(255, 255, 255, 0) 35%),
    linear-gradient(180deg, #f6f2eb 0%, #d7d6d2 55%, #b8b9b6 100%);
  font-family: "Segoe UI", sans-serif;
}

* {
  box-sizing: border-box;
}

html,
body,
#app {
  width: 100%;
  height: 100%;
  margin: 0;
}

body {
  overflow: hidden;
}

#app {
  position: relative;
}

#app::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.14), rgba(0, 0, 0, 0.08));
}

#app::after {
  content: "Beijing National Stadium  |  Exterior Study";
  position: absolute;
  left: 24px;
  bottom: 20px;
  color: rgba(34, 36, 39, 0.72);
  letter-spacing: 0.16em;
  font-size: 12px;
  text-transform: uppercase;
}

canvas {
  display: block;
}
```

- [ ] **Step 4: Run the build to verify the final scene passes**

Run: `npm run build`

Expected: PASS with the final stadium presentation bundle emitted to `dist/`.

- [ ] **Step 5: Run visual verification**

Run: `npm run dev`

Expected:
- the stadium silhouette reads as the Bird Nest from the default orbit
- the roof opening is visible from medium and high angles
- the steel frame is clearly separated from the shell
- the plaza and sky support the building without distracting from it

- [ ] **Step 6: Commit**

```bash
git add src/scene/createScene.js src/models/createBirdNest.js src/styles/style.css
git commit -m "feat: polish bird nest presentation"
```

## Task 6: Final Verification

**Files:**
- Verify only: `package.json`, `index.html`, `src/main.js`, `src/scene/createScene.js`, `src/models/createBirdNest.js`, `src/controls/createCameraRig.js`, `src/styles/style.css`

- [ ] **Step 1: Run the production build**

Run: `npm run build`

Expected: PASS with no unresolved imports or runtime compile errors.

- [ ] **Step 2: Run the preview or dev server for manual checks**

Run: `npm run dev`

Expected:
- scene loads immediately
- automatic cruise starts by default
- drag, zoom, and pan work
- idle return resumes the cruise smoothly
- resizing the browser does not distort the render

- [ ] **Step 3: Sanity check the acceptance criteria against the spec**

Verify all of the following manually:

- exterior only, no interior content
- no imported 3D model assets
- Bird Nest silhouette, roof opening, and woven frame are recognizable
- automatic cruise plus manual takeover is working
- desktop interaction remains smooth

- [ ] **Step 4: Commit**

```bash
git add package.json index.html src/main.js src/scene/createScene.js src/models/createBirdNest.js src/controls/createCameraRig.js src/styles/style.css
git commit -m "chore: verify bird nest stadium deliverable"
```

## Self-Review

Spec coverage check:

- Project scaffold: covered by Task 1
- Single main scene page: covered by Tasks 1 and 2
- Procedural exterior-only model: covered by Task 3
- Daytime visualization style and minimal environment: covered by Task 5
- Automatic cruise and manual takeover: covered by Task 4
- Acceptance and runtime verification: covered by Task 6

Placeholder scan:

- No `TBD`, `TODO`, or deferred implementation markers remain in the plan.
- Each task includes exact file paths, commands, and expected results.

Type consistency:

- `createScene`, `createBirdNest`, and `createCameraRig` names are consistent across all tasks.
- Camera rig `update(delta)` signature is defined before final scene integration uses it.
