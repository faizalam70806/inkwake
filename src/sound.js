// Web Audio mixer and procedural score.
// Original synthesized ambience and cues. The first interaction starts audio.
let audio,
  channels = [],
  windFilter,
  windGain,
  recordingBus,
  lastBell = -1;

function soundStart() {
  if (audio) {
    if (audio.state === 'suspended') audio.resume();
    return;
  }
  try {
    audio = new AudioContext();
    recordingBus = audio.createMediaStreamDestination?.();
    for (let i = 0; i < 3; i++) {
      let g = audio.createGain();
      g.connect(audio.destination);
      if (recordingBus) g.connect(recordingBus);
      channels.push(g);
    }
    let b = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate),
      data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    let source = audio.createBufferSource();
    source.buffer = b;
    source.loop = true;
    windFilter = audio.createBiquadFilter();
    windFilter.type = 'lowpass';
    windGain = audio.createGain();
    source.connect(windFilter).connect(windGain).connect(channels[2]);
    source.start();
    soundscape();
  } catch {}
}

function tone(hz, len, amp, bus = 1, delay = 0, ratio = 1, type = 'sine') {
  if (!audio || opt.muted) return;
  let o = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(hz, t);
  o.frequency.exponentialRampToValueAtTime(hz * ratio, t + len);
  gain.gain.setValueAtTime(.0001, t);
  gain.gain.exponentialRampToValueAtTime(amp, t + min(.07, len * .15));
  gain.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(gain).connect(channels[bus]);
  o.start(t);
  o.stop(t + len + .02);
}

function fx(name, i = 0) {
  if (name == 'restore') [220, 330, 495, 660, 990].forEach((v, j) => tone(v, 2.6, .139, 1, j * .088, 1.008));else if (name == 'roar' || name == 'storm') for (let j = 0; j < 7; j++) tone((name == 'roar' ? 95 : 64) + j * 4, 2.7, .063, 1, j * .037, .36, 'triangle');else if (name == 'hit') tone(132, .42, .29, 1, 0, .16, 'triangle');else if (name == 'call') tone(152 + save.mount * 56, 1.5, .2, 1, 0, 1.84, 'triangle');else if (name == 'spell') tone(326 + i * 61, .54 + i * .11, .12, 1, 0, .31 + i * .23, 'triangle');else if (name == 'splash') for (let j = 0; j < 10; j++) tone(240 + Math.random() * 371, .31, .046, 1, j * .028, .38);else tone(710, .18, .061);
}

function soundscape() {
  if (!audio || !windFilter) return;
  let t = audio.currentTime;
  channels.forEach((c, i) => c.gain.setTargetAtTime(opt.muted ? 0 : [opt.music, opt.effects, opt.air][i], t, .06));
  windGain.gain.value = .058 + (G?.speed || 12) * .003 + .045 * sin(clock * 2.2) ** 4 + (weather == 2 ? .09 : 0);
  windFilter.frequency.value = 280 + 4 * (G?.pos.y || 20) + 12 * (G?.speed || 0) + (G && G.pos.y < 4 ? 1200 : 0);
  if (t > lastBell) {
    lastBell = t + 3.4;
    let root = [110, 123.47, 98, 146.83, 164.81][floor(clock / 10) % 5];
    tone(root / 2, 7, .14, 0);
    tone(root * 1.5, 6, .061, 0, .6);
    tone(root * 3, 4, .044, 0, 1.21, .999);
    if (G?.phase > 1) tone(49, 2, .2, 2, 0, .69);
    if (zone == 2) tone(752, .33, .08, 2, .4, .92, 'triangle');
    if (Math.random() < .39) tone(659, 3, .051, 2, .9);
  }
}
