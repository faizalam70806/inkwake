// Opening sequence, inputs and frame scheduling.

function title() {
  drop.visible = false;
  world.position.y = 0;
  stage = 'home';
  $('intro').hidden = true;
  $('home').hidden = false;
  world.visible = true;
  hero.visible = true;
  U.intro.value = 0;
  cam.fov = 47;
  cam.updateProjectionMatrix();
}

function tableau() {
  let s = clamp(W / H / 1.73, .41, 1.27);
  cam.position.set(0, 52, 142);
  cam.rotation.set(-.115, 0, 0);
  hero.position.set(4.21, 52 - 3.3 / s + .26 * sin(clock * 1.41), 142 - 17.6 / s);
  hero.rotation.set(.28, -.49, .29 + .055 * sin(clock * .83), 'YXZ');
  rider(clock);
  trails(true);
}

function scenery(dt) {
  if (boss && (boss.o.position.distanceTo(cam.position) < 152 || frames % 3 == 0)) animateTide(boss, clock);
  U.riderAt.value.copy(hero.position);
  U.time.value = stage == 'intro' ? introTime : clock;
  sky.position.copy(cam.position);
  birds.forEach((o, i) => {
    o.position.x += dt * (2 + i % 3);
    if (o.position.x > 95) o.position.x = -95;
    o.children.forEach((b, j) => {
      b.rotation.z = (j ? 1 : -1) * (-1.38 + .48 * sin(clock * 4 + i));
    });
  });
}
const drop = ball(scene, basic(0x101620), 0, 7, 120, .23, .39, .23);
let realIntro = 0,
  introTime = 0,
  emerged = false;

function opening(dt) {
  introTime += max(dt, clamp(realIntro, 0, .38));
  let t = introTime;
  if (t >= 5.9) {
    title();
    return;
  }
  U.intro.value = 1 - ease((t - 2.47) / 1.93);
  sky.visible = true;
  drop.visible = t < .82;
  drop.position.y = 6 - t * t * 8.8;
  world.visible = t > 2.86;
  world.position.y = -35 * U.intro.value;
  hero.visible = t > 1.51;
  let a = ease((t - 1.55) / 2.38),
    b = ease((t - 2.7) / 3.2);
  cam.position.set(4 * sin(a * PI), mix(4.7 + 6 * a, 52, b), mix(130 + a * 8, 142, b));
  hero.position.set(4.21 * b, mix(-4 + 12 * a, 48.7, b), 120 + b * 4.4);
  hero.rotation.set(.55 * a - .27 * b, -.49 * b, .29 * b, 'YXZ');
  cam.lookAt(V(0, mix(1.3 + 6 * a, 49.45, b), 120));
  cam.fov = 47;
  cam.updateProjectionMatrix();
  if (!emerged && t > 2.3) {
    spray(V(0, .5, 120), 0x171e24, 1650, 13);
    fx('splash');
    emerged = true;
  }
  rider(t, 0, [0, 0, 0, 0, 0], 0, 1 - a, max(0, 14 - (t - 2.64) * 13));
  trails(true);
  plumes.forEach(o => o.visible = t > 4.41);
}

function mute() {
  opt.muted = !opt.muted;
  persist();
  $('audio').innerHTML = icon(opt.muted ? 8 : 6);
  soundscape();
}
$('skip').onclick = title;
$('audio').onclick = mute;
$('expand').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();else await document.documentElement.requestFullscreen();
  } catch {
    notify('Full screen unavailable');
  }
};
$('guide').onclick = guide;
$('credits').onclick = () => panel('Credits', () => '<p>INKWAKE — THE LAST COLOUR</p><h2>An original Ryvex production</h2><p>Built with Three.js r128, WebGL 2 and Web Audio. Typeset in Liberation Serif and Gabarito. Open-source licences are embedded in this file.</p>' + go('Replay introduction', () => {
  closePanel();
  introTime = clock = 0;
  emerged = false;
  stage = 'intro';
  $('home').hidden = true;
  $('intro').hidden = false;
  mount();
}), closePanel);

