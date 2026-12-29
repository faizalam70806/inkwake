// Combat, encounter AI, pooled particles and impact effects.
const droplets = new T.BufferGeometry(),
  buf = new Float32Array(5400),
  dyes = new Float32Array(5400);
droplets.setAttribute('position', new T.BufferAttribute(buf, 3));
droplets.setAttribute('color', new T.BufferAttribute(dyes, 3));
const dots = add(scene, new T.Points(droplets, new T.PointsMaterial({
  size: .143,
  vertexColors: true,
  transparent: true,
  opacity: .91
})));
dots.frustumCulled = false;
droplets.setDrawRange(0, 0);

function spray(p, c, n = 14, v = 7) {
  for (let i = 0; i < n && particles.length < 450 * (opt.quality + 1); i++) {
    let a = particlePool.pop() || {
      p: V(),
      v: V(),
      c: C(0)
    };
    a.p.copy(p);
    a.v.set(Math.random() - .5, Math.random() - .21, Math.random() - .5).multiplyScalar(v * 2);
    a.life = .36 + Math.random() * 1.26;
    a.c.set(c);
    particles.push(a);
  }
}

function visuals(dt) {
  particles = particles.filter((a, i) => {
    a.p.addScaledVector(a.v, dt);
    a.v.y -= dt * 10;
    a.p.toArray(buf, 3 * i);
    a.c.toArray(dyes, 3 * i);
    a.life -= dt;
    if (a.life <= 0) particlePool.push(a);
    return a.life > 0;
  });
  droplets.setDrawRange(0, particles.length);
  droplets.attributes.position.needsUpdate = droplets.attributes.color.needsUpdate = true;
  effects = effects.filter(e => {
    e.age = (e.age || 0) + dt;
    if (e.age >= e.life) {
      dispose(e.o);
      return false;
    }
    e.step(e.o, e.age / e.life, dt);
    return true;
  });
}
let particlePool = [];

function wave(p, c, r) {
  let o = mesh(scene, new T.TorusGeometry(1, .024, 5, 78), basic(c, {
    transparent: true
  }));
  o.position.copy(p);
  o.rotation.x = PI / 2;
  effects.push({
    o,
    life: .78,
    step: (o, t) => {
      o.scale.setScalar(r * (1 - (1 - t) ** 3));
      o.material.opacity = 1 - t;
    }
  });
}

function nearest(p, r) {
  let e = null;
  for (let a of foes) {
    let d = p.distanceTo(a.o.position);
    if (d < r) {
      r = d;
      e = a;
    }
  }
  return e;
}

function hurt(n, k = floor(Math.random() * 5)) {
  if (G.inv || mode == 6 || G.dash) return;
  if (G.shield) {
    wave(G.pos, 0xaffffa, 7);
    G.shock = .25;
    return;
  }
  G.inv = 1.24;
  G.shock = .5;
  G.hp -= n * (1 + G.damage[3] * .3) / (1 + save.up[5] * .15);
  G.damage[k] = min(1, G.damage[k] + .34);
  notify(['Left wing', 'Right wing', 'Tail', 'Armour', 'Colour core'][k] + (touchMode() ? ' damaged  •  hold Heal over colour' : ' damaged  •  absorb with E'));
  fx('hit');
  clearTrail(true);
  spray(G.pos, 0x272131, 40);
  if (G.hp <= 0) {
    if (save.mount == 4 && !G.revive) {
      G.revive = 1;
      G.hp = 42;
      wave(G.pos, 0xff6600, 22);
    } else end(false);
  }
}

function raven(x, y, z) {
  let o = group(scene, x, y, z);
  ball(o, 0x151221, 0, 0, 0, .53, .61, 1.62);
  for (let s of [-1, 1]) {
    let wing = group(o);
    for (let j = 0; j < 5; j++) stick(wing, 0x100d19, V(0, 0, -.4 + j * .25), V(s * (3.2 - j * .31), .4, j * .58), .27, .012, 5);
    ball(o, basic(0xff5143), s * .25, .18, -1.29, .12);
  }
  let e = {
    o,
    hp: 3
  };
  foes.push(e);
  return e;
}

