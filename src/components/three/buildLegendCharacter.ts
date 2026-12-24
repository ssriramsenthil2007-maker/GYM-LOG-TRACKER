import * as THREE from 'three';
import { LEGEND_RANKS, LegendRankId } from '../../utils/rpgSystem';

export interface BuiltLegendCharacter {
  root: THREE.Group;
  pedestal: THREE.Group;
  auraGroup: THREE.Group;
  update: (elapsed: number, paused?: boolean) => void;
  dispose: () => void;
}

interface Limbs {
  body: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  cape?: THREE.Mesh;
  leftWing?: THREE.Group;
  rightWing?: THREE.Group;
  halo?: THREE.Group;
  extraRings: THREE.Mesh[];
  shards: THREE.Mesh[];
  rightWeapon?: THREE.Group;
  leftWeapon?: THREE.Group;
  shockRing?: THREE.Mesh;
  lightPillar?: THREE.Mesh;
}

function makeDumbbell(accentHex: string): THREE.Group {
  const g = new THREE.Group();
  const handleMat = new THREE.MeshStandardMaterial({
    color: 0x9aa4b2,
    metalness: 0.85,
    roughness: 0.25,
  });
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0x1e2228,
    metalness: 0.55,
    roughness: 0.48,
  });
  const ringMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 12), handleMat);
  bar.rotation.z = Math.PI / 2;
  bar.castShadow = true;
  g.add(bar);

  [-0.14, 0.14].forEach((x) => {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16), plateMat);
    plate.rotation.z = Math.PI / 2;
    plate.position.x = x;
    plate.castShadow = true;
    g.add(plate);

    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.008, 8, 16), ringMat);
    trim.rotation.y = Math.PI / 2;
    trim.position.x = x + (x < 0 ? -0.031 : 0.031);
    g.add(trim);
  });
  return g;
}

function makeBarbell(): THREE.Group {
  const g = new THREE.Group();
  const barMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.92,
    roughness: 0.18,
  });
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e24,
    metalness: 0.4,
    roughness: 0.62,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.9, 12), barMat);
  bar.rotation.z = Math.PI / 2;
  bar.castShadow = true;
  g.add(bar);

  [-0.78, 0.78].forEach((x) => {
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.075, 24), plateMat);
    outer.rotation.z = Math.PI / 2;
    outer.position.x = x;
    outer.castShadow = true;
    g.add(outer);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.012, 8, 24), accentMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = x + (x < 0 ? -0.04 : 0.04);
    g.add(ring);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.055, 20), plateMat);
    inner.rotation.z = Math.PI / 2;
    inner.position.x = x + (x < 0 ? 0.09 : -0.09);
    g.add(inner);
  });
  return g;
}

function makeSword(
  bladeColor: number,
  emissiveHex: number,
  emissiveIntensity: number,
  length = 1.05,
  width = 0.09,
  guardColor = 0xf59e0b
): THREE.Group {
  const g = new THREE.Group();
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x261d17, roughness: 0.78, metalness: 0.1 });
  const guardMat = new THREE.MeshStandardMaterial({ color: guardColor, metalness: 0.9, roughness: 0.22 });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: bladeColor,
    metalness: 0.88,
    roughness: 0.18,
    emissive: emissiveHex,
    emissiveIntensity,
  });

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.24, 10), gripMat);
  handle.position.y = -0.1;
  g.add(handle);

  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), guardMat);
  pommel.position.y = -0.23;
  g.add(pommel);

  const guard = new THREE.Mesh(new THREE.BoxGeometry(width * 3.1, 0.045, 0.075), guardMat);
  guard.position.y = 0.03;
  g.add(guard);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-width * 0.5, 0);
  bladeShape.lineTo(width * 0.5, 0);
  bladeShape.lineTo(width * 0.36, length * 0.82);
  bladeShape.lineTo(0, length);
  bladeShape.lineTo(-width * 0.36, length * 0.82);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  bladeGeo.center();
  const blade = new THREE.Mesh(bladeGeo, bladeMat);
  blade.position.y = 0.05 + length * 0.5;
  blade.castShadow = true;
  g.add(blade);
  return g;
}

