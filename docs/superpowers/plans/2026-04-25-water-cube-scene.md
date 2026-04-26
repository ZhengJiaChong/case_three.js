# Water Cube Scene Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a switchable Water Cube landmark scene to the existing three.js app while preserving the Bird Nest scene, automated camera cruise, and manual camera takeover.

**Architecture:** Keep one persistent renderer/scene/camera runtime in `createScene()`, and move landmark content behind a scene-level switcher that swaps a single active landmark root. Add a new procedural `createWaterCube()` model generator and a lightweight DOM switcher for `Bird Nest` and `Water Cube`, while extending the camera rig so each landmark can provide its own framing target and orbit settings.

**Tech Stack:** Vite, three.js, JavaScript, CSS

---

## File Map

- Modify: `src/controls/createCameraRig.js`
- Create: `src/models/createWaterCube.js`
- Modify: `src/scene/createScene.js`
- Modify: `src/styles/style.css`

## Task 1: Extend The Camera Rig For Landmark-Specific Framing

**Files:**
- Modify: `src/controls/createCameraRig.js`

- [ ] **Step 1: Write the failing camera rig test harness by adding the new API call site in the scene runtime mentally before implementation**

Planned new `createCameraRig()` return shape:

```js
return {
  update(delta) {},
  setView(config) {},
  destroy() {},
};
```

Planned view config shape:

```js
{
  target: new THREE.Vector3(0, 8.5, 0),
  radiusX: 64,
  radiusZ: 48,
  baseHeight: 18,
  heightVariation: 2.4,
  angle: Math.PI * 0.14,
}
```

Expected failure before implementation: any future call to `cameraRig.setView(...)` from `createScene()` would throw because `setView` does not exist yet.

- [ ] **Step 2: Implement the minimal camera rig API extension**

Replace the body of `src/controls/createCameraRig.js` with:

```js
import * as THREE from 'three';

const IDLE_RETURN_DELAY = 3;
const POSITION_SMOOTHING_RATE = 2.14;
const TARGET_SMOOTHING_RATE = 3.08;

function getSmoothingFactor(rate, delta) {
  return 1 - Math.exp(-rate * delta);
}

function updateCruiseState(view, angle, position, target) {
  position.set(
    Math.cos(angle) * view.radiusX,
    view.baseHeight + Math.sin(angle * 1.8) * view.heightVariation,
    Math.sin(angle) * view.radiusZ,
  );

  target.copy(view.target);
  target.x += Math.sin(angle * 0.7) * 1.6;
  target.y += Math.sin(angle * 1.3) * 0.5;
  target.z += Math.cos(angle * 0.6) * 1.2;
}

export function createCameraRig({ camera, controls }) {
  if (!camera || !controls) {
    throw new Error('createCameraRig requires camera and controls.');
  }

  const clock = new THREE.Clock();
  const desiredTarget = new THREE.Vector3();
  const desiredPosition = new THREE.Vector3();
  let view = {
    target: new THREE.Vector3(0, 8.5, 0),
    radiusX: 64,
    radiusZ: 48,
    baseHeight: 18,
    heightVariation: 2.4,
    angle: Math.PI * 0.14,
  };
  let cruiseAngle = view.angle;
  let idleSeconds = 0;
  let autoMode = true;

  updateCruiseState(view, cruiseAngle, desiredPosition, desiredTarget);
  camera.position.copy(desiredPosition);
  controls.target.copy(desiredTarget);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 26;
  controls.maxDistance = 120;
  controls.maxPolarAngle = Math.PI * 0.48;

  const markUserInput = () => {
    idleSeconds = 0;
    autoMode = false;
  };

  const handleControlsChange = () => {
    if (!autoMode) {
      idleSeconds = 0;
    }
  };

  controls.addEventListener('start', markUserInput);
  controls.addEventListener('change', handleControlsChange);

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
      updateCruiseState(view, cruiseAngle, desiredPosition, desiredTarget);

      camera.position.lerp(desiredPosition, getSmoothingFactor(POSITION_SMOOTHING_RATE, safeDelta));
      controls.target.lerp(desiredTarget, getSmoothingFactor(TARGET_SMOOTHING_RATE, safeDelta));
    },
    setView(nextView) {
      view = {
        target: nextView.target.clone(),
        radiusX: nextView.radiusX,
        radiusZ: nextView.radiusZ,
        baseHeight: nextView.baseHeight,
        heightVariation: nextView.heightVariation,
        angle: nextView.angle,
      };
      cruiseAngle = view.angle;
      idleSeconds = 0;
      autoMode = true;
      updateCruiseState(view, cruiseAngle, desiredPosition, desiredTarget);
      camera.position.copy(desiredPosition);
      controls.target.copy(desiredTarget);
      controls.update();
    },
    destroy() {
      controls.removeEventListener('start', markUserInput);
      controls.removeEventListener('change', handleControlsChange);
    },
  };
}
```

