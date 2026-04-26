import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createBirdNest } from '../models/createBirdNest.js';
import { createWaterCube } from '../models/createWaterCube.js';
import { createCameraRig } from '../controls/createCameraRig.js';

const LANDMARKS = {
  birdNest: {
    id: 'birdNest',
    label: 'Bird Nest',
    caption: 'Beijing National Stadium  |  Exterior Study',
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
    caption: 'National Aquatics Center  |  Daylight Study',
    create: createWaterCube,
    view: {
      target: new THREE.Vector3(0, 12.5, 0),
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

  const switcher = createLandmarkSwitcher({
    mount,
    activeId: activeLandmarkId,
    onChange: setActiveLandmark,
  });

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
    mount.dataset.landmarkCaption = landmark.caption;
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
    delete mount.dataset.landmarkCaption;
    mount.replaceChildren();
  };
}

function createLandmarkSwitcher({ mount, activeId, onChange }) {
  const container = document.createElement('div');
  container.className = 'landmark-switcher';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'landmark-switcher__eyebrow';
  eyebrow.textContent = 'Beijing Landmarks';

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

  container.append(eyebrow, list);
  mount.appendChild(container);

  const api = {
    setActive(nextId) {
      buttons.forEach((button, id) => {
        button.dataset.active = String(id === nextId);
      });
    },
    destroy() {
      container.remove();
    },
  };

  api.setActive(activeId);

  return api;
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
