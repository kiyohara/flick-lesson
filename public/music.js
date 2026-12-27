"use strict";
// 練習中の曲（自作）。音源ファイルは使わず、ここで1周分の波形を組み立てる。
// 入力の処理を妨げないよう、ブラウザでは sound.js が Worker として動かす。
const RATE = 32000, TEMPO = 108, SWING = .07;

// 1小節 = 低音, 和音, 旋律 [拍, 高さ]…。高さは MIDI の番号で、60 が中央のド。
const C = [48, [64, 67, 69]], GB = [47, [62, 67, 71]], AM = [45, [64, 67, 69]], EM = [40, [62, 67, 71]],
  F = [41, [65, 69, 72]], DM = [50, [65, 69, 72]], G = [43, [65, 69, 71]], GS = [43, [65, 69, 74]];
const A = [
  [C, [0, 76], [.5, 79], [1.5, 76], [2.5, 72], [3, 74]], [GB, [0, 74], [1, 71], [1.5, 74], [3, 67]],
  [AM, [0, 72], [.5, 76], [1.5, 72], [2.5, 69], [3, 71]], [EM, [0, 71], [1.5, 67], [2.5, 71]],
  [F, [0, 69], [.5, 72], [1.5, 77], [2.5, 76], [3, 72]], [EM, [0, 79], [1.5, 76], [2.5, 74], [3, 71]]];
const TURN = [[DM, [0, 72], [.5, 74], [1.5, 77], [2.5, 74], [3, 72]], [G, [0, 74], [1, 71], [2, 74], [3, 79]]];
const CLOSE = [[GS, [0, 72], [.5, 74], [1.5, 77], [2, 74], [3, 71]], [C, [0, 72], [.5, 76], [1, 79], [2, 84]]];
const B = [
  [F, [0, 81], [1.5, 79], [2.5, 77], [3, 76]], [G, [0, 79], [1.5, 74]],
  [EM, [0, 79], [1.5, 76], [2.5, 74], [3, 71]], [AM, [0, 76], [1.5, 72]],
  [DM, [0, 77], [1, 76], [2, 74], [3, 72]], [G, [0, 74], [1.5, 71], [2.5, 74], [3, 77]],
  [C, [0, 76], [1.5, 79], [2.5, 84]], [G, [1, 79], [2, 77], [3, 74]]];
const SONG = [...A, ...TURN, ...A, ...CLOSE, ...B, ...A, ...CLOSE];

// 音色。[倍音の倍率, 大きさ, 余韻の秒数]…
const VOICES = {
  bell: [[1, 1, .34], [2, .22, .2], [4, .16, .07]],    // 旋律。木琴と鉄琴の間くらい
  sparkle: [[1, 1, .3], [3, .12, .08]],                // 旋律の1オクターブ上で光らせる
  pluck: [[1, 1, .15], [2, .3, .09], [3, .1, .05]],    // 和音を軽く刻む
  bass: [[1, 1, .24], [2, .3, .12], [3, .08, .06]],
};

function compose() {
  const beat = 60 / TEMPO, length = Math.round(SONG.length * 4 * beat * RATE);
  const left = new Float32Array(length), right = new Float32Array(length), send = new Float32Array(length);
  const made = new Map();
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647 * 2 - 1;

  function sound(key, seconds, wave) {
    if (!made.has(key)) {
      const data = new Float32Array(Math.round(seconds * RATE));
      for (let i = 0; i < data.length; i++) {
        const t = i / RATE;
        data[i] = wave(t) * Math.min(1, t / .004) * Math.min(1, (seconds - t) / .02);
      }
      made.set(key, data);
    }
    return made.get(key);
  }
  // 曲の終わりをはみ出した余韻は先頭に重ね、繰り返しの継ぎ目をなくす。
  function put(bar, at, data, level, pan = 0, wet = .2) {
    const offbeat = at % 1 === .5 ? SWING : 0, start = Math.round((bar * 4 + at + offbeat) * beat * RATE);
    for (let i = 0; i < data.length; i++) {
      const n = (start + i) % length, value = data[i] * level;
      left[n] += value * (1 - pan);
      right[n] += value * (1 + pan);
      send[n] += value * wet;
    }
  }
  function note(voice, pitch) {
    const parts = VOICES[voice], turn = 2 * Math.PI * 440 * 2 ** ((pitch - 69) / 12);
    return sound(voice + pitch, parts[0][2] * 5.5, t =>
      parts.reduce((sum, [ratio, amount, decay]) => sum + amount * Math.exp(-t / decay) * Math.sin(turn * ratio * t), 0));
  }
  let before = 0;
  const kick = sound("kick", .22, t => Math.exp(-t / .06) * Math.sin(2 * Math.PI * (52 * t + 1.6 * (1 - Math.exp(-t / .025)))));
  const brush = sound("brush", .12, t => { const now = random(), high = now - before; before = now; return Math.exp(-t / .03) * high * .5; });
  const shake = sound("shake", .06, t => { const now = random(), high = now - before; before = now; return Math.exp(-t / .013) * high * .5; });
  // 泡がはじけるような、短く上がる音
  const bubble = from => sound("bubble" + from, .09, t => Math.exp(-t / .028) * Math.sin(2 * Math.PI * (from * t + from * 5 * t * t)));

  SONG.forEach(([[bass, chord], ...melody], bar) => {
    const calm = bar >= 16 && bar < 20, last = bar >= 24;
    put(bar, 0, note("bass", bass), .3, 0, .03);
    put(bar, 1.5, note("bass", bass), .2, 0, .03);
    put(bar, 2, note("bass", bass + 7), .22, 0, .03);
    if (!calm) put(bar, 3.5, note("bass", bass + 12), .14, 0, .03);
    for (const at of calm ? [.5, 2.5] : [.5, 1.5, 2.5, 3]) chord.forEach((pitch, i) => put(bar, at, note("pluck", pitch), .075, (i - 1) * .35));
    for (const [at, pitch] of melody) {
      put(bar, at, note("bell", pitch), .25, .08, .3);
      if (last) put(bar, at, note("sparkle", pitch + 12), .05, -.4, .5);
    }
    if (!calm) for (const at of [0, 2]) put(bar, at, kick, .24, 0, 0);
    for (const at of [1, 3]) put(bar, at, brush, .12, .1, .15);
    for (let at = 0; at < 4; at += .5) put(bar, at, shake, at % 1 ? .07 : .035, -.3, .05);
    if (bar % 4 === 3) [900, 1200, 1050, 1500].forEach((from, i) => put(bar, 3 + i * .25, bubble(from), .045, i % 2 ? .5 : -.5, .5));
  });

  // 部屋の響き。2周回し、2周目だけを使うと、終わりの響きも先頭につながる。
  [[left, [1123, 1361, 1559, 1801]], [right, [1181, 1423, 1613, 1867]]].forEach(([side, delays]) => {
    for (const size of delays) {
      const line = new Float32Array(size);
      let soft = 0;
      for (let i = 0; i < length * 2; i++) {
        const out = line[i % size];
        soft += (out - soft) * .45;
        line[i % size] = send[i % length] + soft * .78;
        if (i >= length) side[i - length] += out * .22;
      }
    }
  });
  return { rate: RATE, channels: [left, right] };
}

if (typeof module === "object") module.exports = compose;
else {
  const song = compose();
  postMessage(song, song.channels.map(channel => channel.buffer));
}
