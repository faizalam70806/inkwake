// Mount rigs, cloth, flexible membranes and wake geometry.

function grid(u, v) {
  let g = new T.PlaneGeometry(1, 1, u, v);
  g.userData = {
    u,
    v
  };
  return g;
}

function deform(o, fn) {
  let g = o.geometry,
    {
      u,
      v
    } = g.userData,
    p = g.attributes.position;
  for (let j = 0; j <= v; j++) for (let i = 0; i <= u; i++) p.setXYZ(j * (u + 1) + i, ...fn(i / u, j / v));
  p.needsUpdate = true;
  if (!o.material.isMeshBasicMaterial) g.computeVertexNormals();
  o.frustumCulled = false;
}

function haku(parent, col) {
  let u = {
    ...U,
    ink: {
      value: C(col)
    },
    hurt: {
      value: new T.Vector3()
    },
    repair: {
      value: 0
    }
  };
  if (save.wear[4]) for (let s of [-1, 1]) curve(parent, lit(0xf7bf5a), [V(s * .35, .49, -1.2), V(s * .71, .46, 0), V(s * .41, .34, 1.01)], .1);
  let shell = mesh(parent, grid(84, 34), new T.ShaderMaterial({
    defines: {
      PATTERN: save.wear[5]
    },
    side: T.DoubleSide,
    uniforms: u,
    vertexShader: `
 varying vec2 st;varying vec3 N;
 void main(){st=uv;N=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: shared + `
 varying vec2 st;varying vec3 N;uniform vec3 ink,hurt;uniform float repair;
 void main(){
 float x=abs(st.x*2.-1.),y=1.-st.y;
 float s=y+.23*sin(6.*x-1.5)-.16*x;
 vec2 v=vec2(x*1.55,y);float g=f(v*12.);
 vec3 c=mix(vec3(.019,.036,.079),vec3(.055,.218,.27),g*.74+.2*sin(s*13.));
 c*=.74+.43*N.y+.3*g;
 float line=abs(fract(s*6.+g*.18)-.5);
 vec3 gold=vec3(1.,.75,.38);
 c=mix(c,gold,.66*(1.-smoothstep(.003,.019,line))*smoothstep(.13,.27,x));
 float border=min(y,1.-y)*(1.-x*.87);
 c=mix(c,vec3(.96,.87,.64),1.-smoothstep(.003,.008,abs(border-.036)));
 if(PATTERN==1)c+=ink*.65*pow(abs(sin(length(v-vec2(.61,.46))*45.)),18.);float veins=abs(sin(36.*x+sin(6.*y)*1.2+g*.46));
 c+=ink*.37*exp(-veins*5.)*smoothstep(.23,.93,y);
 float d=length((v-vec2(.51,.48))*vec2(1.,.82));
 c=mix(c,gold,1.-smoothstep(.002,.008,abs(d-.128)));
 c+=ink*(1.-smoothstep(.001,.013,abs(d-.099))+1.22*exp(-d*27.));
 float dots=length(vec2(fract(x*13.)-.5,(y-.68+.12*sin(x*6.))*8.));
 c+=ink*(1.-smoothstep(.06,.19,dots))*(.86+.33*sin(time*2.+x*5.));
 c+=ink*(1.3*exp(-border*82.)+.72*exp(-(1.-x)*24.));
 float dmg=mix(st.x<.5?hurt.x:hurt.y,hurt.z,1.-smoothstep(.08,.31,x));
 float cut=smoothstep(.61,.75,dmg+g*.46+.24*x);
 c=mix(c,vec3(.19)*g,cut);
 if(cut>.96&&border<.028&&g>.54)discard;
 c+=gold*repair*exp(-line*56.)*2.;
 gl_FragColor=vec4(c,1.);
 }`
  }));
  let dark = lit(0x0c2133),
    glow = basic(col),
    gold = lit(0xf5c471);
  ball(parent, dark, 0, .055, -.41, 1.09, .46, 1.96, 28);
  for (let side of [-1, 1]) {
    curve(parent, dark, [V(side * .62, .05, -1.53), V(side * .99, .04, -2.23), V(side * 1.18, .27, -2.86)], .153);
    curve(parent, gold, [V(side * .62, .19, -1.61), V(side * .98, .2, -2.25), V(side * 1.17, .43, -2.83)], .026);
    ball(parent, glow, side * .83, .17, -1.55, .102, .122, .24);
    for (let i = 0; i < 6; i++) ball(parent, i % 2 ? gold : glow, side * (.77 - i * .072), .37 - i * .024, .12 + i * .2, .042);
  }
  let tail = mesh(parent, grid(7, 38), lit(0x0a2e38, {
    side: T.DoubleSide
  }));
  let line = mesh(parent, grid(1, 44), basic(col, {
    side: T.DoubleSide
  }));
  return (t, a, d, heal, fold = 0) => {
    u.hurt.value.set(d[0], d[1], d[4]);
    u.repair.value = heal;
    deform(shell, (i, j) => {
      let q = i * 2 - 1,
        x = abs(q),
        w = 1 - x,
        flap = sin(t * 2.24 - 2.7 * x + .77 * j);
      return [q * (5.95 + .78 * sin(j * PI)) * (1 - fold * .73), .3 * (1 - x) + .34 * sin(j * PI) + pow(x, 1.8) * (1.06 + flap * (1.06 + .38 * heal) + fold * 2.9 - d[q < 0 ? 0 : 1] * 1.5) + .14 * sin(x * 16 + j * 6 + t * 2) * x, -2.27 + 2.32 * pow(x, 1.66) + j * (4.68 * pow(w, .66) + .46 * sin(x * 12) * w + .22) + .58 * sin(x * PI * 1.35) * j + .74 * pow(x, 8)];
    });
    function tailPoint(i, j, l) {
      let b = t * 2.45 - j * 6;
      return [j * j * .81 * sin(b) + (i - .5) * (l ? .038 : .34 * (1 - j) + .036), .125 - j * .55 + sin(b + 1) * .46 * j + (l ? .034 : 0), 1.13 + j * 6.36];
    }
    deform(tail, (i, j) => tailPoint(i, j, false));
    deform(line, (i, j) => tailPoint(i, j, true));
  };
}

function ren(p) {
  let root = group(p, 0, .45, -.38),
    coat = lit(0x28303c),
    red = lit(save.wear[1] ? 0xe8b147 : 0xd32814, {
      emissive: 0x530400
    }),
    rope = lit(0xc09046);
  ball(root, coat, 0, .49, 0, .34, .55, .26);
  ball(root, 0x181316, 0, 1.19, 0, .283, .315, .27);
  ball(root, save.wear[0] ? 0xffbd53 : 0xfff4d8, 0, 1.18, -.174, .269, .295, .18);
  ball(root, 0x19181a, 0, 1.49, .06, .144);
  for (let a of [-1, 1]) {
    stick(root, 0xfff2cb, V(a * .18, 1.31, -.19), V(a * .28, 1.63, -.16), .094, .009);
    ball(root, 0x242128, a * .113, 1.21, -.33, .078, .026, .021);
    stick(root, coat, V(a * .19, .75, 0), V(a * .45, .28, -.36), .172, .102);
    stick(root, coat, V(a * .18, .16, 0), V(a * .62, -.09, -.35), .17, .105);
    stick(root, rope, V(a * .24, .8, .119), V(-a * .2, .22, .19), .032);
    ball(root, rope, a * .34, .19, .16, .089, .145, .09);
  }
  stick(root, 0xa56633, V(-.39, -.19, .25), V(.62, 1.38, .27), .042);
  stick(root, 0xfffaee, V(.62, 1.38, .27), V(.88, 1.75, .27), .092, .005);
  ball(root, red, 0, .94, 0, .366, .159, .35);
  let cloth = range(2, () => mesh(root, grid(2, 28), lit(red.color, {
    side: T.DoubleSide,
    emissive: 0x720501
  })));
  return (t, a, d, h, fall = 0) => {
    root.position.y = .49 + fall;
    root.rotation.set(-.12 - .018 * (G?.speed || 0) * .34 + .16 * sin(t * 2.24), -.24 * a, -.28 * a);
    cloth.forEach((o, k) => deform(o, (i, j) => [-j * (1.4 + k * .73) + .35 * j * sin(t * 5 - j * 8) + .2 * i, .99 + .62 * j + (i - .5) * (.29 - .14 * k) + j * .26 * sin(t * 6 - j * 10 + k), .2 + j * (3.1 - k * .56)]));
  };
}

function mount(id = 0) {
  if (hero) dispose(hero);
  hero = group(scene);
  let c = inks[save.wear[2] || id];
  if (save.wear[4] && id) for (let s of [-1, 1]) curve(hero, lit(0xfed381), [V(s * .61, .4, -.9), V(s * .84, .57, .2), V(s * .6, .34, 1.15)], .116);
  const fly = id == 0 ? haku(hero, c) : beast(hero, id, c),
    sit = ren(hero);
  rider = (t, a = 0, d = [0, 0, 0, 0, 0], h = 0, fold = 0, fall = 0) => {
    fly(t, a, d, h, fold);
    sit(t, a, d, h, fall);
  };
}
const plumes = range(7, i => {
  let o = mesh(scene, grid(1, 78), basic(i == 0 ? 0xafffff : 0x02eafd, {
    transparent: true,
    opacity: [.98, .82, .41, .15, .07, .76, .84][i],
    side: T.DoubleSide,
    depthWrite: false,
    blending: i == 1 ? T.AdditiveBlending : T.NormalBlending
  }));
  o.renderOrder = 12 - i;
  return o;
});
let wake = [];

function trails(menu) {
  plumes.forEach((o, i) => {
    o.visible = menu || wake.length > 2;
    if (!o.visible) return;
    let side = i == 5 ? 1 : -1;
    deform(o, (a, t) => {
      let pos;
      if (menu) {
        pos = hero.localToWorld(i < 5 ? V(.75 * sin(clock * 2.45 - 5.72 - t * 5) * (1 - t), -.425 + .42 * sin(clock * 2.45 - 4.96 + 1. - t * 5), 7.2) : V(side * 5.85, 1.35 + sin(clock * 2.24 - 2.32), .75));
        pos.add(V(-t * (i >= 5 ? 5 : 10) - t * t * 7, -t * 3 + .81 * sin(t * 6), t * 5 - 9 * t * t));
      } else {
        let j = t * (wake.length - 1),
          k = floor(j);
        pos = wake[k].clone().lerp(wake[min(k + 1, wake.length - 1)], j - k);
        if (i >= 5) pos.x += side * (1 - t) * 1.5;
      }
      let w = [.14, .47, .92, 1.64, 2.48, .052, .052][i] * (1 - t) * (.9 + .21 * sin(t * 34 + clock));
      if (!menu) w *= .62;
      pos.y += w * (a - .5) + sin(t * 9 + i + clock) * t * .15;
      pos.x += w * (a - .5) * .6;
      return pos.toArray();
    });
  });
}

function beast(parent, id, col) {
  let light = basic(col),
    gold = lit(0xefba5e),
    body = lit([0, 0xff8933, 0xe2dfcd, 0x358c86, 0xa22119, 0x284565][id]),
    feather = lit([0, 0xffdfb1, 0x142639, 0xc2db9b, 0xf9831d, 0x749cc3][id]),
    bird = id == 2 || id == 4;
  let root = group(parent, 0, id == 5 ? -.96 : -.25, 0),
    wings = [],
    bones = [],
    tails = [];
  let lightColor = C(col),
    injury = {
      value: 0
    };
  for (let m of [body, feather]) {
    m.color.multiplyScalar(.66);
    m.onBeforeCompile = shader => {
      shader.uniforms.bias = {
        value: lightColor
      };
      shader.uniforms.wound = injury;
      shader.vertexShader = 'varying vec3 localP;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n localP=position;');
      shader.fragmentShader = 'uniform vec3 bias; uniform float wound; varying vec3 localP;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
 #include <color_fragment>
 vec3 q=localP;
 float band=sin(q.z*23.+q.y*4.+sin(q.x*14.));
 float rib=abs(sin(q.z*12.+2.*q.x+sin(q.y*5.)));
 diffuseColor.rgb*=.67+.17*band+.18*sin(q.x*4.);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.52,.15),.74*smoothstep(.94,.99,band));
 diffuseColor.rgb=mix(diffuseColor.rgb,bias,.8*(1.-smoothstep(.013,.071,rib)));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.084),smoothstep(.31,.91,wound+.36*band));`);
    };
  }
  if (id == 1 || id == 5) {
    let dorsal = mesh(root, grid(14, 4), feather.clone());
    dorsal.material.side = T.DoubleSide;
    deform(dorsal, (x, y) => [.23 * sin(x * 5) * y, (id == 1 ? .58 : 1.26) + y * sin(x * PI), x * 2.6 - .63 + y * .8]);
  }
  if (!bird && id != 3) for (let side of [-1, 1]) {
    curve(root, gold, [V(side * .22, .78, -1.2), V(side * .39, .94, 0), V(side * .43, .58, 1.68)], .035);
  }
  ball(root, body, 0, 0, 0, id == 5 ? 2.09 : .8, id == 5 ? 1.62 : .86, id == 5 ? 4 : 2.51, 27);
  let head = group(root, 0, 0, -1.92);
  if (bird) {
    curve(root, body, [V(0, 0, -1.2), V(0, .9, -2), V(0, 1.4, -2.7)], .32);
    head.position.set(0, 1.4, -2.7);
    stick(head, gold, V(), V(0, -.1, -1.72), .32, .001);
  }
  ball(head, body, 0, 0, 0, id == 5 ? 1.81 : bird ? .46 : .81, id == 5 ? 1.32 : .62, id == 5 ? 2.62 : .85);
  for (let s of [-1, 1]) {
    ball(head, light, s * (id == 5 ? 1.48 : bird ? .37 : .65), .09, id == 5 ? -1.33 : -.41, .136, .119, .24);
    let w = group(root, s * .49, .14, -.81);
    wings.push(w);
    if (bird) for (let i = 0; i < 17; i++) {
      let a = group(w, s * i * .29, 0, 0);
      a.rotation.y = s * (1.1 - i * .043);
      ball(a, i < 12 ? body : feather, 0, 0, 1.64, .38, .121, 2.13 - .037 * i);
      ball(a, i % 3 ? feather : light, 0, 0, 2.69, .27, .09, 1.23 - i * .026);
    } else {
      for (let j = 0; j < (id == 5 ? 2 : id == 3 ? 3 : 5); j++) {
        let a = group(w, 0, 0, j * .21);
        a.rotation.y = s * (1.04 - j * .19);
        ball(a, j % 2 ? body : feather, 0, 0, 1.5, .47, .139, id == 5 ? 3.21 : 1.92);
      }
      if (id == 3 || id == 1) curve(head, gold, [V(s * .5, 0, -.43), V(s * 1.3, .6, -.78), V(s * 1.96, 1.1, .1), V(s * 1.6, 1.3, 1.53)], .044);
    }
    for (let i = 0; i < 11; i++) ball(root, i % 2 ? light : gold, s * (id == 5 ? 1.92 : .76) * sqrt(1 - ((i - 5) / 7) ** 2), .25, (i - 5) * .32, .07, .07, .18);
  }
  let n = id == 3 ? 21 : id == 5 ? 9 : 5;
  for (let i = 0; i < n; i++) {
    let b = group(root),
      r = (1 - i / n) * (id == 5 ? 1.62 : .8);
    ball(b, i % 4 ? body : feather, 0, 0, 0, r, r, .92);
    if (id == 3) stick(b, gold, V(0, r * .6, 0), V(0, r * 1.64, .5), .19, .015);
    bones.push(b);
  }
  for (let s of [-1, 1]) for (let i = 0; i < (id == 4 ? 6 : 2); i++) {
    let a = group(bones.at(-1));
    a.rotation.y = s * (id == 5 ? 1.04 + i * .12 : .32 + i * .14);
    if (id == 1) {
      a.rotation.z = s * 1.1;
      a.rotation.x = .55 * s;
    }
    let l = id == 4 ? 2.37 - i * .33 : id == 5 ? 2.26 : 1.31;
    ball(a, i % 2 ? body : feather, 0, 0, l, .52, .124, l + .24);
    curve(a, light, [V(0, .13, 0), V(.26, .14, l), V(0, .13, 2 * l)], .029);
    tails.push(a);
  }
  return (t, a, d, heal) => {
    wings.forEach((w, i) => {
      w.rotation.z = (i ? 1 : -1) * ((bird ? .68 : .39) * sin(t * [0, 4, 3, 2, 5, 1][id]) + .11 - d[i] * .52);
      w.rotation.x = .12 * cos(t * 3);
    });
    bones.forEach((b, i) => {
      let k = i / n,
        s = sin(t * (id == 5 ? 1.72 : 3.66) - k * 6);
      b.position.set((id == 5 ? 0 : s) * k * (id == 3 ? 2.7 : 1.21), id == 5 || bird ? s * k * .98 : .19 * s, 1.4 + i * .62);
      b.rotation.y = s * .36;
    });
    tails.forEach((o, i) => o.rotation.x = sin(t * 3 + i) * .35);
    injury.value = max(...d);
    head.rotation.y = .21 * a;
    body.emissive.setRGB(heal * .7, heal * .41, 0);
  };
}
