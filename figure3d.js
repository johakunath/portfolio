// The 3D figure in the box. It replaces the flat picture only once it is fully loaded; with reduced
// motion, data saver, no WebGL or a failed load the flat picture simply stays.
//
// How it turns with the box: the canvas is a flat window inside .box-card, so CSS turns it together
// with the box. The camera is placed where the CSS perspective puts the viewer's eye, seen from the
// turned box, and looks through that window. The figure therefore follows every turn and tilt that
// main.js sets, without any angles of its own.
const card = document.querySelector('.box-card');
const flat = card && card.querySelector('.box-figure');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = navigator.connection && navigator.connection.saveData;

if (flat && !still && !saveData) whenQuiet(() => whenNear(() => start().catch(giveUp)));

// After the page has loaded and the browser has nothing more urgent to do.
function whenQuiet(fn) {
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 300));
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
}

// Not before the box is close to the screen.
function whenNear(fn) {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
  }, { rootMargin: '300px' });
  io.observe(card);
}

function giveUp() {
  card.classList.remove('has-3d');
  const c = card.querySelector('.box-figure3d');
  if (c) c.remove();
}

async function start() {
  const canvas = document.createElement('canvas');
  canvas.className = 'box-figure3d';
  canvas.setAttribute('aria-hidden', 'true'); // the flat picture keeps the text for screen readers
  // Checked before anything is downloaded. Slow software rendering counts as no WebGL.
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, failIfMajorPerformanceCaveat: true });
  if (!context) return;

  const T = await import('./assets/lib/three-figure.min.js');
  const loader = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  const { scene: model } = await loader.loadAsync('assets/box/figure.glb');

  const renderer = new T.WebGLRenderer({ canvas, context });
  renderer.setClearColor(0, 0);
  const scene = new T.Scene();
  const figure = new T.Group();
  figure.add(model);
  // Soft light, because the texture already has painted shadows. The lights stay with the page while
  // the box turns, so the shading moves over the figure.
  const lights = new T.Group();
  const key = new T.DirectionalLight(0xfff4ee, 0.55);
  key.position.set(-0.6, 0.35, 1);
  lights.add(new T.HemisphereLight(0xffffff, 0xfff6f2, 2.95), key);
  scene.add(figure, lights);
  const camera = new T.Camera();

  card.insertBefore(canvas, flat.nextSibling);
  canvas.addEventListener('webglcontextlost', giveUp);

  const px = (v) => parseFloat(v) || 0;
  const turn = new T.Matrix4(), eye = new T.Vector3();
  const flipY = new T.Matrix4().makeScale(1, -1, 1); // CSS counts y downwards, three.js upwards
  let size = null;

  // Everything in CSS pixels, seen from the middle of the box card.
  function measure() {
    const W = card.offsetWidth, H = card.offsetHeight;
    const c = getComputedStyle(canvas), f = getComputedStyle(flat);
    const w = px(c.width), h = px(c.height);
    size = {
      depth: new DOMMatrix(c.transform).m43,
      left: px(c.left) - W / 2, top: H / 2 - px(c.top), w, h,
      viewer: px(getComputedStyle(card.parentElement).perspective), // distance, in front of the middle of the box
    };
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    // As tall as the flat picture and standing on the same spot. The model is 1 unit tall.
    figure.scale.setScalar(px(f.height));
    figure.position.set(0, H / 2 - px(f.top) - px(f.height), size.depth);
  }

  let last = '';
  function draw(force) {
    const css = getComputedStyle(card).transform;
    if (css === last && !force) return;
    last = css;
    turn.fromArray(new DOMMatrix(css).toFloat64Array());
    turn.premultiply(flipY).multiply(flipY).invert();
    eye.set(0, 0, size.viewer).applyMatrix4(turn);
    const distance = eye.z - size.depth, near = distance * 0.6, s = near / distance;
    const l = size.left - eye.x, t = size.top - eye.y;
    camera.position.copy(eye);
    camera.projectionMatrix.makePerspective(l * s, (l + size.w) * s, t * s, (t - size.h) * s, near, distance * 1.6);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    lights.quaternion.setFromRotationMatrix(turn);
    renderer.render(scene, camera);
  }

  // Draws only while the box is moving.
  let frame = 0;
  function follow() {
    frame = 0;
    draw();
    if (card.getAnimations().length) frame = requestAnimationFrame(follow);
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(follow); };

  measure();
  draw(true);
  card.addEventListener('transitionrun', wake);
  card.addEventListener('transitionend', wake);
  new ResizeObserver(() => { measure(); draw(true); }).observe(card);
  requestAnimationFrame(() => card.classList.add('has-3d'));
}
