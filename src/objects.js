import * as THREE from 'three';

const EARTH_RADIUS = 1;
const OBJECT_SURFACE_RADIUS = 1.025;
const LOCAL_UP = new THREE.Vector3(0, 1, 0);

const modelMaterials = {
  car: new THREE.MeshStandardMaterial({ color: '#d94b43', roughness: 0.72 }),
  glass: new THREE.MeshStandardMaterial({
    color: '#9bd8ed',
    metalness: 0.12,
    roughness: 0.3,
  }),
  tire: new THREE.MeshStandardMaterial({ color: '#20252c', roughness: 0.95 }),
  metal: new THREE.MeshStandardMaterial({ color: '#aeb8c2', metalness: 0.45, roughness: 0.5 }),
  bike: new THREE.MeshStandardMaterial({ color: '#56c77a', metalness: 0.2, roughness: 0.55 }),
  paper: new THREE.MeshStandardMaterial({ color: '#c88b52', roughness: 0.95 }),
  food: new THREE.MeshStandardMaterial({ color: '#f2b84b', roughness: 0.8 }),
  factory: new THREE.MeshStandardMaterial({ color: '#8896a5', roughness: 0.85 }),
  brick: new THREE.MeshStandardMaterial({ color: '#bd6957', roughness: 0.9 }),
  window: new THREE.MeshStandardMaterial({
    color: '#b8e9ff',
    emissive: '#3d8db5',
    emissiveIntensity: 0.4,
  }),
  trunk: new THREE.MeshStandardMaterial({ color: '#76513a', roughness: 1 }),
  leaves: new THREE.MeshStandardMaterial({ color: '#42a867', roughness: 0.9 }),
};

function addMesh(parent, name, geometry, material, position, rotation) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.set(...position);
  if (rotation) mesh.rotation.set(...rotation);
  parent.add(mesh);
  return mesh;
}

function createCar() {
  const model = new THREE.Group();
  addMesh(
    model,
    'car-body',
    new THREE.BoxGeometry(0.2, 0.055, 0.12),
    modelMaterials.car,
    [0, 0.055, 0],
  );
  addMesh(
    model,
    'car-cabin',
    new THREE.BoxGeometry(0.105, 0.06, 0.105),
    modelMaterials.glass,
    [0, 0.107, -0.005],
  );

  for (const x of [-0.078, 0.078]) {
    for (const z of [-0.038, 0.038]) {
      addMesh(
        model,
        'car-wheel',
        new THREE.CylinderGeometry(0.026, 0.026, 0.018, 12),
        modelMaterials.tire,
        [x, 0.027, z],
        [0, 0, Math.PI / 2],
      );
    }
  }

  return model;
}

function createBicycle() {
  const model = new THREE.Group();
  const framePoints = {
    rearHub: new THREE.Vector3(0, 0.04, -0.085),
    crank: new THREE.Vector3(0, 0.045, 0),
    seat: new THREE.Vector3(0, 0.12, -0.035),
    frontHub: new THREE.Vector3(0, 0.04, 0.085),
    handlebar: new THREE.Vector3(0, 0.12, 0.075),
  };

  function addFrameTube(start, end, radius = 0.006) {
    const direction = end.clone().sub(start);
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, direction.length(), 8),
      modelMaterials.bike,
    );
    tube.position.copy(start).add(end).multiplyScalar(0.5);
    tube.quaternion.setFromUnitVectors(LOCAL_UP, direction.normalize());
    tube.name = 'bicycle-frame';
    model.add(tube);
  }

  for (const hub of [framePoints.rearHub, framePoints.frontHub]) {
    addMesh(
      model,
      'bicycle-wheel',
      new THREE.TorusGeometry(0.04, 0.006, 6, 16),
      modelMaterials.tire,
      hub.toArray(),
      [0, Math.PI / 2, 0],
    );
    addMesh(
      model,
      'bicycle-axle',
      new THREE.CylinderGeometry(0.006, 0.006, 0.025, 8),
      modelMaterials.metal,
      hub.toArray(),
      [0, 0, Math.PI / 2],
    );
  }

  addFrameTube(framePoints.rearHub, framePoints.crank);
  addFrameTube(framePoints.crank, framePoints.seat);
  addFrameTube(framePoints.seat, framePoints.rearHub);
  addFrameTube(framePoints.seat, framePoints.frontHub);
  addFrameTube(framePoints.frontHub, framePoints.crank);
  addFrameTube(framePoints.frontHub, framePoints.handlebar);

  addMesh(
    model,
    'bicycle-seat',
    new THREE.BoxGeometry(0.045, 0.012, 0.025),
    modelMaterials.tire,
    [0, 0.132, -0.04],
  );
  addMesh(
    model,
    'bicycle-handlebar',
    new THREE.BoxGeometry(0.07, 0.009, 0.014),
    modelMaterials.metal,
    [0, 0.125, 0.08],
  );

  return model;
}

