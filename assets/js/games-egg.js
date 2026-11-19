/* ============================================================
   TA的鸡蛋王国（水煮蛋 / 西红柿清除）
   ============================================================ */
(function () {
  'use strict';

  window.SCORES = window.SCORES || {};
  window.TIMERS = window.TIMERS || [];
  function later(fn, ms) { var t = setTimeout(fn, ms); window.TIMERS.push(t); return t; }
  function every(fn, ms) { var t = setInterval(fn, ms); window.TIMERS.push(t); return t; }
  function clearAll() { window.TIMERS.forEach(function (t) { clearTimeout(t); clearInterval(t); }); window.TIMERS = []; }
  window.clearGameTimers = clearAll;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* ============================================================
     【家乡】 · 点亮六扇窗
     —— 五点五十的宿舍楼，六扇窗，六件【家乡】教他的事
     ============================================================ */
  var WINDOWS = [
    { t: '【时间点一】', d: '【写一句那时候在做什么】' },
    { t: '【时间点二】', d: '【写一句那时候在做什么】' },
    { t: '【时间点三】', d: '【写一句那时候在做什么】' },
    { t: '【时间点四】', d: '【写一句那时候在做什么】' },
    { t: '【时间点五】', d: '【写一句那时候在做什么】' },
    { t: '【时间点六】', d: '【写一句那时候在做什么】' }
  ];

  /* ============================================================
     鸡蛋王国
     ============================================================ */
  var LEVELS = [
    { k: 'egg1', t: '水煮蛋挑战', d: '十五秒。鸡蛋从天上掉，点它就吃；皮蛋顶两个。' },
    { k: 'egg4', t: '西红柿清除行动', d: '十五秒。只点西红柿，鸡蛋别碰哦。' }
  ];

  window.EggKingdom = function (panel) {
    if (!panel) return;
    var box = el('div');
    panel.innerHTML = '';
    panel.appendChild(box);

    function doneCount() {
      return LEVELS.filter(function (l) { return typeof window.SCORES[l.k] === 'number'; }).length;
    }

    function home() {
      clearAll();
      var total = LEVELS.reduce(function (s, l) {
        return s + (typeof window.SCORES[l.k] === 'number' ? window.SCORES[l.k] : 0);
      }, 0);
      var lvHtml = LEVELS.map(function (l, i) {
        var has = typeof window.SCORES[l.k] === 'number';
        return '<button class="lv' + (has ? ' done' : '') + '" data-lv="' + l.k + '">' +
          '<span class="lv-no">LEVEL ' + ('0' + (i + 1)).slice(-2) + '</span>' +
          '<span class="lv-t">' + l.t + '</span>' +
          '<span class="lv-d">' + l.d + '</span>' +
          (has ? '<span class="lv-s">' + window.SCORES[l.k] + ' 分</span>' : '') +
          '</button>';
      }).join('');

      box.innerHTML =
        '<div class="game">' +
          '<div class="game-hud">' +
            '<span class="hud-item">总得分 <b id="eggTotal">' + total + '</b></span>' +
            '<span class="hud-item">已通关 <b>' + doneCount() + '</b>/' + LEVELS.length + '</span>' +
          '</div>' +
          '<div class="lv-grid">' + lvHtml + '</div>' +
          (doneCount() === LEVELS.length
            ? '<div class="btn-row" style="justify-content:center;margin-top:10px;">' +
              '<button class="btn rose" id="eggCert">领取奖状</button></div>'
            : '') +
        '</div>';

      box.querySelectorAll('[data-lv]').forEach(function (b) {
        b.addEventListener('click', function () { play(b.dataset.lv); });
      });
      var c = box.querySelector('#eggCert');
      if (c) c.addEventListener('click', cert);
    }

    /* ---------- 通用关卡外壳 ---------- */
    function shell(k, title, hudHtml, stageCls) {
      var lvName = (LEVELS.filter(function (l) { return l.k === k; })[0] || {}).t || '';
      box.innerHTML =
        '<div class="game">' +
          '<div class="game-hud">' +
            '<span class="hud-item" style="font-size:12px;">' + lvName + '</span>' +
            hudHtml +
          '</div>' +
          '<div class="game-stage ' + (stageCls || '') + '" id="egStage"></div>' +
          '<div class="game-msg" id="egMsg"></div>' +
          '<div class="btn-row" style="justify-content:center;margin-top:10px;">' +
            '<button class="btn ghost" id="egBack">← 返回关卡</button>' +
            '<button class="btn primary" id="egAction">开始</button>' +
          '</div>' +
        '</div>';
      box.querySelector('#egBack').addEventListener('click', function () { clearAll(); home(); });
      return {
        stage: box.querySelector('#egStage'),
        msg: box.querySelector('#egMsg'),
        action: box.querySelector('#egAction'),
        hud: box.querySelector('.game-hud')
      };
    }

    /* 结算：通关后直接给「去下一关」，最后一关走完给「去领奖状」 */
    function finishLevel(k, score, text) {
      window.SCORES[k] = score;
      clearAll();
      var idx = LEVELS.findIndex(function (l) { return l.k === k; });
      var next = idx >= 0 ? LEVELS[idx + 1] : null;
      var s = box.querySelector('#egStage');
      if (s) {
        s.innerHTML = '<div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:16px;">' +
          '<div><div class="hand" style="font-size:26px;color:var(--rose-text);">' + score + ' 分</div>' +
          '<div class="small" style="margin-top:6px;">' + text + '</div></div></div>';
      }
      // 结算时把过程提示清掉，避免「差一点，勉强能吃」红色字样压在分数下面
      var m = box.querySelector('#egMsg');
      if (m) { m.textContent = ''; m.style.color = ''; }
      // 结算后只留一个出口：底部那个常驻的「← 返回关卡」先撤掉，避免两个按钮都叫「返回」
      var back = box.querySelector('#egBack');
      if (back) back.remove();
      var act = box.querySelector('#egAction');
      if (act) {
        // 换成一个新按钮，丢掉旧的监听，避免重开
        var fresh = act.cloneNode(false);
        fresh.id = 'egAction';
        fresh.className = act.className;
        fresh.disabled = false;
        fresh.textContent = next ? '去下一关 →' : '去领奖状 🏆';
        act.parentNode.replaceChild(fresh, act);
        fresh.addEventListener('click', function () {
          if (next) play(next.k);
          else cert();
        });
      }
    }

    /* ---------- LEVEL 1 水煮蛋：鸡蛋从天上掉下来，点它就吃 ---------- */
    function play1() {
      var u = shell('egg1', '水煮蛋', '<span class="hud-item">吃到 <b id="l1n">0</b></span><span class="hud-item">剩 <b id="l1t">15</b>s</span>', 'eg-stage');
      /* 盘子换成插画白瓷盘（assets/food/plate.webp），「盘子是空的」这句放进盘子里 */
      u.stage.innerHTML = '<div class="plate"><span class="plate-count" id="l1plate">盘子是空的</span></div>';
      var got = 0, left = 15, playing = false, spawn = null, tick = null;

      u.action.addEventListener('click', function () {
        if (playing) return;
        playing = true;
        u.action.disabled = true;
        u.action.textContent = '吃…';
        u.msg.textContent = '鸡蛋从上面掉下来，点它就能吃。偶尔会混进一颗皮蛋——一颗顶两个。';

        function dropEgg() {
          if (u.stage.querySelectorAll('.egg').length > 5) return;
          /* 十五颗熟鸡蛋里，大约混进一颗皮蛋（我要的惊喜） */
          var century = Math.random() < 0.14;
          var e = el('button', century ? 'egg century' : 'egg', century ? '' : '<i></i>');
          var x = 12 + Math.random() * 76;
          var dur = 2.3 + Math.random() * 1.1;   /* 掉落用时 2.3~3.4 秒 */
          e.style.left = x + '%';
          e.style.top = '-14%';
          e.setAttribute('aria-label', century ? '皮蛋，一颗顶两个' : '水煮蛋');
          e.addEventListener('click', function () {
            if (e.dataset.eaten) return;
            e.dataset.eaten = '1';
            /* 吃到嘴里的那一声：普通蛋是脆的「咔」，皮蛋厚一点 */
            if (window.SFX) { if (century) window.SFX.century(); else window.SFX.egg(); }
            e.classList.add('crack');
            e.style.transition = 'none';         /* 吃到了就停住原地裂开 */
            got += century ? 2 : 1;
            box.querySelector('#l1n').textContent = got;
            var pc = box.querySelector('#l1plate');
            if (pc) pc.textContent = century ? '吃到一个皮蛋，顶两个！' : got + ' 个，还在吃';
            var pop = el('div', century ? 'pop gold' : 'pop', century ? '+2 皮蛋！' : '+1');
            pop.style.left = e.style.left;
            pop.style.top = Math.max(6, parseFloat(e.style.top)) + '%';
            u.stage.appendChild(pop);
            later(function () { pop.remove(); }, 900);
            later(function () { e.remove(); }, 300);
            if (century) {
              /* 皮蛋惊喜：弹出三颗鸡蛋，说一句悄悄话 */
              for (var n = 0; n < 3; n++) {
                var ep = el('div', 'egg-pop3');
                ep.style.left = (parseFloat(e.style.left) + (n - 1) * 9) + '%';
                ep.style.top = Math.max(6, parseFloat(e.style.top)) + '%';
                ep.style.animationDelay = (n * 0.09) + 's';
                u.stage.appendChild(ep);
                later(function (node) { return function () { node.remove(); }; }(ep), 1100);
              }
              u.msg.style.color = '#FFD98A';
              u.msg.textContent = '一颗皮蛋顶两个。';
              later(function () { u.msg.style.color = ''; u.msg.textContent = '鸡蛋从上面掉下来，点它就能吃。偶尔会混进一颗皮蛋——一颗顶两个。'; }, 1700);
            }
          });
          u.stage.appendChild(e);
          /* 下一帧再把终点写进去，浏览器才会真的做掉落动画 */
          later(function () {
            if (!e.parentNode || e.dataset.eaten) return;
            e.style.transition = 'top ' + dur.toFixed(2) + 's linear';
            e.style.top = '96%';
          }, 30);
          later(function () { if (e.parentNode && !e.dataset.eaten) e.remove(); }, (dur + 0.5) * 1000);
        }

        spawn = every(dropEgg, 450);
        dropEgg();

        tick = every(function () {
          left--;
          box.querySelector('#l1t').textContent = left;
          if (left <= 0) {
            clearInterval(spawn); clearInterval(tick);
            var gold = got >= 8 ? '十五秒吃满一整盘，这就是传说中的鸡蛋王。' : got >= 5 ? '不错，还能再来一盘。' : '……今天胃口不太好？';
            finishLevel('egg1', got, gold);
          }
        }, 1000);
      });
      window.GAME_CLEANUP = function () { clearInterval(spawn); clearInterval(tick); };
    }

    /* ---------- LEVEL 4 西红柿清除 ---------- */
    function play4() {
      var u = shell('egg4', '西红柿', '<span class="hud-item">西红柿 <b id="l4t">0</b>/3</span><span class="hud-item">剩 <b id="l4s">15</b>s</span>', 'l4-stage');
      u.stage.style.height = 'clamp(220px,40vh,300px)';
      var got = 0, wrong = 0, left = 15, running = false, tick = null;

      u.action.addEventListener('click', function () {
        if (running) return;
        running = true;
        u.action.disabled = true;
        u.action.textContent = '清理中…';
        u.msg.textContent = '只点西红柿，鸡蛋别碰。';
        u.stage.innerHTML =
          '<div class="dish"><span class="dish-lbl">小碟子</span></div>';

        var cells = [];
        for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) cells.push([c, r]);
        // 洗牌
        for (var i = cells.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var tmp = cells[i]; cells[i] = cells[j]; cells[j] = tmp;
        }
        var kinds = [];
        for (var a = 0; a < 3; a++) kinds.push('t');
        for (var b = 0; b < 9; b++) kinds.push('e');
        kinds.forEach(function (kind, idx) {
          var cell = cells[idx];
          if (!cell) return;
          var x = 32 + cell[0] * 13.2 + (Math.random() * 3 - 1.5);
          var y = 12 + cell[1] * 20 + (Math.random() * 4 - 2);
          var node = el(kind === 't' ? 'button' : 'button', kind === 't' ? 'tomato' : 'eggpiece');
          node.style.left = x + '%';
          node.style.top = y + '%';
          node.setAttribute('aria-label', kind === 't' ? '西红柿' : '鸡蛋');
          if (kind === 't') {
            node.addEventListener('click', function () {
              if (node.dataset.done) return;
              node.dataset.done = '1';
              if (window.SFX) window.SFX.tomato();
              node.classList.add('gone');
              got++;
              box.querySelector('#l4t').textContent = got;
              if (got >= 3) end();
            });
          } else {
            node.addEventListener('click', function () {
              if (node.dataset.done) return;
              node.dataset.done = '1';
              if (window.SFX) window.SFX.wrong();
              wrong++;
              /* 点错鸡蛋：让鸡蛋自己开口说一句 */
              u.msg.style.color = '#E8B96A';
              u.msg.textContent = '（鸡蛋很生气）扣 1 分。';
              var bubble = el('div', 'egg-say', '不不不，我无疑是愤怒的。');
              bubble.style.left = '0px';
              bubble.style.top = node.style.top;
              u.stage.appendChild(bubble);
              /* 气泡正对着这颗鸡蛋居中；靠边时自动收回来，免得被裁掉 */
              var halfW = bubble.offsetWidth / 2;
              var cx = node.offsetLeft + node.offsetWidth / 2;
              var lo = halfW + 8, hi = u.stage.clientWidth - halfW - 8;
              bubble.style.left = (hi > lo ? Math.max(lo, Math.min(hi, cx)) : lo) + 'px';
              later(function () { bubble.remove(); }, 1800);
              /* 鸡蛋气鼓鼓地抖两下 */
              node.classList.add('angry');
              later(function () { node.classList.remove('angry'); }, 520);
            });
          }
          u.stage.appendChild(node);
        });

        tick = every(function () {
          left--;
          box.querySelector('#l4s').textContent = left;
          if (left <= 0) end();
        }, 1000);
      });

      var ended = false;
      function end() {
        if (ended) return;
        ended = true;
        running = false;
        clearInterval(tick);
        var score = Math.max(0, got * 2 - wrong);
        var t = got >= 3 ? '这盘西红柿炒蛋可以放心吃啦！'
          : '时间到了，还有西红柿没清掉。';
        u.msg.style.color = '';
        u.msg.textContent = '';
        finishLevel('egg4', score, t);
      }
      window.GAME_CLEANUP = function () { clearInterval(tick); running = false; };
    }

    function play(k) {
      clearAll();
      if (k === 'egg1') play1();
      else if (k === 'egg4') play4();
    }

    /* ---------- 大奖状 ---------- */
    function cert() {
      clearAll();
      var total = LEVELS.reduce(function (s, l) { return s + (window.SCORES[l.k] || 0); }, 0);
      var rows = LEVELS.map(function (l) {
        return '<span>' + l.t + ' · ' + (window.SCORES[l.k] || 0) + ' 分</span>';
      }).join('');
      box.innerHTML =
        '<div class="award">' +
          '<div class="award-in">' +
            '<div class="aw-band">CERTIFICATE OF THE EGG KINGDOM</div>' +
            '<div class="aw-title">奖　状</div>' +
            '<p class="aw-body">兹证明 <b>TA</b> 同学，在《TA的鸡蛋大赛》中通过全部挑战，' +
              '累计 <b>' + total + '</b> 分，特授予 <b>「鸡蛋王国冠军」</b> 称号。</p>' +
            '<div class="aw-scores">' + rows + '</div>' +
            '<p class="aw-body" style="margin-top:10px;">日常任务完成！奖励已发放，继续往下走吧。</p>' +
            '<div class="aw-prize">' +
              '<span class="aw-pk">冠军奖励</span>' +
              '<span class="aw-pv">token兑换券50元</span>' +
            '</div>' +
            '<div class="aw-foot">' +
              '<span>颁发人 · 【你的名字】</span>' +
              '<span>【日期】</span>' +
            '</div>' +
            '<div class="aw-seal">鸡蛋<br>王国</div>' +
            '<img class="aw-deco" src="assets/art/prince_eggs.webp?v=2066" alt="">' +
          '</div>' +
        '</div>' +
        '<div class="btn-row" style="justify-content:center;margin-top:16px;gap:10px;">' +
          '<button class="btn ghost" id="certAgain">重新挑战</button>' +
        '</div>';
      box.querySelector('#certAgain').addEventListener('click', function () {
        LEVELS.forEach(function (l) { delete window.SCORES[l.k]; });
        home();
      });
      box.querySelectorAll('[data-go]').forEach(function (x) {
        x.addEventListener('click', function () { window.GO(x.dataset.go); });
      });
    }

    home();
  };
})();
