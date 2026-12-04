import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Eye, Layers, Maximize2, RotateCcw } from 'lucide-react';
import type {
  PlanetaryFault,
  PlanetaryMode,
  PlanetaryResult,
} from './planetaryGearPhysics';

interface PlanetaryGear3DCanvasProps {
  mode: PlanetaryMode;
  zSun: number;
  zPlanet: number;
  zRing: number;
  numPlanets: number;
  moduleMm: number;
  result: PlanetaryResult;
  fault: PlanetaryFault;
  isPlaying: boolean;
  simSpeed: number;
  explodedPct: number;
  cutawayCarrier: boolean;
}

type CameraPreset = 'iso' | 'front' | 'side';

const CAMERA_PRESETS: Record<
  CameraPreset,
  { yaw: number; pitch: number; dist: number; target: [number, number, number] }
> = {
  iso: { yaw: 0.62, pitch: 0.42, dist: 310, target: [0, 0, 0] },
  front: { yaw: 0.0, pitch: 0.04, dist: 290, target: [0, 0, 0] },
  side: { yaw: Math.PI / 2 - 0.12, pitch: 0.14, dist: 300, target: [0, 0, 0] },
};

const RPM_TO_RAD_PER_SEC = (2 * Math.PI) / 60;

/**
 * Generates an extruded external spur gear with involute-approximated trapezoidal teeth.
 */
function createExternalGearGeometry(
  teeth: number,
  moduleMm: number,
  faceWidthMm: number,
  boreRadiusMm: number
): THREE.ExtrudeGeometry {
  const pitchR = (moduleMm * teeth) / 2;
  const rootR = Math.max(boreRadiusMm + 2, pitchR - 1.15 * moduleMm);
  const tipR = pitchR + 0.85 * moduleMm;
  const pitchStep = (Math.PI * 2) / teeth;

  const shape = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a0 = i * pitchStep;
    const aRoot1 = a0 - pitchStep * 0.30;
    const aPitch1 = a0 - pitchStep * 0.21;
    const aTip1 = a0 - pitchStep * 0.11;
    const aTip2 = a0 + pitchStep * 0.11;
    const aPitch2 = a0 + pitchStep * 0.21;
    const aRoot2 = a0 + pitchStep * 0.30;

    const p1x = Math.cos(aRoot1) * rootR;
    const p1y = Math.sin(aRoot1) * rootR;
    if (i === 0) {
      shape.moveTo(p1x, p1y);
    } else {
      shape.lineTo(p1x, p1y);
    }
    shape.lineTo(Math.cos(aPitch1) * pitchR, Math.sin(aPitch1) * pitchR);
    shape.lineTo(Math.cos(aTip1) * tipR, Math.sin(aTip1) * tipR);
    shape.lineTo(Math.cos(aTip2) * tipR, Math.sin(aTip2) * tipR);
    shape.lineTo(Math.cos(aPitch2) * pitchR, Math.sin(aPitch2) * pitchR);
    shape.lineTo(Math.cos(aRoot2) * rootR, Math.sin(aRoot2) * rootR);
  }
  shape.closePath();

  if (boreRadiusMm > 1) {
    const bore = new THREE.Path();
    bore.absarc(0, 0, boreRadiusMm, 0, Math.PI * 2, true);
    shape.holes.push(bore);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: faceWidthMm,
    bevelEnabled: true,
    bevelThickness: 0.35,
    bevelSize: 0.18,
    bevelSegments: 2,
    curveSegments: 24,
  });
  geo.translate(0, 0, -faceWidthMm / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an extruded internal ring gear housing with internal teeth and flange outer rim.
 */
function createInternalRingGearGeometry(
  teeth: number,
  moduleMm: number,
  faceWidthMm: number,
  outerRadiusMm: number
): THREE.ExtrudeGeometry {
  const pitchR = (moduleMm * teeth) / 2;
  const innerTipR = pitchR - 0.85 * moduleMm; // points inward toward planets
  const innerRootR = Math.min(outerRadiusMm - 4, pitchR + 1.15 * moduleMm);
  const pitchStep = (Math.PI * 2) / teeth;

  const outerShape = new THREE.Shape();
  outerShape.absarc(0, 0, outerRadiusMm, 0, Math.PI * 2, false);

  // Winding order opposite to outer circle for internal hole
  const hole = new THREE.Path();
  for (let i = teeth - 1; i >= 0; i--) {
    const a0 = i * pitchStep;
    const aRoot2 = a0 + pitchStep * 0.30;
    const aPitch2 = a0 + pitchStep * 0.21;
    const aTip2 = a0 + pitchStep * 0.11;
    const aTip1 = a0 - pitchStep * 0.11;
    const aPitch1 = a0 - pitchStep * 0.21;
    const aRoot1 = a0 - pitchStep * 0.30;

    const sx = Math.cos(aRoot2) * innerRootR;
    const sy = Math.sin(aRoot2) * innerRootR;
    if (i === teeth - 1) {
      hole.moveTo(sx, sy);
    } else {
      hole.lineTo(sx, sy);
    }
    hole.lineTo(Math.cos(aPitch2) * pitchR, Math.sin(aPitch2) * pitchR);
    hole.lineTo(Math.cos(aTip2) * innerTipR, Math.sin(aTip2) * innerTipR);
    hole.lineTo(Math.cos(aTip1) * innerTipR, Math.sin(aTip1) * innerTipR);
    hole.lineTo(Math.cos(aPitch1) * pitchR, Math.sin(aPitch1) * pitchR);
    hole.lineTo(Math.cos(aRoot1) * innerRootR, Math.sin(aRoot1) * innerRootR);
  }
  hole.closePath();
  outerShape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outerShape, {
    depth: faceWidthMm,
    bevelEnabled: true,
    bevelThickness: 0.35,
    bevelSize: 0.18,
    bevelSegments: 2,
    curveSegments: 32,
  });
  geo.translate(0, 0, -faceWidthMm / 2);
  geo.computeVertexNormals();
  return geo;
}

