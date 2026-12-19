import * as THREE from "three";
import { paintLocationFace } from "./cards/paintLocationFace";
import type { StarterLocation } from "./locationData";

const TABLE_Y = 0;
const CARD_THICKNESS = 0.04;
const CARD_REST_Y = TABLE_Y + CARD_THICKNESS / 2;
const CARD_LIFT_Y = CARD_REST_Y + 0.18;
const DRAG_THRESHOLD_PX = 6;
const FLIP_DURATION_MS = 520;
/** Mat card face = portrait 3:4 (same as frame / DOM / paint). See design/gui.md. */
const cardWidth = 1.5;
const cardHeight = 2.0; // 1.5 / 2.0 === 0.75
const CARD_FLIP_Y = TABLE_Y + cardWidth / 2 + 0.08;

type Sparkle = {
  phase: number;
  speed: number;
  radius: number;
  height: number;
  angle: number;
  orbit: number;
  twinkle: number;
};

type BoardHandles = {
  renderer: THREE.WebGLRenderer;
  animationId: number;
  onPointerDown: (e: PointerEvent) => void;
  onPointerMove: (e: PointerEvent) => void;
  onPointerUp: (e: PointerEvent) => void;
  onWheel: (e: WheelEvent) => void;
  onResize: () => void;
  onKeyDown: (e: KeyboardEvent) => void;
};

let active: BoardHandles | null = null;

export type BoardOptions = {
  onRequestMenu?: () => void;
  /** First external Location on the mat (post-intro pick). */
  startingLocation?: StarterLocation;
};

