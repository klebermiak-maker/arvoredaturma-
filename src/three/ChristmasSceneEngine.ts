import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HolidayAudioEngine } from '../audio/holidaySynth';
import {
  ArMode,
  AudioMetrics,
  GiftBoxData,
  LED_STRIP_THEMES,
  LedStripConfig,
  LightPattern,
  MagicParticleColorConfig,
  MagicParticlePalette,
  OrnamentData,
  TopperType,
  VisualEffectsState,
} from '../types';
import { buildOrnamentMesh, buildTreeTopper } from './ornamentBuilder';
import { createProceduralTextures, ProceduralTexturePack } from './proceduralTextures';
import {
  buildChristmasTree,
  buildInteractiveGiftMesh,
  buildWinterEnvironment,
  BuiltChristmasTree,
  BuiltWinterEnvironment,
  GIFT_SLOTS,
} from './treeBuilder';

export interface SceneCallbacks {
  onTreeBranchClick: (point: [number, number, number], rotationY: number) => void;
  onOrnamentSelect: (ornamentId: string | null) => void;
  onGiftClick: (giftId: string) => void;
  onWebXRStateChange: (active: boolean, placed: boolean, message?: string) => void;
  onAudioMetrics?: (bands: number[]) => void;
}

// Reusable math objects outside render loop (zero per-frame GC)
const _tmpVec3 = new THREE.Vector3();
const _tmpColor = new THREE.Color();
const _tmpMat4 = new THREE.Matrix4();
const _tmpQuat = new THREE.Quaternion();
const _tmpScale = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();
const STROBE_PALETTE = [0xffffff, 0xffd966, 0xff4d6d, 0x56f0b0, 0x6ecaff] as const;

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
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

