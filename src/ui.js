// Title brushwork, menu screens, HUD and touch surfaces.

function calligraphy() {
  let g = $('logo').getContext('2d'),
    r = rnd(31);
  function stroke(x, y, X, Y, w, end = w * .18, n = 140) {
    let l = hypot(X - x, Y - y),
      a = (Y - y) / l,
      b = (x - X) / l;
    for (let j = 0; j < n; j++) {
      let f = r() - .5,
        q = f * w,
        m = f * end,
        v = r() * .081,
        h = r() * .086;
      g.globalAlpha = .35 + .65 * r();
      g.lineWidth = r() * 3 + 1.1;
      g.beginPath();
      g.moveTo(x + q * a + (X - x) * v, y + q * b + (Y - y) * v);
      g.quadraticCurveTo((x + X) * .5 + a * (q + m) * .76, (y + Y) * .5 + b * (q + m) * .76, X + m * a + (x - X) * h, Y + m * b + (y - Y) * h);
      g.stroke();
    }
  }
  g.strokeStyle = g.fillStyle = '#11191a';
  let letters = [[[91, 65, 195, 42, 27, 5], [162, 55, 92, 275, 53, 35], [44, 280, 178, 238, 26, 4]], [[196, 280, 264, 60, 29, 10], [243, 78, 340, 253, 53, 21], [336, 275, 415, 26, 15, 39]], [[467, 51, 393, 285, 54, 23], [593, 42, 437, 171, 42, 10], [445, 147, 617, 320, 46, 1]], [[608, 62, 636, 265, 50, 22], [636, 265, 745, 92, 19, 23], [736, 95, 761, 257, 49, 16], [750, 277, 911, 19, 17, 38]], [[865, 277, 1005, 63, 36, 15], [994, 79, 1021, 276, 51, 19], [875, 210, 1072, 159, 23, 5]], [[1133, 50, 1051, 268, 47, 23], [1255, 50, 1092, 167, 41, 7], [1106, 146, 1258, 287, 44, 0]], [[1291, 65, 1216, 249, 50, 18], [1262, 92, 1429, 49, 37, 4], [1252, 164, 1381, 122, 22, 3], [1203, 254, 1414, 202, 41, 4]]];
  for (let letter of letters) for (let a of letter) stroke(...a);
  for (let i = 0; i < 295; i++) {
    let x = r() * 1390 + 30,
      y = r() * 315 + 10;
    if (i % 3 == 0 && x > 175 && x < 1200) continue;
    g.beginPath();
    g.arc(x, y, r() ** 6 * 6.7 + .35, 0, tau);
    g.fill();
  }
  let c = document.createElement('canvas');
  c.width = 800;
  c.height = 124;
  g = c.getContext('2d');
  g.strokeStyle = '#142123';
  for (let i = 0; i < 330; i++) {
    let y = r() * 105 + 9;
    g.globalAlpha = .45 + r() * .55;
    g.lineWidth = r() * 4 + .4;
    g.beginPath();
    g.moveTo(14 + r() ** 2 * 56, y + 4);
    g.quadraticCurveTo(405, y - 6, 790 - r() ** .6 * 135, y + 2 * sin(y));
    g.stroke();
  }
  document.body.style.setProperty('--swash', 'url(' + c.toDataURL() + ')');
}
const paths = ['M3 21 11 3l10 18-10-5z M11 3v13', 'M3 12a9 9 0 1 0 3-7L3 9m0-6v6h6m3-2v6l4 2', 'M2 7q4-2 10 4 6-6 10-4l-5 7-5 4-5-4Z M12 11v7', 'M12 2 21 12 12 22 3 12Z M12 7l4 5-4 5-4-5Z', 'M2 8q5-1 10-5 5 4 10 5l-3 10-5-3-2 6-2-6-5 3Z M6 10l3 2m9-2-3 2', 'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zM13 14h4v6h-4z', 'M4 9h4l5-5v16l-5-5H4z M16 8q4 4 0 8m3-11q6 7 0 14', 'M9 4H4v5m11-5h5v5m0 6v5h-5m-6 0H4v-5', 'M4 9h4l5-5v16l-5-5H4z M16 9l6 6m0-6-6 6'];

function icon(i) {
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[i] + '"/></svg>';
}