export function startBoard(
  container: HTMLElement,
  options: BoardOptions = {},
): void {
  if (active) {
    stopBoard();
  }

  const scene = new THREE.Scene();
  const fogColor = 0x1a1a1a;
  scene.background = new THREE.Color(fogColor);
  scene.fog = new THREE.Fog(fogColor, 28, 70);

  /** Near top-down: height zooms; Z offset keeps a slight tilt. */
  const CAM_HEIGHT_MIN = 6;
  const CAM_HEIGHT_MAX = 36;
  const CAM_TILT = 1.8 / 15; // z-offset / default height
  let camHeight = 15;
  const lookTarget = new THREE.Vector3(0, 0, 0);

  const camera = new THREE.PerspectiveCamera(
    42,
    window.innerWidth / window.innerHeight,
    0.1,
    200,
  );

  function syncCamera(): void {
    const zOff = camHeight * CAM_TILT;
    camera.position.set(lookTarget.x, camHeight, lookTarget.z + zOff);
    camera.lookAt(lookTarget);
    scene.fog = new THREE.Fog(fogColor, camHeight * 1.6, camHeight * 4.2);
  }
  syncCamera();

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
  keyLight.position.set(6, 18, 4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);

  /** Large felt that recenters under the view — board feels endless. */
  const matSize = 80;
  const mat = new THREE.Mesh(
    new THREE.PlaneGeometry(matSize, matSize),
    new THREE.MeshStandardMaterial({
      color: 0x3d4f3d,
      roughness: 0.92,
      metalness: 0.05,
    }),
  );
  mat.rotation.x = -Math.PI / 2;
  mat.position.y = TABLE_Y;
  mat.receiveShadow = true;
  scene.add(mat);

  function syncMatUnderView(): void {
    mat.position.x = lookTarget.x;
    mat.position.z = lookTarget.z;
  }
  syncMatUnderView();

  const tablePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TABLE_Y);

  const loc = options.startingLocation;
  const edgeMat = new THREE.MeshStandardMaterial({
    color: 0x5c4030,
    roughness: 0.8,
    metalness: 0.05,
  });
  const frontMat = new THREE.MeshStandardMaterial({
    map: loc
      ? makeLabelTexture(loc.cardLabel, loc.faceBg, loc.faceFg)
      : makeLabelTexture("DUMMY", "#d4b896", "#3a2a1a"),
    roughness: 0.65,
    metalness: 0.1,
  });
  if (loc) {
    void paintLocationFace(loc).then((canvas) => {
      const prev = frontMat.map;
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      frontMat.map = tex;
      frontMat.needsUpdate = true;
      prev?.dispose();
    });
  }
  const backMat = new THREE.MeshStandardMaterial({
    map: makeLabelTexture(
      loc ? "LOCATION" : "BACK",
      "#2a3540",
      "#c8d0d8",
    ),
    roughness: 0.7,
    metalness: 0.05,
  });

  const card = new THREE.Mesh(
    new THREE.BoxGeometry(cardWidth, CARD_THICKNESS, cardHeight),
    [edgeMat, edgeMat, frontMat, backMat, edgeMat, edgeMat],
  );
  card.position.set(0, CARD_REST_Y, 0);
  card.castShadow = true;
  card.receiveShadow = true;
  scene.add(card);

  const holdLight = new THREE.PointLight(0xffd29a, 0, 4.5, 2);
  holdLight.position.set(0, 0.15, 0);
  card.add(holdLight);

  const SPARKLE_COUNT = 28;
  const sparkles: Sparkle[] = [];
  const sparklePositions = new Float32Array(SPARKLE_COUNT * 3);
  const sparkleGeo = new THREE.BufferGeometry();
  sparkleGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(sparklePositions, 3),
  );

  for (let i = 0; i < SPARKLE_COUNT; i++) {
    sparkles.push({
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 2.2,
      radius: 0.55 + Math.random() * 0.85,
      height: (Math.random() - 0.5) * 0.7,
      angle: Math.random() * Math.PI * 2,
      orbit: 0.6 + Math.random() * 1.4,
      twinkle: 2 + Math.random() * 4,
    });
  }

  const sparkleMat = new THREE.PointsMaterial({
    map: makeSparkleTexture(),
    color: 0xffe2a8,
    size: 0.22,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const sparklePoints = new THREE.Points(sparkleGeo, sparkleMat);
  sparklePoints.visible = false;
  scene.add(sparklePoints);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const hitPoint = new THREE.Vector3();
  const dragOffset = new THREE.Vector3();

  let dragging = false;
  let pointerOnCard = false;
  let panning = false;
  let panMoved = false;
  let downX = 0;
  let downY = 0;
  const panLastHit = new THREE.Vector3();
  let flipActive = false;
  let flipStartMs = 0;
  let flipFromY = CARD_REST_Y;
  let flipFromRotZ = 0;
  let flipTargetRotZ = 0;

  function setPointerFromEvent(event: PointerEvent): void {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  function projectOntoTable(): boolean {
    raycaster.setFromCamera(pointer, camera);
    return raycaster.ray.intersectPlane(tablePlane, hitPoint) !== null;
  }

  function hitCard(): boolean {
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObject(card, false).length > 0;
  }

  function easeOutQuad(t: number): number {
    return 1 - (1 - t) * (1 - t);
  }

  function easeInQuad(t: number): number {
    return t * t;
  }

  function startFlip(): void {
    flipActive = true;
    flipStartMs = performance.now();
    flipFromY = card.position.y;
    flipFromRotZ = card.rotation.z;
    flipTargetRotZ = flipFromRotZ + Math.PI;
    renderer.domElement.style.cursor = "default";
  }

  function updateFlip(now: number): void {
    if (!flipActive) return;

    const t = Math.min(1, (now - flipStartMs) / FLIP_DURATION_MS);
    let y: number;
    if (t < 0.12) {
      y = THREE.MathUtils.lerp(flipFromY, CARD_FLIP_Y, easeOutQuad(t / 0.12));
    } else if (t < 0.88) {
      y = CARD_FLIP_Y;
    } else {
      const drop = easeInQuad((t - 0.88) / 0.12);
      y = THREE.MathUtils.lerp(CARD_FLIP_Y, CARD_REST_Y, drop);
      if (t > 0.96) {
        const bounce =
          Math.sin(((t - 0.96) / 0.04) * Math.PI) * 0.03 * (1 - drop);
        y += bounce;
      }
    }

    const rotT = easeInQuad(THREE.MathUtils.clamp((t - 0.08) / 0.72, 0, 1));
    card.position.y = y;
    card.rotation.z = THREE.MathUtils.lerp(flipFromRotZ, flipTargetRotZ, rotT);

    if (t >= 1) {
      flipActive = false;
      card.position.y = CARD_REST_Y;
      card.rotation.z = flipTargetRotZ;
    }
  }

  function onPointerDown(event: PointerEvent): void {
    if (event.button !== 0 || flipActive) return;
    setPointerFromEvent(event);
    if (!projectOntoTable()) return;

    downX = event.clientX;
    downY = event.clientY;
    renderer.domElement.setPointerCapture(event.pointerId);

    if (hitCard()) {
      pointerOnCard = true;
      dragging = false;
      panning = false;
      dragOffset.set(
        card.position.x - hitPoint.x,
        0,
        card.position.z - hitPoint.z,
      );
      return;
    }

    // Empty mat: pan the endless board
    pointerOnCard = false;
    panning = true;
    panMoved = false;
    panLastHit.copy(hitPoint);
    renderer.domElement.style.cursor = "grabbing";
  }

  function onPointerMove(event: PointerEvent): void {
    setPointerFromEvent(event);

    if (flipActive) {
      renderer.domElement.style.cursor = "default";
      return;
    }

    if (panning) {
      if (!projectOntoTable()) return;
      const dx = event.clientX - downX;
      const dy = event.clientY - downY;
      if (!panMoved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      panMoved = true;
      // Dragging the felt under the cursor: move look by inverse delta on the table
      lookTarget.x -= hitPoint.x - panLastHit.x;
      lookTarget.z -= hitPoint.z - panLastHit.z;
      syncCamera();
      syncMatUnderView();
      // Re-project after camera move so next delta is stable
      if (projectOntoTable()) {
        panLastHit.copy(hitPoint);
      }
      return;
    }

    if (!pointerOnCard) {
      renderer.domElement.style.cursor = hitCard() ? "grab" : "grab";
      return;
    }

    const dx = event.clientX - downX;
    const dy = event.clientY - downY;
    if (!dragging && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
      dragging = true;
      card.position.y = CARD_LIFT_Y;
      renderer.domElement.style.cursor = "grabbing";
    }

    if (!dragging) return;
    if (!projectOntoTable()) return;

    // No edge clamp — place anywhere on the endless board
    card.position.x = hitPoint.x + dragOffset.x;
    card.position.z = hitPoint.z + dragOffset.z;
    card.position.y = CARD_LIFT_Y;
  }

  function onPointerUp(event: PointerEvent): void {
    if (flipActive) return;

    try {
      renderer.domElement.releasePointerCapture(event.pointerId);
    } catch {
      // already released
    }

    if (panning) {
      panning = false;
      panMoved = false;
      renderer.domElement.style.cursor = hitCard() ? "grab" : "grab";
      return;
    }

    if (!pointerOnCard) return;

    const wasDragging = dragging;
    pointerOnCard = false;
    dragging = false;

    if (wasDragging) {
      card.position.y = CARD_REST_Y;
      renderer.domElement.style.cursor = "grab";
      return;
    }

    startFlip();
  }

  function cardIsHeldUp(): boolean {
    return card.position.y > CARD_REST_Y + 0.05;
  }

  function updateHoldFx(now: number): void {
    const held = cardIsHeldUp();
    const sec = now * 0.001;

    holdLight.intensity = held
      ? THREE.MathUtils.lerp(holdLight.intensity, 2.2, 0.15)
      : THREE.MathUtils.lerp(holdLight.intensity, 0, 0.2);

    const glow = held ? 0.22 : 0;
    frontMat.emissive.setHex(0xffc878);
    backMat.emissive.setHex(0xffc878);
    frontMat.emissiveIntensity = THREE.MathUtils.lerp(
      frontMat.emissiveIntensity,
      glow,
      0.15,
    );
    backMat.emissiveIntensity = THREE.MathUtils.lerp(
      backMat.emissiveIntensity,
      glow * 0.7,
      0.15,
    );

    sparklePoints.visible = held || sparkleMat.opacity > 0.02;
    sparkleMat.opacity = THREE.MathUtils.lerp(
      sparkleMat.opacity,
      held ? 0.95 : 0,
      held ? 0.2 : 0.25,
    );

    if (!sparklePoints.visible) return;

    sparklePoints.position.copy(card.position);

    for (let i = 0; i < SPARKLE_COUNT; i++) {
      const s = sparkles[i];
      const a = s.angle + sec * s.orbit;
      const pulse = 0.5 + 0.5 * Math.sin(sec * s.twinkle + s.phase);
      const r = s.radius * (0.75 + 0.35 * pulse);
      const y = s.height + Math.sin(sec * s.speed + s.phase) * 0.2;
      sparklePositions[i * 3] = Math.cos(a) * r;
      sparklePositions[i * 3 + 1] = y;
      sparklePositions[i * 3 + 2] = Math.sin(a) * r * 0.7;
    }
    sparkleGeo.attributes.position.needsUpdate = true;
    sparkleMat.size = 0.16 + Math.sin(sec * 6) * 0.04;
  }

  function onResize(): void {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      options.onRequestMenu?.();
    }
  }

  function onWheel(event: WheelEvent): void {
    event.preventDefault();
    // Scroll up = zoom in (lower camera)
    const factor = event.deltaY > 0 ? 1.08 : 1 / 1.08;
    camHeight = THREE.MathUtils.clamp(
      camHeight * factor,
      CAM_HEIGHT_MIN,
      CAM_HEIGHT_MAX,
    );
    syncCamera();
  }

  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
  window.addEventListener("resize", onResize);
  window.addEventListener("keydown", onKeyDown);

  let animationId = 0;
  function frame(now: number): void {
    updateFlip(now);
    updateHoldFx(now);
    renderer.render(scene, camera);
    animationId = requestAnimationFrame(frame);
    if (active) {
      active.animationId = animationId;
    }
  }
  animationId = requestAnimationFrame(frame);

  active = {
    renderer,
    animationId,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onWheel,
    onResize,
    onKeyDown,
  };
}

export function stopBoard(): void {
  if (!active) return;

  cancelAnimationFrame(active.animationId);
  active.renderer.domElement.removeEventListener(
    "pointerdown",
    active.onPointerDown,
  );
  active.renderer.domElement.removeEventListener("wheel", active.onWheel);
  window.removeEventListener("pointermove", active.onPointerMove);
  window.removeEventListener("pointerup", active.onPointerUp);
  window.removeEventListener("pointercancel", active.onPointerUp);
  window.removeEventListener("resize", active.onResize);
  window.removeEventListener("keydown", active.onKeyDown);

  active.renderer.dispose();
  active.renderer.domElement.remove();
  active = null;
}

function makeLabelTexture(
  text: string,
  bg: string,
  fg: string,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
  ctx.fillStyle = fg;
  ctx.font = "bold 48px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeSparkleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  g.addColorStop(0, "rgba(255,255,240,1)");
  g.addColorStop(0.35, "rgba(255,210,140,0.65)");
  g.addColorStop(1, "rgba(255,180,80,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
