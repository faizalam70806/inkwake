// Simulation at 60 fixed steps per second. Positions are in metres.
let cameraMode = 0,
  accum = 0,
  pauseFrom = '',
  effects = [],
  projectiles = [],
  record = [],
  ghost = [],
  race = [],
  track = [],
  hoops = [],
  replay = null;
const stat = [[45, 1.85, 1, 1, 1], [51, 1.99, 1.55, 1.31, .93], [48, 1.72, 1.1, 1.11, 1.68], [43, 2.66, 1.24, .75, 1.2], [57, 1.78, 1.32, 1.58, 1.1], [41, 1.43, .68, .73, .82]];

function resetPlay() {
  for (let a of [...foes, ...effects, ...projectiles, ...actors, ...pools, ...hoops]) if (a.o) dispose(a.o);
  if (boss) dispose(boss.o);
  boss = null;
  foes = [];
  effects = [];
  actors = [];
  projectiles = [];
  pools = [];
  hoops = [];
  particles = [];
  record = [];
  ghost = [];
  race = [];
  wake = [];
  front.clear();
  replay = null;
  keys = {};
  clearTrail();
  stickX = stickY = 0;
  accum = 0;
  owners.fill(0);
  pigment.fill(0);
  credited.fill(0);
  territory.needsUpdate = true;
}

function start(m = 0, z = 0, restore = false, code = seed) {
  U.versus.value = m == 4 ? 1 : 0;
  closePanel();
  resetPlay();
  stage = 'play';
  mode = m;
  zone = z;
  seed = code;
  hidden = false;
  cameraMode = 0;
  elapsed = 0;
  $('home').hidden = $('intro').hidden = $('over').hidden = true;
  const [speed, turn, ac, drain, rise] = stat[save.mount],
    u = save.up,
    cap = 100 + u[2] * 20;
  G = {
    pos: V(0, 42, 116),
    vel: V(0, 0, -20),
    yaw: 0,
    pitch: 0,
    roll: 0,
    speed: 22,
    turnRate: 0,
    top: speed + u[0] * 3,
    turn: turn + .14 * u[1],
    ac,
    drain: drain / (1 + u[4] * .18),
    rise,
    maxInk: cap,
    ink: cap,
    boost: 100,
    energy: 40,
    hp: 100,
    score: 0,
    combo: 1,
    until: 0,
    loops: 0,
    area: [count, 0, 0, 0, 0, 0, 0],
    color: inks[save.wear[2] || save.mount],
    time: 0,
    damage: [0, 0, 0, 0, 0],
    cd: Array(7).fill(0),
    inv: 0,
    shield: 0,
    dash: 0,
    shock: 0,
    heal: 0,
    target: null,
    phase: 0,
    next: 0,
    goal: [2, 3, 4, 5, 6, 7][z],
    loopGoal: [1, 1, 1, 1, 2, 3][z],
    won: false,
    revive: 0
  };
  if (restore && save.run && !save.run.next) {
    let r = save.run;
    Object.assign(G, JSON.parse(JSON.stringify(r.g)));
    G.pos = vec(r.pos);
    G.vel = dir(G.yaw).multiplyScalar(G.speed);
    for (let k of r.was) credited[k] = 1;
    for (let k of r.tiles) dye(k, 1, 0);
  }
  if (m == 2) G.pos.set(0, 54, 177);
  if (m == 5) {
    G.energy = 100;
    G.pos.y = 75;
  }
  if (z == 3 && (!restore || save.run?.next)) G.pos.y = 110;
  landscape();
  mount(save.mount);
  plumes.forEach((o, i) => o.material.color.set(i === 0 ? 0xeaffff : G.color));
  setupMode();
  updateView(0, true);
  touchUI();
  if (m == 0 && (!restore || save.run?.next)) checkpoint();
  notify(m == 0 ? ['The Great Bleaching left only ink. Draw colour back into Aokira.', 'The lantern keepers left a light for you.', 'A song sleeps beneath the roots.', 'The city fell upward when the sky broke.', 'Beneath the ice, a whale still sings.', 'The Tide was once Aokira’s guardian. Restore its heart.'][z] : modes[m]);
}

function checkpoint() {
  if (mode || stage != 'play' || G.hp <= 0 || finishTime) return;
  let g = {},
    tiles = [],
    was = [];
  for (let key of ['yaw', 'hp', 'damage', 'score', 'energy', 'loops', 'time', 'ink', 'boost', 'revive', 'speed', 'pitch', 'cd', 'combo', 'until', 'kills']) g[key] = G[key];
  owners.forEach((v, i) => {
    if (v == 1) tiles.push(i);
    if (credited[i]) was.push(i);
  });
  save.run = {
    g: JSON.parse(JSON.stringify(g)),
    zone,
    pos: G.pos.toArray(),
    tiles,
    was
  };
  persist();
}
const pct = () => G.area[1] * 100 / count;