function links() {
  $('links').innerHTML = ['Begin Journey', 'Continue', 'Free Flight', 'Trials', 'Creatures', 'Settings'].map((s, i) => '<button ' + (i == 0 ? 'class="sel"' : i == 1 && !save.run ? 'disabled' : '') + '>' + icon(i) + s + '</button>').join('');
  [...$('links').children].forEach((o, i) => {
    o.onpointerenter = o.onfocus = () => {
      if (o.disabled) return;
      document.querySelector('nav .sel')?.classList.remove('sel');
      o.classList.add('sel');
    };
    o.onclick = () => menuAction(i);
  });
  $('expand').innerHTML = icon(7);
  $('audio').innerHTML = icon(opt.muted ? 8 : 6);
}
calligraphy();
links();
let actions = [],
  backAction = null,
  chosen = 0,
  selectedMode = 0,
  preview = null,
  screen = '',
  mouseAt = 0,
  idle = 0;
const act = (t, fn, cl = '', disabled = false) => '<button class="' + cl + '" data-a="' + (actions.push(fn) - 1) + '" ' + (disabled ? 'disabled' : '') + '>' + t + '</button>',
  row = (a, b, fn, no = false) => act('<strong>' + a + '</strong><span>' + b + '</span>', fn, 'row', no),
  go = (a, fn) => act(a, fn, 'action');

function panel(title, content, back, subtitle = 'INKWAKE   /   AOKIRA') {
  $('notice').textContent = '';
  actions = [];
  screen = title;
  backAction = back;
  let html = content();
  $('over').className = title == 'Photo' ? 'photo' : '';
  $('over').innerHTML = '<section class="panel">' + (title == 'Photo' ? '' : '<small>' + subtitle + '</small><h1>' + title + '</h1>') + html + (back ? '<footer>' + act('‹  Back', back, 'back') + '</footer>' : '') + '</section>';
  $('over').hidden = false;
  $('over').querySelectorAll('button').forEach(b => b.onclick = () => {
    fx('click');
    actions[b.dataset.a]();
  });
  $('over').querySelectorAll('input,select').forEach(b => b.oninput = () => {
    if (!b.dataset.k) return;
    opt[b.dataset.k] = b.type == 'checkbox' ? b.checked : +b.value;
    if (b.dataset.k === 'quality') {
      scale = 1;
      resize();
    }
    persist();
  });
}

function closePanel() {
  if (preview) {
    cancelAnimationFrame(preview);
    preview = null;
  }
  screen = '';
  $('over').hidden = true;
  backAction = null;
  idle = 0;
}

function menuAction(i) {
  if (i == 0) {
    if (save.run) panel('Start again?', () => '<p>This replaces your current journey checkpoint. Your unlocks and records stay with you.</p>' + go('New journey', () => choose(0, 0)), closePanel);else choose(0, 0);
  }
  if (i == 1 && save.run) {
    day = weather = 0;
    start(0, save.run.zone, true);
  }
  if (i == 2) regions(6);
  if (i == 3) trials();
  if (i == 4) creatures();
  if (i == 5) settings();
}

function choose(m, z) {
  selectedMode = m;
  chosen = z;
  closePanel();
  if (m != 6) day = weather = 0;
  start(m, z);
}
function objective(m) {
  if (touchMode() && m == 0) return 'Hold Ink and steer in a circle. Cross your own trail to restore the land.';
  if (touchMode() && m == 5) return 'Break all three phases. Tap Lock and hold Fire to launch ink lances.';
  return objectives[m];
}
const objectives = ['Hold left click or I and turn a full circle. Cross your own trail to restore the land.', 'Paint new ground in two minutes. Chain loops within 12 seconds.', 'Outrun the Tide for one minute. Dodge the falling pillars.', 'Pass all 18 gates in order within three minutes. Follow the orange marker.', 'Own more land than any of five rivals after three minutes.', 'Break the three phases. Lock with F and hold 1 to fire ink lances.', 'Fly at your own pace. End the session through Pause.'];

function trials() {
  panel('Trials', () => [1, 2, 3, 4, 5].map(i => row(modes[i], ['', '120 s', '60 s', '18 gates', '180 s', '3 phases'][i], () => regions(i))).join('') + row('Daily flight', new Date().toISOString().slice(0, 10), () => {
    seed = +new Date().toISOString().slice(0, 10).replaceAll('-', '');
    choose(3, 0);
  }) + '<footer><input type="text" id="code" placeholder="0-000009" maxlength="11">' + act('Fly a code', () => {
    let a = $('code').value.trim().match(/^([0-5])-(\d{1,9})$/);
    if (a) {
      seed = +a[2];
      choose(3, +a[1]);
    } else notify('Use a route code like 0-000009');
  }) + '</footer>', closePanel);
}

function regions(m) {
  panel(modes[m], () => '<p>' + objective(m) + '</p>' + zones.map((z, j) => row(z, j > save.open ? 'Locked' : save.area[j].toFixed(1) + '% restored', () => {
    if (m == 3) seed = 9;
    m == 6 ? skyMenu(j) : choose(m, j);
  }, j > save.open)).join(''), m == 6 ? closePanel : trials, 'Select a region');
}

