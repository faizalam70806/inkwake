// The 440 metre map is projected onto the XZ plane.
// Ground ownership is independent of animation. One cell spans two world units.
const N = 220,
  count = N * N,
  owners = new Uint8Array(count),
  credited = new Uint8Array(count),
  pigment = new Uint8Array(count * 4),
  front = new Map();
const territory = new T.DataTexture(pigment, N, N, T.RGBAFormat);
territory.minFilter = territory.magFilter = T.LinearFilter;
territory.needsUpdate = true;
U.area.value = territory;
const cell = (x, z) => abs(x) >= 220 || abs(z) >= 220 ? -1 : floor(x / 2 + 110) + floor(z / 2 + 110) * N;
const center = k => V(k % N * 2 - 219, 0, floor(k / N) * 2 - 219);
const palette = [0, 0x03f4ff, 0xff6375, 0xffc437, 0x75ff75, 0xcf6aff, 0x477dff];

function dye(k, id, t) {
  if (id === 0 && finishTime) return false;
  if (k < 0 || owners[k] == id) return false;
  G.area[owners[k]]--;
  owners[k] = id;
  G.area[id]++;
  if (id) {
    let c = C(palette[id]);
    pigment.set([c.r * 255, c.g * 255, c.b * 255], 4 * k);
  }
  front.set(k, t);
  return true;
}

function diffuse(dt) {
  if (!front.size) return;
  front.forEach((t, k) => {
    if (G.time < t) return;
    let ix = k * 4 + 3;
    pigment[ix] = clamp(pigment[ix] + (owners[k] ? 1 : -1) * Math.ceil(dt * 330), 0, 255);
    if (!pigment[ix] || pigment[ix] == 255) front.delete(k);
  });
  territory.needsUpdate = true;
}

function capture(poly, id = 1, origin = poly[0]) {
  let n = 0,
    fresh = 0,
    xs = [],
    lo = 220,
    hi = -220;
  for (let p of poly) {
    lo = min(lo, p.z);
    hi = max(hi, p.z);
  }
  for (let row = max(0, floor(lo / 2 + 110)); row <= min(219, floor(hi / 2 + 110)); row++) {
    let z = row * 2 - 219;
    xs.length = 0;
    for (let j = 0; j < poly.length; j++) {
      let a = poly[j],
        b = poly[(j + 1) % poly.length];
      if (a.z > z != b.z > z) xs.push(a.x + (b.x - a.x) * (z - a.z) / (b.z - a.z));
    }
    xs.sort((a, b) => a - b);
    for (let j = 0; j < xs.length - 1; j += 2) for (let x = max(0, Math.ceil((xs[j] + 219) / 2)); x < min(N, (xs[j + 1] + 219) / 2); x++) {
      let k = row * N + x;
      if (dye(k, id, G.time + dist(origin, center(k)) * .016 + Math.random() * .19)) {
        n++;
        if (id === 1 && !credited[k]) {
          fresh++;
          credited[k] = 1;
        }
      }
    }
  }
  return {
    n,
    fresh
  };
}

function disk(p, r, id = 1) {
  return capture(range(44, i => p.clone().add(dir(i * tau / 44).multiplyScalar(r))), id, p);
}

function cross(a, b, c, d) {
  let ax = b.x - a.x,
    az = b.z - a.z,
    bx = d.x - c.x,
    bz = d.z - c.z,
    k = ax * bz - az * bx;
  if (abs(k) < 1e-8) return null;
  let u = ((c.x - a.x) * az - (c.z - a.z) * ax) / k,
    t = ((c.x - a.x) * bz - (c.z - a.z) * bx) / k;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? a.clone().lerp(b, t) : null;
}

function line3(arr, color, width = .46) {
  let line = mesh(scene, grid(1, Math.max(1, arr.length - 1)), basic(color, {
    transparent: true,
    opacity: .92,
    side: T.DoubleSide,
    depthWrite: false
  }));
  drawStrip(line, arr, width);
  return line;
}

function drawStrip(line, arr, w) {
  let n = arr.length - 1;
  deform(line, (a, j) => {
    let k = Math.round(j * n),
      p = arr[k],
      d = arr[min(n, k + 1)].clone().sub(arr[max(0, k - 1)]).normalize();
    return [p.x + (a - .5) * d.z * w, p.y + .16 * a, p.z - (a - .5) * d.x * w];
  });
}
let trail = [],
  tracer = null,
  closeTo = null,
  usedInk = 0,
  drawStart = 0;

function clearTrail(splash = false) {
  if (splash && trail.length) for (let i = 0; i < trail.length; i += 4) spray(trail[i], G.color, 3, 3);
  trail = [];
  usedInk = 0;
  closeTo = null;
  if (tracer) dispose(tracer);
  tracer = null;
}

