// Rules, seeded races, objective checks and progression.
let ghostBody = null,
  finishTime = 0,
  whale = null,
  challenge = false;

function setupMode() {
  finishTime = 0;
  ghostBody = whale = null;
  race = [];
  track = [];
  let rand = rnd(seed);
  if (mode == 0 || mode == 2 || mode == 5) boss = tide();
  if (mode == 0 || mode == 1 || mode == 4 || mode == 5) {
    if (zone === 0 && mode === 0) enemy(0, V(0, 49, 5));else for (let i = 0; i < min(6, zone + 2); i++) enemy(i, V(i * 20 - 50, i * 6 + 24, -54));
    G.next = 15;
  }
  for (let i = 0; i < (mode == 5 ? 3 : 17); i++) {
    let p = V(sin(i * 2.4) * (26 + i * 8), 40 + sin(i) * 20, 75 - i * 16);
    let o = group(scene, ...p.toArray());
    ball(o, basic(0xffb638), 0, 0, 0, .78);
    for (let k = 0; k < 2; k++) mesh(o, new T.TorusGeometry(1.45, .048, 6, 28), basic(0xffdf6d)).rotation.y = k * 1.57;
    pools.push({
      o,
      wait: 0
    });
  }
  G.gate = 0;
  if (mode == 3) {
    for (let j = 0; j < 18; j++) {
      let a = j * tau / 18,
        x = sin(a) * 104 + (rand() - .5) * 22,
        z = cos(a) * 136 - 31,
        y = 36 + rand() * 21;
      for (let o of obstacles) if (hypot(x - o.x, z - o.z) < o.r + 13) y = max(y, o.h + 12);
      let p = V(x, min(146, y), z);
      if (!j) p.set(0, G.pos.y, 85);
      track.push(p);
    }
    track.forEach((p, j) => {
      let o = mesh(scene, new T.TorusGeometry(8, .34, 7, 54), basic(0x505664, {
        transparent: true
      }));
      o.position.copy(p);
      o.lookAt(track[(j + 1) % 18]);
      if (!j) o.rotation.set(0, 0, 0);
      hoops.push({
        o
      });
    });
    G.gateFrom = G.pos.clone();
    ghost = save.ghosts[bestKey()] || [];
    if (ghost.length) {
      ghostBody = group(scene);
      actors.push({
        o: ghostBody
      });
      for (let s of [-1, 1]) stick(ghostBody, basic(0xa14529, {
        transparent: true,
        opacity: .58
      }), V(0, 0, -.8), V(s * 5, 0, 1), .98, .06, 4);
    }
  }
  if (mode == 4) {
    for (let i = 0; i < 5; i++) {
      let o = group(scene),
        color = palette[i + 2];
      for (let s of [-1, 1]) stick(o, basic(color), V(0, 0, -1), V(s * 5, 1.6, .62), 1.04, .02, 4);
      ball(o, 0x161421, 0, .65, 0, .4, .64, .48);
      actors.push({
        o,
        id: i + 2,
        p: V(sin(i * 1.25) * 132, 39, cos(i * 1.25) * 132),
        r: 19 + i * 2,
        theta: 0
      });
    }
  }
  if (mode == 2) {
    for (let i = 0; i < 11; i++) {
      let o = group(scene, (i % 2 ? 1 : -1) * 44, 41, 153 - 32 * i);
      for (let j = 0; j < 7; j++) ball(o, 0x29292c, (random() - .5) * 24, (random() - .5) * 46, 0, 11, 22, 9, 5);
      actors.push({
        o,
        s: i % 2 ? 1 : -1
      });
    }
  }
  if (zone == 5 || mode == 6 && zone == 1) {
    let o = group(scene, 0, -50, 0);
    whale = {
      o,
      fly: beast(o, 5, 0xb1eeff)
    };
    o.scale.setScalar(12);
    actors.push(whale);
  }
}