function skyMenu(j) {
  panel(zones[j], () => row('Weather', ['Clear', 'Petals', 'Storm', 'Snow'][weather], () => {
    weather = (weather + 1) % 4;
    skyMenu(j);
  }) + row('Sky', ['Regional', 'Day', 'Sunset', 'Moonlight'][day], () => {
    day = (day + 1) % 4;
    skyMenu(j);
  }) + go('Take flight', () => choose(6, j)), () => regions(6), 'Free flight');
}
const specials = ['Warding veil', 'Petal dash', 'Lightning dive', 'Second wind', 'Ember surge', 'Lunar pulse'];

function creatures() {
  panel('Celestial creatures', () => species.map((s, i) => row(s + ' <span> ' + titles[i] + '</span>', i > save.open ? 'Locked' : save.mount == i ? 'Selected' : specials[i], () => {
    save.mount = i;
    persist();
    mount(i);
    creatures();
  }, i > save.open)).join('') + '<p>' + specials[save.mount] + '  /  ' + ['Balanced gliding and a protective shell.', 'Fast acceleration. Paint the path of a dash.', 'Steep climbs and a dash that strikes nearby foes.', 'Tight turns. Refill ink and stamina in a dash.', 'Fast bursts. Heal in a dash and revive once per flight.', 'Slow and heavy. Push enemies away with a great wave.'][save.mount] + '</p><footer>' + act('Upgrades', () => upgrades(creatures)) + act('Appearance', wardrobe) + act('Journal', journal) + '</footer>', closePanel);
}

function wardrobe() {
  panel('Appearance', () => ['Mask', 'Scarf', 'Ink colour', 'Trail', 'Armour', 'Wing pattern'].map((s, i) => {
    let list = [['Porcelain', 'Amber'], ['Vermilion', 'Ochre'], ['Native', ...species.slice(1)], ['Silk', 'Stardust'], ['Leather', 'Gold'], ['Current', 'Ripple']][i];
    let n = save.wear[i];
    return row(s, save.open < 1 ? 'Finish Paper Valley' : list[n], () => {
      save.wear[i] = (n + 1) % min(list.length, save.open + 1);
      persist();
      mount(save.mount);
      wardrobe();
    }, !save.open);
  }).join(''), creatures);
}

function journal() {
  panel('Flight journal', () => '<p>' + save.relics.length + ' shrines discovered  ·  ' + save.stars + ' pearls</p><h2>Achievements</h2><p>' + (save.ach.join('  /  ') || 'Complete a flight to earn your first mark.') + '</p><h2>Personal bests</h2>' + Object.entries(save.bests).map(([a, b]) => {
    let [m, z, s] = a.split('-');
    return '<p>' + modes[m] + '  ·  ' + zones[z] + (s ? '  /  ' + s : '') + '   —   ' + b + (m == 3 ? ' s' : '') + '</p>';
  }).join(''), creatures);
}

function upgrades(back) {
  panel('Upgrades', () => '<p>Spend pearls on permanent upgrades. Earn them by discovering shrines and finishing flights.</p>' + ['Speed', 'Turning', 'Ink capacity', 'Recovery', 'Boost efficiency', 'Defence', 'Restoration radius'].map((n, i) => {
    let u = save.up[i],
      cost = u + 2;
    return row(n + '  ' + u + '/3', u == 3 ? 'Mastered' : cost + ' pearls', () => {
      save.stars -= cost;
      save.up[i]++;
      persist();
      upgrades(back);
    }, u == 3 || save.stars < cost);
  }).join(''), back, save.stars + ' pearls');
}

function settings() {
  let field = (label, k, lo = 0, hi = 1) => '<label class="pair">' + label + '<input data-k="' + k + '" ' + (typeof opt[k] == 'boolean' ? 'type="checkbox" ' + (opt[k] ? 'checked' : '') : 'type="range" min="' + lo + '" max="' + hi + '" step=".05" value="' + opt[k] + '"') + '></label>';
  panel('Settings', () => '<label class="pair">Graphics<select data-k="quality">' + ['Low', 'Medium', 'High', 'Ultra'].map((s, i) => '<option value="' + i + '" ' + (opt.quality == i ? 'selected' : '') + '>' + s + '</option>').join('') + '</select></label>' + field('Steering sensitivity', 'sensitivity', .3, 2.4) + field('Camera distance', 'distance', .66, 1.7) + field('Invert flight', 'invert') + field('Simplified steering', 'simple') + field('Music', 'music') + field('Effects', 'effects') + field('Environment', 'air') + field('Attract flight', 'attract'), stage == 'paused' ? pausePanel : closePanel);
}

