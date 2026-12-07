import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw } from 'lucide-react';
import type { ThemeMode } from '../hooks/usePortfolioPrefs';
import { buildProceduralCharacter } from '../three/characterBuilder';

type RenderMode = 'sculpted' | 'bioscan' | 'pointcloud';

interface HeroPortrait3DProps {
  theme: ThemeMode;
  motionEnabled: boolean;
  onActionTick: () => void;
}

// Reusable module-scope math objects (zero GC inside animation loop)
const _camTargetPos = new THREE.Vector3(0, 0.2, 4.18);
const _lookTarget = new THREE.Vector3(0, 0.05, 0);

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createFluorescentDiscTexture(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, cx);
  grad.addColorStop(0, 'rgba(6, 182, 212, 0.6)');
  grad.addColorStop(0.28, 'rgba(16, 185, 129, 0.42)');
  grad.addColorStop(0.64, 'rgba(6, 182, 212, 0.24)');
  grad.addColorStop(0.86, 'rgba(16, 185, 129, 0.72)');
  grad.addColorStop(0.95, 'rgba(52, 211, 153, 0.96)');
  grad.addColorStop(1, 'rgba(16, 185, 129, 0.0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, cx, 0, Math.PI * 2);
  ctx.fill();

  const ringRadii = [0.22, 0.42, 0.62, 0.78, 0.88, 0.94];
  ringRadii.forEach((f, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, cx * f, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx % 2 === 0 ? 'rgba(52, 211, 153, 0.72)' : 'rgba(34, 211, 238, 0.58)';
    ctx.lineWidth = idx === ringRadii.length - 1 ? 3 : 1.4;
    ctx.setLineDash(idx === 1 || idx === 3 ? [8, 9] : []);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const isMajor = i % 6 === 0;
    const inner = cx * (isMajor ? 0.72 : 0.81);
    const outer = cx * 0.92;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
    ctx.strokeStyle = isMajor ? 'rgba(110, 231, 183, 0.9)' : 'rgba(34, 211, 238, 0.42)';
    ctx.lineWidth = isMajor ? 2 : 1;
    ctx.stroke();
  }

  const sweepGrad = ctx.createConicGradient(0, cx, cy);
  sweepGrad.addColorStop(0, 'rgba(52, 211, 153, 0.44)');
  sweepGrad.addColorStop(0.14, 'rgba(34, 211, 238, 0.16)');
  sweepGrad.addColorStop(0.28, 'rgba(16, 185, 129, 0)');
  sweepGrad.addColorStop(0.5, 'rgba(6, 182, 212, 0.32)');
  sweepGrad.addColorStop(0.65, 'rgba(16, 185, 129, 0)');
  sweepGrad.addColorStop(1, 'rgba(52, 211, 153, 0.44)');
  ctx.fillStyle = sweepGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, cx * 0.93, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBeamTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0, 'rgba(16, 185, 129, 0.58)');
  grad.addColorStop(0.32, 'rgba(6, 182, 212, 0.24)');
  grad.addColorStop(0.72, 'rgba(16, 185, 129, 0.05)');
  grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 32; i++) {
    const x = (i / 32) * 256;
    const sGrad = ctx.createLinearGradient(0, 256, 0, 16);
    sGrad.addColorStop(0, 'rgba(110, 231, 183, 0.28)');
    sGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = sGrad;
    ctx.fillRect(x, 0, 2, 256);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function createFloorGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
  grad.addColorStop(0, 'rgba(16, 185, 129, 0.45)');
  grad.addColorStop(0.42, 'rgba(6, 182, 212, 0.22)');
  grad.addColorStop(0.75, 'rgba(16, 185, 129, 0.06)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function HeroPortrait3D({
  theme,
  motionEnabled,
  onActionTick,
}: HeroPortrait3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<RenderMode>('sculpted');
  const [webglReady, setWebglReady] = useState(true);

  const modeRef = useRef<RenderMode>(mode);
  const themeRef = useRef<ThemeMode>(theme);
  const motionRef = useRef<boolean>(motionEnabled);
  const resetCameraFnRef = useRef<(() => void) | null>(null);
  const requestRenderFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    modeRef.current = mode;
    requestRenderFnRef.current?.();
  }, [mode]);

  useEffect(() => {
    themeRef.current = theme;
    requestRenderFnRef.current?.();
  }, [theme]);

  useEffect(() => {
    motionRef.current = motionEnabled;
    requestRenderFnRef.current?.();
  }, [motionEnabled]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(240, container.clientWidth);
    const height = Math.max(300, container.clientHeight);
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio IBL environment map via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 50);
    camera.position.copy(_camTargetPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(_lookTarget);
    controls.enablePan = false;
    controls.enableZoom = false; // Never hijack vertical page scroll
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.64;
    controls.rotateSpeed = 0.78;
    controls.update();

    // Balanced studio 3-point Pixar-style character lighting + upward fluorescent disc glow
    const hemiLight = new THREE.HemisphereLight(0xf0f7ff, 0x164e3f, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.25);
    keyLight.position.set(2.2, 3.6, 4.4);
    keyLight.castShadow = !isSoftwareGl;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -2.2;
      keyLight.shadow.camera.right = 2.2;
      keyLight.shadow.camera.top = 2.8;
      keyLight.shadow.camera.bottom = -1.8;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    // Gentle warm front-left fill so face, eyes, smile & royal-cobalt turban pleats read clearly
    const fillLight = new THREE.DirectionalLight(0xfff2e6, 0.85);
    fillLight.position.set(-2.4, 2.2, 3.2);
    scene.add(fillLight);

    const emeraldRim = new THREE.DirectionalLight(0x10b981, 1.55);
    emeraldRim.position.set(-2.8, 1.9, -2.3);
    scene.add(emeraldRim);

    const cyanRim = new THREE.DirectionalLight(0x06b6d4, 1.25);
    cyanRim.position.set(2.6, 1.0, -2.2);
    scene.add(cyanRim);

    const discUpLight = new THREE.PointLight(0x10b981, 2.1, 4.0, 1.6);
    discUpLight.position.set(0, -0.78, 0.28);
    scene.add(discUpLight);

    // Master stage root positioned so full character + fluorescent disc sit centered in frame
    const stageRoot = new THREE.Group();
    stageRoot.position.set(0, -1.08, 0);
    scene.add(stageRoot);

    // --- PART 1: Multi-Tiered Fluorescent Turntable Disc Stage ---
    const discProfile = [
      new THREE.Vector2(0, -0.2),
      new THREE.Vector2(0.88, -0.2),
      new THREE.Vector2(0.96, -0.17),
      new THREE.Vector2(1.09, -0.11),
      new THREE.Vector2(1.13, -0.05),
      new THREE.Vector2(1.07, 0.0),
      new THREE.Vector2(0.92, 0.0),
      new THREE.Vector2(0.89, -0.025),
      new THREE.Vector2(0.75, -0.025),
      new THREE.Vector2(0.73, 0.0),
      new THREE.Vector2(0, 0.0),
    ];
    const discBaseGeo = new THREE.LatheGeometry(discProfile, 84);
    const discBaseMat = new THREE.MeshStandardMaterial({
      color: 0x0f131b,
      metalness: 0.88,
      roughness: 0.22,
    });
    const discBaseMesh = new THREE.Mesh(discBaseGeo, discBaseMat);
    discBaseMesh.receiveShadow = !isSoftwareGl;
    stageRoot.add(discBaseMesh);

    const trimRingGeo = new THREE.TorusGeometry(0.99, 0.012, 16, 96);
    const trimRingMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.92,
      roughness: 0.18,
    });
    const trimRing = new THREE.Mesh(trimRingGeo, trimRingMat);
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = -0.145;
    stageRoot.add(trimRing);

    const discGlowTex = createFluorescentDiscTexture();
    discGlowTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const discPlateGeo = new THREE.CircleGeometry(1.05, 84);
    const discPlateMat = new THREE.MeshBasicMaterial({
      map: discGlowTex,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const discPlateMesh = new THREE.Mesh(discPlateGeo, discPlateMat);
    discPlateMesh.rotation.x = -Math.PI / 2;
    discPlateMesh.position.y = 0.008;
    stageRoot.add(discPlateMesh);

    const outerRingGeo = new THREE.TorusGeometry(1.11, 0.024, 18, 96);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 2.1,
      metalness: 0.28,
      roughness: 0.16,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = -0.04;
    stageRoot.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(0.81, 0.015, 16, 84);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.85,
      metalness: 0.3,
      roughness: 0.18,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = 0.006;
    stageRoot.add(innerRing);

    // 32 Instanced radial calibration ticks around disc circumference
    const nodeGeo = new THREE.BoxGeometry(0.02, 0.014, 0.068);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      emissive: 0x10b981,
      emissiveIntensity: 1.7,
      roughness: 0.2,
      metalness: 0.4,
    });
    const nodeCount = 32;
    const discNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < nodeCount; i++) {
      const a = (i / nodeCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 0.98, 0.01, Math.sin(a) * 0.98);
      dummy.rotation.set(0, -a + Math.PI / 2, 0);
      dummy.scale.setScalar(i % 4 === 0 ? 1.3 : 0.78);
      dummy.updateMatrix();
      discNodes.setMatrixAt(i, dummy.matrix);
    }
    discNodes.instanceMatrix.needsUpdate = true;
    discNodes.computeBoundingSphere();
    stageRoot.add(discNodes);

    // Ambient fluorescent glow & rising beam curtain
    const floorGlowTex = createFloorGlowTexture();
    const floorGlowGeo = new THREE.PlaneGeometry(3.3, 3.3);
    const floorGlowMat = new THREE.MeshBasicMaterial({
      map: floorGlowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
    });
    const floorGlowMesh = new THREE.Mesh(floorGlowGeo, floorGlowMat);
    floorGlowMesh.rotation.x = -Math.PI / 2;
    floorGlowMesh.position.y = -0.21;
    stageRoot.add(floorGlowMesh);

    const beamTex = createBeamTexture();
    const beamGeo = new THREE.CylinderGeometry(1.18, 1.04, 0.98, 64, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: 0.44,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.y = 0.48;
    stageRoot.add(beamMesh);

    // Ascending fluorescent bio-particles rising softly around the disc
    const sparkCount = 44;
    const sparkPositions = new Float32Array(sparkCount * 3);
    const sparkColors = new Float32Array(sparkCount * 3);
    const sparkMeta: Array<{ angle: number; radius: number; speed: number; phase: number }> = [];
    for (let i = 0; i < sparkCount; i++) {
      const angle = (i / sparkCount) * Math.PI * 2 + (i % 5) * 0.22;
      const radius = 0.56 + ((i * 37) % 100) / 185;
      const y = ((i * 29) % 100) / 48;
      sparkPositions[i * 3] = Math.cos(angle) * radius;
      sparkPositions[i * 3 + 1] = y;
      sparkPositions[i * 3 + 2] = Math.sin(angle) * radius;

      if (i % 2 === 0) {
        sparkColors[i * 3] = 0.08;
        sparkColors[i * 3 + 1] = 0.9;
        sparkColors[i * 3 + 2] = 0.6;
      } else {
        sparkColors[i * 3] = 0.06;
        sparkColors[i * 3 + 1] = 0.8;
        sparkColors[i * 3 + 2] = 0.94;
      }
      sparkMeta.push({
        angle,
        radius,
        speed: 0.22 + (i % 5) * 0.05,
        phase: i * 0.68,
      });
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
    sparkGeo.setAttribute('color', new THREE.BufferAttribute(sparkColors, 3));
    const sparkMat = new THREE.PointsMaterial({
      size: 0.036,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    sparkPoints.frustumCulled = false;
    stageRoot.add(sparkPoints);

    // --- PART 2: Full 360-Degree Procedural 3D Character Figurine (Still Until Dragged) ---
    const character = buildProceduralCharacter(isSoftwareGl);
    const figureMount = new THREE.Group();
    figureMount.position.set(0, 0.01, 0);
    figureMount.scale.setScalar(1.02);
    figureMount.add(character.solidGroup, character.wireframeGroup, character.pointCloud);
    stageRoot.add(figureMount);

    const disposables: Array<{ dispose: () => void }> = [
      envTex,
      discBaseGeo,
      discBaseMat,
      trimRingGeo,
      trimRingMat,
      discGlowTex,
      discPlateGeo,
      discPlateMat,
      outerRingGeo,
      outerRingMat,
      innerRingGeo,
      innerRingMat,
      nodeGeo,
      nodeMat,
      floorGlowTex,
      floorGlowGeo,
      floorGlowMat,
      beamTex,
      beamGeo,
      beamMat,
      sparkGeo,
      sparkMat,
      ...character.disposables,
    ];

    const applyModeAndTheme = () => {
      const currentMode = modeRef.current;
      const isDark = themeRef.current === 'dark';

      discBaseMat.color.setHex(isDark ? 0x0f131b : 0x1e293b);
      beamMat.opacity = isDark ? 0.44 : 0.26;
      floorGlowMat.opacity = isDark ? 0.92 : 0.54;

      if (currentMode === 'sculpted') {
        character.solidGroup.visible = true;
        character.wireframeGroup.visible = false;
        character.pointCloud.visible = false;
      } else if (currentMode === 'bioscan') {
        character.solidGroup.visible = true;
        character.wireframeGroup.visible = true;
        character.pointCloud.visible = true;
        (character.pointCloud.material as THREE.PointsMaterial).size = 0.018;
        (character.pointCloud.material as THREE.PointsMaterial).opacity = 0.48;
      } else {
        character.solidGroup.visible = false;
        character.wireframeGroup.visible = false;
        character.pointCloud.visible = true;
        (character.pointCloud.material as THREE.PointsMaterial).size = 0.032;
        (character.pointCloud.material as THREE.PointsMaterial).opacity = 0.96;
      }
    };

    applyModeAndTheme();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth camera reset state & on-demand user drag handling
    let resettingCamera = false;
    let dampingFrames = 0;

    controls.addEventListener('start', () => {
      resettingCamera = false;
      dampingFrames = 45;
      requestRender();
    });
    controls.addEventListener('change', () => {
      dampingFrames = Math.max(dampingFrames, 30);
      requestRender();
    });

    resetCameraFnRef.current = () => {
      resettingCamera = true;
      requestRender();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglReady(false);
    };
    const onContextRestored = () => {
      setWebglReady(true);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
      requestRender();
    });
    resizeObserver.observe(container);

    let cancelled = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function stepAndRender(now: number) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      applyModeAndTheme();

      // Character stays strictly still until dragged; only subtle ambient disc fluorescence breathes when Motion is On
      if (motionRef.current) {
        elapsed += dt;
        const pulse = 0.88 + 0.2 * Math.sin(elapsed * 2.1);
        outerRingMat.emissiveIntensity = 1.95 * pulse;
        innerRingMat.emissiveIntensity = 1.65 * (1.12 - (pulse - 0.88));
        discUpLight.intensity = 2.2 * pulse;
        discPlateMesh.rotation.z = elapsed * 0.14;
        beamTex.offset.x = (elapsed * 0.06) % 1;

        const posAttr = sparkGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < sparkCount; i++) {
          const m = sparkMeta[i];
          const y = (posAttr.getY(i) + dt * m.speed) % 2.18;
          const a = m.angle + elapsed * 0.26;
          const r = m.radius + Math.sin(elapsed * 1.2 + m.phase) * 0.035;
          posAttr.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r);
        }
        posAttr.needsUpdate = true;
      }

      if (resettingCamera) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 7, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 7, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 7, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _lookTarget.x, 7, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _lookTarget.y, 7, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _lookTarget.z, 7, dt);
        if (camera.position.distanceTo(_camTargetPos) < 0.015) {
          camera.position.copy(_camTargetPos);
          controls.target.copy(_lookTarget);
          resettingCamera = false;
        }
      }

      if (dampingFrames > 0) dampingFrames -= 1;

      controls.update();
      renderer.render(scene, camera);
    }

    function requestRender() {
      if (cancelled) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame((now) => {
        renderDirty = false;
        stepAndRender(now);
        const done = () => {
          renderBusy = false;
          if (cancelled) return;
          if (motionRef.current || resettingCamera || dampingFrames > 0 || renderDirty) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderFnRef.current = requestRender;
    requestRender();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const modes: { id: RenderMode; label: string }[] = [
    { id: 'sculpted', label: '3D Figure' },
    { id: 'bioscan', label: 'Bio-Scan' },
    { id: 'pointcloud', label: 'Point Cloud' },
  ];

  return (
    <div className="relative flex h-[400px] w-full flex-col overflow-visible bg-transparent sm:h-[440px] lg:h-[470px]">
      {webglReady ? (
        <div
          ref={mountRef}
          aria-label="Interactive full 360-degree procedural 3D figurine of Harkirat Singh standing on a fluorescent disc stage. Drag to orbit."
          className="h-full w-full cursor-grab active:cursor-grabbing"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-8 text-center">
          <p className="font-mono text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            Interactive 3D stage unavailable in this browser context.
          </p>
        </div>
      )}

      {/* Minimal Bottom-Center Mode Switcher (solid/rgba surface — no backdrop-blur over WebGL) */}
      <div className="absolute bottom-0 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-md border border-[#D1D5DB]/80 bg-[#FFFFFF]/92 p-1 shadow-xs dark:border-[#262B35] dark:bg-[#0D1016]/92">
        {modes.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onActionTick();
                setMode(m.id);
              }}
              aria-pressed={active}
              className={`rounded px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#0F141A] text-[#F4F5F7] dark:bg-emerald-500 dark:text-[#04130D]'
                  : 'text-[#4B5563] hover:text-[#0F141A] dark:text-[#9CA3AF] dark:hover:text-[#F4F5F7]'
              }`}
            >
              {m.label}
            </button>
          );
        })}

        <span
          aria-hidden="true"
          className="mx-0.5 h-4 w-[1px] bg-[#E2E6ED] dark:bg-[#262B35]"
        />

        <button
          type="button"
          onClick={() => {
            onActionTick();
            resetCameraFnRef.current?.();
          }}
          aria-label="Reset 3D stage camera"
          title="Reset camera"
          className="inline-flex h-7 w-7 items-center justify-center rounded text-[#4B5563] transition-colors hover:bg-[#EFF2F6] hover:text-[#0F141A] dark:text-[#9CA3AF] dark:hover:bg-[#1C2029] dark:hover:text-[#F4F5F7]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
