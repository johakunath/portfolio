// The 3D figure and items: in the box at the top, and on the accessory buttons at the bottom.
// They replace the flat pictures only once everything is loaded; with reduced motion, data saver,
// no WebGL or a failed load the flat pictures simply stay.
//
// How the box content turns with the box: the canvas is a flat window inside .box-card, so CSS turns
// it together with the box. The camera is placed where the CSS perspective puts the viewer's eye, seen
// from the turned box, and looks through that window. Everything therefore follows each turn and tilt
// that main.js sets, without any angles of its own. Each item takes place, size, depth and rotation
// from its flat picture, so moving an item is a change in styles.css only.
const card = document.querySelector('.box-card');
const chips = [...document.querySelectorAll('.chips [data-item]')];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = navigator.connection && navigator.connection.saveData;

if (card && !still && !saveData) {
  whenQuiet(() => {
    whenNear(card, () => startBox().catch(stopBox));
    if (chips.length) whenNear(chips[0].parentElement, () => startChips().catch(() => {}));
  });
}

// After the page has loaded and the browser has nothing more urgent to do.
function whenQuiet(fn) {
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 300));
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
}

// Not before the element is close to the screen.
function whenNear(el, fn) {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
  }, { rootMargin: '300px' });
  io.observe(el);
}

// Checked before anything is downloaded. Slow software rendering counts as no WebGL.
const webgl = (canvas) => canvas.getContext('webgl2', { alpha: true, antialias: true, failIfMajorPerformanceCaveat: true });

// Library and models, each downloaded once. Every item is 1 unit tall around its middle; the figure is
// 1 unit tall and stands on 0.
const loaded = {};
const library = () => (loaded.T ||= import('./assets/lib/three-figure.min.js'));
const model = (name) => (loaded[name] ||= library().then((T) => new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).loadAsync(`assets/box/${name}.glb`)).then((g) => g.scene));

function makeRenderer(T, canvas, context) {
  const renderer = new T.WebGLRenderer({ canvas, context });
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(1); // sizes are given in device pixels
  return renderer;
}
const density = () => Math.min(devicePixelRatio || 1, 2);
const px = (v) => parseFloat(v) || 0;

/* ---- The box ---- */
function stopBox() {
  card.classList.remove('has-3d');
  const c = card.querySelector('.box-3d');
  if (c) c.remove();
}