function createDeliveryFood() {
  const model = new THREE.Group();
  addMesh(
    model,
    'takeout-box',
    new THREE.BoxGeometry(0.105, 0.055, 0.09),
    modelMaterials.food,
    [-0.035, 0.028, 0],
  );
  addMesh(
    model,
    'takeout-box-lid',
    new THREE.BoxGeometry(0.112, 0.012, 0.097),
    modelMaterials.paper,
    [-0.035, 0.061, 0],
  );
  addMesh(
    model,
    'paper-bag',
    new THREE.BoxGeometry(0.055, 0.105, 0.055),
    modelMaterials.paper,
    [0.052, 0.052, -0.01],
  );
  addMesh(
    model,
    'disposable-cup',
    new THREE.CylinderGeometry(0.027, 0.022, 0.08, 12),
    modelMaterials.glass,
    [0.045, 0.04, 0.075],
  );
  addMesh(
    model,
    'cup-lid',
    new THREE.CylinderGeometry(0.029, 0.029, 0.008, 12),
    modelMaterials.paper,
    [0.045, 0.084, 0.075],
  );
  addMesh(
    model,
    'cup-straw',
    new THREE.CylinderGeometry(0.003, 0.003, 0.045, 6),
    modelMaterials.food,
    [0.045, 0.108, 0.075],
  );
  return model;
}

function createFactory() {
  const model = new THREE.Group();
  addMesh(
    model,
    'factory-building',
    new THREE.BoxGeometry(0.2, 0.12, 0.16),
    modelMaterials.factory,
    [0, 0.06, 0],
  );
  addMesh(
    model,
    'factory-roof',
    new THREE.BoxGeometry(0.22, 0.025, 0.18),
    modelMaterials.brick,
    [0, 0.13, 0],
  );

  for (const x of [-0.065, 0.055]) {
    addMesh(
      model,
      'factory-chimney',
      new THREE.CylinderGeometry(0.018, 0.022, 0.12, 10),
      modelMaterials.brick,
      [x, 0.2, -0.045],
    );
    addMesh(
      model,
      'factory-smoke',
      new THREE.SphereGeometry(0.018, 8, 8),
      modelMaterials.factory,
      [x, 0.274, -0.045],
    );
  }

  for (const x of [-0.06, 0, 0.06]) {
    addMesh(
      model,
      'factory-window',
      new THREE.BoxGeometry(0.025, 0.035, 0.006),
      modelMaterials.window,
      [x, 0.075, 0.083],
    );
  }
  return model;
}

function createTree() {
  const model = new THREE.Group();
  addMesh(
    model,
    'tree-trunk',
    new THREE.CylinderGeometry(0.012, 0.018, 0.09, 8),
    modelMaterials.trunk,
    [0, 0.045, 0],
  );
  addMesh(
    model,
    'tree-canopy-lower',
    new THREE.ConeGeometry(0.075, 0.12, 9),
    modelMaterials.leaves,
    [0, 0.13, 0],
  );
  addMesh(
    model,
    'tree-canopy-upper',
    new THREE.ConeGeometry(0.052, 0.1, 9),
    modelMaterials.leaves,
    [0, 0.21, 0],
  );
  return model;
}