function makeShield(trimHex: number, faceHex: number): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-0.28, 0.36);
  shape.lineTo(0.28, 0.36);
  shape.quadraticCurveTo(0.32, -0.05, 0, -0.42);
  shape.quadraticCurveTo(-0.32, -0.05, -0.28, 0.36);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  geo.center();
  const faceMat = new THREE.MeshStandardMaterial({
    color: faceHex,
    metalness: 0.72,
    roughness: 0.32,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: trimHex,
    emissive: trimHex,
    emissiveIntensity: 0.3,
    metalness: 0.9,
    roughness: 0.2,
  });
  const shield = new THREE.Mesh(geo, faceMat);
  shield.castShadow = true;
  g.add(shield);

  const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), trimMat);
  emblem.position.z = 0.045;
  g.add(emblem);
  return g;
}

function makeWarhammer(): THREE.Group {
  const g = new THREE.Group();
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0x3b2f24, metalness: 0.35, roughness: 0.65 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.18 });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xa3ff12,
    emissive: 0xa3ff12,
    emissiveIntensity: 1.5,
    roughness: 0.15,
  });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 1.55, 12), shaftMat);
  shaft.position.y = 0.55;
  shaft.castShadow = true;
  g.add(shaft);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.34), headMat);
  head.position.y = 1.28;
  head.castShadow = true;
  g.add(head);

  [-0.36, 0.36].forEach((x) => {
    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 8), coreMat);
    face.rotation.z = Math.PI / 2;
    face.position.set(x, 1.28, 0);
    g.add(face);
  });
  return g;
}

function makeGlaive(): THREE.Group {
  const g = new THREE.Group();
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0x181c22, metalness: 0.85, roughness: 0.25 });
  const energyMat = new THREE.MeshStandardMaterial({
    color: 0xa3ff12,
    emissive: 0xa3ff12,
    emissiveIntensity: 1.6,
    metalness: 0.4,
    roughness: 0.12,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 1.75, 10), shaftMat);
  shaft.position.y = 0.55;
  shaft.castShadow = true;
  g.add(shaft);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0);
  bladeShape.quadraticCurveTo(0.18, 0.28, 0.04, 0.72);
  bladeShape.lineTo(-0.04, 0.65);
  bladeShape.quadraticCurveTo(-0.05, 0.25, 0, 0);
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006 });
  bladeGeo.center();
  const blade = new THREE.Mesh(bladeGeo, energyMat);
  blade.position.y = 1.48;
  g.add(blade);
  return g;
}

function makeRuneStaff(): THREE.Group {
  const g = new THREE.Group();
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0x2a183b, metalness: 0.75, roughness: 0.32 });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0xd8b4fe,
    emissive: 0xc084fc,
    emissiveIntensity: 2.0,
    roughness: 0.1,
    metalness: 0.25,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 1.75, 10), shaftMat);
  shaft.position.y = 0.5;
  shaft.castShadow = true;
  g.add(shaft);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.024, 10, 24), shaftMat);
  ring.position.y = 1.5;
  g.add(ring);

  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), crystalMat);
  crystal.position.y = 1.5;
  g.add(crystal);
  return g;
}

function makeWingSide(side: 1 | -1, featherColor: number, glowHex: number): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: featherColor,
    emissive: glowHex,
    emissiveIntensity: 0.65,
    metalness: 0.55,
    roughness: 0.24,
  });
  const lengths = [1.05, 0.92, 0.76, 0.58, 0.42];
  lengths.forEach((len, i) => {
    const feather = new THREE.Mesh(new THREE.BoxGeometry(len, 0.13, 0.035), mat);
    feather.position.set(side * (0.28 + len * 0.42), 0.28 - i * 0.16, -0.05 * i);
    feather.rotation.z = side * (0.36 - i * 0.17);
    g.add(feather);
  });
  return g;
}

