// Separate browser profile. Advance the same 60 Hz simulation using flight inputs,
// never teleporting the rider or editing objective progress, health or clocks.
const assert = require('node:assert/strict');
module.exports = async function endurance(page) {
  const runs = await page.evaluate(() => {
    const randomSource = Math.random;
    try {
      title();
      Math.random = rnd(2027);
      const result = [];
      let ticks = 0;
      function fly(steer, paint = false, brake = false) {
        keys = {
          KeyW: !brake,
          KeyS: brake,
          KeyE: true,
          draw: paint,
          Space: G.pos.y < 138
        };
        stickX = steer;
        if ((G.phase >= 2 || nearest(G.pos, 43)) && !G.cd[6]) cast(6);
        if (!G.shield && save.open >= 3 && !G.cd[3] && G.ink > 38 && G.phase > 1) cast(3);
        if (save.open >= 4 && G.energy >= 65 && !G.cd[5] && (!paint || mode === 4)) cast(5);
        clock += 1 / 60;
        tick(1 / 60);
        if (++ticks % 6 === 0) visuals(.1);
      }
      for (let z of [0, 1, 2, 3, 4, 5, 6, 7]) {
        if (z === 0) start(0);else if (z < 6) {
          home();
          upgrades(creatures);
          for (const i of [6, 2, 3, 5]) {
            const button = $('over').querySelectorAll('button.row')[i];
            if (!button.disabled) button.click();
          }
          closePanel();
          menuAction(1);
        } else start(z === 6 ? 1 : 4, 0);
        for (let j = 0; j < (z == 3 ? 90 : 228); j++) fly(0);
        for (let i = 0; i < 40 && stage == 'play'; i++) {
          let begin = G.loops;
          let side = 1,
            high = -1e4;
          for (let s of [-1, 1]) {
            let center = G.pos.clone().addScaledVector(dir(G.yaw + s * Math.PI / 2), 33);
            let score = 0;
            for (let k = 0; k < 10; k++) {
              let v = center.clone().addScaledVector(dir(k * .628), 29);
              score += owners[cell(v.x, v.z)] === 0 ? 1 : -1;
            }
            if (score > high) {
              side = s;
              high = score;
            }
          }
          for (let k = 0; k < 342 && G.loops === begin && stage === 'play'; k++) fly(side * (mode === 4 ? 1 : k < 222 ? .82 : 1), true);
          let aim = G.pos.clone().multiplyScalar(-.15).addScaledVector(dir(i * 2.4), 80);
          for (let k = 0; k < 450 && stage === 'play'; k++) {
            let d = wrap(toward(G.pos, aim) - G.yaw - G.turnRate * .2);
            fly(clamp(d * 2, -1, 1), false, G.ink < 79 && dist(aim, G.pos) < 75);
            if (k > 75 && G.ink >= min(120, G.maxInk - 5) && abs(G.pos.x) < 141 && abs(G.pos.z) < 141 && abs(G.turnRate) < .1 && G.speed > 39) break;
          }
        }
        result.push({
          name: mode === 0 ? zones[zone] : modes[mode],
          won: G.won,
          seconds: +G.time.toFixed(2),
          loops: G.loops,
          percent: +pct().toFixed(2),
          score: G.score,
          open: save.open
        });
        if (!G.won && z < 6) break;
      }
      for (let m of [2, 5, 3]) {
        start(m, 0, false, 9);
        if (m === 5) window.onkeydown({
          code: 'KeyF',
          target: document.body
        });
        for (let k = 0; k < 10820 && stage === 'play'; k++) {
          let target = m == 3 ? hoops[G.gate].o.position.clone() : m == 5 ? boss.o.position : V(0, 135, -300);
          let d = dist(target, G.pos);
          let turn = wrap(toward(G.pos, target) - G.yaw - G.turnRate * .17);
          keys = {
            KeyE: true
          };
          if (m === 3) {
            keys.KeyS = d < 15 || abs(turn) > .66;
            stickX = clamp(turn * 2.1, -1, 1);
            stickY = clamp((G.pos.y + G.vel.y * .34 - target.y) / max(4, d * .5), -1, 1);
          } else {
            stickX = m === 2 ? clamp(turn * 2, -1, 1) : .45;
            stickY = 0;
            keys.Space = G.pos.y < (m == 2 ? 120 : 94);
            if (!G.cd[6]) cast(6);
            if (m == 5) {
              if (!G.shield && !G.cd[3]) cast(3);
              if (!G.cd[0]) cast(0);
              if (d < 39 && !G.cd[1]) cast(1);
              if (d < 60 && !G.cd[5]) cast(5);
            }
          }
          clock += 1 / 60;
          tick(1 / 60);
          if (k % 6 === 0) visuals(.1);
        }
        result.push({
          name: modes[m],
          won: G.won,
          seconds: +G.time.toFixed(2),
          gates: G.gate,
          score: G.score
        });
      }
      return result;
    } finally {
      Math.random = randomSource;
    }
  });
  console.table(runs);
  assert.equal(runs.length, 11);
  for (const row of runs) assert(row.won, row.name + ' did not finish with a win');
  assert.equal(runs[5].open, 6);
  assert(runs[4].loops >= 2 && runs[5].loops >= 3);
  assert(runs[6].seconds >= 120 && runs[7].seconds >= 180 && runs[8].seconds >= 60);
  assert.equal(runs[10].gates, 18);
};
