import * as THREE from 'three';
import { ARCH_LAYERS, type ArchLayerId } from './architectureData';

export interface LayerRig {
  id: ArchLayerId;
  group: THREE.Group;
  proxyMesh: THREE.Mesh;
  highlightMaterials: THREE.MeshStandardMaterial[];
  assembledY: number;
  explodedY: number;
  baseEmissiveHex: number;
}

export interface BuiltArchitectureScene {
  root: THREE.Group;
  layers: LayerRig[];
  conduitMeshes: THREE.Mesh[];
  pinInstances: THREE.InstancedMesh;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

function createRoundedRectShape(width: number, depth: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw * 0.45, hd * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return shape;
}

function createExtrudedPlateGeometry(
  width: number,
  depth: number,
  thickness: number,
  radius: number,
  bevelSize = 0.05
): THREE.BufferGeometry {
  const shape = createRoundedRectShape(width, depth, radius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.04, thickness - bevelSize * 2),
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 3,
    curveSegments: 14,
  });
  // Rotate so extrusion lies flat on XZ plane with bottom resting at y = 0
  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  if (geo.boundingBox) {
    geo.translate(0, -geo.boundingBox.min.y, 0);
  }
  geo.computeVertexNormals();
  return geo;
}

function createEtchedGridTexture(
  bgHex: string,
  lineRgba: string,
  accentHex: string,
  labelCode: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle micro-grid
    ctx.strokeStyle = lineRgba;
    ctx.lineWidth = 1.5;
    const step = 32;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    // Perimeter technical inset frame
    ctx.strokeStyle = accentHex;
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, 460, 460);

    // Corner alignment ticks
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = accentHex;
    const corners = [
      [36, 36],
      [464, 36],
      [36, 464],
      [464, 464],
    ];
    for (const [cx, cy] of corners) {
      ctx.fillRect(cx, cy, 12, 12);
    }

    // Crisp etched index stamp
    ctx.globalAlpha = 0.52;
    ctx.font = '600 22px monospace';
    ctx.fillStyle = accentHex;
    ctx.fillText(labelCode, 46, 78);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.24)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function buildWaffleArchitectureScene(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltArchitectureScene {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const root = new THREE.Group();
  root.name = 'WaffleOS_Architecture_Root';

  // Shared Architectural PBR Materials (varied roughness >= 0.25 across adjacent parts)
  const matteObsidianMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1a1e27,
      roughness: 0.72,
      metalness: 0.14,
    })
  );

  const anodizedSlateMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262c38,
      roughness: 0.56,
      metalness: 0.34,
    })
  );

  const brushedSteelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xb8c0cc,
      roughness: 0.22,
      metalness: 0.92,
      clearcoat: 0.25,
    })
  );

  const waffleGoldMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd98a1c,
      roughness: 0.2,
      metalness: 0.9,
      clearcoat: 0.35,
    })
  );

  const darkCeramicMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x14171f,
      roughness: 0.82,
      metalness: 0.08,
    })
  );

  const smokedGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbe3ee,
      roughness: 0.12,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.65,
      transparent: true,
      opacity: isSoftwareGl ? 0.42 : 0.86,
      ior: 1.5,
      thickness: 0.35,
      depthWrite: false,
    })
  );

  // Ground contact shadow + architectural plinth ring (resting cleanly at y = 0)
  const shadowTex = trackTex(createContactShadowTexture());
  const shadowPlaneGeo = trackGeo(new THREE.PlaneGeometry(8.8, 8.8));
  shadowPlaneGeo.rotateX(-Math.PI / 2);
  const shadowPlaneMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
    })
  );
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  shadowPlane.position.y = -0.02;
  root.add(shadowPlane);

  // Subtle engraved ground grid disc
  const floorGridTex = trackTex(
    createEtchedGridTexture('#101319', 'rgba(255,255,255,0.055)', '#E69924', 'WAFFLE-OS // LOCAL VAULT', maxAnisotropy)
  );
  const floorDiscGeo = trackGeo(new THREE.PlaneGeometry(14, 14));
  floorDiscGeo.rotateX(-Math.PI / 2);
  const floorDiscMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: floorGridTex,
      roughness: 0.9,
      metalness: 0.05,
      transparent: true,
      opacity: 0.36,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    })
  );
  const floorDisc = new THREE.Mesh(floorDiscGeo, floorDiscMat);
  floorDisc.position.y = -0.04;
  floorDisc.receiveShadow = !isSoftwareGl;
  root.add(floorDisc);

  // Reusable shared geometries for small details
  const cornerFootGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 0.08, 16));
  const smallCylGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.16, 18));
  const bezelRailGeoX = trackGeo(new THREE.BoxGeometry(3.6, 0.06, 0.09));
  const bezelRailGeoZ = trackGeo(new THREE.BoxGeometry(0.09, 0.06, 3.6));

  // Lathe geometry for precision central coordinator rotor & governance tumblers
  const rotorPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.76, 0.0),
    new THREE.Vector2(0.76, 0.08),
    new THREE.Vector2(0.58, 0.12),
    new THREE.Vector2(0.58, 0.24),
    new THREE.Vector2(0.36, 0.28),
    new THREE.Vector2(0.36, 0.34),
    new THREE.Vector2(0.0, 0.34),
  ];
  const rotorGeo = trackGeo(new THREE.LatheGeometry(rotorPoints, 32));

  const tumblerPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.24, 0.16),
    new THREE.Vector2(0.17, 0.2),
    new THREE.Vector2(0.17, 0.32),
    new THREE.Vector2(0.0, 0.32),
  ];
  const tumblerGeo = trackGeo(new THREE.LatheGeometry(tumblerPoints, 24));

  const layers: LayerRig[] = [];

  for (const spec of ARCH_LAYERS) {
    const group = new THREE.Group();
    group.name = `Layer_${spec.id}`;
    group.position.y = spec.assembledY;

    const accentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(spec.accentHex),
        emissive: new THREE.Color(spec.accentHex),
        emissiveIntensity: 0.18,
        roughness: 0.28,
        metalness: 0.72,
      })
    );
    const highlightMaterials: THREE.MeshStandardMaterial[] = [accentMat];

    if (spec.id === 'vault') {
      // Layer 01: Grounded Markdown Vault & Trackers Plinth (8+ parts)
      const baseTex = trackTex(
        createEtchedGridTexture('#1c202a', 'rgba(255,255,255,0.08)', '#E69924', '01 VAULT // FTS5', maxAnisotropy)
      );
      const baseDeckMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: baseTex,
          roughness: 0.68,
          metalness: 0.2,
        })
      );
      const basePlateGeo = trackGeo(createExtrudedPlateGeometry(4.5, 4.5, 0.34, 0.34, 0.05));
      const basePlate = new THREE.Mesh(basePlateGeo, baseDeckMat);
      basePlate.position.y = 0.08;
      basePlate.castShadow = !isSoftwareGl;
      basePlate.receiveShadow = !isSoftwareGl;
      group.add(basePlate);

      // 4 grounded corner feet sitting flush at y = 0
      const footOffsets = [
        [-1.8, -1.8],
        [1.8, -1.8],
        [-1.8, 1.8],
        [1.8, 1.8],
      ];
      for (const [fx, fz] of footOffsets) {
        const foot = new THREE.Mesh(cornerFootGeo, brushedSteelMat);
        foot.position.set(fx, 0.04, fz);
        group.add(foot);
      }

      // 3 distinct storage bays: Markdown Vault, SQLite FTS5, Tracker Snapshots
      const bayGeo = trackGeo(createExtrudedPlateGeometry(1.12, 2.75, 0.14, 0.12, 0.025));
      const bayXs = [-1.32, 0, 1.32];
      bayXs.forEach((bx, i) => {
        const bay = new THREE.Mesh(bayGeo, i === 1 ? darkCeramicMat : anodizedSlateMat);
        bay.position.set(bx, 0.42, 0);
        bay.castShadow = !isSoftwareGl;
        group.add(bay);

        // Brass retention bar on each bay
        const stripGeo = trackGeo(new THREE.BoxGeometry(0.86, 0.035, 0.1));
        const strip = new THREE.Mesh(stripGeo, accentMat);
        strip.position.set(bx, 0.57, 1.12);
        group.add(strip);
      });
    } else if (spec.id === 'packs') {
      // Layer 02: Portable Agent Packs Carrier + 6 Snappable Skill Cartridges
      const plateGeo = trackGeo(createExtrudedPlateGeometry(4.2, 4.2, 0.24, 0.3, 0.04));
      const plate = new THREE.Mesh(plateGeo, matteObsidianMat);
      plate.castShadow = !isSoftwareGl;
      plate.receiveShadow = !isSoftwareGl;
      group.add(plate);

      // Brushed perimeter trim rails
      const railTop = new THREE.Mesh(bezelRailGeoX, brushedSteelMat);
      railTop.position.set(0, 0.24, -1.96);
      const railBot = new THREE.Mesh(bezelRailGeoX, brushedSteelMat);
      railBot.position.set(0, 0.24, 1.96);
      const railL = new THREE.Mesh(bezelRailGeoZ, brushedSteelMat);
      railL.position.set(-1.96, 0.24, 0);
      const railR = new THREE.Mesh(bezelRailGeoZ, brushedSteelMat);
      railR.position.set(1.96, 0.24, 0);
      group.add(railTop, railBot, railL, railR);

      // 6 removable skill/pack cartridges in a 3x2 precision grid
      const cartGeo = trackGeo(createExtrudedPlateGeometry(1.05, 1.48, 0.2, 0.12, 0.025));
      const contactGeo = trackGeo(new THREE.BoxGeometry(0.72, 0.035, 0.08));
      const cols = [-1.22, 0, 1.22];
      const rows = [-0.88, 0.88];
      let idx = 0;
      for (const rz of rows) {
        for (const cx of cols) {
          const cart = new THREE.Mesh(
            cartGeo,
            idx === 4 ? waffleGoldMat : anodizedSlateMat
          );
          cart.position.set(cx, 0.24, rz);
          cart.castShadow = !isSoftwareGl;
          group.add(cart);

          const contact = new THREE.Mesh(contactGeo, idx === 4 ? brushedSteelMat : accentMat);
          contact.position.set(cx, 0.45, rz + 0.54);
          group.add(contact);
          idx++;
        }
      }
    } else if (spec.id === 'governance') {
      // Layer 03: Iconic 3x3 Waffle Structural Lattice + Security Interlock Gate
      const frameGeo = trackGeo(createExtrudedPlateGeometry(4.0, 4.0, 0.22, 0.28, 0.04));
      const frame = new THREE.Mesh(frameGeo, darkCeramicMat);
      frame.castShadow = !isSoftwareGl;
      frame.receiveShadow = !isSoftwareGl;
      group.add(frame);

      // 3x3 Waffle Grid metallic lattice tiles (signature visual motif!)
      const tileGeo = trackGeo(createExtrudedPlateGeometry(0.92, 0.92, 0.16, 0.14, 0.03));
      const positions = [-1.14, 0, 1.14];
      for (let gx = 0; gx < 3; gx++) {
        for (let gz = 0; gz < 3; gz++) {
          const isAccentCell = (gx === 1 && gz === 1) || (gx === 2 && gz === 0);
          const tile = new THREE.Mesh(
            tileGeo,
            isAccentCell ? accentMat : anodizedSlateMat
          );
          tile.position.set(positions[gx], 0.22, positions[gz]);
          tile.castShadow = !isSoftwareGl;
          group.add(tile);
        }
      }

      // Dual machined approval interlock tumblers on opposite flanks
      const tumblerLeft = new THREE.Mesh(tumblerGeo, brushedSteelMat);
      tumblerLeft.position.set(-1.68, 0.22, 0);
      const tumblerRight = new THREE.Mesh(tumblerGeo, brushedSteelMat);
      tumblerRight.position.set(1.68, 0.22, 0);
      group.add(tumblerLeft, tumblerRight);
    } else if (spec.id === 'coordinator') {
      // Layer 04: 8-Phase Coordinator Hub with Central Machined Rotor & 8 Phase Fins
      const hubTex = trackTex(
        createEtchedGridTexture('#212734', 'rgba(255,255,255,0.08)', '#D8DEE9', '04 COORDINATOR // 8-PHASE', maxAnisotropy)
      );
      const hubMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: hubTex,
          roughness: 0.54,
          metalness: 0.3,
        })
      );
      const deckGeo = trackGeo(createExtrudedPlateGeometry(3.75, 3.75, 0.2, 0.36, 0.04));
      const deck = new THREE.Mesh(deckGeo, hubMat);
      deck.castShadow = !isSoftwareGl;
      deck.receiveShadow = !isSoftwareGl;
      group.add(deck);

      // Central LatheGeometry stator core
      const rotor = new THREE.Mesh(rotorGeo, waffleGoldMat);
      rotor.position.set(0, 0.2, 0);
      rotor.castShadow = !isSoftwareGl;
      group.add(rotor);

      // 8 radial phase fins representing the 8-phase coordinator lifecycle
      const finGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.14, 0.68));
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const fin = new THREE.Mesh(finGeo, i % 2 === 0 ? brushedSteelMat : accentMat);
        fin.position.set(Math.sin(angle) * 1.18, 0.28, Math.cos(angle) * 1.18);
        fin.rotation.y = angle;
        group.add(fin);
      }
    } else {
      // Layer 05: Conversational & Agent Surfaces (Smoked Glass Canopy + 4 Surface Interface Nodes)
      const baseGeo = trackGeo(createExtrudedPlateGeometry(3.45, 3.45, 0.14, 0.32, 0.03));
      const glassPlate = new THREE.Mesh(baseGeo, smokedGlassMat);
      glassPlate.renderOrder = 4;
      group.add(glassPlate);

      // Machined perimeter frame around the glass plate
      const trimMat = brushedSteelMat;
      const frameBarX = trackGeo(new THREE.BoxGeometry(3.15, 0.08, 0.1));
      const frameBarZ = trackGeo(new THREE.BoxGeometry(0.1, 0.08, 3.15));
      const b1 = new THREE.Mesh(frameBarX, trimMat);
      b1.position.set(0, 0.14, -1.56);
      const b2 = new THREE.Mesh(frameBarX, trimMat);
      b2.position.set(0, 0.14, 1.56);
      const b3 = new THREE.Mesh(frameBarZ, trimMat);
      b3.position.set(-1.56, 0.14, 0);
      const b4 = new THREE.Mesh(frameBarZ, trimMat);
      b4.position.set(1.56, 0.14, 0);
      group.add(b1, b2, b3, b4);

      // 4 interface beacons: Slack Socket Mode, Claude MCP, Desktop Tray, External Agent Gate
      const nodeGeo = trackGeo(createExtrudedPlateGeometry(1.16, 1.16, 0.14, 0.16, 0.025));
      const nodeCoords = [
        [-0.74, -0.74],
        [0.74, -0.74],
        [-0.74, 0.74],
        [0.74, 0.74],
      ];
      nodeCoords.forEach(([nx, nz], i) => {
        const node = new THREE.Mesh(nodeGeo, matteObsidianMat);
        node.position.set(nx, 0.15, nz);
        node.castShadow = !isSoftwareGl;
        group.add(node);

        const cap = new THREE.Mesh(smallCylGeo, i < 2 ? accentMat : brushedSteelMat);
        cap.position.set(nx, 0.34, nz);
        group.add(cap);
      });
    }

    // Invisible simplified proxy collider on dedicated raycast layer 1 for zero-jank picking
    const proxyGeo = trackGeo(new THREE.BoxGeometry(4.6, 0.56, 4.6));
    const proxyMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
    const proxyMesh = new THREE.Mesh(proxyGeo, proxyMat);
    proxyMesh.position.y = 0.28;
    proxyMesh.layers.set(1);
    proxyMesh.userData.layerId = spec.id;
    group.add(proxyMesh);

    root.add(group);
    layers.push({
      id: spec.id,
      group,
      proxyMesh,
      highlightMaterials,
      assembledY: spec.assembledY,
      explodedY: spec.explodedY,
      baseEmissiveHex: new THREE.Color(spec.accentHex).getHex(),
    });
  }

  // Vertical Precision Signal Conduits (TubeGeometry) connecting all 5 strata cleanly
  const conduitMeshes: THREE.Mesh[] = [];
  const conduitMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe69924,
      emissive: 0xc97a10,
      emissiveIntensity: 0.24,
      roughness: 0.24,
      metalness: 0.85,
      transparent: true,
      opacity: 0.72,
    })
  );
  const conduitCorners = [
    [-1.42, -1.42],
    [1.42, -1.42],
    [-1.42, 1.42],
    [1.42, 1.42],
  ];
  for (const [cx, cz] of conduitCorners) {
    const curve = new THREE.LineCurve3(
      new THREE.Vector3(cx, 0.42, cz),
      new THREE.Vector3(cx, 1.42, cz)
    );
    const tubeGeo = trackGeo(new THREE.TubeGeometry(curve, 8, 0.026, 10, false));
    const tubeMesh = new THREE.Mesh(tubeGeo, conduitMat);
    root.add(tubeMesh);
    conduitMeshes.push(tubeMesh);
  }

  // Instanced alignment fastener pins (> 20 repeated items grouped in InstancedMesh)
  const pinGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.08, 10));
  const pinCount = 24;
  const pinInstances = new THREE.InstancedMesh(pinGeo, brushedSteelMat, pinCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < pinCount; i++) {
    const angle = (i / pinCount) * Math.PI * 2;
    dummy.position.set(Math.cos(angle) * 2.55, 0.04, Math.sin(angle) * 2.55);
    dummy.rotation.set(0, angle, 0);
    dummy.updateMatrix();
    pinInstances.setMatrixAt(i, dummy.matrix);
  }
  pinInstances.instanceMatrix.needsUpdate = true;
  pinInstances.computeBoundingSphere();
  root.add(pinInstances);

  return {
    root,
    layers,
    conduitMeshes,
    pinInstances,
    disposables: {
      geometries,
      materials,
      textures,
    },
  };
}
