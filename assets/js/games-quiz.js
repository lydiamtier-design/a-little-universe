/* ============================================================
   四级词汇挑战
   词库固定 10 个词，想多久想多久，十个答完为止。
   ============================================================ */
(function () {
  'use strict';
  window.SCORES = window.SCORES || {};
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function later(fn, ms) { var t = setTimeout(fn, ms); window.TIMERS.push(t); return t; }

  var BANK = [
    { w: 'accompany', p: '/əˈkʌmpəni/', m: '陪伴；伴随', d: ['打扰', '追赶'],
      s: 'I will accompany you to the station.',
      l: '陪伴，是最长情的一件事。' },
    { w: 'abundant', p: '/əˈbʌndənt/', m: '丰富的；充裕的', d: ['模糊的', '昂贵的'],
      s: 'The region has abundant water resources.',
      l: '想说的话很多，希望你不嫌我啰嗦。' },
    { w: 'accumulate', p: '/əˈkjuːmjəleɪt/', m: '积累；积聚', d: ['分配', '消除'],
      s: 'Dust had accumulated on the windowsill.',
      l: '一天一天攒下来，就成了很长的日子。' },
    { w: 'deliberate', p: '/dɪˈlɪbərət/', m: '故意的；深思熟虑的', d: ['紧急的', '模糊的'],
      s: 'It was a deliberate choice, not an accident.',
      l: '喜欢你不是一时兴起，是我认真做出的选择。' },
    { w: 'essential', p: '/ɪˈsenʃl/', m: '必要的；本质的', d: ['奢侈的', '临时的'],
      s: 'Sleep is essential for good health.',
      l: '你不是待办事项，是我想主动分享生活的人。' },
    { w: 'frequent', p: '/ˈfriːkwənt/', m: '频繁的；经常的', d: ['罕见的', '整齐的'],
      s: 'He is a frequent visitor to the library.',
      l: 'TA 是我见过最愿意坚持一件事的人。' },
    { w: 'generous', p: '/ˈdʒenərəs/', m: '慷慨的；大方的', d: ['谨慎的', '固执的'],
      s: 'She was generous with her time and advice.',
      l: '谢谢你愿意花时间陪我。' },
    { w: 'hesitate', p: '/ˈhezɪteɪt/', m: '犹豫；踌躇', d: ['坚持', '道歉'],
      s: 'Do not hesitate to ask if you need help.',
      l: '有事就说，别一个人憋着。' },
    { w: 'obvious', p: '/ˈɒbviəs/', m: '明显的；显而易见的', d: ['隐蔽的', '复杂的'],
      s: 'The answer was obvious to everyone in the room.',
      l: '我喜欢你这件事，明显到谁都看得出来。' },
    { w: 'reluctant', p: '/rɪˈlʌktənt/', m: '不情愿的；勉强的', d: ['坚定的', '好奇的'],
      s: 'He was reluctant to admit that he was wrong.',
      l: '每次分开都不太情愿，总想着再多待一会儿。' }
  ];

  var DURATION = 0;      // 0 = 不限时，十个词慢慢答

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* 每个词都配一句情话——答完对错都给你看 */
  function loveLine(q) {
    if (!q.l) return '';
    return '<div style="margin-top:6px;font-family:var(--hand);font-size:13px;line-height:1.9;color:#E3C8A0;">' +
      '「' + q.l + '」</div>';
  }

  window.CetQuiz = function (panel) {
    if (!panel) return;
    panel.innerHTML = '';
    var box = el('div');
    panel.appendChild(box);

    var score = 0, answered = 0, pool = [], qi = 0, locked = false, over = false;
    var startAt = 0, tick = null;

    function start() {
      window.clearGameTimers && window.clearGameTimers();
      score = 0; answered = 0; qi = 0; locked = false; over = false;
      pool = shuffle(BANK.slice());
      build();
      render();
      if (!DURATION) return;              /* 不限时：不跑倒计时 */
      startAt = Date.now();
      tick = setInterval(function () {
        var left = Math.max(0, DURATION - (Date.now() - startAt));
        var bar = box.querySelector('#qzBar');
        var tx = box.querySelector('#qzLeft');
        if (bar) bar.style.width = (left / DURATION * 100) + '%';
        if (tx) tx.textContent = (left / 1000).toFixed(1);
        if (left <= 0) end();
      }, 60);
      window.TIMERS.push(tick);
    }

    function build() {
      box.innerHTML =
        '<div class="game">' +
          '<div class="game-hud">' +
            '<span class="hud-item">答对 <b id="qzScore">0</b></span>' +
            '<span class="hud-item">第 <b id="qzNo">1</b> / ' + BANK.length + ' 个</span>' +
          '</div>' +
          '<div class="game-stage" id="qzStage" style="height:auto;padding:16px 14px;"></div>' +
          '<div class="game-msg" id="qzMsg">不着急，想好了再点。</div>' +
          '<div class="btn-row" style="justify-content:center;margin-top:10px;">' +
            '<button class="btn ghost" id="qzRestart">重新开始</button>' +
          '</div>' +
        '</div>';
      box.querySelector('#qzRestart').addEventListener('click', start);
    }

    function render() {
      if (over) return;
      locked = false;
      var q = pool[qi % pool.length];
      var opts = shuffle([q.m].concat(q.d));
      var correct = opts.indexOf(q.m);
      var st = box.querySelector('#qzNo');
      if (st) st.textContent = qi + 1;
      var stage = box.querySelector('#qzStage');
      stage.innerHTML =
        '<div class="qz-word">' + q.w + '</div>' +
        '<div class="qz-phon">' + q.p + '</div>' +
        '<div class="small" style="font-family:var(--latin);font-style:italic;color:rgba(240,231,209,.72);margin-bottom:10px;">' + q.s + '</div>' +
        '<div class="qz-opts" id="qzOpts">' +
          opts.map(function (o, k) {
            return '<button class="qz-opt" data-k="' + k + '"><span style="font-family:var(--latin);color:#E0C49A;margin-right:8px;">' +
              'ABC'.charAt(k) + '</span>' + o + '</button>';
          }).join('') +
        '</div>';

      stage.querySelector('#qzOpts').addEventListener('click', function (e) {
        var b = e.target.closest('.qz-opt');
        if (!b || locked || over) return;
        locked = true;
        answered++;
        var k = +b.dataset.k;
        var msg = box.querySelector('#qzMsg');
        stage.querySelectorAll('.qz-opt').forEach(function (x) {
          x.dataset.locked = '1';
          if (+x.dataset.k === correct) x.classList.add('right');
        });
        if (k === correct) {
          score++;
          var sc = box.querySelector('#qzScore');
          if (sc) sc.textContent = score;
          msg.style.color = '#FFD98E';
          msg.innerHTML = '答对了！看来你的词汇储备还不错。继续保持，下一题见。' +
            '<span style="display:block;margin-top:6px;font-size:12px;opacity:.78;">' +
            q.w + ' = ' + q.m + loveLine(q) + '</span>';
        } else {
          b.classList.add('wrong');
          msg.style.color = '#FFD98E';
          msg.innerHTML = '差一点，再想想。可以重新来。' +
            '这颗星球不会因为一次错误就拒绝你入境。' +
            '<span style="display:block;margin-top:6px;font-size:12px;opacity:.78;">' +
            q.w + ' = ' + q.m + loveLine(q) + '</span>';
        }
        qi++;
        later(function () {
          if (over) return;
          if (qi >= pool.length) { end(); return; }   // 10 个词答完就收
          render();
        }, 340);
      });
    }

    function end() {
      if (over) return;
      over = true;
      if (tick) { clearInterval(tick); tick = null; }
      window.SCORES.cet = score;
      var allDone = answered >= pool.length;
      var pass = score >= 5;
      var head = allDone ? '任务完成！' : '就到这儿';
      var line = score >= 8 ? head + '答对 ' + score + ' 个。这个水平，四级稳了。'
        : pass ? head + '答对 ' + score + ' 个。祝一次过。'
        : score >= 2 ? head + '答对 ' + score + ' 个。这几个词，我陪你再看一遍。'
        : head + '还没热身完。再来一次？';
      box.innerHTML =
        '<div class="award">' +
          '<div class="award-in">' +
            '<div class="aw-band">MISSION CLEAR · WORD EXPLORER</div>' +
            '<div class="aw-title">荣誉证书</div>' +
            '<p class="aw-body">兹证明 <b>TA</b> 同学，在本次旅行的探索任务中答对 <b>' + score + '</b> 个词，' +
              '特授予 <b>「词汇探索家」</b> 称号，并成功解锁本次旅行的最后一站。</p>' +
            '<div class="aw-scores">' +
              '<span>作答 ' + answered + ' 个</span>' +
              '<span>词库 ' + BANK.length + ' 个词</span>' +
            '</div>' +
            '<div class="aw-prize">' +
              '<span class="aw-pk">成绩</span>' +
              '<span class="aw-pv">' + score + ' / ' + BANK.length + '</span>' +
            '</div>' +
            '<div class="aw-foot">' +
              '<span>颁发人 · 【你的名字】</span>' +
              '<span>【日期】</span>' +
            '</div>' +
            '<div class="aw-seal">词汇<br>探索</div>' +
          '</div>' +
        '</div>' +
        '<p class="cert-note">' + line + '</p>' +
        (allDone ? '<div class="cert-final">' +
          '<div class="cf-k">CONGRATULATIONS, MY LITTLE PRINCE.</div>' +
          '<p>十个单词，全部解锁。</p>' +
          '<p class="cf-joke">词汇量有没有增加不知道，反正又听了我十句话。</p>' +
        '</div>' : '') +
        '<div class="btn-row" style="justify-content:center;margin-top:16px;">' +
          '<button class="btn ghost" id="qzAgain">再来一轮</button>' +
        '</div>';
      box.querySelector('#qzAgain').addEventListener('click', start);
    }

    start();
  };
})();