function tide() {
  let o = group(scene, 0, 80, -136),
    bones = [],
    fins = [],
    eyes = [],
    tethers = [];
  let skin = lit(0x121324),
    bone = lit(0x9a9994),
    heart = basic(0xff681e);
  for (let i = 0; i < 19; i++) {
    let b = group(o),
      r = 14.5 * (1 - i / 20) ** .81;
    let orb = ball(b, skin, 0, 0, 0, r * 1.18, r * .83, 11);
    bones.push(b);
    if (i == 0) orb.scale.y = 7;
    for (let s of [-1, 1]) {
      let tooth = stick(b, i % 3 ? skin : bone, V(s * r * .67, r * .49, 0), V(s * r * 1.4, r * 1.14, 6), r * .22, .24, 5);
      if (i < 9) ball(b, heart, s * r * 1.1, .22, 1, 1.09, 1.48, 2.3);
      if (!i) {
        eyes.push(ball(b, basic(0xffffff), s * 10, 1, -7, 3.66, 1.16, 1.51));
        for (let k = 0; k < 6; k++) stick(b, bone, V(s * (k * 2 + 1), -3, -8), V(s * (k * 2 + 1), -8 + sin(k), -9), 1, .07);
      }
    }
  }
  for (let s of [-1, 1]) {
    let o2 = mesh(o, grid(18, 10), lit(0x181527, {
      side: T.DoubleSide
    }));
    fins.push([o2, s]);
    for (let i = 0; i < 4; i++) {
      let tend = mesh(o, grid(1, 25), basic(i == 0 ? 0xd05a2a : 0x101224, {
        side: T.DoubleSide
      }));
      tethers.push([tend, s, i]);
    }
  }
  for (let s of [-1, 1]) {
    for (let j = 0; j < 13; j++) {
      let b = bones[j],
        d = 1 - j / 21;
      stick(b, j % 2 ? skin : bone, V(s * 6 * d, 1, -6), V(s * 22 * d, 9, 11), 2 * d, .04, 4);
      stick(b, skin, V(s * 7 * d, -2, -4), V(s * 19 * d, -6, 15), 2.9 * d, .05, 5);
    }
    for (let j = 0; j < 6; j++) {
      let w = stick(bones[0], bone, V(s * (j + 1), -1, -11), V(s * (12 + j), 6 + j, 0), .56, 2, 4);
    }
    ball(o, skin, s * 11, -6, -2, 3.4, 7, 6);
    curve(o, basic(0xff7722), [V(s * 4, 0, -11), V(s * 10, 3, -8), V(s * 16, 6, -2)], .24);
  }
  let jaw = ball(o, skin, 0, -9, -1, 13, 4.7, 13);
  let core = ball(o, heart, 0, -5, -6, 4, 4, 4);
  return {
    o,
    bones,
    fins,
    eyes,
    jaw,
    core,
    tethers,
    hp: 90,
    fire: 5,
    last: 7,
    hunger: 17,
    heading: PI
  };
}

function animateTide(b, t) {
  b.bones.forEach((a, i) => {
    a.position.set(i * .73 * sin(t * .94 - i * .4), sin(i * .61 + t) * 3 + i * .22, i * 7.8);
  });
  b.jaw.position.y = -8 - 2 * sin(t * 1.86);
  b.core.scale.setScalar(3.2 + sin(t * 5));
  for (let [o, s] of b.fins) deform(o, (a, j) => [s * (8 + 77 * a), sin(a * 3 - t * 1.3 + j) * a * 19, 12 + 40 * j * (1 - a) + 57 * a * a]);
  for (let [o, s, i] of b.tethers) deform(o, (a, j) => [s * (11 + i * 2 + j * 18 + sin(t * 2 + i + j * 8) * 7) + a * 2, -7 - i * 1.3 + sin(j * 10 + t * 2) * j * 12, j * (126 + i * 13)]);
}

function launch(p, v, evil = false, power = 1) {
  let o = ball(scene, basic(evil ? 0xe13925 : G.color), ...p.toArray(), evil ? 1.2 : .38, evil ? 1.2 : .38, 2.3, 8);
  o.lookAt(p.clone().add(v));
  projectiles.push({
    o,
    v,
    evil,
    power,
    life: 4
  });
}

