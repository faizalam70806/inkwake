// Shared renderer, math, graphics options and the local profile.
const T = THREE,
  $ = s => document.getElementById(s),
  V = (...a) => new T.Vector3(...a),
  C = c => new T.Color(c),
  {
    PI,
    sin,
    cos,
    exp,
    sqrt,
    abs,
    floor,
    min,
    max,
    pow,
    atan2,
    hypot
  } = Math,
  tau = PI * 2,
  clamp = (a, b = 0, c = 1) => min(c, max(b, a)),
  mix = (a, b, t) => a + (b - a) * t,
  ease = t => clamp(t) ** 2 * (3 - 2 * clamp(t)),
  wrap = a => atan2(sin(a), cos(a)),
  rnd = seed => () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296,
  range = (n, f) => Array.from({
    length: n
  }, (_, i) => f(i)),
  vec = a => V().fromArray(a),
  toward = (a, b) => atan2(b.x - a.x, a.z - b.z),
  dir = (a, p = 0) => V(sin(a) * cos(p), sin(p), -cos(a) * cos(p)),
  dist = (a, b) => hypot(a.x - b.x, a.z - b.z),
  mobile = matchMedia('(pointer:coarse)').matches,
  view = $('view'),
  hud = $('hud'),
  ctx = hud.getContext('2d');
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(48, 1, .12, 1250);
const gl = view.getContext('webgl2', {
  alpha: false,
  antialias: false,
  preserveDrawingBuffer: false
});
if (!gl) {
  $('intro').innerHTML = '<h2>WebGL 2 is required. Enable hardware acceleration and reload.</h2>';
  throw Error('WebGL 2 required');
}
const renderer = new T.WebGLRenderer({
  canvas: view,
  context: gl,
  antialias: false,
  preserveDrawingBuffer: false
});
const add = (p, o, x = 0, y = 0, z = 0) => {
    p.add(o);
    o.position.set(x, y, z);
    return o;
  },
  group = (p, ...a) => add(p, new T.Group(), ...a);
const basic = (color, opts = {}) => new T.MeshBasicMaterial({
    color,
    ...opts
  }),
  lit = (color, opts = {}) => new T.MeshStandardMaterial({
    color,
    roughness: .66,
    ...opts
  });

function mesh(p, g, m, ...a) {
  return add(p, new T.Mesh(g, m.isMaterial ? m : lit(m)), ...a);
}

function ball(p, m, x, y, z, a, b = a, c = a, n = 14) {
  let o = mesh(p, new T.SphereGeometry(1, n, 10), m, x, y, z);
  o.scale.set(a, b, c);
  return o;
}

function stick(p, m, a, b, r, s = r, n = 8) {
  let d = b.clone().sub(a),
    o = mesh(p, new T.CylinderGeometry(s, r, d.length(), n), m, ...a.clone().lerp(b, .5).toArray());
  o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return o;
}

function curve(p, m, pts, r, n = 20) {
  return mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, 5, false), m);
}

function dispose(o) {
  o.removeFromParent?.();
  if (o.parent) o.parent.remove(o);
  o.traverse(k => {
    if (k.isInstancedMesh) k.dispose();
    k.geometry?.dispose();
    k.material?.dispose();
  });
}
const sun = add(scene, new T.DirectionalLight(0xffedd4, 1.55), 40, 125, -40);
add(scene, new T.HemisphereLight(0xfff6ea, 0x8699ac, 1.07));
scene.fog = new T.FogExp2(0xf7f2e6, .005);
const zones = ['The Paper Valley', 'The Lantern Sea', 'The Bamboo Cathedral', 'The Inverted City', 'The Glass Winter', 'The Last Horizon'],
  modes = ['Story Journey', 'Colour Rush', 'The Great Escape', 'Spirit Trials', 'Territory War', 'Leviathan', 'Free Flight'],
  inks = [0x04eeff, 0xff6085, 0xffbc39, 0x69ffab, 0xb18aff, 0x99baff],
  species = ['Haku', 'Koharu', 'Raijin', 'Shiro', 'Enra', 'Tsuki'],
  titles = ['Celestial Manta', 'Blossom Koi', 'Thunder Crane', 'Cloud Serpent', 'Ember Phoenix', 'Lunar Whale'];
