/* ============================================================
   开场页 · 借 littleprince.dev 的骨架
   —— 暗夜星空 + 官方主视觉 + 「点击 · 开始旅程」
   —— 点一下 → 预加载图片 → 进度条走完 → 进入TA的星球
   ============================================================ */
(function () {
  'use strict';

  var front = document.getElementById('front');
  if (!front) return;

  var fill = document.getElementById('fill');
  var tip = document.getElementById('tip');
  var pct = document.getElementById('pct');
  var pctSpan = pct ? pct.querySelector('span') : null;
  var hint = document.getElementById('hint');
  var loadBox = document.getElementById('load');

  /* ---------- 星光与尘埃 ---------- */
  (function particles() {
    var pos = [[6, 10], [12, 34], [4, 55], [18, 70], [24, 18], [9, 86], [28, 46], [33, 7], [21, 94], [2, 27], [15, 58], [30, 80]];
    for (var i = 0; i < pos.length; i++) {
      var d = document.createElement('i');
      d.className = 'tw';
      var r = 2 + (i % 2);
      d.style.cssText = 'left:' + pos[i][0] + 'vw;top:' + pos[i][1] + 'vh;width:' + r + 'px;height:' + r +
        'px;animation-delay:' + ((i * .37) % 3.2).toFixed(2) + 's';
      front.appendChild(d);
    }
    for (var j = 0; j < 16; j++) {
      var p = document.createElement('i');
      p.className = 'dust';
      p.style.cssText = 'left:' + (4 + (j * 37) % 92) + 'vw;top:' + (30 + (j * 53) % 70) + 'vh;' +
        'animation-duration:' + (14 + (j * 7) % 12) + 's;animation-delay:' + (-((j * 3.1) % 14)).toFixed(1) + 's';
      front.appendChild(p);
    }
  })();

  /* ---------- 要预加载的东西 ---------- */
  // 站里最大的一张图是背景，第二大是照片。全部预加载会让TA等太久，
  // 所以只挑最要紧的几张：开场主视觉、封面主视觉、星球背景。
  function collect() {
    var urls = [];
    var add = function (u) { if (u && urls.indexOf(u) < 0) urls.push(u); };

    add('assets/lp/keyart.webp');
    add('assets/art/planet.png');
    add('assets/art/rose.png');
    add('assets/scene/cover.webp');
    add('assets/scene/album.webp');
    add('assets/scene/finale.webp');

    // 相册缩略图：只取前 8 张，剩下的等进去了再慢慢加载
    for (var i = 1; i <= 8 && i <= 35; i++) {
      add('assets/placeholder/photo-' + (i < 10 ? '0' + i : i) + '.webp');
    }
    return urls;
  }

  var queue = collect();
  var loaded = 0, started = false, done = false;

  function progress(p) {
    var v = Math.max(0, Math.min(100, Math.round(p)));
    if (fill) fill.style.width = v + '%';
    if (tip) tip.style.left = v + '%';
    if (pctSpan) pctSpan.textContent = v + '%';
  }

  function preload(onDone) {
    if (!queue.length) { onDone(); return; }
    var n = 0;
    queue.forEach(function (u) {
      var img = new Image();
      img.onload = img.onerror = function () {
        n++;
        progress(n / queue.length * 100);
        if (n >= queue.length) onDone();
      };
      img.src = u;
    });
  }

  /* ---------- 真正进入 ---------- */
  function enter() {
    if (done) return;
    done = true;
    front.classList.add('busy');
    document.body.classList.add('fronting');

    /* 点「开始旅程」＝用户手势，此时才让背景乐从 0 渐强起来（先不放音乐） */
    try { if (window.BGM && window.BGM.fadeIn) window.BGM.fadeIn(); } catch (e) {}

    preload(function () {
      // 进度条至少要走完，别一下子跳到 100，看着像卡了
      var t0 = Date.now(), MIN = 700;
      function step() {
        var el = Date.now() - t0;
        if (el >= MIN) {
          progress(100);
          setTimeout(function () {
            front.classList.add('out');
            document.body.classList.remove('fronting');
            setTimeout(function () {
              if (front.parentNode) front.parentNode.removeChild(front);
            }, 950);
            // 进场后把剩余照片补上（不阻塞）
            for (var i = 9; i <= 35; i++) {
              (function (k) {
                var im = new Image();
                im.src = 'assets/placeholder/photo-' + (k < 10 ? '0' + k : k) + '.webp';
              })(i);
            }
          }, 260);
        } else {
          setTimeout(step, 60);
        }
      }
      step();
    });
  }

  front.addEventListener('click', function () {
    if (started) return;
    started = true;
    enter();
  });

  // 键盘也能开始（Enter / 空格）
  document.addEventListener('keydown', function (e) {
    if (done) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!started) { started = true; enter(); }
    }
  });

  /* ---------- 主视觉先自己加载 ---------- */
  var art = document.getElementById('art');
  if (art) {
    if (art.complete) progress(0);
    else art.addEventListener('load', function () { progress(0); });
  }

  // 不自动进入：必须用户点「开始旅程」（或按 Enter/空格）才进场，没点就停在开场页
})();
