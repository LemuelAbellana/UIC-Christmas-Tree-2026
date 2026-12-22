import type * as Three from "three";
import { createStage, cssColor } from "@/components/three/stage";
import { fitText } from "@/lib/capsule/fit-text";

/** The sheet is 2 wide and this tall. The middle of its top edge is (0, 0): the nose of the plane. */
const HEIGHT = 2.7;
/** Space between layers of folded paper, so they never flicker through each other. */
const PAPER = 0.0012;
const DEGREE = Math.PI / 180;
const SECONDS = 5.4;
const FLAKES = 70;

/**
 * Every crease of this plane starts at the nose, so the sheet is cut into wedges there.
 * Angles are measured from the middle line (0) to the top edge (90).
 * Creases: 45 (corners in), 22.5 (slanted edges in), 0 (in half), 8 (wings).
 * The other cuts are where the wing crease passes through the folded layers.
 */
const CUTS = [0, 8, 22.5, 37, 45, 53, 67.5, 82, 90];
const isWing = (angle: number) =>
  (angle > 8 && angle < 37) || (angle > 53 && angle < 82);

/** 0 before `from`, 1 after `to`, and a soft start and stop in between. */
function smooth(from: number, to: number, time: number) {
  const x = Math.min(Math.max((time - from) / (to - from), 0), 1);
  return x * x * (3 - 2 * x);
}
const mix = (a: number, b: number, amount: number) => a + (b - a) * amount;

/** The written side, or without a goal the pale pink back. */
function drawSheet(goal?: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = (canvas.width / 2) * HEIGHT;
  const pen = canvas.getContext("2d")!;
  const { width, height } = canvas;
  pen.fillStyle = cssColor("cloud");
  pen.fillRect(0, 0, width, height);
  if (!goal) {
    pen.globalAlpha = 0.7;
    pen.fillStyle = cssColor("peach");
    pen.fillRect(0, 0, width, height);
  }

  // On the back these creases become the edges of the plane, so they are stronger there.
  pen.strokeStyle = cssColor(goal ? "peach" : "peach-deep");
  pen.lineWidth = goal ? 2 : 8;
  pen.globalAlpha = goal ? 0.5 : 1;
  for (const angle of [-45, -22.5, -8, 0, 8, 22.5, 45]) {
    pen.beginPath();
    pen.moveTo(width / 2, 0);
    pen.lineTo(width / 2 + Math.tan(angle * DEGREE) * height, height);
    pen.stroke();
  }
  pen.globalAlpha = 1;
  pen.strokeStyle = cssColor("peach-deep");
  pen.lineWidth = 8;
  pen.strokeRect(0, 0, width, height);
  if (!goal) return canvas;

  // The same handwriting as in the text box.
  const font = getComputedStyle(document.documentElement).getPropertyValue(
    "--font-hand",
  );
  const setSize = (size: number) => (pen.font = `${size}px ${font}`);
  const lineHeight = 1.2;
  const { size, lines } = fitText(
    goal,
    (text, fontSize) => {
      setSize(fontSize);
      return pen.measureText(text).width;
    },
    { width: width * 0.8, height: height * 0.8 },
    { max: 128, min: 48, lineHeight },
  );
  setSize(size);
  pen.fillStyle = cssColor("green-deep");
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  lines.forEach((line, i) =>
    pen.fillText(
      line,
      width / 2,
      height / 2 + (i - (lines.length - 1) / 2) * size * lineHeight,
    ),
  );
  return canvas;
}

function drawSnowflake() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const pen = canvas.getContext("2d")!;
  pen.fillRect(0, 0, 64, 64); // black is see-through, white shows
  pen.translate(32, 32);
  pen.scale(2.6, 2.6);
  pen.strokeStyle = "white";
  pen.lineWidth = 1.8;
  pen.lineCap = "round";
  for (let arm = 0; arm < 6; arm++) {
    pen.stroke(new Path2D("M0 0V-10.5M0-6.5L-3-9.5M0-6.5L3-9.5"));
    pen.rotate(60 * DEGREE);
  }
  return canvas;
}

