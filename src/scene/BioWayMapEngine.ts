import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  MAP_LOCATIONS,
  OVERVIEW_CAMERA,
  type MapLocation,
} from '../data/mapLocations';
import {
  computeCameraFocusTarget,
  computeDayNightEnvironment,
  resolveVisibleLabelIds,
  type ScreenLabelCandidate,
} from '../utils/mapLogic';
import { buildBioWayCampus, type BuiltCampusScene } from './builders';
import { createSceneMaterials, type SceneMaterials } from './materials';
import { createProceduralTextures, type ProceduralTextures } from './textures';

export interface ProjectedLabelPosition {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface EngineCallbacks {
  onSelectLocation: (locationId: string | null) => void;
  onUpdateLabels: (positions: ProjectedLabelPosition[]) => void;
  onWebGLError?: (message: string) => void;
}

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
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

export class BioWayMapEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private controls!: OrbitControls;
  private textures!: ProceduralTextures;
  private materials!: SceneMaterials;
  private campus!: BuiltCampusScene;

  private sunLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private skyColor = new THREE.Color('#8ad8ff');
  private fog!: THREE.FogExp2;

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };
  private hoveredLocationId: string | null = null;
  private selectedLocationId: string | null = null;

  private camGoalPos = new THREE.Vector3(...OVERVIEW_CAMERA.position);
  private camGoalTarget = new THREE.Vector3(...OVERVIEW_CAMERA.target);
  private isFlying = false;

  private frameId = 0;
  private disposed = false;
  private clock = new THREE.Clock();
  private elapsedTime = 0;

  // Scratch vectors to avoid GC in the render loop
  private _projVec = new THREE.Vector3();
  private _candidates: ScreenLabelCandidate[] = [];
  private _labelOutputs: ProjectedLabelPosition[] = [];

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    this.init();
  }

  private init(): void {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.setAttribute('data-testid', 'map-canvas');

    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = this.skyColor;
    this.fog = new THREE.FogExp2('#b3e7ff', 0.0055);
    this.scene.fog = this.fog;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = envTarget.texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 280);
    this.camera.position.set(...OVERVIEW_CAMERA.position);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...OVERVIEW_CAMERA.target);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.enableRotate = true;
    this.controls.enableZoom = true;
    this.controls.enablePan = true;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 95;
    this.controls.minPolarAngle = 0.14;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.08;
    this.controls.screenSpacePanning = false;
    this.controls.addEventListener('start', () => {
      // Cancel scripted fly-to as soon as user interacts
      this.isFlying = false;
    });

    // Lighting rig: warm key sun + cool sky/ground hemisphere + subtle rim
    this.hemiLight = new THREE.HemisphereLight('#c7f0ff', '#6c914b', 0.88);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff7e0', 1.8);
    this.sunLight.position.set(28, 42, 26);
    if (!this.isSoftwareGl) {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      this.sunLight.shadow.camera.near = 5;
      this.sunLight.shadow.camera.far = 135;
      const d = 44;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.bias = -0.0005;
      this.sunLight.shadow.normalBias = 0.02;
    }
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight('#dbeafe', 0.42);
    this.rimLight.position.set(-30, 22, -32);
    this.scene.add(this.rimLight);

    // Build textures, materials, and campus geometry
    this.textures = createProceduralTextures(
      this.renderer.capabilities.getMaxAnisotropy(),
    );
    this.materials = createSceneMaterials(this.textures, this.isSoftwareGl);
    this.campus = buildBioWayCampus(
      this.materials,
      this.textures,
      this.isSoftwareGl,
    );
    this.scene.add(this.campus.root);

    this.setTimeHour(11.5);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.tick();
  }

  private bindEvents(): void {
    const canvas = this.renderer.domElement;
    window.addEventListener('resize', this.handleResize);
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    canvas.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('webglcontextlost', this.handleContextLost);
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onWebGLError?.('WebGL context lost');
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.isSoftwareGl) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.campus.interactables, true);
    const hitId = hits.length > 0 ? (hits[0].object.userData.locationId as string) : null;
    this.hoveredLocationId = hitId;
    this.renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
  };

  private handlePointerUp = (e: PointerEvent): void => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (dx * dx + dy * dy > 36) return; // Was an orbit/pan drag, not a click

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.campus.interactables, true);
    if (hits.length > 0) {
      const locationId = hits[0].object.userData.locationId as string | undefined;
      if (locationId) {
        const loc = MAP_LOCATIONS.find((l) => l.id === locationId);
        if (loc) {
          this.flyToLocation(loc);
          this.callbacks.onSelectLocation(loc.id);
        }
      }
    }
  };

  public setSelectedLocationId(id: string | null): void {
    this.selectedLocationId = id;
  }

  public setHoveredLocationId(id: string | null): void {
    this.hoveredLocationId = id;
  }

  public flyToLocation(location: MapLocation): void {
    const { cameraPosition, lookAtTarget } = computeCameraFocusTarget(location);
    this.camGoalPos.set(...cameraPosition);
    this.camGoalTarget.set(...lookAtTarget);
    this.selectedLocationId = location.id;
    this.isFlying = true;
  }

  public resetOverview(): void {
    this.camGoalPos.set(...OVERVIEW_CAMERA.position);
    this.camGoalTarget.set(...OVERVIEW_CAMERA.target);
    this.selectedLocationId = null;
    this.isFlying = true;
  }

  public setTimeHour(timeHour: number): void {
    const env = computeDayNightEnvironment(timeHour);

    this.skyColor.set(env.skyHex);
    this.scene.background = this.skyColor;
    this.fog.color.set(env.fogHex);

    this.sunLight.color.set(env.sunColorHex);
    this.sunLight.intensity = env.sunIntensity;
    this.sunLight.position.set(...env.sunPosition);

    this.hemiLight.color.set(env.hemiSkyHex);
    this.hemiLight.groundColor.set(env.hemiGroundHex);
    this.hemiLight.intensity = env.hemiIntensity;
    this.scene.environmentIntensity = env.environmentIntensity;

    this.rimLight.intensity = env.isNight ? 0.14 : 0.42;

    // Night illumination for building interior windows & streetlamps
    this.materials.windowGlow.emissiveIntensity = env.windowEmissiveIntensity;
    this.materials.lampBulb.emissiveIntensity = env.streetLampIntensity;
    for (const pt of this.campus.streetLampLights) {
      pt.intensity = env.streetLampIntensity * 5.5;
    }

    this.campus.starMaterial.opacity = env.starsOpacity;
    this.campus.stars.visible = env.starsOpacity > 0.02;
  }

  private updateAnimations(delta: number): void {
    this.elapsedTime += delta;
    const t = this.elapsedTime;

    for (const actor of this.campus.animatedActors) {
      if (actor.kind === 'fish') {
        const angle = t * 0.9 + actor.phase;
        actor.object.position.x = Math.cos(angle) * 1.45;
        actor.object.position.z = Math.sin(angle) * 1.45;
        actor.object.rotation.y = -angle;
      } else if (actor.kind === 'bob') {
        actor.object.position.y =
          actor.basePos.y + Math.sin(t * 2.4 + actor.phase) * 0.08;
      } else if (actor.kind === 'chicken') {
        actor.object.position.y =
          actor.basePos.y + Math.abs(Math.sin(t * 3.2 + actor.phase)) * 0.07;
        actor.object.rotation.y =
          actor.phase + Math.sin(t * 1.1 + actor.phase) * 0.35;
      } else if (actor.kind === 'pig') {
        actor.object.rotation.y =
          actor.phase + Math.sin(t * 0.8 + actor.phase) * 0.22;
      }
    }
  }

  private updateProjectedLabels(): void {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width <= 0 || height <= 0) return;

    this._candidates.length = 0;
    const rawMap = new Map<string, { x: number; y: number }>();

    for (const loc of MAP_LOCATIONS) {
      this._projVec.set(loc.position[0], loc.labelHeight, loc.position[1]);
      this._projVec.project(this.camera);

      // Behind camera or clipped far off-screen
      if (this._projVec.z > 1 || this._projVec.z < -1) continue;

      const x = (this._projVec.x * 0.5 + 0.5) * width;
      const y = (-this._projVec.y * 0.5 + 0.5) * height;
      if (x < 40 || x > width - 40 || y < 68 || y > height - 28) continue;
      // Avoid overlapping the right-hand Day/Night panel
      if (x > width - 235 && y < 225) continue;
      // Avoid overlapping the top-center title bar on desktop
      if (width >= 768 && x > width * 0.32 && x < width * 0.68 && y < 80) continue;

      rawMap.set(loc.id, { x, y });
      this._candidates.push({
        id: loc.id,
        x,
        y,
        depth: this._projVec.z,
        priority: loc.priority,
        isSelected: loc.id === this.selectedLocationId,
        isHovered: loc.id === this.hoveredLocationId,
      });
    }

    const visibleIds = resolveVisibleLabelIds(
      this._candidates,
      width < 640 ? 112 : 134,
      30,
    );

    this._labelOutputs.length = 0;
    for (const loc of MAP_LOCATIONS) {
      const coords = rawMap.get(loc.id);
      this._labelOutputs.push({
        id: loc.id,
        x: coords ? coords.x : -999,
        y: coords ? coords.y : -999,
        visible: Boolean(coords && visibleIds.has(loc.id)),
      });
    }

    this.callbacks.onUpdateLabels(this._labelOutputs);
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

  private tick = (): void => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.1);

    if (this.isFlying) {
      const factor = 1 - Math.exp(-5.5 * delta);
      this.camera.position.lerp(this.camGoalPos, factor);
      this.controls.target.lerp(this.camGoalTarget, factor);

      if (
        this.camera.position.distanceTo(this.camGoalPos) < 0.12 &&
        this.controls.target.distanceTo(this.camGoalTarget) < 0.08
      ) {
        this.camera.position.copy(this.camGoalPos);
        this.controls.target.copy(this.camGoalTarget);
        this.isFlying = false;
      }
    }

    this.controls.update();
    this.updateAnimations(delta);
    this.renderer.render(this.scene, this.camera);
    this.updateProjectedLabels();

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
    canvas.removeEventListener('pointerup', this.handlePointerUp);
    canvas.removeEventListener('pointermove', this.handlePointerMove);
    canvas.removeEventListener('webglcontextlost', this.handleContextLost);

    this.controls.dispose();
    this.campus.dispose();
    this.materials.dispose();
    this.textures.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
