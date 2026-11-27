import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type { Medicine, ModelType } from '../data/medicines';
import { buildPharmacyHall, type PedestalHandle } from './pharmacyModels';

export type CameraViewMode = 'hall' | 'counter' | 'shelves' | 'focus';
export type LightingMode = 'daylight' | 'clinical' | 'evening';

interface PharmacyCanvasProps {
  medicines: Medicine[];
  selectedMedicineId: ModelType | null;
  cameraMode: CameraViewMode;
  lightingMode: LightingMode;
  explodeAmount: number;
  autoRotate: boolean;
  onSelectMedicine: (id: ModelType) => void;
  onHoverMedicine?: (id: ModelType | null) => void;
}

// Pre-allocated math objects to avoid GC in the render loop
const _tmpVec = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _targetBg = new THREE.Color();

const LIGHTING_PRESETS: Record<
  LightingMode,
  {
    bg: number;
    fogDensity: number;
    keyColor: number;
    keyIntensity: number;
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    rimIntensity: number;
  }
> = {
  daylight: {
    bg: 0xebeff3,
    fogDensity: 0.036,
    keyColor: 0xfff7ed,
    keyIntensity: 2.1,
    hemiSky: 0xdbeafe,
    hemiGround: 0xcbd5e1,
    hemiIntensity: 0.85,
    rimIntensity: 0.9,
  },
  clinical: {
    bg: 0xf4f7f9,
    fogDensity: 0.032,
    keyColor: 0xffffff,
    keyIntensity: 2.4,
    hemiSky: 0xe2e8f0,
    hemiGround: 0xe2e8f0,
    hemiIntensity: 1.0,
    rimIntensity: 1.1,
  },
  evening: {
    bg: 0x0f172a,
    fogDensity: 0.045,
    keyColor: 0xe0f2fe,
    keyIntensity: 1.5,
    hemiSky: 0x334155,
    hemiGround: 0x0f172a,
    hemiIntensity: 0.65,
    rimIntensity: 1.35,
  },
};

