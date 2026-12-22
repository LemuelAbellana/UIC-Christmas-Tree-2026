import type * as Three from "three";
import { createStage, cssColor } from "@/components/three/stage";
import { AUDIENCES } from "@/lib/audience";

/** The part of the 3D world shown inside `slot`, in glass radii. StillGlobe uses the same frame. */
const FRAME = { size: 2.6, middle: -0.18 };
const GROUND = -0.5;
const FLAKES = 320;
export const ENTER_MS = 1100;

/** One layer of branches: where it starts [radius, height] and its outer edge [radius, height]. Top one first. */
const TIERS = [
  { from: [0.01, 0.62], to: [0.2, 0.35] },
  { from: [0.08, 0.42], to: [0.29, 0.12] },
  { from: [0.13, 0.2], to: [0.38, -0.12] },
  { from: [0.18, -0.03], to: [0.47, -0.37] },
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export type Globe = { enter: () => void; stop: () => void };

/** Builds the snow globe on `canvas`, lined up with the empty box `slot`. Throws if the device cannot do 3D. */
export async function createGlobe(
  canvas: HTMLCanvasElement,
  slot: HTMLElement,
): Promise<Globe> {
  const stage = await createStage(canvas);
  const { THREE, scene, camera } = stage;
  const color = (name: string) => new THREE.Color(cssColor(name));
  const quit = new AbortController();

  const shine = reflections(THREE);
  const glossy = { envMap: shine, envMapIntensity: 0.4, roughness: 0.25 };
  const inside = new THREE.Group();
  const add = (
    geometry: Three.BufferGeometry,
    material: Three.Material,
    parent: Three.Object3D = inside,
  ) => {
    const mesh = new THREE.Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  };
  scene.add(inside);
  // Softer than the shared lights, or butter and crimson turn neon.
  for (const light of scene.children)
    if (light instanceof THREE.Light) light.intensity *= 0.68;

  // Tree, trunk and star
  add(
    treeGeometry(THREE, color),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }),
  );
  add(
    new THREE.CylinderGeometry(0.06, 0.075, 0.24, 20),
    new THREE.MeshStandardMaterial({
      color: color("berry").lerp(color("ink"), 0.45),
      roughness: 0.8,
    }),
  ).position.y = -0.42;
  const star = add(
    starGeometry(THREE),
    new THREE.MeshStandardMaterial({
      ...glossy,
      color: color("gold"),
      emissive: color("gold"),
      emissiveIntensity: 0.3,
    }),
    scene,
  );
  star.position.y = 0.69;

  // Ornaments: a spiral of spots on the outer half of each layer
  const spots = TIERS.flatMap(({ from, to }, tier) =>
    Array.from({ length: 4 + tier * 2 }, (_, i) => {
      const down = i % 2 ? 0.88 : 0.5;
      const angle = ((i + tier * 0.37) / (4 + tier * 2)) * Math.PI * 2;
      const radius = mix(from[0], to[0], down) + 0.012;
      return [
        Math.cos(angle) * radius,
        mix(from[1], to[1], down) + 0.005,
        Math.sin(angle) * radius,
      ] as const;
    }),
  );
  const ornaments = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.036, 20, 14),
    new THREE.MeshStandardMaterial({ ...glossy, roughness: 0.15 }),
    spots.length,
  );
  const place = new THREE.Object3D();
  spots.forEach((spot, i) => {
    place.position.set(...spot);
    place.updateMatrix();
    ornaments.setMatrixAt(i, place.matrix);
    ornaments.setColorAt(
      i,
      color(AUDIENCES[(i * 3 + (i >> 2)) % AUDIENCES.length].color),
    );
  });
  inside.add(ornaments);

  // Snowy ground and the base
  const lathe = (points: number[][]) =>
    new THREE.LatheGeometry(
      points.map(([x, y]) => new THREE.Vector2(x, y)),
      72,
    );
  add(
    groundGeometry(THREE, color),
    // Unlit, with painted shading: lit white turns gray in its shadows.
    new THREE.MeshBasicMaterial({ vertexColors: true }),
  );
  const round = (radius: number, bottom: number, top: number, r: number) => {
    const corner = (cy: number, start: number) =>
      Array.from({ length: 9 }, (_, i) => {
        const angle = start + (i / 8) * (Math.PI / 2);
        return [radius - r + Math.cos(angle) * r, cy + Math.sin(angle) * r];
      });
    return [
      [0.001, bottom],
      ...corner(bottom + r, -Math.PI / 2),
      ...corner(top - r, 0),
      [0.001, top],
    ];
  };
  add(
    lathe(round(0.86, -1.27, -0.86, 0.13)),
    new THREE.MeshStandardMaterial({
      ...glossy,
      color: color("crimson").lerp(color("berry"), 0.45),
    }),
  );
  add(
    lathe(round(0.76, -0.93, -0.7, 0.07)),
    new THREE.MeshStandardMaterial({ ...glossy, color: color("butter") }),
  );

  // Glass: a tinted back wall, then a clear front that is only visible at its edge and highlights
  const uniforms = {
    white: { value: color("cloud") },
    pale: { value: color("blush") },
    tint: { value: color("peach-deep") },
    edge: { value: color("coral") },
    fade: { value: 1 },
  };
  const glass = (side: Three.Side, fragment: string) =>
    new THREE.ShaderMaterial({
      uniforms,
      side,
      transparent: true,
      depthWrite: false,
      vertexShader: GLASS_VERTEX,
      fragmentShader: GLASS_FRAGMENT.replace("// PAINT", fragment),
    });
  const ball = new THREE.SphereGeometry(1, 64, 48);
  add(ball, glass(THREE.BackSide, BACK), scene).renderOrder = -1;
  const front = add(ball, glass(THREE.FrontSide, FRONT), scene);
  front.renderOrder = 2;

  // Snow
  const snow = new THREE.InstancedMesh(
    flakeGeometry(THREE),
    new THREE.MeshBasicMaterial({
      color: color("cloud"),
      side: THREE.DoubleSide,
    }),
    FLAKES,
  );
  snow.frustumCulled = false;
  const flakes = Array.from({ length: FLAKES }, (_, i) => {
    const angle = i * 2.4;
    const radius = 0.86 * Math.sqrt((i + 0.5) / FLAKES);
    return {
      at: new THREE.Vector3(
        Math.cos(angle) * radius,
        GROUND + 0.05,
        Math.sin(angle) * radius,
      ),
      speed: new THREE.Vector3(),
      size: 0.6 + ((i * 7) % 10) / 11,
      grown: 1,
    };
  });
  scene.add(snow);

  let spin = IDLE_SPIN;
  let energy = 1;
  let entered: number | null = null;

  function moveSnow(time: number, delta: number) {
    energy *= Math.exp(-delta * 0.55);
    flakes.forEach((flake, i) => {
      const { at, speed } = flake;
      const radius = Math.hypot(at.x, at.z) || 0.001;
      const own = Math.sin(i * 12.9 + time * (0.7 + (i % 5) * 0.2));
      const lift = energy > 0.12 ? energy : 0;
      const pull = 1 - Math.exp(-delta * 3);
      const around = lift * (1.1 + own * 0.5);
      speed.x += ((-at.z / radius) * around + own * 0.05 - speed.x) * pull;
      speed.z += ((at.x / radius) * around - speed.z) * pull;
      const rise = Math.sin(i * 4.1 + time * 1.6 + radius * 4) + 0.35;
      speed.y += (lift * rise * 1.8 - 0.13 - (i % 4) * 0.02 - speed.y) * pull;

      const landed = at.y <= GROUND + 0.03 && speed.y < 0;
      if (!landed) at.addScaledVector(speed, delta);
      // One flake in four keeps falling: it melts on the ground and starts again near the top.
      if (i % 4 === 0) {
        flake.grown = Math.min(
          1,
          Math.max(0, flake.grown + (landed ? -delta : delta)),
        );
        if (landed && !flake.grown) {
          const angle = i + time;
          at.set(Math.cos(angle) * 0.5, 0.72, Math.sin(angle) * 0.5);
        }
      }
      at.y = Math.max(at.y, GROUND + 0.03);
      const out = at.length();
      if (out > 0.92) at.multiplyScalar(0.92 / out);
      // Snow slides off the tree instead of passing through it.
      const branches = 0.5 * Math.min(1, (0.66 - at.y) / 1.02);
      if (at.y > -0.4 && radius < branches) {
        at.x *= branches / radius;
        at.z *= branches / radius;
      }

      place.position.copy(at);
      // Falling flakes sway but never turn their thin side to the camera.
      if (landed) place.rotation.set(-Math.PI / 2, 0, i);
      else place.rotation.set(own * 0.7, Math.cos(time + i) * 0.7, time + i);
      place.scale.setScalar(flake.size * flake.grown);
      place.updateMatrix();
      snow.setMatrixAt(i, place.matrix);
    });
    snow.instanceMatrix.needsUpdate = true;
  }

  // Drag to spin, tap or shake for snow
  let dragging = false;
  let travelled = 0;
  let last = { x: 0, time: 0 };
  const on = <K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (event: HTMLElementEventMap[K]) => void,
  ) => canvas.addEventListener(type, listener, { signal: quit.signal });
  on("pointerdown", (event) => {
    canvas.setPointerCapture(event.pointerId);
    dragging = true;
    travelled = 0;
    spin = 0;
    last = { x: event.clientX, time: event.timeStamp };
  });
  on("pointermove", (event) => {
    if (!dragging) return;
    const moved = event.clientX - last.x;
    const speed = moved / Math.max(event.timeStamp - last.time, 1);
    travelled += Math.abs(moved);
    inside.rotation.y += moved * 0.009;
    spin = mix(spin, speed * 9, 0.5);
    if (Math.abs(speed) > 1.2) energy = Math.min(1, energy + 0.12);
    last = { x: event.clientX, time: event.timeStamp };
  });
  on("pointerup", (event) => {
    if (dragging && travelled < 8) energy = 1.2;
    // Held still before letting go: no throw.
    if (event.timeStamp - last.time > 80) spin = 0;
  });
  on("lostpointercapture", () => (dragging = false));

  stage.run((time, delta) => {
    if (!dragging) {
      inside.rotation.y += spin * delta;
      spin = mix(IDLE_SPIN, spin, Math.exp(-delta * 1.6));
    }
    // The star only sways: from the side it would be a thin stripe.
    star.rotation.y = Math.sin(inside.rotation.y) * 0.6;
    moveSnow(time, delta);

    // Aim so the globe exactly fills the slot, wherever the layout puts it.
    const view = canvas.getBoundingClientRect();
    const box = slot.getBoundingClientRect();
    const size = Math.min(box.width, box.height);
    const tangent = Math.tan((camera.fov * Math.PI) / 360);
    const far = (FRAME.size * view.height) / (size * 2 * tangent);
    const gone = entered ? (performance.now() - entered) / ENTER_MS : 0;
    const t = Math.min(gone, 1) ** 2 * (3 - 2 * Math.min(gone, 1));
    const distance = mix(far, 0.95, t);
    const tilt = mix(0.16, 0.02, t);
    const middle = mix(FRAME.middle, 0.1, t);
    camera.position.set(
      0,
      middle + Math.sin(tilt) * distance,
      Math.cos(tilt) * distance,
    );
    camera.lookAt(0, middle, 0);
    camera.setViewOffset(
      view.width,
      view.height,
      (view.left + view.width / 2 - box.left - box.width / 2) * (1 - t),
      (view.top + view.height / 2 - box.top - box.height / 2) * (1 - t),
      view.width,
      view.height,
    );
    uniforms.fade.value = 1 - t;
  });

  return {
    enter() {
      entered = performance.now();
      energy = 1.2;
    },
    stop() {
      quit.abort();
      stage.stop();
    },
  };
}