function tideBrain(dt) {
  let b = boss,
    p = b.o.position,
    t = G.time,
    d = p.distanceTo(G.pos);
  let phase = mode == 5 ? b.hp > 60 ? 1 : b.hp > 30 ? 2 : 3 : mode == 2 ? 1 + floor(t / 21) : zone == 5 ? 3 : min(3, 1 + floor(pct() / G.goal * 2.9 + t / 115));
  if (G.phase !== phase) {
    G.phase = phase;
    fx('roar');
    if (phase > 1 || mode == 5) notify('Hollow Tide   /   ' + ['', 'The Observer', 'The Devourer', 'The Eclipse'][phase]);
  }
  let aim = mode == 2 ? G.pos.clone().addScaledVector(dir(G.yaw), -32) : phase == 1 && mode != 5 ? G.lastLoop || V(164 * sin(t * .12), 59, 148 * cos(t * .12)) : G.pos;
  let angle = toward(p, aim);
  b.heading += clamp(wrap(angle - b.heading), -dt * .68, dt * .68);
  if (mode == 2) {
    p.lerp(aim, dt * 1.1);
    b.heading = G.yaw;
  } else {
    p.addScaledVector(dir(b.heading), dt * (d < 44 && mode == 5 ? 6 : 10 + phase * 4));
    p.y = mix(p.y, aim.y + 10 + 7 * sin(t * .7), dt * .73);
  }
  b.o.rotation.y = -b.heading;
  if ((b.hunger -= dt) < 0) {
    b.hunger = 16 - phase * 2;
    for (let i = 0; i < 8; i++) disk(b.bones[i].getWorldPosition(V()), 8 + phase * 2, 0);
    if (phase == 1 && foes.length < 9) enemy(0, p.clone());
  }
  if (phase > 1 && d < 80) {
    G.vel.addScaledVector(p.clone().sub(G.pos).normalize(), dt * phase * 13);
    if ((b.fire -= dt) < 0) {
      b.fire = 4.2 - phase * .62;
      wave(p, 0x351f3c, 47);
      fx('roar');
      for (let i = -1; i <= 1; i++) launch(p, G.pos.clone().sub(p).normalize().multiplyScalar(42).add(V(i * 4, 0, i * 3)), true);
    }
  }
  if (phase == 3 && mode == 0 && floor(t / 7) > floor((t - dt) / 7)) for (let o of obstacles) if (o.type == 'gate' && dist(o, p) < 82) disk(o.x !== undefined ? V(o.x, 0, o.z) : p, 9, 0);
  if (phase == 3 && Math.random() < dt * .7) {
    U.flash.value = .45;
    fx('storm');
  }
  if (d < 15) {
    hurt(18);
    G.vel.addScaledVector(G.pos.clone().sub(p).normalize(), 40);
  }
}
const names = ['Ink Raven', 'Hollow Kite', 'Floating Leech', 'Porcelain Guardian', 'Ink Serpent', 'Fallen Ancient'];

function enemy(type, pos) {
  let e = type < 2 ? raven(...pos.toArray()) : {
    o: group(scene, ...pos.toArray())
  };
  if (type >= 2) foes.push(e);
  Object.assign(e, {
    type,
    home: pos.clone(),
    timer: Math.random() * 3,
    delay: 0,
    snare: 0,
    speed: [18, 25, 6, 11, 15, 13][type],
    hp: [3, 4, 3, 6, 5, 11][type],
    state: 'patrol',
    phase: random() * tau,
    damage: [0, 0, 0, 0, 0],
    kick: V()
  });
  let o = e.o;
  if (type == 1) {
    o.scale.set(1.6, .7, 1.2);
    stick(o, 0xd1bd89, V(), V(0, 0, 4), .38, .02);
  }
  if (type >= 2) {
    ball(o, type == 3 ? 0xe7dbbf : 0x1c1427, 0, 0, 0, 1.29, 1.2, 1.52);
    for (let i = 0; i < 7; i++) {
      let s = i * tau / 7;
      if (type == 3) stick(o, 0xe6daca, V(), V(sin(s) * 3, cos(s) * 3, 0), .6, .07, 4);else if (type == 2) stick(o, 0x211528, V(sin(s), 0, cos(s)), V(sin(s) * 2, -3, cos(s) * 2), .28, .012, 5);else ball(o, 0x191326, 0, 0, (i + 1) * 1.49, 1 - i * .105, 1 - i * .105, 1.4);
    }
    for (let s of [-1, 1]) ball(o, basic(0xff3a24), s * .5, .2, -1.33, .29, .11, .24);
    if (type == 5) o.scale.setScalar(3);
  }
  return e;
}

function damage(e, n) {
  if (e == boss) {
    // Keep the three health thresholds, but reward hits on the exposed core.
    e.hp = max(0, e.hp - (mode === 5 ? n * .55 : n));
    spray(e.o.position, 0xffb341, 14, 21);
    return;
  }
  if (e.hp <= 0) return;
  e.hp -= n;
  let k = floor(Math.random() * 5);
  e.damage[k] = min(1, e.damage[k] + .51);
  e.delay = .28;
  spray(e.o.position, 0xff9864, 18);
  if (e.hp <= 0) {
    G.score += 100;
    G.energy = min(100, G.energy + 9);
    G.kills = (G.kills || 0) + 1;
    wave(e.o.position, G.color, 6);
    if (G.target == e) G.target = null;
  }
}