- [ ] **Step 3: Run the build to verify the camera rig change is syntax-safe**

Run: `npm.cmd run build`
Expected: PASS with Vite building successfully.

- [ ] **Step 4: Commit the camera rig extension**

```bash
git add src/controls/createCameraRig.js
git commit -m "feat: support landmark-specific camera framing"
```

## Task 2: Add The Procedural Water Cube Model Generator

**Files:**
- Create: `src/models/createWaterCube.js`

- [ ] **Step 1: Write the failing import expectation**

Planned scene import:

```js
import { createWaterCube } from '../models/createWaterCube.js';
```

Expected failure before file creation: build fails because `../models/createWaterCube.js` does not exist.

- [ ] **Step 2: Create the minimal Water Cube generator**

Create `src/models/createWaterCube.js`:

```js
import * as THREE from 'three';

const shellMaterial = new THREE.MeshStandardMaterial({
  color: '#87c6de',
  roughness: 0.34,
  metalness: 0.08,
  transparent: true,
  opacity: 0.78,
});

const cellMaterial = new THREE.MeshStandardMaterial({
  color: '#d7f4ff',
  roughness: 0.18,
  metalness: 0.05,
  transparent: true,
  opacity: 0.86,
});

const frameMaterial = new THREE.MeshStandardMaterial({
  color: '#d8edf4',
  roughness: 0.52,
  metalness: 0.1,
});

export function createWaterCube() {
  const group = new THREE.Group();
  group.name = 'water-cube';

  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(42, 24, 34, 4, 3, 4),
    shellMaterial,
  );
  shell.position.y = 12.5;

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(45, 2, 37),
    new THREE.MeshStandardMaterial({
      color: '#8a9498',
      roughness: 0.88,
      metalness: 0.05,
    }),
  );
  base.position.y = 1;

  group.add(base, shell);
  group.add(createFacadeCells());
  group.add(createEdgeFrame());

  return group;
}

function createFacadeCells() {
  const facade = new THREE.Group();
  const geometry = new THREE.SphereGeometry(1, 12, 10);

  addFaceCells({
    facade,
    geometry,
    columns: 7,
    rows: 4,
    faceWidth: 39,
    faceHeight: 20,
    origin: new THREE.Vector3(0, 13, 17.4),
    normal: new THREE.Vector3(0, 0, 1),
    tangentX: new THREE.Vector3(1, 0, 0),
    tangentY: new THREE.Vector3(0, 1, 0),
  });

  addFaceCells({
    facade,
    geometry,
    columns: 7,
    rows: 4,
    faceWidth: 39,
    faceHeight: 20,
    origin: new THREE.Vector3(0, 13, -17.4),
    normal: new THREE.Vector3(0, 0, -1),
    tangentX: new THREE.Vector3(-1, 0, 0),
    tangentY: new THREE.Vector3(0, 1, 0),
  });

  addFaceCells({
    facade,
    geometry,
    columns: 6,
    rows: 4,
    faceWidth: 31,
    faceHeight: 20,
    origin: new THREE.Vector3(21.4, 13, 0),
    normal: new THREE.Vector3(1, 0, 0),
    tangentX: new THREE.Vector3(0, 0, -1),
    tangentY: new THREE.Vector3(0, 1, 0),
  });

  addFaceCells({
    facade,
    geometry,
    columns: 6,
    rows: 4,
    faceWidth: 31,
    faceHeight: 20,
    origin: new THREE.Vector3(-21.4, 13, 0),
    normal: new THREE.Vector3(-1, 0, 0),
    tangentX: new THREE.Vector3(0, 0, 1),
    tangentY: new THREE.Vector3(0, 1, 0),
  });

  addFaceCells({
    facade,
    geometry,
    columns: 6,
    rows: 4,
    faceWidth: 36,
    faceHeight: 28,
    origin: new THREE.Vector3(0, 24.6, 0),
    normal: new THREE.Vector3(0, 1, 0),
    tangentX: new THREE.Vector3(1, 0, 0),
    tangentY: new THREE.Vector3(0, 0, 1),
  });

  return facade;
}

function addFaceCells({ facade, geometry, columns, rows, faceWidth, faceHeight, origin, normal, tangentX, tangentY }) {
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const x = columns === 1 ? 0 : (column / (columns - 1) - 0.5) * faceWidth;
      const y = rows === 1 ? 0 : (row / (rows - 1) - 0.5) * faceHeight;
      const scale = 1.9 + ((row + column) % 3) * 0.32;
      const depth = 1.1 + ((row * 7 + column * 5) % 4) * 0.22;

      const cell = new THREE.Mesh(geometry, cellMaterial);
      cell.position.copy(origin);
      cell.position.addScaledVector(tangentX, x);
      cell.position.addScaledVector(tangentY, y);
      cell.position.addScaledVector(normal, depth);
      cell.scale.set(scale * 1.18, scale, scale * 0.72);

      const satelliteA = new THREE.Mesh(geometry, cellMaterial);
      satelliteA.position.copy(cell.position);
      satelliteA.position.addScaledVector(tangentX, scale * 0.62);
      satelliteA.position.addScaledVector(tangentY, scale * 0.24);
      satelliteA.position.addScaledVector(normal, 0.15);
      satelliteA.scale.set(scale * 0.48, scale * 0.48, scale * 0.38);

      const satelliteB = new THREE.Mesh(geometry, cellMaterial);
      satelliteB.position.copy(cell.position);
      satelliteB.position.addScaledVector(tangentX, -scale * 0.52);
      satelliteB.position.addScaledVector(tangentY, -scale * 0.34);
      satelliteB.position.addScaledVector(normal, 0.08);
      satelliteB.scale.set(scale * 0.42, scale * 0.42, scale * 0.34);

      facade.add(cell, satelliteA, satelliteB);
    }
  }
}

function createEdgeFrame() {
  const group = new THREE.Group();
  const horizontalGeometry = new THREE.BoxGeometry(42.8, 0.32, 0.32);
  const depthGeometry = new THREE.BoxGeometry(0.32, 0.32, 34.8);
  const verticalGeometry = new THREE.BoxGeometry(0.32, 24.8, 0.32);

  const topFront = new THREE.Mesh(horizontalGeometry, frameMaterial);
  topFront.position.set(0, 24.8, 17.6);
  const topBack = new THREE.Mesh(horizontalGeometry, frameMaterial);
  topBack.position.set(0, 24.8, -17.6);
  const bottomFront = new THREE.Mesh(horizontalGeometry, frameMaterial);
  bottomFront.position.set(0, 0.4, 17.6);
  const bottomBack = new THREE.Mesh(horizontalGeometry, frameMaterial);
  bottomBack.position.set(0, 0.4, -17.6);

  const topLeft = new THREE.Mesh(depthGeometry, frameMaterial);
  topLeft.position.set(-21.6, 24.8, 0);
  const topRight = new THREE.Mesh(depthGeometry, frameMaterial);
  topRight.position.set(21.6, 24.8, 0);
  const bottomLeft = new THREE.Mesh(depthGeometry, frameMaterial);
  bottomLeft.position.set(-21.6, 0.4, 0);
  const bottomRight = new THREE.Mesh(depthGeometry, frameMaterial);
  bottomRight.position.set(21.6, 0.4, 0);

  const frontLeft = new THREE.Mesh(verticalGeometry, frameMaterial);
  frontLeft.position.set(-21.6, 12.6, 17.6);
  const frontRight = new THREE.Mesh(verticalGeometry, frameMaterial);
  frontRight.position.set(21.6, 12.6, 17.6);
  const backLeft = new THREE.Mesh(verticalGeometry, frameMaterial);
  backLeft.position.set(-21.6, 12.6, -17.6);
  const backRight = new THREE.Mesh(verticalGeometry, frameMaterial);
  backRight.position.set(21.6, 12.6, -17.6);

  group.add(
    topFront,
    topBack,
    bottomFront,
    bottomBack,
    topLeft,
    topRight,
    bottomLeft,
    bottomRight,
    frontLeft,
    frontRight,
    backLeft,
    backRight,
  );

  return group;
}
```

