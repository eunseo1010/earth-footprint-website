import * as THREE from 'three';

const clamp01 = (value) => THREE.MathUtils.clamp(value, 0, 1);
const POLLUTED_CLOUD_COLOR = new THREE.Color('#777b80');
const POLLUTED_PUFF_COLOR = new THREE.Color('#62666b');
const POLLUTED_SMOKE_COLOR = new THREE.Color('#51463f');
const WITHERED_LEAF_COLOR = new THREE.Color('#795238');

function createRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function configureLandStress(earthMaterial) {
  const landStress = { value: 0 };
  const oceanStress = { value: 0 };
  earthMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uLandStress = landStress;
    shader.uniforms.uOceanStress = oceanStress;
    shader.fragmentShader = shader.fragmentShader.replace(
      'void main() {',
      `
      float carbonHash(vec2 point) {
        return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453);
      }

      vec2 carbonHash2(vec2 point) {
        return vec2(
          carbonHash(point),
          carbonHash(point + vec2(19.19, 7.17))
        );
      }

      float carbonNoise(vec2 point) {
        vec2 cell = floor(point);
        vec2 local = fract(point);
        local = local * local * (3.0 - 2.0 * local);
        return mix(
          mix(carbonHash(cell), carbonHash(cell + vec2(1.0, 0.0)), local.x),
          mix(carbonHash(cell + vec2(0.0, 1.0)), carbonHash(cell + vec2(1.0, 1.0)), local.x),
          local.y
        );
      }

      float carbonFbm(vec2 point) {
        float value = 0.0;
        float amplitude = 0.5;
        for (int octave = 0; octave < 4; octave++) {
          value += carbonNoise(point) * amplitude;
          point *= 2.03;
          amplitude *= 0.5;
        }
        return value;
      }

      float carbonCellEdge(vec2 point) {
        vec2 cell = floor(point);
        vec2 local = fract(point);
        float nearest = 10.0;
        float secondNearest = 10.0;
        for (int y = -1; y <= 1; y++) {
          for (int x = -1; x <= 1; x++) {
            vec2 offset = vec2(float(x), float(y));
            vec2 feature = carbonHash2(cell + offset);
            float distanceToFeature = length(offset + feature - local);
            if (distanceToFeature < nearest) {
              secondNearest = nearest;
              nearest = distanceToFeature;
            } else if (distanceToFeature < secondNearest) {
              secondNearest = distanceToFeature;
            }
          }
        }
        return secondNearest - nearest;
      }

      void main() {
      `,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      float greenDominance = diffuseColor.g - max(diffuseColor.r, diffuseColor.b);
      float greenMask = smoothstep(0.008, 0.07, greenDominance);
      float warmLandMask = smoothstep(0.025, 0.12, diffuseColor.r - diffuseColor.b * 0.9);
      float oceanMask = smoothstep(0.015, 0.08, diffuseColor.b - max(diffuseColor.r, diffuseColor.g));
      float regionalNoise = carbonFbm(vMapUv * vec2(5.0, 2.8));
      float dryRegion = smoothstep(0.25, 0.72, regionalNoise + uLandStress * 0.23);
      vec3 dryLand = mix(vec3(0.48, 0.43, 0.25), vec3(0.43, 0.28, 0.15), regionalNoise);
      float vegetationStress = greenMask * uLandStress * mix(0.08, 0.94, dryRegion);
      diffuseColor.rgb = mix(diffuseColor.rgb, dryLand, vegetationStress * 0.9);
      diffuseColor.rgb = mix(diffuseColor.rgb, dryLand * 0.88, warmLandMask * uLandStress * dryRegion * 0.32);

      if (uLandStress > 0.62) {
        float crackIntensity = smoothstep(0.62, 0.95, uLandStress) * greenMask * dryRegion;
        float crackLines = 1.0 - smoothstep(0.012, 0.036, carbonCellEdge(vMapUv * vec2(88.0, 44.0)));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.12, 0.085), crackLines * crackIntensity * 0.82);
      }

      float waterNoise = carbonFbm(vMapUv * vec2(10.0, 5.5) + vec2(7.3, 11.6));
      float murkRegion = smoothstep(0.28, 0.76, waterNoise + uOceanStress * 0.16);
      float pollutedWater = oceanMask * uOceanStress * (0.14 + murkRegion * 0.58) * 0.72;
      vec3 murkySea = mix(vec3(0.14, 0.29, 0.29), vec3(0.24, 0.25, 0.18), waterNoise);
      diffuseColor.rgb = mix(diffuseColor.rgb, murkySea, pollutedWater);

      float dirtNoise = carbonNoise(vMapUv * vec2(58.0, 29.0) + vec2(13.2, 6.4));
      float dirtSpots = smoothstep(0.72, 0.9, dirtNoise);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.21, 0.25, 0.21), dirtSpots * oceanMask * uOceanStress * 0.28);`,
    );
    shader.fragmentShader = `uniform float uLandStress;\nuniform float uOceanStress;\n${shader.fragmentShader}`;
  };
  earthMaterial.customProgramCacheKey = () => 'carbon-land-stress-v3';
  return { landStress, oceanStress };
}

function activationAt(severity, threshold) {
  return clamp01((severity - threshold) / (1 - threshold));
}

export function createCarbonController({
  earthGroup,
  earthMaterial,
  atmosphereMaterial,
  cloudMaterial,
  cloudPuffs,
  environmentObjects,
  render,
}) {
  const { landStress, oceanStress } = configureLandStress(earthMaterial);
  const smokeGeometry = new THREE.SphereGeometry(1, 10, 8);
  const carbonParticles = [];
  const factorySmokeMeshes = [];
  const cloudPuffMeshes = [];
  const leafMeshes = [];
  const foodWaste = [];
  const generatedGroups = [];
  const particleMaterials = [];
  const debrisRandom = createRandom(72831);
  const scalableModels = [];
  const cleanCloudColor = cloudMaterial.color.clone();

  cloudPuffs.traverse((object) => {
    if (!object.isMesh) return;
    object.material = object.material.clone();
    cloudPuffMeshes.push({
      mesh: object,
      baseColor: object.material.color.clone(),
      baseOpacity: object.material.opacity,
    });
  });

  function addParticle(parent, position, scale, options) {
    const material = new THREE.MeshStandardMaterial({
      color: options.color,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      roughness: 1,
    });
    const mesh = new THREE.Mesh(smokeGeometry, material);
    mesh.position.copy(position);
    mesh.scale.copy(scale);
    mesh.visible = false;
    parent.add(mesh);
    carbonParticles.push({
      mesh,
      material,
      baseScale: scale.clone(),
      baseColor: new THREE.Color(options.color),
      pollutedColor: new THREE.Color(options.pollutedColor ?? '#554b43'),
      threshold: options.threshold,
      maxOpacity: options.maxOpacity,
    });
    particleMaterials.push(material);
    return mesh;
  }

  function addVehicleExhaust(model) {
    const exhaust = new THREE.Group();
    exhaust.name = 'carbon-exhaust';
    model.add(exhaust);
    generatedGroups.push(exhaust);

    for (let index = 0; index < 5; index += 1) {
      const size = 0.014 + index * 0.003;
      addParticle(
        exhaust,
        new THREE.Vector3(-0.13 - index * 0.035, 0.065 + index * 0.035, (index % 2 ? 1 : -1) * 0.018),
        new THREE.Vector3(size * 1.3, size, size),
        {
          color: '#aeb8bf',
          pollutedColor: '#40454a',
          threshold: 0.04 + index * 0.13,
          maxOpacity: 0.48,
        },
      );
    }
  }

  function addFactorySmoke(model) {
    const chimneys = [];
    model.traverse((object) => {
      if (!object.isMesh) return;
      if (object.name === 'factory-chimney') chimneys.push(object.position.clone());
      if (object.name === 'factory-smoke') {
        object.material = object.material.clone();
        object.material.transparent = true;
        object.material.depthWrite = false;
        factorySmokeMeshes.push({
          mesh: object,
          baseScale: object.scale.clone(),
          baseColor: object.material.color.clone(),
        });
      }
    });

    const smoke = new THREE.Group();
    smoke.name = 'carbon-factory-smoke';
    model.add(smoke);
    generatedGroups.push(smoke);
    for (const chimney of chimneys) {
      for (let index = 0; index < 5; index += 1) {
        const size = 0.012 + index * 0.003;
        addParticle(
          smoke,
          new THREE.Vector3(
            chimney.x + (index % 2 ? 0.008 : -0.008),
            chimney.y + 0.085 + index * 0.042,
            chimney.z,
          ),
          new THREE.Vector3(size, size * 1.1, size),
          {
            color: '#92989b',
            pollutedColor: '#4b4540',
            threshold: 0.08 + index * 0.16,
            maxOpacity: 0.55,
          },
        );
      }
    }
  }

  function addPackagingWaste(model) {
    const wasteItems = [];
    const positions = [
      [-0.13, 0.008, 0.02],
      [0.12, 0.009, -0.06],
      [-0.02, 0.009, 0.13],
      [0.13, 0.009, 0.1],
    ];
    const colors = ['#d9d4c8', '#bfc9c7', '#e3b967', '#8fa8a7'];

    positions.forEach((position, index) => {
      const material = new THREE.MeshStandardMaterial({
        color: colors[index],
        roughness: 0.88,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const wrapper = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material);
      wrapper.name = 'disposable-waste';
      wrapper.position.set(...position);
      wrapper.rotation.set(
        (debrisRandom() - 0.5) * 0.25,
        debrisRandom() * Math.PI,
        (debrisRandom() - 0.5) * 0.25,
      );
      wrapper.scale.set(0.035 + debrisRandom() * 0.02, 0.004, 0.026 + debrisRandom() * 0.018);
      wrapper.visible = false;
      model.add(wrapper);
      wasteItems.push({
        mesh: wrapper,
        material,
        threshold: (index + 1) / positions.length,
      });
    });
    foodWaste.push(...wasteItems);
  }

  for (const anchor of environmentObjects.children) {
    const model = anchor.children.find((child) => child.isGroup);
    if (!model) continue;

    if (
      anchor.userData.kind === 'car' ||
      anchor.userData.kind === 'factory' ||
      anchor.userData.kind === 'delivery-food'
    ) {
      scalableModels.push({
        model,
        baseScale: model.scale.clone(),
      });
    }

    if (anchor.userData.kind === 'car') {
      addVehicleExhaust(model);
    } else if (anchor.userData.kind === 'factory') {
      addFactorySmoke(model);
    } else if (anchor.userData.kind === 'delivery-food') {
      addPackagingWaste(model);
    } else if (anchor.userData.kind === 'tree') {
      model.traverse((object) => {
        if (!object.isMesh || !/^(tree|pine)-canopy/.test(object.name)) return;
        object.material = object.material.clone();
        leafMeshes.push({
          mesh: object,
          material: object.material,
          baseScale: object.scale.clone(),
          baseColor: object.material.color.clone(),
        });
      });
    }
  }

  const random = createRandom(92814);
  const dust = new THREE.Group();
  dust.name = 'CarbonDust';
  earthGroup.add(dust);
  generatedGroups.push(dust);
  for (let index = 0; index < 96; index += 1) {
    const latitude = Math.asin(random() * 2 - 1);
    const longitude = random() * Math.PI * 2;
    const radius = 1.09 + random() * 0.17;
    const cosLatitude = Math.cos(latitude);
    const position = new THREE.Vector3(
      radius * cosLatitude * Math.sin(longitude),
      radius * Math.sin(latitude),
      radius * cosLatitude * Math.cos(longitude),
    );
    const size = 0.004 + random() * 0.009;
    addParticle(
      dust,
      position,
      new THREE.Vector3(size, size * (0.65 + random() * 1.2), size),
      {
        color: random() > 0.5 ? '#a9a7a0' : '#9a7958',
        pollutedColor: '#4c4540',
        threshold: 0.08 + random() * 0.78,
        maxOpacity: 0.52,
      },
    );
  }

  function applyCarbonState(severity) {
    const pollution = severity * severity * (3 - 2 * severity);
    landStress.value = pollution;
    oceanStress.value = pollution;
    atmosphereMaterial.uniforms.uPollution.value = pollution;

    const scaleFactor = 1 + severity * 0.1;
    for (const object of scalableModels) {
      object.model.scale.copy(object.baseScale).multiplyScalar(scaleFactor);
    }

    cloudMaterial.color
      .copy(cleanCloudColor)
      .lerp(POLLUTED_CLOUD_COLOR, pollution * 0.92);
    cloudMaterial.opacity = 0.35 + pollution * 0.22;
    for (const cloud of cloudPuffMeshes) {
      cloud.mesh.material.color
        .copy(cloud.baseColor)
        .lerp(POLLUTED_PUFF_COLOR, pollution * 0.9);
      cloud.mesh.material.opacity =
        cloud.baseOpacity * (1 + pollution * 0.28);
    }

    for (const particle of carbonParticles) {
      const activation = activationAt(pollution, particle.threshold);
      particle.mesh.visible = activation > 0;
      particle.material.opacity =
        particle.maxOpacity * activation * (0.45 + pollution * 0.55);
      particle.material.color.copy(particle.baseColor).lerp(particle.pollutedColor, pollution);
      particle.mesh.scale
        .copy(particle.baseScale)
        .multiplyScalar(0.72 + activation * 0.68 + pollution * 0.7);
    }

    for (const smoke of factorySmokeMeshes) {
      smoke.mesh.material.opacity = 0.06 + pollution * 0.66;
      smoke.mesh.material.color
        .copy(smoke.baseColor)
        .lerp(POLLUTED_SMOKE_COLOR, pollution);
      smoke.mesh.scale
        .copy(smoke.baseScale)
        .multiplyScalar(1 + pollution * 1.8);
    }

    for (const leaf of leafMeshes) {
      leaf.mesh.scale
        .copy(leaf.baseScale)
        .multiplyScalar(1 - pollution * 0.9);
      leaf.material.color
        .copy(leaf.baseColor)
        .lerp(WITHERED_LEAF_COLOR, pollution);
      leaf.material.transparent = pollution > 0;
      leaf.material.opacity = 1 - pollution * 0.72;
    }

    for (const waste of foodWaste) {
      const activation = activationAt(pollution, waste.threshold);
      waste.mesh.visible = activation > 0;
      waste.material.opacity = 0.82 * activation;
    }

    render();
  }

  function updateCarbonScore(score) {
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      throw new RangeError('탄소 점수는 0에서 100 사이여야 합니다.');
    }

    applyCarbonState(score / 100);
  }

  function dispose() {
    for (const group of generatedGroups) group.removeFromParent();
    for (const material of particleMaterials) material.dispose();
    smokeGeometry.dispose();
  }

  return { updateCarbonScore, dispose };
}
