import * as THREE from 'three';

const shellMaterial = new THREE.MeshStandardMaterial({
  color: '#4d5358',
  roughness: 0.92,
  metalness: 0.18,
});

const outerShellMaterial = new THREE.MeshStandardMaterial({
  color: '#596066',
  roughness: 0.9,
  metalness: 0.22,
  side: THREE.DoubleSide,
});

const undercutRingMaterial = new THREE.MeshStandardMaterial({
  color: '#2d3135',
  roughness: 0.95,
  metalness: 0.08,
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

  const shell = new THREE.Mesh(geometry, outerShellMaterial);

  shell.position.y = 13.6;
  shell.rotation.x = Math.PI / 2;
  return shell;
}

function createSteelFrame() {
  const frameGroup = new THREE.Group();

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

  const ring = new THREE.Mesh(geometry, undercutRingMaterial);

  ring.position.y = 2.2;
  ring.rotation.x = Math.PI / 2;
  return ring;
}
