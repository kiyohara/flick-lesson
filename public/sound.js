"use strict";
// 効果音はここで合成する。曲は public/bgm.mp3（または bgm.m4a、bgm.wav）があればそれを、なければ music.js の自作曲を流す。
const Sound = (() => {
  const FILES = ["bgm.mp3", "bgm.m4a", "bgm.wav"];
  const MUSIC_LOUDNESS = .045;
  const WAIT = 6000; // 通信の返事を待つ時間（ミリ秒）
  const hertz = note => 440 * 2 ** ((note - 69) / 12);
  let context, effects, music, musicGain, musicLevel = 0, wanted = false, loading, failed = false, stuck = 0;

  async function song() {
    for (const file of FILES) {
      try {
        const limit = new AbortController(), timer = setTimeout(() => limit.abort(), WAIT);
        const answer = await fetch(file, { signal: limit.signal });
        clearTimeout(timer);
        if (answer.ok) return await context.decodeAudioData(await answer.arrayBuffer());
      } catch {} // 読めない音源は飛ばす
    }
    const { rate, channels } = await new Promise((resolve, reject) => {
      const worker = new Worker("music.js"), timer = setTimeout(() => { worker.terminate(); reject(new Error("timeout")); }, WAIT * 2);
      worker.onmessage = event => { clearTimeout(timer); resolve(event.data); worker.terminate(); };
      worker.onerror = event => { clearTimeout(timer); reject(event); };
    });
    const buffer = new AudioBuffer({ length: channels[0].length, numberOfChannels: channels.length, sampleRate: rate });
    channels.forEach((channel, i) => buffer.copyToChannel(channel, i));
    return buffer;
  }

  // どの曲でも同じくらいの大きさに聞こえるよう、平均の大きさから音量を決める。
  function levelFor(buffer) {
    const data = buffer.getChannelData(0);
    let sum = 0, count = 0;
    for (let i = 0; i < data.length; i += 37, count++) sum += data[i] ** 2;
    return Math.min(1, MUSIC_LOUDNESS / Math.sqrt(sum / count || 1));
  }

  // 効果音。[始まる時刻, 高さ, 大きさ, 余韻の秒数] を重ねる。
  function effect(notes, seconds) {
    const rate = 44100, buffer = new AudioBuffer({ length: Math.round(seconds * rate), sampleRate: rate }), data = buffer.getChannelData(0);
    for (const [start, pitch, level, decay] of notes) {
      const turn = 2 * Math.PI * hertz(pitch) / rate;
      for (let i = Math.round(start * rate), n = 0; i < data.length; i++, n++) {
        const t = n / rate, edge = Math.min(1, t / .003) * Math.min(1, (data.length - i) / (rate * .02));
        data[i] += edge * level * (Math.exp(-t / decay) * Math.sin(turn * n) + .2 * Math.exp(-t / decay * 3) * Math.sin(turn * 3 * n));
      }
    }
    return buffer;
  }

  function create() {
    context = new (window.AudioContext ?? window.webkitAudioContext)({ latencyHint: "interactive" });
    // 正解は低く柔らかい1音。間違いは高さではなくリズムで分かるよう、木を軽くたたくような乾いた2連打にする。
    effects ??= {
      tap: effect([[0, 55, .3, .06]], .3),
      change: effect([[0, 55, .24, .05], [.05, 62, .15, .08]], .4), // 「゛゜小」などで文字が変わったとき
      wrong: effect([[0, 62, .32, .014], [.09, 59, .28, .016]], .25),
      clear: effect([[0, 55, .28, .06], [.08, 67, .14, .2], [.17, 72, .15, .32]], 1.4),
      finish: effect([[0, 55, .28, .06], [.08, 60, .11, .4], [.22, 64, .1, .4], [.36, 67, .1, .5], [.54, 72, .12, .8]], 3),
    };
    musicGain = context.createGain();
    musicGain.gain.value = 0;
    musicGain.connect(context.destination);
  }

  async function follow() {
    if (!context) return;
    if (wanted && !music) {
      let buffer;
      // 電波の具合などで曲を用意できなければ、次に触れたときにやり直す。
      try { buffer = await (loading ??= song()); failed = false; } catch { loading = undefined; failed = true; return; }
      if (!music) {
        musicLevel = levelFor(buffer);
        music = context.createBufferSource();
        music.buffer = buffer;
        music.loop = true;
        music.connect(musicGain);
        music.start();
      }
    }
    // 切り替えは短く音量を動かし、ぷつっと切れないようにする。
    musicGain.gain.cancelScheduledValues(context.currentTime);
    musicGain.gain.setTargetAtTime(wanted ? musicLevel : 0, context.currentTime, wanted ? .6 : .12);
  }

  // 準備には 0.3 秒ほどかかる。触れた直後の入力を取りこぼさないよう、読み込み時に済ませておく。
  try { create(); } catch { context = undefined; }

  // iPhone の Safari は、画面に触れるまで音を出せない。別のアプリや着信から戻ったあとも、次に触れたときに戻す。
  function wake() {
    if (!context || document.hidden) return;
    // 再開を頼んでも動かない、または動いている表示のまま時計が進まないときは、音の出口ごと作り直す。
    if (stuck >= 2) rebuild();
    if (context.state !== "running") context.resume().catch(() => {});
    if (failed) { failed = false; follow(); }
  }
  function rebuild() {
    stuck = 0;
    const old = context;
    try { create(); } catch { context = old; return; }
    old.close().catch(() => {});
    music = undefined;
    follow();
  }
  // 1秒ごとに、音の時計が進んでいるかを見る。一度も触れていない間は、止まっていて当然なので数えない。
  let clock = 0, touched = false;
  setInterval(() => {
    if (!context || document.hidden || !touched) return;
    stuck = context.currentTime === clock ? stuck + 1 : 0;
    clock = context.currentTime;
  }, 1000);
  for (const type of ["touchend", "pointerup", "click"])
    document.addEventListener(type, () => { touched = true; wake(); }, { capture: true, passive: true });
  function appear() {
    stuck = 0;
    if (document.hidden) context?.suspend().catch(() => {});
    else if (touched) context?.resume().catch(() => {});
  }
  document.addEventListener("visibilitychange", appear);
  addEventListener("pageshow", appear);

  return {
    play(name) {
      if (context?.state !== "running") return;
      const source = context.createBufferSource();
      source.buffer = effects[name];
      source.connect(context.destination);
      source.start();
    },
    music(on) { wanted = on; follow(); },
    get state() { return { context: context?.state, playing: Boolean(music), level: musicGain?.gain.value }; },
  };
})();