function interact() {
  idle = 0;
  if (stage == 'attract') home();
  soundStart();
}
window.addEventListener('pointerdown', interact, true);
window.onkeydown = e => {
  interact();
  if (e.target.matches('input,select') && e.code != 'Escape') return;
  let k = e.code;
  if (e.repeat) return;
  if (stage == 'intro') {
    e.preventDefault();
    title();
    return;
  }
  if (k == 'KeyM') {
    mute();
    return;
  }
  if (stage == 'replay') {
    stopReplay();
    return;
  }
  if (stage == 'photo' && k == 'Escape') {
    pausePanel();
    return;
  }
  if (k == 'Escape' && backAction) {
    backAction();
    return;
  }
  if (stage == 'paused' && ['Escape', 'KeyP'].includes(k)) {
    resume();
    return;
  }
  if (stage == 'home' && $('over').hidden) {
    let a = [...$('links').children].filter(o => !o.disabled),
      i = a.indexOf(document.querySelector('nav .sel'));
    if (k == 'ArrowDown' || k == 'ArrowUp') {
      e.preventDefault();
      a[(i + (k == 'ArrowDown' ? 1 : -1) + a.length) % a.length].focus();
    }
    if (k == 'Enter' && !e.target.matches('button')) a[i]?.click();
    return;
  }
  if (stage != 'play') return;
  if (k.startsWith('Control') || k == 'Space' || e.ctrlKey) e.preventDefault();
  keys[k] = true;
  if (k == 'KeyA' || k == 'KeyD') stickX = 0;
  if (k == 'Space' || k.startsWith('Control')) stickY = 0;
  if (k == 'KeyI') keys.draw = true;
  if (k == 'KeyP' || k == 'Escape') pause();
  if (k == 'KeyH') { hidden = !hidden; touchUI(); }
  if (k == 'KeyC') cameraMode = (cameraMode + 1) % 4;
  if (k == 'KeyV') cameraMode = cameraMode === 3 ? 0 : 3;
  if (k == 'KeyR') levelFlight();
  if (k == 'KeyF') toggleTarget();
  if (k == 'KeyQ') cast(6);
  if (/^Digit[1-6]$/.test(k)) cast(+k[5] - 1);
};
window.onkeyup = e => {
  keys[e.code] = false;
  if (e.code == 'KeyI') keys.draw = !!keys.pointerInk;
};
function levelFlight() {
  G.pitch = G.roll = G.turnRate = stickX = stickY = 0;
  G.vel.copy(dir(G.yaw)).multiplyScalar(21);
}
function toggleTarget() {
  G.target = G.target ? null : mode === 5 ? boss : nearest(G.pos, 122) || boss;
  notify(G.target ? (G.target === boss ? 'Hollow Tide' : names[G.target.type]) + '  •  Locked' : 'Free aim');
}
view.onclick = () => { if (stage == 'replay') stopReplay(); };
view.onpointerdown = e => {
  if (e.pointerType == 'touch') return;
  if (stage == 'play') {
    if (e.button == 2) cast(1);
    else if (e.button === 0) {
      view.setPointerCapture(e.pointerId);
      keys.pointerInk = keys.draw = true;
    }
  }
};
view.onlostpointercapture = e => {
  if (e.pointerType == 'touch') return;
  keys.pointerInk = false;
  keys.draw = !!keys.KeyI;
};
window.oncontextmenu = e => e.preventDefault();
window.addEventListener('pointermove', e => {
  idle = 0;
  if (stage == 'play' && e.pointerType == 'mouse' && !opt.simple) {
    let axis = t => clamp(Math.sign(t) * max(0, abs(t) - .12) * 1.4 * opt.sensitivity, -1, 1);
    stickX = axis(2 * e.clientX / W - 1);
    stickY = axis(2 * e.clientY / H - 1);
    mouseAt = clock;
  }
});
window.onblur = () => {
  if (stage === 'photo') pausePanel();
  else pause();
};
document.onvisibilitychange = () => {
  if (document.hidden) pause();
};