function modeTick(dt, prev) {
  if (stage != 'play') return;
  let t = G.time,
    p = G.pos;
  for (let a of pools) {
    a.wait -= dt;
    a.o.visible = a.wait <= 0;
    a.o.rotation.y += dt;
    a.o.rotation.x += .5 * dt;
  }
  if (whale) {
    whale.fly(t, 0, G.damage, 0);
    if (finishTime) {
      whale.o.position.y += dt * 21;
      if (t > finishTime) end(true);
      return;
    } else whale.o.position.set(135 * cos(.096 * t), 78, -135 * sin(.096 * t));
  }
  if (floor(t) != floor(prev)) points.forEach((q, j) => {
    if (p.distanceTo(q) < 33 && !save.relics.includes(zone + '-' + j)) {
      save.relics.push(zone + '-' + j);
      notify('Shrine discovered  •  ' + (j + 1));
      save.stars++;
      persist();
    }
  });
  if (mode == 0 && zone < 5 && finishTime) {
    if (t >= finishTime) end(true);
    return;
  }
  if (mode == 0 && pct() >= G.goal && G.loops >= G.loopGoal) {
    if (zone === 5) {
      finishTime = t + 6;
      G.inv = 8;
      whale.o.position.copy(p).addScaledVector(dir(G.yaw), 72);
      whale.o.position.y = -15;
      whale.o.rotation.set(.53, -G.yaw - .88, 0);
      fx('restore');
      notify('The guardian remembers its song.');
      boss.o.visible = false;
    } else {
      finishTime = t + 2.6;
      G.inv = 3;
      notify('Colour returns  •  ' + pct().toFixed(2) + '% restored');
    }
  }
  if (mode == 1 && t >= 120) end(G.score > 0);
  if (mode == 2) {
    G.score = floor(t * 100) + G.loops * 200;
    for (let {
      o,
      s
    } of actors) {
      let d = p.z - o.position.z;
      o.position.x = s * (46 - clamp((36 - d) / 41) * 29);
      o.rotation.z = s * .43 * clamp((40 - d) / 42);
      if (abs(d) < 9 && abs(p.x - o.position.x) < 16 && p.y < 78) hurt(18);
    }
    if (t >= 60) end(true);
  }
  if (mode == 3) {
    if (floor(t * 5) != floor(prev * 5)) race.push(p.toArray().map(a => +a.toFixed(1)));
    if (ghostBody && ghost.length) ghostBody.position.fromArray(ghost[min(ghost.length - 1, floor(t * 5))]);
    hoops.forEach(({
      o
    }, j) => {
      o.material.color.set(j == G.gate ? 0xff5924 : 0x335765);
      o.visible = j >= G.gate;
      o.material.opacity = j == G.gate ? 1 : .52;
      o.position.y = track[j].y + sin(t * 1.51 + j) * (j ? 3 : 0);
    });
    let o = hoops[G.gate].o;
    // Intersect the swept flight path with the moving gate's plane.
    const normal = V(0, 0, 1).applyQuaternion(o.quaternion);
    const from = G.gateFrom.clone().sub(track[G.gate]);
    if (G.gate) from.y -= 3 * sin(prev * 1.51 + G.gate);
    const to = p.clone().sub(o.position);
    const a = from.dot(normal), b = to.dot(normal);
    G.gateFrom.copy(p);
    if (a * b <= 0 && abs(a - b) > 1e-7 && from.lerp(to, a / (a - b)).length() <= 8) {
      G.gate++;
      G.score += 250;
      G.boost = 100;
      G.vel.multiplyScalar(1.28);
      fx('restore');
      if (G.gate == 18) {
        G.score += floor((180 - t) * 50);
        end(true);
        return;
      }
    }
    if (t >= 180) end(false);
  }
  if (mode == 4) {
    for (let a of actors) {
      a.theta += dt * (.69 + a.id * .057);
      a.o.position.copy(a.p).addScaledVector(dir(a.theta), a.r);
      a.o.rotation.y = -a.theta - PI / 2;
      if (a.theta >= tau) {
        a.theta = 0;
        disk(a.p, a.r, a.id);
        a.p.lerp(G.lastLoop || p, .23);
        a.p.addScaledVector(dir(random() * tau), 49);
        a.p.x = clamp(a.p.x, -168, 168);
        a.p.z = clamp(a.p.z, -168, 168);
      }
    }
    if (t >= 180) {
      G.score = G.area[1] * 4;
      end(G.area[1] > max(...G.area.slice(2)));
    }
  }
  if (mode == 5 && boss.hp <= 0) {
    G.score += max(100, Math.round(18000 - 50 * t));
    end(true);
  }
}
const bestKey = () => mode + '-' + zone + (mode == 3 ? '-' + seed : '');

function end(won) {
  if (stage != 'play') return;
  stage = 'result';
  G.won = won;
  keys = {};
  if (document.pointerLockElement) document.exitPointerLock();
  let k = bestKey(),
    best = save.bests[k] || 0;
  if (mode == 6) G.score = G.area[1] * 4;
  if (won && mode === 0) {
    save.open = max(save.open, zone + 1);
    save.run = zone < zones.length - 1 ? { next: true, zone: zone + 1 } : null;
  }
  save.area[zone] = max(pct(), save.area[zone]);
  if (won && (!best || (mode == 3 ? G.time < best : G.score > best))) {
    save.bests[k] = mode == 3 ? +G.time.toFixed(2) : G.score;
    if (mode == 3) {
      save.ghosts[k] = race;
      let all = Object.keys(save.ghosts);
      if (all.length > 35) delete save.ghosts[all[0]];
    }
  }
  let achievement = (cond, name) => {
    if (cond && !save.ach.includes(name)) save.ach.push(name);
  };
  achievement(G.loops, 'First colour');
  achievement(G.combo >= 3, 'Threefold');
  achievement(G.kills >= 3, 'Raven keeper');
  achievement(mode == 3 && won, 'Windwalker');
  achievement(mode == 5 && won, 'Tide breaker');
  achievement(save.open == 6, 'All colours return');
  G.earned = (won && mode != 6 ? 4 : 0) + min(6, floor(G.score / 1100));
  save.stars += G.earned;
  persist();
  fx(won ? 'restore' : 'hit');
  touchUI();
  results();
}
