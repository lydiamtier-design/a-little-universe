/* ============================================================
   星球地图 · 小游戏层
   - 漂浮的玫瑰花：点开是一张写给TA的小纸条（我的话）
   - 星轨点亮：跟着他真实走过的城市顺序亮，走完三座，地球亮起
   纯原生实现，挂在地图页 enter 里（window.MapGame(el)）。
   ============================================================ */
(function () {
  'use strict';

  /* 写给TA的便签内容（我的话） */
  var NOTES = [
    'TA，【N 岁快乐】。希望这一年你比从前更自由。',
    '【写一件想再做一次的小事】',
    '【写一件你很喜欢 TA 的小事】',
    '【写一件只有你们记得的小事】',
    '希望你能一直做那个认真又勇敢的人。',
    '【写一件你陪 TA 走过的事】',
    '【写一件当时很狼狈、现在很想笑的小事】',
    '【写一个你觉得很安心的时刻】',
    '新的一岁，继续去探索你想要的世界吧。',
    '我会一直在你身边，像这颗星球一直绕着它的星星。',
    '你不需要变成谁，你本来就好。',
    '生日愿望：你健康，我也在。',
    '你认真思考问题的样子，比任何人都好看。',
    '不管走多远，都有我陪你。'
  ];

  var ROSE_SRC = 'assets/art/rose.png';   /* 水彩玫瑰，用作可收集的漂浮玫瑰花 */

  /* 走过的三站 → 地图上亮到第几颗星（【中转站】 / 北京是途经点，跟着一起亮） */
  var LIT_BY_STOP = [1, 2, 4, 5];

  function MapGame(el) {
    if (!el || el.__gameOn) return;
    el.__gameOn = true;

    var layer = document.createElement('div');
    layer.id = 'gameLayer';
    layer.setAttribute('aria-hidden', 'true');
    el.appendChild(layer);

    var hud = document.createElement('div');
    hud.className = 'game-hud';
    hud.innerHTML = '<span class="gh-rose">❀ <b id="ghRose">0</b></span>' +
      '<span class="gh-tip">点开玫瑰，里面有写给你的小纸条</span>';
    el.appendChild(hud);

    var mapStars = [].slice.call(el.querySelectorAll('.starmap .sstar'));
    var mapLines = [].slice.call(el.querySelectorAll('.starmap .sconst'));
    var smap = el.querySelector('.starmap');

    var roses = 0, recent = [];

    /* 取一句没最近出现过的便签 */
    function nextNote() {
      var pool = NOTES.filter(function (n) { return recent.indexOf(n) < 0; });
      if (!pool.length) { recent = []; pool = NOTES; }
      var pick = pool[Math.floor(Math.random() * pool.length)];
      recent.push(pick);
      if (recent.length > 4) recent.shift();
      return pick;
    }

    /* 便签卡片 */
    function popNote(text) {
      var card = document.createElement('div');
      card.className = 'sticky-note';
      card.style.left = (8 + Math.random() * 66) + '%';
      card.style.top = (20 + Math.random() * 48) + '%';
      card.style.setProperty('--rot', ((Math.random() * 8) - 4).toFixed(1) + 'deg');
      card.innerHTML = '<span class="sn-tape"></span><p>' + text + '</p><span class="sn-x">×</span>';
      card.addEventListener('click', function () { card.remove(); });
      layer.appendChild(card);
      setTimeout(function () { if (card.isConnected) card.classList.add('show'); }, 30);
      setTimeout(function () { if (card.isConnected) card.remove(); }, 6500);
    }

    /* 漂浮的玫瑰，点开就是一张小纸条 */
    function spawnRose() {
      if (!layer.isConnected) return;
      var it = document.createElement('button');
      it.className = 'float-item fi-rose';
      it.setAttribute('aria-label', '一朵玫瑰花，点开有小纸条');
      it.innerHTML = '<img src="' + ROSE_SRC + '" alt="">';
      it.style.left = (6 + Math.random() * 86) + '%';
      it.style.top = (8 + Math.random() * 14) + '%';
      it.style.setProperty('--dur', (7 + Math.random() * 4).toFixed(1) + 's');
      it.style.setProperty('--dx', ((Math.random() * 40) - 20).toFixed(0) + 'px');
      layer.appendChild(it);
      var done = false;
      it.addEventListener('click', function (e) {
        e.stopPropagation();
        if (done) return;
        done = true;
        roses++;
        var r = document.getElementById('ghRose'); if (r) r.textContent = roses;
        it.classList.add('got');
        popNote(nextNote());
        setTimeout(function () { if (it.isConnected) it.remove(); }, 340);
      });
      it.addEventListener('animationend', function () {
        if (it.isConnected && !done) it.remove();
      });
    }

    /* 星轨按他真实走过的顺序亮，全部走完地球亮起 */
    function lightByProgress() {
      var seen = window.SEEN || {};
      var stop = 0;
      if (seen.news || seen.birth) stop = 1;
      if (seen.meet) stop = 2;
      if (seen.travel) stop = 3;
      var litN = LIT_BY_STOP[stop] || 1;
      mapStars.forEach(function (x, i) { x.classList.toggle('trail', i < litN); });
      mapLines.forEach(function (x, i) { x.classList.toggle('trail', i < litN - 1); });
      if (smap && litN >= mapStars.length) lightAll();
    }

    function lightAll() {
      if (!smap || smap.classList.contains('all-lit')) return;
      smap.classList.add('all-lit');
      var globe = el.querySelector('.globe-stage');
      if (globe) globe.classList.remove('gone');
    }

    lightByProgress();

    var t1 = setInterval(spawnRose, 1700);
    for (var k = 0; k < 3; k++) setTimeout(spawnRose, k * 380);

    /* 离开本页（el 被换走）时自动停掉定时器 */
    var guard = setInterval(function () {
      if (!layer.isConnected) {
        clearInterval(t1); clearInterval(guard);
        el.__gameOn = false;
      }
    }, 1200);
  }

  window.MapGame = MapGame;
})();
