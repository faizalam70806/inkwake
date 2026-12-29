// GLSL terrain library and procedural world batches. Coordinates use Y up.
const noiseBytes = new Uint8Array(256 * 256 * 4),
  randomNoise = rnd(747);
for (let i = 0; i < noiseBytes.length; i++) noiseBytes[i] = randomNoise() * 255;
const noiseTex = new T.DataTexture(noiseBytes, 256, 256, T.RGBAFormat);
noiseTex.wrapS = noiseTex.wrapT = T.RepeatWrapping;
noiseTex.minFilter = noiseTex.magFilter = T.LinearFilter;
noiseTex.needsUpdate = true;
U.grain = {
  value: noiseTex
};
const shared = `
uniform sampler2D grain,area,heights;
uniform float quality,versus;uniform vec3 riderAt;
float heightAt(vec2 p){return texture2D(heights,p/512.+.5).r*180.;}
float shadowAt(vec3 p){
 if(quality<1.||max(abs(p.x),abs(p.z))>210.)return 1.;
 float shade=0.;
 for(int i=1;i<7;i++){
 float u=float(i*i)*1.5;
 if(quality<2.&&i>3)break;
 shade=max(shade,smoothstep(0.,4.+u*.24,heightAt(p.xz+vec2(.48,-.42)*u)-p.y-u-1.));
 }
 return 1.-.28*shade;
}
uniform vec3 paper;
uniform float time,tint,night,storm,dusk,intro,camRatio,region,flash,bleach;
float n(vec2 p){return texture2D(grain,p*.00390625).r;}
float f(vec2 p){return .52*n(p)+.26*n(p*2.6)+.14*n(p*6.5)+.08*n(p*14.);}
float restore(vec2 p){vec2 uv=p/440.+.5;if(any(greaterThan(abs(uv-.5),vec2(.5))))return 0.;
vec4 a=texture2D(area,uv);if(a.a==0.)return 0.;return smoothstep(.02,.97,a.a+(f(p*.48)-.5)*.44);}
vec3 air(){return mix(mix(paper,vec3(1.,.65,.43),dusk*.53),vec3(.105,.135,.235),night)*(1.-storm*.33)+flash;}
`;
let sky = mesh(scene, new T.SphereGeometry(970, 32, 20), new T.ShaderMaterial({
  uniforms: U,
  side: T.BackSide,
  depthWrite: false,
  vertexShader: `
varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: shared + `
varying vec3 ray;void main(){
vec3 r=normalize(ray);vec2 p=r.xz/(.08+abs(r.y))*.63+vec2(.012*time,0.);
float vapor=f(p*2.5);float c=smoothstep(.37,.69,vapor);
vec3 col=mix(air(),mix(vec3(.57,.65,.69),vec3(.44,.54,.97),tint),smoothstep(-.06,.72,r.y)*(.98-.8*night));
col=mix(col,vec3(.037,.052,.14),night*smoothstep(0.,.34,r.y));
col=mix(col,air()*1.04,c*.76*smoothstep(-.09,.15,r.y));
float horizon=texture2D(area,clamp((cameraPosition.xz+r.xz*57.)/440.+.5,0.,1.)).a;
col=mix(col,mix(vec3(.21,.44,.79),vec3(.95,.66,.76),c),.51*horizon*smoothstep(.01,.42,r.y));
if(region==4.||region==5.)col+=vec3(.15,.8,.58)*exp(-abs(r.y-.29-.08*sin(r.x*8.+time*.3))*14.)*(.2+.6*n(vec2(r.x*67.,time*.1)));
float d=distance(r,normalize(vec3(.257,.153,-1.)))+.003*(n(r.xy*350.)-.5);
float sun=1.-smoothstep(.130,.1315,d);
vec3 verm=mix(vec3(.95,.245,.135),vec3(.99,.48,.25),.4*f(r.xy*32.)+.17*n(r.xy*800.)-r.y);
col=mix(col,mix(verm,vec3(1.,.94,.76),night),sun*(1.-.55*smoothstep(.53,.78,f(r.xy*vec2(9.,110.)+time*.017))));
col+=vec3(.24,.092,.03)*exp(-8.*d);
col=mix(col,air(),.66*(1.-smoothstep(0.,.09,abs(r.y))));
gl_FragColor=vec4(mix(col,paper,intro),1.);}`
}));
sky.frustumCulled = false;
// Draw the opaque foreground first so depth testing skips covered sky and sea pixels.
sky.renderOrder = 100;
const water = mesh(scene, new T.PlaneGeometry(1800, 1800, 1, 1), new T.ShaderMaterial({
  uniforms: U,
  vertexShader: `
varying vec3 pt;void main(){pt=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);}`,
  fragmentShader: shared + `
varying vec3 pt;void main(){
vec2 p=pt.xz;float l=length(cameraPosition-pt);vec3 r=normalize(pt-cameraPosition);
float w=f(p*vec2(.32,2.7)+vec2(time*.35,time*.89));
float b=restore(p+vec2(w*2.-1.));
float mirror=0.;
if(quality>.5&&l<210.){
for(int i=1;i<=12;i++){
float a=float(i*i)*.86;
vec2 q=p+r.xz*a+(w-.5)*vec2(5.,3.);
if(max(abs(q.x),abs(q.y))<240.&&heightAt(q)>-r.y*a+1.){mirror=(1.-float(i)*.046);break;}
}}

float shine=pow(1.-abs(r.y),3.)*.64+.35*smoothstep(.59,.69,w);
vec3 col=mix(vec3(.055,.085,.12)+w*.13,vec3(.008,.57,.66)+vec3(.06,.36,.29)*w,b);
if(region==1.){
 vec2 v=p+vec2(time*2.,sin(time+p.x*.16));
 float lights=smoothstep(.79,.99,n(floor(v*.42)))*pow(.5+.5*sin(v.y*3.),6.);
 col+=lights*vec3(.04,.68,.98)*(.2+b*.8);
}
if(region==4.)col+=vec3(.32,.44,.5);
if(versus>.5)col=mix(col,texture2D(area,p/440.+.5).rgb,b*.83);
col=mix(col,air(),shine);
col*=1.-mirror*.69;
col*=shadowAt(pt);
vec2 off=p-riderAt.xz;
float cut=length(off/vec2(4.,2.));
col*=1.-.38*(1.-smoothstep(0.,1.45,cut))*(1.-smoothstep(2.,20.,riderAt.y));
col+=vec3(.48,.89,1.)*(1.-smoothstep(2.,6.,riderAt.y))*exp(-abs(fract(length(off)*.35-time*1.9)-.5)*21.)*(1.-smoothstep(4.,14.,length(off)));
col+=vec3(1.,.46,.26)*max(0.,1.-length(vec2(r.x-.305,r.y+.12)+vec2(w-.5,0.)*.36)*6.)*smoothstep(.44,.7,w);
col=mix(col,air(),smoothstep(24.,300.,l)*.98);
float d=length(p-vec2(0.,120.));float wave=d-max(0.,time-.81)*9.;
float rip=smoothstep(.65,1.,sin(wave*2.1))*(1.-smoothstep(-4.,0.,wave))*smoothstep(-19.,-5.,wave);
col=mix(col,mix(paper,vec3(.025,.034,.05),max(rip,1.-smoothstep(-15.,-5.,wave+w*3.))),intro);
gl_FragColor=vec4(col,1.);}`
}));
water.rotation.x = -PI / 2;
water.renderOrder = 90;
const landVS = shared + `
attribute vec3 dye;
attribute vec4 fx;
varying vec3 pt,hue,nor;
varying float kind,amount;
void main(){
vec3 pos=position;
#ifdef USE_INSTANCING
pos=(instanceMatrix*vec4(pos,1.)).xyz;
hue=instanceColor;
nor=normalize(mat3(instanceMatrix)*normal);
kind=KIND;
#else
hue=dye;nor=normal;kind=fx.x;
#endif
pt=(modelMatrix*vec4(pos,1.)).xyz;
amount=texture2D(area,pt.xz/440.+.5).a;
#ifdef USE_INSTANCING
if(kind==2.||kind==5.){
vec3 core=instanceMatrix[3].xyz;
pt=core+(pt-core)*(.82+.29*amount);
pt.x+=.24*sin(time*1.5+pt.z*.42+pt.y*.13);pt.y+=amount*.36;}
if(kind==7.)pt.y+=sin(time*1.5+pt.z)*.44;
if(kind==8.){pt.y-=(1.-amount)*1.6;pt.x+=amount*.28*sin(time*3.+pt.z*6.);}
#else
if(kind==3.||kind==4.){float a=1.-smoothstep(fx.y,fx.y+.42,amount);pt.y-=fx.z*a-.32*sin(a*6.283);
if(fx.y>.29)pt.z+=sin(fx.y*56.)*1.11*a;
pt.x+=fx.w*a;
if(abs(fx.w)>.1)pt.x+=sign(fx.w)*a*(pt.y-floor(pt.y/8.)*8.)*.11;
if(fx.y==.17){float start=fx.z-1.;pt.x+=fx.w*start*a*.43;}}
if(kind==6.)pt.x+=sin(pt.y*.34+time*1.6)*.22;
#endif
gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);}`;
const landFS = shared + `
varying vec3 pt,hue,nor;varying float kind,amount;
void main(){
vec3 N=normalize(nor);
float l=length(pt-cameraPosition);
vec2 p=vec2(pt.x+pt.z*.79,pt.y+pt.z*.07);
float noise=f(p*vec2(1.18,.23));
float light=.68+.35*dot(N,normalize(vec3(-.45,.74,-.47)));
float a=kind>1.5?amount:max(amount,restore(pt.xz));
float edge=abs(dot(N,normalize(pt-cameraPosition)));
vec3 base=hue;
if(kind<.5){
float grainy=.52*noise+.48*f(p*vec2(.19,.055));
base=mix(vec3(.065,.09,.12),vec3(.59,.62,.57),smoothstep(.22,.76,grainy));
if(N.y>.48)base=mix(base,vec3(.11,.42,.29),.78);
if(region==4.)base+=vec3(.3,.37,.44);
light*=.77+.26*smoothstep(.2,.65,noise)+.19*step(.56,grainy);
}
if(kind==2.||kind==5.)light*=.73+.51*f(p*3.);
if(kind==6.){base=vec3(.21,.96,1.0);light=.74+.55*n(vec2(p.x*2.,pt.y*.135+time*2.6));}
vec3 col=base*light;
float gray=dot(col,vec3(.28,.58,.14));
if(kind==2.)gray*=.6;
if(kind==5.)gray=gray*1.21+.13;
if(kind==4.||kind==7.){col=vec3(1.55,.59,.105);gray=.48; if(region==1.)a=max(a,.91);}
col=mix(vec3(.91,.975,1.)*gray,col,a);
col*=.9+.13*noise+.09*n(p*13.+floor(time*6.)*.023);
if(edge<.09+.11*noise)col*=.51;
col+=vec3(.15,.76,.63)*(1.-abs(a*2.-1.));
if(l<112.&&kind!=4.&&kind!=7.)col*=shadowAt(pt);
if(versus>.5)col=mix(col,texture2D(area,pt.xz/440.+.5).rgb,a*.53);
if(kind!=7.&&kind!=4.)col*=1.-night*.57;
float fog=1.-exp(-max(0.,l-14.)*.0059);
fog+=.41*exp(-abs(pt.y-16.)*.064)*smoothstep(35.,140.,l);
fog+=.29*smoothstep(.39,.79,f(vec2(pt.x*.027+time*.028,pt.y*.16+pt.z*.008)))*smoothstep(42.,180.,l);
gl_FragColor=vec4(mix(col,air(),clamp(fog,0.,1.)),1.);}`;

function landMat(kind = 0) {
  return new T.ShaderMaterial({
    uniforms: U,
    defines: {
      KIND: kind + '.0'
    },
    vertexShader: landVS,
    fragmentShader: landFS,
    side: T.DoubleSide
  });
}
let batch, instances, random;
const altitude = new Uint8Array(256 * 256),
  heightTex = new T.DataTexture(altitude, 256, 256, T.RedFormat);
heightTex.magFilter = heightTex.minFilter = T.LinearFilter;
U.heights = {
  value: heightTex
};
U.riderAt = {
  value: V(0, 90, 0)
};

function heightMap() {
  altitude.fill(0);
  for (let o of obstacles) {
    if (o.b > 1 && o.type != 'shrine') continue;
    for (let j = max(0, floor((o.z - o.r) * .5) + 128); j <= min(255, 128 + (o.z + o.r) / 2); j++) for (let i = max(0, floor((o.x - o.r) * .5) + 128); i <= min(255, 128 + (o.x + o.r) / 2); i++) {
      if (hypot(i * 2 - 255 - o.x, j * 2 - 255 - o.z) < o.r) altitude[j * 256 + i] = max(altitude[j * 256 + i], clamp(o.h / 180) * 255);
    }
  }
  heightTex.needsUpdate = true;
}

function begin() {
  batch = {
    p: [],
    c: [],
    fx: [],
    i: []
  };
}

function vert(x, y, z, c, k = 0, delay = 0, drop = 0, dx = 0) {
  batch.p.push(x, y, z);
  batch.c.push(c.r, c.g, c.b);
  batch.fx.push(k, delay, drop, dx);
}

function quad(a, b, c, d) {
  batch.i.push(a, b, d, b, c, d);
}

function finish() {
  if (!batch.p.length) return;
  let g = new T.BufferGeometry();
  for (let [attr, key, size] of [['position', 'p', 3], ['dye', 'c', 3], ['fx', 'fx', 4]]) g.setAttribute(attr, new T.Float32BufferAttribute(batch[key], size));
  g.setIndex(batch.i);
  g.computeVertexNormals();
  mesh(world, g, landMat());
  begin();
}

function shape(g, color, x, y, z, sx, sy, sz, k = 1, t = 0, drop = 0, dx = 0, rot = 0) {
  let p = g.attributes.position,
    i = batch.p.length / 3,
    c = C(color);
  for (let j = 0; j < p.count; j++) vert(x + p.getX(j) * sx * cos(rot) - p.getY(j) * sy * sin(rot), y + p.getY(j) * sy * cos(rot) + p.getX(j) * sx * sin(rot), z + p.getZ(j) * sz, c, k, t, drop, dx);
  if (g.index) for (let a of g.index.array) batch.i.push(i + a);else for (let j = 0; j < p.count; j++) batch.i.push(i + j);
}
const cube = new T.BoxGeometry(),
  log = new T.CylinderGeometry(.5, .64, 1, 6),
  leaf = new T.IcosahedronGeometry(1, 0);
const box = (...a) => shape(cube, ...a);

function instance(k, c, x, y, z, w, h, d, rot = 0) {
  let m = new T.Matrix4().makeRotationFromEuler(new T.Euler(0, random() * tau, rot));
  m.scale(V(w, h, d));
  m.setPosition(x, y, z);
  (instances[k] ??= []).push([m, C(c)]);
}

function plants() {
  for (let [k, list] of Object.entries(instances)) {
    // Three r128 culls an InstancedMesh by geometry bounds. Bound each
    // patch in world space, including the sway of the outer branches.
    const patches = new Map();
    const material = landMat(+k);
    for (const entry of list) {
      const m = entry[0].elements;
      const key = floor(m[12] / 95) * 100 + floor(m[14] / 95);
      if (!patches.has(key)) patches.set(key, []);
      patches.get(key).push(entry);
    }
    for (const entries of patches.values()) {
      const geometry = k == 7 ? log.clone() : leaf.clone();
      const inst = new T.InstancedMesh(geometry, material, entries.length);
      const box = new T.Box3();
      const position = V();
      let radius = 0;
      entries.forEach(([m, c], i) => {
        inst.setMatrixAt(i, m);
        inst.setColorAt(i, c);
        box.expandByPoint(position.setFromMatrixPosition(m));
        radius = max(radius, m.getMaxScaleOnAxis());
      });
      geometry.boundingSphere = box.getBoundingSphere(new T.Sphere());
      geometry.boundingSphere.radius += radius * 1.4 + 2;
      inst.frustumCulled = true;
      world.add(inst);
    }
  }
}

function obstacle(x, z, r, b, h, type = 'rock') {
  let o = {
    x,
    z,
    r,
    b,
    h,
    type
  };
  obstacles.push(o);
  // Include the collision margin even when a bounding volume straddles a cell.
  r = (type === "rock" ? r * 1.15 : r) + 2;
  for (let i = floor((x - r) / 30); i <= floor((x + r) / 30); i++) for (let j = floor((z - r) / 30); j <= floor((z + r) / 30); j++) {
    let k = i * 100 + j;
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(o);
  }
  return o;
}

function nearby(p) {
  return cells.get(floor(p.x / 30) * 100 + floor(p.z / 30)) || [];
}

function tree(x, y, z, h, flower = false) {
  let bend = (random() - .5) * .74;
  shape(log, 0x211f25, x, y + h * .32, z, h * .087, h * .8, h * .089, 1, 0, 0, 0, bend * .48);
  let col = flower ? random() < .6 ? 0xff9eb6 : 0xffc8ce : zone == 2 ? 0xe6ae27 : random() < .5 ? 0x105444 : 0x1f7661;
  for (let i = 0; i < 5; i++) {
    let t = i / 5,
      s = (1 - t * .58) * h * .39,
      l = (i % 2 ? 1 : -1) * s * .72 - bend * h * .18,
      Y = y + h * (.48 + t * .56);
    shape(log, 0x241d21, x + l * .52, Y - h * .09, z, h * .038, h * .39, h * .035, 1, 0, 0, 0, -Math.sign(l) * .97);
    for (let j = 0; j < (opt.quality == 0 ? 2 : 4); j++) instance(flower ? 5 : 2, col, x + l + (random() - .5) * s * 1.9, Y + random() * s * .46, z + (random() - .5) * s, s * (.44 + random() * .51), s * (flower ? .61 : .26), s * .61);
  }
}

function hill(x, z, r, h, base = -15, far = false) {
  let n = far ? 15 : opt.quality == 0 ? 23 : 36,
    steps = far ? 7 : opt.quality == 0 ? 11 : 17,
    seed = random() * 90,
    ix = batch.p.length / 3;
  for (let j = 0; j <= steps; j++) for (let i = 0; i < n; i++) {
    let a = i * tau / n,
      t = j / steps,
      rough = sin(a * 7 + seed + t * 3) * .112 + sin(a * 13 - t * 2) * .114 + sin(4 * a + seed) * .18 + random() * .12;
    let radius = r * (j == steps ? 0 : (base > 0 ? pow(t, .68) : 1.4 - .54 * t) * (1 + rough) * (j == steps - 1 ? .8 : 1) * (far ? 1.35 - .96 * t : 1));
    vert(x + radius * sin(a), mix(base, h, t) + (j >= steps - 1 ? j == steps ? 0 : (h - base) / steps : (random() - .5) * 3), z + radius * cos(a), C(0x334444));
    if (j) {
      let b = ix + j * n + i,
        c = ix + j * n + (i + 1) % n;
      quad(b - n, c - n, c, b);
    }
  }
  if (!far) {
    obstacle(x, z, r * 1.01, base, h);
    for (let j = 0; j < r * (opt.quality == 0 ? .29 : .67); j++) {
      let a = random() * tau,
        s = random() * .81 * r;
      tree(x + s * sin(a), h - .28, z + s * cos(a), 2 + random() * 6, zone == 0 && random() < .34);
    }
    if (zone == 0 || zone == 2) for (let j = 0; j < r * 2; j++) {
      let a = random() * tau,
        b = r * .79 * random();
      instance(8, zone == 0 ? 0xf788a7 : 0xffad13, x + b * sin(a), h + .76, z + b * cos(a), .51, .32, .57);
    }
    for (let j = 0; j < r * 3; j++) instance(8, 0x6fc630, x + (random() - .5) * r, h + .4, z + (random() - .5) * r, .24, 1, .24);
  }
  finish();
}

function falls(x, y, z, w) {
  for (let i = 0; i < 9; i++) {
    let s = w * (.05 + .1 * random());
    shape(log, 0xdddddd, x + w * (random() - .5), y * .49, z + random() * 1.6, s, y * 1.03, s, 6);
  }
  winds.push(V(x, y, z));
}

function shrine(x, y, z, levels = 3, s = 1) {
  const wood = 0xa12013,
    roof = 0x18252d;
  let part = (c, X, Y, Z, w, h, d, t, a = 0) => box(c, x + X * s, y + Y * s, z + Z * s, w * s, h * s, d * s, c == 0xffcc33 ? 4 : 3, t, s * (t * 4.3 + random() * 1.1), a * s);
  part(0x564e47, 0, .46, 0, 12, 1, 11, 0);
  for (let j = 0; j < levels; j++) {
    let Y = 1 + 5.45 * j,
      w = 6 - j * .62;
    part(0x673324, 0, Y + 1.7, 0, w * 1.13, 3.45, w, .05);
    for (let a of [-1, 1]) for (let b of [-1, 1]) {
      part(wood, a * w * .73, Y + 1.9, b * w * .69, .52, 4, .52, .17, a * .7);
      part(0xffcc33, a * w * .59, Y + 2.35, b * w * .75, .68, 1.21, .67, .55);
    }
    for (let i = -3; i <= 3; i++) part(0xffcc33, i * w * .14, Y + 1.8, w * .515, w * .087, 1.81, .23, .52);
    for (let t of [0, 3.2]) part(wood, 0, Y + t, 0, 2 * w, .43, 1.82 * w, .22);
    for (let i = 0; i < 8; i++) {
      let f = i / 8,
        a = w * (1.23 - .93 * f);
      part(roof, 0, Y + 3.65 + f * f * 2.52, 0, a * 2, .49, a * 2, .3 + .22 * f);
      if (i < 3) for (let sign of [-1, 1]) shape(cube, roof, x + sign * 1.07 * w * s, y + (Y + 4 + i * .14) * s, z, .56 * w * s, .3 * s, w * 2.5 * s, 3, .35, 2, sign, sign * .35);
    }
  }
  let h = 1 + levels * 5.45;
  part(roof, 0, h + 2, 0, .31, 5, .31, .4);
  for (let j = 0; j < 6; j++) part(0xab8533, 0, h + j * .54, 0, 1.8 - j * .2, .22, 1.8 - j * .2, .5);
  // The square eaves extend well beyond the pillars.
  obstacle(x, z, 8.5 * s, y, y + (h + 2) * s, 'shrine');
  points.push(V(x, y, z));
  finish();
}

function gate(x, y, z, s) {
  for (let i = -10; i <= 10; i++) {
    let sag = 1 - i * i * .01;
    shape(cube, 0xbf9551, x + .47 * i * s, y + (10.1 - sag * 1.23) * s, z + s * .66, s * .55, s * .13, s * .14, 3, .47, s * 1.72 * sag);
    if (i % 4 == 0) shape(cube, 0xffead1, x + .47 * i * s, y + (9.64 - sag * 1.23) * s, z + s * .66, s * .19, s * .71, s * .12, 3, .49, s * 1.8 * sag);
  }
  for (let a of [-1, 1]) {
    shape(log, 0xe0381f, x + a * 5 * s, y + 6 * s, z, 1 * s, 12 * s, 1 * s, 3, .12, 2.7, a * .7, a * .055);
    instance(7, 0xff6622, x + a * 4 * s, y + 8 * s, z, .84 * s, 1.35 * s, .84 * s);
    obstacle(x + a * 5 * s, z, .87 * s, y, y + 12 * s, 'gate');
  }
  box(0xb62119, x, y + 9.3 * s, z, 14 * s, .64 * s, .7 * s, 3, .32, 2);
  box(0xd12615, x, y + 11.8 * s, z, 16 * s, .93 * s, 1.1 * s, 3, .38, 2.6);
  box(0x18212a, x, y + 12.55 * s, z, 17 * s, .55 * s, 1.6 * s, 3, .51, 3);
  box(0xcd9321, x, y + 10.52 * s, z, 1.3 * s, 2 * s, 1 * s, 3, .52, 2);
}

function bridge(x, y, z, len) {
  for (let j = 0; j <= len; j++) {
    let t = j / len,
      h = y + sin(t * PI) * 3,
      X = x + j - len / 2;
    box(0x8b3121, X, h, z, .99, .5, 4, 3, t * .55, random() * 5);
    if (j % 3 == 0) {
      obstacle(X, z, 2.2, h - .7, h + 1.2, 'gate');
      for (let a of [-1, 1]) {
        box(0xb72a21, X, h + 1, z + 1.9 * a, .24, 2.3, .24, 3, .31, 3);
        box(0xb72a21, X, h + 1.8, z + 1.9 * a, 3.1, .24, .26, 3, .45, 3);
      }
    }
  }
  finish();
}

function landscape() {
  if (world) {
    dispose(world);
  }
  world = group(scene);
  random = rnd(802 + zone * 88);
  obstacles = [];
  cells.clear();
  instances = {};
  points = [];
  winds = [];
  birds = [];
  U.region.value = zone;
  begin();
  for (let j = 0; j < 64; j++) {
    let a = j * tau / 64,
      r = 295 + random() * 165;
    hill(sin(a) * r, cos(a) * r, 20 + random() * 35, 28 + random() * 92, -30, true);
  }
  let places = [[36, 74, 15, 48], [-38, 67, 15, 30], [0, 34, 11, 18], [-74, -7, 24, 95], [96, -35, 19, 91], [-39, -51, 11, 43], [26, -88, 14, 44], [0, -158, 25, 22], [112, 96, 17, 38], [-126, 118, 26, 56]];
  for (let j = 0; j < 65; j++) {
    let x = random() * 420 - 210,
      z = random() * 420 - 210,
      r = 8 + random() * 15;
    if (x > 0 && z < 0 && x < 74 && x > 10 && z > -135 || abs(x) < 48 && z > 0 || places.some(a => hypot(a[0] - x, a[1] - z) < a[2] + r + 7)) continue;
    places.push([x, z, r, 14 + random() * (zone == 1 ? 12 : 77)]);
  }
  places.forEach(([x, z, r, h], j) => {
    if (zone == 1) h *= .17;
    if (zone == 3) h *= .48;
    let base = j % 4 == 1 || zone == 5 ? h * .44 : -16;
    hill(x, z, r, h, base);
    if (j % 4 == 0 || zone == 1 || zone == 3) shrine(x, h, z, j == 0 ? 4 : 1 + j % 3, j === 0 ? .93 : .9);else if (j % 3 === 2) gate(x, h, z, 1.4);
    if (j % 3 != 1) falls(x, h, z + r * 1.08, r * .35);
  });
  if (zone == 0) {
    tree(15, 18, 116, 13);
    hill(22, 116, 9, 18);
    bridge(-2, 24, 68, 59);
    bridge(-6, 41, -71, 66);
  }
  // Decorative detail must not shift gate layouts or collisions across devices.
  random = rnd(32791 + zone);
  moreLand();
  finish();
  plants();
  heightMap();
  for (let j = 0; j < 42; j++) {
    let bird = group(world, random() * 155 - 72, 32 + random() * 45, random() * 148 - 90);
    for (let s of [-1, 1]) {
      let wing = mesh(bird, new T.ConeGeometry(.24, 1.54, 4), 0x172027, s * .68, 0, 0);
      wing.rotation.z = -s * 1.3;
    }
    birds.push(bird);
  }
}

function moreLand() {
  if (zone == 1) for (let i = 0; i < 2100; i++) {
    let x = random() * 440 - 220,
      z = random() * 440 - 220;
    instance(7, 0xff8727, x, .84 + random() ** 6 * 46, z, .9, 1.28, .91);
  }
  if (zone == 2) for (let i = 0; i < 244; i++) {
    let x = random() * 400 - 200,
      z = random() * 410 - 210,
      h = 29 + random() * 73;
    if (abs(x) < 14) continue;
    for (let j = 0; j < 6; j++) {
      shape(log, 0xc9a629, x, (j + .5) * h / 6, z, 1.6, h / 6, 1.6);
      shape(log, 0x223522, x, j * h / 6, z, 1.93, .63, 1.93);
      for (let a of [-1, 1]) instance(2, 0xd19f24, x + a * 1.45, j * h / 6 + 2, z, 4, .21, 1, a * .5);
    }
    obstacle(x, z, 1.2, 0, h);
  }
  if (zone == 3) {
    for (let i = 0; i < 28; i++) {
      let x = i < 22 ? (i % 6 - 2.5) * 45 : 21 * cos(i * PI / 3),
        z = i < 22 ? floor(i / 6) * 68 - 120 : 21 * sin(i * PI / 3),
        y = i < 22 ? 105 + random() * 31 : 74 + random() * 12;
      let before = world.children.length;
      shrine(x, 0, z, 4, i < 22 ? 1.52 : .86);
      let o = world.children[before];
      o.rotation.x = PI;
      o.position.set(0, y, z * 2);
      let obs = obstacles.at(-1);
      obs.b = y - obs.h;
      obs.h = y;
      points.at(-1).y = y - 25;
    }
  }
  if (zone == 4) for (let i = 0; i < 165; i++) {
    let x = random() * 408 - 204,
      z = random() * 410 - 210,
      h = 19 + random() * 74;
    if (abs(x) < 23) continue;
    shape(new T.ConeGeometry(6, h, 5), 0x71afff, x, h * .5, z, 1, 1, 1, 1, 0, 0, 0, (random() - .5) * .34);
    obstacle(x, z, 3, 0, h);
  }
  if (zone == 5) for (let i = 0; i < 140; i++) {
    let x = random() * 400 - 200,
      z = random() * 400 - 200;
    instance(2, 0x573893, x, random() * 114, z, 2, 4, 2);
  }
}