let save = {
  open: 0,
  stars: 0,
  unlocked: 0,
  used: 0,
  bests: {},
  ghosts: {},
  relics: [],
  ach: [],
  area: [0, 0, 0, 0, 0, 0],
  up: [0, 0, 0, 0, 0, 0, 0],
  wear: [0, 0, 0, 0, 0, 0],
  mount: 0,
  opt: {
    quality: mobile ? 0 : 2,
    sensitivity: 1,
    invert: false,
    distance: 1,
    simple: mobile,
    music: .45,
    effects: .7,
    air: .5,
    muted: false,
    attract: false
  }
};
try {
  const stored = JSON.parse(localStorage.getItem('inkwake1'));
  if (stored && typeof stored === 'object') {
    const settings = {...save.opt, ...stored.opt};
    Object.assign(save, stored, {opt: settings});
    if (!Number.isInteger(save.mount) || !species[save.mount]) save.mount = 0;
    if (!Number.isInteger(settings.quality) || settings.quality < 0 || settings.quality > 3) {
      settings.quality = mobile ? 0 : 2;
    }
  }
} catch {}
const opt = save.opt;

function persist() {
  try {
    localStorage.setItem('inkwake1', JSON.stringify(save));
  } catch {
    notify('Storage unavailable • session only');
  }
}
let W,
  H,
  dpr,
  scale = 1,
  stage = 'intro',
  clock = 0,
  elapsed = 0,
  zone = 0,
  mode = 0,
  seed = 9,
  world,
  hero,
  rider,
  G,
  weather = 0,
  day = 0,
  hidden = false,
  angle = 0,
  locked = false,
  playing = false;
let obstacles = [],
  cells = new Map(),
  actors = [],
  foes = [],
  boss = null,
  pools = [],
  winds = [],
  particles = [],
  tiles = [],
  points = [],
  birds = [],
  keys = {},
  stickX = 0,
  stickY = 0;
const U = {
  versus: {
    value: 0
  },
  time: {
    value: 0
  },
  tint: {
    value: 0
  },
  night: {
    value: 0
  },
  bleach: {
    value: 0
  },
  storm: {
    value: 0
  },
  dusk: {
    value: 0
  },
  paper: {
    value: C(0xf7f2e6)
  },
  intro: {
    value: 0
  },
  camRatio: {
    value: 1
  },
  area: {
    value: null
  },
  region: {
    value: 0
  },
  quality: {
    value: 2
  },
  flash: {
    value: 0
  }
};
let noteTimer;

function notify(t) {
  $('notice').textContent = t;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => $('notice').textContent = '', 2700);
}

let touchBounds;
const touchMode = () => mobile || opt.simple;
function resize() {
  if (W && (W > H) !== (innerWidth > innerHeight)) {
    if (stage == 'play' && touchMode()) touchUI();
  }
  touchBounds = $('touch').getBoundingClientRect();
  W = innerWidth;
  H = innerHeight;
  cam.aspect = W / H;
  cam.updateProjectionMatrix();
  U.camRatio.value = W / H;
  U.quality.value = opt.quality;
  dpr = min(2, devicePixelRatio);
  hud.width = W * dpr;
  hud.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  resolution();
  if (stage == 'paused' || stage == 'result') renderer.render(scene, cam);
  let c = $('paper');
  c.width = W;
  c.height = H;
  let g = c.getContext('2d'),
    b = g.createImageData(W, H);
  for (let i = 0; i < b.data.length; i += 4) {
    let s = 253 - Math.random() ** 3 * 89;
    b.data.set([s, s, s, 255], i);
  }
  g.putImageData(b, 0, 0);
}

function resolution() {
  renderer.setSize(floor(W * scale * [.72, .89, 1, Math.min(1.6, devicePixelRatio)][opt.quality]), floor(H * scale * [.72, .89, 1, Math.min(1.6, devicePixelRatio)][opt.quality]), false);
}
window.onresize = resize;
resize();