export function PharmacyCanvas({
  medicines,
  selectedMedicineId,
  cameraMode,
  lightingMode,
  explodeAmount,
  autoRotate,
  onSelectMedicine,
  onHoverMedicine,
}: PharmacyCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Mutable state bridge so React UI changes never tear down the WebGL scene
  const stateRef = useRef({
    selectedMedicineId,
    cameraMode,
    lightingMode,
    explodeAmount,
    autoRotate,
    onSelectMedicine,
    onHoverMedicine,
    needsCameraTransition: true,
  });

  useEffect(() => {
    const prev = stateRef.current;
    const cameraChanged =
      prev.selectedMedicineId !== selectedMedicineId ||
      prev.cameraMode !== cameraMode;

    stateRef.current = {
      selectedMedicineId,
      cameraMode,
      lightingMode,
      explodeAmount,
      autoRotate,
      onSelectMedicine,
      onHoverMedicine,
      needsCameraTransition: cameraChanged ? true : prev.needsCameraTransition,
    };
  }, [
    selectedMedicineId,
    cameraMode,
    lightingMode,
    explodeAmount,
    autoRotate,
    onSelectMedicine,
    onHoverMedicine,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL (SwiftShader / llvmpipe / WARP) via GPU renderer string
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError("3D ko'rinish uchun WebGL qo'llab-quvvatlanmadi.");
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialPreset = LIGHTING_PRESETS[stateRef.current.lightingMode];
    scene.background = new THREE.Color(initialPreset.bg);
    scene.fog = new THREE.FogExp2(initialPreset.bg, initialPreset.fogDensity);

    // Studio Environment Reflections (mandatory on every device)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(0, 3.1, 6.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.35;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minPolarAngle = 0.2;
    controls.target.set(0, 1.35, -0.6);
    controls.update();

    // Cancel scripted camera transition immediately when user interacts
    const onControlStart = () => {
      stateRef.current.needsCameraTransition = false;
    };
    controls.addEventListener('start', onControlStart);

    // 3-Point Studio + Architectural Lighting Rig
    const keyLight = new THREE.DirectionalLight(
      initialPreset.keyColor,
      initialPreset.keyIntensity
    );
    keyLight.position.set(5.5, 8.5, 5.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -7;
    keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -7;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(
      initialPreset.hemiSky,
      initialPreset.hemiGround,
      initialPreset.hemiIntensity
    );
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(
      0xd1fae5,
      initialPreset.rimIntensity
    );
    rimLight.position.set(-5.0, 5.5, -5.5);
    scene.add(rimLight);

    let softboxLeft: THREE.RectAreaLight | null = null;
    let softboxRight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      softboxLeft = new THREE.RectAreaLight(0xffffff, 2.2, 4.5, 2.2);
      softboxLeft.position.set(-4.5, 4.2, 2.0);
      softboxLeft.lookAt(0, 1.2, -0.5);
      scene.add(softboxLeft);

      softboxRight = new THREE.RectAreaLight(0xd1fae5, 1.6, 4.5, 2.2);
      softboxRight.position.set(4.5, 4.2, 2.0);
      softboxRight.lookAt(0, 1.2, -0.5);
      scene.add(softboxRight);
    }

    // Build 3D Pharmacy Showroom Hall & 6 Medicine Pedestals
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const hallBuild = buildPharmacyHall(medicines, maxAniso, isSoftwareGl);
    scene.add(hallBuild.hallGroup);

    const hitProxies = hallBuild.pedestals.map((p) => p.hitProxy);
    const pedestalById = new Map<ModelType, PedestalHandle>();
    hallBuild.pedestals.forEach((p) => pedestalById.set(p.medicine.id, p));

    // Pre-warm shaders on hardware GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster restricted to Layer 1 proxy cylinders
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let hoveredId: ModelType | null = null;
    let lastRaycastTime = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointerNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycastTime < 50) return;
      lastRaycastTime = now;

      updatePointerNdc(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      const nextId =
        hits.length > 0
          ? (hits[0].object.userData.medicineId as ModelType)
          : null;

      if (nextId !== hoveredId) {
        hoveredId = nextId;
        renderer.domElement.style.cursor = nextId ? 'pointer' : 'grab';
        stateRef.current.onHoverMedicine?.(nextId);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return; // Dragged camera, not a click

      updatePointerNdc(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      if (hits.length > 0) {
        const medId = hits[0].object.userData.medicineId as ModelType;
        stateRef.current.onSelectMedicine(medId);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // WebGL Context Loss Safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError("WebGL konteksti vaqtincha to'xtadi. Qayta tiklanmoqda...");
    };
    const onContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      onContextRestored
    );

    // Resize Observer for crisp viewport scaling
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
      );
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Animation Loop with Software-WebGL afterDraw Pacing & Zero-GC Damp Kinematics
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    const currentExplodeMap = new Map<ModelType, number>();
    medicines.forEach((m) => currentExplodeMap.set(m.id, 0));

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync
        ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
        : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : 1;
        if (sync && state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const s = stateRef.current;

      // 1. Smooth lighting preset transition
      const preset = LIGHTING_PRESETS[s.lightingMode];
      _targetBg.setHex(preset.bg);
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(_targetBg, 1 - Math.exp(-5 * delta));
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(scene.background as THREE.Color);
        scene.fog.density = THREE.MathUtils.damp(
          scene.fog.density,
          preset.fogDensity,
          5,
          delta
        );
      }
      keyLight.intensity = THREE.MathUtils.damp(
        keyLight.intensity,
        preset.keyIntensity,
        5,
        delta
      );
      hemiLight.intensity = THREE.MathUtils.damp(
        hemiLight.intensity,
        preset.hemiIntensity,
        5,
        delta
      );
      rimLight.intensity = THREE.MathUtils.damp(
        rimLight.intensity,
        preset.rimIntensity,
        5,
        delta
      );

      // 2. Smooth camera preset / medicine focus glide
      if (s.needsCameraTransition) {
        if (s.cameraMode === 'focus' && s.selectedMedicineId) {
          const ped = pedestalById.get(s.selectedMedicineId);
          if (ped) {
            const p = ped.pedestalGroup.position;
            // Approach from slightly outward and above toward the pedestal
            _tmpVec.set(p.x, 0, p.z + 1.35).normalize();
            _desiredTarget.copy(ped.worldTarget);
            _desiredCamPos.set(
              p.x + _tmpVec.x * 1.95,
              1.92,
              p.z + Math.max(_tmpVec.z, 0.55) * 1.95
            );
          }
        } else if (s.cameraMode === 'counter') {
          _desiredCamPos.set(0, 2.25, 1.35);
          _desiredTarget.set(0, 1.35, -3.2);
        } else if (s.cameraMode === 'shelves') {
          _desiredCamPos.set(0, 2.55, 0.6);
          _desiredTarget.set(0, 2.1, -4.9);
        } else {
          // 'hall' overview
          _desiredCamPos.set(0, 3.15, 6.2);
          _desiredTarget.set(0, 1.35, -0.6);
        }

        const lambda = 5.5;
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          _desiredCamPos.x,
          lambda,
          delta
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          _desiredCamPos.y,
          lambda,
          delta
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          _desiredCamPos.z,
          lambda,
          delta
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          _desiredTarget.x,
          lambda,
          delta
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          _desiredTarget.y,
          lambda,
          delta
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          _desiredTarget.z,
          lambda,
          delta
        );

        if (
          camera.position.distanceTo(_desiredCamPos) < 0.025 &&
          controls.target.distanceTo(_desiredTarget) < 0.025
        ) {
          s.needsCameraTransition = false;
        }
      }

      // 3. Pedestal animations, selection ring glow & Exploded View kinematics
      hallBuild.pedestals.forEach((ped) => {
        const isSelected = s.selectedMedicineId === ped.medicine.id;
        const isHovered = hoveredId === ped.medicine.id;

        // Gentle turntable rotation on focused/selected or auto-rotating models
        if (isSelected || s.autoRotate) {
          ped.modelBuild.group.rotation.y +=
            delta * (isSelected ? 0.52 : 0.22);
        }

        // Subtle pedestal ring highlight on hover / selection
        const targetEmissive = isSelected ? 0.75 : isHovered ? 0.45 : 0.0;
        ped.ringMat.emissive.setHex(0x10b981);
        ped.ringMat.emissiveIntensity = THREE.MathUtils.damp(
          ped.ringMat.emissiveIntensity,
          targetEmissive,
          8,
          delta
        );

        // Smooth exploded-view layer separation
        const targetExplode = isSelected ? s.explodeAmount : 0;
        const prevExplode = currentExplodeMap.get(ped.medicine.id) || 0;
        const nextExplode = THREE.MathUtils.damp(
          prevExplode,
          targetExplode,
          7,
          delta
        );
        currentExplodeMap.set(ped.medicine.id, nextExplode);

        ped.modelBuild.explodeParts.forEach((part) => {
          part.mesh.position.x =
            part.basePos.x + part.explodeOffset.x * nextExplode;
          part.mesh.position.y =
            part.basePos.y + part.explodeOffset.y * nextExplode;
          part.mesh.position.z =
            part.basePos.z + part.explodeOffset.z * nextExplode;
        });
      });

      controls.autoRotate =
        s.autoRotate && s.cameraMode === 'hall' && !isSoftwareGl;
      controls.autoRotateSpeed = 0.6;
      controls.update();

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      // Draw first frame promptly, then pace via afterDraw
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored
      );
      hallBuild.disposables.forEach((d) => d.dispose());
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [medicines]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#EBEFF3]">
      <div ref={mountRef} className="w-full h-full" />
      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#EBEFF3] p-6 text-center">
          <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              3D Ko&apos;rinish mavjud emas
            </h3>
            <p className="mt-2 text-sm text-slate-600">{webglError}</p>
          </div>
        </div>
      )}
    </div>
  );
}