/** Corner points of one wedge, on the right half of the flat sheet. */
function wedge(from: number, to: number): number[][] {
  const edge = (angle: number) => {
    const x = HEIGHT * Math.tan(angle * DEGREE);
    return x <= 1 ? [x, -HEIGHT] : [1, -1 / Math.tan(angle * DEGREE)];
  };
  const a = edge(from);
  const b = edge(to);
  const hasCorner = a[1] === -HEIGHT && b[1] > -HEIGHT;
  return hasCorner ? [[0, 0], a, [1, -HEIGHT], b] : [[0, 0], a, b];
}

function buildSheet(THREE: typeof Three, goal: string) {
  const texture = (canvas: HTMLCanvasElement) => {
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return map;
  };
  const paper = (map: Three.Texture, side: Three.Side) =>
    new THREE.MeshLambertMaterial({
      map,
      side,
      // Cools the warm light so the paper stays white, and glows a little so its shadows stay soft.
      color: new THREE.Color().setRGB(0.46, 0.53, 0.63),
      emissive: new THREE.Color().setScalar(0.36),
      emissiveMap: map,
    });
  const materials = [
    paper(texture(drawSheet(goal)), THREE.FrontSide),
    paper(texture(drawSheet()), THREE.BackSide),
  ];

  const sheet = new THREE.Group();
  sheet.position.y = HEIGHT / 2;
  const panels: { mesh: Three.Mesh; side: number; angle: number }[] = [];
  for (const side of [1, -1]) {
    for (let i = 1; i < CUTS.length; i++) {
      const points = wedge(CUTS[i - 1], CUTS[i]);
      if (side < 0) points.reverse(); // keeps the written side facing us
      const geometry = new THREE.BufferGeometry();
      const at = points.flatMap(([x, y]) => [x * side, y, 0]);
      const uv = points.flatMap(([x, y]) => [
        (x * side + 1) / 2,
        1 + y / HEIGHT,
      ]);
      geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(at, 3),
      );
      geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      geometry.setIndex(points.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]);
      geometry.computeVertexNormals();
      geometry.addGroup(0, Infinity, 0);
      geometry.addGroup(0, Infinity, 1);
      const mesh = new THREE.Mesh(geometry, materials);
      mesh.matrixAutoUpdate = false;
      mesh.frustumCulled = false;
      sheet.add(mesh);
      panels.push({ mesh, side, angle: (CUTS[i - 1] + CUTS[i]) / 2 });
    }
  }

  const step = new THREE.Matrix4();
  const axis = new THREE.Vector3();
  type Panel = (typeof panels)[number];
  /** Turns a panel around the crease at `crease` degrees, `height` above the paper. */
  function hinge(
    { mesh, side }: Panel,
    crease: number,
    turn: number,
    height: number,
  ) {
    const a = crease * DEGREE;
    axis.set(side * Math.sin(a), -Math.cos(a), 0);
    mesh.matrix
      .premultiply(step.makeTranslation(0, 0, -height))
      .premultiply(step.makeRotationAxis(axis, side * turn * DEGREE))
      .premultiply(step.makeTranslation(0, 0, height));
  }

  /** Folds the flat sheet as far as `time` says. Each fold carries the earlier ones with it. */
  function fold(time: number) {
    const half = 82 * smooth(2.5, 3, time);
    // Pressed down past level, then they spring back up.
    const wings =
      132 * smooth(2.95, 3.35, time) - 56 * smooth(3.35, 3.65, time);
    for (const panel of panels) {
      const { mesh, side, angle } = panel;
      const late = side < 0 ? 0.12 : 0; // one hand after the other
      mesh.matrix.identity();
      if (angle > 45)
        hinge(
          panel,
          45,
          180 * smooth(1.25 + late, 1.75 + late, time),
          PAPER / 2,
        );
      // The inner half of a folded corner already lies on the paper, so it stays.
      if (angle > 22.5 && angle < 67.5)
        hinge(
          panel,
          22.5,
          180 * smooth(1.9 + late, 2.4 + late, time),
          PAPER * 1.5,
        );
      if (isWing(angle)) hinge(panel, 8, -wings, PAPER * 3);
      hinge(panel, 0, half, PAPER * 3);
    }
  }
  return { sheet, fold };
}

