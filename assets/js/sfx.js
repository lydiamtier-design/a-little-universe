/* ============================================================
   小音效 · Web Audio 现场合成
   —— 鸡蛋王国里点鸡蛋 / 点西红柿的反馈音
   不依赖任何音频文件，也不受背景乐音量控制影响
   ============================================================ */
(function () {
  'use strict';

  var ctx = null, master = null, noiseBuf = null;

  function ac() {
    if (ctx) return ctx;
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try {
      ctx = new C();
      master = ctx.createGain();
      master.gain.value = 0.92;
      master.connect(ctx.destination);
      /* 预做一小段衰减噪声，蛋壳 / 咬下去那点"气"都靠它 */
      var n = Math.floor(ctx.sampleRate * 0.5);
      noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  /* 手机浏览器要求音频必须在用户手势里启动 */
  function live() {
    /* 顶栏把音乐关掉了，音效也一起安静，别一边静音一边啪啪响 */
    if (window.BGM && window.BGM.playing === false) return null;
    var c = ac();
    if (!c) return null;
    if (c.state === 'suspended' && c.resume) c.resume();
    return c;
  }

  function noise(dur, vol, type, freq, q, delay) {
    var c = live(); if (!c) return;
    var t = c.currentTime + (delay || 0);
    var src = c.createBufferSource();
    src.buffer = noiseBuf;
    var flt = c.createBiquadFilter();
    flt.type = type || 'bandpass';
    flt.frequency.setValueAtTime(freq || 2200, t);
    flt.Q.value = q || 1;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt); flt.connect(g); g.connect(master);
    src.start(t); src.stop(t + dur + 0.04);
  }

  function tone(from, to, dur, vol, type, delay) {
    var c = live(); if (!c) return;
    var t = c.currentTime + (delay || 0);
    var o = c.createOscillator();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(from, t);
    if (to && to !== from) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.04);
  }

  window.SFX = {
    /* 水煮蛋：壳裂开的一声"咔"，短、脆 */
    egg: function () {
      noise(0.08, 0.42, 'bandpass', 2600, 1.3);
      noise(0.06, 0.22, 'highpass', 4200, 0.7);
      tone(880, 420, 0.10, 0.16, 'sine');
    },
    /* 皮蛋：更闷更厚的一声"咚"，跟普通蛋分得开 */
    century: function () {
      tone(300, 120, 0.22, 0.30, 'sine');
      tone(150, 96, 0.26, 0.18, 'triangle');
      noise(0.13, 0.26, 'lowpass', 780, 0.8);
      /* 顶上一点小亮片，像剥开时的那下反光 */
      tone(1560, 1560, 0.06, 0.10, 'sine', 0.03);
    },
    /* 西红柿：湿润的一声"噗"，低、软 */
    tomato: function () {
      tone(430, 110, 0.13, 0.28, 'sine');
      noise(0.10, 0.30, 'lowpass', 1100, 0.9);
      noise(0.05, 0.12, 'bandpass', 1800, 1.6, 0.01);
    },
    /* 点错了：鸡蛋很生气，两声发闷的"哼" */
    wrong: function () {
      tone(196, 168, 0.16, 0.26, 'triangle');
      tone(147, 122, 0.20, 0.20, 'triangle', 0.05);
      noise(0.09, 0.10, 'lowpass', 600, 1.0);
    },
    /* 顺手留个通用的轻点音，别的地方想用可以直接调 */
    tap: function () {
      tone(1200, 900, 0.05, 0.12, 'sine');
    }
  };
})();
