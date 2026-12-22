import type * as Three from "three";
import { createStage, cssColor } from "@/components/three/stage";
import type { Audience } from "@/lib/audience";

// Seconds on the animation's own clock
const BURST = 0.3;
const ARRIVED = 0.8;
const TAKE_OFF = 1.9;
const LAND = 2.75;
const END = 3.4;

const STARS = 120;
const FLAKES = 18;

type Spot = { x: number; y: number; radius: number };
type Particle = {
  mesh: Three.InstancedMesh;
  index: number;
  born: number;
  life: number;
  size: number;
  spin: number;
  from: Three.Vector3;
  speed: Three.Vector3;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => t * t * (3 - 2 * t);
/** Goes a little past the end and comes back: the small bounce. */
const overshoot = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const between = (from: number, to: number) =>
  from + Math.random() * (to - from);

/**
 * Shows a glossy ornament in `box`, then flies it to `findSpot()`: the center and radius of the real
 * ornament in screen pixels, asked again every frame so scrolling can't make it miss.
 * Throws if the device cannot do 3D.
 */
export async function createOrnamentScene(
  box: HTMLElement,
  canvas: HTMLCanvasElement,
  audience: Audience,
  {
    findSpot,
    onVeil,
    onLand,
    onEnd,
  }: {
    findSpot: () => Spot | null;
    onVeil: (opacity: number) => void;
    onLand: () => void;
    onEnd: () => void;
  },
) {
  const stage = await createStage(canvas);
  const { THREE, scene, camera } = stage;

  const color = (name: string) => new THREE.Color(cssColor(name));
  const white = audience === "myself";
  const ball = color(
    { mentor: "gold", friend: "coral", myself: "cloud", uic: "green" }[
      audience
    ],
  );

  // ---- The ornament, radius 1 ----
  const ornament = new THREE.Group();
  const spinner = new THREE.Group();
  ornament.add(spinner);
  scene.add(ornament);

  const glossy = (value: Three.Color) =>
    new THREE.MeshPhysicalMaterial({
      color: value,
      roughness: 0.32,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    });
  const gold = new THREE.MeshPhysicalMaterial({
    color: color("gold"),
    roughness: 0.25,
    metalness: 0.25,
    clearcoat: 1,
  });
  const add = (
    geometry: Three.BufferGeometry,
    material: Three.Material,
    y = 0,
  ) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = y;
    spinner.add(mesh);
    return mesh;
  };
  add(new THREE.SphereGeometry(1, 64, 48), glossy(ball));
  // White can't be seen on the white ornament.
  const band = add(
    new THREE.TorusGeometry(0.985, 0.05, 16, 96),
    glossy(color(white ? "peach" : "cloud")),
  );
  band.rotation.x = Math.PI / 2;
  band.scale.z = 2.4;
  // Gold beads above and below the band make the spin easy to see.
  const beads = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.055, 16, 12),
    audience === "mentor" ? glossy(color("cloud")) : gold,
    24,
  );
  const placer = new THREE.Object3D();
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const height = i % 2 ? 0.34 : -0.34;
    const reach = Math.sqrt(1 - height ** 2);
    placer.position.set(
      Math.cos(angle) * reach,
      height,
      Math.sin(angle) * reach,
    );
    placer.updateMatrix();
    beads.setMatrixAt(i, placer.matrix);
  }
  spinner.add(beads);
  add(new THREE.CylinderGeometry(0.2, 0.24, 0.2, 24), gold, 1.05);
  add(new THREE.TorusGeometry(0.13, 0.032, 12, 32), gold, 1.26);

  // The shine stays where the light is while the ball turns under it, like on the flat ornaments.
  for (const [angle, x, y] of [
    [0.25, -0.5, 0.52],
    [0.07, -0.72, 0.2],
  ]) {
    const shine = new THREE.Mesh(
      new THREE.SphereGeometry(1.02, 32, 8, 0, Math.PI * 2, 0, angle),
      new THREE.MeshBasicMaterial({
        color: color(white ? "peach" : "cloud"),
        transparent: true,
        opacity: 0.85,
      }),
    );
    shine.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(x, y, Math.sqrt(1 - x * x - y * y)),
    );
    ornament.add(shine);
  }

  // ---- Sparkles and snowflakes: flat shapes, one draw call each ----
  const flat = () =>
    new THREE.MeshBasicMaterial({
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
    });
  const star = new THREE.Shape(
    Array.from({ length: 8 }, (_, i) => {
      const reach = i % 2 ? 0.26 : 1;
      const angle = (i / 8) * Math.PI * 2;
      return new THREE.Vector2(
        Math.cos(angle) * reach,
        Math.sin(angle) * reach,
      );
    }),
  );
  /** A thin bar that starts `out` from the center along an arm and leans away by `lean`. */
  const bar = (arm: number, out: number, lean: number, length: number) => {
    const middle = new THREE.Vector2();
    return new THREE.Shape(
      [
        [0, -0.07],
        [length, -0.07],
        [length, 0.07],
        [0, 0.07],
      ].map(([x, y]) =>
        new THREE.Vector2(x, y)
          .rotateAround(middle, lean)
          .add(new THREE.Vector2(out, 0))
          .rotateAround(middle, arm),
      ),
    );
  };
  const flake = Array.from({ length: 6 }, (_, i) => (i * Math.PI) / 3).flatMap(
    (arm) => [
      bar(arm, 0, 0, 1),
      bar(arm, 0.55, 0.9, 0.36),
      bar(arm, 0.55, -0.9, 0.36),
    ],
  );
  const stars = new THREE.InstancedMesh(
    new THREE.ShapeGeometry(star),
    flat(),
    STARS,
  );
  const flakes = new THREE.InstancedMesh(
    new THREE.ShapeGeometry(flake),
    flat(),
    FLAKES,
  );
  const starColors = ["gold", "butter", "butter-deep", "cloud"].map(color);
  const flakeColors = ["cloud", "peach"].map(color);
  const nothing = new THREE.Matrix4().makeScale(0, 0, 0);
  for (const mesh of [stars, flakes]) {
    mesh.frustumCulled = false;
    const colors = mesh === stars ? starColors : flakeColors;
    for (let i = 0; i < mesh.count; i++) {
      mesh.setMatrixAt(i, nothing);
      mesh.setColorAt(i, colors[i % colors.length]);
    }
    scene.add(mesh);
  }

  const particles: Particle[] = [];
  const next = new Map([
    [stars, 0],
    [flakes, 0],
  ]);
  /** Throws `count` pieces outward from the ornament. Sizes and speeds are in world units. */
  function burst(
    mesh: typeof stars,
    count: number,
    from: Three.Vector3,
    speed: number,
    size: number,
    life: number,
  ) {
    for (let i = 0; i < count; i++) {
      const index = next.get(mesh)!;
      next.set(mesh, (index + 1) % mesh.count);
      const direction = new THREE.Vector3().randomDirection();
      particles.push({
        mesh,
        index,
        born: clock,
        life: life * between(0.6, 1),
        size: size * between(0.5, 1),
        spin: between(-4, 4),
        from: from.clone(),
        speed: direction.multiplyScalar(speed * between(0.5, 1)),
      });
    }
  }
  function moveParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const { mesh, index, born, life, size, spin, from, speed } = particles[i];
      const age = clock - born;
      if (age >= life) {
        mesh.setMatrixAt(index, nothing);
        particles.splice(i, 1);
        continue;
      }
      // Fast at first, then slowing down and falling gently
      placer.position
        .copy(speed)
        .multiplyScalar((1 - Math.exp(-3 * age)) / 3)
        .add(from);
      placer.position.y -= 0.5 * age * age;
      placer.rotation.set(age * spin * 0.4, age * spin * 0.6, age * spin);
      placer.scale.setScalar(size * Math.sin(Math.PI * (age / life) ** 0.6));
      placer.updateMatrix();
      mesh.setMatrixAt(index, placer.matrix);
    }
    stars.instanceMatrix.needsUpdate = true;
    flakes.instanceMatrix.needsUpdate = true;
  }

  // ---- Movement ----
  /** Size of one screen pixel at the ornament's distance */
  const pixel = () =>
    (2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)) /
    box.clientHeight;
  const bigRadius = () =>
    Math.min(box.clientWidth * 0.23, box.clientHeight * 0.19);
  const target = new THREE.Vector3();
  const curve = new THREE.QuadraticBezierCurve3();

  let clock = 0;
  let burstDone = false;
  let landed = false;
  let ended = false;
  let trail = 0;
  let turn = -9;
  let tilt = 0.25;
  let speed = 0;
  let grabbed: { id: number; x: number; y: number } | null = null;

  /** Aims at the real ornament. Returns its radius in world units, 0 if it is not there. */
  function aim(): number {
    const spot = findSpot();
    if (!spot) {
      target.set(0, 0, 0);
      return 0;
    }
    target.set(
      (spot.x - box.clientWidth / 2) * pixel(),
      (box.clientHeight / 2 - spot.y) * pixel(),
      0,
    );
    return spot.radius * pixel();
  }

  function land() {
    landed = true;
    clock = LAND;
    grabbed = null;
    const radius = aim();
    if (radius) {
      burst(stars, 26, target, radius * 14, radius * 0.55, 0.65);
      burst(flakes, 4, target, radius * 10, radius * 0.6, 0.65);
    }
    onVeil(0);
    onLand();
  }

  stage.run((_, delta) => {
    if (ended) return;
    // Holding the ornament stops the clock, so it can be admired.
    if (!grabbed || clock < ARRIVED) clock += delta;
    const big = bigRadius() * pixel();

    if (!burstDone && clock >= BURST) {
      burstDone = true;
      const from = new THREE.Vector3();
      burst(stars, 64, from, big * 9, big * 0.17, 1.6);
      burst(flakes, 14, from, big * 7.5, big * 0.24, 1.9);
    }

    if (clock < TAKE_OFF) {
      const arriving = clamp(clock / ARRIVED);
      ornament.position.set(
        0,
        (1 - overshoot(arriving)) * -big * 4 +
          Math.sin(Math.max(0, clock - ARRIVED) * 2.5) * big * 0.05,
        0,
      );
      ornament.scale.setScalar(big * Math.max(0.001, overshoot(arriving)));
      onVeil(clamp(clock / 0.3));
      // The spin of the arrival runs out into a slow turn, or whatever the finger gives it.
      if (!grabbed) {
        speed += (1.4 - speed) * Math.min(1, delta * 2.5);
        turn += (speed + 26 * (1 - easeOut(arriving))) * delta;
        tilt += (0.25 - tilt) * Math.min(1, delta * 3);
      }
    } else if (!landed) {
      const flying = clamp((clock - TAKE_OFF) / (LAND - TAKE_OFF));
      const radius = aim();
      const side = target.x < 0 ? -1 : 1;
      const width = box.clientWidth * pixel();
      const height = box.clientHeight * pixel();
      curve.v0.set(0, 0, 0);
      // Swings out the other way and up before it drops onto the tree
      curve.v1.set(
        -side * width * 0.3,
        Math.max(0, target.y) + height * 0.3,
        0,
      );
      curve.v2.copy(target);
      const along = easeInOut(flying);
      curve.getPoint(along, ornament.position);
      ornament.scale.setScalar(
        Math.max(0.001, big + (radius - big) * easeOut(flying)),
      );
      turn += (4 + 8 * flying) * delta;
      tilt = 0.25 * (1 - flying);
      onVeil(1 - easeOut(flying));
      trail += delta * 60;
      for (; trail >= 1; trail--)
        burst(
          stars,
          1,
          ornament.position,
          big * 0.9,
          ornament.scale.x * 0.12 + big * 0.05,
          0.6,
        );
      if (clock >= LAND) land();
    } else {
      // One more moment on top of the real one, so there is never an empty gap between them
      if (clock > LAND + 0.05) ornament.visible = false;
      if (clock >= END) {
        ended = true;
        onEnd();
      }
    }
    spinner.rotation.set(tilt, turn, 0);
    moveParticles();
  });

  return {
    /** True if the touch is on the ornament and starts turning it. */
    grab(event: PointerEvent): boolean {
      const x = event.clientX - box.clientWidth / 2;
      const y = event.clientY - box.clientHeight / 2;
      if (clock >= TAKE_OFF || Math.hypot(x, y) > bigRadius() * 1.2)
        return false;
      grabbed = { id: event.pointerId, x: event.clientX, y: event.clientY };
      speed = 0;
      return true;
    },
    drag(event: PointerEvent) {
      if (grabbed?.id !== event.pointerId) return;
      const step = (event.clientX - grabbed.x) / bigRadius();
      turn += step;
      tilt = Math.min(
        1.1,
        Math.max(-1.1, tilt + (event.clientY - grabbed.y) / bigRadius()),
      );
      speed = Math.min(14, Math.max(-14, speed * 0.6 + step * 60 * 0.4));
      grabbed.x = event.clientX;
      grabbed.y = event.clientY;
    },
    release(event: PointerEvent) {
      if (grabbed?.id === event.pointerId) grabbed = null;
    },
    skip() {
      if (landed) return;
      ornament.visible = false;
      land();
    },
    stop() {
      for (const mesh of [stars, flakes, beads]) mesh.dispose();
      stage.stop();
    },
  };
}