function climate(dt) {
  let g = G,
    live = stage != 'intro' && stage != 'home';
  let dark = day ? day == 3 ? 1 : 0 : [0, .94, .13, .21, .56, .49][zone];
  U.night.value = dark;
  U.dusk.value = day == 2 ? 1 : 0;
  U.flash.value = max(0, U.flash.value - dt * 1.57);
  U.tint.value = live ? clamp(pct() / g.goal) : 0;
  U.storm.value = mix(U.storm.value, live && g.phase == 3 || weather == 2 ? 1 : 0, dt * 3);
  scene.fog.color.copy(U.paper.value).lerp(C(0x17213a), dark);
  if (live && stage != 'paused' && stage != 'result') {
    let p = g.pos;
    if (zone == 4 || weather > 0 || save.wear[3] || keys.draw || g.speed > 39) {
      let snow = zone == 4 || weather == 3;
      for (let j = 0; j < (snow ? 8 : 2); j++) spray(p.clone().addScaledVector(dir(g.yaw), Math.random() * 32).add(V(Math.random() * 41 - 20, Math.random() * 18 - 3, Math.random() * 41 - 20)), snow ? 0xffffff : weather == 1 ? 0xffaabc : g.color, 1, 3);
    }
    if (keys.draw && p.y < 3.6 && Math.random() < .14) fx('splash');
    if (g.heal > 0 && Math.random() < .5) spray(p, 0xffc953, 2, 6);
  }
}
let last = performance.now(),
  avg = .018,
  frames = 0;

function frame(now) {
  let real = (now - last) * .001,
    dt = clamp(real, 0, .1);
  last = now;
  realIntro = real;
  idle += dt;
  $('paper').hidden = stage !== 'home' && stage !== 'intro';
  if (stage == 'paused' || stage == 'result') {
    drawHUD();
    soundscape();
    requestAnimationFrame(frame);
    return;
  }
  if (stage == 'photo') dt *= .1;
  clock += dt;
  if (stage == 'intro') opening(dt);
  if (stage == 'home') {
    tableau();
    if (opt.attract && idle > 44 && $('over').hidden) {
      start(6, 0);
      stage = 'attract';
      touchUI();
      keys.draw = keys.KeyD = true;
    }
  } else if (stage == 'play' || stage == 'attract' || stage == 'photo') {
    const attracting = stage === 'attract';
    if (stage == 'photo') stage = 'play';
    let photo = screen == 'Photo' && !$('over').hidden;
    if (stage == 'attract') {
      if (idle > 65) {
        home();
      } else stage = 'play';
    }
    if (stage == 'play') {
      if (!mobile && !opt.simple && clock - mouseAt > 1.14) {
        stickX *= exp(-dt * 4);
        stickY *= exp(-dt * 4);
      }
      if (keys.Digit1) cast(0);
      accum += dt;
      while (accum >= 1 / 60 && stage == 'play') {
        tick(1 / 60);
        accum -= 1 / 60;
      }
      if (photo && stage == 'play') stage = 'photo';
      if (attracting && stage === 'play') stage = 'attract';
      updateView(dt);
    }
  } else if (stage == 'replay') {
    replay.t += dt * 10;
    if (replay.t >= record.length) stopReplay();else {
      const positions = record[floor(replay.t)][7];
      for (const enemy of [...foes, boss]) {
        if (!enemy) continue;
        const pose = positions.get(enemy.o.id);
        enemy.o.visible = !!pose;
        if (pose) enemy.o.position.fromArray(pose);
      }
      updateView(dt);
    }
  }
  scenery(dt);
  climate(dt);
  visuals(dt);
  soundscape();
  drawHUD();
  renderer.render(scene, cam);
  avg = mix(avg, min(.15, real), .05);
  if (++frames % 60 === 0 && !rec && stage == 'play') {
    let prev = scale;
    scale = clamp(scale + (avg > .028 ? -.1 : avg < .017 ? .05 : 0), .6, 1);
    if (prev !== scale) resolution();
  }
  requestAnimationFrame(frame);
}
landscape();
mount();
requestAnimationFrame(frame);