function createTruck() {
  const model = new THREE.Group();
  addMesh(model, 'truck-cargo', new THREE.BoxGeometry(0.13, 0.09, 0.1), modelMaterials.factory, [-0.035, 0.07, 0]);
  addMesh(model, 'truck-cabin', new THREE.BoxGeometry(0.08, 0.075, 0.1), modelMaterials.brick, [0.075, 0.062, 0]);
  addMesh(model, 'truck-window', new THREE.BoxGeometry(0.055, 0.035, 0.006), modelMaterials.glass, [0.078, 0.072, 0.052]);
  for (const x of [-0.07, 0.07]) {
    for (const z of [-0.047, 0.047]) {
      addMesh(model, 'truck-wheel', new THREE.CylinderGeometry(0.028, 0.028, 0.018, 12), modelMaterials.tire, [x, 0.028, z], [0, 0, Math.PI / 2]);
    }
  }
  return model;
}

function createPine() {
  const model = new THREE.Group();
  addMesh(model, 'pine-trunk', new THREE.CylinderGeometry(0.012, 0.017, 0.08, 8), modelMaterials.trunk, [0, 0.04, 0]);
  for (const [y, radius, height] of [[0.105, 0.08, 0.12], [0.17, 0.062, 0.11], [0.225, 0.042, 0.09]]) {
    addMesh(model, 'pine-canopy', new THREE.ConeGeometry(radius, height, 9), modelMaterials.leaves, [0, y, 0]);
  }
  return model;
}

function createSmallFactory() {
  const model = createFactory();
  model.scale.setScalar(0.82);
  model.rotation.y = Math.PI / 2;
  return model;
}