function guide() {
  if (touchMode()) return panel('Flight controls', () =>
    '<p>Drag the left pad sideways to turn or up and down to change altitude. Hold Ink with your other thumb and fly a circle across your trail.</p>' +
    [['Boost', 'Hold for speed'], ['Heal', 'Hold over restored land'], ['Lock', 'Select or release a target'], ['Fire', 'Hold to fire ink lances'], ['Burst', 'Repel enemies'], ['Skill', 'Use your mount’s power'], ['More', 'Speed, brake and extra spells'], ['Pause', 'Camera, level flight and settings']]
      .map(([a, b]) => '<div class="pair">' + a + '<span>' + b + '</span></div>').join('') +
    '<p>Thread, Shield, Dash and Aurora unlock during the journey. Tap Back to return to your main actions.</p>', stage == 'paused' ? pausePanel : closePanel);
  panel('Flight controls', () => '<p>Hold the ink button and bank until you cross your luminous trail. Each new patch earns points. Fly over colour and hold E to repair.</p>' + [['W / S', 'Accelerate / brake'], ['A / D', 'Bank and turn'], ['Mouse', 'Move to steer • centre to level'], ['Space / Ctrl', 'Ascend / dive'], ['Shift', 'Boost'], ['Left click / I', 'Draw a loop'], ['Right click / 2', 'Defensive burst'], ['1 / F', 'Fire lance / lock target'], ['3 / 4', 'Thread / shield'], ['5 / 6', 'Dash / Aurora'], ['Q / E', 'Special / absorb'], ['C / V / R', 'Camera / cinematic / level'], ['P / Esc / H / M', 'Pause / HUD / sound']].map(([a, b]) => '<div class="pair">' + a + '<span>' + b + '</span></div>').join('') + '<p>Abilities 3–6 unlock through the journey. Touch the left pad to steer and use the right buttons to paint and fight.</p>', stage == 'paused' ? pausePanel : closePanel);
}

function pause() {
  if (stage != 'play') return;
  checkpoint();
  stage = 'paused';
  keys = {};
  stickX = stickY = 0;
  touchUI();
  pausePanel();
}

function pausePanel() {
  stage = 'paused';
  panel('Flight paused', () => '<p>' + objective(mode) + '</p>' + row('Resume', touchMode() ? '' : 'Esc', resume) +
    (touchMode() ? row('Change camera', 'Next view', () => { cameraMode = (cameraMode + 1) % 4; resume(); }) +
      row('Level flight', '', () => { levelFlight(); resume(); }) : '') +
    row('Photo mode', 'Slow motion', photo) + row('Replay', min(12.5, record.length / 10).toFixed(1) + ' s', playback, record.length < 2) + (view.captureStream && window.MediaRecorder?.isTypeSupported('video/webm') ? row(rec ? 'Finish recording' : 'Record flight', 'WebM', () => {
    recordVideo();
    resume();
  }) : '') + row('Controls', '', guide) + row('Settings', '', settings) + row('Restart', '', () => start(mode, zone)) + (mode == 6 ? row('Finish flight', 'Results', () => {
    resume();
    end(true);
  }) : row('Return to menu', '', home)), null, modes[mode] + '  /  ' + zones[zone]);
}

function resume() {
  stage = 'play';
  closePanel();
  touchUI();
}

function home() {
  if (rec) recordVideo();
  U.versus.value = 0;
  closePanel();
  resetPlay();
  if (zone !== 0) {
    zone = 0;
    landscape();
  }
  G = null;
  weather = day = 0;
  stage = 'home';
  touchUI();
  mount(save.mount);
  title();
  links();
}

function results() {
  if (rec) recordVideo();
  panel(G.won ? mode == 0 ? zone == 5 ? 'Aokira wakes' : 'Colour restored' : mode == 6 ? 'Flight complete' : 'Trial complete' : 'Flight lost', () => '<h2>' + G.score.toLocaleString() + ' points</h2><p>' + pct().toFixed(2) + '% restored &nbsp; · &nbsp; ' + G.loops + ' loops &nbsp; · &nbsp; ' + G.time.toFixed(1) + ' s &nbsp; · &nbsp; +' + G.earned + ' pearls</p>' + (mode == 3 ? '<p>Route code ' + zone + '-' + seed + ' &nbsp; Best ' + (save.bests[bestKey()] || '—') + ' s</p>' : '') + (G.won && mode == 0 && zone < 5 ? '<p>' + species[zone + 1] + ' is ready to fly.</p>' + go('Next region', () => choose(0, zone + 1)) : '') + row('Restart', '', () => start(mode, zone)) + row('Upgrades', save.stars + ' pearls', () => upgrades(results)) + row('Save score card', 'PNG', scorecard) + row('Return to menu', '', home), null, modes[mode] + '  /  ' + zones[zone]);
}

