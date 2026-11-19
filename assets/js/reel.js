/* ============================================================
   终章 · 迪士尼烟花
   ------------------------------------------------------------
   YYYY-MM-DD 我：删掉原来的黑幕烟花页，重做成迪士尼放烟花——
   城堡剪影 + 满天多彩烟花 + 点屏放一朵。
   YYYY-MM-DD 22:00 又改：走马灯只放照片（0.5 秒一张，放完淡出）；
   城堡 + 烟花 + 流星雨挪到终章页面最下面，滚到底才开始（SkyStage）。
   触发入口：终章 #mqBtn → MarqueeFinale.open()。
   ============================================================ */
(function () {
  'use strict';

  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ============================================================
     YYYY-MM-DD 我：烟花声换成真实录音，原来那套合成的「咚 / 噼啪」不好听。
     三段都是 Freesound 上 CC0（可商用、无需署名）的现场录音：
       fw_big  · dobroide  "20100612.fireworks"   sound 99200   大爆 + 一串噼啪
       fw_mid  · Syna-Max  "fireworks_explode"    sound 56599   短促单发
       fw_soft · kingsrow  "Fireworks23"          sound 349829  干净、稍远的一发
     ============================================================ */
  /* YYYY-MM-DD 我：烟花声再压低一点，别盖住中间的字，也别盖住背景音乐 */
  var SFX_MASTER = 0.42, SFX_TRIM = 0.78;
  var actx = null, master = null, liveSrc = [];
  function ensureCtx() {
    if (actx) {
      if (actx.state === 'suspended') { try { actx.resume(); } catch (e) {} }
      return actx;
    }
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      master = actx.createGain();
      master.gain.value = SFX_MASTER;
      /* 同时响好几发时压一下峰值，别盖过背景音乐、也别爆音 */
      try {
        var comp = actx.createDynamicsCompressor();
        comp.threshold.value = -18; comp.knee.value = 18; comp.ratio.value = 8;
        comp.attack.value = 0.004; comp.release.value = 0.25;
        master.connect(comp); comp.connect(actx.destination);
      } catch (e) { master.connect(actx.destination); }
    } catch (e) { actx = null; return null; }
    return actx;
  }

  /* 线上站点按 sharecode 放行资源；音效请求也带上，别被拦成 403 */
  var SCQ = (function () {
    var m = window.location.search.match(/sharecode=([^&]+)/);
    return m ? 'sharecode=' + m[1] + '&' : '';
  })();
  var FW_SFX = {
    big:  { url: 'assets/sfx/fw_big.mp3?'  + SCQ + 'v=2052', boom: 0.42, dur: 3.4, peak: 0.92 },
    mid:  { url: 'assets/sfx/fw_mid.mp3?'  + SCQ + 'v=2052', boom: 0.02, dur: 2.2, peak: 0.72 },
    soft: { url: 'assets/sfx/fw_soft.mp3?' + SCQ + 'v=2052', boom: 0.44, dur: 2.2, peak: 0.58 }
  };
  var sfxBuf = {}, sfxPending = {}, voices = 0, warmed = false;

  function loadSFX(key) {
    if (sfxBuf[key]) return Promise.resolve(sfxBuf[key]);
    if (sfxPending[key]) return sfxPending[key];
    var c = ensureCtx();
    if (!c || !window.fetch || !c.decodeAudioData) return Promise.resolve(null);
    sfxPending[key] = window.fetch(FW_SFX[key].url)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(function (b) {
        return new Promise(function (res) {
          try {
            c.decodeAudioData(b, function (d) { sfxBuf[key] = d; res(d); }, function () { res(null); });
          } catch (e) { res(null); }
        });
      })
      .catch(function () { return null; });
    return sfxPending[key];
  }
  function warmSFX() {
    if (warmed) return;
    warmed = true;
    Object.keys(FW_SFX).forEach(loadSFX);
  }
  /* 浏览器要用户碰一下屏幕才肯出声：任意触摸/按键都解锁并预热 */
  function unlockSFX() {
    var c = ensureCtx(); if (!c) return;
    if (c.state === 'suspended') { try { c.resume(); } catch (e) {} }
    warmSFX();
  }
  ['pointerdown', 'touchstart', 'keydown'].forEach(function (t) {
    document.addEventListener(t, unlockSFX, { passive: true });
  });
  window.setTimeout(warmSFX, 400);

  /* 把正在响的烟花轻轻收掉（滚离夜空那一块时用） */
  function hushSFX() {
    if (!actx || !master) return;
    try { master.gain.setTargetAtTime(0.0001, actx.currentTime, 0.12); } catch (e) {}
    /* 已经排进未来的几发也一起收掉，别离开夜空后还在身后响 */
    liveSrc.slice().forEach(function (s) { try { s.stop(); } catch (e) {} });
    liveSrc.length = 0; voices = 0;
  }
  function unhushSFX() {
    if (!actx || !master) return;
    try { master.gain.setTargetAtTime(SFX_MASTER, actx.currentTime, 0.08); } catch (e) {}
  }

  /* 放一发真实录音；o.at = 从现在到「画面炸开」的秒数，
     声音会倒推着提前起播，让录音里的爆点刚好落在升空终点。 */
  function realBoom(o) {
    if (REDUCED) return o.at || 0.34;
    var c = ensureCtx(); if (!c) return o.at || 0.34;
    warmSFX();
    var key = o.big ? (Math.random() < 0.56 ? 'big' : 'mid')
                    : (Math.random() < 0.82 ? 'mid' : 'soft');
    var meta = FW_SFX[key], b = sfxBuf[key];
    var fallback = o.at || Math.max(0.18, meta.boom);
    if (!b) return fallback;                   /* 头一发还没解好就先安静一下 */
    if (voices >= 3 || c.state !== 'running') return fallback;
    voices++;
    var src = c.createBufferSource(); src.buffer = b;
    var rate = rand(0.90, 1.12);              /* 每发音高略微不同，不会听出循环 */
    src.playbackRate.value = rate;
    var lp = c.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.value = o.big ? 15000 : (key === 'soft' ? 5200 : 9500);
    var g = c.createGain();
    var pan = c.createStereoPanner ? c.createStereoPanner() : null;
    if (pan) pan.pan.value = Math.max(-0.7, Math.min(0.7, (o.px - 0.5) * 1.4));
    var dur = Math.min(b.duration, meta.dur);
    var boomOffset = meta.boom / rate;
    var wantAt = (typeof o.at === 'number' && o.at > 0) ? o.at : boomOffset;
    var startIn = Math.max(0, wantAt - boomOffset);
    var jitter = Math.random() * 0.025;
    var t = c.currentTime + startIn + 0.01 + jitter;
    var vScale = typeof o.vol === 'number' ? Math.max(0.78, Math.min(1, 0.55 + o.vol)) : 1;
    var peak = meta.peak * SFX_TRIM * (o.big ? 0.88 : 0.72) * vScale;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.012);
    g.gain.setValueAtTime(peak, t + Math.max(0.06, dur - 0.4));
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    src.connect(lp);
    if (pan) { lp.connect(pan); pan.connect(g); } else { lp.connect(g); }
    g.connect(master || c.destination);
    src.onended = function () {
      voices = Math.max(0, voices - 1);
      var k = liveSrc.indexOf(src); if (k >= 0) liveSrc.splice(k, 1);
    };
    liveSrc.push(src);
    try { src.start(t, 0, dur); } catch (e) {
      voices = Math.max(0, voices - 1);
      var j = liveSrc.indexOf(src); if (j >= 0) liveSrc.splice(j, 1);
    }
    return startIn + boomOffset + 0.01 + jitter;
  }

  /* ============================================================
     YYYY-MM-DD 我：烟花改成左右两侧一发发从地面升空，
     中央留给「【TA，生日快乐】」；首轮由低到高，别三朵一起在中间炸。
     三层同心放射环 + 中心大爆闪 + 长拖尾 + 尾端碎金。
     ============================================================ */
  /* 迪士尼调色：金 / 粉 / 蓝紫绿 / 白 */
  var COLORS = ['#FFE7A0', '#FFC04D', '#FF9E3D', '#FF7FA8', '#FFC2D6',
                '#8FD0FF', '#B9A9FF', '#9BE8C8', '#FFFFFF', '#FFD36E'];

  function makeFW(canvas) {
    var ctx = canvas.getContext('2d');
    var DPR = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0;
    function resize() {
      W = canvas.clientWidth || window.innerWidth;
      H = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, W * DPR);
      canvas.height = Math.max(1, H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    var parts = [], flashes = [], rockets = [], pending = [];
    var running = false, raf = null;

    function sizeScale() {
      return Math.max(0.58, Math.min(1.05, Math.min(W || 760, H || 760) / 760));
    }
    function laneBounds(side) {
      var narrow = (W || window.innerWidth) < 620;
      return side > 0 ? (narrow ? [0.78, 0.93] : [0.69, 0.90])
                      : (narrow ? [0.07, 0.22] : [0.10, 0.31]);
    }
    function laneX(side) {
      var b = laneBounds(side);
      return rand(b[0], b[1]) * W;
    }
    function clampLane(x, side) {
      var b = laneBounds(side);
      return Math.max(b[0] * W, Math.min(b[1] * W, x));
    }

    function bloom(x, y, n, spread) {
      spread = (spread || 1) * sizeScale();
      n = Math.round((n || 180) * Math.max(0.72, Math.min(1, (Math.min(W, H) || 700) / 700)));
      var base = COLORS[(Math.random() * COLORS.length) | 0];
      var alt = COLORS[(Math.random() * COLORS.length) | 0];
      if (alt === base) alt = '#FFFFFF';

      /* ① 中心大爆闪 */
      flashes.push({ x: x, y: y, max: rand(84, 134) * spread, life: 0, maxLife: 20 });
      /* ② 三层放射环：角度均匀分布，只加一点点抖动 */
      var rings = [
        { c: Math.round(n * 0.46), sp: rand(6.6, 8.8) * spread, col: base,       sz: [2.2, 4.0], lf: [115, 175] },
        { c: Math.round(n * 0.36), sp: rand(4.4, 6.2) * spread, col: alt,        sz: [1.8, 3.3], lf: [100, 155] },
        { c: Math.round(n * 0.18), sp: rand(2.6, 3.9) * spread, col: '#FFFFFF',  sz: [1.3, 2.4], lf: [82, 128] }
      ];
      rings.forEach(function (ring, ri) {
        for (var i = 0; i < ring.c; i++) {
          var ang = (i / ring.c) * Math.PI * 2 + ri * 0.11 + rand(-0.028, 0.028);
          var sp = ring.sp * rand(0.9, 1.1);
          parts.push({
            x: x, y: y, px: x, py: y,
            vx: Math.cos(ang) * sp,
            vy: Math.sin(ang) * sp - rand(0, 0.6),
            life: 0, max: rand(ring.lf[0], ring.lf[1]),
            size: rand(ring.sz[0], ring.sz[1]),
            color: (ri === 2 || Math.random() < 0.8) ? ring.col
                 : COLORS[(Math.random() * COLORS.length) | 0],
            tw: Math.random() < 0.5,
            trail: rand(0.45, 0.95) * spread,
            pop: Math.random() < 0.22, popped: false, child: false
          });
        }
      });
      if (parts.length > 1600) parts.splice(0, parts.length - 1600);
    }

    /* 直接炸一朵（保留给兼容调用）；自动演出走下面升空的火箭 */
    function burst(x, y, n, spread, silent, vol) {
      n = n || 210; spread = spread || 1;
      if (silent) { bloom(x, y, n, spread); return; }
      var v = vol || (n > 200 ? 0.52 : 0.30);
      var delay = realBoom({ big: n > 200, vol: v, px: W ? x / W : 0.5 });
      var id = window.setTimeout(function () {
        var k = pending.indexOf(id); if (k >= 0) pending.splice(k, 1);
        if (running) bloom(x, y, n, spread);
      }, Math.round(delay * 1000));
      pending.push(id);
    }

    /* 一发烟花先从小王子城堡两侧的地平线斜着升上去，到点才炸 */
    function spawnRocket(tx, ty, n, spread, silent, vol) {
      var side = tx < (W || 1) * 0.5 ? -1 : 1;
      tx = clampLane(tx, side);
      ty = Math.max((H || 1) * 0.14, Math.min((H || 1) * 0.54, ty));
      var flight = rand(760, 1120);
      var frames = Math.max(30, Math.round(flight / 16.67));
      /* 声音提前排好：录音里的「咚」正好落在火箭到顶那一刻 */
      if (!silent) {
        realBoom({
          big: n > 200,
          vol: vol || (n > 200 ? 0.40 : 0.22),
          px: W ? tx / W : 0.5,
          at: flight / 1000
        });
      }
      var sx = tx + rand(-W * 0.018, W * 0.018);
      var sy = H * 0.97;
      rockets.push({
        sx: sx, sy: sy, x: sx, y: sy, tx: tx, ty: ty,
        life: 0, max: frames, n: n, spread: spread,
        phase: rand(0, Math.PI * 2), wobble: rand(0.004, 0.012) * W,
        tail: [], color: COLORS[(Math.random() * COLORS.length) | 0]
      });
    }

    function launchAt(x, y, big, silent, vol) {
      spawnRocket(x, y, big ? 225 : 150, big ? 1.06 : 0.86,
                  silent, vol || (big ? 0.40 : 0.22));
    }
    function launchSide(side, y, big, silent, vol) {
      launchAt(laneX(side), y, big, silent, vol);
    }

    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';

      for (var f = flashes.length - 1; f >= 0; f--) {
        var fl = flashes[f];
        fl.life++;
        var ft = fl.life / fl.maxLife;
        if (ft >= 1) { flashes.splice(f, 1); continue; }
        var rr = fl.max * Math.pow(ft, 0.55);
        var grd = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, Math.max(1, rr));
        grd.addColorStop(0, 'rgba(255,252,240,' + (0.78 * (1 - ft)) + ')');
        grd.addColorStop(0.34, 'rgba(255,225,160,' + (0.42 * (1 - ft)) + ')');
        grd.addColorStop(1, 'rgba(255,170,90,0)');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(fl.x, fl.y, rr, 0, Math.PI * 2); ctx.fill();
      }

      /* 升空中的小火箭：从底部斜着往上爬，尾焰一粒粒掉下来 */
      for (var r = rockets.length - 1; r >= 0; r--) {
        var ro = rockets[r];
        ro.life++;
        var rt = ro.life / ro.max;
        var re = 1 - Math.pow(1 - Math.min(1, rt), 1.7);
        ro.x = ro.sx + (ro.tx - ro.sx) * re +
               Math.sin(rt * 7 + ro.phase) * ro.wobble * (1 - Math.min(1, rt));
        ro.y = ro.sy + (ro.ty - ro.sy) * re;
        ro.tail.push({ x: ro.x, y: ro.y });
        if (ro.tail.length > 14) ro.tail.shift();
        ctx.lineCap = 'round';
        for (var j = ro.tail.length - 1; j > 0; j--) {
          var ta = j / ro.tail.length;
          ctx.globalAlpha = 0.06 + 0.50 * ta;
          ctx.strokeStyle = ro.color;
          ctx.lineWidth = 1.0 + 1.6 * ta;
          ctx.beginPath();
          ctx.moveTo(ro.tail[j - 1].x, ro.tail[j - 1].y);
          ctx.lineTo(ro.tail[j].x, ro.tail[j].y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#FFF6D8';
        ctx.beginPath(); ctx.arc(ro.x, ro.y, 2.3, 0, Math.PI * 2); ctx.fill();
        if (rt >= 1) {
          rockets.splice(r, 1);
          /* 到点先留一点火星，紧接着炸开；声音的爆点也已经对齐到这里 */
          flashes.push({ x: ro.tx, y: ro.ty, max: rand(18, 30) * sizeScale(), life: 0, maxLife: 9 });
          bloom(ro.tx, ro.ty, ro.n, ro.spread);
        }
      }
      ctx.globalAlpha = 1;

      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.px = p.x; p.py = p.y;
        p.life++;
        p.vy += 0.028; p.vx *= 0.968; p.vy *= 0.968;
        p.x += p.vx; p.y += p.vy;
        var t = p.life / p.max;
        if (t >= 1) { parts.splice(i, 1); continue; }
        var fade = 1 - t;
        if (p.tw && t > 0.42) fade *= (0.32 + 0.68 * Math.abs(Math.sin(p.life * 0.55)));
        ctx.globalAlpha = Math.max(0, Math.min(1, fade));
        /* 只留发光的小圆点，拖尾压到几乎看不见，别再出现一条条直线 */
        var R = p.size * (0.6 + fade * 0.85);
        var tx = p.x - p.vx * p.trail, ty = p.y - p.vy * p.trail;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(0.7, R * 0.8);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, R * 0.8, 0, Math.PI * 2); ctx.fill();
        /* 尾端再炸出几粒碎金，收尾更绚烂 */
        if (p.pop && !p.popped && !p.child && t > 0.58 && parts.length < 1700) {
          p.popped = true;
          for (var q = 0; q < 3; q++) {
            var a = Math.random() * Math.PI * 2, sp2 = rand(0.6, 1.9);
            parts.push({
              x: p.x, y: p.y, px: p.x, py: p.y,
              vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2,
              life: 0, max: rand(22, 42), size: rand(0.8, 1.6),
              color: '#FFF0C0', tw: true, trail: 1.6,
              pop: false, popped: true, child: true
            });
          }
        }
      }

      /* 文字安全区：把上方中央的烟花柔柔擦淡，别压住「【TA，生日快乐】」
         和下面那几行小字；左右两侧的爆点不受影响。 */
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'destination-in';
      ctx.save();
      ctx.translate(W * 0.5, H * 0.22);
      ctx.scale(1, (H * 0.38) / (W * 0.45));
      var eg = ctx.createRadialGradient(0, 0, 0, 0, 0, W * 0.45);
      eg.addColorStop(0, 'rgba(0,0,0,0)');
      eg.addColorStop(0.50, 'rgba(0,0,0,0)');
      eg.addColorStop(0.72, 'rgba(0,0,0,0.35)');
      eg.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.fillStyle = eg;
      ctx.fillRect(-W * 2, -H * 2, W * 4, H * 4);
      ctx.restore();

      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(tick);
    }

    return {
      start: function () {
        resize();
        if (running) return;
        pending.forEach(function (id) { clearTimeout(id); });
        pending.length = 0;
        parts.length = 0; flashes.length = 0; rockets.length = 0;
        running = true;
        if (REDUCED) { ctx.clearRect(0, 0, W, H); return; }
        raf = requestAnimationFrame(tick);
      },
      stop: function () {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        pending.forEach(function (id) { clearTimeout(id); });
        pending.length = 0;
        parts.length = 0; flashes.length = 0; rockets.length = 0;
        ctx.clearRect(0, 0, W, H);
      },
      burst: function (x, y) { launchAt(x, y, true); },
      quiet: function (x, y) { launchAt(x, y, false); },
      grand: function (x, y) { launchAt(x, y, true); },
      launchAt: launchAt,
      launchSide: launchSide,
      resize: resize
    };
  }

  /* 城堡剪影（SVG，深色 + 金色发光窗） */
  function castleSVG() {
    return '' +
    '<svg viewBox="0 0 460 244" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
      '<g fill="#0b1430">' +
        '<rect x="38" y="204" width="384" height="40"/>' +
        '<rect x="58" y="118" width="56" height="86"/>' +
        '<rect x="56" y="110" width="11" height="12"/><rect x="74" y="110" width="11" height="12"/><rect x="92" y="110" width="11" height="12"/>' +
        '<rect x="346" y="118" width="56" height="86"/>' +
        '<rect x="344" y="110" width="11" height="12"/><rect x="362" y="110" width="11" height="12"/><rect x="380" y="110" width="11" height="12"/>' +
        '<rect x="178" y="66" width="104" height="138"/>' +
        '<polygon points="178,66 282,66 230,18"/>' +
        '<rect x="114" y="150" width="232" height="54"/>' +
        '<rect x="114" y="142" width="13" height="10"/><rect x="140" y="142" width="13" height="10"/><rect x="166" y="142" width="13" height="10"/>' +
        '<rect x="281" y="142" width="13" height="10"/><rect x="307" y="142" width="13" height="10"/><rect x="333" y="142" width="13" height="10"/>' +
      '</g>' +
      '<path d="M212 208 v-32 a18 18 0 0 1 36 0 v32 z" fill="#070f26"/>' +
      '<g class="win"><rect x="76" y="148" width="15" height="22" rx="3"/><rect x="369" y="148" width="15" height="22" rx="3"/></g>' +
      '<g class="win b"><rect x="150" y="164" width="12" height="18" rx="3"/><rect x="298" y="164" width="12" height="18" rx="3"/></g>' +
      '<g class="win c"><rect x="222" y="98" width="16" height="24" rx="3"/></g>' +
      '<rect x="228" y="0" width="4" height="20" fill="#0b1430"/>' +
      '<path d="M232 1 l36 9 -36 9 z" fill="#FFD98E"/>' +
    '</svg>';
  }

  /* ============================================================
     照片走马灯（MarqueeFinale）
     触发：终章 #mqBtn → MarqueeFinale.open()
     照片来自 window.UNIVERSE_PHOTOS，排除食物 / 纯风景照；
     一张 0.5 秒，放完最后一张就淡出，只剩照片，不再接烟花。
     ============================================================ */
  var MQ_EXCLUDE = { p09: 1, p24: 1, p30: 1, p33: 1 }; /* 食物 / 纯风景，不放进走马灯 */

  var Marquee = {
    open: function () {
      if (document.getElementById('mq')) return;
      var src = (window.UNIVERSE_PHOTOS || []).filter(function (o) {
        return o && o.f && !MQ_EXCLUDE[o.f];
      });
      if (!src.length) {
        if (window.TOAST) window.TOAST('照片还没准备好', '刷新一下再试试 ✦');
        return;
      }

      var ov = document.createElement('div');
      ov.id = 'mq';
      ov.className = 'reel marquee photos-only';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-label', '照片');
      ov.innerHTML =
        '<div class="reel-sky" aria-hidden="true"></div>' +
        '<div class="reel-stars" id="mqStars" aria-hidden="true"></div>' +
        '<div class="mq-photo" id="mqPhoto">' +
          '<img id="mqImg" alt="">' +
          '<span class="mq-cap" id="mqCap"></span>' +
        '</div>' +
        '<div class="mq-prog" id="mqProg">1 / ' + src.length + '</div>' +
        '<button class="reel-skip" id="mqSkip" aria-label="退出">退出 ✕</button>';

      document.body.appendChild(ov);
      document.body.classList.add('reel-on');

      var stars = ov.querySelector('#mqStars');
      var SN = Math.min(54, Math.round(window.innerWidth / 9));
      for (var s = 0; s < SN; s++) {
        var st = document.createElement('i');
        st.style.left = (Math.random() * 100) + '%';
        st.style.top = (Math.random() * 100) + '%';
        var sz = rand(1, 2.6);
        st.style.width = sz + 'px'; st.style.height = sz + 'px';
        st.style.animationDelay = (Math.random() * 3) + 's';
        st.style.opacity = rand(0.3, 0.9).toFixed(2);
        stars.appendChild(st);
      }

      var img = ov.querySelector('#mqImg');
      var cap = ov.querySelector('#mqCap');
      var prog = ov.querySelector('#mqProg');
      var idx = 0;
      var adv = null;

      function show(i) {
        var o = src[i];
        img.src = 'assets/placeholder/photo-' + o.f + '.webp';
        cap.textContent = o.cap || '';
        prog.textContent = (i + 1) + ' / ' + src.length;
        /* 每张轻轻淡入，0.5 秒的节奏才不会显得硬 */
        img.classList.remove('in');
        void img.offsetWidth;
        img.classList.add('in');
        if (src[i + 1]) { var nx = new Image(); nx.src = 'assets/placeholder/photo-' + src[i + 1].f + '.webp'; }
      }
      function step() {
        if (idx >= src.length - 1) {
          /* 最后一张停半秒，直接淡出，回到页面 */
          adv = window.setTimeout(close, 600);
          return;
        }
        /* 我 YYYY-MM-DD：一张 0.5 秒 */
        adv = window.setTimeout(function () { idx++; show(idx); step(); }, 700);
      }

      show(0);
      step();

      /* 点一下也能快点看下一张 */
      ov.addEventListener('pointerdown', function (e) {
        if (e.target && e.target.id === 'mqSkip') return;
        if (adv) clearTimeout(adv);
        if (idx >= src.length - 1) { close(); return; }
        idx++; show(idx); step();
      });

      function close() {
        if (adv) clearTimeout(adv);
        ov.classList.add('closing');
        document.body.classList.remove('reel-on');
        window.setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 420);
      }
      ov.querySelector('#mqSkip').addEventListener('click', function (e) {
        e.stopPropagation(); e.preventDefault(); close();
      });
    },
    close: function () {
      var ov = document.getElementById('mq');
      if (ov) {
        ov.classList.add('closing');
        document.body.classList.remove('reel-on');
        window.setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 420);
      }
    }
  };

  /* ============================================================
     页面最底下：城堡 + 烟花 + 流星雨（SkyStage）
     ------------------------------------------------------------
     我 YYYY-MM-DD：原来「城堡放烟花」是走马灯之后的全屏页，
     现在挪到终章最下面，做成页面里的一块夜空；
     滑到这块（也就是滚到页面最底）就开始下流星雨，点一下还能放一朵烟花。
     ============================================================ */
  /* ============================================================
     YYYY-MM-DD 我：流星别那么明显，改成忽明忽暗、若隐若现的一点点微光。
     ============================================================ */
  function makeMeteors(canvas) {
    var ctx = canvas.getContext('2d');
    var DPR = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0;
    function resize() {
      W = canvas.clientWidth || 1;
      H = canvas.clientHeight || 1;
      canvas.width = Math.max(1, Math.round(W * DPR));
      canvas.height = Math.max(1, Math.round(H * DPR));
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    var list = [], running = false, raf = null, timer = null;

    function spawn() {
      var sp = rand(1.0, 2.3);
      list.push({
        x: rand(0.12, 1.08) * W,
        y: rand(-0.22, 0.14) * H,
        vx: -sp * rand(0.75, 1.0),
        vy: sp * rand(0.42, 0.66),
        len: rand(26, 72),
        w: rand(0.6, 1.15),
        ph: Math.random() * Math.PI * 2,
        amp: rand(0.055, 0.15),
        life: 0, max: rand(180, 320)
      });
    }

    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = list.length - 1; i >= 0; i--) {
        var m = list[i];
        m.life++; m.x += m.vx; m.y += m.vy;
        if (m.life > m.max || m.y > H + 30 || m.x < -40) { list.splice(i, 1); continue; }
        /* 忽明忽暗：正弦呼吸 + 淡入淡出，峰值也只有一点点亮 */
        var flick = 0.5 + 0.5 * Math.sin(m.life * 0.12 + m.ph);
        var env = Math.min(1, m.life / 22) * Math.min(1, (m.max - m.life) / 40);
        var a = m.amp * (0.12 + 0.88 * flick) * env;
        var d = Math.sqrt(m.vx * m.vx + m.vy * m.vy) || 1;
        var tx = m.x - (m.vx / d) * m.len;
        var ty = m.y - (m.vy / d) * m.len;
        var g = ctx.createLinearGradient(m.x, m.y, tx, ty);
        g.addColorStop(0, 'rgba(255,248,226,' + a.toFixed(3) + ')');
        g.addColorStop(0.4, 'rgba(255,238,200,' + (a * 0.35).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(255,230,190,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = m.w;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(tx, ty); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(tick);
    }

    function loop() {
      if (!running) return;
      if (Math.random() < 0.7) spawn();     /* 有时一颗也没有，稀稀疏疏 */
      timer = window.setTimeout(loop, rand(1200, 2800));
    }

    return {
      start: function () {
        resize();
        if (running) return;
        running = true;
        raf = requestAnimationFrame(tick);
        loop();
      },
      stop: function () {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        if (timer) clearTimeout(timer);
        list.length = 0;
        ctx.clearRect(0, 0, W, H);
      },
      resize: resize
    };
  }

  var SkyStage = {
    mount: function (host) {
      if (!host || host.dataset.on) return;
      host.dataset.on = '1';
      host.classList.add('sky-stage');
      host.innerHTML =
        '<div class="sk-sky" aria-hidden="true"></div>' +
        '<div class="sk-stars" id="skStars" aria-hidden="true"></div>' +
        '<canvas class="sk-fw" id="skFw" aria-hidden="true"></canvas>' +
        '<canvas class="sk-meteor" id="skMeteor" aria-hidden="true"></canvas>' +
        '<div class="sk-castle" aria-hidden="true">' + castleSVG() + '</div>' +
        '<div class="sk-msg">' +
          '<p class="reel-line">TA，<em>生日快乐</em></p>' +
          '<p class="reel-sub">HAPPY 19TH BIRTHDAY, UNIVERSE!</p>' +
          '<p class="reel-tail">【N 岁快乐】！<br>' +
            '继续做你喜欢的事。<br>下一颗星球见。<br>' +
            '<i>—— 我</i></p>' +
        '</div>' +
        '<button type="button" class="sk-exit" id="skExit">✕ 退出全屏</button>';

      /* 全屏之后 host 脱离文档流，用这个占位撑住原高度，
         免得滚动位置突然往下掉、也免得页面高度塌掉一截。 */
      var ph = document.createElement('div');
      ph.className = 'sky-stage-ph';
      ph.setAttribute('aria-hidden', 'true');
      if (host.parentNode) host.parentNode.insertBefore(ph, host.nextSibling);

      var stars = host.querySelector('#skStars');
      var SN = Math.min(72, Math.max(28, Math.round((host.clientWidth || window.innerWidth) / 9)));
      for (var s = 0; s < SN; s++) {
        var st = document.createElement('i');
        st.style.left = (Math.random() * 100) + '%';
        st.style.top = (Math.random() * 86) + '%';
        var sz = rand(1, 2.6);
        st.style.width = sz + 'px'; st.style.height = sz + 'px';
        st.style.animationDelay = (Math.random() * 3.6) + 's';
        st.style.opacity = rand(0.25, 0.95).toFixed(2);
        stars.appendChild(st);
      }

      var fw = makeFW(host.querySelector('#skFw'));
      var me = makeMeteors(host.querySelector('#skMeteor'));
      var running = false, fin = null, exited = false;
      var shotNo = 0, sideFlip = 0, extraTimers = [];

      function defer(fn, ms) {
        var id = window.setTimeout(function () {
          extraTimers = extraTimers.filter(function (x) { return x !== id; });
          if (running) fn();
        }, ms);
        extraTimers.push(id);
      }
      function clearExtra() {
        extraTimers.forEach(function (id) { clearTimeout(id); });
        extraTimers = [];
      }

      function fwLoop() {
        if (!running) return;
        var h = host.clientHeight || 1;
        /* 左右交替，一发一发来；前八发从低空慢慢升到高空 */
        var side = sideFlip++ % 2;
        var prog = Math.min(1, shotNo / 8);
        var y = (0.50 - 0.27 * prog + rand(-0.035, 0.035)) * h;
        y = Math.max(0.18 * h, Math.min(0.53 * h, y));
        var big = Math.random() < 0.30;
        fw.launchSide(side, y, big);
        shotNo++;
        /* 偶尔对侧补一朵，但错开升空时间，绝不三朵同时挤在画面中间 */
        if (Math.random() < 0.46) {
          var other = 1 - side;
          var y2 = Math.max(0.18 * h, Math.min(0.53 * h, y + rand(-0.06, 0.06) * h));
          defer(function () { fw.launchSide(other, y2, false); }, rand(280, 520));
        }
        fin = window.setTimeout(fwLoop, rand(560, 900));
      }

      function begin() {
        if (running || REDUCED) return;
        clearExtra();
        /* 我 YYYY-MM-DD：烟花要铺满整个屏幕，不再只是页面里的一小块 */
        if (!exited) enterFull();
        running = true;
        shotNo = 0; sideFlip = 0;             /* 每次进场都从低处重新往上放 */
        fw.start();
        me.start(); unhushSFX();
        fin = window.setTimeout(fwLoop, 160);
      }
      function enterFull() {
        if (host.classList.contains('full')) return;
        ph.classList.add('on');                /* 占位撑起来，页面高度不塌 */
        host.classList.add('full');
        document.body.classList.add('sky-full');
        /* 尺寸变了，两块画布都得重新按视口算一遍 */
        window.setTimeout(function () { fw.resize(); me.resize(); }, 60);
      }
      function exitFull() {
        exited = true;
        host.classList.remove('full');
        document.body.classList.remove('sky-full');
        ph.classList.remove('on');
        window.setTimeout(function () { fw.resize(); me.resize(); }, 60);
      }
      var exitBtn = host.querySelector('#skExit');
      if (exitBtn) {
        exitBtn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        exitBtn.addEventListener('click', function (e) {
          e.stopPropagation(); e.preventDefault();
          exitFull();
        });
      }
      /* 全屏时按 Esc 也能退回来 */
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && host.classList.contains('full')) exitFull();
      });
      function end() {
        running = false;
        if (fin) clearTimeout(fin);
        clearExtra();
        fw.stop(); me.stop(); hushSFX();
        /* 离开终章 / 切走时收回全屏，下次滚到底再自动铺开 */
        if (host.classList.contains('full')) {
          host.classList.remove('full');
          document.body.classList.remove('sky-full');
          ph.classList.remove('on');
        }
      }

      /* 滚到这一块 = 滑到页面最下面 → 开始下流星雨。
         两个判断一起用：IntersectionObserver 管「进入视野」，
         滚动监听管「已经滑到底」——某些浏览器/内嵌环境里 IO 不灵，双保险。 */
      function near() {
        var r = host.getBoundingClientRect();
        var vh = window.innerHeight || document.documentElement.clientHeight;
        return r.top < vh * 0.82 && r.bottom > 120;
      }
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting || near()) begin(); else end();
          });
        }, { threshold: 0.18 });
        io.observe(host);
      }
      /* 找最近的滚动容器（章节页是 .view），滚一下就看一眼 */
      var scroller = host.parentNode;
      while (scroller && scroller !== document.body &&
             !(/(auto|scroll)/.test(window.getComputedStyle(scroller).overflowY))) {
        scroller = scroller.parentNode;
      }
      var onScroll = function () { if (near()) begin(); else end(); };
      (scroller || window).addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      window.setTimeout(onScroll, 600);
      window.SkyStage.__start = begin;

      document.addEventListener('visibilitychange', function () {
        if (document.hidden) end();
      });

      /* 点一下：也把这一发夹到最近的一侧，从底部升上去，别落在字上 */
      host.addEventListener('pointerdown', function (e) {
        if (REDUCED) return;
        if (!running) begin();
        var r = host.getBoundingClientRect();
        fw.launchAt(e.clientX - r.left, e.clientY - r.top, true);
      });
    }
  };

  window.SkyStage = SkyStage;
  window.MarqueeFinale = Marquee;
})();
