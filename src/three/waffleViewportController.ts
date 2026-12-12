import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ARCH_LAYERS,
  CAMERA_PRESETS,
  type ArchLayerId,
  type CameraPresetId,
} from './architectureData';
import {
  buildWaffleArchitectureScene,
  type BuiltArchitectureScene,
} from './waffleSceneBuilder';

// Pre-allocated scratch math helpers (zero GC inside animation frames)
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface ViewportCallbacks {
  onSelectLayer: (layerId: ArchLayerId | null) => void;
  onHoverLayer: (layerId: ArchLayerId | null) => void;
  onContextLostChange?: (lost: boolean) => void;
}

export class WaffleViewportController {
  private container: HTMLElement;
  private callbacks: ViewportCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private envRT: THREE.WebGLRenderTarget;
  private built: BuiltArchitectureScene;
  private raycaster: THREE.Raycaster;
  private resizeObserver: ResizeObserver;

  private explodeCurrent = 0.72;
  private explodeTarget = 0.72;
  private selectedLayerId: ArchLayerId | null = 'governance';
  private hoveredLayerId: ArchLayerId | null = null;

  private cameraTransitionActive = false;
  private desiredCamPos = new THREE.Vector3(...CAMERA_PRESETS.isometric.pos);
  private desiredCamTarget = new THREE.Vector3(...CAMERA_PRESETS.isometric.target);

  private disposed = false;
  private renderBusy = false;
  private renderDirty = false;
  private frameId = 0;
  private lastTimeMs = 0;
  private lastPointerMoveMs = 0;
  private pointerDownPos = { x: 0, y: 0 };