function paint(p, dt) {
  if (!trail.length) drawStart = G.time;
  let last = trail.at(-1),
    len = last ? last.distanceTo(p) : 0;
  if (last && len < 1.12) return;
  usedInk += len;
  G.ink = max(0, G.ink - len * .36 * (1 + G.damage[4] * .75));
  let loop,
    near = Infinity;
  closeTo = null;
  for (let i = trail.length - 10; i >= 0; i--) {
    let q = cross(last, p, trail[i], trail[i + 1]),
      d = dist(p, trail[i]);
    if (!q && d < near && trail.length - i > 21) {
      closeTo = trail[i];
      near = d;
    }
    if (q || d < 3.8 && trail.length - i > 21) {
      loop = [q || p.clone(), ...trail.slice(i + 1), p.clone()];
      break;
    }
  }
  if (near > 17) closeTo = null;
  trail.push(p.clone());
  if (!tracer) {
    tracer = mesh(scene, grid(1, 512), basic(G.color, {
      side: T.DoubleSide,
      transparent: true,
      opacity: .95,
      depthWrite: false
    }));
    tracer.frustumCulled = false;
  }
  let geo = tracer.geometry,
    attr = geo.attributes.position;
  let i = trail.length - 1;
  let tangent = p.clone().sub(last || p).normalize();
  for (let side = 0; side < 2; side++) attr.setXYZ(i * 2 + side, p.x + (side - .5) * tangent.z * .96, p.y + .16 * side, p.z - (side - .5) * tangent.x * .96);
  attr.needsUpdate = true;
  geo.setDrawRange(0, i * 6);
  if (loop) {
    let {
      n,
      fresh
    } = capture(loop);
    if (n && save.up[6] > 0) {
      for (let i = 0; i < loop.length; i += 2) {
        let x = disk(loop[i], save.up[6] * 1.6);
        fresh += x.fresh;
        n += x.n;
      }
    }
    if (n > 3) {
      let per = 0;
      loop.forEach((p, i) => {
        if (i) per += dist(p, loop[i - 1]);
      });
      let complexity = clamp(per / sqrt(n * 16 * PI), 1, 2),
        danger = nearest(p, 40) ? 1.35 : 1;
      G.combo = fresh ? G.time < G.until ? min(8, G.combo + 1) : 1 : G.combo;
      if (fresh) G.until = G.time + 12;
      let gain = Math.round(fresh * complexity * danger * (1 + G.speed / 55 + 1 / (1 + G.time - drawStart)) * G.combo);
      G.score += gain;
      G.loops++;
      G.energy = clamp(G.energy + fresh * .064, 0, 100);
      G.lastLoop = p.clone();
      G.ink = min(G.maxInk, G.ink + min(45, fresh * .12));
      notify(fresh ? '+' + gain.toLocaleString() + '   •   ' + (fresh * 4).toLocaleString() + ' m² restored' : n + ' cells reclaimed');
      bloom(loop);
      fx('restore');
      if (mode === 0) checkpoint();
    } else notify('Already painted • seek untouched ground');
    clearTrail();
  }
}

function bloom(loop) {
  let ribbon = line3(loop, 0xfff2ab, 2.3);
  effects.push({
    o: ribbon,
    life: 1.75,
    step: (o, t) => {
      o.material.opacity = 1 - t;
      spray(loop[floor(t * (loop.length - 1))], G.color, 3, 5);
    }
  });
  let petalCount = (opt.quality + 1) * 180;
  let petals = new T.InstancedMesh(new T.OctahedronGeometry(1, 0), basic(zone == 0 ? 0xff99ac : 0xffd072), petalCount);
  petals.frustumCulled = false;
  scene.add(petals);
  let temp = new T.Object3D(),
    rand = rnd(G.loops * 321);
  let offsets = range(petalCount, () => [rand(), rand() - .5, rand(), rand(), rand() * 5]);
  effects.push({
    o: petals,
    life: 5,
    step: (o, t) => {
      for (let i = 0; i < petalCount; i++) {
        let [a, b, d, h, z] = offsets[i],
          p = loop[floor(a * loop.length)];
        let f = clamp((t - a * .34) * 1.55),
          size = sin(PI * f) * (.13 + h * .16);
        temp.scale.set(size, size * .48, size * .16);
        temp.position.set(p.x + b * (6 + 19 * f) + sin(z + f * 12), p.y + sin(f * 4.7) * d * 9 - 3 * f, p.z + z + 8 * sin(z * 3) * f);
        temp.rotation.set(z + f * 12, d + f * 8, h * 7 + f * 8);
        temp.updateMatrix();
        o.setMatrixAt(i, temp.matrix);
      }
      o.instanceMatrix.needsUpdate = true;
    }
  });
  spray(loop[0], 0xffdb64, 70, 13);
  wave(loop[0], G.color, 29);
  for (let j = 0; j < 12; j++) {
    let o = group(scene);
    o.position.copy(loop[floor(Math.random() * loop.length)]);
    for (let s of [-1, 1]) ball(o, basic(j % 2 ? 0xffb3cd : 0xf9da78), s * .38, 0, 0, .4, .07, .27, 6);
    effects.push({
      o,
      life: 4 + Math.random() * 3,
      step: (o, t, dt) => {
        o.position.y += dt * 3;
        o.position.x += sin(j) * dt * 5;
        o.rotation.x = t * 3;
        o.children.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * sin(t * 64));
      }
    });
  }
}
