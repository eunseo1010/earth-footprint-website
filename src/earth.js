import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createEnvironmentObjects } from './objects.js';
import { createCarbonController } from './carbon.js';

function drawSmoothLandmass(context, points, width, height) {
  const scaledPoints = points.map(([x, y]) => ({
    x: x * width,
    y: y * height,
  }));
  const midpoint = (a, b) => ({
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  });
  const firstPoint = midpoint(
    scaledPoints[scaledPoints.length - 1],
    scaledPoints[0],
  );

  context.beginPath();
  context.moveTo(firstPoint.x, firstPoint.y);
  for (let index = 0; index < scaledPoints.length; index += 1) {
    const point = scaledPoints[index];
    const nextPoint = scaledPoints[(index + 1) % scaledPoints.length];
    const nextMidpoint = midpoint(point, nextPoint);
    context.quadraticCurveTo(point.x, point.y, nextMidpoint.x, nextMidpoint.y);
  }
  context.closePath();
}

function blendLandRegion(context, width, height, region) {
  const centerX = region.x * width;
  const centerY = region.y * height;
  const radius = region.radius * width;
  const gradient = context.createRadialGradient(
    centerX,
    centerY,
    0,
    centerX,
    centerY,
    radius,
  );
  gradient.addColorStop(0, `${region.color}d9`);
  gradient.addColorStop(0.58, `${region.color}88`);
  gradient.addColorStop(1, `${region.color}00`);
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
}

function createStylizedEarthTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('지구 기본 텍스처를 만들 수 없습니다.');
  }

  const oceanGradient = context.createLinearGradient(0, 0, 0, canvas.height);
  oceanGradient.addColorStop(0, '#173f66');
  oceanGradient.addColorStop(0.28, '#17628e');
  oceanGradient.addColorStop(0.52, '#176f94');
  oceanGradient.addColorStop(0.76, '#155d85');
  oceanGradient.addColorStop(1, '#173f66');
  context.fillStyle = oceanGradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const continents = [
    [[0.075, 0.265], [0.105, 0.205], [0.16, 0.16], [0.205, 0.17], [0.235, 0.205], [0.285, 0.215], [0.275, 0.255], [0.245, 0.282], [0.265, 0.32], [0.235, 0.365], [0.22, 0.425], [0.185, 0.45], [0.158, 0.402], [0.135, 0.355], [0.095, 0.335]],
    [[0.235, 0.455], [0.27, 0.465], [0.31, 0.51], [0.322, 0.565], [0.302, 0.625], [0.292, 0.69], [0.268, 0.77], [0.245, 0.735], [0.227, 0.675], [0.215, 0.605], [0.205, 0.54]],
    [[0.405, 0.22], [0.435, 0.185], [0.485, 0.17], [0.525, 0.19], [0.56, 0.17], [0.6, 0.195], [0.635, 0.185], [0.67, 0.205], [0.715, 0.20], [0.765, 0.235], [0.79, 0.275], [0.765, 0.31], [0.73, 0.32], [0.715, 0.365], [0.675, 0.355], [0.645, 0.395], [0.605, 0.37], [0.57, 0.405], [0.535, 0.375], [0.49, 0.39], [0.46, 0.36], [0.425, 0.365], [0.4, 0.325], [0.415, 0.285]],
    [[0.445, 0.405], [0.485, 0.39], [0.53, 0.415], [0.56, 0.46], [0.57, 0.52], [0.55, 0.59], [0.535, 0.66], [0.505, 0.725], [0.48, 0.68], [0.465, 0.615], [0.442, 0.55], [0.43, 0.48]],
    [[0.292, 0.135], [0.33, 0.115], [0.365, 0.13], [0.38, 0.17], [0.36, 0.215], [0.33, 0.23], [0.30, 0.205]],
    [[0.78, 0.61], [0.82, 0.585], [0.865, 0.60], [0.905, 0.64], [0.915, 0.69], [0.89, 0.73], [0.85, 0.745], [0.81, 0.72], [0.78, 0.675]],
    [[0.12, 0.91], [0.20, 0.89], [0.31, 0.905], [0.42, 0.89], [0.54, 0.905], [0.66, 0.89], [0.78, 0.905], [0.88, 0.89], [0.94, 0.92], [0.88, 0.955], [0.75, 0.97], [0.61, 0.955], [0.48, 0.97], [0.34, 0.955], [0.22, 0.97], [0.13, 0.95]],
  ];

  const landRegions = [
    { x: 0.17, y: 0.28, radius: 0.13, color: '#315f48' },
    { x: 0.22, y: 0.36, radius: 0.09, color: '#76965c' },
    { x: 0.29, y: 0.58, radius: 0.1, color: '#78965b' },
    { x: 0.27, y: 0.67, radius: 0.07, color: '#a89262' },
    { x: 0.48, y: 0.28, radius: 0.12, color: '#71965d' },
    { x: 0.65, y: 0.27, radius: 0.15, color: '#829e62' },
    { x: 0.72, y: 0.3, radius: 0.1, color: '#a18e5d' },
    { x: 0.51, y: 0.49, radius: 0.09, color: '#b59a68' },
    { x: 0.52, y: 0.63, radius: 0.08, color: '#718d52' },
    { x: 0.85, y: 0.66, radius: 0.09, color: '#b09a68' },
  ];

  for (let index = 0; index < continents.length; index += 1) {
    drawSmoothLandmass(context, continents[index], canvas.width, canvas.height);
    context.fillStyle = '#4d865b';
    context.fill();
    context.save();
    context.clip();
    for (const region of landRegions) {
      blendLandRegion(context, canvas.width, canvas.height, region);
    }

    if (index === continents.length - 1) {
      const ice = context.createLinearGradient(0, canvas.height * 0.88, 0, canvas.height);
      ice.addColorStop(0, 'rgba(190, 220, 226, 0)');
      ice.addColorStop(0.42, 'rgba(190, 220, 226, 0.52)');
      ice.addColorStop(1, 'rgba(229, 239, 235, 0.88)');
      context.fillStyle = ice;
      context.fillRect(0, 0, canvas.width, canvas.height);
    } else if (index === 4) {
      const polarTint = context.createRadialGradient(
        canvas.width * 0.34,
        canvas.height * 0.18,
        0,
        canvas.width * 0.34,
        canvas.height * 0.18,
        canvas.width * 0.055,
      );
      polarTint.addColorStop(0, 'rgba(207, 228, 230, 0.78)');
      polarTint.addColorStop(1, 'rgba(207, 228, 230, 0)');
      context.fillStyle = polarTint;
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createCloudTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('구름 텍스처를 만들 수 없습니다.');
  }

  const patches = [
    [0.08, 0.29, 0.105, 0.028, -0.3],
    [0.22, 0.62, 0.09, 0.023, 0.15],
    [0.36, 0.37, 0.12, 0.025, -0.12],
    [0.49, 0.72, 0.1, 0.024, 0.22],
    [0.62, 0.3, 0.13, 0.03, -0.2],
    [0.76, 0.56, 0.105, 0.024, 0.1],
    [0.91, 0.38, 0.09, 0.022, -0.18],
  ];

  for (const [xRatio, yRatio, widthRatio, heightRatio, angle] of patches) {
    const x = xRatio * canvas.width;
    const y = yRatio * canvas.height;
    const width = widthRatio * canvas.width;
    const height = heightRatio * canvas.height;
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.scale(width, height);
    const cloud = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    cloud.addColorStop(0, 'rgba(250, 253, 255, 0.48)');
    cloud.addColorStop(0.48, 'rgba(236, 243, 247, 0.28)');
    cloud.addColorStop(1, 'rgba(226, 235, 241, 0)');
    context.fillStyle = cloud;
    context.beginPath();
    context.arc(0, 0, 1, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  return new THREE.CanvasTexture(canvas);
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

function createNaturalClouds(cloudGeometry) {
  const random = mulberry32(509214);
  const cloudRoot = new THREE.Group();
  cloudRoot.name = 'NaturalCloudLayer';
  const cloudCenters = [
    [42, -62, 0.52], [24, 18, 0.72], [-18, 52, 0.62],
    [8, -118, 0.64], [-38, -28, 0.74], [55, 138, 0.48],
  ];

  for (let clusterIndex = 0; clusterIndex < cloudCenters.length; clusterIndex += 1) {
    const [baseLat, baseLon, opacity] = cloudCenters[clusterIndex];
    const cluster = new THREE.Group();
    cluster.name = `cloud-cluster-${clusterIndex + 1}`;
    const puffCount = 5 + Math.floor(random() * 4);

    for (let puffIndex = 0; puffIndex < puffCount; puffIndex += 1) {
      const spreadLat = (random() - 0.5) * 18;
      const spreadLon = (random() - 0.5) * 28;
      const latitude = baseLat + spreadLat;
      const longitude = baseLon + spreadLon;
      const position = (() => {
        const lat = THREE.MathUtils.degToRad(latitude);
        const lon = THREE.MathUtils.degToRad(longitude);
        const radius = 1.018;
        const latitudeRadius = radius * Math.cos(lat);
        return new THREE.Vector3(
          latitudeRadius * Math.sin(lon),
          radius * Math.sin(lat),
          latitudeRadius * Math.cos(lon),
        );
      })();
      const normal = position.clone().normalize();
      const puff = new THREE.Mesh(
        cloudGeometry,
        new THREE.MeshStandardMaterial({
          color: random() > 0.68 ? '#d8e3ea' : '#f7fafc',
          transparent: true,
          opacity: opacity * (0.38 + random() * 0.3),
          roughness: 1,
          depthWrite: false,
        }),
      );
      puff.name = `cloud-puff-${puffIndex + 1}`;
      puff.position.copy(position);
      puff.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      const width = 0.04 + random() * 0.055;
      const height = 0.014 + random() * 0.014;
      puff.scale.set(width, height, width * (0.8 + random() * 0.8));
      cluster.add(puff);
    }
    cloudRoot.add(cluster);
  }
  return cloudRoot;
}

export function createEarth(
  container,
  onObjectSelection = () => {},
  onObjectHover = () => {},
) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#030914');
  const earthGroup = new THREE.Group();
  earthGroup.name = 'EarthRoot';
  scene.add(earthGroup);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 4.4);

  const renderer = new THREE.WebGLRenderer({
    antialias: !window.matchMedia('(pointer: coarse)').matches,
    alpha: false,
  });
  const pixelRatio = Math.min(window.devicePixelRatio, 1.5);
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  const render = () => renderer.render(scene, camera);

  scene.add(new THREE.AmbientLight(0x9bb8d7, 1.25));

  const sunlight = new THREE.DirectionalLight(0xffffff, 3.2);
  sunlight.position.set(-3, 2, 4);
  scene.add(sunlight);

  const earthMaterial = new THREE.MeshStandardMaterial({
    map: createStylizedEarthTexture(),
    roughness: 0.92,
    metalness: 0,
  });
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1, 96, 96),
    earthMaterial,
  );
  earthGroup.add(earth);

  const cloudMaterial = new THREE.MeshStandardMaterial({
    map: createCloudTexture(),
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    roughness: 1,
  });
  const clouds = new THREE.Mesh(
    new THREE.SphereGeometry(1.012, 96, 96),
    cloudMaterial,
  );
  earthGroup.add(clouds);
  const cloudPuffGeometry = new THREE.SphereGeometry(1, 16, 10);
  const cloudPuffs = createNaturalClouds(cloudPuffGeometry);
  earthGroup.add(cloudPuffs);

  const atmosphereMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPollution: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;

        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -viewPosition.xyz;
          gl_Position = projectionMatrix * viewPosition;
        }
      `,
      fragmentShader: `
        uniform float uPollution;
        varying vec3 vNormal;
        varying vec3 vViewPosition;

        void main() {
          float rim = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewPosition)), 0.0), 2.4);
          float pollution = smoothstep(0.12, 1.0, uPollution);
          vec3 cleanAtmosphere = vec3(0.16, 0.48, 0.88);
          vec3 hazyAtmosphere = vec3(0.38, 0.36, 0.29);
          vec3 damagedAtmosphere = vec3(0.28, 0.16, 0.14);
          vec3 atmosphereColor = mix(
            mix(cleanAtmosphere, hazyAtmosphere, smoothstep(0.12, 0.62, pollution)),
            damagedAtmosphere,
            smoothstep(0.58, 1.0, pollution)
          );
          float haze = mix(0.5, 0.86, pollution);
          gl_FragColor = vec4(atmosphereColor, rim * haze);
        }
      `,
      blending: THREE.NormalBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.075, 96, 96),
    atmosphereMaterial,
  );
  earthGroup.add(atmosphere);

  const environmentObjects = createEnvironmentObjects();
  earthGroup.add(environmentObjects);
  const clickableMeshes = [];
  const anchorsByMesh = new WeakMap();
  for (const anchor of environmentObjects.children) {
    anchor.traverse((object) => {
      if (!object.isMesh) return;
      clickableMeshes.push(object);
      anchorsByMesh.set(object, anchor);
    });
  }

  const carbonController = createCarbonController({
    earthGroup,
    earthMaterial,
    atmosphereMaterial,
    cloudMaterial,
    cloudPuffs,
    environmentObjects,
    render,
  });

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0, 0);
  controls.enablePan = false;
  controls.enableRotate = true;
  controls.enableZoom = true;
  controls.enableDamping = false;
  controls.minDistance = 3.5;
  controls.maxDistance = 24;
  controls.addEventListener('change', render);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pressedPointer = null;
  let selectedAnchor = null;
  let selectedHighlight = null;
  let pendingHover = null;
  let hoverFrame = 0;

  function getObjectAt(clientX, clientY) {
    const bounds = renderer.domElement.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) return null;

    pointer.set(
      ((clientX - bounds.left) / bounds.width) * 2 - 1,
      -((clientY - bounds.top) / bounds.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);

    const objectHit = raycaster
      .intersectObjects(clickableMeshes, false)
      .find((intersection) => anchorsByMesh.has(intersection.object));
    if (!objectHit) return null;

    const earthHit = raycaster.intersectObject(earth, false)[0];
    if (earthHit && earthHit.distance < objectHit.distance) return null;

    return anchorsByMesh.get(objectHit.object) ?? null;
  }

  function clearSelection(notify = true, shouldRender = true) {
    const hadSelection = selectedAnchor !== null;
    if (selectedHighlight) {
      selectedHighlight.removeFromParent();
      selectedHighlight.geometry.dispose();
      selectedHighlight.material.dispose();
      selectedHighlight = null;
    }
    selectedAnchor = null;
    if (shouldRender && hadSelection) render();
    if (notify) onObjectSelection(null);
  }

  function selectAnchor(anchor) {
    if (selectedAnchor === anchor) return;
    clearSelection(false, false);
    selectedAnchor = anchor;
    selectedHighlight = new THREE.Mesh(
      new THREE.TorusGeometry(0.19, 0.01, 8, 48),
      new THREE.MeshBasicMaterial({
        color: '#c4ff68',
        transparent: true,
        opacity: 0.98,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    selectedHighlight.name = 'SelectedObjectHighlight';
    selectedHighlight.rotation.x = Math.PI / 2;
    selectedHighlight.position.y = 0.05;
    selectedHighlight.renderOrder = 10;
    anchor.add(selectedHighlight);
    render();

    onObjectSelection({
      name: anchor.name,
      kind: anchor.userData.kind,
    });
  }

  function updateHover(clientX, clientY) {
    const anchor = getObjectAt(clientX, clientY);
    renderer.domElement.style.cursor = anchor ? 'pointer' : '';
    onObjectHover(
      anchor
        ? { name: anchor.name, kind: anchor.userData.kind }
        : null,
      { x: clientX, y: clientY },
    );
  }

  function cancelPendingHover() {
    pendingHover = null;
    if (hoverFrame) {
      window.cancelAnimationFrame(hoverFrame);
      hoverFrame = 0;
    }
  }

  const onPointerDown = (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    cancelPendingHover();
    onObjectHover(null);
    pressedPointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
  };

  const onPointerUp = (event) => {
    if (!pressedPointer || pressedPointer.id !== event.pointerId) return;
    const start = pressedPointer;
    pressedPointer = null;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6) return;

    const anchor = getObjectAt(event.clientX, event.clientY);
    if (anchor) selectAnchor(anchor);
    else clearSelection();
    renderer.domElement.style.cursor = anchor ? 'pointer' : '';
  };

  const onPointerMove = (event) => {
    if (event.pointerType !== 'mouse') return;
    if (event.buttons !== 0) {
      cancelPendingHover();
      onObjectHover(null);
      return;
    }

    pendingHover = { x: event.clientX, y: event.clientY };
    if (hoverFrame) return;
    hoverFrame = window.requestAnimationFrame(() => {
      hoverFrame = 0;
      const position = pendingHover;
      pendingHover = null;
      if (position) updateHover(position.x, position.y);
    });
  };

  const onPointerLeave = () => {
    cancelPendingHover();
    onObjectHover(null);
    renderer.domElement.style.cursor = '';
  };

  const onWheel = () => {
    cancelPendingHover();
    onObjectHover(null);
  };

  const onPointerCancel = () => {
    pressedPointer = null;
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerleave', onPointerLeave);
  renderer.domElement.addEventListener('pointercancel', onPointerCancel);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: true });

  let hasInitialSize = false;
  const resize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) return;

    camera.aspect = width / height;
    const horizontalHalfFov = Math.atan(
      Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect,
    );
    controls.minDistance = Math.max(
      3.5,
      1.075 / (Math.sin(horizontalHalfFov) * 0.95),
    );

    if (!hasInitialSize) {
      camera.position.set(
        0,
        0,
        Math.max(4.4, 1 / Math.sin(horizontalHalfFov * 0.82)),
      );
      hasInitialSize = true;
    } else {
      const currentDistance = camera.position.distanceTo(controls.target);
      if (currentDistance < controls.minDistance) {
        const viewDirection = camera.position
          .clone()
          .sub(controls.target)
          .normalize();
        camera.position
          .copy(controls.target)
          .addScaledVector(viewDirection, controls.minDistance);
      }
    }

    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    renderer.setPixelRatio(pixelRatio);
    controls.update();
    render();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  return {
    updateCarbonScore: carbonController.updateCarbonScore,
    clearSelection,
    dispose() {
      resizeObserver.disconnect();
      controls.dispose();
      if (hoverFrame) window.cancelAnimationFrame(hoverFrame);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('pointercancel', onPointerCancel);
      renderer.domElement.removeEventListener('wheel', onWheel);
      clearSelection(false, false);
      carbonController.dispose();
      const disposedGeometries = new Set();
      const disposedMaterials = new Set();
      earthGroup.traverse((object) => {
        if (!object.isMesh) return;
        if (object === earth || object === clouds || object === atmosphere) return;
        if (!disposedGeometries.has(object.geometry)) {
          object.geometry.dispose();
          disposedGeometries.add(object.geometry);
        }
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        for (const material of materials) {
          if (disposedMaterials.has(material)) continue;
          material.dispose();
          disposedMaterials.add(material);
        }
      });
      earth.geometry.dispose();
      earthMaterial.map?.dispose();
      earthMaterial.dispose();
      clouds.geometry.dispose();
      cloudMaterial.map?.dispose();
      cloudMaterial.dispose();
      atmosphere.geometry.dispose();
      atmosphereMaterial.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