/** Snowflakes the plane leaves behind. Old ones are reused. */
function buildTrail(THREE: typeof Three) {
  const at = new Float32Array(FLAKES * 3);
  const tint = new Float32Array(FLAKES * 4);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(at, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(tint, 4));
  const flakes = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      alphaMap: new THREE.CanvasTexture(drawSnowflake()),
      size: 0.28,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
    }),
  );
  flakes.frustumCulled = false;
  const colors = ["cloud", "coral", "gold"].map(
    (name) => new THREE.Color(cssColor(name)),
  );
  let next = 0;
  let wait = 0;

  function update(delta: number, from: Three.Vector3 | null) {
    for (let i = 0; i < FLAKES; i++) {
      tint[i * 4 + 3] = Math.max(0, tint[i * 4 + 3] - delta * 0.9);
      at[i * 3 + 1] -= delta * 0.18;
    }
    if (from) wait -= delta;
    while (from && wait <= 0) {
      wait += 0.022;
      const scatter = () => (Math.random() - 0.5) * 0.16;
      at.set(
        [from.x + scatter(), from.y + scatter(), from.z + scatter()],
        next * 3,
      );
      const { r, g, b } = colors[next % colors.length];
      tint.set([r, g, b, 1], next * 4);
      next = (next + 1) % FLAKES;
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
  }
  return { flakes, update };
}

/**
 * Shows the goal on a sheet of paper that folds into a plane and flies off. About 5 seconds.
 * Ends by itself, on a tap on the layer, or on Esc or Enter. `from` is where the envelope is on screen.
 */