function download(url, name) {
  let a = document.createElement('a');
  a.download = 'INKWAKE-' + name;
  a.href = url;
  a.click();
}

function scorecard() {
  let c = document.createElement('canvas');
  c.width = 1200;
  c.height = 630;
  let g = c.getContext('2d');
  renderer.render(scene, cam);
  g.drawImage(view, 0, 0, 1200, 630);
  let grad = g.createLinearGradient(0, 0, 1030, 0);
  grad.addColorStop(0, '#faf4e6');
  grad.addColorStop(1, '#faf4e600');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1200, 630);
  g.drawImage($('logo'), 50, 59, 527, 124);
  g.fillStyle = '#132427';
  g.font = '30px Ink';
  g.fillText(modes[mode] + '  /  ' + zones[zone], 70, 250);
  g.font = '81px Book';
  g.fillText(G.score.toLocaleString() + ' pts', 70, 364);
  g.font = '27px Ink';
  g.fillText(pct().toFixed(2) + '% restored   ·   ' + G.time.toFixed(1) + ' s', 70, 421);
  if (mode == 3) g.fillText('Route   ' + zone + '-' + seed, 70, 478);
  g.font = '19px Ink';
  g.fillText('R Y V E X     /     THE LAST COLOUR', 70, 567);
  download(c.toDataURL(), 'score.png');
}
let rec = null;

function recordVideo() {
  if (rec) {
    rec.stop();
    rec = null;
    return;
  }
  let stream;
  try {
    soundStart();
    stream = view.captureStream(30);
    // Clone so stopping a clip does not disable subsequent recordings.
    if (recordingBus) for (const track of recordingBus.stream.getAudioTracks()) stream.addTrack(track.clone());
    let data = [], r = new MediaRecorder(stream, { mimeType: 'video/webm' });
    r.ondataavailable = e => data.push(e.data);
    r.onstop = () => {
      if (data.reduce((n, b) => n + b.size, 0) < 256) {
        r.stream.getTracks().forEach(track => track.stop());
        notify('No frames captured • try a longer flight');
        return;
      }
      let u = URL.createObjectURL(new Blob(data, {
        type: 'video/webm'
      }));
      download(u, 'flight.webm');
      setTimeout(() => URL.revokeObjectURL(u), 60000);
      r.stream.getTracks().forEach(t => t.stop());
    };
    r.start();
    rec = r;
    notify('Recording • pause to save');
  } catch {
    stream?.getTracks().forEach(track => track.stop());
    notify('WebM recording unavailable');
  }
}

function photo() {
  stage = 'photo';
  angle = 0;
  panel('Photo', () => act('↶ Orbit', () => angle -= .39) + act('Orbit ↷', () => angle += .39) + act('Camera', () => cameraMode = (cameraMode + 1) % 4) + act('Save PNG', () => {
    renderer.render(scene, cam);
    download(view.toDataURL(), 'photo.png');
  }) + act('Done', pausePanel));
}

function playback() {
  replay = {
    t: 0,
    cam: cameraMode,
    poses: [...foes, boss].map(e => e && {position:e.o.position.clone(), visible:e.o.visible})
  };
  cameraMode = 3;
  stage = 'replay';
  closePanel();
}

function stopReplay() {
  cameraMode = replay.cam;
  [...foes, boss].forEach((e, i) => {
    if (e) {
      e.o.position.copy(replay.poses[i].position);
      e.o.visible = replay.poses[i].visible;
    }
  });
  replay = null;
  pausePanel();
  updateView(0, true);
}
const pad2 = n => String(floor(n)).padStart(2, '0');