- [ ] **Step 3: Run the build to verify the new model file compiles**

Run: `npm.cmd run build`
Expected: PASS with Vite building successfully.

- [ ] **Step 4: Commit the Water Cube generator**

```bash
git add src/models/createWaterCube.js
git commit -m "feat: add procedural water cube model"
```

## Task 3: Add Landmark Switching To The Scene Runtime

**Files:**
- Modify: `src/scene/createScene.js`

- [ ] **Step 1: Write the failing scene integration expectation**

Planned new scene imports:

```js
import { createWaterCube } from '../models/createWaterCube.js';
```

Planned new scene calls:

```js
cameraRig.setView(activeLandmark.view);
```

Expected failure before scene integration: the Water Cube file exists, but nothing in the app can display or switch to it.

- [ ] **Step 2: Implement the minimal landmark registry and swap logic**

Replace `src/scene/createScene.js` with:

```js
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createBirdNest } from '../models/createBirdNest.js';
import { createWaterCube } from '../models/createWaterCube.js';
import { createCameraRig } from '../controls/createCameraRig.js';

const LANDMARKS = {
  birdNest: {
    id: 'birdNest',
    label: 'Bird Nest',
    create: createBirdNest,
    view: {
      target: new THREE.Vector3(0, 8.5, 0),
      radiusX: 64,
      radiusZ: 48,
      baseHeight: 18,
      heightVariation: 2.4,
      angle: Math.PI * 0.14,
    },
  },
  waterCube: {
    id: 'waterCube',
    label: 'Water Cube',
    create: createWaterCube,
    view: {
      target: new THREE.Vector3(0, 12, 0),
      radiusX: 58,
      radiusZ: 44,
      baseHeight: 19,
      heightVariation: 1.8,
      angle: Math.PI * 0.1,
    },
  },
};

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

  scene.add(createSkyDome(), hemi, ambient, sun, plaza, innerPlaza);

  const cameraRig = createCameraRig({ camera, controls });
  const clock = new THREE.Clock();
  let animationFrameId = 0;
  let activeLandmarkId = 'birdNest';
  let activeLandmarkRoot = null;

  const switcher = createLandmarkSwitcher({ mount, activeId: activeLandmarkId, onChange: setActiveLandmark });

  function decorateLandmark(root) {
    root.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    return root;
  }

  function disposeObject(root) {
    root.traverse((child) => {
      if (!child.isMesh) {
        return;
      }

      child.geometry?.dispose();

      if (Array.isArray(child.material)) {
        child.material.forEach((material) => material?.dispose());
        return;
      }

      child.material?.dispose();
    });
  }

  function setActiveLandmark(nextId) {
    const landmark = LANDMARKS[nextId];

    if (!landmark) {
      throw new Error(`Unknown landmark id: ${nextId}`);
    }

    if (activeLandmarkRoot) {
      scene.remove(activeLandmarkRoot);
      disposeObject(activeLandmarkRoot);
    }

    activeLandmarkId = nextId;
    activeLandmarkRoot = decorateLandmark(landmark.create());
    scene.add(activeLandmarkRoot);
    switcher.setActive(nextId);
    cameraRig.setView(landmark.view);
  }

  const handleResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };

  const handleKeyDown = (event) => {
    if (event.key === '1') {
      setActiveLandmark('birdNest');
    }

    if (event.key === '2') {
      setActiveLandmark('waterCube');
    }
  };

  window.addEventListener('resize', handleResize);
  window.addEventListener('keydown', handleKeyDown);

  setActiveLandmark(activeLandmarkId);

  const animate = () => {
    const delta = clock.getDelta();
    cameraRig.update(delta);
    controls.update();
    renderer.render(scene, camera);
    animationFrameId = requestAnimationFrame(animate);
  };

  animate();

  return () => {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
    }

    window.removeEventListener('resize', handleResize);
    window.removeEventListener('keydown', handleKeyDown);
    switcher.destroy();
    cameraRig.destroy();
    controls.dispose();

    if (activeLandmarkRoot) {
      scene.remove(activeLandmarkRoot);
      disposeObject(activeLandmarkRoot);
    }

    scene.traverse((child) => {
      if (!child.isMesh) {
        return;
      }

      child.geometry?.dispose();

      if (Array.isArray(child.material)) {
        child.material.forEach((material) => material?.dispose());
        return;
      }

      child.material?.dispose();
    });

    renderer.dispose();
    mount.replaceChildren();
  };
}

function createLandmarkSwitcher({ mount, activeId, onChange }) {
  const container = document.createElement('div');
  container.className = 'landmark-switcher';

  const title = document.createElement('p');
  title.className = 'landmark-switcher__eyebrow';
  title.textContent = 'Beijing Landmarks';

  const list = document.createElement('div');
  list.className = 'landmark-switcher__list';

  const buttons = new Map();

  Object.values(LANDMARKS).forEach((landmark, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'landmark-switcher__button';
    button.textContent = `${index + 1}. ${landmark.label}`;
    button.addEventListener('click', () => onChange(landmark.id));
    buttons.set(landmark.id, button);
    list.appendChild(button);
  });

  container.append(title, list);
  mount.appendChild(container);

  return {
    setActive(nextId) {
      buttons.forEach((button, id) => {
        button.dataset.active = String(id === nextId);
      });
    },
    destroy() {
      container.remove();
    },
  };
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

- [ ] **Step 3: Run the build to verify switching integration compiles**

Run: `npm.cmd run build`
Expected: PASS with Vite building successfully.

- [ ] **Step 4: Commit the scene switching integration**

```bash
git add src/scene/createScene.js
git commit -m "feat: add switchable landmark scene runtime"
```

## Task 4: Style The Landmark Switcher Overlay

**Files:**
- Modify: `src/styles/style.css`

- [ ] **Step 1: Write the failing styling expectation**

Expected failure before styling: the switcher exists but renders as unstyled default buttons over the canvas.

- [ ] **Step 2: Add the minimal switcher styles**

Append to `src/styles/style.css`:

```css
.landmark-switcher {
  position: absolute;
  top: 18px;
  left: 18px;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
  background: rgba(248, 247, 242, 0.78);
  border: 1px solid rgba(83, 93, 101, 0.16);
  backdrop-filter: blur(12px);
}