function enemyBrain(e, dt) {
  let p = e.o.position,
    t = G.time + e.phase,
    k = e.type,
    d = G.pos.distanceTo(p),
    dest = e.home.clone(),
    s = e.speed * (1 - .24 * (e.damage[0] + e.damage[1]));
  e.timer -= dt;
  e.delay -= dt;
  e.snare -= dt;
  dest.x += sin(t * .54) * 14;
  dest.z += cos(t * .54) * 14;
  e.state = 'patrol';
  if (G.lastLoop && dist(p, G.lastLoop) < 122) {
    e.state = 'investigate';
    dest.copy(G.lastLoop);
  }
  if (k == 2 && G.lastLoop) {
    dest.copy(G.lastLoop);
    dest.y = 12;
    if (e.timer <= 0) {
      disk(p, 7, 0);
      e.timer = 3;
    }
  } else if (d < 95 || mode == 5) {
    e.state = k == 1 ? 'intercept' : 'chase';
    dest.copy(G.pos);
    if (k == 1) dest.addScaledVector(G.vel, .8);
    if (k == 0) dest.x += sin(t) * 6;
    if (k == 3 && dist(e.home, p) > 38) dest.copy(e.home);
    if (k == 4 && d > 47) dest.y = 1.4;
    if (d < 50 && e.timer <= 0) {
      e.state = 'attack';
      e.timer = 5.2 + e.phase * .32;
      if (k != 0) launch(p, G.pos.clone().addScaledVector(G.vel, .33).sub(p).normalize().multiplyScalar(36), true);
    }
    if (d < (k == 5 ? 6 : 3)) {
      if (G.dash || G.shield) damage(e, 4);else hurt(8 + k);
      e.delay = 1.65;
    }
  }
  if (e.delay > 0) {
    e.state = e.delay > .43 ? 'retreat' : 'recover';
    dest = p.clone().sub(dest).add(p);
  }
  e.o.lookAt(dest);
  e.o.rotateY(PI);
  p.addScaledVector(dest.sub(p).normalize(), s * dt * (e.snare > 0 ? .08 : 1));
  p.addScaledVector(e.kick, dt);
  e.kick.multiplyScalar(.95);
  p.y = max(1.4, p.y);
  if (k < 2) for (let i = 0; i < 2; i++) e.o.children[1 + i * 2].rotation.z = (i ? 1 : -1) * (sin(t * 6) * .69 - e.damage[i]);
  if (k >= 4) e.o.children.slice(1, 8).forEach((o, i) => o.position.x = sin(t * 3 - i * .81) * (.34 + i * .21));
}

function encounters(dt) {
  if (boss) tideBrain(dt);
  if (mode != 6 && mode != 3 && mode != 2 && G.time > G.next && foes.length < min(10, 4 + zone + floor(G.time / 30))) {
    enemy(floor(random() * 6), G.pos.clone().addScaledVector(dir(G.yaw + random() - .5), 68));
    G.next = G.time + 8;
  }
  for (let e of foes) enemyBrain(e, dt);
  foes = foes.filter(e => {
    if (e.hp <= 0) {
      dispose(e.o);
      return false;
    }
    return true;
  });
  projectiles = projectiles.filter(a => {
    let p = a.o.position;
    p.addScaledVector(a.v, dt);
    a.life -= dt;
    if (a.evil) {
      if (p.distanceTo(G.pos) < 3.3) {
        hurt(12);
        a.life = 0;
      }
    } else {
      let e = nearest(p, 4.2);
      if (e) {
        damage(e, a.power);
        a.life = 0;
      }
      if (!e && boss && p.distanceTo(boss.o.position) < 18) {
        let exposed = G.phase == 3 && p.distanceTo(boss.core.getWorldPosition(V())) < 11;
        if (exposed || G.phase < 3 || p.distanceTo(boss.o.position) < 9) {
          damage(boss, a.power * (exposed ? 2 : 1));
          a.life = 0;
        }
      }
    }
    if (a.life <= 0) {
      dispose(a.o);
      return false;
    }
    return true;
  });
}
const spells = ['Ink Lance', 'Chromatic Burst', 'Spirit Thread', 'Prism Shield', 'Brushstroke', 'Aurora'],
  cost = [3, 10, 12, 15, 9, 65],
  cool = [.29, 4, 6, 9, 5, 18, 12];

