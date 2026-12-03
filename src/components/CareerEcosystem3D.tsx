import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Expand, Pause, Play, RotateCcw } from 'lucide-react';
import type { ModuleId } from '../types/career';

export interface ModuleNodeMeta {
  id: ModuleId;
  number: string;
  label: string;
  summary: string;
  colorHex: number;
  progress: number; // 0..100
}

interface CareerEcosystem3DProps {
  modules: ModuleNodeMeta[];
  readinessPct: number;
  heightClass?: string;
  onSelectModule?: (moduleId: ModuleId) => void;
  compact?: boolean;
}

type CameraPreset = 'overview' | 'top' | 'detail';

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _tmpColor = new THREE.Color();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createRadialFloorTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;

    const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, size * 0.48);
    grad.addColorStop(0, 'rgba(37, 99, 235, 0.28)');
    grad.addColorStop(0.55, 'rgba(109, 40, 217, 0.12)');
    grad.addColorStop(1, 'rgba(11, 19, 43, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Concentric precision calibration rings
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1.5;
    [85, 145, 205].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Radial ticks
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.28)';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 65, cy + Math.sin(a) * 65);
      ctx.lineTo(cx + Math.cos(a) * 212, cy + Math.sin(a) * 212);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const CareerEcosystem3D: React.FC<CareerEcosystem3DProps> = ({
  modules,
  readinessPct,
  heightClass = 'h-[430px] sm:h-[490px]',
  onSelectModule,
  compact = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [autoSpin, setAutoSpin] = useState<boolean>(true);
  const [expansion, setExpansion] = useState<number>(0.2); // 0..1
  const [preset, setPreset] = useState<CameraPreset>('overview');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(compact);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  // Refs synced into the Three.js animation loop without remounting WebGL
  const autoSpinRef = useRef(autoSpin);
  const expansionRef = useRef(expansion);
  const selectedIndexRef = useRef(selectedIndex);
  const hoveredIndexRef = useRef<number | null>(hoveredIndex);
  const modulesRef = useRef(modules);
  const onSelectModuleRef = useRef(onSelectModule);
  const cameraTargetPresetRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    lookAt: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(0, 3.2, 8.6),
    lookAt: new THREE.Vector3(0, 0, 0),
  });

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    expansionRef.current = expansion;
  }, [expansion]);

  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  useEffect(() => {
    hoveredIndexRef.current = hoveredIndex;
  }, [hoveredIndex]);

  useEffect(() => {
    modulesRef.current = modules;
  }, [modules]);

  useEffect(() => {
    onSelectModuleRef.current = onSelectModule;
  }, [onSelectModule]);

  const triggerPreset = (nextPreset: CameraPreset) => {
    setPreset(nextPreset);
    if (nextPreset === 'overview') {
      cameraTargetPresetRef.current = {
        active: true,
        pos: new THREE.Vector3(0, 3.1, 8.6),
        lookAt: new THREE.Vector3(0, 0, 0),
      };
    } else if (nextPreset === 'top') {
      cameraTargetPresetRef.current = {
        active: true,
        pos: new THREE.Vector3(0.01, 8.4, 2.2),
        lookAt: new THREE.Vector3(0, 0, 0),
      };
    } else {
      cameraTargetPresetRef.current = {
        active: true,
        pos: new THREE.Vector3(3.9, 1.8, 4.9),
        lookAt: new THREE.Vector3(0, 0, 0),
      };
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setAutoSpin(false);
    }

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 460;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const dom = renderer.domElement;
    dom.style.display = 'block';
    dom.style.width = '100%';
    dom.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(dom);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => {
      setWebglUnavailable(false);
    };
    dom.addEventListener('webglcontextlost', handleContextLost);
    dom.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(0x0b132b);
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2(0x0b132b, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 3.1, 8.6);

    const controls = new OrbitControls(camera, dom);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.4;
    controls.maxDistance = 13.5;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI * 0.48;

    const handleControlsStart = () => {
      cameraTargetPresetRef.current.active = false;
    };
    controls.addEventListener('start', handleControlsStart);

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.2);
    keyLight.position.set(5.5, 8.0, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7c3aed, 1.55);
    rimLight.position.set(-6, 3.5, -5.5);
    scene.add(rimLight);

    const accentPoint = new THREE.PointLight(0x3b82f6, 2.4, 12);
    accentPoint.position.set(0, 0.2, 0);
    scene.add(accentPoint);

    // Ground Calibration Plane (Z-fighting safe)
    const floorTex = createRadialFloorTexture();
    floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const floorGeo = new THREE.PlaneGeometry(11, 11);
    const floorMat = new THREE.MeshBasicMaterial({
      map: floorTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -2.15;
    scene.add(floorMesh);

    const shadowReceiverGeo = new THREE.CircleGeometry(5.2, 48);
    const shadowReceiverMat = new THREE.MeshStandardMaterial({
      color: 0x091024,
      roughness: 0.92,
      metalness: 0.1,
    });
    const shadowReceiver = new THREE.Mesh(shadowReceiverGeo, shadowReceiverMat);
    shadowReceiver.rotation.x = -Math.PI / 2;
    shadowReceiver.position.y = -2.18;
    shadowReceiver.receiveShadow = !isSoftwareGl;
    scene.add(shadowReceiver);

    // Track disposable resources
    const disposables: Array<{ dispose: () => void }> = [
      envTex,
      floorTex,
      floorGeo,
      floorMat,
      shadowReceiverGeo,
      shadowReceiverMat,
    ];

    // =========================================================================
    // 1. COMPOSITE CENTRAL CAREER CORE (7-part THREE.Group)
    // =========================================================================
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const coreCrystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x2563eb,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.35,
      metalness: 0.15,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const brushedTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.88,
      roughness: 0.22,
    });
    const darkAnodizedMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.35,
      roughness: 0.72,
    });
    const purpleAccentMat = new THREE.MeshStandardMaterial({
      color: 0x7c3aed,
      emissive: 0x5b21b6,
      emissiveIntensity: 0.45,
      metalness: 0.55,
      roughness: 0.28,
    });
    disposables.push(coreCrystalMat, brushedTitaniumMat, darkAnodizedMat, purpleAccentMat);

    // Part 1: Inner faceted crystal core
    const crystalGeo = new THREE.IcosahedronGeometry(0.66, 0);
    const crystalMesh = new THREE.Mesh(crystalGeo, coreCrystalMat);
    crystalMesh.castShadow = !isSoftwareGl;
    coreGroup.add(crystalMesh);
    disposables.push(crystalGeo);

    // Part 2 & 3: Lathed polar spindle end-caps (top & bottom)
    const lathePts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.28, 0.0),
      new THREE.Vector2(0.22, 0.16),
      new THREE.Vector2(0.09, 0.34),
      new THREE.Vector2(0.0, 0.38),
    ];
    const capGeo = new THREE.LatheGeometry(lathePts, 24);
    const topCap = new THREE.Mesh(capGeo, darkAnodizedMat);
    topCap.position.y = 0.62;
    const botCap = new THREE.Mesh(capGeo, darkAnodizedMat);
    botCap.rotation.x = Math.PI;
    botCap.position.y = -0.62;
    coreGroup.add(topCap, botCap);
    disposables.push(capGeo);

    // Part 4, 5, 6: Three counter-rotating precision gimbal rings
    const outerGimbalGeo = new THREE.TorusGeometry(1.18, 0.045, 16, 64);
    const midGimbalGeo = new THREE.TorusGeometry(0.96, 0.036, 16, 56);
    const innerGimbalGeo = new THREE.TorusGeometry(0.79, 0.028, 12, 48);

    const outerGimbal = new THREE.Mesh(outerGimbalGeo, brushedTitaniumMat);
    const midGimbal = new THREE.Mesh(midGimbalGeo, purpleAccentMat);
    const innerGimbal = new THREE.Mesh(innerGimbalGeo, brushedTitaniumMat);
    outerGimbal.castShadow = !isSoftwareGl;
    coreGroup.add(outerGimbal, midGimbal, innerGimbal);
    disposables.push(outerGimbalGeo, midGimbalGeo, innerGimbalGeo);

    // Part 7: Grounded pedestal base beneath core
    const pedestalShape = new THREE.Shape();
    const sides = 8;
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2 + Math.PI / 8;
      const x = Math.cos(a) * 0.92;
      const y = Math.sin(a) * 0.92;
      if (i === 0) pedestalShape.moveTo(x, y);
      else pedestalShape.lineTo(x, y);
    }
    pedestalShape.closePath();
    const pedestalGeo = new THREE.ExtrudeGeometry(pedestalShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    pedestalGeo.rotateX(Math.PI / 2);
    const pedestalMesh = new THREE.Mesh(pedestalGeo, darkAnodizedMat);
    pedestalMesh.position.y = -2.0;
    pedestalMesh.receiveShadow = !isSoftwareGl;
    scene.add(pedestalMesh);
    disposables.push(pedestalGeo);

    // =========================================================================
    // 2. EIGHT COMPOSITE MODULE SATELLITE NODES + OPTICAL TETHERS
    // =========================================================================
    const constellationGroup = new THREE.Group();
    scene.add(constellationGroup);

    // Shared geometries for module node components (4 parts per module node)
    const nodeBaseShape = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.cos(a) * 0.34;
      const y = Math.sin(a) * 0.34;
      if (i === 0) nodeBaseShape.moveTo(x, y);
      else nodeBaseShape.lineTo(x, y);
    }
    nodeBaseShape.closePath();
    const nodeBaseGeo = new THREE.ExtrudeGeometry(nodeBaseShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2,
    });
    nodeBaseGeo.rotateX(Math.PI / 2);

    const nodeCollarGeo = new THREE.TorusGeometry(0.32, 0.022, 10, 24);
    nodeCollarGeo.rotateX(Math.PI / 2);
    const nodePrismGeo = new THREE.OctahedronGeometry(0.22, 0);
    const nodeCapGeo = new THREE.ConeGeometry(0.11, 0.14, 6);
    const hitProxyGeo = new THREE.SphereGeometry(0.55, 10, 10);
    const hitProxyMat = new THREE.MeshBasicMaterial({ visible: false });

    disposables.push(nodeBaseGeo, nodeCollarGeo, nodePrismGeo, nodeCapGeo, hitProxyGeo, hitProxyMat);

    interface SatelliteRecord {
      group: THREE.Group;
      prism: THREE.Mesh;
      prismMat: THREE.MeshStandardMaterial;
      collarMat: THREE.MeshStandardMaterial;
      proxy: THREE.Mesh;
      tether: THREE.Mesh;
      baseAngle: number;
      currentRadius: number;
      currentScale: number;
      verticalPhase: number;
    }

    const satellites: SatelliteRecord[] = [];
    const clickableProxies: THREE.Object3D[] = [];

    const initialModules = modulesRef.current;
    for (let i = 0; i < initialModules.length; i++) {
      const mod = initialModules[i];
      const baseAngle = (i / initialModules.length) * Math.PI * 2;
      const nodeGroup = new THREE.Group();

      const prismMat = new THREE.MeshStandardMaterial({
        color: mod.colorHex,
        emissive: mod.colorHex,
        emissiveIntensity: 0.35,
        metalness: 0.25,
        roughness: 0.22,
      });
      const collarMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.85,
        roughness: 0.25,
      });
      disposables.push(prismMat, collarMat);

      // Part 1: Hexagonal beveled base
      const baseMesh = new THREE.Mesh(nodeBaseGeo, darkAnodizedMat);
      baseMesh.position.y = -0.14;
      baseMesh.castShadow = !isSoftwareGl;

      // Part 2: Metallic collar ring
      const collarMesh = new THREE.Mesh(nodeCollarGeo, collarMat);
      collarMesh.position.y = -0.06;

      // Part 3: Core crystal prism
      const prismMesh = new THREE.Mesh(nodePrismGeo, prismMat);
      prismMesh.position.y = 0.16;
      prismMesh.castShadow = !isSoftwareGl;

      // Part 4: Top crown indicator
      const capMesh = new THREE.Mesh(nodeCapGeo, brushedTitaniumMat);
      capMesh.position.y = 0.44;

      // Invisible raycast proxy on layer 1
      const proxy = new THREE.Mesh(hitProxyGeo, hitProxyMat);
      proxy.layers.set(1);
      proxy.userData.moduleIndex = i;

      nodeGroup.add(baseMesh, collarMesh, prismMesh, capMesh, proxy);
      constellationGroup.add(nodeGroup);
      clickableProxies.push(proxy);

      // Optical tether connecting core to node
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.cos(baseAngle) * 1.4, 0.35, Math.sin(baseAngle) * 1.4),
        new THREE.Vector3(Math.cos(baseAngle) * 2.8, 0, Math.sin(baseAngle) * 2.8),
      ]);
      const tetherGeo = new THREE.TubeGeometry(curve, 18, 0.015, 6, false);
      const tetherMat = new THREE.MeshBasicMaterial({
        color: mod.colorHex,
        transparent: true,
        opacity: 0.35,
      });
      const tetherMesh = new THREE.Mesh(tetherGeo, tetherMat);
      constellationGroup.add(tetherMesh);
      disposables.push(tetherGeo, tetherMat);

      satellites.push({
        group: nodeGroup,
        prism: prismMesh,
        prismMat,
        collarMat,
        proxy,
        tether: tetherMesh,
        baseAngle,
        currentRadius: 2.85,
        currentScale: 1,
        verticalPhase: i * 0.85,
      });
    }

    // =========================================================================
    // 3. INSTANCED ORBITAL DATA LATTICE (96 nodes)
    // =========================================================================
    const particleCount = 96;
    const particleGeo = new THREE.OctahedronGeometry(0.038, 0);
    const particleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.35,
      metalness: 0.7,
    });
    const instancedLattice = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    const particleSeeds: Array<{ angle: number; radius: number; y: number; speed: number }> = [];

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2 + (i % 5) * 0.25;
      const radius = 3.6 + (i % 7) * 0.36;
      const y = ((i % 9) - 4) * 0.34;
      const speed = 0.06 + (i % 4) * 0.025;
      particleSeeds.push({ angle, radius, y, speed });

      _dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      const s = 0.75 + (i % 3) * 0.22;
      _dummy.scale.setScalar(s);
      _dummy.updateMatrix();
      instancedLattice.setMatrixAt(i, _dummy.matrix);

      if (i % 3 === 0) _tmpColor.setHex(0x60a5fa);
      else if (i % 3 === 1) _tmpColor.setHex(0xa78bfa);
      else _tmpColor.setHex(0x94a3b8);
      instancedLattice.setColorAt(i, _tmpColor);
    }
    instancedLattice.instanceMatrix.needsUpdate = true;
    if (instancedLattice.instanceColor) instancedLattice.instanceColor.needsUpdate = true;
    instancedLattice.frustumCulled = false;
    scene.add(instancedLattice);
    disposables.push(particleGeo, particleMat);

    // Pre-warm shaders on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // =========================================================================
    // 4. RAYCASTING (Throttled hover + click selection on layer 1)
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    let lastHoverCheck = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableProxies, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.moduleIndex as number;
        dom.style.cursor = 'pointer';
        if (hoveredIndexRef.current !== idx) setHoveredIndex(idx);
      } else {
        dom.style.cursor = 'grab';
        if (hoveredIndexRef.current !== null) setHoveredIndex(null);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Dragged orbit, not a click
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableProxies, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.moduleIndex as number;
        setSelectedIndex(idx);
      }
    };

    dom.addEventListener('pointermove', handlePointerMove);
    dom.addEventListener('pointerdown', handlePointerDown);
    dom.addEventListener('pointerup', handlePointerUp);

    // Resize observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // =========================================================================
    // 5. ANIMATION LOOP (Delta-timed, Zero-GC, Software-WebGL paced)
    // =========================================================================
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      // Central core & gimbal kinematics
      crystalMesh.rotation.y += delta * 0.45;
      crystalMesh.rotation.x = Math.sin(elapsed * 0.6) * 0.14;

      outerGimbal.rotation.x = elapsed * 0.38;
      outerGimbal.rotation.y = elapsed * 0.22;
      midGimbal.rotation.y = -elapsed * 0.52;
      midGimbal.rotation.z = elapsed * 0.31;
      innerGimbal.rotation.z = -elapsed * 0.68;
      innerGimbal.rotation.x = Math.cos(elapsed * 0.5) * 0.4;

      if (autoSpinRef.current) {
        constellationGroup.rotation.y += delta * 0.18;
      }

      // Smoothly damp satellite expansion, elevation, and selection highlights
      const targetRadius = 2.45 + expansionRef.current * 1.45;
      const activeIdx = selectedIndexRef.current;
      const hoverIdx = hoveredIndexRef.current;
      const liveMods = modulesRef.current;

      for (let i = 0; i < satellites.length; i++) {
        const sat = satellites[i];
        const isSelected = i === activeIdx;
        const isHovered = i === hoverIdx;
        const modData = liveMods[i];
        const progressBoost = modData ? (modData.progress / 100) * 0.42 : 0;

        sat.currentRadius = THREE.MathUtils.damp(sat.currentRadius, targetRadius, 6, delta);
        const targetScale = isSelected ? 1.28 : isHovered ? 1.16 : 1.0;
        sat.currentScale = THREE.MathUtils.damp(sat.currentScale, targetScale, 8, delta);

        const x = Math.cos(sat.baseAngle) * sat.currentRadius;
        const z = Math.sin(sat.baseAngle) * sat.currentRadius;
        const y =
          Math.sin(elapsed * 1.3 + sat.verticalPhase) * 0.2 +
          progressBoost +
          (isSelected ? 0.25 : 0);

        sat.group.position.set(x, y, z);
        sat.group.scale.setScalar(sat.currentScale);
        sat.prism.rotation.y += delta * (isSelected ? 1.8 : 0.75);

        const targetEmissive = isSelected ? 0.85 : isHovered ? 0.6 : 0.28;
        sat.prismMat.emissiveIntensity = THREE.MathUtils.damp(
          sat.prismMat.emissiveIntensity,
          targetEmissive,
          8,
          delta
        );

        // Scale tether cleanly to match expansion radius
        const scaleRatio = sat.currentRadius / 2.8;
        sat.tether.scale.set(scaleRatio, 1 + y * 0.25, scaleRatio);
      }

      // Subtle orbital lattice drift
      if (autoSpinRef.current) {
        instancedLattice.rotation.y -= delta * 0.05;
      }

      // Smooth camera preset transition
      if (cameraTargetPresetRef.current.active) {
        _vec3A.copy(camera.position);
        _vec3B.copy(cameraTargetPresetRef.current.pos);
        camera.position.x = THREE.MathUtils.damp(_vec3A.x, _vec3B.x, 5, delta);
        camera.position.y = THREE.MathUtils.damp(_vec3A.y, _vec3B.y, 5, delta);
        camera.position.z = THREE.MathUtils.damp(_vec3A.z, _vec3B.z, 5, delta);

        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          cameraTargetPresetRef.current.lookAt.x,
          5,
          delta
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          cameraTargetPresetRef.current.lookAt.y,
          5,
          delta
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          cameraTargetPresetRef.current.lookAt.z,
          5,
          delta
        );

        if (camera.position.distanceTo(cameraTargetPresetRef.current.pos) < 0.05) {
          cameraTargetPresetRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlsStart);
      controls.dispose();
      dom.removeEventListener('pointermove', handlePointerMove);
      dom.removeEventListener('pointerdown', handlePointerDown);
      dom.removeEventListener('pointerup', handlePointerUp);
      dom.removeEventListener('webglcontextlost', handleContextLost);
      dom.removeEventListener('webglcontextrestored', handleContextRestored);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  const activeModule = modules[selectedIndex] || modules[0];

  if (webglUnavailable) {
    return (
      <div
        className={`relative w-full ${heightClass} rounded-xl bg-[#0B132B] border border-slate-800 p-6 flex flex-col justify-between text-white`}
      >
        <div>
          <div className="text-xs font-semibold text-blue-400">
            CareerOS 8-Module Architecture
          </div>
          <h3 className="text-xl font-bold mt-1">Connected Student Ecosystem</h3>
          <p className="text-xs text-slate-300 mt-1">
            Readiness: <span className="font-mono tabular-nums">{readinessPct}%</span>
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {modules.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectModule?.(m.id)}
              className="text-left p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
            >
              <div className="text-xs text-blue-300 font-mono tabular-nums">{m.number}</div>
              <div className="text-xs font-semibold mt-0.5">{m.label}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${heightClass} rounded-xl overflow-hidden bg-[#0B132B] border border-slate-800 select-none`}
    >
      {/* Dedicated WebGL Mount Container (never contains React overlays) */}
      <div ref={mountRef} className="w-full h-full" aria-label="Interactive 3D CareerOS Ecosystem" />

      {/* Minimal Top-Left Title & Selected Node Readout (No backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between gap-3">
        <div className="pointer-events-auto bg-[#0B132B]/90 border border-white/15 rounded-lg px-3.5 py-2.5 max-w-sm">
          <div className="flex items-center gap-2 text-xs text-blue-300 font-medium">
            <span>{activeModule?.number}</span>
            <span aria-hidden="true">·</span>
            <span>Interactive 3D Ecosystem</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-white">{readinessPct}% Ready</span>
          </div>
          <div className="text-sm font-bold text-white mt-0.5">{activeModule?.label}</div>
          <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">{activeModule?.summary}</p>
          {onSelectModule && activeModule && (
            <button
              type="button"
              onClick={() => onSelectModule(activeModule.id)}
              className="mt-2 px-2.5 py-1 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-md transition-colors"
            >
              Open {activeModule.label}
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[min(94%,740px)] flex flex-col items-center pointer-events-none">
        <button
          type="button"
          onClick={() => setDockCollapsed(!dockCollapsed)}
          className="pointer-events-auto mb-1.5 px-3 py-1 text-xs font-medium text-slate-200 bg-[#0B132B]/90 border border-white/15 rounded-md hover:bg-slate-900 transition-colors inline-flex items-center gap-1"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Show 3D Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full bg-[#0B132B]/92 border border-white/15 rounded-xl px-4 py-3 text-white flex flex-wrap items-center justify-between gap-3">
            {/* Orbit Expansion Slider */}
            <label className="flex items-center gap-2 text-xs text-slate-200">
              <Expand className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="whitespace-nowrap">Orbit Spread</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={expansion}
                onChange={(e) => setExpansion(Number(e.target.value))}
                className="w-20 sm:w-28 accent-blue-500 cursor-pointer"
              />
            </label>

            {/* Camera Views */}
            <div className="inline-flex p-0.5 bg-white/10 rounded-lg">
              {(
                [
                  { id: 'overview', label: 'Orbit View' },
                  { id: 'top', label: 'Top Map' },
                  { id: 'detail', label: 'Close Core' },
                ] as const
              ).map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => triggerPreset(cam.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    preset === cam.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>

            {/* Spin & Node Cycle */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoSpin(!autoSpin)}
                className="px-2.5 py-1 text-xs font-medium bg-white/10 hover:bg-white/15 rounded-md inline-flex items-center gap-1 whitespace-nowrap"
              >
                {autoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{autoSpin ? 'Pause' : 'Spin'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedIndex((prev) => (prev + 1) % modules.length)}
                className="px-2.5 py-1 text-xs font-medium bg-violet-600 hover:bg-violet-500 rounded-md whitespace-nowrap"
              >
                Next Node
              </button>
              <button
                type="button"
                onClick={() => {
                  setExpansion(0.2);
                  triggerPreset('overview');
                }}
                aria-label="Reset 3D view"
                className="p-1.5 text-slate-300 hover:text-white bg-white/10 hover:bg-white/15 rounded-md"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