export async function flyAway(
  canvas: HTMLCanvasElement,
  goal: string,
  from: DOMRect,
): Promise<void> {
  const layer = canvas.parentElement!;
  const stage = await createStage(canvas);
  const { THREE, scene, camera } = stage;
  // Tight around the scene, or phones cannot tell layers this thin apart.
  camera.near = 4;
  camera.far = 20;
  camera.updateProjectionMatrix();
  const listening = new AbortController();
  let timer: number | undefined;

  try {
    const { sheet, fold } = buildSheet(THREE, goal);
    const plane = new THREE.Group();
    plane.add(sheet);
    const trail = buildTrail(THREE);
    scene.add(plane, trail.flakes);

    const seenHeight =
      2 * camera.position.z * Math.tan((camera.fov / 2) * DEGREE);
    const seenWidth = seenHeight * camera.aspect;
    const full = Math.min(seenWidth * 0.37, (seenHeight * 0.62) / HEIGHT);
    const small = Math.min(full * 0.42, 0.46);
    const onScreen = (part: number) =>
      THREE.MathUtils.clamp(part - 0.5, -0.5, 0.5);
    const start = new THREE.Vector3(
      onScreen((from.x + from.width / 2) / innerWidth) * seenWidth,
      -onScreen((from.y + from.height / 2) / innerHeight) * seenHeight,
      0,
    );

    /** How the paper is turned: where its nose points and where its written side faces. */
    const pose = (nose: number[], face: number[]) => {
      const y = new THREE.Vector3(...nose).normalize();
      const x = new THREE.Vector3(...face).cross(y).negate().normalize();
      const z = new THREE.Vector3().crossVectors(x, y);
      return new THREE.Quaternion().setFromRotationMatrix(
        new THREE.Matrix4().makeBasis(x, y, z),
      );
    };
    const flying = pose([0.75, 0.5, -0.35], [-0.2, 0.6, 0.85]);
    const lying = pose([0, 0.6, -0.8], [0, 0.8, 0.6]);
    const poses: [number, number, Three.Quaternion][] = [
      [0, 0.7, pose([0, 1, 0], [0, 0, 1])],
      [1.15, 1.7, pose([0.08, 1, -0.45], [0.05, 0.4, 1])],
      [2.4, 2.95, pose([0.3, 0.9, -0.5], [-0.5, 0.5, 0.8])],
      [3, 3.6, flying],
    ];

    // The flight: straight ahead, one loop, then up and away to the right.
    const ahead = new THREE.Vector3(0, 1, 0).applyQuaternion(flying);
    const above = new THREE.Vector3(0, 0, 1).applyQuaternion(flying);
    const radius = Math.min(seenWidth * 0.24, 0.85);
    const go = (a: number, b: number) =>
      new THREE.Vector3()
        .addScaledVector(ahead, a * radius)
        .addScaledVector(above, b * radius);
    const path = new THREE.CatmullRomCurve3([
      go(0, 0),
      go(0.3, 0),
      ...Array.from({ length: 13 }, (_, i) => {
        const turned = (i / 12) * 2 * Math.PI;
        // Drifts on a little, so the way out does not cross the way in.
        return go(0.6 + Math.sin(turned) + i * 0.02, 1 - Math.cos(turned));
      }),
      go(1.5, 0.05),
      go(2.4, 0.4).add(new THREE.Vector3(0, 0.1, -1)),
      new THREE.Vector3(seenWidth * 0.75, seenHeight * 0.42, -4),
      new THREE.Vector3(seenWidth * 1.3, seenHeight * 0.75, -5),
    ]);
    const heading = ahead.clone();
    const course = flying.clone();
    const tangent = new THREE.Vector3();
    const tail = new THREE.Vector3();
    const turn = new THREE.Quaternion();
    const noseAxis = new THREE.Vector3(0, 1, 0);

    await new Promise<void>((done) => {
      const { signal } = listening;
      layer.addEventListener("click", () => done(), { signal });
      // React holds the next page back until this ends, so Back must end it.
      window.addEventListener("popstate", () => done(), { signal });
      window.addEventListener(
        "keydown",
        (event) => {
          if (event.key !== "Escape" && event.key !== "Enter") return;
          event.preventDefault();
          event.stopPropagation();
          // Enter may still be held down from sending the form.
          if (!event.repeat) done();
        },
        { signal, capture: true },
      );
      // Drawing pauses in a hidden tab, and the layer must never stay.
      timer = window.setTimeout(done, 9000);

      stage.run((time, delta) => {
        if (time >= SECONDS || !canvas.isConnected) return done();
        fold(time);

        const rise = smooth(0, 0.7, time);
        plane.position.copy(start).multiplyScalar(1 - rise);
        plane.scale.setScalar(
          mix(mix(0.2, 1, rise) * full, small, smooth(3, 3.75, time)),
        );
        plane.quaternion.copy(lying);
        for (const [begin, end, target] of poses)
          plane.quaternion.slerp(target, smooth(begin, end, time));

        const flight = Math.max(0, (time - 3.6) / (SECONDS - 3.6));
        if (flight > 0) {
          const along = flight ** 1.35;
          path.getPointAt(along, plane.position);
          path.getTangentAt(along, tangent);
          course.premultiply(turn.setFromUnitVectors(heading, tangent));
          heading.copy(tangent);
          const bank = -0.7 * smooth(0.62, 0.85, flight);
          plane.quaternion
            .copy(course)
            .multiply(turn.setFromAxisAngle(noseAxis, bank));
          tail
            .set(0, (-HEIGHT / 2) * small, 0)
            .applyQuaternion(plane.quaternion)
            .add(plane.position);
        }
        trail.update(delta, flight > 0 ? tail : null);

        layer.style.setProperty("--sky", `${smooth(3.2, 3.9, time)}`);
        layer.style.opacity = `${1 - smooth(SECONDS - 0.3, SECONDS, time)}`;
      });
    });
  } finally {
    clearTimeout(timer);
    listening.abort();
    stage.stop();
  }
}
