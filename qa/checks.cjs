// Run against a fresh page. Expects a Playwright Page already on the local game.
const assert = require('node:assert/strict')
module.exports=async function check(page) {
  const report=await page.evaluate(()=>{
    title()
    start(6)
    const p=(x,z)=>V(x,55,z)
    const square=[p(-10,-10),p(10,-10),p(10,10),p(-10,10)]
    let first=capture(square),same=capture(square)
    let contested=capture(square,2),recapture=capture(square)
    const crossXZ=cross(p(-5,-5),p(5,5),V(-5,33,5),V(5,33,-5))
    let bow=capture([p(20,20),p(60,60),p(20,60),p(60,20)])
    start(0)
    function fly(n,control){
      keys=control
      for(let i=0;i<n&&stage==='play';i++){
        clock+=1/60
        tick(1/60)
        if(i%5===0)visuals(5/60)
      }
    }
    fly(152,{Space:true,KeyW:true})
    fly(37,{KeyW:true})
    fly(237,{KeyW:true,KeyD:true,draw:true})
    fly(74,{KeyW:true})
    fly(261,{KeyW:true,KeyA:true,draw:true})
    fly(153,{KeyW:true})
    const journey={stage,won:G.won,loops:G.loops,score:G.score,area:pct(),open:save.open}
    home()
    menuAction(1)
    const nextChapter=zone===1 && stage==='play' && save.run?.zone===1 && !!save.run?.pos
    G.boost=.1
    fly(25,{ShiftLeft:true})
    const recovered=G.boost>4 && G.exhausted
    G.revive=1;G.cd[1]=3;checkpoint()
    const copy=save.run.g.cd[1]
    start(0,zone,true)
    fly(1,{})
    const stateSaved=G.revive===1 && G.cd[1]<copy && save.run.g.cd[1]===copy
    start(5);let phases=[]
    for(let hp of [90,60,30]){boss.hp=hp;tick(1/60);phases.push(G.phase)}
    hurt(16,0)
    const wing=G.damage[0]
    repair(25);G.inv=0;cast(3);hurt(10)
    const shield=G.hp
    foes[0].o.position.copy(G.pos);cast(1);tick(1/60)
    const kills=G.kills
    G.pos.copy(pools[0].o.position)
    absorb(1/60)
    const singleUse=pools[0].wait===Infinity
    G.shield=G.inv=0;hurt(120)
    let lost=stage==='result'&&!G.won
    start(3,0,false,12345)
    let course=track.map(q=>q.toArray())
    start(3,0,false,12345)
    let deterministic=JSON.stringify(course)===JSON.stringify(track.map(q=>q.toArray()))
    G.pos.set(0,42,86)
    modeTick(1/60,0)
    const flyby=G.gate
    G.pos.z=84
    modeTick(1/60,0)
    const pass=G.gate
    for(let i=1;i<18;i++){
      const gate=hoops[i].o, normal=V(0,0,1).applyQuaternion(gate.quaternion)
      G.gateFrom.copy(gate.position).addScaledVector(normal,2)
      G.pos.copy(gate.position).addScaledVector(normal,-2)
      modeTick(1/60,0)
    }
    const finishedRace=stage==='result'&&G.won&&G.gate===18
    const timers=[]
    for(const [m,time] of [[1,120],[2,60],[4,180]]){
      start(m)
      G.time=time-.005
      G.score=50;disk(G.pos,15)
      tick(1/60)
      timers.push(stage==='result'&&G.won)
    }
    start(6);G.ink=0;G.pos.y=2;G.time=.16
    fly(20,{draw:true})
    const dry=G.area[1]===0&&G.dry
    pause();playback();stopReplay();resume();end(true)
    const freeFlight=G.won&&stage==='result'
    start(5,5)
    tick(1/60);updateView(0,true)
    const spawnClear=cam.position.distanceTo(whale.o.position)>80
    hidden=true;drawHUD()
    const hid=hud.hidden
    hidden=false;drawHUD()
    const toggled=hid&&!hud.hidden
    return {spawnClear,toggled,nextChapter,recovered,stateSaved,singleUse,flyby,pass,finishedRace,timers,dry,freeFlight,first,same,contested,recapture,crossXZ:crossXZ.toArray(),bow,journey,phases,wing,shield,kills,lost,deterministic}
  })
  console.log(JSON.stringify(report,null,2))
  assert.equal(report.first.n,100)
  assert.equal(report.same.n,0)
  assert.equal(report.contested.n,100)
  assert.equal(report.recapture.fresh,0)
  assert.deepEqual(report.crossXZ,[0,55,0])
  assert.equal(report.bow.n,200)
  assert(report.journey.won && report.journey.loops>=2)
  assert.deepEqual(report.phases,[1,2,3])
  assert(report.wing>0 && report.shield===100 && report.kills>=1 && report.lost)
  assert(report.deterministic)
  assert(report.nextChapter && report.recovered && report.stateSaved && report.singleUse)
  assert.equal(report.flyby,0)
  assert.equal(report.pass,1)
  assert(report.finishedRace && report.timers.every(Boolean))
  assert(report.dry && report.freeFlight && report.spawnClear && report.toggled)
}