function makePedestal(primaryHex: string, secondaryHex: string, rankOrder: number): THREE.Group {
  const p = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.58,
    metalness: 0.35,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x2c323a,
    metalness: 0.85,
    roughness: 0.24,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: primaryHex,
    emissive: primaryHex,
    emissiveIntensity: 0.9 + rankOrder * 0.08,
    roughness: 0.2,
  });
  const secGlowMat = new THREE.MeshStandardMaterial({
    color: secondaryHex,
    emissive: secondaryHex,
    emissiveIntensity: 0.6,
    roughness: 0.25,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.16, 32), stoneMat);
  base.position.y = -0.08;
  base.receiveShadow = true;
  p.add(base);

  const trim = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.025, 10, 48), metalMat);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = 0.005;
  p.add(trim);

  const runeRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.018, 8, 48), glowMat);
  runeRing.rotation.x = Math.PI / 2;
  runeRing.position.y = 0.012;
  p.add(runeRing);

  if (rankOrder >= 4) {
    const outerRune = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.012, 8, 48), secGlowMat);
    outerRune.rotation.x = Math.PI / 2;
    outerRune.position.y = 0.02;
    p.add(outerRune);
  }

  return p;
}

export function buildLegendCharacter(rankId: LegendRankId): BuiltLegendCharacter {
  const rankMeta = LEGEND_RANKS.find((r) => r.id === rankId) ?? LEGEND_RANKS[0];
  const root = new THREE.Group();
  const auraGroup = new THREE.Group();
  const pedestal = makePedestal(rankMeta.primaryColor, rankMeta.secondaryColor, rankMeta.order);
  root.add(pedestal);
  root.add(auraGroup);

  const isArmored = rankMeta.order >= 3;
  const muscleScale =
    rankId === 'rookie'
      ? 0.9
      : rankId === 'fighter'
      ? 0.98
      : rankId === 'champion'
      ? 1.18
      : rankId === 'immortal'
      ? 1.14
      : 1.06;

  // Palette per rank
  const skinColor =
    rankId === 'elite'
      ? 0x1e242c
      : rankId === 'immortal'
      ? 0xffe4d6
      : 0xd9a788;
  const suitColor =
    rankId === 'rookie'
      ? 0x334155
      : rankId === 'fighter'
      ? 0x0f172a
      : rankId === 'warrior'
      ? 0x26292e
      : rankId === 'veteran'
      ? 0x475569
      : rankId === 'champion'
      ? 0x92400e
      : rankId === 'elite'
      ? 0x11161d
      : rankId === 'legend'
      ? 0xb45309
      : rankId === 'mythic'
      ? 0x3b1d5e
      : 0x881337;

  const armorTrimColor = new THREE.Color(rankMeta.primaryColor).getHex();
  const secondaryColor = new THREE.Color(rankMeta.secondaryColor).getHex();

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.62, metalness: 0.05 });
  const suitMat = new THREE.MeshStandardMaterial({
    color: suitColor,
    roughness: isArmored ? 0.28 : 0.72,
    metalness: isArmored ? 0.78 : 0.08,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: armorTrimColor,
    emissive: armorTrimColor,
    emissiveIntensity: rankMeta.order >= 5 ? 0.72 : 0.22,
    metalness: 0.85,
    roughness: 0.22,
  });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.52, metalness: isArmored ? 0.55 : 0.1 });

  const body = new THREE.Group();
  body.position.y = 0.02; // flush on pedestal
  root.add(body);

  // Pelvis
  const pelvis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19 * muscleScale, 0.16 * muscleScale, 0.2, 16),
    suitMat
  );
  pelvis.position.y = 0.96;
  pelvis.castShadow = true;
  body.add(pelvis);

  // Belt
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.205 * muscleScale, 0.205 * muscleScale, 0.075, 16),
    rankId === 'fighter' || rankId === 'warrior' ? trimMat : bootMat
  );
  belt.position.y = 1.02;
  body.add(belt);

  // Torso group
  const torso = new THREE.Group();
  torso.position.y = 1.04;
  body.add(torso);

  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28 * muscleScale, 0.19 * muscleScale, 0.56, 16),
    suitMat
  );
  chest.position.y = 0.28;
  chest.scale.z = 0.78;
  chest.castShadow = true;
  torso.add(chest);

  // Chest armor plate / emblem
  if (rankMeta.order >= 2) {
    const breastplate = new THREE.Mesh(
      new THREE.BoxGeometry(0.42 * muscleScale, 0.34, 0.26),
      rankMeta.order >= 4 ? trimMat : suitMat
    );
    breastplate.position.set(0, 0.34, 0.08);
    breastplate.castShadow = true;
    torso.add(breastplate);

    const coreGem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.068, 0),
      new THREE.MeshStandardMaterial({
        color: secondaryColor,
        emissive: armorTrimColor,
        emissiveIntensity: 1.4,
        roughness: 0.1,
      })
    );
    coreGem.position.set(0, 0.36, 0.23);
    torso.add(coreGem);
  }

  // Head
  const head = new THREE.Group();
  head.position.y = 0.68;
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.14, 12), skinMat);
  neck.position.y = -0.05;
  head.add(neck);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.165, 20, 16), isArmored ? suitMat : skinMat);
  cranium.scale.y = 1.1;
  cranium.position.y = 0.11;
  cranium.castShadow = true;
  head.add(cranium);

  // Glowing visor / eyes
  const eyeMat = new THREE.MeshStandardMaterial({
    color: rankMeta.order >= 5 ? secondaryColor : armorTrimColor,
    emissive: armorTrimColor,
    emissiveIntensity: rankMeta.order >= 3 ? 1.8 : 0.4,
  });
  if (isArmored) {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.048, 0.09), eyeMat);
    visor.position.set(0, 0.12, 0.14);
    head.add(visor);
  } else {
    // Headband for Rookie & Fighter
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.165, 0.022, 8, 24),
      trimMat
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.17;
    head.add(band);
  }

  // Rank-specific headpieces
  if (rankId === 'veteran') {
    const plume = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.18, 0.34),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.7 })
    );
    plume.position.set(0, 0.32, -0.02);
    head.add(plume);
  } else if (rankId === 'champion' || rankId === 'legend') {
    [-1, 1].forEach((side) => {
      const horn = new THREE.Mesh(
        new THREE.ConeGeometry(0.05, rankId === 'legend' ? 0.34 : 0.24, 8),
        trimMat
      );
      horn.position.set(side * 0.17, 0.28, -0.02);
      horn.rotation.z = -side * 0.48;
      horn.rotation.x = -0.25;
      head.add(horn);
    });
  } else if (rankId === 'elite' || rankId === 'mythic' || rankId === 'immortal') {
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI - Math.PI / 2;
      const spike = new THREE.Mesh(
        new THREE.ConeGeometry(0.032, rankId === 'immortal' ? 0.26 : 0.16, 6),
        i === 2 ? eyeMat : trimMat
      );
      spike.position.set(Math.sin(angle) * 0.14, 0.3, Math.cos(angle) * 0.08 - 0.02);
      spike.rotation.z = -Math.sin(angle) * 0.3;
      head.add(spike);
    }
  }

  // Shoulders & Arms builder
  function buildArm(side: 1 | -1) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (0.31 * muscleScale), 0.5, 0);
    torso.add(shoulder);

    if (rankMeta.order >= 2) {
      const pauldron = new THREE.Mesh(
        new THREE.SphereGeometry(rankMeta.order >= 4 ? 0.17 : 0.135, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65),
        rankMeta.order >= 4 ? trimMat : suitMat
      );
      pauldron.position.y = 0.04;
      pauldron.castShadow = true;
      shoulder.add(pauldron);
    }

    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072 * muscleScale, 0.062 * muscleScale, 0.32, 12),
      rankMeta.order >= 3 ? suitMat : skinMat
    );
    upperArm.position.y = -0.16;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -0.32;
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06 * muscleScale, 0.05 * muscleScale, 0.29, 12),
      rankMeta.order >= 3 ? trimMat : skinMat
    );
    forearm.position.y = -0.145;
    forearm.castShadow = true;
    elbow.add(forearm);

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, 12, 10),
      rankId === 'fighter' ? trimMat : bootMat
    );
    hand.position.y = -0.3;
    elbow.add(hand);

    return { shoulder, elbow, hand };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Legs builder (feet sit cleanly on y = 0)
  function buildLeg(side: 1 | -1) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.135 * muscleScale, 0.92, 0);
    body.add(hip);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095 * muscleScale, 0.075 * muscleScale, 0.44, 12),
      suitMat
    );
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.44;
    hip.add(knee);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072 * muscleScale, 0.058 * muscleScale, 0.4, 12),
      isArmored ? trimMat : skinMat
    );
    shin.position.y = -0.2;
    shin.castShadow = true;
    knee.add(shin);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.24), bootMat);
    foot.position.set(0, -0.435, 0.05);
    foot.castShadow = true;
    knee.add(foot);

    return { hip, knee };
  }

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Cape for Warrior, Veteran, Champion, Legend, Mythic
  let cape: THREE.Mesh | undefined;
  if (rankMeta.order >= 2 && rankId !== 'immortal') {
    const capeColor =
      rankId === 'warrior'
        ? 0x991b1b
        : rankId === 'veteran'
        ? 0x0e7490
        : rankId === 'champion'
        ? 0x166534
        : rankId === 'elite'
        ? 0x064e3b
        : rankId === 'legend'
        ? 0xb45309
        : 0x581c87;
    const capeGeo = new THREE.PlaneGeometry(0.68, 1.18, 4, 8);
    cape = new THREE.Mesh(
      capeGeo,
      new THREE.MeshStandardMaterial({
        color: capeColor,
        roughness: 0.78,
        metalness: 0.1,
        side: THREE.DoubleSide,
      })
    );
    cape.position.set(0, -0.05, -0.22);
    cape.rotation.x = 0.14;
    torso.add(cape);
  }

  // Unique Weapons & Props per Rank
  const extraRings: THREE.Mesh[] = [];
  const shards: THREE.Mesh[] = [];
  let rightWeapon: THREE.Group | undefined;
  let leftWeapon: THREE.Group | undefined;
  let leftWing: THREE.Group | undefined;
  let rightWing: THREE.Group | undefined;
  let halo: THREE.Group | undefined;
  let shockRing: THREE.Mesh | undefined;
  let lightPillar: THREE.Mesh | undefined;

  if (rankId === 'rookie') {
    const dbL = makeDumbbell('#a3ff12');
    dbL.position.set(0, -0.32, 0.04);
    leftArm.elbow.add(dbL);
    const dbR = makeDumbbell('#a3ff12');
    dbR.position.set(0, -0.32, 0.04);
    rightArm.elbow.add(dbR);
  } else if (rankId === 'fighter') {
    const bb = makeBarbell();
    bb.position.set(0, 0.08, -0.28);
    bb.scale.setScalar(0.86);
    torso.add(bb); // rack barbell resting in front/shoulder behind stance
  } else if (rankId === 'warrior') {
    const swR = makeSword(0xe2e8f0, 0xa3ff12, 0.25, 0.96, 0.085, 0xef4444);
    swR.position.set(0, -0.31, 0.06);
    swR.rotation.x = Math.PI / 2;
    rightArm.elbow.add(swR);
    rightWeapon = swR;

    const swL = makeSword(0xe2e8f0, 0xef4444, 0.22, 0.96, 0.085, 0xa3ff12);
    swL.position.set(0, -0.31, 0.06);
    swL.rotation.x = Math.PI / 2;
    leftArm.elbow.add(swL);
    leftWeapon = swL;
  } else if (rankId === 'veteran') {
    const sw = makeSword(0xcbd5e1, 0x22d3ee, 0.35, 1.24, 0.105, 0x94a3b8);
    sw.position.set(0, -0.31, 0.05);
    sw.rotation.x = Math.PI / 2;
    rightArm.elbow.add(sw);
    rightWeapon = sw;

    const sh = makeShield(0x22d3ee, 0x334155);
    sh.position.set(-0.08, -0.2, 0.12);
    sh.rotation.y = -Math.PI / 4;
    leftArm.elbow.add(sh);
  } else if (rankId === 'champion') {
    const wh = makeWarhammer();
    wh.position.set(0, -0.3, 0.08);
    wh.rotation.x = 0.2;
    rightArm.elbow.add(wh);
    rightWeapon = wh;

    shockRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.035, 10, 48),
      new THREE.MeshStandardMaterial({
        color: 0xa3ff12,
        emissive: 0xa3ff12,
        emissiveIntensity: 1.5,
        transparent: true,
        opacity: 0.7,
      })
    );
    shockRing.rotation.x = Math.PI / 2;
    shockRing.position.y = 0.06;
    auraGroup.add(shockRing);
  } else if (rankId === 'elite') {
    const gl = makeGlaive();
    gl.position.set(0, -0.3, 0.06);
    rightArm.elbow.add(gl);
    rightWeapon = gl;

    // Twin floating shoulder runes
    [-0.58, 0.58].forEach((x) => {
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.11, 0),
        new THREE.MeshStandardMaterial({
          color: 0xa3ff12,
          emissive: 0xa3ff12,
          emissiveIntensity: 1.6,
          roughness: 0.15,
        })
      );
      shard.position.set(x, 1.85, -0.1);
      auraGroup.add(shard);
      shards.push(shard);
    });
  } else if (rankId === 'legend') {
    const sw = makeSword(0xfef08a, 0xfacc15, 1.35, 1.36, 0.12, 0xf59e0b);
    sw.position.set(0, -0.31, 0.06);
    sw.rotation.x = Math.PI / 2;
    rightArm.elbow.add(sw);
    rightWeapon = sw;

    halo = new THREE.Group();
    halo.position.set(0, 0.52, -0.26);
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.03, 12, 48),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xfacc15,
        emissiveIntensity: 1.8,
        roughness: 0.12,
      })
    );
    halo.add(haloRing);
    for (let i = 0; i < 8; i++) {
      const ray = new THREE.Mesh(
        new THREE.ConeGeometry(0.035, 0.24, 6),
        new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.4 })
      );
      const a = (i / 8) * Math.PI * 2;
      ray.position.set(Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0);
      ray.rotation.z = a - Math.PI / 2;
      halo.add(ray);
    }
    torso.add(halo);
  } else if (rankId === 'mythic') {
    const staff = makeRuneStaff();
    staff.position.set(0, -0.28, 0.08);
    rightArm.elbow.add(staff);
    rightWeapon = staff;

    // Orbiting arcane crystal shards
    for (let i = 0; i < 6; i++) {
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.095, 0),
        new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 0xc084fc : 0x38bdf8,
          emissive: i % 2 === 0 ? 0xa855f7 : 0x0ea5e9,
          emissiveIntensity: 1.8,
          roughness: 0.1,
        })
      );
      auraGroup.add(shard);
      shards.push(shard);
    }

    const vortexRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.025, 10, 48),
      new THREE.MeshStandardMaterial({
        color: 0xc084fc,
        emissive: 0xa855f7,
        emissiveIntensity: 1.5,
      })
    );
    vortexRing.rotation.x = Math.PI / 2.2;
    vortexRing.position.y = 1.15;
    auraGroup.add(vortexRing);
    extraRings.push(vortexRing);
  } else if (rankId === 'immortal') {
    leftWing = makeWingSide(-1, 0xf43f5e, 0xfacc15);
    leftWing.position.set(-0.18, 0.42, -0.2);
    torso.add(leftWing);

    rightWing = makeWingSide(1, 0xf43f5e, 0xfacc15);
    rightWing.position.set(0.18, 0.42, -0.2);
    torso.add(rightWing);

    const blade = makeSword(0xfef08a, 0xf43f5e, 1.5, 1.4, 0.115, 0xfacc15);
    blade.position.set(0, -0.3, 0.05);
    blade.rotation.x = Math.PI / 2;
    rightArm.elbow.add(blade);
    rightWeapon = blade;

    for (let i = 0; i < 2; i++) {
      const r = new THREE.Mesh(
        new THREE.TorusGeometry(1.18 + i * 0.24, 0.022, 10, 56),
        new THREE.MeshStandardMaterial({
          color: i === 0 ? 0xfacc15 : 0xf43f5e,
          emissive: i === 0 ? 0xf59e0b : 0xf43f5e,
          emissiveIntensity: 1.8,
        })
      );
      r.position.y = 1.25;
      auraGroup.add(r);
      extraRings.push(r);
    }

    lightPillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.12, 3.6, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    lightPillar.position.y = 1.8;
    auraGroup.add(lightPillar);
  }

  // Ambient floating energy particles scaled by rank
  const particleCount = 16 + rankMeta.order * 8;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.75 + Math.random() * 0.7;
    pPos[i * 3] = Math.cos(a) * r;
    pPos[i * 3 + 1] = 0.2 + Math.random() * 2.3;
    pPos[i * 3 + 2] = Math.sin(a) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: rankMeta.primaryColor,
    size: 0.045 + rankMeta.order * 0.005,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  auraGroup.add(particles);

  const limbs: Limbs = {
    body,
    torso,
    head,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    cape,
    leftWing,
    rightWing,
    halo,
    extraRings,
    shards,
    rightWeapon,
    leftWeapon,
    shockRing,
    lightPillar,
  };

  let simTime = 0;
  let lastElapsed = 0;

  const update = (elapsed: number, paused = false) => {
    const dt = Math.max(0, Math.min(0.1, elapsed - lastElapsed));
    lastElapsed = elapsed;
    if (!paused) simTime += dt;
    const t = simTime;

    // Gentle floating particles swirl
    particles.rotation.y = t * (0.28 + rankMeta.order * 0.05);

    // Base breathing
    limbs.torso.scale.y = 1 + Math.sin(t * 2.6) * 0.018;
    if (limbs.cape) {
      limbs.cape.rotation.x = 0.16 + Math.sin(t * 2.4) * 0.08;
    }

    switch (rankId) {
      case 'rookie': {
        // Alternating dumbbell bicep curls
        const curlR = Math.max(0, Math.sin(t * 2.4));
        const curlL = Math.max(0, -Math.sin(t * 2.4));
        limbs.body.position.y = 0.02 + Math.sin(t * 4.8) * 0.015;
        limbs.rightShoulder.rotation.set(-0.22, 0, -0.18);
        limbs.rightElbow.rotation.x = -0.35 - curlR * 1.45;
        limbs.leftShoulder.rotation.set(-0.22, 0, 0.18);
        limbs.leftElbow.rotation.x = -0.35 - curlL * 1.45;
        limbs.head.rotation.y = Math.sin(t * 1.2) * 0.14;
        break;
      }
      case 'fighter': {
        // Boxing jab-cross combo stance
        const punchR = Math.pow(Math.max(0, Math.sin(t * 4.2)), 2);
        const punchL = Math.pow(Math.max(0, Math.sin(t * 4.2 + Math.PI)), 2);
        limbs.body.position.y = 0.02 + Math.abs(Math.sin(t * 4.2)) * 0.04;
        limbs.torso.rotation.y = (punchL - punchR) * 0.32;
        limbs.rightShoulder.rotation.set(-0.9 - punchR * 0.65, -0.12, -0.18);
        limbs.rightElbow.rotation.x = -1.4 + punchR * 1.25;
        limbs.leftShoulder.rotation.set(-0.9 - punchL * 0.65, 0.12, 0.18);
        limbs.leftElbow.rotation.x = -1.4 + punchL * 1.25;
        limbs.leftHip.rotation.x = -0.18;
        limbs.rightHip.rotation.x = 0.16;
        break;
      }
      case 'warrior': {
        // Dual sword sweeping battle slashes
        const s = Math.sin(t * 2.8);
        limbs.torso.rotation.y = s * 0.42;
        limbs.body.position.y = 0.02 + Math.abs(Math.cos(t * 2.8)) * 0.035;
        limbs.rightShoulder.rotation.set(-0.95 + s * 0.65, -0.35, -0.55 - s * 0.3);
        limbs.rightElbow.rotation.x = -0.65;
        limbs.leftShoulder.rotation.set(-0.95 - s * 0.65, 0.35, 0.55 - s * 0.3);
        limbs.leftElbow.rotation.x = -0.65;
        break;
      }
      case 'veteran': {
        // Shield guard + dramatic sword cleave combo
        const cleave = Math.sin(t * 2.3);
        limbs.torso.rotation.y = 0.18 + cleave * 0.28;
        limbs.leftShoulder.rotation.set(-0.85, 0.42, 0.28);
        limbs.leftElbow.rotation.x = -0.95;
        limbs.rightShoulder.rotation.set(-1.35 + cleave * 1.0, -0.25, -0.38);
        limbs.rightElbow.rotation.x = -0.45 + Math.max(0, cleave) * 0.35;
        break;
      }
      case 'champion': {
        // Colossal warhammer overhead power lift + pulsing ground shockwave
        const lift = (Math.sin(t * 1.8) + 1) * 0.5;
        limbs.rightShoulder.rotation.set(-0.85 - lift * 1.9, 0, -0.35);
        limbs.rightElbow.rotation.x = -0.55 + lift * 0.38;
        limbs.leftShoulder.rotation.set(-0.5 - lift * 0.8, 0.3, 0.45);
        limbs.body.position.y = 0.02 + lift * 0.06;
        if (limbs.shockRing) {
          const p = (t * 0.85) % 1;
          limbs.shockRing.scale.setScalar(0.85 + p * 0.9);
          (limbs.shockRing.material as THREE.MeshStandardMaterial).opacity = (1 - p) * 0.8;
        }
        break;
      }
      case 'elite': {
        // Glowing armour glaive kata
        const w = Math.sin(t * 2.6);
        limbs.torso.rotation.y = w * 0.38;
        limbs.rightShoulder.rotation.set(-1.15 + w * 0.45, -0.25, -0.45 + Math.cos(t * 2.6) * 0.35);
        limbs.rightElbow.rotation.x = -0.75 + Math.sin(t * 5.2) * 0.25;
        limbs.leftShoulder.rotation.set(-0.4, 0.2, 0.55);
        limbs.shards.forEach((sh, i) => {
          sh.position.y = 1.82 + Math.sin(t * 3 + i * Math.PI) * 0.14;
          sh.rotation.y = t * 2.4 + i;
        });
        break;
      }
      case 'legend': {
        // Golden sunburst hero slash
        const swing = Math.sin(t * 2.1);
        limbs.body.position.y = 0.02 + Math.sin(t * 2.1) * 0.04;
        limbs.torso.rotation.y = swing * 0.46;
        limbs.rightShoulder.rotation.set(-1.55 + swing * 0.95, -0.2, -0.42);
        limbs.rightElbow.rotation.x = -0.3;
        limbs.leftShoulder.rotation.set(-0.45, 0.25, 0.65);
        if (limbs.halo) limbs.halo.rotation.z = t * 0.6;
        break;
      }
      case 'mythic': {
        // Levitating arcane warlord vortex
        limbs.body.position.y = 0.22 + Math.sin(t * 2.2) * 0.1;
        limbs.rightShoulder.rotation.set(-1.1 + Math.sin(t * 2.0) * 0.25, -0.2, -0.48);
        limbs.rightElbow.rotation.x = -0.5;
        limbs.leftShoulder.rotation.set(-1.0 + Math.cos(t * 2.2) * 0.3, 0.25, 0.55);
        limbs.shards.forEach((sh, i) => {
          const a = t * 1.4 + (i / limbs.shards.length) * Math.PI * 2;
          sh.position.set(Math.cos(a) * 1.05, 1.15 + Math.sin(t * 2.5 + i) * 0.32, Math.sin(a) * 1.05);
          sh.rotation.y = t * 3 + i;
          sh.rotation.x = t * 2;
        });
        limbs.extraRings.forEach((r) => {
          r.rotation.z = t * 0.9;
        });
        break;
      }
      case 'immortal': {
        // Ultimate ascending winged titan finishing transformation
        limbs.body.position.y = 0.28 + Math.sin(t * 1.9) * 0.12;
        limbs.rightShoulder.rotation.set(-2.35 + Math.sin(t * 1.9) * 0.22, -0.15, -0.55);
        limbs.rightElbow.rotation.x = -0.18;
        limbs.leftShoulder.rotation.set(-2.05 + Math.cos(t * 1.9) * 0.22, 0.15, 0.6);
        limbs.leftElbow.rotation.x = -0.22;
        if (limbs.leftWing && limbs.rightWing) {
          const flap = Math.sin(t * 2.3) * 0.28;
          limbs.leftWing.rotation.y = 0.28 + flap;
          limbs.rightWing.rotation.y = -0.28 - flap;
        }
        limbs.extraRings.forEach((r, i) => {
          r.rotation.x = t * (i === 0 ? 0.7 : -0.55) + i * 0.8;
          r.rotation.y = t * (i === 0 ? 0.5 : -0.8);
        });
        if (limbs.lightPillar) {
          (limbs.lightPillar.material as THREE.MeshBasicMaterial).opacity =
            0.07 + Math.sin(t * 2.4) * 0.03;
        }
        break;
      }
    }
  };

  // Run one initial pose tick so frame 0 looks heroic
  update(0.4, false);

  const dispose = () => {
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else {
          mat?.dispose();
        }
      }
    });
  };

  return { root, pedestal, auraGroup, update, dispose };
}