function mulberry32(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function angularDistance(a, b) {
  const aLat = THREE.MathUtils.degToRad(a.latitude);
  const bLat = THREE.MathUtils.degToRad(b.latitude);
  const deltaLon = THREE.MathUtils.degToRad(b.longitude - a.longitude);
  const cosine =
    Math.sin(aLat) * Math.sin(bLat) +
    Math.cos(aLat) * Math.cos(bLat) * Math.cos(deltaLon);
  return THREE.MathUtils.radToDeg(Math.acos(THREE.MathUtils.clamp(cosine, -1, 1)));
}

function createPlacements() {
  const random = mulberry32(390821);
  const clusterCenters = [
    { latitude: 18, longitude: -42, size: 7 },
    { latitude: -10, longitude: 24, size: 6 },
    { latitude: 38, longitude: 72, size: 5 },
    { latitude: -32, longitude: -112, size: 4 },
    { latitude: -48, longitude: 145, size: 4 },
  ];
  const kinds = [
    { kind: 'car', factories: [createCar, createTruck], prefix: 'car' },
    { kind: 'bicycle', factories: [createBicycle], prefix: 'bike' },
    { kind: 'delivery-food', factories: [createDeliveryFood], prefix: 'food' },
    { kind: 'factory', factories: [createFactory, createSmallFactory], prefix: 'factory' },
    { kind: 'tree', factories: [createTree, createPine], prefix: 'tree' },
  ];
  const placements = [];
  let serial = 1;

  for (const center of clusterCenters) {
    for (let index = 0; index < center.size; index += 1) {
      let candidate = null;
      for (let attempt = 0; attempt < 80; attempt += 1) {
        const spread = 8 + random() * 14;
        const angle = random() * Math.PI * 2;
        candidate = {
          latitude: THREE.MathUtils.clamp(
            center.latitude + Math.sin(angle) * spread,
            -58,
            58,
          ),
          longitude: center.longitude + Math.cos(angle) * spread * 1.45,
        };
        candidate.longitude = ((candidate.longitude + 180) % 360 + 360) % 360 - 180;
        if (placements.every((existing) => angularDistance(existing, candidate) >= 7)) break;
        candidate = null;
      }
      if (!candidate) continue;

      const kindIndex = (index + serial + Math.floor(random() * kinds.length)) % kinds.length;
      const kind = kinds[kindIndex];
      const factoryIndex = Math.floor(random() * kind.factories.length);
      const factory = kind.factories[factoryIndex];
      placements.push({
        name: `${kind.prefix}-${String(serial).padStart(2, '0')}`,
        kind: kind.kind,
        latitude: candidate.latitude,
        longitude: candidate.longitude,
        createModel: factory,
        scale: 1.12 + random() * 0.12,
        rotation: random() * Math.PI * 2,
        shade: random(),
      });
      serial += 1;
    }
  }

  const emptyRegionCandidates = [
    { latitude: 6, longitude: 126 },
    { latitude: 48, longitude: -8 },
    { latitude: -18, longitude: 82 },
    { latitude: 24, longitude: 168 },
    { latitude: -52, longitude: 18 },
  ];
  for (const candidate of emptyRegionCandidates) {
    if (placements.every((existing) => angularDistance(existing, candidate) >= 9)) {
      const kind = kinds[Math.floor(random() * kinds.length)];
      placements.push({
        name: `${kind.prefix}-${String(serial).padStart(2, '0')}`,
        kind: kind.kind,
        latitude: candidate.latitude + (random() - 0.5) * 5,
        longitude: candidate.longitude + (random() - 0.5) * 5,
        createModel: kind.factories[Math.floor(random() * kind.factories.length)],
        scale: 1.12 + random() * 0.12,
        rotation: random() * Math.PI * 2,
        shade: random(),
      });
      serial += 1;
    }
  }

  return placements;
}

const placements = createPlacements();

// Longitude 0 faces the initial camera, and latitude 0 lies on the equator.
export function getPositionFromLatLon(latitude, longitude, radius = EARTH_RADIUS) {
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    !Number.isFinite(radius) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180 ||
    radius < 0
  ) {
    throw new RangeError('위도, 경도 또는 반지름 값이 유효하지 않습니다.');
  }

  const latitudeRadians = THREE.MathUtils.degToRad(latitude);
  const longitudeRadians = THREE.MathUtils.degToRad(longitude);
  const latitudeRadius = radius * Math.cos(latitudeRadians);

  return new THREE.Vector3(
    latitudeRadius * Math.sin(longitudeRadians),
    radius * Math.sin(latitudeRadians),
    latitudeRadius * Math.cos(longitudeRadians),
  );
}

export function createEnvironmentObjects() {
  const objects = new THREE.Group();
  objects.name = 'EnvironmentalObjects';

  for (const placement of placements) {
    const position = getPositionFromLatLon(
      placement.latitude,
      placement.longitude,
      OBJECT_SURFACE_RADIUS,
    );
    const normal = position.clone().normalize();
    const anchor = new THREE.Group();
    anchor.name = placement.name;
    anchor.userData = {
      kind: placement.kind,
      latitude: placement.latitude,
      longitude: placement.longitude,
    };
    anchor.position.copy(position);
    anchor.quaternion.setFromUnitVectors(LOCAL_UP, normal);

    // Keep each primitive model behind this factory boundary for a future GLB loader.
    const model = placement.createModel();
    model.name = `${placement.name}-model`;
    model.scale.setScalar(placement.scale);
    model.rotation.y = placement.rotation;
    anchor.add(model);
    objects.add(anchor);
  }

  return objects;
}

export function disposeEnvironmentObjects(objects) {
  objects.traverse((object) => {
    if (!object.isMesh) return;

    object.geometry.dispose();
    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of materials) material.dispose();
  });
}