function tick(dt) {
  let g = G,
    p = g.pos,
    prev = g.time;
  g.time += dt;
  elapsed += dt;
  for (let k of ['dash', 'shield', 'inv', 'shock', 'heal']) g[k] = max(0, g[k] - dt);
  g.cd = g.cd.map(n => max(0, n - dt));
  if (g.target && !g.target.o.parent) g.target = null;
  if (g.time > g.until) g.combo = 1;
  const requestingBoost = keys.ShiftLeft || keys.ShiftRight;
  if (g.boost <= 0) g.exhausted = true;
  if (g.boost >= 25) g.exhausted = false;
  const boost = requestingBoost && !g.exhausted && g.boost > 0,
    dive = keys.ControlLeft || keys.ControlRight,
    climb = clamp((keys.Space ? 1 : 0) - (dive ? 1 : 0) - stickY, -1, 1) * (opt.invert ? -1 : 1),
    bank = clamp((keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + stickX, -1, 1);
  let b = bank * (1 - .49 * g.damage[bank < 0 ? 0 : 1]),
    lift = climb * (g.rise > 1 ? 1.17 : 1);
  g.turnRate = mix(g.turnRate, b * g.turn * (1.12 - .23 * g.speed / g.top), dt * (opt.simple ? 10 : 6));
  g.yaw += g.turnRate * dt;
  g.pitch = mix(g.pitch, lift * 1.07, dt * 3.55);
  g.roll = mix(g.roll, -b * .83, dt * 4.5);
  let flow = sin(p.x * .036 + g.time * .41) * .9,
    up = 0;
  for (let w of winds) if (dist(w, p) < 10) up = 8;
  if (zone == 3) flow *= 5;
  if (zone == 4 || weather == 2) up += sin(g.time * 3) * 2.63;
  let cruise = mode == 2 ? g.top * .92 : keys.KeyS ? 8 : keys.KeyW ? g.top : 23;
  if (boost) g.boost = max(0, g.boost - 27 * g.drain * dt);else g.boost = min(100, g.boost + dt * (13 + save.up[3] * 2));
  g.speed = clamp(g.speed + dt * ((cruise + (boost ? 22 : 0) - g.speed) * (keys.KeyS ? 2.9 : g.ac) - sin(g.pitch) * 12), 7, 87);
  let velocity = dir(g.yaw, g.pitch).multiplyScalar(g.dash ? 96 : g.speed);
  velocity.x += flow + g.damage[2] * sin(g.time * 5) * 4;
  velocity.y = velocity.y * (lift > 0 ? g.rise : 1) + up;
  if (p.y < 4 && !dive) velocity.y += 3 * (4 - p.y);
  if (mode == 2 && g.yaw > PI) g.yaw -= tau;
  g.vel.lerp(velocity, 1 - exp(-dt * (g.dash ? 16 : keys.KeyS ? 3.5 : 6) * g.ac));
  p.addScaledVector(g.vel, dt);
  if (p.y < 1.68) {
    p.y = 1.68;
    g.vel.y = max(0, g.vel.y);
    g.speed += dt * 3;
  }
  if (p.y < 3.4) {
    spray(p, 0xbfffff, 1, 7);
    if (keys.draw && !g.dry && g.ink > 0 && floor(g.time * 6) != floor(prev * 6)) disk(p, 4 + save.up[6]);
  }
  if (p.y > 155) {
    p.y = 155;
    g.vel.y = min(0, g.vel.y);
  }
  if (mode == 2 && p.z < -195) {
    p.z += 380;
    clearTrail(true);
    wake = [];
    g.laps = (g.laps || 0) + 1;
    if (boss) boss.o.position.z += 380;
  }
  if (abs(p.x) > 211 || abs(p.z) > 211) {
    let outward = dir(g.yaw).dot(V(abs(p.x) > 211 ? p.x : 0, 0, abs(p.z) > 211 ? p.z : 0));
    if (outward > 0) {
      g.yaw = toward(p, V());
      g.vel.copy(dir(g.yaw)).multiplyScalar(11);
      g.turnRate = 0;
      clearTrail(true);
      wake = [];
      notify('The outer mist turns you back');
    }
    p.x = clamp(p.x, -211, 211);
    p.z = clamp(p.z, -211, 211);
  }
  for (let o of nearby(p)) {
    let radius = solid(o, p);
    if (radius && dist(o, p) < radius) {
      let n = V(p.x - o.x, 0, p.z - o.z).normalize();
      if (p.y > o.h - 2) {
        p.y = o.h + 1.6;
        g.vel.y = 6;
      } else {
        p.x = o.x + n.x * (radius + .26);
        p.z = o.z + n.z * (radius + .26);
        if (g.vel.dot(n) < 0) g.vel.reflect(n).multiplyScalar(.55);
        g.yaw = atan2(g.vel.x, -g.vel.z);
      }
      g.speed *= .68;
      hurt(7, 3);
      break;
    }
  }
  if (keys.draw && g.ink <= 0) g.dry = true;
  if (keys.draw && g.ink > 0 && !g.dry) paint(p, dt);else {
    if (trail.length) {
      clearTrail(true);
      if (keys.draw) {
        g.dry = true;
        notify('Ink depleted • release to refill');
      }
    }
    if (!keys.draw) g.dry = false;
    g.ink = min(g.maxInk, g.ink + dt * (13 + save.up[3] * 2));
  }
  if (stage == 'result') return;
  if (keys.KeyE) absorb(dt);
  if (save.mount == 1 && g.dash && floor(prev * 5) != floor(g.time * 5)) disk(p, 9);
  diffuse(dt);
  encounters(dt);
  modeTick(dt, prev);
  if (stage != 'play') return;
  if (floor(g.time * 30) != floor(prev * 30)) {
    wake.unshift(p.clone());
    if (wake.length > 49) wake.pop();
  }
  if (floor(g.time * 10) != floor(prev * 10)) {
    // Bind positions to stable scene IDs. Enemy order changes as foes die.
    const positions = new Map(foes.map(e => [e.o.id, e.o.position.toArray()]));
    if (boss) positions.set(boss.o.id, boss.o.position.toArray());
    record.push([p.x, p.y, p.z, g.yaw, g.pitch, g.roll, g.time, positions]);
    if (record.length > 125) record.shift();
  }
  if (!mode && !finishTime && floor(g.time / 10) != floor(prev / 10)) checkpoint();
}

function solid(o, p) {
  let h = o.h;
  if (o.type === 'shrine' || o.type === 'gate') h -= (1 - pigment[cell(o.x, o.z) * 4 + 3] / 255) * 2;
  if (p.y > h + 1.24 || p.y < o.b - 1) return 0;
  if (o.type === 'shrine') {
    const dx = abs(p.x - o.x), dz = abs(p.z - o.z);
    return (o.r + 1.22) * (hypot(dx, dz) / max(dx, dz) || 1);
  }
  return o.r * (o.type == 'rock' ? o.b > 0 ? clamp((p.y - o.b) / (h - o.b), .22, 1) : 1.15 - .2 * p.y / h : 1) + 1.22;
}

function updateView(dt, snap = false) {
  let g = G,
    p = g.pos,
    yaw = g.yaw,
    pitch = g.pitch,
    roll = g.roll;
  if (replay) {
    let f = record[floor(replay.t)];
    p = V(...f.slice(0, 3));
    yaw = f[3];
    pitch = f[4];
    roll = f[5];
  }
  hero.position.copy(p);
  hero.rotation.set(pitch, -yaw, roll + sin(g.time * 41) * g.shock * .72, 'YXZ');
  hero.visible = true;
  rider(clock, -roll, g.damage, g.heal);
  let viewYaw = yaw + (cameraMode == 3 ? .82 + sin(clock * .22) * .6 : 0) + (stage == 'photo' ? angle : 0);
  let d = [15, 6, .46, 29][cameraMode] * opt.distance * (cameraMode == 0 ? max(1, .92 / cam.aspect) : 1);
  let camP = p.clone().addScaledVector(dir(viewYaw, pitch * .58), -d);
  camP.y += [5.3, 2.61, 1.73, 9][cameraMode] * opt.distance * (p.y < 4 ? .75 : 1);
  if (cameraMode == 2) camP.copy(p).addScaledVector(dir(yaw, pitch), 1.01).add(V(0, 1.82, 0));
  let blocked = false;
  for (let i = 1; i <= 12; i++) {
    let test = p.clone().lerp(camP, i / 12);
    if (nearby(test).some(o => dist(o, test) < solid(o, test))) {
      camP = p.clone().lerp(camP, max(.06, (i - 1) / 12));
      blocked = true;
      break;
    }
  }
  camP.y = max(1.45, camP.y);
  let spring = snap || blocked || cameraMode == 2 ? 1 : 1 - exp(-dt * 11);
  cam.position.lerp(camP, spring);
  // Spring lag can otherwise put the camera behind a wall after a fast turn.
  if (nearby(cam.position).some(o => dist(o, cam.position) < solid(o, cam.position))) {
    cam.position.copy(camP);
  }
  let target = p.clone().addScaledVector(dir(yaw, pitch * .74), [10, 8, 22, 3][cameraMode]);
  target.y += cameraMode == 2 ? 1.55 : 1.1;
  cam.lookAt(target);
  cam.rotateZ(-roll * .096);
  cam.fov = mix(cam.fov, 57 + g.speed * .24 + max(0, -pitch) * 9 + (g.dash ? 12 : 0), snap ? 1 : dt * 3);
  cam.updateProjectionMatrix();
  trails(false);
  plumes.forEach(o => o.visible &&= cameraMode !== 2 && !replay);
}