.landmark-switcher__eyebrow {
  margin: 0;
  color: rgba(35, 39, 43, 0.62);
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.landmark-switcher__list {
  display: flex;
  gap: 8px;
}

.landmark-switcher__button {
  min-width: 128px;
  padding: 10px 12px;
  border: 1px solid rgba(80, 96, 110, 0.16);
  background: rgba(255, 255, 255, 0.68);
  color: #2f3b45;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
  transition:
    background-color 160ms ease,
    color 160ms ease,
    border-color 160ms ease,
    transform 160ms ease;
}

.landmark-switcher__button:hover {
  transform: translateY(-1px);
  border-color: rgba(76, 118, 150, 0.3);
}

.landmark-switcher__button[data-active="true"] {
  background: rgba(125, 190, 221, 0.88);
  border-color: rgba(53, 115, 156, 0.34);
  color: #12344d;
}

@media (max-width: 700px) {
  .landmark-switcher {
    right: 18px;
    left: 18px;
  }

  .landmark-switcher__list {
    flex-direction: column;
  }

  .landmark-switcher__button {
    min-width: 0;
    width: 100%;
  }
}
```

- [ ] **Step 3: Run the build to verify CSS integration**

Run: `npm.cmd run build`
Expected: PASS with Vite building successfully.

- [ ] **Step 4: Commit the switcher styling**

```bash
git add src/styles/style.css
git commit -m "style: add landmark switcher overlay"
```

## Task 5: Verify Landmark Switching End To End

**Files:**
- Modify: `src/controls/createCameraRig.js` if needed
- Modify: `src/models/createWaterCube.js` if needed
- Modify: `src/scene/createScene.js` if needed
- Modify: `src/styles/style.css` if needed

- [ ] **Step 1: Run a full production build**

Run: `npm.cmd run build`
Expected: PASS with Vite generating the production bundle.

- [ ] **Step 2: Run the local dev server**

Run: `npm.cmd run dev -- --host 127.0.0.1 --strictPort --port 4173`
Expected: Vite prints `Local: http://127.0.0.1:4173/`

- [ ] **Step 3: Manually verify the acceptance criteria in the browser**

Check:

```text
1. Bird Nest loads by default
2. Clicking "2. Water Cube" switches the model immediately
3. Pressing 1 switches back to Bird Nest
4. Pressing 2 switches to Water Cube
5. Orbit/zoom works after both switches
6. After idle time, automatic cruise resumes
7. Water Cube reads as a low, wide cyan box with inflated facade cells on walls and roof
```

- [ ] **Step 4: Make any minimal corrections required by the manual check**

If needed, adjust only the failing area:

```text
- camera framing in src/controls/createCameraRig.js
- Water Cube proportions or facade density in src/models/createWaterCube.js
- switching behavior in src/scene/createScene.js
- overlay polish in src/styles/style.css
```

- [ ] **Step 5: Re-run the production build after corrections**

Run: `npm.cmd run build`
Expected: PASS with Vite generating the production bundle.

- [ ] **Step 6: Commit the verified final integration**

```bash
git add src/controls/createCameraRig.js src/models/createWaterCube.js src/scene/createScene.js src/styles/style.css
git commit -m "feat: add switchable water cube landmark scene"
```