function cast(i) {
  let g = G,
    p = g.pos;
  if (stage != 'play' || g.cd[i] > 0) return;
  if (i > 1 && i < 6 && mode !== 5 && save.open < i - 1) {
    notify('Restore ' + zones[i - 2] + ' to unlock ' + spells[i]);
    return;
  }
  if (i < 6) {
    let res = i == 5 ? 'energy' : 'ink';
    if (g[res] < cost[i]) {
      notify('Needs ' + cost[i] + ' ' + res);
      return;
    }
    g[res] -= cost[i];
  }
  g.cd[i] = cool[i];
  fx(i === 6 ? 'call' : 'spell', i);
  let near = foes.filter(e => e.o.position.distanceTo(p) < 44);
  if (i === 0) {
    let target = g.target || nearest(p, 80) || (boss && boss.o.position.distanceTo(p) < 190 ? boss : null);
    let v = target ? target.o.position.clone().sub(p).normalize() : dir(g.yaw, g.pitch);
    launch(p, v.multiplyScalar(120), false, 2);
  } else if (i == 1 || i == 5 || i == 6 && save.mount == 5) {
    let r = i == 1 ? 36 : i == 5 ? 69 : 73;
    wave(p, g.color, r);
    for (let e of foes) if (p.distanceTo(e.o.position) < r) {
      damage(e, i == 1 ? 3 : 8);
      e.kick = e.o.position.clone().sub(p).normalize().multiplyScalar(56);
    }
    if (boss && p.distanceTo(boss.o.position) < r + 14) damage(boss, i == 5 ? 16 : 5);
    if (i == 5) {
      let a = disk(p, 48 + save.up[6] * 6);
      g.score += a.fresh;
      fx('restore');
      spray(p, g.color, 180, 25);
    }
  } else if (i == 2) {
    let last = hero;
    for (let e of near) {
      e.snare = 4;
      let prev = last;
      last = e.o;
      let o = line3([p, e.o.position], 0xffc466, .35);
      effects.push({
        o,
        life: 4,
        step: () => drawStrip(o, [prev.position, e.o.position], .54)
      });
    }
    wave(p, 0xffd961, 40);
  } else if (i == 3 || i == 6 && save.mount == 0) {
    g.shield = 4.8;
    let o = ball(scene, basic(g.color, {
      wireframe: true,
      transparent: true,
      opacity: .13
    }), ...p.toArray(), 7, 4, 6, 24);
    effects.push({
      o,
      life: 4.8,
      step: () => {
        o.position.copy(g.pos);
        o.scale.y = 4 + sin(clock * 24) * g.shock * 3;
      }
    });
  } else {
    g.dash = i == 6 ? .98 : .52;
    wave(p, g.color, 11);
    if (i == 6) {
      if (save.mount == 2) {
        near.forEach(e => damage(e, 6));
        g.vel.y += 34;
      }
      if (save.mount == 3) {
        g.ink = g.maxInk;
        g.boost = 100;
      }
      if (save.mount == 4) repair(28);
    }
  }
}

function repair(n) {
  G.hp = min(100, G.hp + n);
  if (G.damage.some(v => v > 0) && !G.heal) {
    for (let s of [-1, 1]) {
      let path = range(9, i => V(s * (.3 + i * .61), .47 + .09 * sin(i * 3), sin(i * .68) * .54));
      let thread = curve(hero, basic(0xffd973), path, .039);
      effects.push({
        o: thread,
        life: 1.2,
        step: (o, t) => {
          o.scale.x = ease(t * 2.2);
          o.position.y = .15 * sin(t * PI);
        }
      });
    }
  }
  G.damage = G.damage.map(v => max(0, v - n * .021));
  G.heal = 1;
}

function absorb(dt) {
  for (let a of pools) if (a.wait <= 0 && a.o.position.distanceTo(G.pos) < 29) {
    a.wait = mode === 5 ? Infinity : 22;
    repair(26);
    G.ink = G.maxInk;
    G.energy = min(100, G.energy + 25);
    fx('restore');
    spray(G.pos, 0xffcd53, 50);
  }
  if (owners[cell(G.pos.x, G.pos.z)] == 1) {
    repair(dt * (3 + save.up[3]));
    G.energy = min(100, G.energy + dt * 4);
  }
}
