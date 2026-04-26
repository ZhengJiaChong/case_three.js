import * as THREE from 'three';

const SHELL_WIDTH = 42;
const SHELL_HEIGHT = 24;
const SHELL_DEPTH = 34;
const SHELL_CENTER_Y = 13;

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

const plinthMaterial = new THREE.MeshStandardMaterial({
  color: '#8a9498',
  roughness: 0.88,
  metalness: 0.05,
});

const shellGeometry = new THREE.BoxGeometry(SHELL_WIDTH, SHELL_HEIGHT, SHELL_DEPTH, 5, 4, 5);
const plinthGeometry = new THREE.BoxGeometry(45.5, 2.2, 37.5);
const cellGeometry = new THREE.SphereGeometry(1, 12, 10);
const frameHorizontalGeometry = new THREE.BoxGeometry(SHELL_WIDTH + 0.9, 0.32, 0.32);
const frameDepthGeometry = new THREE.BoxGeometry(0.32, 0.32, SHELL_DEPTH + 0.9);
const frameVerticalGeometry = new THREE.BoxGeometry(0.32, SHELL_HEIGHT + 0.9, 0.32);

export function createWaterCube() {
  const group = new THREE.Group();
  group.name = 'water-cube';

  group.add(createBasePlinth());
  group.add(createShell());
  group.add(createFacadeCells());
  group.add(createEdgeFrame());

  return group;
}

function createBasePlinth() {
  const plinth = new THREE.Mesh(plinthGeometry, plinthMaterial);
  plinth.position.y = 1.1;
  return plinth;
}

function createShell() {
  const shell = new THREE.Mesh(shellGeometry, shellMaterial);
  shell.position.y = SHELL_CENTER_Y;
  return shell;
}

function createFacadeCells() {
  const facade = new THREE.Group();

  addFaceCells({
    facade,
    columns: 7,
    rows: 4,
    faceWidth: 38.8,
    faceHeight: 19.8,
    origin: new THREE.Vector3(0, SHELL_CENTER_Y, SHELL_DEPTH / 2 + 0.45),
    normal: new THREE.Vector3(0, 0, 1),
    tangentX: new THREE.Vector3(1, 0, 0),
    tangentY: new THREE.Vector3(0, 1, 0),
    flattenAxis: 'z',
    roof: false,
  });

  addFaceCells({
    facade,
    columns: 7,
    rows: 4,
    faceWidth: 38.8,
    faceHeight: 19.8,
    origin: new THREE.Vector3(0, SHELL_CENTER_Y, -SHELL_DEPTH / 2 - 0.45),
    normal: new THREE.Vector3(0, 0, -1),
    tangentX: new THREE.Vector3(-1, 0, 0),
    tangentY: new THREE.Vector3(0, 1, 0),
    flattenAxis: 'z',
    roof: false,
  });

  addFaceCells({
    facade,
    columns: 6,
    rows: 4,
    faceWidth: 30.8,
    faceHeight: 19.8,
    origin: new THREE.Vector3(SHELL_WIDTH / 2 + 0.45, SHELL_CENTER_Y, 0),
    normal: new THREE.Vector3(1, 0, 0),
    tangentX: new THREE.Vector3(0, 0, -1),
    tangentY: new THREE.Vector3(0, 1, 0),
    flattenAxis: 'x',
    roof: false,
  });

  addFaceCells({
    facade,
    columns: 6,
    rows: 4,
    faceWidth: 30.8,
    faceHeight: 19.8,
    origin: new THREE.Vector3(-SHELL_WIDTH / 2 - 0.45, SHELL_CENTER_Y, 0),
    normal: new THREE.Vector3(-1, 0, 0),
    tangentX: new THREE.Vector3(0, 0, 1),
    tangentY: new THREE.Vector3(0, 1, 0),
    flattenAxis: 'x',
    roof: false,
  });

  addFaceCells({
    facade,
    columns: 6,
    rows: 4,
    faceWidth: 36,
    faceHeight: 28,
    origin: new THREE.Vector3(0, SHELL_HEIGHT + 0.5, 0),
    normal: new THREE.Vector3(0, 1, 0),
    tangentX: new THREE.Vector3(1, 0, 0),
    tangentY: new THREE.Vector3(0, 0, 1),
    flattenAxis: 'y',
    roof: true,
  });

  return facade;
}