function drawHUD() {
  hud.hidden = stage !== "replay" && (hidden || stage !== "play");
  if (hud.hidden) return;
  let c = ctx;
  c.clearRect(0, 0, W, H);
  if (stage == 'replay') {
    c.fillStyle = 'white';
    c.font = '18px Ink';
    c.fillText('REPLAY   /   ' + (replay.t * .1).toFixed(1) + (touchMode() ? ' s   ·   Tap to exit' : ' s'), touchBounds.left + 16, touchBounds.top + 36);
    return;
  }
  let small = W < 780 || H < 490,
    touch = touchMode(),
    s = touch ? 1 : small ? .73 : clamp(W / 1300, .85, 1.32),
    w = W / s,
    h = H / s;
  c.save();
  c.scale(s, s);
  function label(v, x, y, size = 15, col = '#fff9ea', font = 'Ink', align = 'left') {
    c.textAlign = align;
    c.fillStyle = col;
    c.font = size + 'px ' + font;
    c.fillText(v, x, y);
  }
  function wash(x, y, a, b) {
    c.fillStyle = '#0c1d25d9';
    c.beginPath();
    c.moveTo(x, y + 1);
    c.lineTo(x + a - 5, y);
    c.lineTo(x + a, y + b - 3);
    c.lineTo(x + 1, y + b);
    c.fill();
  }
  function bar(x, y, a, v, col) {
    c.fillStyle = '#ffffff36';
    c.fillRect(x, y, a, 4);
    c.fillStyle = col;
    c.fillRect(x, y, a * clamp(v), 4);
  }
  let g = G,
    m = w / 2,
    remain = [0, 120, 60, 180, 180][mode] - g.time;
  const storyGoal = g.loopGoal === 1 ? 'Restore ' + g.goal + '% with loops' :
    'Restore ' + g.goal + '%  ·  Loops ' + g.loops + '/' + g.loopGoal;
  let obj = [storyGoal, 'Restore as much as possible', 'Survive the pursuit', 'Gate ' + min(18, g.gate + 1) + ' / 18', 'Hold the most ground', 'Defeat the Hollow Tide', 'Free flight'][mode];
  let r = small ? 61 : 78, X = w - r - 26, Y = r + 24;
  if (touch) {
    const {left, top, right, width} = touchBounds;
    const x = left + 10, y = top + 6, size = min(204, width - 145);
    r = min(48, (width - size - 69) / 2);
    X = right - 55 - r;
    Y = top + 51;
    wash(x - 6, y, size, 126);
    label(zones[zone], x + 3, y + 19, 17, '#fffcf1', 'Book');
    label(mode == 1 ? 'Restore as much as you can' : obj, x + 3, y + 36, 12, '#bcfaff');
    label(pct().toFixed(1) + '%  ·  ' + g.score.toLocaleString() + ' pts  ×' + g.combo, x + 3, y + 52, 12);
    label(species[save.mount] + '   /   ' + floor(g.speed) + ' m/s', x + 3, y + 69, 12, '#ffe1ae');
    if (mode == 4) label('Rank ' + (1 + g.area.slice(2).filter(v => v > g.area[1]).length) + '/6', x + size - 18, y + 69, 11, 'white', 'Ink', 'right');
    ['Health', 'Ink', 'Boost', 'Colour'].forEach((n, i) => {
      label(n, x + 3, y + 82 + i * 12, 11);
      bar(x + 47, y + 76 + i * 12, size - 66, [g.hp / 100, g.ink / g.maxInk, g.boost / 100, g.energy / 100][i], ['#ff825e', g.ink < 20 ? '#ff966b' : '#51f5ff', '#ffd88a', '#b499ff'][i]);
    });
    if (mode == 5 && boss) {
      wash(right - 134, y + 97, 130, 29);
      label('HOLLOW TIDE   /   ' + ['I', 'II', 'III'][g.phase - 1], right - 69, y + 110, 11, '#ffe1c7', 'Ink', 'center');
      bar(right - 124, y + 115, 108, boss.hp / 90, '#ff7346');
    } else if (remain > 0) {
      wash(right - 93, y + 97, 86, 29);
      label(pad2(remain / 60) + ':' + pad2(remain % 60), right - 50, y + 117, 17, 'white', 'Ink', 'center');
    }
  } else {
    wash(18, 19, small ? 255 : 311, 94);
    label(zones[zone], 33, 49, 24, '#fffcf1', 'Book');
    label(obj, 33, 74, 15, '#bcfaff');
    label(pct().toFixed(2) + '%    ·    ' + g.score.toLocaleString() + ' pts    ×' + g.combo, 33, 98);
    if (mode == 4) label('Rank ' + (1 + g.area.slice(2).filter(v => v > g.area[1]).length) + '/6', small ? 210 : 254, 98, 13);
    if (remain > 0) {
      wash(m - 41, small ? 124 : 22, 85, 37);
      label(pad2(remain / 60) + ':' + pad2(remain % 60), m, small ? 148 : 46, 19, 'white', 'Ink', 'center');
    }
    if (mode == 5 && boss) {
      let y = small ? 148 : 35;
      wash(m - 115, y - 19, 230, 48);
      label('HOLLOW TIDE   /   ' + ['I', 'II', 'III'][g.phase - 1], m, y, 15, '#ffe1c7', 'Ink', 'center');
      bar(m - 96, y + 11, 192, boss.hp / 90, '#ff7346');
    }
    const bx = small ? 18 : 24,
      by = h - 138;
    wash(bx, by, small ? 191 : 240, 115);
    label(species[save.mount] + '   /   ' + floor(g.speed) + ' m/s', bx + 14, by + 24, 18);
    ['Health', 'Ink', 'Boost', 'Colour'].forEach((n, i) => {
      label(n, bx + 14, by + 45 + i * 19, 13);
      bar(bx + 62, by + 39 + i * 19, small ? 109 : 154, [g.hp / 100, g.ink / g.maxInk, g.boost / 100, g.energy / 100][i], ['#ff825e', g.ink < 20 ? '#ff966b' : '#51f5ff', '#ffd88a', '#b499ff'][i]);
    });
  }
  c.save();
  c.translate(X, Y);
  c.beginPath();
  c.arc(0, 0, r, 0, tau);
  c.fillStyle = '#112429de';
  c.fill();
  c.strokeStyle = '#fff7e2';
  c.stroke();
  c.clip();
  c.scale(r / 248, r / 248);
  for (let o of obstacles) if (o.type == 'rock') {
    c.fillStyle = '#d9d2bc44';
    c.beginPath();
    c.arc(o.x, o.z, o.r, 0, tau);
    c.fill();
  }
  for (let k = 0; k < count; k++) if (owners[k]) {
    c.fillStyle = '#' + palette[owners[k]].toString(16).padStart(6, '0');
    c.fillRect(k % 220 * 2 - 220, floor(k / 220) * 2 - 220, 4, 4);
  }
  c.strokeStyle = 'white';
  c.lineWidth = 5;
  c.beginPath();
  for (let a of trail) c.lineTo(a.x, a.z);
  c.stroke();
  for (let e of [...foes, boss, hoops[g.gate], ...pools]) if (e && e.o.visible) {
    let p = e.o.position;
    c.fillStyle = e.wait !== undefined ? '#ffd065' : e === hoops[g.gate] ? '#fff' : '#ff422e';
    c.beginPath();
    c.arc(p.x, p.z, e === boss ? 19 : 8, 0, tau);
    c.fill();
  }
  c.translate(g.pos.x, g.pos.z);
  c.rotate(g.yaw);
  c.fillStyle = 'white';
  c.beginPath();
  c.moveTo(0, -23);
  c.lineTo(13, 15);
  c.lineTo(0, 7);
  c.lineTo(-13, 15);
  c.fill();
  c.restore();
  let target = g.target || hoops[g.gate] || nearest(g.pos, 54) || boss;
  if (target) {
    let a = wrap(toward(g.pos, target.o.position) - g.yaw);
    c.save();
    c.translate(m, h / 2);
    c.rotate(a);
    const radius = touch && w < h ? min(w * .36, h * .18) : h * .26;
    label('▲', 0, -radius, 16, mode == 3 ? '#ff922c' : '#ce2514', 'Ink', 'center');
    c.restore();
    if (g.target || mode == 3) {
      let p = target.o.position.clone().project(cam);
      if (p.z < 1 && p.z > 0) {
        c.strokeStyle = '#ff5e17';
        c.lineWidth = 2;
        c.beginPath();
        c.arc((1 + p.x) * m, (1 - p.y) * h * .5, 24, 0, tau);
        c.stroke();
      }
    }
  }
  if (!touch) {
    let a = small ? 38 : 49;
    for (let j = 0; j < 7; j++) {
      let x = m + (j - 3.5) * a;
      wash(x, h - 73, a - 3, 48);
      label(g.cd[j] ? g.cd[j].toFixed(1) : j > 1 && j < 6 && mode != 5 && save.open < j - 1 ? '–' : j === 6 ? 'Q' : j + 1, x + a * .46, h - 53, 16, '#ffe1ae', 'Ink', 'center');
      label(['Lance', 'Burst', 'Thread', 'Shield', 'Dash', 'Aurora', 'Skill'][j], x + a * .46, h - 36, 11, 'white', 'Ink', 'center');
    }
  }
  let hint = closeTo ? 'Cross the ribbon to seal the loop' : !mode && !g.loops ? keys.draw ? 'Keep turning until the lines meet' : touch ? 'Hold Ink and steer in a circle' : 'Hold left click + A or D to draw a loop' : mode == 5 ? touch ? 'Tap Lock and hold Fire' : 'F   Lock    /    1   Ink lance' : rec ? '●  Recording' : '';
  const lowInk = g.dry || (keys.draw && g.ink < 17) || (!keys.draw && g.ink < 35);
  if (lowInk && !closeTo) hint = keys.draw ? 'Low ink • release to refill' : 'Refilling ink';
  if (touch) {
    const tip = $('tip'), text = !$('notice').textContent && (closeTo || g.time < 30 || lowInk || rec) ? hint : '';
    if (tip && tip.textContent !== text) tip.textContent = text;
  } else if (hint && (g.time < 30 || lowInk || rec) || closeTo) {
    let y = h - 98;
    c.font = '15px Ink';
    let l = c.measureText(hint).width + 28;
    wash(m - l / 2, y - 23, l, 34);
    label(hint, m, y, 15, '#faf8e9', 'Ink', 'center');
  }
  c.restore();
}