async function startBox() {
  const canvas = document.createElement('canvas');
  canvas.className = 'box-3d';
  canvas.setAttribute('aria-hidden', 'true'); // the flat pictures keep the text for screen readers
  const context = webgl(canvas);
  if (!context) return;
  const [T, person, items] = await Promise.all([library(), model('figure'), model('items')]);

  const renderer = makeRenderer(T, canvas, context);
  const scene = new T.Scene();
  const camera = new T.Camera();
  // Soft light, because the textures already have painted shadows. The lights stay with the page while
  // the box turns, so the shading moves over the figure.
  const lights = new T.Group();
  const key = new T.DirectionalLight(0xfff4ee, 0.55);
  key.position.set(-0.6, 0.35, 1);
  lights.add(new T.HemisphereLight(0xffffff, 0xfff6f2, 2.95), key);
  scene.add(lights);

  // One entry per flat picture. The figure is moved down by half its height, so all turn around the middle.
  const things = [...card.querySelectorAll('[data-item]')].map((flat) => {
    const group = new T.Group();
    const object = flat.dataset.item === 'figure' ? person : items.getObjectByName(flat.dataset.item).clone();
    if (object === person) object.position.y = -0.5;
    group.add(object);
    scene.add(group);
    return { flat, group };
  });

  card.insertBefore(canvas, card.querySelector('.box-bubble'));
  canvas.addEventListener('webglcontextlost', stopBox);

  const turn = new T.Matrix4(), eye = new T.Vector3();
  const flipY = new T.Matrix4().makeScale(1, -1, 1); // CSS counts y downwards, three.js upwards
  let size = null;

  // Everything in CSS pixels, seen from the middle of the box card.
  function measure() {
    const W = card.offsetWidth, H = card.offsetHeight;
    const c = getComputedStyle(canvas), w = px(c.width), h = px(c.height);
    size = {
      depth: new DOMMatrix(c.transform).m43,
      left: px(c.left) - W / 2, top: H / 2 - px(c.top), w, h,
      viewer: px(getComputedStyle(card.parentElement).perspective), // distance, in front of the middle of the box
    };
    renderer.setSize(Math.round(w * density()), Math.round(h * density()), false);
    for (const { flat, group } of things) {
      const s = getComputedStyle(flat), m = new DOMMatrix(s.transform);
      const height = px(s.height);
      group.scale.setScalar(height);
      group.position.set(px(s.left) + px(s.width) / 2 - W / 2, H / 2 - px(s.top) - height / 2, m.m43);
      group.rotation.z = -Math.atan2(m.m12, m.m11);
    }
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

/* ---- The accessory buttons: the item turns towards the pointer, or swings once on touch screens ---- */
async function startChips() {
  const shared = document.createElement('canvas'); // one renderer draws all buttons, one after the other
  const context = webgl(shared);
  if (!context) return;
  const [T, items] = await Promise.all([library(), model('items')]);

  const renderer = makeRenderer(T, shared, context);
  const scene = new T.Scene();
  const camera = new T.Camera();
  const near = 3, view = 0.62; // the item is 1 unit tall; the rest is room for turning
  camera.position.z = 4;
  camera.projectionMatrix.makePerspective(-view * near / 4, view * near / 4, view * near / 4, -view * near / 4, near, 5.5);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  const key = new T.DirectionalLight(0xfff4ee, 0.8);
  key.position.set(-0.6, 0.6, 1);
  const stage = new T.Group();
  scene.add(new T.HemisphereLight(0xffffff, 0xfff6f2, 2.8), key, stage);

  const touch = matchMedia('(hover: none)').matches;
  for (const chip of chips) {
    const flat = chip.querySelector('img');
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const pen = canvas.getContext('2d');
    const object = items.getObjectByName(chip.dataset.item).clone();
    object.scale.multiplyScalar(Math.min(1, 1.1 / (flat.naturalWidth / flat.naturalHeight || 1))); // wide items fit too
    const now = { x: 0, y: 0 }, goal = { x: 0, y: 0 };
    let frame = 0, before = 0, swing = 0;

    const draw = () => {
      const n = Math.round(flat.parentElement.clientHeight * density());
      if (canvas.width !== n) canvas.width = canvas.height = n;
      if (shared.width !== n) renderer.setSize(n, n, false);
      stage.clear();
      stage.add(object);
      stage.rotation.set(now.x, now.y, now.y * -0.15);
      renderer.render(scene, camera);
      pen.clearRect(0, 0, n, n);
      pen.drawImage(shared, 0, 0);
    };
    const step = (time) => {
      frame = 0;
      const dt = Math.min(0.05, (time - before) / 1000 || 0.016);
      before = time;
      if (swing) {
        const t = (time - swing) / 1000;
        goal.y = t < 1.5 ? Math.sin(t * Math.PI / 0.75) * 0.5 : 0;
        if (t >= 1.5) swing = 0;
      }
      const k = 1 - Math.exp(-dt * 10);
      now.x += (goal.x - now.x) * k;
      now.y += (goal.y - now.y) * k;
      draw();
      if (swing || Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.002) frame = requestAnimationFrame(step);
    };
    const wake = () => { if (!frame) { before = performance.now(); frame = requestAnimationFrame(step); } };

    chip.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = chip.getBoundingClientRect();
      goal.y = ((e.clientX - r.left) / r.width - 0.5) * 1.5;
      goal.x = ((e.clientY - r.top) / r.height - 0.5) * 0.5;
      wake();
    });
    chip.addEventListener('pointerleave', () => { goal.x = goal.y = 0; wake(); });
    const swingOnce = () => { swing = performance.now(); wake(); };
    if (touch) {
      chip.addEventListener('click', swingOnce);
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); swingOnce(); } }, { threshold: 1 });
      io.observe(chip);
    }
    draw();
    flat.after(canvas);
    chip.classList.add('has-3d');
    new ResizeObserver(draw).observe(flat.parentElement);
  }
  shared.addEventListener('webglcontextlost', () => chips.forEach((c) => { c.classList.remove('has-3d'); c.querySelector('canvas').remove(); }));
}