export class ChristmasSceneEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private isSoftwareGl: boolean;
  private textures: ProceduralTexturePack;
  private tree: BuiltChristmasTree;
  private winterEnv: BuiltWinterEnvironment;
  private audio: HolidayAudioEngine;
  private callbacks: SceneCallbacks;

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;

  // Dynamic Scene State
  private ornamentMeshes = new Map<string, THREE.Group>();
  private giftMeshes = new Map<string, THREE.Group>();
  private openGiftId: string | null = null;
  private selectedOrnamentId: string | null = null;
  private currentTopperType: TopperType | null = null;
  private lightPattern: LightPattern = 'music-sync';
  private effects: VisualEffectsState = {
    snow: true,
    stardust: true,
    aurora: true,
    garland: true,
    cascadeLights: true,
    ledStrips: true,
    winterBreeze: true,
  };
  private breezeStrength = 1.0;
  private ledPhase = 0;
  private ledSpeed = 1.0;
  private readonly glowBasePositions: [number, number, number][] = [
    [0.0, 1.35, 0.75],
    [-0.55, 2.2, -0.45],
    [0.0, 3.65, 0.15],
  ];

  // Particle systems
  private snowPoints: THREE.Points;
  private snowPositions: Float32Array;
  private snowVelocities: Float32Array;

  private stardustPoints: THREE.Points;
  private stardustColors!: Float32Array;
  private stardustData: { angle: number; height: number; radius: number; speed: number }[] = [];

  // Customizable magical colors for snow & stardust
  private particlePreset: MagicParticlePalette = 'winter-gold';
  private snowBaseColor = new THREE.Color('#f4f9ff');
  private stardustBaseColor = new THREE.Color('#ffdf85');

  // Burst sparkles pool (on ornament placement or AR anchor)
  private burstPoints: THREE.Points;
  private burstPositions: Float32Array;
  private burstVelocities: Float32Array;
  private burstLife = 0;

  // Festive 3D Fireworks Show Pool (8 concurrent shells x 72 sparks = 576 particles, 1 draw call)
  private readonly fwMaxShells = 8;
  private readonly fwSparksPerShell = 72;
  private fwPoints: THREE.Points;
  private fwPositions: Float32Array;
  private fwVelocities: Float32Array;
  private fwColors: Float32Array;
  private fwFlashLight: THREE.PointLight;
  private fwShells: {
    phase: 'idle' | 'rising' | 'burst';
    x: number;
    y: number;
    z: number;
    targetY: number;
    vy: number;
    life: number;
    maxLife: number;
    color: THREE.Color;
    secondaryColor: THREE.Color;
  }[] = [];
  private fwShowTimer = 0;
  private fwNextLaunchIn = 0;
  private fwLaunchesRemaining = 0;

  // Interactive Magical Snowflakes Pool (click sky or button to shower glowing flakes over the tree)
  private readonly magicSnowMax = 320;
  private magicSnowPoints: THREE.Points;
  private magicSnowPositions: Float32Array;
  private magicSnowVelocities: Float32Array;
  private magicSnowColors: Float32Array;
  private magicSnowLife: Float32Array;
  private magicSnowPhase: Float32Array;
  private magicSnowCursor = 0;

  // Smooth Camera Preset Target
  private cameraGoalPos: THREE.Vector3 | null = null;
  private cameraGoalTarget: THREE.Vector3 | null = null;

  // Raycasting
  private raycaster = new THREE.Raycaster();
  private pointerDownPos = { x: 0, y: 0 };
  private isDecorateInteractive = true;

  // WebXR & Camera AR state
  private arMode: ArMode = 'off';
  private arScale = 0.22; // ~0.85m desk-friendly default
  private arRotationY = 0;
  private arDeskOffset = new THREE.Vector2(0, 0);
  private xrSession: XRSession | null = null;
  private hitTestSource: XRHitTestSource | null = null;
  private hitTestSourceRequested = false;
  private reticle: THREE.Group;
  private xrTreePlaced = false;
  private envBackgroundColor = new THREE.Color(0x07111a);
  private envFog = new THREE.FogExp2(0x07111a, 0.042);

  // Throttled UI audio bar emitter
  private metricsAccumulator = 0;

  constructor(container: HTMLElement, audio: HolidayAudioEngine, callbacks: SceneCallbacks) {
    this.container = container;
    this.audio = audio;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    // 1. Renderer setup with alpha: true for Camera AR & WebXR passthrough
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.xr.enabled = true;
    container.appendChild(this.renderer.domElement);

    // 2. Scene, Fog & Studio RoomEnvironment
    this.scene = new THREE.Scene();
    this.scene.background = this.envBackgroundColor;
    this.scene.fog = this.envFog;

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 3. Camera & Controls
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.05, 80);
    this.camera.position.set(0.15, 2.35, 5.85);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 1.82, 0);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 10.5;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.minPolarAngle = 0.22;
    this.controls.enablePan = false;
    this.controls.addEventListener('start', () => {
      this.cameraGoalPos = null;
      this.cameraGoalTarget = null;
    });
    this.controls.update();

    // 4. Three-Point Warm/Cool Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x88b4e8, 0x261d18, 0.72);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0d6, 1.55);
    keyLight.position.set(4.5, 7.5, 5.2);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x74b2ff, 0.85);
    rimLight.position.set(-4.8, 4.2, -5.0);
    this.scene.add(rimLight);

    // 5. Procedural Textures, Tree & Winter Environment
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);

    this.winterEnv = buildWinterEnvironment();
    this.scene.add(this.winterEnv.envGroup);

    this.tree = buildChristmasTree(this.textures);
    this.scene.add(this.tree.treeRoot);
    this.setTopper('classic-star');

    // 6. Magical Particle Systems (Snow, Stardust, Placement Sparkle Burst)
    const { points: snowPts, positions: snowPos, velocities: snowVel } = this.createSnowSystem();
    this.snowPoints = snowPts;
    this.snowPositions = snowPos;
    this.snowVelocities = snowVel;
    this.scene.add(this.snowPoints);

    this.stardustPoints = this.createStardustSystem();
    this.tree.treeRoot.add(this.stardustPoints);

    const burst = this.createSparkleBurstSystem();
    this.burstPoints = burst.points;
    this.burstPositions = burst.positions;
    this.burstVelocities = burst.velocities;
    this.tree.treeRoot.add(this.burstPoints);

    // 6b. Festive 3D Fireworks Show System
    const fw = this.createFireworksSystem();
    this.fwPoints = fw.points;
    this.fwPositions = fw.positions;
    this.fwVelocities = fw.velocities;
    this.fwColors = fw.colors;
    this.fwFlashLight = new THREE.PointLight(0xffd770, 0, 14, 1.6);
    this.fwFlashLight.position.set(0, 4.4, 0);
    this.tree.treeRoot.add(this.fwPoints);
    this.tree.treeRoot.add(this.fwFlashLight);

    // 6c. Interactive Click-to-Spawn Magical Snowflakes System
    const mSnow = this.createMagicSnowSystem();
    this.magicSnowPoints = mSnow.points;
    this.magicSnowPositions = mSnow.positions;
    this.magicSnowVelocities = mSnow.velocities;
    this.magicSnowColors = mSnow.colors;
    this.magicSnowLife = mSnow.life;
    this.magicSnowPhase = mSnow.phase;
    this.tree.treeRoot.add(this.magicSnowPoints);

    // 7. WebXR Surface Reticle (for anchoring onto physical classroom desks)
    this.reticle = this.createARReticle();
    this.reticle.visible = false;
    this.scene.add(this.reticle);

    // Pre-warm shaders on hardware GPU
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind DOM events
    this.bindEvents();

    // Start animation loop
    this.startStandardLoop();
  }

  private createSnowSystem() {
    const count = 420;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = Math.random() * 8.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
      velocities[i * 3] = (Math.random() - 0.5) * 0.25;
      velocities[i * 3 + 1] = -(0.45 + Math.random() * 0.55);
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.25;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.snowflakeSprite,
      color: 0xf4f9ff,
      size: 0.14,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { points: new THREE.Points(geo, mat), positions, velocities };
  }

  private createStardustSystem(): THREE.Points {
    const count = 160;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.stardustColors = colors;
    for (let i = 0; i < count; i++) {
      const height = 0.5 + Math.random() * 3.5;
      const radius = 0.45 + (1 - height / 4.2) * 1.35 + Math.random() * 0.45;
      const angle = Math.random() * Math.PI * 2;
      this.stardustData.push({
        angle,
        height,
        radius,
        speed: 0.28 + Math.random() * 0.42,
      });
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = height;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
      colors[i * 3] = this.stardustBaseColor.r;
      colors[i * 3 + 1] = this.stardustBaseColor.g;
      colors[i * 3 + 2] = this.stardustBaseColor.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.glowSprite,
      color: 0xffffff,
      vertexColors: true,
      size: 0.14,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return new THREE.Points(geo, mat);
  }

  private createSparkleBurstSystem() {
    const count = 64;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.glowSprite,
      color: 0xffe89e,
      size: 0.16,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geo, mat);
    points.visible = false;
    return { points, positions, velocities };
  }

  private createFireworksSystem() {
    const total = this.fwMaxShells * this.fwSparksPerShell;
    const positions = new Float32Array(total * 3);
    const velocities = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);
    for (let i = 0; i < total; i++) {
      positions[i * 3 + 1] = -999;
    }

    for (let s = 0; s < this.fwMaxShells; s++) {
      this.fwShells.push({
        phase: 'idle',
        x: 0,
        y: -999,
        z: 0,
        targetY: 4.5,
        vy: 0,
        life: 0,
        maxLife: 1.8,
        color: new THREE.Color(0xffd770),
        secondaryColor: new THREE.Color(0xffffff),
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.glowSprite,
      size: 0.28,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const points = new THREE.Points(geo, mat);
    points.visible = false;
    points.frustumCulled = false;
    return { points, positions, velocities, colors };
  }

  public triggerFireworksShow(): void {
    this.fwShowTimer = 6.5;
    this.fwLaunchesRemaining = 11;
    this.fwNextLaunchIn = 0.05;
    this.fwPoints.visible = true;
    // Launch opening celebratory twin rockets immediately
    this.launchSingleFirework(-1.85, -0.9, 4.45, 0);
    this.launchSingleFirework(1.9, -0.7, 4.75, 1);
    this.fwLaunchesRemaining -= 2;
    this.fwNextLaunchIn = 0.42;
  }

  private launchSingleFirework(
    x: number,
    z: number,
    targetY: number,
    paletteIdx: number
  ): void {
    const slotIdx = this.fwShells.findIndex((s) => s.phase === 'idle');
    if (slotIdx === -1) return;

    const palettes: [number, number][] = [
      [0xffd666, 0xfff5d6], // Imperial Gold & Ivory
      [0xff4d61, 0xffc278], // Festive Ruby & Gold
      [0x4ce6a0, 0xd4fff0], // Emerald & Frost
      [0x5eb8ff, 0xe8f4ff], // Winter Ice Blue & Silver
      [0xf58ab0, 0xffe099], // Champagne Rose & Gold
    ];
    const [primaryHex, secondaryHex] = palettes[paletteIdx % palettes.length];

    const shell = this.fwShells[slotIdx];
    shell.phase = 'rising';
    shell.x = x;
    shell.y = 0.75;
    shell.z = z;
    shell.targetY = targetY;
    shell.vy = 5.4 + Math.random() * 1.4;
    shell.life = 0;
    shell.maxLife = 1.65 + Math.random() * 0.45;
    shell.color.setHex(primaryHex);
    shell.secondaryColor.setHex(secondaryHex);

    const base = slotIdx * this.fwSparksPerShell;
    for (let i = 0; i < this.fwSparksPerShell; i++) {
      const idx3 = (base + i) * 3;
      this.fwPositions[idx3] = x;
      this.fwPositions[idx3 + 1] = i < 8 ? shell.y - i * 0.05 : -999;
      this.fwPositions[idx3 + 2] = z;
      this.fwVelocities[idx3] = 0;
      this.fwVelocities[idx3 + 1] = 0;
      this.fwVelocities[idx3 + 2] = 0;
      this.fwColors[idx3] = 1.0;
      this.fwColors[idx3 + 1] = 0.88;
      this.fwColors[idx3 + 2] = 0.52;
    }
    this.fwPoints.visible = true;
  }

  private detonateFireworkShell(slotIdx: number): void {
    const shell = this.fwShells[slotIdx];
    shell.phase = 'burst';
    shell.life = shell.maxLife;

    const base = slotIdx * this.fwSparksPerShell;
    const isRingStyle = slotIdx % 3 === 1;

    for (let i = 0; i < this.fwSparksPerShell; i++) {
      const idx3 = (base + i) * 3;
      this.fwPositions[idx3] = shell.x;
      this.fwPositions[idx3 + 1] = shell.y;
      this.fwPositions[idx3 + 2] = shell.z;

      let vx: number;
      let vy: number;
      let vz: number;

      if (isRingStyle && i < 48) {
        // Golden festive halo ring + inner glitter core
        const theta = (i / 48) * Math.PI * 2;
        const speed = 1.95 + Math.random() * 0.25;
        vx = Math.cos(theta) * speed;
        vy = (Math.random() - 0.5) * 0.45;
        vz = Math.sin(theta) * speed;
      } else {
        // Full 3D spherical chrysanthemum starburst
        const u = Math.random();
        const v = Math.random();
        const theta = u * Math.PI * 2;
        const phi = Math.acos(2 * v - 1);
        const speed = (i % 5 === 0 ? 0.95 : 1.75) + Math.random() * 1.15;
        vx = Math.sin(phi) * Math.cos(theta) * speed;
        vy = Math.cos(phi) * speed;
        vz = Math.sin(phi) * Math.sin(theta) * speed;
      }

      this.fwVelocities[idx3] = vx;
      this.fwVelocities[idx3 + 1] = vy;
      this.fwVelocities[idx3 + 2] = vz;

      const c = i % 3 === 0 ? shell.secondaryColor : shell.color;
      this.fwColors[idx3] = c.r;
      this.fwColors[idx3 + 1] = c.g;
      this.fwColors[idx3 + 2] = c.b;
    }

    // Flash illumination over the snowy tree canopy
    this.fwFlashLight.color.copy(shell.color);
    this.fwFlashLight.position.set(shell.x, shell.y, shell.z);
    this.fwFlashLight.intensity = 6.5;
    this.audio.playFireworkBurst();
  }

  private updateFireworks(dt: number, elapsed: number): void {
    if (this.fwShowTimer > 0) {
      this.fwShowTimer = Math.max(0, this.fwShowTimer - dt);
    }

    if (this.fwLaunchesRemaining > 0) {
      this.fwNextLaunchIn -= dt;
      if (this.fwNextLaunchIn <= 0) {
        const angle = (this.fwLaunchesRemaining * 2.15 + elapsed) % (Math.PI * 2);
        const radius = 1.65 + (this.fwLaunchesRemaining % 3) * 0.68;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius * 0.65 - 0.85;
        const targetY = 3.85 + Math.random() * 1.55;
        this.launchSingleFirework(x, z, targetY, this.fwLaunchesRemaining);
        this.fwLaunchesRemaining--;
        this.fwNextLaunchIn = this.fwLaunchesRemaining <= 3 ? 0.24 : 0.42 + Math.random() * 0.16;
      }
    }

    if (this.fwFlashLight.intensity > 0.01) {
      this.fwFlashLight.intensity = THREE.MathUtils.damp(this.fwFlashLight.intensity, 0, 7.5, dt);
    } else {
      this.fwFlashLight.intensity = 0;
    }

    let anyActive = false;
    const drag = Math.exp(-1.55 * dt);

    for (let s = 0; s < this.fwMaxShells; s++) {
      const shell = this.fwShells[s];
      if (shell.phase === 'idle') continue;
      anyActive = true;

      const base = s * this.fwSparksPerShell;

      if (shell.phase === 'rising') {
        shell.y += shell.vy * dt;
        shell.vy = Math.max(2.2, shell.vy - 1.6 * dt);

        // Rising comet head + 7-particle trailing tail
        for (let t = 7; t >= 1; t--) {
          const cur = (base + t) * 3;
          const prev = (base + t - 1) * 3;
          this.fwPositions[cur] = this.fwPositions[prev] + (Math.random() - 0.5) * 0.015;
          this.fwPositions[cur + 1] = this.fwPositions[prev + 1] - 0.03;
          this.fwPositions[cur + 2] = this.fwPositions[prev + 2] + (Math.random() - 0.5) * 0.015;
          const tailFade = 1 - t / 8;
          this.fwColors[cur] = 1.0 * tailFade;
          this.fwColors[cur + 1] = 0.84 * tailFade;
          this.fwColors[cur + 2] = 0.45 * tailFade;
        }
        const head = base * 3;
        this.fwPositions[head] = shell.x;
        this.fwPositions[head + 1] = shell.y;
        this.fwPositions[head + 2] = shell.z;
        this.fwColors[head] = 1.0;
        this.fwColors[head + 1] = 0.96;
        this.fwColors[head + 2] = 0.78;

        if (shell.y >= shell.targetY) {
          this.detonateFireworkShell(s);
        }
      } else if (shell.phase === 'burst') {
        shell.life -= dt;
        const normLife = Math.max(0, shell.life / shell.maxLife);
        if (shell.life <= 0) {
          shell.phase = 'idle';
          for (let i = 0; i < this.fwSparksPerShell; i++) {
            this.fwPositions[(base + i) * 3 + 1] = -999;
          }
        } else {
          for (let i = 0; i < this.fwSparksPerShell; i++) {
            const idx3 = (base + i) * 3;
            this.fwVelocities[idx3] *= drag;
            this.fwVelocities[idx3 + 1] = this.fwVelocities[idx3 + 1] * drag - 1.35 * dt;
            this.fwVelocities[idx3 + 2] *= drag;

            this.fwPositions[idx3] += this.fwVelocities[idx3] * dt;
            this.fwPositions[idx3 + 1] += this.fwVelocities[idx3 + 1] * dt;
            this.fwPositions[idx3 + 2] += this.fwVelocities[idx3 + 2] * dt;

            // Gentle festive shimmer twinkle as sparks drift downward
            const twinkle =
              normLife < 0.45
                ? 0.45 + 0.55 * Math.abs(Math.sin(elapsed * 22 + i * 1.7))
                : 1.0;
            const bright = Math.pow(normLife, 0.72) * twinkle;
            const c = i % 3 === 0 ? shell.secondaryColor : shell.color;
            this.fwColors[idx3] = c.r * bright;
            this.fwColors[idx3 + 1] = c.g * bright;
            this.fwColors[idx3 + 2] = c.b * bright;
          }
        }
      }
    }

    if (anyActive) {
      this.fwPoints.geometry.attributes.position.needsUpdate = true;
      this.fwPoints.geometry.attributes.color.needsUpdate = true;
    } else if (this.fwLaunchesRemaining === 0 && this.fwShowTimer <= 0) {
      this.fwPoints.visible = false;
    }
  }

  private createMagicSnowSystem() {
    const count = this.magicSnowMax;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const life = new Float32Array(count);
    const phase = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3 + 1] = -999;
      life[i] = 0;
      phase[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.snowflakeSprite,
      size: 0.26,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const points = new THREE.Points(geo, mat);
    points.visible = false;
    points.frustumCulled = false;
    return { points, positions, velocities, colors, life, phase };
  }

  public spawnMagicSnowfall(
    centerX = 0,
    centerY = 4.25,
    centerZ = 0,
    flakeCount = 52
  ): void {
    const clampedX = THREE.MathUtils.clamp(centerX, -2.4, 2.4);
    const clampedY = THREE.MathUtils.clamp(centerY, 2.6, 5.2);
    const clampedZ = THREE.MathUtils.clamp(centerZ, -2.0, 2.0);

    for (let k = 0; k < flakeCount; k++) {
      const idx = this.magicSnowCursor;
      this.magicSnowCursor = (this.magicSnowCursor + 1) % this.magicSnowMax;

      const angle = Math.random() * Math.PI * 2;
      const spread = Math.random() * 1.45;
      this.magicSnowPositions[idx * 3] = clampedX + Math.cos(angle) * spread;
      this.magicSnowPositions[idx * 3 + 1] = clampedY + (Math.random() - 0.3) * 1.25;
      this.magicSnowPositions[idx * 3 + 2] = clampedZ + Math.sin(angle) * spread;

      this.magicSnowVelocities[idx * 3] = (Math.random() - 0.5) * 0.45;
      this.magicSnowVelocities[idx * 3 + 1] = -(0.52 + Math.random() * 0.58);
      this.magicSnowVelocities[idx * 3 + 2] = (Math.random() - 0.5) * 0.45;

      this.magicSnowLife[idx] = 4.2 + Math.random() * 2.4;
      this.magicSnowPhase[idx] = Math.random() * Math.PI * 2;

      // Tint spawned magic snowflakes using the student's selected magical colors
      this.applyMagicFlakeColor(idx, k, 1.0);
    }

    this.magicSnowPoints.visible = true;
    this.magicSnowPoints.geometry.attributes.position.needsUpdate = true;
    this.magicSnowPoints.geometry.attributes.color.needsUpdate = true;
    this.audio.playSnowChime();
  }

  private applyMagicFlakeColor(idx: number, seed: number, lum: number): void {
    const idx3 = idx * 3;
    if (this.particlePreset === 'enchanted-rainbow') {
      _tmpColor.setHSL(((seed * 0.17) % 1 + 1) % 1, 0.85, 0.76);
      this.magicSnowColors[idx3] = _tmpColor.r * lum;
      this.magicSnowColors[idx3 + 1] = _tmpColor.g * lum;
      this.magicSnowColors[idx3 + 2] = _tmpColor.b * lum;
      return;
    }
    const style = seed % 5;
    if (style === 0) {
      // Shimmering stardust accent flake
      this.magicSnowColors[idx3] = this.stardustBaseColor.r * lum;
      this.magicSnowColors[idx3 + 1] = this.stardustBaseColor.g * lum;
      this.magicSnowColors[idx3 + 2] = this.stardustBaseColor.b * lum;
    } else if (style === 1 || style === 2) {
      // Primary selected snow color
      this.magicSnowColors[idx3] = this.snowBaseColor.r * lum;
      this.magicSnowColors[idx3 + 1] = this.snowBaseColor.g * lum;
      this.magicSnowColors[idx3 + 2] = this.snowBaseColor.b * lum;
    } else {
      // Bright crystalline highlight blending selected snow with crisp white
      this.magicSnowColors[idx3] = THREE.MathUtils.lerp(this.snowBaseColor.r, 1.0, 0.45) * lum;
      this.magicSnowColors[idx3 + 1] = THREE.MathUtils.lerp(this.snowBaseColor.g, 1.0, 0.45) * lum;
      this.magicSnowColors[idx3 + 2] = THREE.MathUtils.lerp(this.snowBaseColor.b, 1.0, 0.45) * lum;
    }
  }

  private updateMagicSnow(dt: number, elapsed: number): void {
    let activeCount = 0;
    for (let i = 0; i < this.magicSnowMax; i++) {
      const rem = this.magicSnowLife[i];
      if (rem <= 0) continue;

      const nextLife = rem - dt;
      this.magicSnowLife[i] = nextLife;

      const idx3 = i * 3;
      const y = this.magicSnowPositions[idx3 + 1];

      if (nextLife <= 0 || y <= 0.06) {
        this.magicSnowLife[i] = 0;
        this.magicSnowPositions[idx3 + 1] = -999;
        continue;
      }

      activeCount++;
      const ph = this.magicSnowPhase[i];
      const swirlX = Math.sin(elapsed * 2.1 + ph) * 0.36;
      const swirlZ = Math.cos(elapsed * 1.85 + ph) * 0.36;

      this.magicSnowPositions[idx3] += (this.magicSnowVelocities[idx3] + swirlX) * dt;
      this.magicSnowPositions[idx3 + 1] += this.magicSnowVelocities[idx3 + 1] * dt;
      this.magicSnowPositions[idx3 + 2] += (this.magicSnowVelocities[idx3 + 2] + swirlZ) * dt;

      // Gentle frost sparkle fade near landing or end of life
      const fade = Math.min(1, nextLife / 1.1, (y - 0.04) / 0.45);
      const glisten = 0.72 + 0.28 * Math.sin(elapsed * 9.5 + ph * 3.0);
      const lum = fade * glisten;
      this.applyMagicFlakeColor(i, i, lum);
    }

    this.magicSnowPoints.geometry.attributes.position.needsUpdate = true;
    this.magicSnowPoints.geometry.attributes.color.needsUpdate = true;
    if (activeCount === 0) {
      this.magicSnowPoints.visible = false;
    }
  }

  private createARReticle(): THREE.Group {
    const reticle = new THREE.Group();
    reticle.matrixAutoUpdate = false;

    const ringGeo = new THREE.RingGeometry(0.11, 0.145, 32).rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf4cf76,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    });
    reticle.add(new THREE.Mesh(ringGeo, ringMat));

    const innerDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.025, 16).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 })
    );
    innerDot.position.y = 0.002;
    reticle.add(innerDot);
    return reticle;
  }

  public triggerSparkleBurst(x: number, y: number, z: number): void {
    const count = this.burstPositions.length / 3;
    for (let i = 0; i < count; i++) {
      this.burstPositions[i * 3] = x;
      this.burstPositions[i * 3 + 1] = y;
      this.burstPositions[i * 3 + 2] = z;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const spd = 0.55 + Math.random() * 1.35;
      this.burstVelocities[i * 3] = Math.sin(phi) * Math.cos(theta) * spd;
      this.burstVelocities[i * 3 + 1] = Math.cos(phi) * spd + 0.35;
      this.burstVelocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * spd;
    }
    this.burstPoints.geometry.attributes.position.needsUpdate = true;
    this.burstPoints.visible = true;
    this.burstLife = 1.0;
  }

  public setTopper(type: TopperType): void {
    if (this.currentTopperType === type) return;
    this.currentTopperType = type;

    while (this.tree.topperAnchor.children.length > 0) {
      const child = this.tree.topperAnchor.children[0];
      this.tree.topperAnchor.remove(child);
    }
    const topperMesh = buildTreeTopper(type);
    this.tree.topperAnchor.add(topperMesh);
  }

  public syncOrnaments(ornaments: OrnamentData[], selectedId: string | null): void {
    this.selectedOrnamentId = selectedId;

    const incomingIds = new Set(ornaments.map((o) => o.id));
    // Remove deleted ornaments
    for (const [id, mesh] of this.ornamentMeshes.entries()) {
      if (!incomingIds.has(id)) {
        this.tree.ornamentsGroup.remove(mesh);
        this.ornamentMeshes.delete(id);
      }
    }

    // Add or update ornaments
    for (const data of ornaments) {
      const existing = this.ornamentMeshes.get(data.id);
      const signature = `${data.type}:${data.color}:${data.finish}`;
      if (!existing || existing.userData.signature !== signature) {
        if (existing) {
          this.tree.ornamentsGroup.remove(existing);
        }
        const mesh = buildOrnamentMesh(data, this.textures);
        mesh.userData.signature = signature;
        this.tree.ornamentsGroup.add(mesh);
        this.ornamentMeshes.set(data.id, mesh);
      } else {
        existing.position.set(data.position[0], data.position[1], data.position[2]);
        existing.rotation.y = data.rotationY;
        existing.scale.setScalar(data.scale);
      }

      const activeMesh = this.ornamentMeshes.get(data.id);
      if (activeMesh) {
        const ring = activeMesh.getObjectByName('selectionRing');
        if (ring) {
          ring.visible = data.id === selectedId;
        }
      }
    }
  }

  public syncGifts(gifts: GiftBoxData[], openGiftId: string | null): void {
    this.openGiftId = openGiftId;
    const incomingIds = new Set(gifts.map((g) => g.id));

    for (const [id, mesh] of this.giftMeshes.entries()) {
      if (!incomingIds.has(id)) {
        this.tree.giftsGroup.remove(mesh);
        this.giftMeshes.delete(id);
      }
    }

    for (const gift of gifts) {
      const existing = this.giftMeshes.get(gift.id);
      const signature = `${gift.wrapStyle}:${gift.ribbonColor}:${gift.ribbonStyle ?? 'satin'}:${gift.bowStyle ?? 'classic'}:${gift.slotIndex}`;
      if (!existing || existing.userData.signature !== signature) {
        if (existing) {
          this.tree.giftsGroup.remove(existing);
        }
        const mesh = buildInteractiveGiftMesh(gift, this.textures);
        mesh.userData.signature = signature;
        this.tree.giftsGroup.add(mesh);
        this.giftMeshes.set(gift.id, mesh);
      }
    }
  }

  public triggerGiftBurst(slotIndex: number): void {
    const slot = GIFT_SLOTS[Math.abs(slotIndex) % GIFT_SLOTS.length];
    this.triggerSparkleBurst(slot.pos[0], slot.pos[1] + 0.32, slot.pos[2]);
  }

  public setLightPattern(pattern: LightPattern): void {
    this.lightPattern = pattern;
  }

  public setEffects(effects: VisualEffectsState): void {
    this.effects = effects;
    this.snowPoints.visible = effects.snow;
    this.stardustPoints.visible = effects.stardust;
    this.winterEnv.auroraMesh.visible = effects.aurora && this.arMode === 'off';
    this.tree.garlandGroup.visible = effects.garland;
    this.tree.cascadeGroup.visible = effects.cascadeLights;
    this.tree.ledStripsGroup.visible = effects.ledStrips;
  }

  public setLedStripConfig(config: LedStripConfig): void {
    const isRainbow = config.theme === 'rainbow';
    const brightness = THREE.MathUtils.clamp(config.brightness, 0.35, 1.5);
    this.ledSpeed = THREE.MathUtils.clamp(config.speed ?? 1.0, 0.2, 3.5);

    const patternMap: Record<LedStripConfig['pattern'], number> = {
      wave: 0,
      pulse: 1,
      chase: 2,
      twinkle: 3,
      strobe: 4,
    };
    const patternIndex = patternMap[config.pattern] ?? 0;

    const colA = new THREE.Color();
    const colB = new THREE.Color();
    const colC = new THREE.Color();

    if (config.theme === 'custom') {
      colA.set(config.customColor || '#ff4d94');
      const hsl = { h: 0, s: 0, l: 0 };
      colA.getHSL(hsl);
      colB.setHSL((hsl.h + 0.08) % 1, Math.min(1, hsl.s * 0.9), Math.min(0.88, hsl.l + 0.22));
      colC.setHSL((hsl.h + 0.88) % 1, Math.min(1, hsl.s), Math.max(0.42, hsl.l));
    } else {
      const preset = LED_STRIP_THEMES.find((t) => t.id === config.theme) ?? LED_STRIP_THEMES[0];
      colA.set(preset.colors[0]);
      colB.set(preset.colors[1]);
      colC.set(preset.colors[2]);
    }

    for (const mat of this.tree.ledStripMaterials) {
      mat.uniforms.uRainbowMix.value = isRainbow ? 1.0 : 0.0;
      mat.uniforms.uBrightness.value = brightness;
      mat.uniforms.uPattern.value = patternIndex;
      mat.uniforms.uColorA.value.copy(colA);
      mat.uniforms.uColorB.value.copy(colB);
      mat.uniforms.uColorC.value.copy(colC);
    }
  }

  public setMagicParticleColors(config: MagicParticleColorConfig): void {
    this.particlePreset = config.preset;
    this.snowBaseColor.set(config.snowColor || '#f4f9ff');
    this.stardustBaseColor.set(config.stardustColor || '#ffdf85');

    // Tint ambient falling snow & burst sparkles immediately
    (this.snowPoints.material as THREE.PointsMaterial).color.copy(this.snowBaseColor);
    (this.burstPoints.material as THREE.PointsMaterial).color.copy(this.stardustBaseColor);

    // Refresh spiraling stardust per-particle colors
    const count = this.stardustData.length;
    for (let i = 0; i < count; i++) {
      if (this.particlePreset === 'enchanted-rainbow') {
        _tmpColor.setHSL((i / count) % 1, 0.88, 0.72);
      } else if (i % 4 === 0) {
        _tmpColor.copy(this.snowBaseColor).lerp(this.stardustBaseColor, 0.35);
      } else {
        _tmpColor.copy(this.stardustBaseColor);
      }
      this.stardustColors[i * 3] = _tmpColor.r;
      this.stardustColors[i * 3 + 1] = _tmpColor.g;
      this.stardustColors[i * 3 + 2] = _tmpColor.b;
    }
    const colorAttr = this.stardustPoints.geometry.attributes.color as THREE.BufferAttribute;
    if (colorAttr) {
      colorAttr.needsUpdate = true;
    }
  }

  public setDecorateInteractive(enabled: boolean): void {
    this.isDecorateInteractive = enabled;
  }

  public setCameraPreset(preset: 'front' | 'closeup' | 'topper' | 'gifts'): void {
    if (this.arMode !== 'off') return;
    if (preset === 'front') {
      this.cameraGoalPos = new THREE.Vector3(0.15, 2.35, 5.85);
      this.cameraGoalTarget = new THREE.Vector3(0, 1.82, 0);
    } else if (preset === 'closeup') {
      this.cameraGoalPos = new THREE.Vector3(1.1, 2.15, 3.35);
      this.cameraGoalTarget = new THREE.Vector3(0, 1.95, 0);
    } else if (preset === 'topper') {
      this.cameraGoalPos = new THREE.Vector3(0.45, 3.65, 2.65);
      this.cameraGoalTarget = new THREE.Vector3(0, 3.45, 0);
    } else if (preset === 'gifts') {
      this.cameraGoalPos = new THREE.Vector3(1.55, 1.15, 3.05);
      this.cameraGoalTarget = new THREE.Vector3(0, 0.52, 0);
    }
  }

  // --- Augmented Reality (WebXR + Camera Passthrough) ---

  public async checkWebXRSupport(): Promise<boolean> {
    if (typeof navigator === 'undefined' || !('xr' in navigator) || !navigator.xr) {
      return false;
    }
    try {
      return await navigator.xr.isSessionSupported('immersive-ar');
    } catch {
      return false;
    }
  }

  public async startWebXR(domOverlayRoot?: HTMLElement | null): Promise<boolean> {
    if (!navigator.xr) return false;
    try {
      const sessionInit: XRSessionInit = {
        requiredFeatures: ['hit-test'],
        optionalFeatures: domOverlayRoot ? ['dom-overlay', 'local-floor'] : ['local-floor'],
      };
      if (domOverlayRoot) {
        (sessionInit as XRSessionInit & { domOverlay?: { root: HTMLElement } }).domOverlay = {
          root: domOverlayRoot,
        };
      }

      const session = await navigator.xr.requestSession('immersive-ar', sessionInit);
      this.xrSession = session;
      this.arMode = 'webxr';
      this.xrTreePlaced = false;
      this.hitTestSource = null;
      this.hitTestSourceRequested = false;

      // Cancel standard loop so WebXR animation loop takes over cleanly
      window.cancelAnimationFrame(this.frameId);
      window.clearTimeout(this.frameId);

      // Hide virtual skybox & snow floor so physical classroom desk shows through
      this.scene.background = null;
      this.scene.fog = null;
      this.winterEnv.envGroup.visible = false;
      this.tree.treeRoot.visible = false;
      this.reticle.visible = false;
      this.controls.enabled = false;

      // Tap anywhere in WebXR to anchor tree on the detected classroom desk
      session.addEventListener('select', () => {
        if (this.reticle.visible) {
          this.reticle.matrix.decompose(_tmpVec3, _tmpQuat, _tmpScale);
          this.tree.treeRoot.position.copy(_tmpVec3);
          this.tree.treeRoot.scale.setScalar(this.arScale);
          this.tree.treeRoot.rotation.set(0, this.arRotationY, 0);
          this.tree.treeRoot.visible = true;
          this.xrTreePlaced = true;
          this.triggerSparkleBurst(0, 1.8, 0);
          this.audio.playMagicBurst();
          this.callbacks.onWebXRStateChange(true, true);
        }
      });

      session.addEventListener('end', () => {
        this.cleanupWebXR();
      });

      this.renderer.xr.setReferenceSpaceType('local');
      await this.renderer.xr.setSession(session);
      this.callbacks.onWebXRStateChange(true, false);

      this.renderer.setAnimationLoop((_time, xrFrame) => {
        this.renderXRFrame(xrFrame);
      });

      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível iniciar a sessão WebXR.';
      this.callbacks.onWebXRStateChange(false, false, msg);
      return false;
    }
  }

  public async stopWebXR(): Promise<void> {
    if (this.xrSession) {
      await this.xrSession.end().catch(() => {});
    } else {
      this.cleanupWebXR();
    }
  }

  public resetWebXRPlacement(): void {
    if (this.arMode === 'webxr') {
      this.xrTreePlaced = false;
      this.tree.treeRoot.visible = false;
      this.callbacks.onWebXRStateChange(true, false);
    }
  }

  private cleanupWebXR(): void {
    this.renderer.setAnimationLoop(null);
    this.xrSession = null;
    this.hitTestSource = null;
    this.hitTestSourceRequested = false;
    this.reticle.visible = false;
    this.xrTreePlaced = false;
    this.arMode = 'off';

    this.restoreStandardScene();
    this.callbacks.onWebXRStateChange(false, false);
    if (!this.disposed) {
      this.startStandardLoop();
    }
  }

  public setCameraArMode(mode: ArMode): void {
    if (this.arMode === 'webxr' && mode !== 'webxr') {
      this.stopWebXR();
    }
    this.arMode = mode;

    if (mode === 'camera-ar' || mode === 'desk-preview') {
      // Transparent WebGL background over live classroom camera feed (or simulated desk)
      this.scene.background = null;
      this.scene.fog = null;
      this.winterEnv.envGroup.visible = false;
      this.tree.treeRoot.visible = true;
      this.controls.enabled = true;
      this.applyArTransform();
      this.camera.position.set(0, 1.55, 3.6);
      this.controls.target.set(0, 0.72, 0);
      this.controls.update();
    } else if (mode === 'off') {
      this.restoreStandardScene();
    }
  }

  public setArTransform(scale: number, rotationY: number, offsetX = 0, offsetY = 0): void {
    this.arScale = THREE.MathUtils.clamp(scale, 0.12, 0.85);
    this.arRotationY = rotationY;
    this.arDeskOffset.set(offsetX, offsetY);
    if (this.arMode !== 'off') {
      this.applyArTransform();
    }
  }

  private applyArTransform(): void {
    if (this.arMode === 'webxr') {
      this.tree.treeRoot.scale.setScalar(this.arScale);
      this.tree.treeRoot.rotation.y = this.arRotationY;
    } else if (this.arMode === 'camera-ar' || this.arMode === 'desk-preview') {
      const visualScale = this.arScale * 2.15;
      this.tree.treeRoot.scale.setScalar(visualScale);
      this.tree.treeRoot.rotation.y = this.arRotationY;
      this.tree.treeRoot.position.set(this.arDeskOffset.x, -0.35 + this.arDeskOffset.y, 0);
    }
  }

  private restoreStandardScene(): void {
    this.scene.background = this.envBackgroundColor;
    this.scene.fog = this.envFog;
    this.winterEnv.envGroup.visible = true;
    this.winterEnv.auroraMesh.visible = this.effects.aurora;
    this.tree.treeRoot.visible = true;
    this.tree.treeRoot.position.set(0, 0, 0);
    this.tree.treeRoot.rotation.set(0, 0, 0);
    this.tree.treeRoot.scale.setScalar(1);
    this.controls.enabled = true;
    this.camera.position.set(0.15, 2.35, 5.85);
    this.controls.target.set(0, 1.82, 0);
    this.controls.update();
  }

  public captureSnapshot(cameraVideoEl?: HTMLVideoElement | null): string {
    // Synchronously render one fresh frame right before reading pixels
    this.renderer.render(this.scene, this.camera);
    const glCanvas = this.renderer.domElement;

    const out = document.createElement('canvas');
    const targetW = 640;
    const targetH = Math.round((glCanvas.height / Math.max(1, glCanvas.width)) * targetW);
    out.width = targetW;
    out.height = Math.max(360, targetH);
    const ctx = out.getContext('2d');
    if (!ctx) return '';

    if (cameraVideoEl && cameraVideoEl.readyState >= 2) {
      // Composite live camera background underneath WebGL canvas (cover fit)
      const vw = cameraVideoEl.videoWidth || targetW;
      const vh = cameraVideoEl.videoHeight || out.height;
      const scale = Math.max(out.width / vw, out.height / vh);
      const dw = vw * scale;
      const dh = vh * scale;
      ctx.drawImage(cameraVideoEl, (out.width - dw) / 2, (out.height - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = '#07111a';
      ctx.fillRect(0, 0, out.width, out.height);
    }

    ctx.drawImage(glCanvas, 0, 0, out.width, out.height);
    return out.toDataURL('image/jpeg', 0.82);
  }

  // --- Animation & Audio-Reactive Choreography ---

  private updateScene(delta: number, elapsed: number): void {
    const dt = Math.min(delta, 0.08);
    const metrics: AudioMetrics = this.audio.getMetrics(dt);

    // Emit audio frequency bands to HUD at ~20Hz
    this.metricsAccumulator += dt;
    if (this.metricsAccumulator >= 0.05 && this.callbacks.onAudioMetrics) {
      this.metricsAccumulator = 0;
      this.callbacks.onAudioMetrics([...metrics.bands]);
    }

    // 0. Smoothly damp winter breeze strength so toggling is graceful
    this.breezeStrength = THREE.MathUtils.damp(
      this.breezeStrength,
      this.effects.winterBreeze ? 1.0 : 0.0,
      4.5,
      dt
    );

    // 1. Update Fairy Lights, Cascading Twinkle Curtain & Contour LED Strips
    this.updateFairyLights(elapsed, metrics);
    if (this.tree.cascadeGroup.visible) {
      this.updateCascadeLights(elapsed, metrics);
    }
    if (this.tree.ledStripsGroup.visible) {
      this.ledPhase += dt * this.ledSpeed;
      const isPlaying = this.audio.getIsPlaying();
      const energy = isPlaying ? metrics.energy : 0.12;
      let beat = isPlaying ? metrics.beatPulse : 0;
      if (this.lightPattern === 'beat-strobe') {
        const previewHz = (metrics.currentBpm / 60) * 2;
        const previewStrobe = Math.pow(Math.max(0, 1 - ((elapsed * previewHz) % 1) * 2.2), 1.6);
        const strobeFlash = isPlaying ? metrics.fastBeatPulse : previewStrobe;
        beat = Math.max(beat, strobeFlash * 1.35);
      }
      for (const mat of this.tree.ledStripMaterials) {
        mat.uniforms.uTime.value = elapsed;
        mat.uniforms.uLedPhase.value = this.ledPhase;
        mat.uniforms.uEnergy.value = energy;
        mat.uniforms.uBeat.value = beat;
        mat.uniforms.uBreeze.value = this.breezeStrength;
      }
    }

    // 2. Gentle topper breathing & rotation (with extra crisp strobe punch in beat-strobe mode)
    if (this.tree.topperAnchor.children.length > 0) {
      const strobeTopper =
        this.lightPattern === 'beat-strobe' ? metrics.fastBeatPulse * 0.18 : 0;
      const pulse = 1 + metrics.beatPulse * 0.14 + strobeTopper + Math.sin(elapsed * 2.4) * 0.03;
      this.tree.topperAnchor.scale.setScalar(pulse);
      this.tree.topperAnchor.rotation.y = Math.sin(elapsed * 0.85) * 0.25;
    }

    // 3. Keep selection rings facing camera & animate hinged gift box lids
    if (this.selectedOrnamentId) {
      const selectedMesh = this.ornamentMeshes.get(this.selectedOrnamentId);
      if (selectedMesh) {
        const ring = selectedMesh.getObjectByName('selectionRing');
        if (ring) {
          ring.lookAt(this.camera.position);
        }
      }
    }

    let giftIdx = 0;
    for (const [giftId, giftGroup] of this.giftMeshes.entries()) {
      const isOpen = giftId === this.openGiftId;
      const lidPivot = giftGroup.getObjectByName('lidPivot');
      const card = giftGroup.getObjectByName('surpriseCard');
      if (lidPivot) {
        const targetAngle = isOpen ? -1.18 : 0;
        lidPivot.rotation.x = THREE.MathUtils.damp(lidPivot.rotation.x, targetAngle, 7.5, dt);
        const bowGroup = lidPivot.getObjectByName('giftBow');
        if (bowGroup) {
          const ribMat = bowGroup.userData.ribMat as THREE.MeshPhysicalMaterial | undefined;
          const jewelMat = bowGroup.userData.jewelMat as THREE.MeshPhysicalMaterial | undefined;
          const shimmerBase = (bowGroup.userData.shimmerBase as number) ?? 0.08;
          const glint = 0.5 + 0.5 * Math.sin(elapsed * 3.6 + giftIdx * 1.35);
          if (ribMat) {
            ribMat.emissiveIntensity =
              shimmerBase + glint * (shimmerBase > 0.2 ? 0.24 : 0.08) + metrics.beatPulse * 0.14;
          }
          if (jewelMat) {
            jewelMat.emissiveIntensity = 0.36 + glint * 0.45 + metrics.beatPulse * 0.35;
          }
        }
      }
      if (card) {
        card.visible = isOpen || (lidPivot ? lidPivot.rotation.x < -0.15 : false);
        const targetY = isOpen ? 0.36 + Math.sin(elapsed * 3.0) * 0.022 : 0.16;
        card.position.y = THREE.MathUtils.damp(card.position.y, targetY, 6.5, dt);
        card.rotation.y = isOpen ? Math.sin(elapsed * 1.4) * 0.18 : 0;
      }
      giftIdx++;
    }

    // 4. Update Aurora Shader
    if (this.winterEnv.auroraMesh.visible) {
      this.winterEnv.auroraMaterial.uniforms.uTime.value = elapsed;
      this.winterEnv.auroraMaterial.uniforms.uEnergy.value = metrics.energy + metrics.beatPulse * 0.35;
    }

    // 5. Update Falling Snow
    if (this.snowPoints.visible) {
      const posAttr = this.snowPoints.geometry.attributes.position as THREE.BufferAttribute;
      const count = this.snowPositions.length / 3;
      const wind =
        Math.sin(elapsed * 0.45) * 0.18 +
        this.breezeStrength * (0.14 + 0.12 * Math.sin(elapsed * 0.72));
      for (let i = 0; i < count; i++) {
        let x = this.snowPositions[i * 3] + (this.snowVelocities[i * 3] + wind) * dt;
        let y = this.snowPositions[i * 3 + 1] + this.snowVelocities[i * 3 + 1] * dt;
        let z = this.snowPositions[i * 3 + 2] + this.snowVelocities[i * 3 + 2] * dt;
        if (y < 0.05) {
          y = 8.2;
          x = (Math.random() - 0.5) * 14;
          z = (Math.random() - 0.5) * 14;
        }
        this.snowPositions[i * 3] = x;
        this.snowPositions[i * 3 + 1] = y;
        this.snowPositions[i * 3 + 2] = z;
      }
      posAttr.needsUpdate = true;
    }

    // 6. Update Spiraling Stardust (accelerated slightly by musical energy!)
    if (this.stardustPoints.visible) {
      const posAttr = this.stardustPoints.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const boost = 1 + metrics.energy * 2.4 + metrics.beatPulse * 1.6;
      const isRainbowDust = this.particlePreset === 'enchanted-rainbow';
      const colorAttr = this.stardustPoints.geometry.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < this.stardustData.length; i++) {
        const s = this.stardustData[i];
        s.angle += s.speed * boost * dt;
        s.height += 0.24 * boost * dt;
        if (s.height > 4.0) {
          s.height = 0.45;
        }
        const r = Math.max(0.24, (1 - s.height / 4.25) * 1.48 + 0.18);
        arr[i * 3] = Math.cos(s.angle) * r;
        arr[i * 3 + 1] = s.height;
        arr[i * 3 + 2] = Math.sin(s.angle) * r;
        if (isRainbowDust) {
          _tmpColor.setHSL((s.height * 0.25 + elapsed * 0.15 + i * 0.02) % 1, 0.9, 0.72);
          this.stardustColors[i * 3] = _tmpColor.r;
          this.stardustColors[i * 3 + 1] = _tmpColor.g;
          this.stardustColors[i * 3 + 2] = _tmpColor.b;
        }
      }
      posAttr.needsUpdate = true;
      if (isRainbowDust && colorAttr) {
        colorAttr.needsUpdate = true;
      }
    }

    // 7. Update Placement Sparkle Burst
    if (this.burstLife > 0) {
      this.burstLife = Math.max(0, this.burstLife - dt * 1.45);
      const count = this.burstPositions.length / 3;
      for (let i = 0; i < count; i++) {
        this.burstPositions[i * 3] += this.burstVelocities[i * 3] * dt;
        this.burstPositions[i * 3 + 1] += this.burstVelocities[i * 3 + 1] * dt;
        this.burstPositions[i * 3 + 2] += this.burstVelocities[i * 3 + 2] * dt;
        this.burstVelocities[i * 3 + 1] -= 1.2 * dt; // soft gravity
      }
      this.burstPoints.geometry.attributes.position.needsUpdate = true;
      (this.burstPoints.material as THREE.PointsMaterial).opacity = this.burstLife;
      if (this.burstLife <= 0) {
        this.burstPoints.visible = false;
      }
    }

    // 7b. Update Festive 3D Fireworks Show
    if (this.fwPoints.visible || this.fwLaunchesRemaining > 0 || this.fwFlashLight.intensity > 0) {
      this.updateFireworks(dt, elapsed);
    }

    // 7c. Update Interactive Magical Snowflakes Flurry
    if (this.magicSnowPoints.visible) {
      this.updateMagicSnow(dt, elapsed);
    }

    // 8. Smooth Camera Preset Interpolation
    if (this.cameraGoalPos && this.cameraGoalTarget && this.arMode === 'off') {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.cameraGoalPos.x, 5.5, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.cameraGoalPos.y, 5.5, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.cameraGoalPos.z, 5.5, dt);

      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.cameraGoalTarget.x, 5.5, dt);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.cameraGoalTarget.y, 5.5, dt);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.cameraGoalTarget.z, 5.5, dt);

      if (this.camera.position.distanceTo(this.cameraGoalPos) < 0.025) {
        this.cameraGoalPos = null;
        this.cameraGoalTarget = null;
      }
    }

    if (this.arMode !== 'webxr') {
      this.controls.update();
    }
  }

  private updateFairyLights(elapsed: number, metrics: AudioMetrics): void {
    const bulbs = this.tree.fairyBulbs;
    const isPlaying = this.audio.getIsPlaying();
    const beatBoost = isPlaying ? metrics.beatPulse * 1.1 + metrics.energy * 0.9 : 0;
    const breeze = this.breezeStrength;
    const gust = 0.68 + 0.32 * Math.sin(elapsed * 0.65) + 0.14 * Math.sin(elapsed * 1.38);

    const isStrobeMode = this.lightPattern === 'beat-strobe';
    const previewHz = (metrics.currentBpm / 60) * 2;
    const previewCycle = elapsed * previewHz;
    const previewStep = Math.floor(previewCycle);
    const previewFlash = Math.pow(Math.max(0, 1 - (previewCycle % 1) * 2.3), 1.6);
    const strobeStep = isPlaying ? metrics.beatCounter : previewStep;
    const strobeFlash = isPlaying
      ? Math.min(1.4, metrics.fastBeatPulse * 1.15 + metrics.treble * 0.35)
      : previewFlash;

    for (let i = 0; i < bulbs.length; i++) {
      const b = bulbs[i];
      let intensity = 0.55;

      if (this.lightPattern === 'music-sync') {
        const bandIdx = Math.min(7, Math.floor(b.heightNorm * 8));
        const bandVal = isPlaying ? metrics.bands[bandIdx] : 0;
        const idleTwinkle = 0.45 + 0.55 * Math.sin(elapsed * 3.0 + b.phase * 3.0);
        intensity = isPlaying
          ? 0.35 + bandVal * 1.35 + metrics.beatPulse * 0.55
          : 0.45 + idleTwinkle * 0.65;
        _tmpColor.copy(b.baseColor).multiplyScalar(intensity);
      } else if (isStrobeMode) {
        // High-energy rhythmic strobe locked to fast musical beats (alternating tiers & banks)
        const bank = (i + Math.floor(b.heightNorm * 5)) % 2;
        const isActiveBank = bank === strobeStep % 2;
        const isFullDownbeatFlash = strobeStep % 4 === 0 && strobeFlash > 0.72;
        if (isFullDownbeatFlash) {
          intensity = 0.4 + strobeFlash * 1.65;
          _tmpColor.setHex(0xfff7e6).multiplyScalar(intensity);
        } else if (isActiveBank) {
          intensity = 0.16 + strobeFlash * 1.85;
          const colorHex = STROBE_PALETTE[(strobeStep + (i % 2)) % STROBE_PALETTE.length];
          _tmpColor.setHex(colorHex).multiplyScalar(intensity);
        } else {
          intensity = 0.12 + strobeFlash * 0.22;
          _tmpColor.copy(b.baseColor).multiplyScalar(intensity);
        }
      } else if (this.lightPattern === 'golden-cascade') {
        const wave = Math.sin(b.heightNorm * 12.0 - elapsed * 4.2) * 0.5 + 0.5;
        intensity = 0.35 + Math.pow(wave, 1.8) * (1.2 + beatBoost * 0.6);
        _tmpColor.setHex(0xffda7a).multiplyScalar(intensity);
      } else if (this.lightPattern === 'rainbow-chase') {
        const hue = (b.heightNorm * 0.8 + elapsed * 0.22) % 1;
        const pulse = 0.72 + 0.45 * Math.sin(elapsed * 5.0 + b.phase * 4.0) + beatBoost * 0.45;
        _tmpColor.setHSL(hue, 0.92, 0.58).multiplyScalar(pulse);
      } else {
        // warm-twinkle
        const glow = 0.55 + 0.45 * Math.sin(elapsed * 2.1 + b.phase * 5.0);
        intensity = glow * (1.05 + beatBoost * 0.35);
        _tmpColor.setHex(0xffe7a8).multiplyScalar(intensity);
      }

      this.tree.fairyBulbsMesh.setColorAt(i, _tmpColor);

      const bulbScale = isStrobeMode
        ? 0.72 + Math.min(0.95, intensity * 0.44)
        : 0.85 + Math.min(0.65, intensity * 0.32);
      _tmpScale.setScalar(bulbScale);

      // Gentle winter breeze pendular sway (stronger on higher outer boughs, zero GC)
      if (breeze > 0.001) {
        const amp = (0.016 + b.heightNorm * 0.024) * gust * breeze;
        const swayX = Math.sin(elapsed * 1.55 + b.basePos.y * 1.8 + b.phase) * amp;
        const swayZ = Math.cos(elapsed * 1.28 + b.basePos.x * 1.6 + b.phase * 0.7) * amp * 0.82;
        const swayY = Math.sin(elapsed * 2.3 + b.phase * 1.4) * amp * 0.28;
        _tmpVec3.set(b.basePos.x + swayX, b.basePos.y + swayY, b.basePos.z + swayZ);
      } else {
        _tmpVec3.copy(b.basePos);
      }
      _tmpMat4.compose(_tmpVec3, _tmpQuat.identity(), _tmpScale);
      this.tree.fairyBulbsMesh.setMatrixAt(i, _tmpMat4);
    }

    this.tree.fairyBulbsMesh.instanceMatrix.needsUpdate = true;
    if (this.tree.fairyBulbsMesh.instanceColor) {
      this.tree.fairyBulbsMesh.instanceColor.needsUpdate = true;
    }

    // Pulse & gently sway interior glow lights with the winter breeze
    this.tree.treeGlowLights.forEach((light, idx) => {
      const base = idx === 2 ? 2.1 : 1.5;
      const sway = Math.sin(elapsed * 2.6 + idx * 2.1) * 0.25;
      if (isStrobeMode) {
        const activeLight = strobeStep % 3 === idx || strobeStep % 4 === 0;
        light.intensity = activeLight ? 0.85 + strobeFlash * 4.4 : 0.45;
      } else {
        light.intensity = base + sway + beatBoost * 1.4;
      }
      const [gx, gy, gz] = this.glowBasePositions[idx];
      if (breeze > 0.001) {
        light.position.set(
          gx + Math.sin(elapsed * 1.35 + idx * 1.7) * 0.075 * gust * breeze,
          gy + Math.sin(elapsed * 1.9 + idx) * 0.025 * breeze,
          gz + Math.cos(elapsed * 1.15 + idx * 2.1) * 0.065 * gust * breeze
        );
      } else {
        light.position.set(gx, gy, gz);
      }
    });
  }

  private updateCascadeLights(elapsed: number, metrics: AudioMetrics): void {
    const nodes = this.tree.cascadeNodes;
    const isPlaying = this.audio.getIsPlaying();
    const beatEnergy = isPlaying ? metrics.beatPulse * 0.95 + metrics.treble * 1.1 : 0;
    const posAttr = this.tree.cascadeHaloPoints.geometry.attributes
      .position as THREE.BufferAttribute;
    const haloPosArr = posAttr.array as Float32Array;
    const colorAttr = this.tree.cascadeHaloPoints.geometry.attributes
      .color as THREE.BufferAttribute;
    const haloArr = colorAttr.array as Float32Array;

    // Flowing downward waterfall speed accelerates gently with musical energy
    const cascadeSpeed = 0.72 + (isPlaying ? metrics.energy * 0.65 : 0);
    const breeze = this.breezeStrength;
    const gust = 0.66 + 0.34 * Math.sin(elapsed * 0.65) + 0.16 * Math.sin(elapsed * 1.42);
    const isStrobeMode = this.lightPattern === 'beat-strobe';
    const previewHz = (metrics.currentBpm / 60) * 2;
    const previewCycle = elapsed * previewHz;
    const strobeStep = isPlaying ? metrics.beatCounter : Math.floor(previewCycle);
    const strobeFlash = isPlaying
      ? Math.min(1.4, metrics.fastBeatPulse * 1.18 + metrics.treble * 0.35)
      : Math.pow(Math.max(0, 1 - (previewCycle % 1) * 2.3), 1.6);

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];

      if (n.isTrunk) {
        // Warm golden-amber cascading spiral glow flowing down the bark trunk
        const trunkHead = (elapsed * (cascadeSpeed * 0.85)) % 1.0;
        let dist = trunkHead - n.stepNorm;
        if (dist < 0) dist += 1.0;
        // Bright comet head with silky exponential tail
        const comet = Math.exp(-dist * 5.2);
        const microTwinkle = 0.55 + 0.45 * Math.sin(elapsed * 9.5 + n.phase * 3.0);
        const intensity = isStrobeMode
          ? 0.14 + strobeFlash * (strobeStep % 2 === 0 ? 1.8 : 0.75)
          : 0.25 + comet * (1.25 + beatEnergy * 0.65) + microTwinkle * 0.22;

        _tmpColor.setRGB(
          Math.min(1.8, 1.0 * intensity),
          Math.min(1.6, (isStrobeMode ? 0.9 : 0.76) * intensity),
          Math.min(1.5, (isStrobeMode ? 0.75 : 0.34) * intensity)
        );

        const s = isStrobeMode
          ? 0.65 + strobeFlash * 0.95
          : 0.7 + comet * 0.85 + beatEnergy * 0.25;
        _tmpScale.setScalar(s);
        if (breeze > 0.001) {
          const trunkFlutter = 0.004 * gust * breeze;
          _tmpVec3.set(
            n.basePos.x + Math.sin(elapsed * 1.4 + n.phase) * trunkFlutter,
            n.basePos.y,
            n.basePos.z + Math.cos(elapsed * 1.2 + n.phase) * trunkFlutter
          );
        } else {
          _tmpVec3.copy(n.basePos);
        }
        _tmpMat4.compose(_tmpVec3, _tmpQuat.identity(), _tmpScale);
        this.tree.cascadeBulbsMesh.setMatrixAt(i, _tmpMat4);
        this.tree.cascadeBulbsMesh.setColorAt(i, _tmpColor);

        haloPosArr[i * 3] = _tmpVec3.x;
        haloPosArr[i * 3 + 1] = _tmpVec3.y;
        haloPosArr[i * 3 + 2] = _tmpVec3.z;

        const hBright = Math.min(
          1.0,
          isStrobeMode ? 0.12 + strobeFlash * 0.92 : 0.22 + comet * 0.88 + beatEnergy * 0.25
        );
        haloArr[i * 3] = 1.0 * hBright;
        haloArr[i * 3 + 1] = (isStrobeMode ? 0.9 : 0.76) * hBright;
        haloArr[i * 3 + 2] = (isStrobeMode ? 0.72 : 0.36) * hBright;
      } else {
        // Staggered sparkling waterfall droplets cascading down each branch curtain
        const strandOffset = (n.strandIndex * 0.19) % 1.0;
        const dropHead = (elapsed * cascadeSpeed + strandOffset) % 1.0;
        let dist = dropHead - n.stepNorm;
        if (dist < 0) dist += 1.0;

        // Sharp falling droplet head + soft shimmering trailing tail + sparkle glint
        const droplet = Math.exp(-dist * 6.8);
        const secondaryWave = Math.exp(-(((dist + 0.5) % 1.0)) * 9.0) * 0.55;
        const sparkle = Math.pow(Math.max(0, Math.sin(elapsed * 11.0 + n.phase * 5.3)), 4) * 0.65;
        let glow = 0.14 + (droplet + secondaryWave) * (1.35 + beatEnergy * 0.75) + sparkle;

        if (isStrobeMode) {
          const activeStrand = (n.strandIndex + Math.floor(n.stepNorm * 3)) % 2 === strobeStep % 2;
          const downbeatAll = strobeStep % 4 === 0 && strobeFlash > 0.7;
          glow = downbeatAll
            ? 0.28 + strobeFlash * 1.9
            : activeStrand
              ? 0.12 + strobeFlash * 1.75
              : 0.08 + strobeFlash * 0.18;
          if (downbeatAll) {
            _tmpColor.setRGB(1.0, 0.98, 0.92).multiplyScalar(glow);
          } else if (strobeStep % 3 === 0) {
            _tmpColor.setRGB(0.65, 0.92, 1.0).multiplyScalar(glow);
          } else if (strobeStep % 3 === 1) {
            _tmpColor.setRGB(1.0, 0.84, 0.42).multiplyScalar(glow);
          } else {
            _tmpColor.setRGB(1.0, 0.42, 0.56).multiplyScalar(glow);
          }
        } else if (this.lightPattern === 'rainbow-chase') {
          const hue = (n.stepNorm * 0.65 + n.strandIndex * 0.08 + elapsed * 0.18) % 1;
          _tmpColor.setHSL(hue, 0.88, 0.68).multiplyScalar(glow);
        } else if (this.lightPattern === 'music-sync') {
          // Mix champagne gold and frosty ice-white droplets reacting to music
          const iceMix = n.strandIndex % 3 === 0 ? 0.55 : 0.12;
          _tmpColor
            .setRGB(1.0, THREE.MathUtils.lerp(0.86, 0.95, iceMix), THREE.MathUtils.lerp(0.54, 1.0, iceMix))
            .multiplyScalar(glow);
        } else {
          // Warm champagne gold cascade
          _tmpColor.setRGB(1.0, 0.87, 0.58).multiplyScalar(glow);
        }

        const s = isStrobeMode
          ? 0.52 + Math.min(1.25, glow * 0.62)
          : 0.58 + droplet * 0.95 + sparkle * 0.55 + beatEnergy * 0.2;
        _tmpScale.setScalar(s);

        // Soft hanging-curtain winter breeze oscillation (ripples smoothly down each strand)
        if (breeze > 0.001) {
          const hangWeight = 0.32 + n.stepNorm * 0.68;
          const strandSway = 0.044 * hangWeight * gust * breeze;
          const wavePhase = elapsed * 1.48 - n.stepNorm * 2.1 + n.strandIndex * 0.55;
          const dx = Math.sin(wavePhase) * strandSway + 0.012 * hangWeight * gust * breeze;
          const dz = Math.cos(wavePhase * 0.86 + 0.6) * strandSway * 0.78;
          const dy = Math.sin(wavePhase * 1.6) * 0.01 * hangWeight * breeze;
          _tmpVec3.set(n.basePos.x + dx, n.basePos.y + dy, n.basePos.z + dz);
        } else {
          _tmpVec3.copy(n.basePos);
        }

        _tmpMat4.compose(_tmpVec3, _tmpQuat.identity(), _tmpScale);
        this.tree.cascadeBulbsMesh.setMatrixAt(i, _tmpMat4);
        this.tree.cascadeBulbsMesh.setColorAt(i, _tmpColor);

        haloPosArr[i * 3] = _tmpVec3.x;
        haloPosArr[i * 3 + 1] = _tmpVec3.y;
        haloPosArr[i * 3 + 2] = _tmpVec3.z;

        const hClamp = Math.min(1.0, glow * 0.78);
        haloArr[i * 3] = Math.min(1.0, _tmpColor.r * 0.85 * hClamp);
        haloArr[i * 3 + 1] = Math.min(1.0, _tmpColor.g * 0.85 * hClamp);
        haloArr[i * 3 + 2] = Math.min(1.0, _tmpColor.b * 0.85 * hClamp);
      }
    }

    this.tree.cascadeBulbsMesh.instanceMatrix.needsUpdate = true;
    if (this.tree.cascadeBulbsMesh.instanceColor) {
      this.tree.cascadeBulbsMesh.instanceColor.needsUpdate = true;
    }
    posAttr.needsUpdate = true;
    colorAttr.needsUpdate = true;
  }

  private renderXRFrame(frame?: XRFrame): void {
    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();

    if (frame) {
      const referenceSpace = this.renderer.xr.getReferenceSpace();
      const session = this.renderer.xr.getSession();

      if (session && !this.hitTestSourceRequested) {
        session
          .requestReferenceSpace('viewer')
          .then((viewerSpace) => {
            session.requestHitTestSource?.({ space: viewerSpace })?.then((source) => {
              this.hitTestSource = source;
            });
          })
          .catch(() => {});
        this.hitTestSourceRequested = true;
      }

      if (this.hitTestSource && referenceSpace) {
        const hitTestResults = frame.getHitTestResults(this.hitTestSource);
        if (hitTestResults.length > 0 && !this.xrTreePlaced) {
          const hit = hitTestResults[0];
          const pose = hit.getPose(referenceSpace);
          if (pose) {
            this.reticle.visible = true;
            this.reticle.matrix.fromArray(pose.transform.matrix);
          }
        } else {
          this.reticle.visible = false;
        }
      }
    }

    this.updateScene(delta, elapsed);
    this.renderer.render(this.scene, this.camera);
  }

  // Software-WebGL-safe pacing using WebGL2 fenceSync (per Three.js skill §2.3)
  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startStandardLoop(): void {
    const tick = () => {
      if (this.disposed || this.arMode === 'webxr') return;
      const delta = this.clock.getDelta();
      const elapsed = this.clock.getElapsedTime();
      this.updateScene(delta, elapsed);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = window.requestAnimationFrame(tick);
      }
    };
    this.frameId = window.requestAnimationFrame(tick);
  }

  // --- Pointer Interaction & Resize ---

  private onPointerDown = (e: PointerEvent) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private onPointerUp = (e: PointerEvent) => {
    if (this.arMode === 'webxr' || !this.isDecorateInteractive) return;
    // Ignore drag rotations
    const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (dist > 6) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    // 0. Check if clicking an interactive gift box under the tree (layer 3)
    this.raycaster.layers.set(3);
    this.raycaster.setFromCamera(_rayMouse, this.camera);
    const giftHits = this.raycaster.intersectObjects(this.tree.giftsGroup.children, true);
    if (giftHits.length > 0) {
      const giftId = giftHits[0].object.userData.giftId as string | undefined;
      if (giftId) {
        const giftRoot = this.giftMeshes.get(giftId);
        if (giftRoot) {
          this.triggerSparkleBurst(giftRoot.position.x, giftRoot.position.y + 0.32, giftRoot.position.z);
        }
        this.audio.playMagicBurst();
        this.callbacks.onGiftClick(giftId);
        return;
      }
    }

    // 1. Check if clicking an existing ornament first (layer 2)
    this.raycaster.layers.set(2);
    this.raycaster.setFromCamera(_rayMouse, this.camera);
    const ornamentHits = this.raycaster.intersectObjects(this.tree.ornamentsGroup.children, true);
    if (ornamentHits.length > 0) {
      const ornId = ornamentHits[0].object.userData.ornamentId as string | undefined;
      if (ornId) {
        this.callbacks.onOrnamentSelect(ornId);
        return;
      }
    }

    // 2. Check if clicking pine tree foliage to place a new ornament (layer 1)
    this.raycaster.layers.set(1);
    this.raycaster.setFromCamera(_rayMouse, this.camera);
    const foliageHits = this.raycaster.intersectObjects(this.tree.foliageRaycastTargets, false);
    if (foliageHits.length > 0) {
      const hit = foliageHits[0];
      // Convert hit point into treeRoot local space (works seamlessly in AR too!)
      const localPt = this.tree.treeRoot.worldToLocal(hit.point.clone());
      // Push ornament slightly outward along radial vector so it hangs cleanly on branch tip
      const radialLen = Math.hypot(localPt.x, localPt.z);
      if (radialLen > 0.05) {
        localPt.x += (localPt.x / radialLen) * 0.065;
        localPt.z += (localPt.z / radialLen) * 0.065;
      }
      localPt.y = THREE.MathUtils.clamp(localPt.y, 0.78, 3.45);
      const rotY = Math.atan2(localPt.x, localPt.z);

      this.triggerSparkleBurst(localPt.x, localPt.y, localPt.z);
      this.audio.playPlaceChime();
      this.callbacks.onTreeBranchClick(
        [Number(localPt.x.toFixed(3)), Number(localPt.y.toFixed(3)), Number(localPt.z.toFixed(3))],
        Number(rotY.toFixed(3))
      );
      return;
    }

    // Clicked empty winter sky around the tree -> deselect & spawn a magical flurry of snowflakes!
    this.callbacks.onOrnamentSelect(null);
    this.raycaster.setFromCamera(_rayMouse, this.camera);
    const skyPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const skyHit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(skyPlane, skyHit)) {
      const localSky = this.tree.treeRoot.worldToLocal(skyHit);
      this.spawnMagicSnowfall(localSky.x, Math.max(3.2, localSky.y + 0.5), localSky.z * 0.4, 46);
    } else {
      this.spawnMagicSnowfall(0, 4.3, 0, 46);
    }
  };

  private onResize = () => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
    window.cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
  };

  private onContextRestored = () => {
    if (!this.disposed) {
      this.startStandardLoop();
    }
  };

  private bindEvents(): void {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('webglcontextlost', this.onContextLost);
    dom.addEventListener('webglcontextrestored', this.onContextRestored);
    window.addEventListener('resize', this.onResize);
  }

  public dispose(): void {
    this.disposed = true;
    window.cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.renderer.setAnimationLoop(null);
    if (this.xrSession) {
      this.xrSession.end().catch(() => {});
    }

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('webglcontextlost', this.onContextLost);
    dom.removeEventListener('webglcontextrestored', this.onContextRestored);
    window.removeEventListener('resize', this.onResize);

    this.controls.dispose();
    this.textures.dispose();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });
    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