// Each control owns a single pointer. Releasing one thumb must leave the other active.
let releaseTouch = () => {};
function touchUI() {
  const touch = $('touch');
  releaseTouch();
  touch.replaceChildren();
  if (stage != 'play' || hidden || !touchMode()) return;
  touch.innerHTML = '<div id="tip"></div><div id="pad"><i></i></div><div id="actions"></div>';
  const pad = $('pad'), actions = $('actions'), releases = new Map();
  releaseTouch = () => releases.forEach(release => release());
  function hold(el, down, up, move) {
    let owner = null;
    el.onpointerdown = e => {
      if (owner !== null) return;
      owner = e.pointerId;
      el.setPointerCapture(owner);
      el.classList.add('held');
      releases.set(el, release);
      down(e);
    };
    if (move) el.onpointermove = e => { if (e.pointerId === owner) move(e); };
    function release(e) {
      if (owner === null || (e && e.pointerId !== owner)) return;
      owner = null;
      releases.delete(el);
      el.classList.remove('held');
      up();
    }
    el.onlostpointercapture = el.onpointerup = el.onpointercancel = release;
  }
  function steer(e) {
    const b = pad.getBoundingClientRect(), radius = b.width * .36;
    const x = (e.clientX - b.left - b.width / 2) / radius;
    const y = (e.clientY - b.top - b.height / 2) / radius;
    stickX = clamp(x * opt.sensitivity, -1, 1);
    stickY = clamp(y * opt.sensitivity, -1, 1);
    const offset = radius * .9 / max(1, Math.hypot(x, y));
    pad.firstChild.style.transform = 'translate(' + x * offset + 'px,' + y * offset + 'px)';
  }
  hold(pad, steer, () => {
    stickX = stickY = 0;
    pad.firstChild.style.transform = '';
  }, steer);

  function button(parent, name, action) {
    const b = document.createElement('button');
    b.textContent = name;
    parent.append(b);
    if (typeof action == 'string') hold(b, () => keys[action] = true, () => keys[action] = false);
    else {
      // Browsers can suppress click during multi-touch. Handle taps on the
      // pointer itself and reserve synthesized clicks for keyboard access.
      b.onpointerdown = e => {
        if (e.button !== 0) return;
        b.setPointerCapture(e.pointerId);
        b.classList.add('held');
      };
      b.onpointerup = e => {
        if (!b.hasPointerCapture(e.pointerId)) return;
        b.classList.remove('held');
        if (document.elementFromPoint(e.clientX, e.clientY) === b) action();
      };
      b.onlostpointercapture = () => b.classList.remove('held');
      b.onclick = e => { if (e.detail === 0) action(); };
    }
    return b;
  }
  const pauseButton = button(touch, 'Ⅱ', pause);
  pauseButton.id = 'pause';
  pauseButton.setAttribute('aria-label', 'Pause');
  button(touch, 'Lock', toggleTarget).id = 'lock';
  const more = button(touch, 'More', () => bank(!extra));
  more.id = 'more';
  let extra = false;
  function bank(second) {
    extra = second;
    more.textContent = extra ? 'Back' : 'More';
    for (const b of actions.children) releases.get(b)?.();
    actions.replaceChildren();
    if (extra) {
      ['Thread', 'Shield', 'Dash', 'Aurora'].forEach((name, i) => {
        button(actions, name, () => cast(i + 2)).disabled = mode != 5 && save.open < i + 1;
      });
      button(actions, 'Brake', 'KeyS');
      button(actions, 'Speed', 'KeyW');
    } else {
      button(actions, 'Skill', () => cast(6));
      button(actions, 'Heal', 'KeyE');
      button(actions, 'Fire', 'Digit1');
      button(actions, 'Burst', () => cast(1));
      button(actions, 'Boost', 'ShiftLeft');
      button(actions, 'Ink', 'draw').id = 'ink';
    }
  }
  bank(false);
}
