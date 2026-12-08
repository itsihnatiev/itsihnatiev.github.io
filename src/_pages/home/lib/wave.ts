import {
  BufferAttribute,
  BufferGeometry,
  Color,
  LineSegments,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";

/** Grid cells across, along the x axis */
const COLS = 96;

/** Grid cells deep, along the z axis */
const ROWS = 48;

/** Grid width in world units */
const WIDTH = 24;

/** Grid depth in world units */
const DEPTH = 14;

/** Opacity of the nearest lines; farther ones fade out from it */
const LINE_OPACITY = 0.22;

/**
 * Share of the remaining distance the swell covers per 60 fps frame,
 * both toward the pointer and in height
 */
const SWELL_EASE = 0.04;

/** Lifts the flat grid into slow waves and a swell under the pointer */
const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uSwell;

  varying float vFade;

  void main() {
    vec3 p = position;
    float t = uTime * 0.25;

    // Three slow sine waves in different directions
    p.y = sin(p.x * 0.45 + t) * 0.35
        + sin(p.z * 0.7 - t * 1.3) * 0.25
        + sin((p.x + p.z) * 0.9 + t * 0.7) * 0.12;

    // A soft swell follows the pointer; uSwell raises and lowers it
    vec2 d = p.xz - uPointer;
    p.y += exp(-dot(d, d) * 0.18) * 0.6 * uSwell;

    vec4 view = modelViewMatrix * vec4(p, 1.0);

    // Far lines fade into the background
    vFade = smoothstep(18.0, 4.0, -view.z);
    gl_Position = projectionMatrix * view;
  }
`;

/** Paints the lines in one color, fading with distance */
const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  varying float vFade;

  void main() {
    gl_FragColor = vec4(uColor, uOpacity * vFade);
  }
`;

/** Builds lines along both axes of a COLS x ROWS grid on the xz plane */
function createGrid() {
  // Vertices lie flat (y = 0); the vertex shader lifts them into waves
  const positions = new Float32Array((COLS + 1) * (ROWS + 1) * 3);

  for (let r = 0, i = 0; r <= ROWS; r++) {
    for (let c = 0; c <= COLS; c++, i += 3) {
      positions[i] = (c / COLS - 0.5) * WIDTH;
      positions[i + 2] = (r / ROWS - 0.5) * DEPTH;
    }
  }

  // Each vertex joins its right and lower neighbours, one line segment each
  const vertexAt = (r: number, c: number) => r * (COLS + 1) + c;
  const index: number[] = [];

  for (let r = 0; r <= ROWS; r++) {
    for (let c = 0; c <= COLS; c++) {
      if (c < COLS) index.push(vertexAt(r, c), vertexAt(r, c + 1));
      if (r < ROWS) index.push(vertexAt(r, c), vertexAt(r + 1, c));
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setIndex(index);

  return geometry;
}

/**
 * Converts any CSS color to a three.js color.
 *
 * Tailwind v4 colors are oklch(), which three.js cannot parse,
 * so a 2D canvas converts them to sRGB.
 */
function toColor(css: string) {
  const ctx = document.createElement("canvas").getContext("2d")!;

  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);

  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;

  return new Color(r / 255, g / 255, b / 255);
}

/**
 * Starts a slow wireframe swell on the canvas, colored by its CSS `color`.
 *
 * @param canvas - Canvas to draw on; its parent receives the pointer events
 * @param reducedMotion - While it matches, the wave holds still on its last frame
 */
export function startWave(
  canvas: HTMLCanvasElement,
  reducedMotion: MediaQueryList,
) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  // Where the swell is and how high it stands, eased toward the targets
  const pointer = new Vector2();
  const target = new Vector2();
  let swellTarget = 0;

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: pointer },
      uSwell: { value: 0 },
      uColor: { value: toColor(getComputedStyle(canvas).color) },
      uOpacity: { value: LINE_OPACITY },
    },
  });

  const scene = new Scene();
  scene.add(new LineSegments(createGrid(), material));

  // Low camera looking across the grid toward the horizon
  const camera = new PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(0, 2.6, 8);
  camera.lookAt(0, 0, 0);

  const render = () => renderer.render(scene, camera);

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render();
  };

  // Also fires once on observe, which draws the first frame
  new ResizeObserver(resize).observe(canvas);

  // Pointer x maps across the grid, y toward and away from the viewer;
  // the factors keep the swell inside the visible part of the grid
  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();

    target.set(
      ((e.clientX - rect.left) / rect.width - 0.5) * WIDTH * 0.6,
      ((e.clientY - rect.top) / rect.height - 0.5) * DEPTH * 0.5,
    );
    swellTarget = 1;
  };

  // The swell sinks back into the grid where it stands
  const onPointerLeave = () => {
    swellTarget = 0;
  };

  const host = canvas.parentElement;

  host?.addEventListener("pointermove", onPointerMove, { passive: true });
  host?.addEventListener("pointerleave", onPointerLeave);

  // Skip frames while the hero is scrolled out of view
  let visible = true;

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  }).observe(canvas);

  let last = 0;

  renderer.setAnimationLoop((time) => {
    // Capped so a long pause does not snap the swell in one frame
    const frames = Math.min(time - last, 100) / (1000 / 60);

    last = time;

    if (!visible || reducedMotion.matches) return;

    // The same easing per second on 60 Hz and 120 Hz screens
    const ease = 1 - (1 - SWELL_EASE) ** frames;

    const { uTime, uSwell } = material.uniforms;

    uTime.value = time / 1000;
    uSwell.value += (swellTarget - uSwell.value) * ease;
    pointer.lerp(target, ease);
    render();
  });
}