function addFaceCells({
  facade,
  columns,
  rows,
  faceWidth,
  faceHeight,
  origin,
  normal,
  tangentX,
  tangentY,
  flattenAxis,
  roof,
}) {
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const x = columns === 1 ? 0 : (column / (columns - 1) - 0.5) * faceWidth;
      const y = rows === 1 ? 0 : (row / (rows - 1) - 0.5) * faceHeight;
      const parity = (row + column) % 3;
      const scale = roof ? 1.72 + parity * 0.24 : 1.94 + parity * 0.28;
      const depth = roof
        ? 0.82 + ((row * 5 + column * 3) % 4) * 0.15
        : 1.04 + ((row * 7 + column * 5) % 4) * 0.2;

      const cell = new THREE.Mesh(cellGeometry, cellMaterial);
      cell.position.copy(origin);
      cell.position.addScaledVector(tangentX, x);
      cell.position.addScaledVector(tangentY, y);
      cell.position.addScaledVector(normal, depth);
      applyInflatedScale(cell.scale, scale, flattenAxis, 1);
      facade.add(cell);

      const satelliteA = new THREE.Mesh(cellGeometry, cellMaterial);
      satelliteA.position.copy(cell.position);
      satelliteA.position.addScaledVector(tangentX, scale * 0.6);
      satelliteA.position.addScaledVector(tangentY, scale * 0.24);
      satelliteA.position.addScaledVector(normal, roof ? 0.08 : 0.14);
      applyInflatedScale(satelliteA.scale, scale, flattenAxis, 0.48);
      facade.add(satelliteA);

      const satelliteB = new THREE.Mesh(cellGeometry, cellMaterial);
      satelliteB.position.copy(cell.position);
      satelliteB.position.addScaledVector(tangentX, -scale * 0.5);
      satelliteB.position.addScaledVector(tangentY, -scale * 0.32);
      satelliteB.position.addScaledVector(normal, roof ? 0.06 : 0.1);
      applyInflatedScale(satelliteB.scale, scale, flattenAxis, 0.42);
      facade.add(satelliteB);
    }
  }
}

function applyInflatedScale(scaleVector, baseScale, flattenAxis, multiplier) {
  const width = baseScale * 1.16 * multiplier;
  const height = baseScale * multiplier;
  const depth = baseScale * 0.72 * multiplier;

  if (flattenAxis === 'x') {
    scaleVector.set(depth, height, width);
    return;
  }

  if (flattenAxis === 'y') {
    scaleVector.set(width, depth, height);
    return;
  }

  scaleVector.set(width, height, depth);
}

function createEdgeFrame() {
  const frame = new THREE.Group();
  const topY = SHELL_HEIGHT + 0.45;
  const bottomY = 0.55;
  const centerY = SHELL_CENTER_Y;
  const frontZ = SHELL_DEPTH / 2 + 0.6;
  const backZ = -SHELL_DEPTH / 2 - 0.6;
  const leftX = -SHELL_WIDTH / 2 - 0.6;
  const rightX = SHELL_WIDTH / 2 + 0.6;

  addFrameMesh(frame, frameHorizontalGeometry, [0, topY, frontZ]);
  addFrameMesh(frame, frameHorizontalGeometry, [0, topY, backZ]);
  addFrameMesh(frame, frameHorizontalGeometry, [0, bottomY, frontZ]);
  addFrameMesh(frame, frameHorizontalGeometry, [0, bottomY, backZ]);

  addFrameMesh(frame, frameDepthGeometry, [leftX, topY, 0]);
  addFrameMesh(frame, frameDepthGeometry, [rightX, topY, 0]);
  addFrameMesh(frame, frameDepthGeometry, [leftX, bottomY, 0]);
  addFrameMesh(frame, frameDepthGeometry, [rightX, bottomY, 0]);

  addFrameMesh(frame, frameVerticalGeometry, [leftX, centerY, frontZ]);
  addFrameMesh(frame, frameVerticalGeometry, [rightX, centerY, frontZ]);
  addFrameMesh(frame, frameVerticalGeometry, [leftX, centerY, backZ]);
  addFrameMesh(frame, frameVerticalGeometry, [rightX, centerY, backZ]);

  return frame;
}

function addFrameMesh(group, geometry, position) {
  const mesh = new THREE.Mesh(geometry, frameMaterial);
  mesh.position.set(position[0], position[1], position[2]);
  group.add(mesh);
}
