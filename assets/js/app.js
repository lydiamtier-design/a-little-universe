/* ============================================================
   应用：路由 / 角色 / 音频 / 导航
   ============================================================ */
(function () {
  'use strict';

  var stage = document.getElementById('stage');
  var dotsBox = document.getElementById('dots');
  var titleEl = document.getElementById('hdrTitle');
  var prevBtn = document.getElementById('btnPrev');
  var nextBtn = document.getElementById('btnNext');
  var modal = document.getElementById('modal');
  var modalT = document.getElementById('modalT');
  var modalB = document.getElementById('modalB');
  var nextArrow = document.getElementById('nextArrow');

  var VIEWS = {};        // id -> chapter

  /* 每一站的手绘背景：页面 id -> assets/scene 下的文件名（不含扩展名）。
     cover 首页用自身主视觉；地图用【学校】那张（明亮，衬得住星图上的字），
     其余一一对应主题。 */
  var PAGE_BG = {
    news: 'bg/p_news', birth: 'bg/p_birth', meet: 'bg/p_meet',
    /* 第五颗原来是 p_birth，左上角印着「TA小王子 生日快乐」，
       跟页面标题抢字，YYYY-MM-DD 我要求换掉 → 用 p_eggs（星空 + 自己的小星球） */
    /* YYYY-MM-DD 我：【远行之地】那几天搬到了第四颗星球，背景也跟着走——
       第四颗用【远行之地】那张；
       点灯人星球换回原来第四颗那张。 */
    hotspring: 'bg/p_travel', eggs: 'bg/p_eggs', travel: 'bg/p_hotspring',
    fox: 'bg/p_calm'
  };
  var CURRENT = null;
  var SEEN_KEY = 'planet_seen_v1';
  window.SEEN = (function () {
    try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  })();
  function saveSeen() {
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(window.SEEN)); } catch (e) {}
  }
  var ORDER = (window.STATIONS || []).map(function (s) { return s.id; });

  /* ---------------- 音频 ----------------
     两轨背景乐：main = Wonderful Tonight（默认），
     letter = 陈奕迅《陪你度过漫长岁月》（看信时切进来，看完信保持，不再切回） */
  var BGM_VOL = 0.42;          // 背景乐正常音量
  var DUCK_VOL = 0.055;        // 播放语音时，背景乐被压到的音量
  var READ_VOL = 0.16;         // 读信时，背景乐轻轻退到后面
  var bgm = document.getElementById('bgm');
  var bgm2 = document.getElementById('bgm2');
  var musicBtn = document.getElementById('btnMusic');
  var activeTrack = 'main';
  var ducked = false;          // 语音播放中 → 背景乐被压低
  var level = BGM_VOL;         // 当前目标音量
  if (bgm) bgm.volume = 0;
  if (bgm2) bgm2.volume = 0;
  function activeEl() { return activeTrack === 'letter' && bgm2 ? bgm2 : bgm; }

  /* 渐变：往上走用 2.6 秒慢慢涨（渐强），往下走用 1 秒退开（渐弱）。
     我 YYYY-MM-DD：不许"啪"一下变大。 */
  var fadeT = null;
  function fadeTo(v, ms) {
    var el = activeEl();
    if (!el) return;
    if (fadeT) { clearInterval(fadeT); fadeT = null; }
    var from = el.volume, dur = Math.max(140, ms || 1200), t0 = Date.now();
    fadeT = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / dur);
      var e = k * k * (3 - 2 * k);            // smoothstep，两头都软
      el.volume = Math.max(0, Math.min(1, from + (v - from) * e));
      if (k >= 1) { clearInterval(fadeT); fadeT = null; }
    }, 40);
  }
  window.BGM_FADE = fadeTo;
  /* 切轨进行中：别让别的音量调整插进来抢那条渐变 */
  var swapping = false;
  function applyVol() {
    if (swapping) return;
    var el = activeEl();
    if (!el) return;
    var target = ducked ? DUCK_VOL : level;
    fadeTo(target, target > el.volume ? 2600 : 900);
  }
  window.BGM = {
    playing: false,
    track: function () { return activeTrack; },
    play: function () {
      var cur = activeEl();
      if (!cur) return;
      if (cur.volume < 0.01) cur.volume = 0;
      var p = cur.play();
      if (p && p.catch) {
        p.then(function () { setMusicUI(true); })
         .catch(function () {
           setMusicUI(false);
           toast('音乐', '浏览器需要你先点一下页面，才能播放声音。再点一次这个按钮就好。');
         });
      } else {
        setMusicUI(true);
      }
    },
    pause: function () { if (bgm) bgm.pause(); if (bgm2) bgm2.pause(); setMusicUI(false); },
    toggle: function () { var cur = activeEl(); if (cur && !cur.paused) this.pause(); else this.play(); },
    /* 「开始旅程」时调用：从 0 慢慢涨到正常音量，不吓人 */
    fadeIn: function () {
      var cur = activeEl(); if (!cur) return;
      cur.muted = false;
      try { var p = cur.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
      fadeTo(level, 3200);
    },
    /* 切轨：开信 → 'letter'；看完信不再切回，保持《陪你度过漫长岁月》。
       YYYY-MM-DD 我：点开信时《Wonderful Tonight》要先渐弱到完全无声，
       中间空一小会儿，再让《陪你度过漫长岁月》从 0 慢慢涨上来——两首要接得上。 */
    swapTo: function (track) {
      if (track !== 'main' && track !== 'letter') return;
      if (track === activeTrack) return;
      var from = activeEl();
      var wasPlaying = (from && !from.paused) || this.playing;
      if (fadeT) { clearInterval(fadeT); fadeT = null; }
      swapping = true;

      /* ① 旧的慢慢弱下去，弱到一点声音都没有才停 */
      var old = from;
      var v0 = old ? old.volume : 0, t0 = Date.now(), dur = 1500;
      var t1 = setInterval(function () {
        var k = Math.min(1, (Date.now() - t0) / dur);
        var e = k * k * (3 - 2 * k);              // smoothstep，收尾很软
        if (old) old.volume = Math.max(0, v0 * (1 - e));
        if (k >= 1) {
          clearInterval(t1);
          if (old) { old.volume = 0; old.pause(); }
        }
      }, 40);

      /* ② 换轨。新的先彻底静着，等旧的退干净了再起 */
      activeTrack = track;
      var to = activeEl();
      if (!to) { swapping = false; return; }
      to.muted = false;
      if (track === 'letter') to.currentTime = 0;
      to.volume = 0;

      window.setTimeout(function () {
        swapping = false;
        var p = to.play();
        if (p && p.catch) p.catch(function () { setMusicUI(false); });
        fadeTo(level, 2800);        // 渐强进来（level 此时已是读信时那个轻的音量）
        if (!wasPlaying) setMusicUI(true);
      }, 1100);
    },
    /* 语音开始 / 结束时压低或恢复背景乐 */
    duck: function (on) {
      ducked = !!on;
      applyVol();
    },
    /* 读信：把音乐轻轻退到后面 */
    read: function (on) {
      level = on ? READ_VOL : BGM_VOL;
      if (!ducked) applyVol();
    },
    level: function () { return level; }
  };
  function setMusicUI(on) {
    window.BGM.playing = on;
    if (!musicBtn) return;
    musicBtn.classList.toggle('playing', on);
    musicBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    musicBtn.textContent = on ? '♫' : '♪';
    musicBtn.setAttribute('aria-label', on ? '暂停背景音乐' : '播放背景音乐');
  }
  if (musicBtn) musicBtn.addEventListener('click', function () { window.BGM.toggle(); });

  /* 进站点初始不放音乐；等用户点「开始旅程」（front.js 里触发 BGM.fadeIn）
     才让背景乐从 0 慢慢涨起来。这里只挂好“播放即渐强”的钩子与音乐按钮。 */
  (function autoplay() {
    if (!bgm) return;
    bgm.volume = 0;

    bgm.addEventListener('play', function () {
      if (activeTrack === 'main') setMusicUI(true);
      if (bgm.volume < 0.02) fadeTo(BGM_VOL, 3200);   /* 一进来就慢慢涨，不吓人 */
    });
    bgm.addEventListener('pause', function () { if (activeTrack === 'main') setMusicUI(false); });
    if (bgm2) {
      bgm2.addEventListener('play', function () { if (activeTrack === 'letter') setMusicUI(true); });
      bgm2.addEventListener('pause', function () { if (activeTrack === 'letter') setMusicUI(false); });
    }
  })();

  /* ---------------- 弹层 ---------------- */
  function toast(title, body) {
    if (!modal) return;
    modalT.textContent = title;
    modalB.innerHTML = body;
    modal.classList.add('on');
    modal.setAttribute('aria-hidden', 'false');
    document.getElementById('modalClose').focus();
  }
  window.TOAST = toast;
  document.getElementById('modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  function closeModal() {
    modal.classList.remove('on');
    modal.setAttribute('aria-hidden', 'true');
  }

  /* ---------------- 路由 ---------------- */
  function build() {
    (window.CHAPTERS || []).forEach(function (ch) {
      VIEWS[ch.id] = ch;
      var sec = document.createElement('section');
      sec.className = 'view' + (ch.scroll === false ? ' center' : '');
      sec.id = 'v-' + ch.id;
      sec.setAttribute('aria-label', ch.hdr || ch.id);
      stage.appendChild(sec);
    });
  }

  function updateDots() {
    if (!dotsBox) return;
    dotsBox.innerHTML = '';
    ORDER.forEach(function (id) {
      var d = document.createElement('span');
      d.className = 'dot' + (id === CURRENT ? ' on' : (window.SEEN[id] ? ' done' : ''));
      dotsBox.appendChild(d);
    });
  }

  function updateNav() {
    var i = ORDER.indexOf(CURRENT);
    prevBtn.disabled = i <= 0;
    nextBtn.disabled = i >= ORDER.length - 1;
    prevBtn.style.opacity = i <= 0 ? .4 : 1;
    nextBtn.style.opacity = i >= ORDER.length - 1 ? .4 : 1;
    var st = (window.STATIONS || []).filter(function (s) { return s.id === CURRENT; })[0];
    if (st && titleEl) titleEl.textContent = st.hdr || st.label || '';
  }

  window.GO = function (id) {
    if (!VIEWS[id]) return;
    /* 上一颗星球还没走完，这一颗就先不亮：点也不动，给一句话 */
    if (window.PLANET_LOCKED && window.PLANET_LOCKED(id)) {
      var why = window.PLANET_LOCK_HINT ? window.PLANET_LOCK_HINT(id) : '先把上一颗星球走完。';
      if (window.TOAST) window.TOAST('还差一点', why);
      return;
    }
    // 清理上一屏的定时器
    if (window.GAME_CLEANUP) { try { window.GAME_CLEANUP(); } catch (e) {} }
    if (window.clearGameTimers) { try { window.clearGameTimers(); } catch (e) {} }
    // 看完信之后保持《陪你度过漫长岁月》，不再切回 Wonderful Tonight
    // 终章的「再放一次」按钮不跟着跑到别的站
    if (id !== 'finale') {
      var rp = document.getElementById('fwReplay');
      if (rp) rp.classList.remove('on');
    }

    var prev = CURRENT;
    if (prev && document.getElementById('v-' + prev)) {
      document.getElementById('v-' + prev).classList.remove('on');
    }
    CURRENT = id;
    document.body.dataset.view = id;
    window.SEEN[id] = true;
    saveSeen();

    /* 右下角那颗星球：只在星球页出现，是整站唯一的「回导航」入口（终章也要有） */
    if (nextArrow) {
      var isPlanet = window.IS_PLANET && window.IS_PLANET(id);
      nextArrow.style.display = isPlanet ? 'flex' : 'none';
    }

    // 切换该站的手绘背景（cover 首页用自身主视觉，无背景层）
    (function () {
      var bg = document.getElementById('scene-bg');
      if (!bg) return;
      var name = PAGE_BG[id];
      if (name) {
        bg.style.backgroundImage = 'url("assets/' + name + '.webp")';
        bg.classList.add('show');
      } else {
        bg.classList.remove('show');
      }
    })();

    var sec = document.getElementById('v-' + id);
    var ch = VIEWS[id];
    sec.innerHTML = '';                 // 重建，保证每次进入都是干净状态
    sec.innerHTML = (typeof ch.html === 'function') ? ch.html() : (ch.html || '');
    if (window.TEXT_APPLY) { try { window.TEXT_APPLY(sec, id); } catch (e) {} }
    sec.classList.add('on');
    sec.scrollTop = 0;

    if (typeof ch.enter === 'function') {
      try { ch.enter(sec); } catch (e) { console.error('enter error', id, e); }
    }
    if (window.PHOTO_APPLY) { try { window.PHOTO_APPLY(sec); } catch (e) {} }
    if (window.APPEND_COUPLE) {
      try {
        var cpl = window.APPEND_COUPLE(id);
        if (cpl) {
          var tmp = document.createElement('div');
          tmp.innerHTML = cpl;
          var node = tmp.firstElementChild;
          var wrap = sec.querySelector('.wrap');
          var rows = wrap ? wrap.querySelectorAll(':scope > .btn-row') : [];
          if (wrap && rows.length) wrap.insertBefore(node, rows[rows.length - 1]);
          else sec.appendChild(node);
        }
      } catch (e) {}
    }
    if (window.CORNERS) { try { window.CORNERS(id); } catch (e) {} }
    if (window.EDITOR_REFRESH) { try { window.EDITOR_REFRESH(id); } catch (e) {} }
    updateDots();
    updateNav();

    // 焦点移到标题，方便键盘与读屏
    var h = sec.querySelector('h1, h2, .cover h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    // 记住位置
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
  };

  /* ---------------- 全局委托 ---------------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go]');
    if (t) { e.preventDefault(); window.GO(t.dataset.go); }
  });

  document.getElementById('btnMap').addEventListener('click', function () { window.GO('map'); });

  /* 右下角那颗星球：把当前星球标记为已看完（解锁下一颗），然后回到星球地图自行点亮下一颗 */
  if (nextArrow) {
    nextArrow.addEventListener('click', function () {
      if (!window.IS_PLANET || !window.IS_PLANET(CURRENT)) return;
      if (window.markDonePlanet) window.markDonePlanet(CURRENT);
      window.GO('map');
    });
  }
  prevBtn.addEventListener('click', function () {
    var i = ORDER.indexOf(CURRENT);
    if (i > 0) window.GO(ORDER[i - 1]);
  });
  nextBtn.addEventListener('click', function () {
    /* 在星球里，「下一站」就是回地图——下一颗要在图上自己亮起来，不能直接跳 */
    if (window.IS_PLANET && window.IS_PLANET(CURRENT)) { window.GO('map'); return; }
    var i = ORDER.indexOf(CURRENT);
    if (i < ORDER.length - 1) window.GO(ORDER[i + 1]);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('on')) { closeModal(); return; }
    if (e.target.matches('input, textarea')) return;
    if (e.key === 'ArrowRight' && !e.shiftKey) {
      /* 在星球页上，右方向键也是回地图，不能直接跳下一颗 */
      if (window.IS_PLANET && window.IS_PLANET(CURRENT) && CURRENT !== 'finale') { window.GO('map'); }
      else { var i = ORDER.indexOf(CURRENT); if (i < ORDER.length - 1) window.GO(ORDER[i + 1]); }
    }
    if (e.key === 'ArrowLeft') { var j = ORDER.indexOf(CURRENT); if (j > 0) window.GO(ORDER[j - 1]); }
  });

  /* ---------------- 贴纸是可以点的 ---------------- */
  (function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function sparkle(el) {
      var r = el.getBoundingClientRect();
      var n = reduce ? 1 : 3;
      for (var i = 0; i < n; i++) {
        var s = document.createElement('span');
        s.className = 'tap-spark';
        s.setAttribute('aria-hidden', 'true');
        s.textContent = i === 1 ? '✦' : '♥';
        s.style.left = (r.left + r.width * (0.26 + Math.random() * 0.48)) + 'px';
        s.style.top = (r.top + r.height * (0.14 + Math.random() * 0.2)) + 'px';
        s.style.fontSize = (11 + Math.random() * 9).toFixed(0) + 'px';
        s.style.color = i === 1 ? '#D98245' : '#C95858';
        s.style.setProperty('--dx', (Math.random() * 44 - 22).toFixed(0) + 'px');
        s.style.animationDelay = (i * 0.07).toFixed(2) + 's';
        document.body.appendChild(s);
        (function (node) {
          window.setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 1200);
        })(s);
      }
    }

    document.addEventListener('click', function (e) {
      var c = e.target.closest && e.target.closest('.cast');
      if (!c) return;
      c.classList.remove('jump');
      void c.offsetWidth;
      c.classList.add('jump');
      window.setTimeout(function () { c.classList.remove('jump'); }, 760);
      sparkle(c);
    });
  })();

  /* ---------------- 角落里的惊喜 ---------------- */
  (function () {
    var gift = document.getElementById('cornerGift');
    if (!gift) return;
    var opened = false;

    function starfall() {
      var box = document.createElement('div');
      box.className = 'starfall';
      box.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 26; i++) {
        var s = document.createElement('i');
        s.textContent = i % 3 === 0 ? '✦' : '·';
        s.style.left = Math.round(Math.random() * 96) + '%';
        s.style.fontSize = (10 + Math.random() * 12).toFixed(0) + 'px';
        s.style.animationDuration = (2.4 + Math.random() * 2.2).toFixed(2) + 's';
        s.style.animationDelay = (Math.random() * 0.9).toFixed(2) + 's';
        s.style.color = i % 4 === 0 ? '#A77D54' : (i % 3 === 0 ? '#C95858' : '#D98245');
        box.appendChild(s);
      }
      document.body.appendChild(box);
      window.setTimeout(function () {
        if (box.parentNode) box.parentNode.removeChild(box);
      }, 5200);
    }

    gift.addEventListener('click', function () {
      starfall();
      gift.classList.add('found');
      if (opened) return;
      opened = true;
      window.SEEN && (window.SEEN.__gift = true);
      toast('第 612 颗星',
        '<div style="text-align:center;padding:4px 0 2px;">' +
          '<p style="font-family:var(--hand);font-size:15px;line-height:2;margin:0 0 12px;">' +
            '小王子住的那颗星球，编号是 B612。<br>' +
            '全世界的星图上都找不到它，只有他自己知道它在哪儿。' +
          '</p>' +
          '<div class="divider" style="margin:12px 0;"></div>' +
          '<p style="font-family:var(--hand);font-size:15px;line-height:2;margin:0 0 10px;color:var(--rose-text);">' +
            '你在右下角找到的这颗，是我留的第 612 颗。</p>' +
          '<p class="small" style="line-height:2;margin:0;">' +
            '会点它的人，一定比谁都好奇。<br>而我喜欢的，就是那个什么都想弄明白的你。' +
          '</p>' +
          '<p class="small" style="margin-top:14px;color:var(--ochre);letter-spacing:.1em;">' +
            '其实这里还藏着一句：生日快乐，TA。</p>' +
        '</div>');
    });
  })();

  /* ---------------- 启动 ---------------- */
  build();
  var startId = (location.hash || '').replace('#', '');
  window.GO(VIEWS[startId] ? startId : 'map');

  // 手改地址栏 / 前进后退时也能跟着走
  window.addEventListener('hashchange', function () {
    var id = (location.hash || '').replace('#', '');
    if (VIEWS[id] && id !== CURRENT) window.GO(id);
  });

})();