export function PlanetaryGear3DCanvas({
  mode,
  zSun,
  zPlanet,
  zRing,
  numPlanets,
  moduleMm,
  result,
  fault,
  isPlaying,
  simSpeed,
  explodedPct,
  cutawayCarrier,
}: PlanetaryGear3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPreset | null>('iso');

  const camRef = useRef<{
    yaw: number;
    pitch: number;
    dist: number;
    target: [number, number, number];
  }>({
    ...CAMERA_PRESETS.iso,
    target: [...CAMERA_PRESETS.iso.target],
  });

  const dragRef = useRef<{
    mode: 'none' | 'orbit' | 'pan';
    x: number;
    y: number;
  }>({ mode: 'none', x: 0, y: 0 });

  const latestRef = useRef({
    mode,
    zSun,
    zPlanet,
    zRing,
    numPlanets,
    moduleMm,
    result,
    fault,
    isPlaying,
    simSpeed,
    explodedPct,
    cutawayCarrier,
  });

  useEffect(() => {
    latestRef.current = {
      mode,
      zSun,
      zPlanet,
      zRing,
      numPlanets,
      moduleMm,
      result,
      fault,
      isPlaying,
      simSpeed,
      explodedPct,
      cutawayCarrier,
    };
  }, [
    mode,
    zSun,
    zPlanet,
    zRing,
    numPlanets,
    moduleMm,
    result,
    fault,
    isPlaying,
    simSpeed,
    explodedPct,
    cutawayCarrier,
  ]);

  const anglesRef = useRef({
    sun: 0,
    carrier: 0,
    ring: 0,
  });

  const rebuildSceneRef = useRef<(() => void) | null>(null);

  // Initialize Three.js WebGL stage once on mount
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 760;
    const height = container.clientHeight || 500;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a101d');
    scene.fog = new THREE.FogExp2('#0a101d', 0.0012);

    const camera = new THREE.PerspectiveCamera(36, width / height, 2, 3000);
    camera.up.set(0, 1, 0);

    // Lighting rig
    const hemi = new THREE.HemisphereLight('#f1f5f9', '#1e293b', 1.05);
    hemi.position.set(0, 260, 0);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fffbeb', 2.25);
    keyLight.position.set(160, 210, 240);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#7dd3fc', 0.9);
    fillLight.position.set(-190, -140, 160);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#fde68a', 0.75);
    rimLight.position.set(0, -180, -220);
    scene.add(rimLight);

    // Faint reference shop floor grid below the gearbox
    const floorGrid = new THREE.GridHelper(460, 20, '#334155', '#1e293b');
    floorGrid.position.y = -115;
    scene.add(floorGrid);

    // PBR Materials
    const sunMat = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      roughness: 0.28,
      metalness: 0.72,
    });
    const planetMat = new THREE.MeshStandardMaterial({
      color: '#0ea5e9',
      roughness: 0.26,
      metalness: 0.76,
    });
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#64748b',
      roughness: 0.38,
      metalness: 0.68,
    });
    const carrierMat = new THREE.MeshStandardMaterial({
      color: '#334155',
      roughness: 0.42,
      metalness: 0.62,
      transparent: true,
      opacity: 0.92,
    });
    const shaftMat = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.2,
      metalness: 0.88,
    });
    const boltMat = new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      roughness: 0.3,
      metalness: 0.82,
    });
    const clampMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#991b1b',
      emissiveIntensity: 0.4,
      roughness: 0.35,
    });

    // Dynamic Assembly Group
    const assemblyGroup = new THREE.Group();
    scene.add(assemblyGroup);

    let sunGroup = new THREE.Group();
    let carrierGroup = new THREE.Group();
    let ringGroup = new THREE.Group();
    let planetMeshes: { mesh: THREE.Mesh; phi: number }[] = [];
    const disposableGeometries: THREE.BufferGeometry[] = [];

    const clearAssembly = () => {
      assemblyGroup.clear();
      for (const g of disposableGeometries) {
        g.dispose();
      }
      disposableGeometries.length = 0;
      planetMeshes = [];
    };

    const buildAssembly = () => {
      clearAssembly();
      const st = latestRef.current;
      // Visual display scale factor so any module 1.5..5 fits cleanly in ~170mm viewport
      const visualScale = Math.max(0.55, Math.min(1.6, 86 / Math.max(25, st.result.ringPitchDiaMm * 0.5)));
      const faceW = 24;
      const m = st.moduleMm * visualScale;

      sunGroup = new THREE.Group();
      carrierGroup = new THREE.Group();
      ringGroup = new THREE.Group();
      assemblyGroup.add(ringGroup);
      assemblyGroup.add(carrierGroup);
      assemblyGroup.add(sunGroup);

      // 1. Sun Gear + Input Shaft
      const sunBore = Math.max(6, (m * st.zSun) / 2 * 0.38);
      const sunGeo = createExternalGearGeometry(st.zSun, m, faceW, sunBore);
      disposableGeometries.push(sunGeo);
      const sunMesh = new THREE.Mesh(sunGeo, sunMat);
      sunMesh.castShadow = true;
      sunMesh.receiveShadow = true;
      sunGroup.add(sunMesh);

      const sunShaftGeo = new THREE.CylinderGeometry(sunBore * 0.96, sunBore * 0.96, 82, 24);
      disposableGeometries.push(sunShaftGeo);
      const sunShaft = new THREE.Mesh(sunShaftGeo, shaftMat);
      sunShaft.rotation.x = Math.PI / 2;
      sunShaft.position.z = 32;
      sunGroup.add(sunShaft);

      // Keyway visual indicator on sun shaft to make RPM rotation unmistakable
      const keyGeo = new THREE.BoxGeometry(3.2, 3.2, 48);
      disposableGeometries.push(keyGeo);
      const keyMesh = new THREE.Mesh(keyGeo, sunMat);
      keyMesh.position.set(sunBore * 0.96, 0, 40);
      sunGroup.add(keyMesh);

      // 2. Planet Carrier Spider + Pins + Planets
      const rC = (m * (st.zSun + st.zPlanet)) / 2;
      const planetBore = Math.max(4.5, (m * st.zPlanet) / 2 * 0.36);
      const planetGeo = createExternalGearGeometry(st.zPlanet, m, faceW - 1, planetBore);
      disposableGeometries.push(planetGeo);
      const pinGeo = new THREE.CylinderGeometry(planetBore * 0.94, planetBore * 0.94, faceW + 18, 20);
      disposableGeometries.push(pinGeo);

      // Rear Carrier Flange Plate & Output Shaft
      const rearPlateGeo = new THREE.CylinderGeometry(rC + planetBore + 8, rC + planetBore + 8, 9, 36);
      disposableGeometries.push(rearPlateGeo);
      const rearPlate = new THREE.Mesh(rearPlateGeo, carrierMat);
      rearPlate.rotation.x = Math.PI / 2;
      rearPlate.position.z = -(faceW / 2 + 8);
      carrierGroup.add(rearPlate);

      const carrierShaftGeo = new THREE.CylinderGeometry(sunBore * 1.15, sunBore * 1.15, 58, 24);
      disposableGeometries.push(carrierShaftGeo);
      const carrierShaft = new THREE.Mesh(carrierShaftGeo, shaftMat);
      carrierShaft.rotation.x = Math.PI / 2;
      carrierShaft.position.z = -(faceW / 2 + 36);
      carrierGroup.add(carrierShaft);

      for (let k = 0; k < st.numPlanets; k++) {
        const phi = (2 * Math.PI * k) / st.numPlanets;
        const px = Math.cos(phi) * rC;
        const py = Math.sin(phi) * rC;

        // Carrier Arm Spider Strut
        const armGeo = new THREE.BoxGeometry(rC, 12, 7);
        disposableGeometries.push(armGeo);
        const arm = new THREE.Mesh(armGeo, carrierMat);
        arm.position.set(px * 0.5, py * 0.5, -(faceW / 2 + 8));
        arm.rotation.z = phi;
        carrierGroup.add(arm);

        // Hardened Carrier Pin
        const pin = new THREE.Mesh(pinGeo, shaftMat);
        pin.rotation.x = Math.PI / 2;
        pin.position.set(px, py, 0);
        carrierGroup.add(pin);

        // Planet Gear
        const pMesh = new THREE.Mesh(planetGeo, planetMat);
        pMesh.position.set(px, py, 0);
        pMesh.castShadow = true;
        pMesh.receiveShadow = true;
        carrierGroup.add(pMesh);
        planetMeshes.push({ mesh: pMesh, phi });
      }

      // 3. Internal Ring Gear Housing + Mounting Flange Bolts
      const ringPitchR = (m * st.zRing) / 2;
      const ringOuterR = ringPitchR + 13;
      const ringGeo = createInternalRingGearGeometry(st.zRing, m, faceW + 2, ringOuterR);
      disposableGeometries.push(ringGeo);
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.castShadow = true;
      ringMesh.receiveShadow = true;
      ringGroup.add(ringMesh);

      const boltGeo = new THREE.CylinderGeometry(2.6, 2.6, faceW + 8, 8);
      disposableGeometries.push(boltGeo);
      for (let b = 0; b < 12; b++) {
        const ang = (b / 12) * Math.PI * 2;
        const bolt = new THREE.Mesh(boltGeo, boltMat);
        bolt.rotation.x = Math.PI / 2;
        bolt.position.set(
          Math.cos(ang) * (ringOuterR - 5),
          Math.sin(ang) * (ringOuterR - 5),
          0
        );
        ringGroup.add(bolt);
      }

      // Fixed-ground visual brake/clamp indicator on grounded member
      const modeFixed = st.mode;
      if (modeFixed.startsWith('ring-fixed')) {
        const lockLugGeo = new THREE.BoxGeometry(16, 18, 22);
        disposableGeometries.push(lockLugGeo);
        const lockLug = new THREE.Mesh(lockLugGeo, clampMat);
        lockLug.position.set(0, ringOuterR + 8, 0);
        ringGroup.add(lockLug);
      } else if (modeFixed.startsWith('carrier-fixed')) {
        const lockLugGeo = new THREE.BoxGeometry(18, 18, 20);
        disposableGeometries.push(lockLugGeo);
        const lockLug = new THREE.Mesh(lockLugGeo, clampMat);
        lockLug.position.set(0, -sunBore * 1.4, -(faceW / 2 + 42));
        carrierGroup.add(lockLug);
      } else if (modeFixed.startsWith('sun-fixed')) {
        const lockLugGeo = new THREE.BoxGeometry(16, 16, 20);
        disposableGeometries.push(lockLugGeo);
        const lockLug = new THREE.Mesh(lockLugGeo, clampMat);
        lockLug.position.set(0, sunBore * 1.4, 56);
        sunGroup.add(lockLug);
      }
    };

    rebuildSceneRef.current = buildAssembly;
    buildAssembly();

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const st = latestRef.current;

      // Fault color feedback
      if (st.fault === 'sun-spalling') {
        sunMat.color.set('#ef4444');
        planetMat.color.set('#0ea5e9');
      } else if (st.fault === 'bearing-imbalance') {
        sunMat.color.set('#f59e0b');
        planetMat.color.set('#f97316');
      } else if (st.fault === 'low-lube') {
        sunMat.color.set('#dc2626');
        planetMat.color.set('#e11d48');
      } else {
        sunMat.color.set('#f59e0b');
        planetMat.color.set('#0ea5e9');
      }

      carrierMat.opacity = st.cutawayCarrier ? 0.3 : 0.94;
      carrierMat.transparent = st.cutawayCarrier;

      // Advance kinematic angles
      if (st.isPlaying) {
        const speedMult = st.simSpeed * 0.16; // scaled for crystal-clear visual tooth meshing
        anglesRef.current.sun += st.result.omegaSunRpm * RPM_TO_RAD_PER_SEC * dt * speedMult;
        anglesRef.current.carrier +=
          st.result.omegaCarrierRpm * RPM_TO_RAD_PER_SEC * dt * speedMult;
        anglesRef.current.ring += st.result.omegaRingRpm * RPM_TO_RAD_PER_SEC * dt * speedMult;
      }

      const thetaS = anglesRef.current.sun;
      const thetaC = anglesRef.current.carrier;
      const thetaR = anglesRef.current.ring;

      // Exact tooth-meshing phase offsets
      const psiP0 = st.zPlanet % 2 === 0 ? Math.PI / st.zPlanet : 0;
      const psiR0 = st.zPlanet % 2 === 0 ? 0 : Math.PI / st.zRing;

      sunGroup.rotation.z = thetaS;
      carrierGroup.rotation.z = thetaC;
      ringGroup.rotation.z = thetaR + psiR0;

      for (const { mesh, phi } of planetMeshes) {
        mesh.rotation.z =
          phi + (st.zSun / st.zPlanet) * (phi - (thetaS - thetaC)) + psiP0;
      }

      // Exploded axial view along Z
      const ex = (st.explodedPct / 100) * 68;
      sunGroup.position.z = ex;
      carrierGroup.position.z = -ex * 0.45;
      ringGroup.position.z = -ex * 0.95;

      // Orbit Camera
      const { yaw, pitch, dist, target } = camRef.current;
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      camera.position.set(
        target[0] + dist * cosP * Math.sin(yaw),
        target[1] + dist * sinP,
        target[2] + dist * cosP * Math.cos(yaw)
      );
      camera.lookAt(target[0], target[1], target[2]);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || 760;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      clearAssembly();
      renderer.dispose();
    };
  }, []);

  // Rebuild 3D gears whenever tooth count / module / mode clamp changes
  useEffect(() => {
    rebuildSceneRef.current?.();
  }, [zSun, zPlanet, zRing, numPlanets, moduleMm, mode]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const isPan = e.button === 2 || e.button === 1 || e.shiftKey;
    dragRef.current = {
      mode: isPan ? 'pan' : 'orbit',
      x: e.clientX,
      y: e.clientY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.mode === 'none') return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    setActivePreset(null);

    const cs = camRef.current;
    if (dragRef.current.mode === 'orbit') {
      cs.yaw -= dx * 0.008;
      cs.pitch = Math.max(-1.2, Math.min(1.35, cs.pitch + dy * 0.007));
    } else {
      const panScale = cs.dist * 0.0014;
      cs.target[0] -= dx * panScale * Math.cos(cs.yaw);
      cs.target[1] += dy * panScale;
      cs.target[2] += dx * panScale * Math.sin(cs.yaw);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.mode = 'none';
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    camRef.current.dist = Math.max(130, Math.min(620, camRef.current.dist + e.deltaY * 0.25));
  };

  const applyPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    const p = CAMERA_PRESETS[preset];
    camRef.current = {
      yaw: p.yaw,
      pitch: p.pitch,
      dist: p.dist,
      target: [...p.target],
    };
  };

  return (
    <div className="fanuc-hw-scope relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0a101d] shadow-2xl">
      {/* Top 3D Live Overlay Badges */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            style={{
              backgroundColor: result.assemblyValid
                ? 'rgba(6, 78, 59, 0.88)'
                : 'rgba(153, 27, 27, 0.92)',
              borderColor: result.assemblyValid ? '#34d399' : '#f87171',
              color: result.assemblyValid ? '#a7f3d0' : '#fecaca',
            }}
            className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold backdrop-blur-md"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                result.assemblyValid ? 'bg-emerald-400' : 'animate-ping bg-rose-400'
              }`}
            />
            {result.assemblyValid
              ? `MESH OK · Zs=${zSun} Zp=${zPlanet} Zr=${zRing} (N=${numPlanets})`
              : 'GEOMETRY INTERFERENCE'}
          </span>

          <span
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.86)',
              borderColor: 'rgba(71, 85, 105, 0.75)',
              color: '#fcd34d',
            }}
            className="rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold backdrop-blur-md"
          >
            Ratio i = {result.ratio.toFixed(2)}:1 {result.isReversed ? '(REV)' : ''}
          </span>
        </div>

        <span
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.86)',
            borderColor: '#0284c7',
            color: '#7dd3fc',
          }}
          className="rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold backdrop-blur-md"
        >
          SUN {result.omegaSunRpm.toFixed(0)} · CAR {result.omegaCarrierRpm.toFixed(0)} · RING{' '}
          {result.omegaRingRpm.toFixed(0)} RPM
        </span>
      </div>

      {/* Main 3D WebGL Viewport */}
      <div
        ref={mountRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        onContextMenu={(e) => e.preventDefault()}
        role="img"
        aria-label="3D Planetary Epicyclic Gear Train Simulator"
        className="h-[430px] w-full cursor-grab select-none touch-none active:cursor-grabbing sm:h-[500px]"
      />

      {/* Bottom 3D Camera Presets Bar */}
      <div
        style={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }}
        className="flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2 text-[11px]"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'iso', label: 'Iso 3D' },
              { id: 'front', label: 'Front Mesh' },
              { id: 'side', label: 'Side Cutaway' },
            ] as const
          ).map((p) => {
            const active = activePreset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                style={{
                  backgroundColor: active ? '#f59e0b' : '#1e293b',
                  color: active ? '#0f172a' : '#cbd5e1',
                  borderColor: active ? '#d97706' : '#334155',
                }}
                className="hw-key border px-2.5 py-1 font-mono text-[10px] font-black uppercase transition"
              >
                {p.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => applyPreset('iso')}
            style={{ backgroundColor: '#1e293b', color: '#cbd5e1', borderColor: '#334155' }}
            className="hw-key inline-flex items-center gap-1 border px-2 py-1 font-mono text-[10px]"
            title="Reset 3D View"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-slate-300">
          <span className="hidden items-center gap-1 text-slate-400 sm:inline-flex">
            <Maximize2 className="h-3 w-3" />
            Orbit: Drag • Pan: Shift+Drag • Zoom: Scroll
          </span>
          <span className="inline-flex items-center gap-1 text-amber-300">
            <Eye className="h-3 w-3" />
            m = {moduleMm} mm
          </span>
          <span className="inline-flex items-center gap-1 text-sky-300">
            <Layers className="h-3 w-3" />
            D_R = {result.ringPitchDiaMm.toFixed(0)} mm
          </span>
        </div>
      </div>
    </div>
  );
}