  constructor(container: HTMLElement, callbacks: ViewportCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    // 1. Renderer setup with software-WebGL guard & filmic tone mapping
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(width, height, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.outline = 'none';
    container.appendChild(this.renderer.domElement);

    // 2. Scene, background, horizon-matched fog, and Studio RoomEnvironment
    this.scene = new THREE.Scene();
    const bgHex = 0x111318;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(bgHex, 0.026);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3. Camera & damped OrbitControls
    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    this.camera.position.copy(this.desiredCamPos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(this.desiredCamTarget);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = false;
    this.controls.minDistance = 5.5;
    this.controls.maxDistance = 17.5;
    this.controls.minPolarAngle = 0.16;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.update();

    // 4. Balanced 3-Point Studio Lighting Rig (warm key + cool hemisphere fill + rim)
    const hemiLight = new THREE.HemisphereLight(0xc7d8f5, 0x181b24, 0.95);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.35);
    keyLight.position.set(7.5, 12.5, 7.0);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 6.5;
    keyLight.shadow.camera.bottom = -6.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe69924, 1.15);
    rimLight.position.set(-7.5, 6.0, -6.5);
    this.scene.add(rimLight);

    // 5. Procedural Composite 5-Layer WaffleOS Architecture
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.built = buildWaffleArchitectureScene(maxAniso, this.isSoftwareGl);
    this.scene.add(this.built.root);

    // Initialize exploded state cleanly
    this.applyExplodeTransforms(this.explodeCurrent);
    this.updateLayerHighlights();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // 6. Raycasting strictly on dedicated layer 1 (proxy colliders)
    this.raycaster = new THREE.Raycaster();
    this.raycaster.layers.set(1);

    // 7. Events & ResizeObserver
    this.controls.addEventListener('start', this.onControlsStart);
    this.controls.addEventListener('change', this.onControlsChange);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.onPointerUp);
    this.renderer.domElement.addEventListener('pointermove', this.onPointerMove);
    this.renderer.domElement.addEventListener('pointerleave', this.onPointerLeave);
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored);

    this.resizeObserver = new ResizeObserver(this.onResize);
    this.resizeObserver.observe(container);

    this.lastTimeMs = performance.now();
    this.requestRender();
  }

  public setExplode(value01: number): void {
    this.explodeTarget = THREE.MathUtils.clamp(value01, 0, 1);
    this.requestRender();
  }

  public selectLayer(layerId: ArchLayerId | null, focusCamera = true): void {
    this.selectedLayerId = layerId;
    this.updateLayerHighlights();

    if (focusCamera) {
      if (layerId) {
        const spec = ARCH_LAYERS.find((l) => l.id === layerId);
        if (spec) {
          // Ensure stack is comfortably decomposed when inspecting a specific layer
          if (this.explodeTarget < 0.55) {
            this.explodeTarget = 0.78;
          }
          const yInterp = THREE.MathUtils.lerp(
            spec.assembledY,
            spec.explodedY,
            this.explodeTarget
          );
          this.desiredCamPos.set(spec.cameraFocus.pos[0], yInterp + 2.35, spec.cameraFocus.pos[2]);
          this.desiredCamTarget.set(0, yInterp + 0.25, 0);
          this.cameraTransitionActive = true;
        }
      } else {
        this.setCameraPreset('isometric');
      }
    }
    this.requestRender();
  }

  public setCameraPreset(preset: CameraPresetId): void {
    const cfg = CAMERA_PRESETS[preset];
    this.desiredCamPos.set(...cfg.pos);
    this.desiredCamTarget.set(...cfg.target);
    this.cameraTransitionActive = true;
    this.requestRender();
  }

  public resizeNow(): void {
    this.onResize();
  }

  private applyExplodeTransforms(t: number): void {
    let minTopY = 0.42;
    let maxTopY = 2.4;

    for (const layer of this.built.layers) {
      const y = THREE.MathUtils.lerp(layer.assembledY, layer.explodedY, t);
      layer.group.position.y = y;
      if (layer.id === 'vault') minTopY = y + 0.42;
      if (layer.id === 'surfaces') maxTopY = y + 0.14;
    }

    // Scale vertical signal conduits smoothly between vault top and surface bottom
    const span = Math.max(0.2, maxTopY - minTopY);
    for (const conduit of this.built.conduitMeshes) {
      conduit.position.y = minTopY - 0.42 * span;
      conduit.scale.y = span;
      const mat = conduit.material as THREE.MeshStandardMaterial;
      mat.opacity = THREE.MathUtils.lerp(0.22, 0.78, t);
    }
  }

  private updateLayerHighlights(): void {
    for (const layer of this.built.layers) {
      const isSelected = layer.id === this.selectedLayerId;
      const isHovered = layer.id === this.hoveredLayerId;

      for (const mat of layer.highlightMaterials) {
        if (isSelected) {
          mat.emissiveIntensity = 0.68;
        } else if (isHovered) {
          mat.emissiveIntensity = 0.42;
        } else {
          mat.emissiveIntensity = 0.14;
        }
      }

      // Subtle architectural pull-forward on Z when selected (only when not tightly stacked)
      const targetZ = isSelected ? 0.28 : 0;
      layer.group.userData.targetZ = targetZ;
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private requestRender(): void {
    if (this.disposed) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;

    this.frameId = window.requestAnimationFrame((nowMs) => {
      if (this.disposed) return;
      this.renderDirty = false;

      const dt = Math.min(Math.max((nowMs - this.lastTimeMs) / 1000, 0.001), 0.08);
      this.lastTimeMs = nowMs;

      let stillMoving = false;

      // 1. Exponential damping for explode slider
      if (Math.abs(this.explodeCurrent - this.explodeTarget) > 0.0008) {
        this.explodeCurrent = this.isSoftwareGl
          ? this.explodeTarget
          : THREE.MathUtils.damp(this.explodeCurrent, this.explodeTarget, 7.5, dt);
        this.applyExplodeTransforms(this.explodeCurrent);
        stillMoving = true;
      } else if (this.explodeCurrent !== this.explodeTarget) {
        this.explodeCurrent = this.explodeTarget;
        this.applyExplodeTransforms(this.explodeCurrent);
      }

      // 2. Smooth slide-out for focused stratum
      for (const layer of this.built.layers) {
        const targetZ = (layer.group.userData.targetZ as number) ?? 0;
        if (Math.abs(layer.group.position.z - targetZ) > 0.001) {
          layer.group.position.z = this.isSoftwareGl
            ? targetZ
            : THREE.MathUtils.damp(layer.group.position.z, targetZ, 8.5, dt);
          stillMoving = true;
        } else if (layer.group.position.z !== targetZ) {
          layer.group.position.z = targetZ;
        }
      }

      // 3. Smooth damped camera transition (cancelled on user drag)
      if (this.cameraTransitionActive) {
        if (this.isSoftwareGl) {
          this.camera.position.copy(this.desiredCamPos);
          this.controls.target.copy(this.desiredCamTarget);
          this.cameraTransitionActive = false;
        } else {
          const factor = 1 - Math.exp(-6.5 * dt);
          _camTargetPos.copy(this.camera.position).lerp(this.desiredCamPos, factor);
          _camTargetLook.copy(this.controls.target).lerp(this.desiredCamTarget, factor);
          this.camera.position.copy(_camTargetPos);
          this.controls.target.copy(_camTargetLook);

          const posDist = this.camera.position.distanceTo(this.desiredCamPos);
          const tgtDist = this.controls.target.distanceTo(this.desiredCamTarget);
          if (posDist < 0.025 && tgtDist < 0.025) {
            this.camera.position.copy(this.desiredCamPos);
            this.controls.target.copy(this.desiredCamTarget);
            this.cameraTransitionActive = false;
          } else {
            stillMoving = true;
          }
        }
      }

      // 4. OrbitControls update (returns true while damping inertia continues)
      const controlsMoved = this.controls.update();
      if (controlsMoved && !this.isSoftwareGl) {
        stillMoving = true;
      }

      this.renderer.render(this.scene, this.camera);

      const done = () => {
        if (this.disposed) return;
        this.renderBusy = false;
        if (this.renderDirty || stillMoving) {
          this.requestRender();
        }
      };

      if (this.isSoftwareGl) {
        this.afterDraw(done);
      } else {
        done();
      }
    });
  }

  private pickLayerFromEvent(event: PointerEvent): ArchLayerId | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    _pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    _pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(_pointerNdc, this.camera);
    const proxyMeshes = this.built.layers.map((l) => l.proxyMesh);
    const hits = this.raycaster.intersectObjects(proxyMeshes, false);
    if (hits.length > 0) {
      return (hits[0].object.userData.layerId as ArchLayerId) ?? null;
    }
    return null;
  }

  private onControlsStart = (): void => {
    this.cameraTransitionActive = false;
  };

  private onControlsChange = (): void => {
    this.requestRender();
  };

  private onPointerDown = (event: PointerEvent): void => {
    this.pointerDownPos = { x: event.clientX, y: event.clientY };
  };

  private onPointerUp = (event: PointerEvent): void => {
    const dx = event.clientX - this.pointerDownPos.x;
    const dy = event.clientY - this.pointerDownPos.y;
    if (dx * dx + dy * dy > 36) return; // Dragged camera, not a click

    const hitId = this.pickLayerFromEvent(event);
    if (hitId) {
      this.selectLayer(hitId, true);
      this.callbacks.onSelectLayer(hitId);
    }
  };

  private onPointerMove = (event: PointerEvent): void => {
    const now = performance.now();
    if (now - this.lastPointerMoveMs < 48) return;
    this.lastPointerMoveMs = now;

    const hitId = this.pickLayerFromEvent(event);
    if (hitId !== this.hoveredLayerId) {
      this.hoveredLayerId = hitId;
      this.renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      this.updateLayerHighlights();
      this.callbacks.onHoverLayer(hitId);
      this.requestRender();
    }
  };

  private onPointerLeave = (): void => {
    if (this.hoveredLayerId !== null) {
      this.hoveredLayerId = null;
      this.renderer.domElement.style.cursor = 'grab';
      this.updateLayerHighlights();
      this.callbacks.onHoverLayer(null);
      this.requestRender();
    }
  };

  private onResize = (): void => {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 320);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.requestRender();
  };

  private onContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onContextLostChange?.(true);
  };

  private onContextRestored = (): void => {
    this.callbacks.onContextLostChange?.(false);
    this.requestRender();
  };

  public dispose(): void {
    this.disposed = true;
    window.cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    this.resizeObserver.disconnect();
    this.controls.removeEventListener('start', this.onControlsStart);
    this.controls.removeEventListener('change', this.onControlsChange);
    this.controls.dispose();

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('pointermove', this.onPointerMove);
    dom.removeEventListener('pointerleave', this.onPointerLeave);
    dom.removeEventListener('webglcontextlost', this.onContextLost);
    dom.removeEventListener('webglcontextrestored', this.onContextRestored);

    this.built.disposables.geometries.forEach((g) => g.dispose());
    this.built.disposables.materials.forEach((m) => m.dispose());
    this.built.disposables.textures.forEach((t) => t.dispose());
    this.envRT.dispose();

    this.renderer.dispose();
    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
