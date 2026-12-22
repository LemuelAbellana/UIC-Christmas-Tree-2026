import type * as Three from "three";

export type Stage = {
  THREE: typeof Three;
  scene: Three.Scene;
  camera: Three.PerspectiveCamera;
  /** Calls `draw` before every frame, with the seconds since the start and since the last frame. */
  run: (draw: (time: number, delta: number) => void) => void;
  /** Stops and frees the graphics memory. Always call it when the scene goes away. */
  stop: () => void;
};

/** True when we should skip 3D and only show the result. */
export function prefersStill(): boolean {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** A color from globals.css. `name` is a token such as "berry", or a whole "var(--color-berry)". */
export function cssColor(name: string): string {
  const variable = name.startsWith("var(")
    ? name.slice(4, -1)
    : `--color-${name}`;
  return getComputedStyle(document.documentElement)
    .getPropertyValue(variable)
    .trim();
}

/**
 * A lit, see-through 3D scene on a canvas that fills its parent.
 * three.js is large, so it is only downloaded when this is called.
 * It throws if the device cannot do 3D: catch that and carry on without it.
 */
export async function createStage(canvas: HTMLCanvasElement): Promise<Stage> {
  // Asked on a spare canvas first: three.js prints errors when it finds out by itself.
  const spare = document.createElement("canvas").getContext("webgl2");
  if (!spare) throw new Error("This device has no 3D");
  spare.getExtension("WEBGL_lose_context")?.loseContext();

  const THREE = await import("three");
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.z = 8;
  scene.add(new THREE.HemisphereLight("#ffffff", "#ffc4b9", 2.2));
  const sun = new THREE.DirectionalLight("#fff4d6", 2.5);
  sun.position.set(3, 5, 6);
  scene.add(sun);

  const box = canvas.parentElement!;
  function resize() {
    const { clientWidth: width, clientHeight: height } = box;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(box);

  return {
    THREE,
    scene,
    camera,
    run(draw) {
      let start: number | null = null;
      let last = 0;
      renderer.setAnimationLoop((now: number) => {
        start ??= now;
        const time = (now - start) / 1000;
        // After a pause (a hidden tab), `time` has moved on but one step stays small.
        draw(time, Math.min(time - last, 0.05));
        last = time;
        renderer.render(scene, camera);
      });
    },
    stop() {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      scene.traverse((object) => {
        const { geometry, material } = object as Three.Mesh;
        geometry?.dispose();
        for (const one of [material ?? []].flat()) {
          for (const value of Object.values(one))
            if (value instanceof THREE.Texture) value.dispose();
          one.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
