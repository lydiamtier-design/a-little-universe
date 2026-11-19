/* ============================================================
   【称号】 · 节奏（5 秒）+ 健身常识（不限时三题）
   （原来的「动作识别」需要猜动作，已删）
   ============================================================ */
(function () {
  'use strict';
  window.SCORES = window.SCORES || {};
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function later(fn, ms) { var t = setTimeout(fn, ms); window.TIMERS.push(t); return t; }
  function every(fn, ms) { var t = setInterval(fn, ms); window.TIMERS.push(t); return t; }

  var KEYS = ['fit3'];

  window.FitChallenge = function (panel) {
    if (!panel) return;
    var box = el('div');
    panel.innerHTML = '';
    panel.appendChild(box);

    function doneCount() {
      return KEYS.filter(function (k) { return typeof window.SCORES[k] === 'number'; }).length;
    }

    function home() {
      window.clearGameTimers && window.clearGameTimers();
      var total = KEYS.reduce(function (s, k) { return s + (window.SCORES[k] || 0); }, 0);
      var items = [
        { k: 'fit3', t: '健身常识挑战', d: '三道选择题，看看你能答对几道。' }
      ];
      box.innerHTML =
        '<div class="game">' +
          '<div class="game-hud">' +
            '<span class="hud-item">得分 <b id="fitTotal">' + total + '</b></span>' +
            '<span class="hud-item">已完成 <b>' + doneCount() + '</b>/1</span>' +
          '</div>' +
          '<div class="lv-grid" style="grid-template-columns:1fr;">' +
            items.map(function (it) {
              var has = typeof window.SCORES[it.k] === 'number';
              return '<button class="lv' + (has ? ' done' : '') + '" data-fit="' + it.k + '">' +
                '<span class="lv-t">' + it.t + '</span><span class="lv-d">' + it.d + '</span>' +
                (has ? '<span class="lv-s">' + window.SCORES[it.k] + ' 分</span>' : '') + '</button>';
            }).join('') +
          '</div>' +
          (doneCount() === KEYS.length
            ? '<div class="btn-row" style="justify-content:center;"><button class="btn rose" id="fitCert">领取称号</button></div>'
            : '') +
        '</div>';
      box.querySelectorAll('[data-fit]').forEach(function (b) {
        b.addEventListener('click', function () {
          q3();
        });
      });
      var c = box.querySelector('#fitCert');
      if (c) c.addEventListener('click', cert);
    }

    function frame(title, hud, stageH, withAction) {
      box.innerHTML =
        '<div class="game">' +
          '<div class="game-hud"><span class="hud-item" style="font-size:12px;">' + title + '</span>' + hud + '</div>' +
          '<div class="game-stage" id="fitStage" style="height:' + stageH + ';"></div>' +
          '<div class="game-msg" id="fitMsg"></div>' +
          '<div class="btn-row" style="justify-content:center;margin-top:10px;">' +
            '<button class="btn ghost" id="fitBack">← 返回</button>' +
            (withAction ? '<button class="btn primary" id="fitGo">开始</button>' : '') +
          '</div>' +
        '</div>';
      box.querySelector('#fitBack').addEventListener('click', function () { window.clearGameTimers && window.clearGameTimers(); home(); });
      return {
        stage: box.querySelector('#fitStage'),
        msg: box.querySelector('#fitMsg'),
        go: box.querySelector('#fitGo')
      };
    }

    function finish(k, score, text) {
      window.SCORES[k] = score;
      // 清掉关卡里的一次性按钮（节奏关的「现在」）
      var nb = box.querySelector('#fitNow');
      if (nb) nb.remove();
      var s = box.querySelector('#fitStage');
      if (s) s.innerHTML = '<div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:16px;">' +
        '<div><div class="hand" style="font-size:26px;color:var(--rose-text);">' + score + ' 分</div>' +
        '<div class="small" style="margin-top:6px;">' + text + '</div></div></div>';
      var g = box.querySelector('#fitGo');
      if (g) {
        // 换成新按钮，丢掉关卡里的旧监听，避免「返回」又触发一次判定
        var fresh = g.cloneNode(false);
        fresh.id = 'fitGo';
        fresh.className = g.className;
        fresh.disabled = false;
        fresh.textContent = '完成游戏';
        fresh.style.display = '';
        g.parentNode.replaceChild(fresh, g);
        fresh.addEventListener('click', function () { home(); });
      } else {
        // 没有 #fitGo 的关卡（顺序关），把返回键提成主按钮，别让玩家找不着出口
        var back = box.querySelector('#fitBack');
        if (back) {
          back.className = 'btn primary';
          back.textContent = '完成游戏';
        }
      }
      // 结算了，角落那个「← 返回」就是重复的，去掉
      var dup = box.querySelector('#fitBack');
      if (dup && box.querySelector('#fitGo')) dup.remove();
    }

    /* ---------- 健身常识问答（3 题，不限时） ---------- */
    function q3() {
      var u = frame('健身常识问答', '<span class="hud-item">第 <b id="f3i">1</b>/3</span><span class="hud-item">已得 <b id="f3s">0</b></span>', 'auto', false);
      var QS = [
        { q: '力量训练前，最好先做哪一步？', a: 1, opts: ['直接上大重量', '动态热身', '先刷会儿手机', '空腹猛练'] },
        { q: '练完之后，哪件事最该做？', a: 1, opts: ['立刻躺平不动', '静态拉伸整理', '再冲一组大的', '喝冰可乐'] },
        { q: '增肌期间，蛋白质一般怎么安排更合适？', a: 2, opts: ['越少越好', '完全不吃', '每餐适量、分散摄入', '只靠一顿猛吃'] }
      ];
      var idx = 0, score = 0, answered = false;
      u.stage.style.height = 'auto';

      function say(html, color) {
        u.msg.innerHTML = '<span class="quiz-pop" style="font-family:var(--hand);font-size:23px;' +
          'color:' + color + ';">' + html + '</span>';
        u.msg.style.color = color;
      }

      function showQuestion() {
        answered = false;
        var Q = QS[idx];
        var i3 = box.querySelector('#f3i'); if (i3) i3.textContent = idx + 1;
        var s3 = box.querySelector('#f3s'); if (s3) s3.textContent = score;
        u.msg.innerHTML = '<span class="small" style="color:#E3C8A0;">想清楚再点，这题不限时。</span>';
        u.stage.innerHTML =
          '<div style="padding:12px 12px 2px;">' +
            '<div class="quiz-q">' + Q.q + '</div>' +
          '</div>' +
          '<div class="quiz-opts" style="padding:8px 12px 14px;display:grid;gap:9px;">' +
            Q.opts.map(function (o, k) {
              return '<button class="quiz-opt" data-k="' + k + '"><span class="qk">' + 'ABCD'[k] + '</span><span>' + o + '</span></button>';
            }).join('') +
          '</div>';
      }

      function resolve(pick) {
        if (answered) return;
        answered = true;
        var Q = QS[idx];
        box.querySelectorAll('.quiz-opt').forEach(function (b, k) {
          b.disabled = true;
          if (k === Q.a) b.classList.add('right');
          else if (k === pick) b.classList.add('wrong');
        });
        var ok = (pick === Q.a);
        if (ok) score += 3;
        var s3 = box.querySelector('#f3s'); if (s3) s3.textContent = score;
        /* 答对/答错就立刻出结果，并弹那句话 */
        if (ok) say('不愧是【称号】！', '#FFD98E');
        else say('这不废？', '#E79A9A');
        later(function () {
          idx++;
          if (idx < QS.length) showQuestion();
          else finish('fit3', score, score === 9 ? '三题全对，健身常识满格。' : '对了 ' + (score / 3) + ' 题。下次更稳。');
        }, 1250);
      }
      u.stage.addEventListener('click', function (e) {
        var b = e.target.closest('.quiz-opt');
        if (!b || answered) return;
        resolve(parseInt(b.dataset.k, 10));
      });
      window.GAME_CLEANUP = function () {};
      showQuestion();
    }

    /* ---------- 称号 ---------- */
    function cert() {
      var total = KEYS.reduce(function (s, k) { return s + (window.SCORES[k] || 0); }, 0);
      box.innerHTML =
        '<div class="cert" style="text-align:center;">' +
          '<div class="c-k">THE GYM GOD OF CITY_A</div>' +
          '<div class="c-t">【称号】</div>' +
          '<div class="c-n">T A</div>' +
          '<div class="c-line">授 予：【写一句授予谁】</div>' +
          '<div style="margin:12px 0 2px;font-family:var(--hand);font-size:28px;color:var(--ink);">' + total + ' <span style="font-size:15px;">分</span></div>' +
          '<div class="c-scores">' +
            '<span>健身常识 · ' + (window.SCORES.fit3 || 0) + '</span>' +
          '</div>' +
          '<div class="aw-prize" style="margin:10px 0 10px;">' +
            '<span class="aw-pk">冠军奖励</span>' +
            '<span class="aw-pv">【写一份奖励】</span>' +
          '</div>' +
          '<div style="position:relative;height:clamp(124px,25vh,168px);">' +
            '<span class="cast bob" style="left:12%;bottom:0;height:clamp(116px,24vh,160px);">' +
              '<img src="assets/placeholder/sticker.png" alt="TA" style="height:100%;width:auto;display:block;"></span>' +
            '<span class="cast bob-slow" style="right:12%;bottom:0;height:clamp(110px,23vh,152px);">' +
              '<img src="assets/placeholder/sticker.png" alt="小王子" style="height:100%;width:auto;display:block;"></span>' +
            '<span style="position:absolute;left:50%;top:6%;transform:translateX(-50%);width:60px;height:34px;">' +
              '<span style="position:absolute;left:0;top:12px;width:12px;height:10px;border-radius:3px;background:#718D68;"></span>' +
              '<span style="position:absolute;right:0;top:12px;width:12px;height:10px;border-radius:3px;background:#718D68;"></span>' +
              '<span style="position:absolute;left:10px;top:14px;width:40px;height:5px;border-radius:3px;background:#4F6A4A;"></span>' +
            '</span>' +
          '</div>' +
          '<div class="c-seal">健身<br>达人</div>' +
        '</div>' +
        '<div class="btn-row" style="justify-content:center;margin-top:16px;">' +
          '<button class="btn ghost" id="fitAgain">重新挑战</button>' +
        '</div>';
      box.querySelector('#fitAgain').addEventListener('click', function () {
        KEYS.forEach(function (k) { delete window.SCORES[k]; });
        home();
      });
      box.querySelectorAll('[data-go]').forEach(function (x) {
        x.addEventListener('click', function () { window.GO(x.dataset.go); });
      });
    }

    home();
  };
})();
