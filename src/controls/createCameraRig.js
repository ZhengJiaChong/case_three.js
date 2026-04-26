import * as THREE from 'three';

const IDLE_RETURN_DELAY = 3;
const POSITION_SMOOTHING_RATE = 2.14;
const TARGET_SMOOTHING_RATE = 3.08;
const DEFAULT_VIEW = Object.freeze({
  target: new THREE.Vector3(0, 8.5, 0),
  radiusX: 64,
  radiusZ: 48,
  baseHeight: 18,
  heightVariation: 2.4,
  angle: Math.PI * 0.14,
});

function getSmoothingFactor(rate, delta) {
  return 1 - Math.exp(-rate * delta);
}

function createView(nextView = {}) {
  return {
    target: (nextView.target ?? DEFAULT_VIEW.target).clone(),
    radiusX: nextView.radiusX ?? DEFAULT_VIEW.radiusX,
    radiusZ: nextView.radiusZ ?? DEFAULT_VIEW.radiusZ,
    baseHeight: nextView.baseHeight ?? DEFAULT_VIEW.baseHeight,
    heightVariation: nextView.heightVariation ?? DEFAULT_VIEW.heightVariation,
    angle: nextView.angle ?? DEFAULT_VIEW.angle,
  };
}

function updateCruiseState(view, angle, position, target) {
  position.set(
    view.target.x + Math.cos(angle) * view.radiusX,
    view.baseHeight + Math.sin(angle * 1.8) * view.heightVariation,
    view.target.z + Math.sin(angle) * view.radiusZ,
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
  let view = createView();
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
      view = createView(nextView);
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