/** Radians per second when nobody touches the globe. */
const IDLE_SPIN = 0.25;

type Color = (name: string) => Three.Color;

/** All layers in one shape: a turned profile whose edges are pulled into scallops, like the drawn trees. */
function treeGeometry(THREE: typeof Three, color: Color) {
  const SIDES = 144;
  const profile: { point: Three.Vector2; edge: number; paint: Three.Color }[] =
    [];
  const [berry, ink] = [color("berry"), color("ink")];
  const dark = berry.clone().lerp(ink, 0.22);
  const light = berry.clone().lerp(color("crimson"), 0.6);
  for (const { from, to } of TIERS) {
    const slope = new THREE.QuadraticBezierCurve(
      new THREE.Vector2(...from),
      new THREE.Vector2(mix(from[0], to[0], 0.42), mix(from[1], to[1], 0.62)),
      new THREE.Vector2(...to),
    );
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const paint = dark.clone().lerp(berry, Math.min(1, t * 2));
      if (t > 0.5) paint.lerp(light, t * 2 - 1);
      profile.push({ point: slope.getPoint(t), edge: t ** 4, paint });
    }
    // The rounded lip, with the drawn trees' coral line, then back under.
    for (const [x, y, paint] of [
      [0.012, -0.012, color("coral")],
      [0.012, -0.028, color("coral")],
      [0, -0.04, light],
      [-0.03, -0.042, dark],
    ] as const)
      profile.push({
        point: new THREE.Vector2(to[0] + x, to[1] + y),
        edge: 1,
        paint,
      });
    profile.push({
      point: new THREE.Vector2(to[0] * 0.45, to[1] + 0.02),
      edge: 0,
      paint: dark,
    });
  }
  profile.reverse(); // bottom to top, so the outside faces out

  const geometry = new THREE.LatheGeometry(
    profile.map(({ point }) => point),
    SIDES,
  );
  const position = geometry.getAttribute("position");
  const colors: number[] = [];
  for (let v = 0; v < position.count; v++) {
    const { edge, paint } = profile[v % profile.length];
    const side = Math.floor(v / profile.length);
    const scallop = 1 - Math.abs(Math.sin((side / SIDES) * Math.PI * 12));
    const pull = 1 - edge * scallop * 0.09;
    position.setXYZ(
      v,
      position.getX(v) * pull,
      position.getY(v) + edge * scallop * 0.045,
      position.getZ(v) * pull,
    );
    colors.push(paint.r, paint.g, paint.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  smooth(THREE, geometry, profile.length);
  return geometry;
}

/** New normals, joined where the turned shape meets itself so no seam shows. */
function smooth(
  THREE: typeof Three,
  geometry: Three.BufferGeometry,
  rows: number,
) {
  geometry.computeVertexNormals();
  const normal = geometry.getAttribute("normal");
  const [a, b] = [new THREE.Vector3(), new THREE.Vector3()];
  for (let row = 0; row < rows; row++) {
    const end = normal.count - rows + row;
    a.fromBufferAttribute(normal, row);
    b.fromBufferAttribute(normal, end);
    a.add(b).normalize();
    normal.setXYZ(row, a.x, a.y, a.z);
    normal.setXYZ(end, a.x, a.y, a.z);
  }
}

/** Soft snow drifts, a little pinker under the tree and against the glass. */
function groundGeometry(THREE: typeof Three, color: Color) {
  const RINGS = 24;
  const geometry = new THREE.LatheGeometry(
    // The first ring is the bottom of the bowl, so the glass is full of snow down to the base.
    Array.from({ length: RINGS + 1 }, (_, i) =>
      i
        ? new THREE.Vector2(0.001 + (1 - (i - 1) / (RINGS - 1)) * 0.86, GROUND)
        : new THREE.Vector2(0.69, GROUND - 0.21),
    ),
    72,
  );
  const position = geometry.getAttribute("position");
  const colors: number[] = [];
  for (let v = 0; v < position.count; v++) {
    const [x, z] = [position.getX(v), position.getZ(v)];
    const bowl = v % (RINGS + 1) === 0;
    const radius = Math.hypot(x, z);
    const drift = Math.sin(x * 5 + 1) * Math.cos(z * 4.3) * 0.03;
    if (!bowl) position.setY(v, GROUND + (drift + 0.02) * (1 - radius ** 6));
    // Under the tree, in the dips, and towards the glass.
    const shade =
      Math.max(0, 1 - radius / 0.55) * 0.8 +
      Math.max(0, -drift * 6) +
      radius ** 8 * 0.4;
    const paint = color("cloud").lerp(color("peach-deep"), bowl ? 0.8 : shade);
    colors.push(paint.r, paint.g, paint.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  smooth(THREE, geometry, RINGS + 1);
  return geometry;
}

function starGeometry(THREE: typeof Three) {
  const shape = new THREE.Shape(
    Array.from({ length: 10 }, (_, i) => {
      const angle = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const radius = i % 2 ? 0.052 : 0.1;
      return new THREE.Vector2(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
      );
    }),
  );
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.02,
    bevelSize: 0.022,
    bevelThickness: 0.03,
    bevelSegments: 5,
  }).translate(0, 0, -0.01);
}

/** A flat six-armed flake, simple enough to draw hundreds of times. */
function flakeGeometry(THREE: typeof Three) {
  const shape = new THREE.Shape(
    Array.from({ length: 24 }, (_, i) => {
      const angle = (i / 24) * Math.PI * 2;
      const radius = [0.032, 0.013, 0.009, 0.013][i % 4];
      return new THREE.Vector2(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
      );
    }),
  );
  return new THREE.ShapeGeometry(shape);
}

/** A tiny painted sky with two bright windows, for shiny things to reflect. */
function reflections(THREE: typeof Three) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const paint = canvas.getContext("2d")!;
  const sky = paint.createLinearGradient(0, 0, 0, 128);
  sky.addColorStop(0, cssColor("blush"));
  sky.addColorStop(0.5, cssColor("peach"));
  sky.addColorStop(1, cssColor("coral"));
  paint.fillStyle = sky;
  paint.fillRect(0, 0, 256, 128);
  paint.fillStyle = cssColor("cloud");
  for (const x of [20, 105, 190]) paint.fillRect(x, 22, 34, 30);
  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const GLASS_VERTEX = `
varying vec3 vNormal;
varying vec3 vToEye;
void main() {
  vec4 seen = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalMatrix * normal;
  vToEye = -seen.xyz;
  gl_Position = projectionMatrix * seen;
}`;

const GLASS_FRAGMENT = `
uniform vec3 white, pale, tint, edge;
uniform float fade;
varying vec3 vNormal;
varying vec3 vToEye;
void main() {
  vec3 n = normalize(vNormal);
  float facing = abs(dot(n, normalize(vToEye)));
  float rim = sqrt(1.0 - facing * facing);
  vec4 paint;
  // PAINT
  paint.a *= fade;
  gl_FragColor = paint;
  #include <colorspace_fragment>
}`;

const BACK = `
  paint = vec4(mix(pale, tint, smoothstep(0.7, -0.8, -n.y)), 0.55);`;

// A bright curved window top left, a small one bottom right, and a pink edge.
const FRONT = `
  float angle = atan(n.y, n.x);
  float ring = smoothstep(0.76, 0.79, rim) * smoothstep(0.9, 0.87, rim);
  float window = ring * smoothstep(1.85, 1.95, angle) * smoothstep(2.85, 2.75, angle);
  window += ring * 0.55 * smoothstep(-0.75, -0.68, angle) * smoothstep(-0.3, -0.37, angle);
  float glow = smoothstep(0.55, 0.0, length(n.xy - vec2(-0.42, 0.52))) * 0.28;
  float border = smoothstep(0.82, 1.0, rim);
  paint.rgb = mix(white, edge, border * 0.8);
  paint.a = max(max(window * 0.85, glow), border * 0.6);`;
