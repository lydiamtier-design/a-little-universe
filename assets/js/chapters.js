/* ============================================================
   《星球漫游指南》 · 章节内容与场景
   每一站：{ id, nav, hdr, scroll, html, enter }
   ============================================================ */
(function () {
  'use strict';

  var CH = (window.CHAPTERS = []);

  /* ---------------- 小工具 ---------------- */
  function cast(src, o) {
    o = o || {};
    var st = [
      'left:' + (o.l || 'auto'),
      'right:' + (o.r || 'auto'),
      'top:' + (o.t || 'auto'),
      'bottom:' + (o.b || 'auto'),
      '--r:' + (o.rot || '0deg'),
    ];
    var imgSt;
    if (o.h) {
      st.push('height:' + o.h);
      imgSt = 'height:100%;width:auto;';
    } else {
      st.push('width:' + (o.w || '34%'));
      imgSt = 'width:100%;height:auto;';
    }
    var cls = 'cast ' + (o.anim || 'bob');
    return '<span class="' + cls + '" style="' + st.join(';') + ';" aria-hidden="true">' +
      '<img src="' + src + '" alt="" style="' + imgSt + '"></span>';
  }

  /* 水彩插画（狐狸 / 玫瑰 / B612 小行星） */
  /* 走马灯：占位图（assets/placeholder/photo.png） */
  (function () {
    var arr = [];
    for (var i = 1; i <= 41; i++) arr.push('assets/placeholder/photo-' + ('0' + i).slice(-2) + '.webp');
    window.MARQUEE = arr;
  })();

  var ART = {
    fox: 'assets/art/fox_vivid.png?v=2061',
    rose: 'assets/art/rose.png',
    planet: 'assets/art/planet.png'
  };
  window.ART = ART;
  var ROSE = '<img src="assets/placeholder/sticker.png" alt="" class="art" aria-hidden="true">';
  var FOX = '<img src="' + ART.fox + '" alt="" class="art" aria-hidden="true">';

  /* 每站一个小王子贴纸，轮着来，不重复 */
  var LP = function (n) { return 'assets/placeholder/sticker.png'; };

  /* 小王子星球（首页用） */
  var STARS = '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
    '<path d="M20 4v32M4 20h32M9 9l22 22M31 9 9 31" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>';

  /* 站点顺序：相遇 → 旅途 → 健身 → 远行 → 鸡蛋 → AI → 狐狸 → 四级 → 终章 */
  /* 八颗星球。数组顺序 = 探索顺序 1 → 2 → 3 → 4 → 8 → 7 → 6 → 5，
     上一站 / 下一站、底部圆点、键盘左右键都跟着这个顺序走。
     编号（章号）就是导航页上那颗星星的编号，不另起一套。 */
  var STATIONS = [
    { id: 'map',       nav: '地图', label: '星球地图',             hdr: '星球地图' },
    { id: 'news',      nav: 'B612',  label: '第一站 · B-612 星球',      hdr: '第一站 · B-612 · 你的故事从这里开始' },
    { id: 'birth', nav: '国王',  label: '第二站 · 国王的星球',        hdr: '第二站 · 国王的星球' },
    { id: 'meet', nav: '爱虚荣',  label: '第三站 · 爱虚荣的人',        hdr: '第三站 · 爱虚荣的人' },
    { id: 'hotspring', nav: '酒鬼',  label: '第四站 · 酒鬼',    hdr: '第四站 · 酒鬼' },
    { id: 'eggs',      nav: '商人',  label: '第五站 · 商人',        hdr: '第五站 · 商人' },
    { id: 'travel',   nav: '点灯',  label: '第六站 · 点灯人星球',      hdr: '第六站 · 点灯人星球' },
    { id: 'fox',       nav: '地理',  label: '第七站 · 地理学家',        hdr: '第七站 · 地理学家' },
    { id: 'finale',    nav: '地球',  label: '第八站 · 地球',            hdr: '第八站 · 地球' }
  ];
  window.STATIONS = STATIONS;

  /* ------------------------------------------------------------
     星球旅行顺序解锁：
     【家乡】（第一站·报纸）先开放；看过【家乡】后，【相遇之城】解锁；
     看过【相遇之城】后，【远行之地】解锁。【中转站】 / 北京是途经点，不参与解锁。
     ------------------------------------------------------------ */
  /* 故事章节的严格顺序：必须走完上一站，下一站才出现 */
  var STORY = ['news', 'birth', 'meet', 'hotspring',
               'eggs', 'travel', 'fox', 'finale'];

  function _seen(id) { return !!(window.SEEN && window.SEEN[id]); }
  function prevStory(sid) {
    var i = STORY.indexOf(sid);
    return i > 0 ? STORY[i - 1] : null;
  }
  /* 第一站（报纸）由地图上的【家乡】星星直接开出，后面每一站都要走完上一站 */
  function tocUnlocked(sid) {
    var p = prevStory(sid);
    return p ? _seen(p) : true;
  }
  function longyuanDone() { return _seen('news') || _seen('birth'); }
  function cityADone() { return _seen('meet'); }
  function cityUnlocked(k) {
    if (k === 'birth') return true;         /* 【家乡】：一开始就能点 */
    if (k === 'cityA') return _seen('birth');
    if (k === 'travel') return _seen('gym');
    return true;                                 /* 【中转站】 / 北京：途经点 */
  }
  /* 锁住时给的那句提示 */
  function lockHint(k) {
    if (k === 'cityA') return '【先去第一颗星球，看完那份报纸，下一颗才会亮起来。】';
    if (k === 'travel') return '【上一段还没走完呢，走完了才去下一颗。】';
    return '这一站还没到时候。';
  }

  /* ============================================================
     首页
     ============================================================ */
  CH.push({
    id: 'cover',
    hdr: '星球漫游指南',
    scroll: false,
    html: function () {
      return '' +
        '<div class="cover">' +
          '<div class="cover-art" id="coverArt" role="button" tabindex="0" aria-label="点击星球，进入 TA 的星球">' +
            '<span class="c-spark" style="left:3%;top:10%;font-size:15px;">✦</span>' +
            '<span class="c-spark" style="right:1%;top:38%;font-size:11px;animation-delay:1.3s;">✦</span>' +
            '<span class="c-spark" style="left:15%;bottom:6%;font-size:9px;animation-delay:2.2s;">✦</span>' +
            '<img class="c-planet" src="' + ART.planet + '" alt="B612 小行星" width="420" height="436">' +
            '<img class="c-rose" src="' + ART.rose + '" alt="那朵玫瑰" width="520" height="621">' +
            '<img class="c-boy" src="' + LP(4) + '" alt="小王子形态的TA" width="256" height="256">' +
          '</div>' +
          '<div class="cover-txt">' +
            '<h1>【TA】，<span>生日快乐</span>。</h1>' +
          '</div>' +
        '</div>';
    },
    enter: function (el) {
      var art = el.querySelector('#coverArt');
      if (art) {
        art.addEventListener('click', function () { window.GO('map'); });
        art.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window.GO('map'); }
        });
      }
    }
  });

  /* ============================================================
     星球地图（枢纽）
     —— 用真实经纬度定位，但画成一张星座图：
        不画国界、不画海岸线，只把五座城市连成星座，
        位置关系和里程都对得上真值。
        x = 8 + 84 × (经度 − 112.5) / 10
        y = 8 + 84 × (40.5 − 纬度) / 14
     ============================================================ */
  var PLACES = {
    home: {
      name: '【家乡】', x: 26.2, y: 39.8, lp: 'up', ch: 'news',
      meta: '故事开始的地方',
      desc: '【在这里写 TA 的出生地】',
      note: '【写写 TA 的家乡和中学】'
    },
    stopover: {
      name: '【中转站】', x: 18.6, y: 46.6, lp: 'down', ch: null,
      meta: '中转 · 115 km',
      desc: '【一个中转的城市】',
      note: '中转的一站'
    },
    cityA: {
      name: '【相遇之城】', x: 47.7, y: 17.4, lp: 'right', ch: 'meet',
      meta: '相遇 · 586 km',
      desc: '【在这里写你们相遇的地点和那天】',
      note: '我们相遇的地方'
    },
    landmark: {
      name: '北京', x: 39.8, y: 11.0, lp: 'up', ch: null,
      meta: '参照 · 137 km',
      desc: '【地图上的一个参照点】',
      note: '【离相遇的城市很近】'
    },
    cityB: {
      name: '【远行之地】', x: 75.2, y: 81.6, lp: 'left', ch: 'travel',
      meta: '远行 · 1270 km',
      desc: '【写一次你们一起出远门的经历】',
      note: '第一次一起出远门'
    }
  };
  var PLACE_ORDER = ['birth', 'stopover', 'cityA', 'landmark', 'travel'];

  /* 折页卡片上的小手绘图标 */
  var JICON = {
    home: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M16 27V10"/><path d="M16 10c0-4 3-6 6-6 0 4-3 6-6 6Z"/><path d="M16 15c0-4-3-6-6-6 0 4 3 6 6 6Z"/><path d="M16 20c0-4 3-6 6-6 0 4-3 6-6 6Z"/><path d="M8 28h16"/></svg>',
    stopover: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="5" y="9" width="22" height="14" rx="3"/><path d="M5 16h22"/><circle cx="11" cy="26" r="2"/><circle cx="21" cy="26" r="2"/><path d="M10 13h4M18 13h4"/></svg>',
    cityA: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="16" cy="14" r="9"/><circle cx="16" cy="14" r="2"/><path d="M16 5v4M16 19v4M7 14h4M21 14h4M9.6 7.6l2.8 2.8M19.6 17.6l2.8 2.8M22.4 7.6l-2.8 2.8M12.4 17.6l-2.8 2.8"/><path d="M11 28h10"/></svg>',
    landmark: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13h20l-4-5H10l-4 5Z"/><path d="M9 13v10M23 13v10M16 13v10"/><path d="M5 26h22"/><path d="M13 22h6v4h-6z"/></svg>',
    cityB: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 12c3-3 6-3 9 0s6 3 9 0 6-3 8 0"/><path d="M3 19c3-3 6-3 9 0s6 3 9 0 6-3 8 0"/><path d="M3 26c3-3 6-3 9 0s6 3 9 0 6-3 8 0"/></svg>'
  };

  var mapOpened = false;

    /* ============================================================
     星球地图 · 小王子式旅程页
     —— 照我给的那张「小王子：星辰之旅」复刻：
        背景直接铺她那张图、星球随机大小漂浮、选中时有外圈、
        七段虚线把 1→2→3→4→8→7→6→5 串成一条 S 形。
     只做了一件事：把星球图换成抠干净的透明底。
     ============================================================ */
  var lpKeyHandler = null, lpResizeHandler = null;
  /* 手机竖屏另排成两列四行，避免横向挤压（与 Claw 小王子导航页同步） */
  /* ⚠️ 竖屏 2 列 4 行必须按「走法」摆成蛇形，不能按下标顺序摆。
     走法 MAP_TOUR = [0,1,2,3,7,6,5,4]（第七站/第五站比地球先走），
     所以屏幕上的落位是：
       行1：①左 ②右
       行2：④左 ③右        （走法从右往左）
       行3：⑤左 ⑥右
       行4：⑧左 ⑦右        （走法从右往左）
     这样虚线才是一条连续的 S 形；按下标摆会让第四站直接跨到地球。 */
  var MAP_PORTRAIT = [
    [26, 24],   [74, 24],     /* idx0 ①  / idx1 ② —— 行 1 左 → 右 */
    [74, 35.5], [26, 35.5],   /* idx2 ③  / idx3 ④ —— 行 2 右 → 左 */
    [26, 58.5], [74, 58.5],   /* idx4 ⑧  / idx5 ⑦ —— 行 4 左 → 右 */
    [74, 47],   [26, 47]      /* idx6 ⑥  / idx7 ⑤ —— 行 3 右 → 左 */
  ];
  var MAP_PLANETS = [
    { x: 15.3, y: 39,   s: 9.6, img: 'p1', go: 'news',      ord: '第一站',
      name: 'B-612 · 家园 · 他从这里出发',
      quote: '他的小行星 B-612 还没有一栋房子大，有三座火山、一朵骄傲的玫瑰，和必须天天拔掉的猴面包树。' },
    { x: 37.5, y: 42,   s: 10.9, img: 'p2', go: 'birth', ord: '第二站',
      name: '国王的星球',
      quote: '这颗星球上只住着一位国王。他没有臣民，却认真地审判每一只老鼠、每一朵花。' },
    { x: 61.5, y: 41,   s: 10.2, img: 'p3', go: 'meet', ord: '第三站',
      name: '爱虚荣的人',
      quote: '爱虚荣的人住在一颗只容得下他一个人的小星球。他只要人鼓掌，你一拍，他就脱帽还礼，永远嫌掌声不够。' },
    { x: 84.7, y: 40.5, s: 9.3, img: 'p4', go: 'hotspring', ord: '第四站',
      name: '酒鬼',
      quote: '酒鬼坐在那里，一言不发地喝酒。问他为什么，他说：为了忘掉。忘掉什么？忘掉自己喝酒的羞耻。' },
    { x: 16.2, y: 69,   s: 9.7, img: 'p5', go: 'finale',    ord: '第八站',
      name: '地球',
      quote: '地球是颗很大的行星。上面有一百一十个国王、七千个地理学家、九十万商人、七百五十万酒鬼、三亿多爱虚荣的人——还有一位小王子。' },
    { x: 39,   y: 68.5, s: 10.6, img: 'p6', go: 'fox',       ord: '第七站',
      name: '地理学家',
      quote: '地理学家坐在书桌前，记下探险家带回来的山与河。他自己从不出门，却最清楚哪颗星球值得一去。' },
    { x: 60.6, y: 70.5, s: 10, img: 'p7', go: 'travel',   ord: '第六站',
      name: '点灯人',
      quote: '点灯人住在一颗越转越快的星球上。他每分钟都要点一次灯、熄一次灯，从不曾停下来歇一口气。' },
    { x: 79.2, y: 67.5, s: 9.9, img: 'p8', go: 'eggs',      ord: '第五站',
      name: '商人',
      quote: '商人整天低头数星星，说满天的星都是他的。他忙着算账、把数字写进本子，从没抬头看过一眼夜空。' }
  ];
  /* 走法：位置 0 1 2 3（第一行左→右）→ 7 6 5 4（第二行左→右） */
  var MAP_TOUR = [0, 1, 2, 3, 7, 6, 5, 4];

  CH.push({
    id: 'map',
    hdr: '星球地图',
    scroll: false,
    html: function () {
      /* 金环尺寸：按每张星球图实测的轮廓包围盒算出，
         取「球体宽/高里更大的那个」+ 6% 作为直径，让光环刚好比星球大出一圈。
         数值单位是 %，基准是星球容器宽度；超过 112% 的封顶，免得离球太远。 */
      var RING = { p1: 107, p2: 107, p3: 110, p4: 107, p5: 105, p6: 112, p7: 112, p8: 105 };
      var btns = MAP_PLANETS.map(function (p, i) {
        var rd = RING[p.img] || 108;
        return '<button class="lp2-p" data-target="' + p.go + '" data-i="' + i + '" ' +
            'style="left:' + p.x + '%;top:' + p.y + '%;width:' + p.s + 'vw;max-width:' + Math.round(p.s * 13) + 'px;' +
            '--ringD:' + rd + '%;" ' +
            'aria-label="' + p.ord + ' ' + p.name + '">' +
            '<img src="assets/lpnav/' + p.img + '.webp" alt="' + p.name + '">' +
            '<span class="lp2-ring" aria-hidden="true"></span>' +
            '<span class="lp2-lock" aria-hidden="true">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
                'stroke-linecap="round" stroke-linejoin="round">' +
                '<rect x="4.6" y="10.4" width="14.8" height="9.6" rx="2.4"/>' +
                '<path d="M8.4 10.4V8.1a3.6 3.6 0 0 1 7.2 0v2.3"/>' +
              '</svg>' +
            '</span>' +
          '</button>';
      }).join('');

      return '' +
        '<div class="lp2">' +
          '<div class="lp2-title">' +
            '<div class="lp2-fr">LE PETIT PRINCE</div>' +
            '<h1>TA 的小宇宙</h1>' +
            '<div class="lp2-sub">从 B-612 出发，去看看你的故事。</div>' +
          '</div>' +

          /* 虚线由脚本按星球中心动态生成（横竖屏自适应，与 Claw 小王子导航页同步） */
          '<svg class="lp2-path" id="lpPathSvg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
            '<path id="lpPathLine" d=""/>' +
          '</svg>' +

          btns +

            '<div class="lp2-chapter">' +
            '<div class="ord" id="lpOrd">第一章</div>' +
            '<div class="name" id="lpName" dir="auto">B-612 · 家园 · 他从这里出发</div>' +
            '<div class="quote" id="lpQuote" dir="auto">他的小行星 B-612 还没有一栋房子大，有三座火山、一朵骄傲的玫瑰，和必须天天拔掉的猴面包树。</div>' +
            '<div class="go" id="lpGo"><span id="lpGoText" dir="auto">前往 B-612 · 家园 · 他从这里出发 ›</span></div>' +
          '</div>' +

          '<div class="lp2-hint" id="lpHint" hidden></div>' +
          '<button type="button" class="lp2-reset" id="lpReset" hidden>从头看一遍</button>' +
        '</div>';
    },
    enter: function (el) {
      var nodes = [].slice.call(el.querySelectorAll('.lp2-p'));
      nodes.forEach(function (b, i) { b.style.animationDelay = (0.22 + i * 0.075).toFixed(2) + 's'; });
      var ord = el.querySelector('#lpOrd');
      var name = el.querySelector('#lpName');
      var quote = el.querySelector('#lpQuote');
      /* 注意：HTML 里这一行现在是 #lpGoText（整句「前往 XX ›」都在里面），
         不再是旧的 #lpGoName。 */
      var goName = el.querySelector('#lpGoText') || el.querySelector('#lpGoName');
      var goBtn = el.querySelector('#lpGo');
      var hint = el.querySelector('#lpHint');
      var resetBtn = el.querySelector('#lpReset');
      var chapter = el.querySelector('.lp2-chapter');
      var cur = 0, hintTimer = null;

      /* 每一步的解锁条件：上一颗已经走到底 */
      function doneIdx(i) { return window.STORY_DONE && window.STORY_DONE(MAP_PLANETS[i].go); }
      function unlockedIdx(i) {
        var k = MAP_TOUR.indexOf(i);
        if (k <= 0) return true;
        return doneIdx(MAP_TOUR[k - 1]);
      }

      /* 把一句话从中间的标点处断成两行（只断一次，保证是「上下两行」） */
      function twoLines(t) {
        var marks = '，。：；、—？！';
        var mid = t.length / 2, best = -1, bestD = 1e9;
        for (var k = 2; k < t.length - 2; k++) {
          if (marks.indexOf(t.charAt(k)) < 0) continue;
          var d = Math.abs(k - mid);
          if (d < bestD) { bestD = d; best = k; }
        }
        if (best < 0) return t;
        return t.slice(0, best + 1) + '<br>' + t.slice(best + 1);
      }

      function paintLock() {
        var anyDone = false;
        nodes.forEach(function (b, i) {
          var open = unlockedIdx(i), did = !!doneIdx(i);
          if (did) anyDone = true;
          b.classList.toggle('locked', !open);
          b.classList.toggle('done', did);
          b.setAttribute('aria-disabled', open ? 'false' : 'true');
        });
        /* 走过进度才出现「从头看一遍」，没走过就不吵人 */
        if (resetBtn) resetBtn.hidden = !anyDone;
      }

      function pick(i, quiet) {
        cur = i;
        var p = MAP_PLANETS[i];
        nodes.forEach(function (b, j) { b.classList.toggle('selected', j === i); });
        if (ord) ord.textContent = p.ord;
        /* 名字点前点后都一样；走完了就在名字后面标一句「已经拜访过」 */
        name.textContent = p.name + (doneIdx(i) ? ' · 已经拜访过' : '');
        /* 统一显示《小王子》原著引文（断成上下两行，一句拉满一整行太长） */
        quote.innerHTML = twoLines(p.quote);
        /* 这一行点前点后也是同一句：前往 XX › */
        if (goName) goName.textContent = '前往 ' + p.name + ' ›';
        if (!quiet && chapter) {
          chapter.classList.remove('lp2-fade');
          void chapter.offsetWidth;
          chapter.classList.add('lp2-fade');
        }
      }

      function say(msg) {
        if (!hint) return;
        hint.textContent = msg;
        hint.hidden = false;
        hint.classList.add('on');
        if (hintTimer) clearTimeout(hintTimer);
        hintTimer = window.setTimeout(function () {
          hint.classList.remove('on');
          window.setTimeout(function () { hint.hidden = true; }, 300);
        }, 2600);
      }

      /* 进入星球：星球放大铺满 → 暗场 → 路由进章节（与 Claw 小王子导航页同步） */
      var lpReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var lpBusy = false;
      function lpVeil() {
        var v = document.getElementById('lpVeil');
        if (!v) { v = document.createElement('div'); v.id = 'lpVeil'; v.className = 'lp-veil'; document.body.appendChild(v); }
        return v;
      }
      function playEnter(i, done) {
        window.__lpReturnFrom = i; /* 记住从哪颗星球进入，回来时反向飞行 */
        if (lpBusy) return;
        if (lpReduce) { done(); return; }
        lpBusy = true;
        var src = 'assets/lpnav/' + MAP_PLANETS[i].img + '.webp';
        var r = nodes[i].querySelector('img').getBoundingClientRect();
        var fly = document.createElement('img');
        fly.className = 'lp-fly';
        fly.src = src;
        fly.style.left = r.left + 'px';
        fly.style.top = r.top + 'px';
        fly.style.width = r.width + 'px';
        fly.style.height = r.height + 'px';
        document.body.appendChild(fly);
        var veil = lpVeil();
        veil.classList.add('on');
        var big = Math.max(window.innerWidth, window.innerHeight) * 1.55;
        var cx = window.innerWidth / 2, cy = window.innerHeight / 2;
        requestAnimationFrame(function () {
          fly.style.left = (cx - big / 2) + 'px';
          fly.style.top = (cy - big / 2) + 'px';
          fly.style.width = big + 'px';
          fly.style.height = big + 'px';
        });
        window.setTimeout(function () {
          fly.style.opacity = '0';
          veil.classList.remove('on');
          window.setTimeout(function () {
            fly.remove();
            lpBusy = false;
            done();
          }, 480);
        }, 620);
      }

      /* 返回反向飞行：从章节回到地图时，星球从全屏缩回原位（与 Claw 小王子导航页同步） */
      function playReturn(i, done) {
        if (lpReduce || !nodes[i]) { done(); return; }
        var src = 'assets/lpnav/' + MAP_PLANETS[i].img + '.webp';
        var big = Math.max(window.innerWidth, window.innerHeight) * 1.55;
        var cx = window.innerWidth / 2, cy = window.innerHeight / 2;
        var veil = lpVeil();
        veil.classList.add('on');
        var fly = document.createElement('img');
        fly.className = 'lp-fly';
        fly.src = src;
        fly.style.left = (cx - big / 2) + 'px';
        fly.style.top = (cy - big / 2) + 'px';
        fly.style.width = big + 'px';
        fly.style.height = big + 'px';
        fly.style.opacity = '1';
        document.body.appendChild(fly); /* 盖在暗场之上，可见星球缩回 */
        var r = nodes[i].querySelector('img').getBoundingClientRect();
        void fly.offsetWidth; /* 强制 reflow，让初始全屏态生效 */
        requestAnimationFrame(function () {
          fly.style.left = r.left + 'px';
          fly.style.top = r.top + 'px';
          fly.style.width = r.width + 'px';
          fly.style.height = r.height + 'px';
        });
        window.setTimeout(function () {
          veil.classList.remove('on'); /* 暗场淡出，露出地图与归位的星球 */
          fly.remove();
          done();
        }, 640);
      }

      function enterPlanet(i) {
        if (!unlockedIdx(i)) {
          var k = MAP_TOUR.indexOf(i);
          var prev = MAP_PLANETS[MAP_TOUR[k - 1]];
          say('【先去《' + prev.name + '》，把那一页看完哦。】】');
          var b = nodes[i];
          if (b) {
            b.classList.remove('nope');
            void b.offsetWidth;
            b.classList.add('nope');
          }
          return;
        }
        playEnter(i, function () { window.GO(MAP_PLANETS[i].go); });
      }

      nodes.forEach(function (b, i) {
        b.addEventListener('mouseenter', function () { pick(i); });
        b.addEventListener('focus', function () { pick(i); });
        b.addEventListener('touchstart', function () { pick(i); }, { passive: true });
        b.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          pick(i);
          enterPlanet(i);
        });
      });

      if (goBtn) {
        goBtn.addEventListener('click', function (e) {
          e.preventDefault();
          enterPlanet(cur);
        });
      }

      /* 「从头看一遍」：第一次点只是问一下，两秒半内再点才真的清 */
      if (resetBtn) {
        var armed = 0, armTimer = null;
        resetBtn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (!armed) {
            armed = 1;
            resetBtn.classList.add('armed');
            resetBtn.textContent = '再点一次，从第一颗重看';
            if (armTimer) clearTimeout(armTimer);
            armTimer = window.setTimeout(function () {
              armed = 0;
              resetBtn.classList.remove('armed');
              resetBtn.textContent = '从头看一遍';
            }, 2600);
            return;
          }
          if (armTimer) clearTimeout(armTimer);
          window.RESET_PLANETS();
        });
      }

      /* —— 动效 / 键盘 / 自适应（与 Claw 小王子导航页同步）—— */
      var isPortrait = function () { return window.innerWidth <= 760 && window.innerHeight > window.innerWidth; };
      function curXY(i) { return isPortrait() ? MAP_PORTRAIT[i] : [MAP_PLANETS[i].x, MAP_PLANETS[i].y]; }
      function drawPath() {
        var pts = MAP_TOUR.map(function (i) { return curXY(i); });
        var f = function (n) { return Math.round(n * 100) / 100; };
        var d = 'M ' + f(pts[0][0]) + ' ' + f(pts[0][1]);
        for (var i = 0; i < pts.length - 1; i++) {
          var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || pts[i + 1];
          var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
          var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
          d += ' C ' + f(c1x) + ' ' + f(c1y) + ' ' + f(c2x) + ' ' + f(c2y) + ' ' + p2[0] + ' ' + p2[1];
        }
        var line = el.querySelector('#lpPathLine');
        if (line) line.setAttribute('d', d);
      }
      function layoutPlanets() {
        var portrait = isPortrait();
        nodes.forEach(function (b, i) {
          var xy = curXY(i), p = MAP_PLANETS[i];
          b.style.left = xy[0] + '%';
          b.style.top = xy[1] + '%';
          if (portrait) { b.style.width = 'min(22vw,9.2vh)'; b.style.maxWidth = 'none'; }
          else { b.style.width = p.s + 'vw'; b.style.maxWidth = Math.round(p.s * 13) + 'px'; }
        });
        drawPath();
      }
      layoutPlanets();
      if (lpKeyHandler) document.removeEventListener('keydown', lpKeyHandler);
      if (lpResizeHandler) window.removeEventListener('resize', lpResizeHandler);
      lpKeyHandler = function (e) {
        if (document.body.getAttribute('data-view') !== 'map') return;
        if (e.key === 'Escape') return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); pick((cur + 1) % MAP_PLANETS.length); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); pick((cur - 1 + MAP_PLANETS.length) % MAP_PLANETS.length); }
        else if (e.key === 'Enter') { e.preventDefault(); enterPlanet(cur); }
      };
      lpResizeHandler = function () { layoutPlanets(); };
      document.addEventListener('keydown', lpKeyHandler);
      window.addEventListener('resize', lpResizeHandler);

      paintLock();

      /* 默认选中「第一颗还没走完的」；全走完了就选地球 */
      var start = 0;
      for (var k = 0; k < MAP_TOUR.length; k++) {
        if (!doneIdx(MAP_TOUR[k])) { start = MAP_TOUR[k]; break; }
        start = MAP_TOUR[k];
      }
      pick(start, true);

      /* 返回时播放反向飞行：上一次是从哪颗星球进去的，就让它缩回原位 */
      if (window.__lpReturnFrom != null) {
        var ri = window.__lpReturnFrom;
        window.__lpReturnFrom = null;
        nodes.forEach(function (b) { b.style.animation = 'none'; }); /* 返回不再播入场，避免与飞行重叠 */
        playReturn(ri, function () {});
      }
    }
  });

  var PHOTOS = [
    { f: 'p01', cap: '【照片说明】' },
    { f: 'p02', cap: '【照片说明】' },
    { f: 'p03', cap: '【照片说明】' },
    { f: 'p04', cap: '' },
    { f: 'p05', cap: '确定在一起那一天，【广场】广场' },
    { f: 'p06', cap: '【照片说明】' },
    { f: 'p07', cap: '【称号】' },
    { f: 'p08', cap: '' },
    { f: 'p09', cap: '【照片说明】' },
    { f: 'p10', cap: '' },
    { f: 'p11', cap: '' },
    { f: 'p12', cap: '' },
    { f: 'p13', cap: '' },
    { f: 'p14', cap: '' },
    { f: 'p15', cap: '' },
    { f: 'p16', cap: '' },
    { f: 'p17', cap: '【照片说明】' },
    { f: 'p18', cap: '' },
    { f: 'p19', cap: '' },
    { f: 'p20', cap: '' },
    { f: 'p21', cap: '【照片说明】' },
    { f: 'p22', cap: '【那个景点】玩水' },
    { f: 'p23', cap: '【照片说明】' },
    { f: 'p24', cap: '【照片说明】' },
    { f: 'p25', cap: '' },
    { f: 'p26', cap: '' },
    { f: 'p27', cap: '' },
    { f: 'p28', cap: '' },
    { f: 'p29', cap: '【照片说明】' },
    { f: 'p30', cap: '【照片说明】' },
    { f: 'p31', cap: '【照片说明】' },
    { f: 'p32', cap: '【照片说明】' },
    { f: 'p33', cap: '【照片说明】' },
    { f: 'p34', cap: '【照片说明】' },
    { f: 'p35', cap: '' },
    { f: 'p36', cap: '' },
    { f: 'p37', cap: '' },
    { f: 'p38', cap: '【照片说明】' },
    { f: 'p39', cap: '【照片说明】' },
    { f: 'p40', cap: '【照片说明】' },
    { f: 'p41', cap: '【照片说明】' }
  ];
  /* 给走马灯（reel.js MarqueeFinale）用：章节文件是 IIFE 包裹，这里显式挂到 window */
  window.UNIVERSE_PHOTOS = PHOTOS;

  /* 每张照片的真实比例（按缩略图实测），竖版就竖着、横版就横着，绝不裁成方块 */
  var AR = {
    p01:'3840/2160',p02:'3024/4032',p03:'3840/2160',p04:'4284/5712',p05:'1290/2796',
    p06:'3024/4032',p07:'3024/4032',p08:'3024/4032',p09:'4284/5712',p10:'3840/2160',
    p11:'3840/2160',p12:'1280/960',p13:'4284/5712',p14:'2736/3648',p15:'2736/3648',
    p16:'3024/4032',p17:'4284/5712',p18:'3024/4032',p19:'5712/4284',p20:'2316/3088',
    p21:'4284/5712',p22:'4284/5712',p23:'4284/5712',p24:'6000/4000',p25:'4000/6000',
    p26:'4284/5712',p27:'4284/5712',p28:'4284/5712',p29:'3024/4032',p30:'4284/5712',
    p31:'3024/4032',p32:'4284/5712',p33:'3024/4032',p34:'4284/5712',p35:'1290/1720',
    p36:'4284/5712',p37:'4284/5712',p38:'3840/2160',p39:'4284/5712',p40:'3024/4032',
    p41:'1290/2796'
  };

  function polaroid(o) {
    var cap = o.c || '';
    var label = cap || '一张照片';
    var slot = o.slot || '';
    var attrs = (slot && window.PHOTO) ? window.PHOTO(slot, o.t) : ' src="' + o.t + '"';
    return '<button class="polaroid' + (o.q ? ' q' : '') + (o.big ? ' big' : '') + '"' +
      ' data-alb="' + o.t + '" data-full="' + o.f + '" data-cap="' + cap + '"' +
      (slot ? ' data-pslot="' + slot + '"' : '') +
      ' style="--tilt:' + o.tilt + 'deg;--ar:' + (o.ar || '1/1') + '" aria-label="' + label + '">' +
      '<img' + attrs + ' alt="' + label + '" loading="lazy" decoding="async">' +
      (cap ? '<span class="p-cap">' + cap + '</span>' : '') +
      '</button>';
  }
  /* 照片一律摆正，不做随机倾斜：歪着看照片不舒服，也不像她的风格 */
  function tiltOf(i) { return 0; }

  CH.push({
    id: 'album',
    hdr: '星球相册',
    scroll: true,
    html: function () {
      var i, n;

      /* --- 我们的照片 --- */
      var phItems = PHOTOS.map(function (o, j) {
        return polaroid({
          t: 'assets/placeholder/photo-' + o.f.slice(1) + '.webp',
          f: 'assets/placeholder/photo-' + o.f + '.webp',
          slot: 'album-' + o.f,
          c: o.cap, tilt: 0,
          ar: AR[o.f],
          big: j === 0
        });
      }).join('');

      /* YYYY-MM-DD 我：所有 Q 版都要进相册，按类别分组，一张不落。 */
      function qRow(prefix, from, to, tiltBase) {
        var out = '';
        for (var k = from; k <= to; k++) {
          var nn = ('0' + ((k - 1) % 20 + 1)).slice(-2);
          var src = 'assets/placeholder/sticker-' + nn + '.webp?v=2069';
          out += polaroid({ t: src, f: src, c: '', tilt: tiltOf(k + tiltBase), q: true });
        }
        return out;
      }
      var lpItems  = qRow('lp_',  1, 15, 9);   /* 小王子单人 15 */
      var lppItems = qRow('lpp_', 1,  5, 40);  /* 小王子系列合照插画 5 */
      var ssItems  = qRow('ss_',  1, 29, 21);  /* TA Q 版 29 */
      /* 相册里的插画位：换成自己的图就行。 */
      var cpItems = [30, 31, 32, 35, 36, 38, 42, 43, 45, 47].map(function (k) {
        var nn = ('0' + k).slice(-2);
        var src = 'assets/placeholder/sticker.png';
        return polaroid({ t: src, f: src, c: '', tilt: tiltOf(k + 60), q: true });
      }).join('');  /* 合照插画 10 */
      var ffItems  = qRow('ff_',  1, 15, 90);  /* 我 Q 版 15 */

      return '' +
        '<div class="wrap">' +
          '<div class="kicker">THE ALBUM</div>' +
          '<h1 class="big">属于我们的<em>回忆</em></h1>' +
          '<p class="lead">41 张照片，从第一次认识排到最近。还有 20 张小王子、29 张TA Q 版、10 张合照插画，和 15 张我 Q 版。</p>' +

          '<div class="scene-strip" style="height:clamp(96px,15vh,128px);">' +
            cast('assets/placeholder/sticker.png', { l: '6%', b: '0', h: 'clamp(84px,13vh,112px)', anim: 'bob', rot: '-2deg' }) +
            cast('assets/placeholder/sticker.png', { r: '7%', b: '0', h: 'clamp(86px,13.5vh,116px)', anim: 'bob-slow', rot: '2deg' }) +
          '</div>' +

          '<div class="alb-tabs" id="albTabs">' +
            '<button class="alb-tab on" data-tab="photo">我们的照片 <b>' + PHOTOS.length + '</b></button>' +
            '<button class="alb-tab" data-tab="prince">小王子 <b>20</b></button>' +
            '<button class="alb-tab" data-tab="ss">TA Q 版 <b>29</b></button>' +
            '<button class="alb-tab" data-tab="couple">合照插画 <b>10</b></button>' +
            '<button class="alb-tab" data-tab="fang">我 Q 版 <b>15</b></button>' +
          '</div>' +

          '<div id="albPhoto">' +
            '<div class="alb-desk">' +
              '<div class="alb-wall photo-wall" id="wallPhoto">' + phItems + '</div>' +
            '</div>' +
            '<p class="small" style="text-align:center;margin-top:14px;">点任意一张，贴在眼前看。</p>' +
          '</div>' +

          '<div id="albPrince" style="display:none;">' +
            '<div class="alb-desk"><div class="alb-wall" id="wallLp">' + lpItems + '</div></div>' +
            '<p class="small" style="text-align:center;margin-top:14px;">【写一句图注】</p>' +
            '<div class="divider"></div>' +
            '<div class="kicker">小王子系列 · 插画</div>' +
            '<div class="alb-desk"><div class="alb-wall" id="wallLpp">' + lppItems + '</div></div>' +
          '</div>' +

          '<div id="albSs" style="display:none;">' +
            '<div class="alb-desk"><div class="alb-wall" id="wallSs">' + ssItems + '</div></div>' +
            '<p class="small" style="text-align:center;margin-top:14px;">TA的 Q 版。</p>' +
          '</div>' +

          '<div id="albCouple" style="display:none;">' +
            '<div class="kicker">合照 · 插画</div>' +
            '<div class="alb-desk"><div class="alb-wall" id="wallCouple">' + cpItems + '</div></div>' +
            '<p class="small" style="text-align:center;margin-top:14px;">【写一句图注】</p>' +
          '</div>' +

          '<div id="albFang" style="display:none;">' +
            '<div class="kicker">我 · Q 版</div>' +
            '<div class="alb-desk"><div class="alb-wall" id="wallFang">' + ffItems + '</div></div>' +
            '<p class="small" style="text-align:center;margin-top:14px;">【写一句图注】</p>' +
          '</div>' +

          '<div class="btn-row" style="margin-top:22px;justify-content:space-between;">' +
            '<button class="btn ghost" data-go="map">← 回地图</button>' +
            '<button class="btn primary" data-go="news">开始故事 →</button>' +
          '</div>' +
        '</div>';
    },
    enter: function (el) {
      var panes = {
        photo: el.querySelector('#albPhoto'),
        prince: el.querySelector('#albPrince'),
        ss: el.querySelector('#albSs'),
        couple: el.querySelector('#albCouple'),
        fang: el.querySelector('#albFang')
      };
      el.querySelectorAll('.alb-tab').forEach(function (t) {
        t.addEventListener('click', function () {
          el.querySelectorAll('.alb-tab').forEach(function (x) { x.classList.remove('on'); });
          t.classList.add('on');
          Object.keys(panes).forEach(function (k) {
            panes[k].style.display = (k === t.dataset.tab) ? '' : 'none';
          });
        });
      });

      /* 大图弹层 + 前后翻页 */
      function items(scope) {
        return [].slice.call(scope.querySelectorAll('.polaroid')).map(function (b) {
          var slot = b.dataset.pslot;
          var full = b.dataset.full;
          if (slot && window.PHOTO_SRC) full = window.PHOTO_SRC(slot, full);
          return { thumb: b.dataset.alb, full: full, cap: b.dataset.cap };
        });
      }
      function openIn(list, idx) {
        if (idx < 0) idx = list.length - 1;
        if (idx >= list.length) idx = 0;
        var p = list[idx];
        var capLine = (idx + 1) + ' / ' + list.length;
        var body = '<div class="alb-big">' +
          '<img src="' + p.full + '" alt="' + (p.cap || '一张照片') + '">' +
          '<div class="cap">' + capLine + '</div>' +
          '<div class="alb-nav">' +
            '<button id="albPrev">← 上一张</button>' +
            '<button id="albNext">下一张 →</button>' +
          '</div></div>';
        window.TOAST && window.TOAST('星球相册', body);
        var m = document.getElementById('modalB');
        if (!m) return;
        m.querySelector('#albPrev').addEventListener('click', function () { openIn(list, idx - 1); });
        m.querySelector('#albNext').addEventListener('click', function () { openIn(list, idx + 1); });
      }

      ['#albPhoto', '#albPrince', '#albSs', '#albCouple', '#albFang'].forEach(function (sel) {
        var scope = el.querySelector(sel);
        scope.addEventListener('click', function (e) {
          var b = e.target.closest('.polaroid');
          if (!b) return;
          var list = items(scope);
          var idx = list.findIndex(function (x) { return x.thumb === b.dataset.alb; });
          openIn(list, idx < 0 ? 0 : idx);
        });
      });
    }
  });

  /* ============================================================
     第一站 · TA 出生那天的世界
     ============================================================ */
  function clip(title, badge, badgeCls, body, tilt, open) {
    return '<article class="clip' + (open ? ' open' : '') + '" style="--tilt:' + (tilt || 0) + 'deg">' +
      '<h4><span class="badge ' + badgeCls + '">' + badge + '</span>' + title + '</h4>' +
      '<span class="more">' + (open ? '收起 ▴' : '展开 ▾') + '</span>' +
      '<div class="body">' + body + '</div>' +
      '</article>';
  }

  CH.push({
    id: 'news',
    hdr: '第一站 · 那天的世界',
    scroll: true,
    html: function () {
      return '' +
        '<div class="wrap">' +
          '<div class="kicker chapter-mark">' +
          '<span class="ch-no">第一章</span>' +
          '<span class="ch-sep">·</span>' +
          '<span class="ch-name">B-612 · 家园 · 他从这里出发</span>' +
          '<span class="ch-en">BIRTHDAY</span>' +
          '</div>' +
          '<h1 class="big">【TA 出生的那天】<br><em>世界发生了什么？</em></h1>' +
          '<p class="lead">【那天出了一份报纸，先看世界，最后那一版，是 TA。】</p>' +
          '<div class="scene-strip" style="height:clamp(52px,8vh,66px);">' +
            cast(LP(1), { l: '7%', b: '0', h: 'clamp(54px,9vh,74px)', anim: 'enter' }) +
            cast(ART.rose, { r: '13%', b: '0', h: 'clamp(38px,6vh,52px)', anim: 'bob-slow' }) +
          '</div>' +

          '<div class="news-book" id="newsBook">' +
            '<div class="paper-news" id="nbSheet"></div>' +
          '</div>' +

          '<div class="btn-row"><button class="btn primary" data-go="map">回星球地图，解锁下一颗 ↑</button></div>' +
        '</div>';
    },
    enter: function (el) {
      var sheet = el.querySelector('#nbSheet');
      var no = el.querySelector('#nbNo');

      var MAST = '<div class="masthead">' +
        '<div class="m-date">【TA 的生日】</div>' +
        '<div class="m-name">宇宙日报</div>' +
        '<div class="m-sub">生 日 特 别 版 · No.XXXX</div>' +
        '</div>';

      /* 头条新闻：换成你自己那天的一条真新闻。 */
      var CN = clip('【那一天的头条 · 标题】', '【头版】', 'day',
        '【在这里放一条 TA 出生那天真实发生过的新闻：可以从当年的报纸或新闻网站摘一段，改成报纸的口气。】' +
        '<br><span class="small">注：【可以补一句说明，比如消息来源。】</span>', -1.2, true);

      /* YYYY-MM-DD 改：《宇宙日报》两版 = 第 1 版 世界 → 第 2 版 你（出生头条 + 宇宙档案）。
         原第 3 版「宇宙档案」已并入第 2 版，末版底下那颗「查看下一份档案 →」，
         点了报纸会缩成一颗小行星，飞去第二站。 */
      var EDS = [
        { n: '第 1 版', t: '世界' },
        { n: '第 2 版', t: 'TA · 档案', m: '【TA 的档案】' }
      ];
      function mast(i) {
        return '<div class="masthead">' +
          '<div class="m-date">【TA 的生日】</div>' +
          '<div class="m-name">宇宙日报</div>' +
          '<div class="m-sub">生 日 特 别 版 · No.XXXX</div>' +
          '<div class="m-ed">' + EDS[i].n + ' · ' + (EDS[i].m || EDS[i].t) + '</div>' +
        '</div>';
      }

      var P = [];

      /* ---- 第 1 版 · 世界 ---- */
      P[0] = mast(0) +
        '<div class="nb-two" style="grid-template-columns:1fr;">' +
          '<div class="nb-col"><div class="nb-sec">国 内</div>' + CN + '</div>' +
        '</div>' +
        '<div class="nb-rule"></div>' +
        '<p class="nb-note">那天，世界照常运转，报纸照常出版。</p>' +
        '<div class="nb-brief"><span>本期两版</span>世界 · 独一无二的你</div>';

      /* ---- 第 2 版 · 你（YYYY-MM-DD 合并：原第 2 版「出生头条」+ 第 3 版「宇宙档案」） ---- */
      P[1] = mast(1) +
        '<div class="nb-lead nb-lead-big">' +
          '<div class="nb-k">本 报 头 条</div>' +
          '<h3>【一个小朋友，今天出生了。】</h3>' +
          '<p>在【家乡】，一个小朋友来到了这个世界。</p>' +
          '<p>后来，TA 去了【城市】上大学，有了自己喜欢的事，也有了自己想走的路。</p>' +
          '<p>【当然，那天的 TA 还不知道这些。】</p>' +
        '</div>' +
        '<div class="nb-rule"></div>' +
        '<div class="nb-file">' +
          '<div class="nb-k">附 录 · 宇 宙 档 案</div>' +
          '<div class="fc-row"><span>姓名</span><b>【TA 的名字】</b></div>' +
          '<div class="fc-row"><span>出生地</span><b>【TA 的出生地】</b></div>' +
          '<div class="fc-row"><span>星球编号</span><b>B-612</b></div>' +
          '<div class="fc-row"><span>出生日期</span><b>【生日】</b></div>' +
          '<div class="nb-k nb-k-sub">特殊属性</div>' +
          '<div class="nb-attr">' +
            '<span class="nb-at">【特点一】</span>' +
            '<span class="nb-at">【爱好一】</span>' +
            '<span class="nb-at">【爱好二】</span>' +
            '<span class="nb-at">【爱好三】</span>' +
          '</div>' +
          '<p class="nb-note nb-file-note">以上为截至发稿时的观测结果，后续仍在持续更新。</p>' +
        '</div>' +
        '<div class="nb-brief nb-brief-pad"><span>当时的世界还不认识你。</span>不过没关系，你的人生才刚刚开始。</div>' +
        '<div class="nb-end">世界有世界的头条，你也有自己的故事。</div>' +
        '<div class="nb-sign">本版编辑：【你的署名】</div>';

      var cur = 0;
      function render() {
        sheet.innerHTML =
          '<div class="nb-ednav">' +
            EDS.map(function (d, i) {
              return '<button class="nb-ed' + (i === cur ? ' on' : '') + '" data-ed="' + i + '">' +
                d.n + ' · ' + d.t + '</button>';
            }).join('') +
          '</div>' +
          '<div class="nb-page">' + P[cur] + '</div>' +
          '<div class="nb-turn">' +
            (cur < EDS.length - 1
              ? '<button class="nb-next" data-turn="1">翻到' + EDS[cur + 1].n + ' →</button>'
              : '<button class="nb-launch" id="nbLaunch">查看下一份档案 →</button>') +
          '</div>';
      }

      /* YYYY-MM-DD 修：四个「特殊属性」标签点一下只弹爱心，标签本身完全不动。
         轨迹数值直接写进 Web Animations 关键帧，不再依赖 @keyframes 里的 var() ——
         旧版手机浏览器解析不了时，所有爱心会停在原点叠成一团重影、盖住正文。 */
      function heartLayer() {
        var L = document.getElementById('nbHeartLayer');
        if (!L) {
          L = document.createElement('div');
          L.id = 'nbHeartLayer';
          document.body.appendChild(L);
        }
        return L;
      }
      function heartBurst(x, y) {
        var GLYPH = ['❤️', '💗', '💛', '❤️', '💕', '❤️', '💖', '❤️'];
        var L = heartLayer();
        var n = 12;
        for (var i = 0; i < n; i++) {
          var s = document.createElement('span');
          s.className = 'nb-heart';
          s.textContent = GLYPH[Math.floor(Math.random() * GLYPH.length)];
          var ang = -Math.PI / 2 + (Math.random() - .5) * 2.7;
          var dist = 62 + Math.random() * 118;
          var dx = Math.cos(ang) * dist;
          var dy = Math.sin(ang) * dist - 22;
          var mx = dx * .18, my = dy * .18;
          var rot = ((Math.random() - .5) * 70).toFixed(0);
          var dur = 850 + Math.random() * 520;
          var delay = Math.random() * 110;
          s.style.left = (x + (Math.random() - .5) * 22).toFixed(1) + 'px';
          s.style.top = (y + (Math.random() - .5) * 10).toFixed(1) + 'px';
          s.style.fontSize = (13 + Math.random() * 13).toFixed(0) + 'px';
          L.appendChild(s);

          var K0 = 'translate(-50%,-50%) scale(.2)';
          var K1 = 'translate(calc(-50% + ' + mx.toFixed(1) + 'px),calc(-50% + ' + my.toFixed(1) + 'px)) scale(1.15)';
          var K2 = 'translate(calc(-50% + ' + dx.toFixed(1) + 'px),calc(-50% + ' + dy.toFixed(1) + 'px)) scale(.7) rotate(' + rot + 'deg)';
          (function (node, ms, dly, k0, k1, k2) {
            if (typeof node.animate === 'function') {
              node.animate([
                { opacity: 0, transform: k0 },
                { opacity: .92, transform: k1, offset: .18 },
                { opacity: 0, transform: k2 }
              ], { duration: ms, delay: dly, easing: 'cubic-bezier(.2,.6,.35,1)', fill: 'both' });
              /* 统一由下面的定时器按真实时间回收，避免部分浏览器提前 finish 让爱心一闪而过 */
            } else {
              /* 兜底：纯内联 transition，同样不依赖 CSS 变量 */
              node.style.opacity = '0';
              node.style.transform = k0;
              setTimeout(function () {
                node.style.transition = 'opacity .18s ease-out,transform .18s ease-out';
                node.style.opacity = '.92';
                node.style.transform = k1;
              }, dly + 20);
              setTimeout(function () {
                node.style.transition = 'opacity ' + (ms - 180) + 'ms ease-out,transform ' +
                  (ms - 180) + 'ms cubic-bezier(.2,.6,.35,1)';
                node.style.opacity = '0';
                node.style.transform = k2;
              }, dly + 200);
            }
            setTimeout(function () {
              if (node.parentNode) node.parentNode.removeChild(node);
            }, ms + dly + 350);
          })(s, dur, delay, K0, K1, K2);
        }
      }

      /* 报纸缩成一颗小行星，飞去第二站 */
      function launch() {
        var book = el.querySelector('#newsBook');
        if (book) book.classList.add('nb-fly');
        setTimeout(function () {
          if (window.GO) window.GO('birth');
        }, 950);
      }

      sheet.addEventListener('click', function (e) {
        var at = e.target.closest('.nb-at');     /* 特殊属性：点一下撒一把爱心 */
        if (at) {
          var r = at.getBoundingClientRect();
          heartBurst(r.left + r.width / 2, r.top + r.height / 2);
          /* 标签本身不做任何动画/位移，避免出现重影或挤到一起 */
          if (window.SFX && window.SFX.tap) { try { window.SFX.tap(); } catch (err) {} }
          return;
        }
        var c = e.target.closest('.clip');       /* 小稿子展开全文 */
        if (c) {
          var on = c.classList.toggle('open');
          var m = c.querySelector('.more');
          if (m) m.textContent = on ? '收起 ▴' : '展开 ▾';
          return;
        }
        var ed = e.target.closest('.nb-ed');     /* 直接跳某一版 */
        if (ed) { cur = +ed.dataset.ed; render(); return; }
        var tn = e.target.closest('[data-turn]');/* 往下翻一版 */
        if (tn) { cur = Math.min(EDS.length - 1, cur + 1); render(); return; }
        if (e.target.closest('#nbLaunch')) launch();
      });

      render();
    }
  });

  /* ============================================================
     第二站 · 从【家乡】到【相遇之城】
     ============================================================ */
  CH.push({
    id: 'birth',
    hdr: '第二站 · 从【家乡】到【相遇之城】',
    scroll: true,
    html: function () {
      return '' +
        '<div class="wrap">' +
          '<div class="kicker chapter-mark">' +
          '<span class="ch-no">第二章</span>' +
          '<span class="ch-sep">·</span>' +
          '<span class="ch-name">国王的星球</span>' +
          '<span class="ch-en">STATION 02 · HOMETOWN</span>' +
          '</div>' +
          '<h1 class="big">从【家乡】<em>到【相遇之城】</em></h1>' +
          '<p class="lead">这是故事开始的地方。</p>' +

          '<div class="scene-strip" style="height:clamp(104px,17vh,146px);">' +
            cast(LP(15), { l: '8%', b: '0', h: 'clamp(88px,15vh,126px)', anim: 'enter' }) +
            cast(ART.fox, { r: '12%', b: '0', h: 'clamp(56px,10vh,80px)', anim: 'bob-slow' }) +
          '</div>' +

          '<div class="use-card">' +
            '<div class="kicker">UNIVERSE’S INSTRUCTION</div>' +
            '<h3 class="h3" style="margin-bottom:2px;">【TA 的使用说明书】</h3>' +
            '<ul class="use-list">' +
              '<li><span class="num">1</span><span><b>【特点一】</b></span></li>' +
              '<li><span class="num">2</span><span><b>【特点二】</b></span></li>' +
              '<li><span class="num">3</span><span><b>【特点三】</b></span></li>' +
              '<li><span class="num">4</span><span><b>【特点四】</b></span></li>' +
              '<li><span class="num">5</span><span><b>【特点五】</b></span></li>' +
              '<li><span class="num">6</span><span><b>【特点六】</b></span></li>' +
              '<li><span class="num">7</span><span><b>【特点七】</b></span></li>' +
            '</ul>' +
          '</div>' +

          '<div class="divider"></div>' +

          '<h2 class="h2">【家乡】高中的那些清晨</h2>' +
          '<p>【写一段 TA 学生时代的日常】</p>' +
          '<p>【写一件那时印象很深的小事】</p>' +
          '<p>【写一个小习惯，一直留到现在】</p>' +

          '<p class="quote" style="margin-top:24px;">从很早很早的清晨出发，一路走到了【相遇之城】。</p>' +
          '<div class="btn-row"><button class="btn primary" data-go="map">回星球地图，解锁下一颗 ↑</button></div>' +
        '</div>';
    }
  });

  /* ============================================================
     第三站 · 【学校】
     ============================================================ */
  CH.push({
    id: 'meet',
    hdr: '第三站 · 【学校】，遇见你',
    scroll: true,
    html: function () {
      /* 小传里那四张照片：一张照片配一段话，贴在正文里 */
      var shot = function (f, cap, big) {
        return '<figure class="clip' + (big ? ' big-photo' : '') + '" style="--tilt:0deg;padding:8px;margin:14px 0 2px;">' +
          '<img' + (window.PHOTO ? window.PHOTO('meet-' + f, 'assets/placeholder/photo-' + f + '.webp')
                                 : ' src="assets/placeholder/photo-' + f + '.webp"') +
          ' alt="' + cap + '" style="width:100%;border-radius:2px;">' +
          '<figcaption class="small" style="margin-top:6px;text-align:center;">' + cap + '</figcaption>' +
          '</figure>';
      };
      return '' +
        '<div class="wrap">' +
          '<div class="kicker chapter-mark">' +
          '<span class="ch-no">第三章</span>' +
          '<span class="ch-sep">·</span>' +
          '<span class="ch-name">爱虚荣的人</span>' +
          '<span class="ch-en">STATION 03 · CITY_A</span>' +
          '</div>' +
          '<h1 class="big">【某个普通的日子】<br><em>坐出了后来的故事。</em></h1>' +
          '<p class="lead">【写写你们第一次见面的场景：那天在哪里、发生了什么】</p>' +

          '<div class="card">' +
            '<h3 class="h3">【一句让你们开始说话的话】</h3>' +
            '<p>【写一句当时 TA 说的话，和你的反应】</p>' +
            '<p>【写写那天下午你们一起做的事】</p>' +
            shot('p01', '【照片说明】', true) +
          '</div>' +

          '<div class="card">' +
            '<h3 class="h3">【深夜到清晨】</h3>' +
            '<p>【写一件当时的小插曲】</p>' +
            '<p>【第二天一早，TA 把做好的东西发过来了。】</p>' +
            '<p style="margin-bottom:0;">【那天我就觉得，这个人也太好了。】</p>' +
          '</div>' +

          '<div class="card">' +
            '<h3 class="h3">【一次偶然的小事】</h3>' +
            '<p>【写一件当时旁人说了什么、你怎么接的】</p>' +
            shot('p02', '【照片说明】', true) +
          '</div>' +

          '<div class="card">' +
            '<h3 class="h3">【某天傍晚】</h3>' +
            '<p>【写写你们怎么找到彼此的那天】</p>' +
            shot('p05', '【写写那天的心情】', true) +
            '<p>【写一句那一刻你心里响起的话】</p>' +
            '<p>【写一件回去路上的小事】</p>' +
            shot('p28', '【一张想珍藏的照片】', true) +
          '</div>' +

          '<div class="cast-row" style="margin:18px 0;">' +
            cast(LP(6), { h: 'clamp(100px,17vh,146px)', anim: 'bob' }) +
            '<p class="quote">【后来才知道，所谓缘分，就是一个普通的日子，刚好遇见了 TA。】</p>' +
          '</div>' +

          '<div class="btn-row" style="margin-top:20px;"><button class="btn primary" data-go="map">回星球地图，解锁下一颗 ↑</button></div>' +
        '</div>';
    }
  });

  /* ============================================================
     第七站 · 鸡蛋王国
     ============================================================ */
  CH.push({
    id: 'eggs',
    hdr: '第七站 · TA的鸡蛋王国',
    scroll: true,
    html: function () {
      return '' +
        '<div class="wrap">' +
          '<div class="kicker chapter-mark">' +
          '<span class="ch-no">第五章</span>' +
          '<span class="ch-sep">·</span>' +
          '<span class="ch-name">商人</span>' +
          '<span class="ch-en">STATION 07 · EGG KINGDOM</span>' +
          '</div>' +
          '<h1 class="big">TA的<em>鸡蛋大赛</em></h1>' +
          '<p class="lead">【写一句小游戏的开场白】</p>' +
          /* YYYY-MM-DD 我：鸡蛋挑战上方只留「小王子抱鸡蛋」那张主视觉，
             原来并排的另一张小王子 Q 版贴纸和玫瑰插画整块撤掉。 */
          '<div id="eggPanel"></div>' +
          '<div class="btn-row" style="margin-top:20px;justify-content:space-between;">' +
            '<button class="btn ghost" data-go="travel">← 回【远行之地】</button>' +
            '<button class="btn primary" data-go="ai">下一站 → AI 小宇宙</button>' +
          '</div>' +
        '</div>';
    },
    enter: function (el) {
      if (window.EggKingdom) window.EggKingdom(el.querySelector('#eggPanel'));
    }
  });

  /* ============================================================
     第六站 · 【远行之地】
     ============================================================ */
  CH.push({
    id: 'travel',
    hdr: '第六站 · 我们第一次远行',
    scroll: true,
    html: function () {
      var chip = function (t, k, no) {
        return '<button class="food-chip ' + (no ? 'no' : '') + '" data-food="' + k + '" ' +
          'style="display:inline-flex;align-items:center;gap:7px;margin:0 6px 8px 0;padding:8px 14px;' +
          'border:1.5px solid var(--line);border-radius:999px;background:#FFFCF5;font-family:var(--hand);' +
          'font-size:14px;color:var(--ink-2);">' + t +
          '<span class="mk" style="font-size:11px;color:var(--ink-l);letter-spacing:.08em;">点我喜欢</span></button>';
      };
      return '' +
        '<div class="wrap">' +
          '<div class="kicker chapter-mark">' +
          '<span class="ch-no">第六章</span>' +
          '<span class="ch-sep">·</span>' +
          '<span class="ch-name">点灯人</span>' +
          '<span class="ch-en">STATION 06 · CITY_B</span>' +
          '</div>' +
          '<h1 class="big">【远行之地】的风，<br><em>和我们</em></h1>' +
          '<p class="lead">【写一次计划被打乱、却很难忘的旅行】</p>' +
          '<p class="small">【这是 TA 第一次真正意义上的远行。】</p>' +

          '<div class="scene-strip" style="height:clamp(96px,16vh,132px);">' +
            cast(LP(8), { l: '8%', b: '0', h: 'clamp(88px,15vh,124px)', anim: 'enter', rot: '-2deg' }) +
            cast(ART.fox, { r: '11%', b: '0', h: 'clamp(54px,9.5vh,76px)', anim: 'bob-slow' }) +
          '</div>' +

          '<div class="route-strip">' +
            '<span class="rs-city">【相遇之城】<small>CITY_A</small></span>' +
            '<span class="rs-line"><span class="rs-km">1,270 KM</span></span>' +
            '<span class="rs-city">【远行之地】<small>CITY_B</small></span>' +
          '</div>' +
          '<div class="map-note">这条线，是我们一起走过的</div>' +

          '<h2 class="h2" style="margin-top:24px;">【远行之地】美食</h2>' +
          '<p>【写几样你们那次吃的东西，和真实评价】</p>' +
          '<div style="margin:10px 0 6px;">' + chip('【一道菜】', 'f1') + chip('【一道菜】', 'f2') +
            chip('【一道菜】', 'f3', true) + chip('【水果】', 'f4') +
            chip('【当地小吃】', 'f5') + chip('【一杯饮料】', 'f6', true) + '</div>' +
          '<div id="foodOut" class="small" style="min-height:30px;color:var(--green-d);"></div>' +

          '<h2 class="h2" style="margin-top:24px;">【一个最喜欢的景点】</h2>' +
          '<p>【写写你们最喜欢的一个地方，那天发生了什么。】</p>' +
          '<h2 class="h2" style="margin-top:24px;">【计划被打乱的那两天】</h2>' +
          '<p>【写写计划被打乱的那两天：发生了什么，你们怎么过的。】</p>' +
          '<p>【当时觉得有点倒霉，现在想起来却很珍贵。】</p>' +

          '<p class="quote" style="margin-top:22px;">【这次旅行，也许不是最完美的行程，但是我们一起写下的故事。】</p>' +
          '<div class="btn-row"><button class="btn primary" data-go="map">回星球地图，解锁下一颗 ↑</button></div>' +
        '</div>';
    },
    enter: function (el) {
      var out = el.querySelector('#foodOut');
      if (!out) return;
      /* 点了喜欢之后各自蹦出来的那句话 */
      var REACT = {
        f1: { t: '太好吃啦！', c: '#FFD98E', bold: true },
        f2: { t: '太好吃啦！', c: '#FFD98E', bold: true },
        /* 【水果】：只蹦一句话 */
        f4: { t: '还行吧', c: '#E8C877' },
        /* 第三道菜：先一句「你确定？」，缓一下再来一句 */
        f3: { t: '你确定？', sub: '吃一口直接享福了', c: '#E8C877' },
        /* 【当地小吃】：好吃，给一颗爱心 */
        f5: { t: '好吃！', c: '#FFD98E', bold: true },
        /* 【一杯饮料】：太难喝了，爱心当场变成「不行」 */
        f6: { t: '太难喝了', c: '#E8C877', broke: true }
      };

      function line(txt, color, size, bold) {
        var sp = document.createElement('span');
        sp.className = 'quiz-pop';
        sp.style.cssText = 'display:block;font-family:var(--hand);font-size:' + (size || 24) + 'px;' +
          'color:' + color + ';line-height:1.6;' +
          (bold ? 'font-weight:700;' : '');
        sp.textContent = txt;
        return sp;
      }

      el.querySelectorAll('[data-food]').forEach(function (b) {
        var timers = [];
        b.addEventListener('click', function () {
          var key = b.dataset.food;
          var like = !b.dataset.liked || b.dataset.liked === '0';
          b.dataset.liked = like ? '1' : '0';
          timers.forEach(clearTimeout); timers = [];

          var mk = b.querySelector('.mk');
          if (like) {
            mk.innerHTML = '我喜欢 <i class="ht on">♥</i>';
            /* 颜色交给 CSS（.food-chip.liked），这里只切状态类，避免内联被 !important 压回去 */
            b.classList.add('liked');
            b.style.borderColor = 'rgba(255,217,142,.6)';
            b.style.background = 'rgba(255,217,142,.08)';
          } else {
            mk.innerHTML = '点我喜欢';
            b.classList.remove('liked');
            mk.style.color = 'var(--ink-l)';
            b.style.borderColor = 'var(--line)';
            b.style.background = 'rgba(255,252,245,.06)';
            out.innerHTML = '';
            return;
          }

          var r = REACT[key] || { t: '太好吃啦！', c: '#FFD98E', bold: true };
          out.innerHTML = '';
          out.style.color = r.c;

          if (key === 'jiangxie') {
            /* 两句分开说：先「你确定？」，停两秒再说「吃一口直接享福了」 */
            timers.push(setTimeout(function () {
              out.appendChild(line(r.t, r.c, 24, r.bold));
            }, 60));
            timers.push(setTimeout(function () {
              out.appendChild(line(r.sub, '#F0DFB4', 20));
            }, 2060));
            /* 说完这句，那颗心就变成「不行」的手势 */
            timers.push(setTimeout(function () {
              mk.innerHTML = '我喜欢 <i class="ht on broke emo">🙅‍♀️</i>';
            }, 3020));
          } else if (r.broke) {
            /* 难喝的：说完那句，心当场变成「不行」 */
            timers.push(setTimeout(function () {
              out.appendChild(line(r.t, r.c, 24, r.bold));
            }, 60));
            timers.push(setTimeout(function () {
              mk.innerHTML = '我喜欢 <i class="ht on broke emo">🙅‍♀️</i>';
            }, 1000));
          } else {
            timers.push(setTimeout(function () {
              out.appendChild(line(r.t, r.c, 24, r.bold));
            }, 60));
          }
        });
      });
    }
  });

  /* ============================================================
     第四站 · 旅途与 AI 大师
     ============================================================ */
  CH.push({
    id: 'hotspring',
    hdr: '第四站 · 旅途里的那句话',
    scroll: true,
    html: function () {
      return '' +
        '<div class="wrap narrow">' +
          '<div class="kicker chapter-mark">' +
          '<span class="ch-no">第四章</span>' +
          '<span class="ch-sep">·</span>' +
          '<span class="ch-name">酒鬼</span>' +
          '<span class="ch-en">STATION 04 · HOT SPRING</span>' +
          '</div>' +
          '<h1 class="big">旅途里的<em>那句话</em></h1>' +
          '<p class="lead">【TA，你还记得那次旅行时说过的话吗？】</p>' +

          '<div class="game" id="hsGame" style="margin-top:16px;">' +
            '<div class="game-stage hs-stage" style="height:clamp(190px,32vh,240px);display:grid;place-items:center;">' +
              '<div style="text-align:center;padding:0 16px;">' +
                '<div class="hand" style="font-size:clamp(17px,4.2vw,22px);color:var(--ink);line-height:1.8;" id="hsLine">' +
                  '……你说，</div>' +
                '<div class="small" style="margin-top:8px;" id="hsSub">点一下，继续</div>' +
              '</div>' +
              cast(LP(7), { anim: 'bob-slow', l: '6%', b: '4%', h: 'clamp(92px,23vw,128px)' }) +
              cast(LP(2), { anim: 'bob', r: '8%', b: '4%', h: 'clamp(78px,19vw,104px)' }) +
            '</div>' +
            '<div class="btn-row" style="justify-content:center;margin-top:14px;">' +
              '<button class="btn primary" id="hsNext">继续 →</button>' +
            '</div>' +
            '<div class="game-msg" id="hsMsg" style="color:var(--green-d);"></div>' +
          '</div>' +

          '<div id="hsCert" style="display:none;margin-top:18px;">' +
            '<div class="cert">' +
              '<div class="c-k">CERTIFICATE OF AI MASTER</div>' +
              '<div class="c-t">AI 大师 · 年度特别认证</div>' +
              '<div class="c-n">T A</div>' +
              '<div class="c-line">授予：那个说「让我试试看」的人</div>' +
              '<div class="c-scores"><span>好奇心 · 满分</span><span>专注度 · 满分</span><span>动手能力 · 满分</span></div>' +
              '<div class="c-seal">【署名】<br>认证</div>' +
            '</div>' +
            '<div class="btn-row"><button class="btn primary" data-go="gym">下一站 → 健身挑战</button></div>' +
          '</div>' +
        '</div>';
    },
    enter: function (el) {
      var lines = [
        '……你说：',
        '【一句 TA 说过的话】',
        '【然后 TA 说，要帮我——】',
        '【做一个属于我的小项目。】'
      ];
      var i = 0;
      var line = el.querySelector('#hsLine');
      var sub = el.querySelector('#hsSub');
      var btn = el.querySelector('#hsNext');
      var msg = el.querySelector('#hsMsg');
      var cert = el.querySelector('#hsCert');
      btn.addEventListener('click', function () {
        i++;
        if (i < lines.length) {
          line.textContent = lines[i];
          line.style.animation = 'none';
          void line.offsetWidth;
          line.style.animation = 'fadeIn .45s ease both';
          if (i === lines.length - 1) {
            btn.textContent = '所以，我做了这个 ↓';
            sub.textContent = '【【这句话我一直记得】】';
          }
        } else {
          cert.style.display = 'block';
          btn.style.display = 'none';
          msg.textContent = '【TA，请接受这份年度特别认证。】';
          cert.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }
  });

  /* ============================================================
     第五站 · 【称号】
     ============================================================ */
  CH.push({
    id: 'gym',
    hdr: '第五站 · 【称号】',
    scroll: true,
    html: function () {
      return '' +
        '<div class="wrap">' +
          '<div class="kicker chapter-mark">' +
          '<span class="ch-no">第五章</span>' +
          '<span class="ch-sep">·</span>' +
          '<span class="ch-name">【称号】</span>' +
          '<span class="ch-en">STATION 05 · GYM</span>' +
          '</div>' +
          '<h1 class="big">【学校】<em>【称号】</em>挑战</h1>' +
          '<p class="lead">【TA，准备好接受专属挑战了吗？】</p>' +
          '<div class="scene-strip" style="height:clamp(90px,15vh,126px);">' +
            cast('assets/placeholder/sticker.png', { l: '7%', b: '0', h: 'clamp(84px,14vh,120px)', anim: 'enter' }) +
            cast('assets/placeholder/sticker.png', { r: '9%', b: '0', h: 'clamp(88px,15vh,126px)', anim: 'enter', rot: '-2deg' }) +
          '</div>' +
          '<p class="small" style="text-align:center;margin-bottom:12px;">【TA 上场，我来当主持人。】</p>' +
          '<div id="fitPanel"></div>' +
          '<div class="btn-row" style="margin-top:20px;justify-content:space-between;">' +
            '<button class="btn ghost" data-go="hotspring">← 回上一站</button>' +
            '<button class="btn primary" data-go="map">回星球地图，解锁下一颗 ↑</button>' +
          '</div>' +
        '</div>';
    },
    enter: function (el) {
      if (window.FitChallenge) window.FitChallenge(el.querySelector('#fitPanel'));
    }
  });

  /* ============================================================
     第八站 · AI 小宇宙（只留一个许愿的地方）
     ============================================================ */
  /* 送给 TA 的那份礼物（礼物细节自己写） */
  function giftPlusHTML() {
    return '' +
      '<div class="divider"></div>' +
      '<div class="achv">' +
        '<div class="achv-k">ACHIEVEMENT UNLOCKED</div>' +
        '<p class="achv-t">把脑子里的想法变成现实</p>' +
        '<p class="achv-d">奖励：一份还没拆封的生日礼物。</p>' +
      '</div>' +
      '<div class="kicker">04 · FOR THE AI MASTER</div>' +
      '<h2 class="h2" style="margin-bottom:10px;">一份给你的特别礼物</h2>' +
      '<p style="margin:0;">知道你喜欢研究新东西，所以这次送你一份和 AI 有关的礼物。' +
      '希望你用得开心，继续解锁新玩法。</p>' +
      '<div class="gift-box-wrap">' +
        '<button class="gift-box gift-box-photo" id="giftBox" aria-label="点开礼物盒">' +
          '<img class="gb-photo" src="assets/art/gift_red.webp?v=2068" alt="还没拆封的生日礼物">' +
          '<span class="gb-text">点我打开</span>' +
        '</button>' +
        '<p class="small" style="text-align:center;margin-top:18px;">一份还没拆封的礼物，等你点开。</p>' +
        '<div class="gift-attach">' +
          '<img class="gift-stage-art" src="assets/art/prince_gift.webp?v=2070" alt="小王子拆开生日礼盒">' +
          '<p class="gift-attach-cap">附 · 拆开礼物的那一刻</p>' +
        '</div>' +
      '</div>' +
      '<div class="gift-pop" id="giftPop" aria-hidden="true">' +
        '<div class="gift-pop-mask" data-close="1"></div>' +
        '<div class="gift-pop-card" role="dialog" aria-modal="true" aria-label="送给 AI 大师的礼物">' +
          '<button class="gift-pop-x" data-close="1" aria-label="关闭">×</button>' +
          '<div class="gift">' +
            '<img class="gift-pop-art" src="assets/art/gift_blue.webp?v=2068" alt="">' +
            '<div class="g-tag">A GIFT FOR YOU</div>' +
            '<div class="g-t">【写一份你准备的礼物】</div>' +
            '<p style="margin-bottom:6px;">新的一岁，继续研究你感兴趣的东西。用它学习、思考、创造，也用它把脑子里那些还没成形的想法，做出来看看。</p>' +
            '<div class="g-code">' +
              '<span class="k">领取方式</span>' +
              '<span class="v">两种，你挑一个</span>' +
            '</div>' +
            '<div style="margin-top:10px;">' +
              '<button class="g-opt" data-gift="1">' +
                '<span class="n">一</span>' +
                '<span class="tx">【写第一种领取方式】</span>' +
              '</button>' +
              '<button class="g-opt" data-gift="2">' +
                '<span class="n">二</span>' +
                '<span class="tx"><b>【写第二种方式】</b></span>' +
              '</button>' +
              '<div class="g-picked" id="giftPicked"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* 礼物盒的开关与两种领取方式（第八站和以前的终章共用同一套） */
  function wireGiftPlus(el) {
    var btn = el.querySelector('#giftBox');
    var pop = el.querySelector('#giftPop');
    if (!btn || !pop) return;
    function openPop() {
      pop.classList.add('open');
      pop.setAttribute('aria-hidden', 'false');
    }
    function closePop() {
      pop.classList.remove('open');
      pop.setAttribute('aria-hidden', 'true');
    }
    btn.addEventListener('click', openPop);
    pop.querySelectorAll('[data-close]').forEach(function (x) {
      x.addEventListener('click', closePop);
    });
    el.querySelectorAll('[data-gift]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.gift === '1') {
          b.classList.add('nope');
          window.setTimeout(function () { b.classList.remove('nope'); }, 700);
          window.TOAST && window.TOAST('【写一句提示】', '');
          return;
        }
        el.querySelectorAll('[data-gift]').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        var pk = el.querySelector('#giftPicked');
        if (pk) pk.textContent = '';
        /* 选项二也走同一个弹窗，不再把字直接贴在页面上 */
        window.TOAST && window.TOAST('你自己充，我给你报销。', '【写一句提示】');
      });
    });
  }

  /* 换 key：旧 key 里存的是我自己试写的两条（一个斜杠 / 你不会看），已经作废并清空 */
  var WISH_KEY = 'planet.ai.wishes.v2';
  (function () {
    try { window.localStorage.removeItem('planet.ai.wishes'); } catch (e) {}
  })();

  function loadWishes() {
    try {
      var raw = window.localStorage.getItem(WISH_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveWishes(arr) {
    try { window.localStorage.setItem(WISH_KEY, JSON.stringify(arr)); } catch (e) {}
  }
  function wishNode(w, i) {
    return '<div class="wish" style="--tilt:' + (((i * 29) % 5) - 2) + 'deg">' +
      '<p>' + w.text + '</p>' +
      '<span class="w-time">' + (w.at || '') + '</span></div>';
  }

  CH.push({
    id: 'ai',
    hdr: '第八站 · TA的 AI 小宇宙',
    scroll: true,
    html: function () {
      var list = loadWishes();
      var wall = list.length
        ? list.map(wishNode).join('')
        : '<p class="wish-empty">这里还空着。写点你接下来想做的事吧。</p>';

      return '' +
        '<div class="wrap narrow">' +
          '<div class="kicker chapter-mark">' +
          '<span class="ch-no">第八章</span>' +
          '<span class="ch-sep">·</span>' +
          '<span class="ch-name">TA 的小宇宙</span>' +
          '<span class="ch-en">STATION 08 · AI UNIVERSE</span>' +
          '</div>' +
          '<h1 class="big">你想用 AI<br><em>来干什么？</em></h1>' +

          /* 这两只小贴图原来左右各一，我说抠图把眼镜片抠黑了，索性撤掉，留给文字 */

          '<div class="card taped" style="margin-top:6px;">' +
            '<div class="kicker">ONE SENTENCE IS ENOUGH</div>' +
            '<p style="margin:6px 0 12px;">写下你接下来想折腾的东西。</p>' +
            '<div class="secret-row">' +
              '<input id="wishInput" placeholder="接下来，我想……" autocomplete="off" aria-label="写下你想用 AI 做的事" maxlength="120">' +
              '<button class="btn primary" id="wishGo">写上去</button>' +
            '</div>' +
            '<div class="small" id="wishMsg" style="min-height:20px;margin-top:8px;color:var(--rose);"></div>' +
          '</div>' +

          '<div class="divider"></div>' +
          '<div class="kicker">03 · THE WISH WALL</div>' +
          '<h2 class="h2" style="margin-bottom:10px;">下一步，想折腾点什么？</h2>' +
          '<p style="margin:0;">写一个想研究的项目、一项挑战、一个想去的地方，' +
          '或者任何突然冒出来的念头。</p>' +
          '<div class="wish-wall" id="wishWall">' + wall + '</div>' +
          '<div class="wish-foot">' +
            '<button type="button" class="wish-add" id="wishAdd">＋ 想写一句？点这里</button>' +
          '</div>' +

          /* YYYY-MM-DD 我：心愿墙下面那张证书撤掉，这一页只留墙和礼物 */
          giftPlusHTML() +

          '<div class="btn-row" style="margin-top:20px;justify-content:space-between;">' +
            '<button class="btn ghost" data-go="eggs">← 回鸡蛋王国</button>' +
            '<button class="btn primary" data-go="map">回星球地图，解锁下一颗 ↑</button>' +
          '</div>' +
        '</div>';
    },
    enter: function (el) {
      var input = el.querySelector('#wishInput');
      var go = el.querySelector('#wishGo');
      var wall = el.querySelector('#wishWall');
      var msg = el.querySelector('#wishMsg');

      function render() {
        var list = loadWishes();
        wall.innerHTML = list.length
          ? list.map(wishNode).join('')
          : '<p class="wish-empty">这里还空着。写点你接下来想做的事吧。</p>';
      }

      function add() {
        var v = (input.value || '').trim();
        if (!v) {
          input.focus();
          input.classList.add('shake');
          window.setTimeout(function () { input.classList.remove('shake'); }, 420);
          msg.style.color = '#C95858';
          msg.textContent = '写一句也行。';
          return;
        }
        var list = loadWishes();
        var d = new Date();
        list.push({
          text: v.replace(/[<>]/g, ''),
          at: d.getFullYear() + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + ('0' + d.getDate()).slice(-2)
        });
        saveWishes(list);
        render();
        input.value = '';
        msg.style.color = '#FFD98E';
        msg.textContent = '【写一句回应】';
        var last = wall.lastElementChild;
        if (last && last.scrollIntoView) {
          try { last.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
        }
      }

      go.addEventListener('click', add);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });

      /* 心愿墙以前只能盯着看，点哪儿都没反应；现在点墙、点「＋」都能直接开始写 */
      function focusInput() {
        if (!input) return;
        try { input.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
        window.setTimeout(function () { try { input.focus(); } catch (e) {} }, 260);
      }
      var addBtn = el.querySelector('#wishAdd');
      if (addBtn) addBtn.addEventListener('click', focusInput);
      if (wall) {
        wall.addEventListener('click', function (e) {
          if (e.target.closest('.wish')) return;
          focusInput();
        });
      }
      if (input) {
        input.addEventListener('focus', function () { input.classList.add('typing'); });
        input.addEventListener('blur', function () { input.classList.remove('typing'); });
      }

      /* 这一站藏着那份礼物 */
      wireGiftPlus(el);
    }
  });

  /* ============================================================
     第九站 · 狐狸（找到它）
     ============================================================ */
  CH.push({
    id: 'fox',
    hdr: '第九站 · 狐狸',
    scroll: true,
    html: function () {
      return '' +
        '<div class="wrap narrow">' +
          '<div class="kicker chapter-mark">' +
          '<span class="ch-no">第七章</span>' +
          '<span class="ch-sep">·</span>' +
          '<span class="ch-name">地理学家</span>' +
          '<span class="ch-en">STATION 09 · THE FOX</span>' +
          '</div>' +
          '<h1 class="big">狐狸<em>藏在</em>这一页里</h1>' +
          '<p class="lead">它躲起来了。找到它，点一下。</p>' +
          '<div class="scene-strip" style="height:clamp(84px,14vh,116px);">' +
            cast(LP(11), { l: '9%', b: '0', h: 'clamp(76px,13vh,104px)', anim: 'enter', rot: '-2deg' }) +
            cast(ART.fox, { r: '13%', b: '0', h: 'clamp(50px,8.6vh,70px)', anim: 'bob-slow' }) +
          '</div>' +

          '<div class="game" style="margin-top:14px;">' +
            '<div class="fox-scene" id="foxScene">' +
              '<span class="small" style="color:var(--ink-l);">草丛里、石头后面，还是星球背面？</span>' +
            '</div>' +
            '<div class="game-msg" id="foxMsg"></div>' +
          '</div>' +

          '<div id="foxWord" style="display:none;margin-top:18px;">' +
            '<div class="card taped">' +
              '<div class="kicker">WHAT THE FOX SAID</div>' +
              '<p style="font-family:var(--hand);font-size:clamp(17px,4.3vw,21px);' +
                'color:var(--rose);line-height:1.9;margin:0 0 12px;">' +
                '「你为你的玫瑰花费的时间，才让你的玫瑰变得那么重要。」</p>' +
              '<p style="font-family:var(--hand);font-size:clamp(17px,4.3vw,21px);' +
                'color:var(--rose);line-height:1.9;margin:0;">' +
                '「真正重要的东西，用眼睛是看不见的。」</p>' +
              '<div class="small" style="margin-top:12px;color:var(--ochre);letter-spacing:.06em;">' +
                '——《小王子》第二十一章</div>' +
            '</div>' +
            '<div class="btn-row" style="margin-top:16px;">' +
              '<button class="btn primary" data-go="cet4">下一站 → 四级挑战</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    },
    enter: function (el) {
      var scene = el.querySelector('#foxScene');
      var msg = el.querySelector('#foxMsg');
      var box = el.querySelector('#foxWord');

      /* 狐狸藏在随机位置 */
      var spots = [
        { l: '10%', b: '12%' }, { l: '60%', b: '18%' }, { l: '36%', t: '14%' }, { l: '74%', b: '42%' }
      ];
      var sp = spots[Math.floor(Math.random() * spots.length)];
      var f = document.createElement('button');
      f.className = 'fox-btn hint-pulse';
      f.setAttribute('aria-label', '点击狐狸');
      f.style.left = sp.l || 'auto'; f.style.right = 'auto';
      f.style.top = sp.t || 'auto'; f.style.bottom = sp.b || 'auto';
      f.innerHTML = FOX;
      scene.appendChild(f);
      f.addEventListener('click', function () {
        f.classList.remove('hint-pulse');
        f.classList.add('found');
        f.setAttribute('aria-label', '狐狸');
        msg.textContent = '抓到你了。这只狐狸就不走了。';
        box.style.display = 'block';
        window.setTimeout(function () {
          try { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
        }, 120);
      });
    }
  });

  /* ============================================================
     第十站 · 四级词汇
     ============================================================ */
  CH.push({
    id: 'cet4',
    hdr: '第十站 · 四级词汇挑战',
    scroll: true,
    html: function () {
      return '' +
        '<div class="wrap narrow">' +
          '<div class="kicker chapter-mark">' +
          '<span class="ch-no">第十章</span>' +
          '<span class="ch-sep">·</span>' +
          '<span class="ch-name">四级词汇挑战</span>' +
          '<span class="ch-en">STATION 10 · CET-4</span>' +
          '</div>' +
          '<h1 class="big">狐狸考你词汇挑战</h1>' +
          '<p class="lead">【写一句小游戏的开场白】</p>' +
          '<div class="scene-strip" style="height:clamp(74px,13vh,98px);">' +
            cast('assets/placeholder/sticker.png', { l: '12%', b: '0', h: 'clamp(78px,13vh,104px)', anim: 'enter' }) +
            cast(ART.fox, { r: '14%', b: '0', h: 'clamp(56px,9.5vh,76px)', anim: 'enter' }) +
          '</div>' +
          '<div id="cetPanel" style="margin-top:16px;"></div>' +
          '<div class="btn-row" style="margin-top:20px;justify-content:space-between;">' +
            '<button class="btn ghost" data-go="fox">← 回狐狸</button>' +
            '<button class="btn primary" data-go="map">回星球地图，解锁终章 ↑</button>' +
          '</div>' +
        '</div>';
    },
    enter: function (el) {
      if (window.CetQuiz) window.CetQuiz(el.querySelector('#cetPanel'));
    }
  });

  /* ============================================================
     终章
     ============================================================ */
  CH.push({
    id: 'finale',
    hdr: '终章 · 写给我的小王子',
    scroll: true,
    html: function () {
      var paras = (window.LETTER || []).map(function (t) { return '<p>' + t + '</p>'; }).join('');
      return '' +
        '<div class="wrap">' +
          '<div class="kicker chapter-mark">' +
          '<span class="ch-no">第八章</span>' +
          '<span class="ch-sep">·</span>' +
          '<span class="ch-name">地球</span>' +
          '<span class="ch-en">FINALE</span>' +
          '</div>' +
          '<div class="rose-stage" id="roseStage" role="button" tabindex="0" aria-label="点开这朵玫瑰，读那封信">' +
            ROSE +
          '</div>' +
          '<p class="quote" style="text-align:center;margin:6px 0 0;">' +
            '「倘若一个人爱上一朵花，亿万繁星里只开着这一朵，那么仰望星空时，就足够感到幸福。」' +
          '</p>' +

          '<div id="letterBox" style="display:none;margin-top:16px;">' +
            '<div class="letter" id="letterCard">' +
              '<div class="letter-head">写给我的小王子</div>' +
              '<div class="letter-body" id="letterBody">' + paras + '</div>' +
              '<div class="sign">【署名 · 写于生日前】</div>' +
            '</div>' +
          '</div>' +

          '<div style="display:flex;justify-content:center;margin:14px 0 4px;">' +
            '<button class="btn rose" id="roseBtn">把信给我</button>' +
          '</div>' +

          /* YYYY-MM-DD 我：录音入口整幕删掉 */

          '<h2 class="h2" style="margin-top:20px;">礼物二 · 一封信</h2>' +

          '<div class="lp-finale-end">' +
            '<p class="lp-end-kicker">【TA，生日快乐】</p>' +
            '<div class="lp-dome">' + ROSE + '<span class="lp-dome-glow" aria-hidden="true"></span></div>' +
            '<p class="lp-end-quote">【写一句你喜欢的书摘】</p>' +
            '<div class="lp-end-wish">' +
              '<p>【写一句祝福】</p>' +
              '<p>【写一句祝福】</p>' +
              '<p>【写一句祝福】</p>' +
            '</div>' +
            '<p class="lp-end-sign">—— 送给最爱的人</p>' +
            '<div class="lp-end-mark">【星球名】 ✦ 完</div>' +
          '</div>' +

          '<div class="btn-row" style="justify-content:center;margin-top:20px;">' +
            '<button class="btn primary" data-go="map">再去星球上逛逛</button>' +
          '</div>' +
        '</div>';
    },
    enter: function (el) {
      var box = el.querySelector('#letterBox');
      function openLetter() {
        /* 只把信摊开，不做任何跳转——让他自己往下滑 */
        if (box.style.display === 'block') return;
        box.style.display = 'block';
        var rb = el.querySelector('#roseBtn');
        if (rb) rb.style.display = 'none';
        /* 看信的时候，换成《陪你度过漫长岁月》，并且把音乐轻轻退到后面 */
        if (window.BGM && window.BGM.swapTo) {
          try { window.BGM.swapTo('letter'); window.BGM.read(true); } catch (e) {}
        }
      }
      el.querySelector('#roseBtn').addEventListener('click', openLetter);
      var stageRose = el.querySelector('#roseStage');
      if (stageRose) {
        stageRose.addEventListener('click', openLetter);
        stageRose.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLetter(); }
        });
      }
      /* 先把信摊开（页面高度一次定好），但视口死死钉在最上面：
         他先看到玫瑰和标题，然后才自己慢慢往下走。
         地球版（window.__EARTH）不自动摊开、不自动下推——
         这封信在照片和狐狸后面，让他自己滑到那儿，亲手点开。 */
      if (!window.__EARTH) openLetter();
      el.style.scrollBehavior = 'auto';   /* 慢慢推的时候要直接定位，不然一顿一顿 */
      el.style.overflowAnchor = 'none';   /* 别让浏览器自己改滚动位置 */

      var stopped = false, iv = null;

      function stop() {
        if (stopped) return;
        stopped = true;
        if (iv) { clearInterval(iv); iv = null; }
        el.style.scrollBehavior = '';
        el.style.overflowAnchor = '';
      }
      /* 他只要动一下——滚轮、手指、鼠标、方向键——就交给他自己 */
      ['wheel', 'touchstart', 'pointerdown', 'mousemove', 'keydown'].forEach(function (t) {
        el.addEventListener(t, stop, { passive: true });
      });

      /* 头一秒半先钉住顶部：他一定先看到玫瑰和那句标题。
         地球版不做这件事——那儿的主角是照片，不是信。 */
      var held = 0;
      if (!window.__EARTH) (function hold() {
        if (stopped) return;
        if (held < 12) {
          held++;
          if (el.scrollTop !== 0) el.scrollTop = 0;
          window.setTimeout(hold, 125);      /* 不用 rAF：后台标签里 rAF 可能不跑 */
          return;
        }
        startAuto();
      })();

      function startAuto() {
        if (stopped) return;
        if (!el.classList.contains('on')) return;
        el.scrollTop = 0;

        var letter = el.querySelector('#letterCard');
        var last = performance.now();

        /* 目标：信的末尾就停，后面的声音和结语留给他自己往下走 */
        function calTarget() {
          var max = el.scrollHeight - el.clientHeight;
          if (!letter) return max;
          var r = letter.getBoundingClientRect();
          var top = el.getBoundingClientRect().top;
          var want = el.scrollTop + (r.bottom - top) - el.clientHeight + 56;
          return Math.max(0, Math.min(max, want));
        }

        var dist = calTarget();
        if (dist <= 12) return;                    /* 一屏放得下，就不用滚 */
        /* 按人慢慢读的速度走：约 12px/秒（一行停留两秒多），不催他 */
        var dur = Math.max(200, Math.min(600, dist / 12));
        var speed = dist / dur;

        /* scrollTop 回读会被取整，每帧只加不到 1px 会被抹成 0、永远原地不动，
           所以位置自己用浮点数记着，算好了再一次性写进去 */
        var pos = 0;

        iv = setInterval(function () {
          if (stopped) return;
          if (!el.classList.contains('on')) { stop(); return; }   /* 人走了就停 */
          var now = performance.now();
          var dt = Math.min(80, Math.max(8, now - last)) / 1000;
          last = now;
          pos += speed * dt;
          var dest = calTarget();
          if (pos >= dest - 1) { el.scrollTop = dest; stop(); return; }
          el.scrollTop = pos;
        }, 16);
      }

      /* YYYY-MM-DD 我：录音入口整块删掉，下面只留礼物绑定。 */

      var gbox = el.querySelector('#giftBox');
      var gpop = el.querySelector('#giftPop');
      if (gbox && gpop) {
        gbox.addEventListener('click', function () {
          gpop.classList.add('open');
          gpop.setAttribute('aria-hidden', 'false');
        });
        gpop.querySelectorAll('[data-close]').forEach(function (c) {
          c.addEventListener('click', function () {
            gpop.classList.remove('open');
            gpop.setAttribute('aria-hidden', 'true');
          });
        });
      }

    }
  });


  /* ============================================================
     YYYY-MM-DD · 八颗星球重组
     ------------------------------------------------------------
     前面那十二个页面一个字都没动，在这里把它们收拢成八颗星球：

       ① 那天的世界        news         （原样）
       ② 【家乡】，出发的地方  home    （原样）
       ③ 相遇之城            meet         （原样）
       ④ 点灯人的星球      hotspring + gym
       ⑧ TA的小星球      eggs + ai
       ⑦ 第一次远行        travel     （原样）
       ⑥ 狐狸的星球        fox + cet4
       ⑤ 地球 · 沙漠       album + finale（照片 / 狐狸彩蛋 / 信 / 礼物）

     走法：1 → 2 → 3 → 4 → 8 → 7 → 6 → 5。
     编号就是导航页上那颗星星的编号，所以第二行走起来是 8、7、6、5，
     一路倒着回到最右边那颗——那里是地球，是故事落地的地方。
     ============================================================ */
  var CHBY = {};
  CH.forEach(function (c) { CHBY[c.id] = c; });

  /* 原来的 html / enter 先留一份：等下要把它们当"段"重新拼 */
  var OLD = {};
  Object.keys(CHBY).forEach(function (id) {
    OLD[id] = { html: CHBY[id].html, enter: CHBY[id].enter };
  });

  /* 这四个不再是独立页面，变成某颗星球里的一段 */
  var SEG = {};
  ['album', 'gym', 'ai', 'cet4'].forEach(function (id) {
    if (!CHBY[id]) return;
    SEG[id] = OLD[id];
    CH.splice(CH.indexOf(CHBY[id]), 1);
    delete CHBY[id];
  });

  function segHTML(id) {
    var s = SEG[id] || OLD[id];
    if (!s || typeof s.html !== 'function') return '';
    return s.html();
  }
  function segEnter(id, el) {
    var s = SEG[id] || OLD[id];
    if (s && typeof s.enter === 'function') {
      try { s.enter(el); } catch (e) { console.error('[seg] ' + id, e); }
    }
  }

  /* 把一段页面收拾成"可以被拼进来"的样子 */
  function segBody(id, dropHead) {
    var h = segHTML(id);
    h = h.replace(/^\s*<div class="wrap[^"]*">/, '');     /* 外壳去掉，并进星球的 wrap */
    h = h.replace(/<\/div>\s*$/, '');
    h = h.replace(/<div class="kicker chapter-mark">[\s\S]*?<\/div>/, '');  /* 段自己的章头 */
    h = h.replace(/<div class="btn-row"[^>]*>[\s\S]*?<\/div>/g, function (m) {
      return /data-go=/.test(m) ? '' : m;                 /* 段自己的"下一站" */
    });
    /* 第一段的大标题/导语已经由这颗星球自己的 head() 写了，删掉避免重复 */
    if (dropHead) h = h.replace(/<h1 class="big">[\s\S]*?<\/h1>\s*(?:<p class="lead">[\s\S]*?<\/p>)?/, '');
    /* 一颗星球只有一个 h1，后面几段的大标题都降成小节 */
    h = h.replace(/<h1 class="big">/g, '<h2 class="big sub">').replace(/<\/h1>/g, '</h2>');
    return h;
  }

  /* 按 class 标记整块挖掉一个 div（自己数层级，比正则可靠）。
     先找到标记所在的开始标签，再往下数 <div>/</div>，配平了就整段切走。 */
  function cutBlock(html, token) {
    var i = html.indexOf(token);
    if (i < 0) return html;
    var open = html.lastIndexOf('<', i);
    if (open < 0) return html;
    var re = /<\/?div\b[^>]*>/g;
    re.lastIndex = open;
    var depth = 0, m, end = -1;
    while ((m = re.exec(html))) {
      if (m[0].charAt(1) === '/') {
        depth--;
        if (depth === 0) { end = m.index + m[0].length; break; }
      } else {
        depth++;
      }
    }
    if (end < 0) return html;
    return html.slice(0, open) + html.slice(end);
  }

  function kicker(o) {
    return '<div class="kicker chapter-mark">' +
      '<span class="ch-no">' + o.no + '</span>' +
      '<span class="ch-sep">·</span>' +
      '<span class="ch-name">' + o.name + '</span>' +
      '<span class="ch-en">' + o.en + '</span>' +
    '</div>';
  }
  /* YYYY-MM-DD 我：每站角标下面都要跟一句跟原著相关的话，
     用的就是星球导航页里每颗星球下面那句，八站一致。 */
  var HEAD_QUOTE = {
    '第 一 站': '他的小行星 B-612 还没有一栋房子大，有三座火山、一朵骄傲的玫瑰，和必须天天拔掉的猴面包树。',
    '第 二 站': '这颗星球上只住着一位国王。他没有臣民，却认真地审判每一只老鼠、每一朵花。',
    '第 三 站': '爱虚荣的人住在一颗只容得下他一个人的小星球。他只要人鼓掌，你一拍，他就脱帽还礼，永远嫌掌声不够。',
    '第 四 站': '酒鬼坐在那里，一言不发地喝酒。问他为什么，他说：为了忘掉。忘掉什么？忘掉自己喝酒的羞耻。',
    '第 五 站': '商人整天低头数星星，说满天的星都是他的。他忙着算账、把数字写进本子，从没抬头看过一眼夜空。',
    '第 六 站': '点灯人住在一颗越转越快的星球上。他每分钟都要点一次灯、熄一次灯，从不曾停下来歇一口气。',
    '第 七 站': '地理学家坐在书桌前，记下探险家带回来的山与河。他自己从不出门，却最清楚哪颗星球值得一去。',
    '第 八 站': '地球是颗很大的行星。上面有一百一十个国王、七千个地理学家、九十万商人、七百五十万酒鬼、三亿多爱虚荣的人——还有一位小王子。'
  };
  function quoteLine(no) {
    return HEAD_QUOTE[no] ? '<p class="ch-quote">' + HEAD_QUOTE[no] + '</p>' : '';
  }
  function head(o) {
    return kicker(o) + quoteLine(o.no) +
      '<h1 class="big">' + o.title + '</h1>' +
      (o.lead ? '<p class="lead">' + o.lead + '</p>' : '');
  }
  function bridge(t, sub) {
    return '<div class="planet-bridge">' +
      '<span class="pb-dot" aria-hidden="true">✦</span>' +
      '<span class="pb-t">' + t + '</span>' +
      (sub ? '<span class="pb-s">' + sub + '</span>' : '') +
    '</div>';
  }
  /* 一颗星球走完，返回统一用顶部「星球地图」那一颗按钮（每页只此一个返回）。
     向前走用右下角的「下一颗 →」箭头。这里不再插入内页返回按钮。 */
  function tail() {
    /* 终章页尾：整场旅行看完，给一个明确的出口（全站只此一个「回星球地图」按钮）。
       YYYY-MM-DD 修：以前这里返回空字符串，滚到最底下就没有去处了。 */
    return '<div class="btn-row tail-back">' +
      '<button class="btn primary" data-go="map">↑ 回星球地图</button>' +
      '<div class="tail-back-sub">八站都走完了。想再看哪一颗，随时回去。</div>' +
    '</div>';
  }

  /* ---------- 站与站之间的衔接语 ----------
     YYYY-MM-DD 我：八站要真的有前后关系，不能各说各的。
     所以每站末尾都留一句「下一站：××」+ 两句过渡，把故事串起来。
     这里只出文字，不插按钮——导航仍交给顶部地图和右下角箭头。 */
  function nextHint(no, name, sub) {
    return '<div class="planet-next">' +
      '<span class="pn-tag">下一站 · ' + no + '</span>' +
      '<span class="pn-name">' + name + '</span>' +
      (sub ? '<span class="pn-sub">' + sub + '</span>' : '') +
    '</div>';
  }

  /* 点狐狸 / 点 B612：整页压下去，整屏只说一句话
     cls：可选，给整屏那一层加个类（第四颗星球那颗「看不见的星」用 egg-eye） */
  /* YYYY-MM-DD 修：我反馈「点狐狸彩蛋直接全屏黑屏」。
     根因是终章底部那块全屏夜空（.sky-stage.full，黑底 #04070f）压在引文层上，
     加上原来 .quote-full 只给 z-index:920、又是一整片近纯黑背景，看不到字。
     现在：引文层提到绝对顶层 + 做成一张浮起的暖金卡片 + 打开时让夜空先让位，
     并补一个明显的关闭按钮和 ESC 键，避免看起来像卡死。 */
  window.FULL_QUOTE = function (text, who, cls) {
    /* 一次只留一层，连点不会叠出好几层黑幕 */
    var prev = document.querySelector('.quote-full');
    if (prev) {
      if (prev.__qfKey) document.removeEventListener('keydown', prev.__qfKey);
      if (prev.parentNode) prev.parentNode.removeChild(prev);
    }

    var ov = document.createElement('div');
    ov.className = 'quote-full' + (cls ? ' ' + cls : '');
    ov.innerHTML =
      '<div class="qf-in">' +
        '<button type="button" class="qf-close" aria-label="关闭">✕</button>' +
        (who ? '<div class="qf-who">' + who + '</div>' : '') +
        '<p class="qf-text">' + text + '</p>' +
        '<div class="qf-hint">点一下，回去</div>' +
      '</div>';
    document.body.appendChild(ov);
    document.body.classList.add('quote-open');   /* 让全屏夜空暂时隐身 */
    var stage = document.getElementById('stage');
    if (stage) stage.classList.add('pressed');
    void ov.offsetWidth;          /* 先让浏览器记住初始状态，过渡才会真的跑起来 */
    ov.classList.add('on');

    function close() {
      if (!ov.parentNode) return;   /* 已被后一次点击替换的旧层，别动新层状态 */
      ov.classList.remove('on');
      document.body.classList.remove('quote-open');
      if (stage) stage.classList.remove('pressed');
      document.removeEventListener('keydown', onKey);
      window.setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 460);
    }
    function onKey(e) { if (e.key === 'Escape' || e.keyCode === 27) close(); }
    ov.__qfKey = onKey;
    document.addEventListener('keydown', onKey);
    ov.addEventListener('click', close);
  };

  /* ---------- 彩蛋贴纸：第一章 B-612 那颗小星球，点一下整屏只说一句话 ----------
     YYYY-MM-DD 我：终章那块大狐狸彩蛋（含那条点一下的提示）整块删掉，
     狐狸只留页面角落那一只，点它弹出一句悄悄话。 */
  var EGG_Q = {
    planet: {
      who: 'B-612',
      t: '「我住的那颗小行星很小，只有一朵玫瑰、三座火山，和一个每天要看四十三次日落的人。」'
    }
  };
  function eggHTML(k, side, pct) {
    var q = EGG_Q[k];
    var pos = (side === 'right') ? ('right:' + pct + '%;bottom:0;') : ('left:' + pct + '%;bottom:0;');
    return '<div class="scene-strip q-castrow egg-row" style="height:clamp(84px,14vh,116px);">' +
      '<button type="button" class="cast-hit" data-quote="' + k + '" style="' + pos + '" ' +
        'aria-label="' + (q ? q.who : '') + '有话说">' +
        '<img src="' + ART.planet + '" alt="">' +
      '</button>' +
    '</div>';
  }
  window.BIND_EGG = function (el) {
    el.querySelectorAll('[data-quote]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var q = EGG_Q[b.dataset.quote];
        if (q) window.FULL_QUOTE(q.t, q.who);
      });
    });
  };

  /* ---------- 第四颗星球那颗「看不见的星」（彩蛋） ----------
     「真正重要的东西，用眼睛是看不见的」——所以入口做成一颗几乎看不见的星。
     点它：整屏浮出这句话；找到过一次就记住（planet_eye_egg_v1），星常亮。 */
  var EYE_KEY = 'planet_eye_egg_v1';
  window.bindEyeEgg = function (el) {
    var b = el.querySelector('#eyeEgg');
    if (!b) return;
    try { if (window.localStorage.getItem(EYE_KEY)) b.classList.add('found'); } catch (e) {}
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      b.classList.add('burst');
      window.setTimeout(function () { b.classList.remove('burst'); }, 780);
      window.setTimeout(function () {
        b.classList.add('found');
        try { window.localStorage.setItem(EYE_KEY, '1'); } catch (err) {}
        window.FULL_QUOTE(
          '「真正重要的东西，用眼睛是看不见的。」' +
          '<span class="qf-sub">—— 所以他把东西做出来给你看。</span>',
          'A THING YOU CANNOT SEE',
          'egg-eye'
        );
      }, 200);
    });
  };

  /* ---------- ① 那天的世界 ---------- */
  if (CHBY.news) {
    var oNews = OLD.news.html;
    var oNewsEnter = OLD.news.enter;   /* ← 原来填报纸的那个 enter（宇宙日报、两条小稿、本报头条） */
    CHBY.news.html = function () {
      return oNews()
        .replace(/<div class="kicker chapter-mark">[\s\S]*?<\/div>/,
          kicker({ no: '第 一 站', name: 'B-612 星球', en: 'PLANET 01 · BIRTHDAY' }) + quoteLine('第 一 站'))
        .replace(/<h1 class="big">[\s\S]*?<\/h1>/,
          '<h1 class="big">你的故事，<em>从这里开始</em>。</h1>')
        .replace(/<p class="lead">[\s\S]*?<\/p>/,
          '<p class="lead">【写写 TA 出生的那天和那个地方】' +
          '那天世界照常运转，报纸照常出版。' +
          '只是对我来说，这一期最重要的新闻，是一个叫TA的小朋友出生了。</p>')
        .replace(/<div class="btn-row"[^>]*>[\s\S]*?<\/div>/,
          nextHint('第二站', '国王的星球', '') +
          eggHTML('planet', 'left', 9));
    };
    CHBY.news.enter = function (el) {
      /* YYYY-MM-DD 22:4x 修：这一层以前把原 enter 整个覆盖掉了，
         报纸就只剩一张空白纸 —— 先跑原来那个（把《宇宙日报》印上去），再挂彩蛋 */
      if (typeof oNewsEnter === 'function') {
        try { oNewsEnter(el); } catch (e) { console.error('[news enter]', e); }
      }
      window.BIND_EGG(el);
    };
  }

  /* ---------- ② 【家乡】，出发的地方（两段：档案页 / 清晨） ---------- */
  if (CHBY.birth) {
    CHBY.birth.html = function () {
      return '<div class="wrap">' +
        head({
          no: '第 二 站', name: '国王的星球', en: 'PLANET 02 · THE KING',
          title: '在遇见我之前，<em>你也有自己的故事</em>'
        }) +
        /* YYYY-MM-DD：删掉原三段引导文字，把 GROWING LOG 从 02 分页挪到页面最上面 */
        '<div class="card taped planet-link" style="margin-top:12px;">' +
          '<div class="kicker">UNIVERSE’S GROWING LOG</div>' +
          '<p style="margin:8px 0 0;">从【家乡】到【相遇之城】，是一段关于长大和出发的路。' +
          '【在这里写一段 TA 学生时代的样子：那时候每天怎么过，有什么习惯。】</p>' +
        '</div>' +
        segWrap(
          [{ k: 'habit', t: '01 使用说明书' }, { k: 'grow', t: '02 学生时代的清晨' }],
          [
            {
              k: 'habit', h:
              '<div class="use-card">' +
                '<div class="kicker">UNIVERSE’S INSTRUCTION</div>' +
                '<h3 class="h3" style="margin-bottom:2px;">【TA 的使用说明书】</h3>' +
                '<p class="small" style="margin:0 0 8px;">产品名称：TA　出厂年份：【年份】　产地：【家乡】　运行模式：独立运行</p>' +
                '<ul class="use-list">' +
                  '<li><span class="num">1</span><span><b>【特点一】</b></span></li>' +
                  '<li><span class="num">2</span><span><b>【特点二】</b></span></li>' +
                  '<li><span class="num">3</span><span><b>【特点三】</b></span></li>' +
                  '<li><span class="num">4</span><span><b>【特点四】</b></span></li>' +
                  '<li><span class="num">5</span><span><b>【特点五】</b></span></li>' +
                  '<li><span class="num">6</span><span><b>【特点六】</b></span></li>' +
                '</ul>' +
                '<p class="small" style="margin:10px 0 0;">续航：【写写 TA 做起喜欢的事能坚持多久】</p>' +
                '<p class="quote" style="margin:8px 0 0;">温馨提示：【写一句只有你们懂的小提醒】</p>' +
              '</div>'
            },
            {
              k: 'grow', h:
              '<h2 class="big sub">【学生时代的那些清晨】</h2>' +
              '<p>【写写 TA 那时候几点起床、出门时路上是什么样。】</p>' +
              '<p>【写写那时候的教室、操场，或者一天里最固定的那件事。】</p>' +
              '<p>后来 TA 离开【家乡】，去了【相遇之城】。但有些习惯好像留了下来——' +
              '【写写 TA 身上留到现在的那个习惯。】</p>'
            }
          ]
        ) +
        nextHint('第三站', '爱虚荣的人',
          '你的人生原本有自己的轨道。<br>' +
          '直到某一天，在【城市】的【某个地方】，我们的轨道碰了一下。' +
          '当时谁也没想到，这一下还挺有后续。') +
      '</div>';
    };
    CHBY.birth.enter = function (el) { window.SEG_BIND(el); };
  }

  /* ---------- 小节切换：一屏一页，点标签换内容，不用往下拉 ---------- */
  function segWrap(tabs, panes) {
    var t = tabs.map(function (o, i) {
      return '<button class="seg-tab' + (i === 0 ? ' on' : '') + '" data-seg="' + o.k + '">' + o.t + '</button>';
    }).join('');
    var p = panes.map(function (o, i) {
      return '<div class="seg-pane' + (i === 0 ? ' on' : '') + '" data-pane="' + o.k + '">' + o.h + '</div>';
    }).join('');
    return '<div class="seg-tabs">' + t + '</div>' + p;
  }

  /* 每颗星球的 enter 里调用一次：绑切换、并回报"每一节都看过了" */
  window.SEG_BIND = function (root, onChange) {
    var tabs = root.querySelectorAll('.seg-tab');
    if (!tabs.length) { if (window.__SEG_DONE) window.__SEG_DONE(); return; }
    var seen = {};
    var total = tabs.length;
    function open(k) {
      root.querySelectorAll('.seg-tab').forEach(function (x) {
        x.classList.toggle('on', x.dataset.seg === k);
      });
      root.querySelectorAll('.seg-pane').forEach(function (x) {
        x.classList.toggle('on', x.dataset.pane === k);
      });
      seen[k] = true;
      root.scrollTop = 0;
      if (onChange) { try { onChange(k); } catch (e) {} }
      if (Object.keys(seen).length >= total && window.__SEG_DONE) window.__SEG_DONE();
    }
    tabs.forEach(function (b) {
      b.addEventListener('click', function () { open(b.dataset.seg); });
    });
    seen[tabs[0].dataset.seg] = true;
    if (total === 1 && window.__SEG_DONE) window.__SEG_DONE();
  };

  /* ---------- ③ 相遇星球 · 把我们的开头拍成一部微型电影 ----------
     YYYY-MM-DD 改：原来四个标签页改成电影时间线。
     开场一句「OUR STORY · EPISODE 01《我们的故事》」，点「播放这一天 →」，
     四个分镜依次自动出现；第二个分镜时钟从 00:00 跳到 07:29 再弹出文件名；
     最后一个分镜照片先模糊后变清晰，收在 You are my destiny。 */
  if (CHBY.meet) {
    CHBY.meet.html = function () {
      function shot(f, cap) {
        return '<figure class="film-shot">' +
          '<img src="assets/placeholder/photo-' + f + '.webp" alt="' + cap + '">' +
          '<figcaption class="small">' + cap + '</figcaption>' +
        '</figure>';
      }

      var open =
        '<div class="film-open">' +
          '<div class="fo-k">OUR STORY · EPISODE 01</div>' +
          '<div class="fo-title">《我们的故事》</div>' +
          '<div class="fo-date">【日期】</div>' +
          '<button class="btn primary" id="filmPlay">播放这一天 →</button>' +
          '<div class="fo-hint">四个分镜，大概半分钟。</div>' +
        '</div>';

      var scenes = [
        '<div class="film-scene" data-sc="0">' +
          '<div class="fm-k">分镜 01 · 遇见 · 中午</div>' +
          shot('p01', '【日期】 第一次认识') +
          '<p class="fm-line">【写写那天你们怎么坐到了一起】</p>' +
          '<p class="fm-line">【写一句 TA 当时说的话】</p>' +
          '<p class="fm-quote">【写下你当时的反应】</p>' +
        '</div>',

        '<div class="film-scene dark" data-sc="2">' +
          '<div class="fm-k">分镜 03 · 深夜 → 清晨</div>' +
          '<div class="fm-clock-wrap">' +
            '<div class="fm-clock">00:00</div>' +
            '<div class="fm-clock-note">【那天电脑在半夜关了机】</div>' +
          '</div>' +
          '<div class="fm-msg">' +
            '<div class="fm-file">【TA 发来的文件】</div>' +
            '<div class="fm-file-note">【清晨 · 文件已送达】</div>' +
          '</div>' +
          '<p class="fm-line">【写一句你当时说的话】</p>' +
          '<p class="fm-quote">【现在想想，那时 TA 就挺靠谱的。】</p>' +
        '</div>',

        '<div class="film-scene" data-sc="3">' +
          '<div class="fm-k">分镜 04 · 一次偶然碰上的小事</div>' +
          shot('p03', '【照片说明】') +
          '<p class="fm-line">【写写那天为什么会凑到一起：什么场合、都有谁。】</p>' +
          '<p class="fm-line">【写写 TA 当时做的一件小事。】</p>' +
          '<p class="fm-line">【写写旁边的人说了什么，你怎么接的。】</p>' +
          '<p class="fm-quote">【写一句你当时嘴硬的话。】</p>' +
          '<p class="fm-line">【写写现在回头再看，那件事意味着什么。】</p>' +
          '<p class="fm-line">【写一句当时没看出来的伏笔。】</p>' +
        '</div>',

        '<div class="film-scene" data-sc="4">' +
          '<div class="fm-k">分镜 05 · 那天傍晚</div>' +
          shot('p05', '确定在一起那一天，【地点】') +
          '<p class="fm-line">【那天 TA 在忙，我去找 TA。】</p>' +
          '<p class="fm-line">【两个人看着手机，一点一点靠近。】</p>' +
          '<p class="fm-line">【明明还有一段距离，我一抬头——】</p>' +
          '<p class="fm-line big">【TA 朝我跑来，是心动的感觉～】</p>' +
        '</div>'
      ];

      var ending =
        '<div class="film-end" id="filmEnd">' +
          '<div class="fe-pause">……</div>' +
          '<div class="fe-destiny">You are my destiny</div>' +
          '<div class="fe-sub">【写一件回去路上的小事】</div>' +
        '</div>';

      /* 这一段是「那天下午的小影片」卡片：放一段你自己拍的视频（或一张封面图），
         独立成卡，不参与分镜的淡入与自动滚动，可随时单独播放。 */
      function clipUrl(f) {
        var m = (location.search || '').match(/sharecode=([^&]+)/);
        return f + (m ? '?sharecode=' + m[1] + '&v=2055' : '?v=2055');
      }
      var clipCard =
        '<div class="promo-clip">' +
          '<div class="pc-k">THAT AFTERNOON · 【日期】</div>' +
          '<div class="pc-title">【那天下午的一段小影片】</div>' +
          '<p class="pc-note">【写一段那天下午的小故事】</p>' +
          '<img class="promo-still" src="' + clipUrl('assets/placeholder/photo.png') + '" alt="在这里放你的视频封面">' +
          '<div class="pc-cap">【片段 · 那天下午】</div>' +
        '</div>';

      /* YYYY-MM-DD 我补：【那条路】那天去接他路上买的一张彩票。
         正片讲「他跑过来」，这张票放在片尾，作为事后才说出口的一句 P.S.。 */
      var lotteryCard =
        '<div class="lottery-card">' +
          '<div class="lc-k">P.S. · 那天还有一件事</div>' +
          '<div class="lc-ticket">' +
            '<div class="lc-tk-k">LUCKY TICKET · 【日期】</div>' +
            '<p class="lc-line">【写一件那天随手做的小事】</p>' +
            '<p class="lc-say">【一句当时说的话】</p>' +
            '<div class="lc-tear"></div>' +
            '<div class="lc-result">【写写当时的结果】</div>' +
          '</div>' +
          '<p class="lc-after">但其实我想说的是——那天能解开误会、找到彼此，' +
            '就已经是最大的幸运了。</p>' +
        '</div>';

      return '<div class="wrap">' +
        head({
          no: '第 三 站', name: '爱虚荣的人', en: 'PLANET 03 · THE VAIN MAN',
          title: '【某个普通的日子】，<em>坐出了后来的故事。</em>',
          lead: '【写写那天的时间和地点：为什么会在那儿，身边都有谁。】' +
                '【写一个小细节，比如你当时正在做什么、心里在想什么。】'
        }) +
        '<div class="film" id="film">' +
          open +
          '<div class="film-roll">' + scenes[0] + clipCard + scenes.slice(1).join('') + '</div>' +
          ending +
        '</div>' +
        lotteryCard +
        nextHint('第四站', '酒鬼',
          '认识一个人是一回事。和这个人一起出门、一起面对计划之外的事情，又是另一回事。') +
      '</div>';
    };

    CHBY.meet.enter = function (el) {
      var film = el.querySelector('#film');
      var btn  = el.querySelector('#filmPlay');
      var end  = el.querySelector('#filmEnd');
      var scs  = [].slice.call(el.querySelectorAll('.film-scene'));
      var playing = false;

      function fmtClock(m) {
        var h = Math.floor(m / 60), mm = m % 60;
        return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm;
      }

      /* 00:00 一路跳到 07:29，跳完弹出那个文件名 */
      function tickClock(sc) {
        var c = sc.querySelector('.fm-clock');
        var msg = sc.querySelector('.fm-msg');
        if (!c) return;
        var t0 = 0, dur = 2400, done = false;
        function finish() {
          if (done) return;
          done = true;
          c.textContent = '07:29';
          c.classList.add('done');
          if (msg) msg.classList.add('on');
        }
        function step(ts) {
          if (!t0) t0 = ts;
          var p = Math.min(1, (ts - t0) / dur);
          c.textContent = fmtClock(Math.round(449 * Math.pow(p, 0.8)));
          if (p < 1) requestAnimationFrame(step); else finish();
        }
        requestAnimationFrame(step);
        setTimeout(finish, 3200);          /* 某些环境 rAF 不跑，兜底直接落定 */
      }

      /* 放映节奏（YYYY-MM-DD 改）
         我：6.5s 一个分镜太慢，而且走到宣传片那一步还得自己点播放。
         现在：分镜间隔 3.5s；滚到宣传片立刻自动播放，播完 0.3s 就接着放下一幕；
         视频播放期间整条放映不淡入、不滚动；暂停/缓冲也有 13s 兜底，不会卡死；
         片尾只淡入、不再抢滚动条，慢慢往下滑就是彩票彩蛋。 */
      function play() {
        if (playing || !film) return;
        playing = true;
        film.classList.add('playing');
        if (btn) { btn.classList.add('done'); btn.textContent = '正在放映……'; }

        var roll  = el.querySelector('.film-roll');
        var clip  = el.querySelector('#promoClip');
        var steps = roll
          ? [].slice.call(roll.children).filter(function (n) {
              return n.classList.contains('film-scene') || n.classList.contains('promo-clip');
            })
          : scs;

        function go(node) {
          try { node.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
        }
        function startClip() {
          if (!clip) return;
          try { clip.currentTime = 0; } catch (e) {}
          var pr = clip.play();
          if (pr && pr.catch) pr.catch(function () {
            /* 带声音的自动播放被浏览器拦了：先静音把画面放起来，音量交给播放器按钮 */
            try {
              clip.muted = true;
              var p2 = clip.play();
              if (p2 && p2.catch) p2.catch(function () {});
              var cap = el.querySelector('.pc-cap');
              if (cap && !el.querySelector('.pc-sound')) {
                var tip = document.createElement('div');
                tip.className = 'pc-sound';
                tip.style.cssText = 'margin-top:6px;text-align:center;font-size:12px;color:rgba(255,217,142,.85);';
                tip.textContent = '没听到声音的话，点一下播放器右下角的音量。';
                cap.appendChild(tip);
              }
            } catch (e) {}
          });
        }

        var i = 0;
        function next() {
          if (i >= steps.length) {
            if (end) end.classList.add('on');
            if (window.__SEG_DONE) { try { window.__SEG_DONE(); } catch (e) {} }
            if (btn) btn.textContent = '放映完了 · 可以慢慢回看';
            return;
          }

          var node = steps[i++];
          if (node.classList.contains('promo-clip')) {
            go(clip || node);                /* 滚到视频本体，别让长卡片把播放器挤出屏幕 */
            if (!clip) { setTimeout(next, 1200); return; }

            var guard = 0, advanced = false;
            function advance() {
              if (advanced) return;
              advanced = true;
              clip.removeEventListener('ended', advance);
              clearTimeout(guard);
              setTimeout(next, 300);          /* 让最后一帧停一下再走 */
            }
            guard = setTimeout(advance, 13000);  /* 暂停、拖动、缓冲失败也不会让放映停死 */
            clip.addEventListener('ended', advance);
            startClip();
            return;
          }
          go(node);
          node.classList.add('on');
          if (node.querySelector('.fm-clock')) tickClock(node);
          setTimeout(next, 3500);
        }
        setTimeout(next, 400);
      }

      if (btn) btn.addEventListener('click', play);
      /* 这一站没有标签页了，SEG_BIND 会直接回报「这一节看过了」 */
      window.SEG_BIND(el);

      /* 播宣传片时把背景音乐让一让，暂停/播完再恢复原本在播的那条 */
      var clip = el.querySelector('#promoClip');
      if (clip) {
        /* YYYY-MM-DD 我：宣传片片段的音量降为原来的一半（默认 1 -> 0.5） */
        try { clip.volume = 0.5; } catch (e) {}
        var bgms = [document.getElementById('bgm'), document.getElementById('bgm2')];
        var wasOn = [];
        clip.addEventListener('play', function () {
          bgms.forEach(function (a, i) {
            wasOn[i] = !!(a && !a.paused);
            if (a) { try { a.pause(); } catch (e) {} }
          });
        });
        function resumeBgm() {
          bgms.forEach(function (a, i) {
            if (a && wasOn[i]) {
              try { var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
            }
          });
          wasOn = [];
        }
        clip.addEventListener('pause', resumeBgm);
        clip.addEventListener('ended', resumeBgm);
      }
    };
  }

  /* ---------- ④ 荒漠小屋星球 · 【远行之地】升级成一张「意外地图」 ----------
     YYYY-MM-DD 改：原来只是旅行记录，现在做成可点的地图。
     【相遇之城】 —— 1,270 KM 虚线 —— 【远行之地】；四个点可以点开；
     底下还能在「如果计划没被打乱 ↔ 实际发生的事」之间来回切。 */
  if (CHBY.hotspring) {
    CHBY.hotspring.html = function () {
      var SPOTS = [
        {
          k: 'shi', n: '【第一个景点】', sub: 'SPOT 01', ph: 'p23',
          cap: '【照片说明】',
          t: '【写写在这个景点那天发生了什么。】'
        },
        {
          k: 'tao', n: '【第二个景点】', sub: 'SPOT 02', ph: 'p24',
          cap: '【照片说明】',
          t: '【写写那天在这里碰到的一件小事。】'
        },
        {
          k: 'eat', n: '【吃过的几样东西】', sub: 'FOOD', ph: '',
          cap: '',
          t: '【写写哪几样好吃、哪几样你们都不行。】'
        },
        {
          k: 'hotel', n: '【住的地方】', sub: '那两天', ph: '',
          cap: '',
          t: '【写写计划取消之后，你们怎么打发时间。】'
        }
      ];

      function chip(t, k, no) {
        return '<button class="food-chip' + (no ? ' no' : '') + '" data-food="' + k + '">' + t +
          '<span class="mk">点我喜欢</span></button>';
      }

      var foods =
        '<div class="wzm-foods">' +
          chip('【一道菜】', 'f1') + chip('【一道菜】', 'f2') + chip('【一道菜】', 'f3', true) +
          chip('【水果】', 'f4') + chip('【当地小吃】', 'f5') + chip('【一杯饮料】', 'f6', true) +
        '</div>' +
        '<div class="wzm-food-out small" id="foodOut">点一个看看我的评价。</div>';

      var pins = SPOTS.map(function (o) {
        return '<button class="wzm-pin" data-pin="' + o.k + '">' +
          '<i></i><b>' + o.n + '</b><small>' + o.sub + '</small>' +
        '</button>';
      }).join('');

      var map =
        '<div class="wz-map" id="wzMap">' +
          '<div class="wzm-route">' +
            '<span class="wzm-city">【相遇之城】<small>CITY_A</small></span>' +
            '<span class="wzm-line">' +
              '<svg viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true">' +
                '<line x1="2" y1="6" x2="118" y2="6" stroke-dasharray="5 5" />' +
              '</svg>' +
              '<span class="wzm-km">1,270 KM</span>' +
            '</span>' +
            '<span class="wzm-city">【远行之地】<small>CITY_B</small></span>' +
          '</div>' +
          '<div class="wzm-pins">' + pins + '</div>' +
          '<div class="wzm-detail" id="wzmOut">' +
            '<div class="wzmd-empty">【点一个地方，看看那天的故事。】</div>' +
          '</div>' +
        '</div>';

      /* YYYY-MM-DD 我：删掉【远行之地】站那张五行行程表。
         地图点开就能看到每天发生了什么，不再重复列一遍。 */

      return '<div class="wrap">' +
        head({
          no: '第 四 站', name: '酒鬼', en: 'PLANET 04 · THE TIPPLER',
          title: '计划被打乱的那两天，<em>也挺好。</em>',
          lead: '【写写一次行程被打乱的旅行：原本几天、后来变成几天、多出来的时间怎么过。】'
        }) +
        map +
        '<p class="quote" style="margin-top:16px;text-align:center;">' +
          '计划是乱了，好在我们还能一起待着。</p>' +
        '<div class="divider"></div>' +
        nextHint('第五站', '商人',
          '旅行总会结束。回到日常之后，我们还是各自有自己的生活、习惯和小世界。<br>' +
          '接下来，我想带你看看，在我的观察里，你到底是个什么配置。') +
      '</div>';
    };

    CHBY.hotspring.enter = function (el) {
      var map = el.querySelector('#wzMap');
      var out = el.querySelector('#wzmOut');
      var foodOut = el.querySelector('#foodOut');

      var SPOTS = {
        shi:   { n: '【第一个景点】', ph: 'p23', cap: '【照片说明】',
                 t: '【写写在这个景点那天发生了什么。】' },
        tao:   { n: '【第二个景点】', ph: 'p24', cap: '【照片说明】',
                 t: '【写写那天在这里碰到的一件小事。】' },
        eat:   { n: '【吃过的几样东西】', ph: '', cap: '',
                 t: '【写写哪几样好吃、哪几样你们都不行。】' },
        hotel: { n: '【住的地方】', ph: '', cap: '',
                 t: '【写写计划取消之后，你们怎么打发时间。】' }
      };

      function show(k) {
        var o = SPOTS[k];
        if (!o || !out) return;
        var img = o.ph
          ? '<figure class="wzm-shot">' +
              '<img src="assets/placeholder/photo-' + o.ph + '.webp" alt="' + o.cap + '">' +
              '<figcaption class="small">' + o.cap + '</figcaption>' +
            '</figure>'
          : '';
        var foods = (k === 'eat')
          ? '<div class="wzm-foods">' +
              '<button class="food-chip" data-food="f1">【一道菜】<span class="mk">点我喜欢</span></button>' +
              '<button class="food-chip" data-food="f2">【一道菜】<span class="mk">点我喜欢</span></button>' +
              '<button class="food-chip no" data-food="f3">【一道菜】<span class="mk">点我喜欢</span></button>' +
              '<button class="food-chip" data-food="f4">【水果】<span class="mk">点我喜欢</span></button>' +
              '<button class="food-chip" data-food="f5">【当地小吃】<span class="mk">点我喜欢</span></button>' +
              '<button class="food-chip no" data-food="f6">【一杯饮料】<span class="mk">点我喜欢</span></button>' +
            '</div>' +
            '<div class="wzm-food-out small" id="foodOut2">点一个看看我的评价。</div>'
          : '';
        out.innerHTML =
          '<div class="wzmd-in">' +
            '<div class="wzmd-n">' + o.n + '</div>' +
            img + foods +
            '<p class="wzmd-t">' + o.t + '</p>' +
          '</div>';
        out.classList.add('on');
        if (map) {
          map.querySelectorAll('.wzm-pin').forEach(function (b) {
            b.classList.toggle('on', b.dataset.pin === k);
          });
        }
        bindFood(out);
        if (window.SFX && window.SFX.tap) { try { window.SFX.tap(); } catch (e) {} }
      }

      var REACT = {
        f1: '太好吃啦！', f2: '美味！', f5: '好吃！',
        f4: '还行吧', f3: '你确定？', f6: '太难喝了'
      };
      /* 点一下：美食变成一颗爱心；不喜欢的两样变成一朵凋谢的玫瑰 */
      var BLOOM = { f3: '🥀', f6: '🥀' };
      function bloomGlyph(k) { return BLOOM[k] || '❤️'; }
      function bindFood(root) {
        root.querySelectorAll('.food-chip').forEach(function (b) {
          b.addEventListener('click', function () {
            if (b.dataset.bloom === '1') return;   /* 已经开成花了，不再触发 */
            b.dataset.bloom = '1';
            var nm = b.firstChild;
            if (nm && nm.nodeType === 3) nm.nodeValue = bloomGlyph(b.dataset.food);
            var mk = b.querySelector('.mk'); if (mk) mk.style.display = 'none';
            b.classList.add('liked', 'bloom');
            var box = root.querySelector('.wzm-food-out');
            if (box) { box.textContent = REACT[b.dataset.food] || ''; box.classList.add('on'); }
            if (window.SFX && window.SFX.tap) { try { window.SFX.tap(); } catch (e) {} }
          });
        });
      }
      bindFood(el);
      if (foodOut) { /* 初始那块也顺手绑上 */ }

      if (map) {
        map.querySelectorAll('.wzm-pin').forEach(function (b) {
          b.addEventListener('click', function () { show(b.dataset.pin); });
        });
      }

      window.SEG_BIND(el);
    };
  }

  /* ---------- ⑤ TA的小星球（鸡蛋 / 礼物） ---------- */
  if (CHBY.eggs) {
    CHBY.eggs.html = function () {
      /* 这一站收着的那段「圈」：原本挂在第四颗星球，讲的是日复一日的重复，
         放回「日常星球」更贴切 —— 我 YYYY-MM-DD */
      var circle =
        '<div class="talk-circle">' +
          '<p>第四颗星球上，有个人低着头喝酒。小王子问他为什么，他说：为了忘掉。' +
          '忘掉什么？忘掉自己喝酒的羞耻。</p>' +
          '<p>小王子没绕出这个圈，只觉得大人真奇怪。</p>' +
          '<p>可后来我懂了——有些人也有自己的圈：' +
          '一遍又一遍，把同一件事做给同一个人看。不是躲，是舍不得。' +
          '你身边那个人，就是这个圈。</p>' +
        '</div>' +
        /* 那颗「看不见的星」：极淡、六秒呼吸一次，点它才亮 */
        '<div class="eye-egg-wrap">' +
          '<button type="button" class="eye-egg" id="eyeEgg" aria-label="这里藏着一点东西">✦</button>' +
        '</div>';

      return '<div class="wrap">' +
        head({
          no: '第 五 站', name: '商人', en: 'PLANET 05 · THE BUSINESSMAN',
          title: '游乐场',
          lead: '日常也就是重复、琐碎，再加一点自己找的乐子。'
        }) +
        '<p style="margin:0;">这些都不用总结——这一站，先玩一会儿。</p>' +
        '<div class="arcade-hd" style="margin-top:18px;">' +
          '<div class="kicker">UNIVERSE’S ARCADE</div>' +
          '<h3 class="h3" style="margin-bottom:2px;">TA的私人游乐场</h3>' +
          '<p class="small" style="margin:0;">这里不讲大道理。就让你玩。</p>' +
        '</div>' +
        '<div class="egg-hero"><img src="assets/art/prince_eggs.webp?v=2066" alt="小王子抱着一袋鸡蛋"></div>' +
        '<div class="card taped planet-link" style="margin-top:10px;">' +
          '<div class="kicker">HIDDEN MISSION</div>' +
          '<p style="margin:8px 0 0;">TA专属鸡蛋挑战，看看你能拿多少分。</p>' +
        '</div>' +
        segBody('eggs', 1) +
        '<div class="divider"></div>' +
        circle +
        nextHint('第六站', '点灯人星球',
          '了解一个人，不只是知道他喜欢什么。<br>' +
          '还包括看见他愿意为哪些事情花时间，愿意反复研究什么，又会因为什么新东西而突然来劲。' +
          '接下来，去看看属于你的那片世界。') +
      '</div>';
    };
    CHBY.eggs.enter = function (el) {
      segEnter('eggs', el);
      window.SEG_BIND(el);
      window.bindEyeEgg(el);
    };
  }

  /* ---------- ⑥ 点灯人星球（爱好 / 旅途 / AI） ----------
     YYYY-MM-DD 我：【远行之地】那几天整段搬去第四颗星球，
     第四颗星球里所有跟 AI 有关的东西搬到这里（「电脑前面那盏灯」）。
     YYYY-MM-DD：连「那句话 + 打字动画 + AI 大师认证证书」整块也搬过来了，
     放在 AI 区最开头，原来 AI 区那几张开头卡片撤掉。 */
  if (CHBY.travel) {
    CHBY.travel.html = function () {
      var lampCard =
        '<div class="card taped planet-link" style="margin-top:2px;">' +
          '<p>小王子见到点灯人的时候，他一分钟点一次灯、熄一次灯。星球转得太快，' +
          '他连睡觉的工夫都没有，可他一次也没有漏点。</p>' +
          '<p style="margin-bottom:0;">【TA 也有自己的灯。它的开关是：】' +
          '<b>【第一盏】</b>——【写一句】；' +
          '<b>【第二盏】</b>——【写一句】。</p>' +
          '<p style="margin-bottom:0;">点灯人说，点灯是他唯一会做的事。' +
          '后来我明白，把一件小事一天一天做下去，本身就是一种了不起。</p>' +
        '</div>';
      return '<div class="wrap">' +
        head({
          no: '第 六 站', name: '点灯人星球', en: 'PLANET 06 · THE LAMPLIGHTER',
          title: '有些兴趣，你是真的会认真研究。',
          lead: '【写写 TA 真正愿意花时间研究的事——越具体越好。】遇到感兴趣的东西，你就会自己琢磨半天。' +
                '你的脑子里大概常年开着好几个后台程序。'
        }) +
        lampCard +
        segWrap(
          [{ k: 'gym', t: '01 爱好一' }, { k: 'ai', t: '02 爱好二' }],
          [
            {
              k: 'gym', h:
              '<div class="kicker">01 · HOBBY ONE</div>' +
              '<h2 class="big sub">【第一个爱好】</h2>' +
              '<p>【写写 TA 为什么喜欢这件事、坚持了多久、认真到什么程度。】</p>' +
              '<div class="divider"></div>' +
              segBody('gym', 1)
            },
            {
              k: 'ai', h:
              '<div class="kicker">02 · HOBBY TWO</div>' +
              /* YYYY-MM-DD 我：第四站那整块「那句话 + 打字动画 + AI 大师认证证书」
                 搬到第六站爱好区下面、AI 区最开头；原来那几张开头卡片全部撤掉。 */
              '<div class="card taped planet-link" style="margin-top:2px;">' +
                '<div class="kicker">THAT ONE SENTENCE</div>' +
                '<p style="margin:8px 0 0;">有句话，我一直记得：</p>' +
              '</div>' +
              segBody('hotspring', 1) +
              segBody('ai', 1)
            }
          ]
        ) +
        nextHint('第七站', '地理学家',
          '最后一个小挑战：十个英语单词。希望它们对你友好一点。') +
      '</div>';
    };
    CHBY.travel.enter = function (el) {
      segEnter('gym', el);
      segEnter('hotspring', el);
      segEnter('ai', el);
      window.SEG_BIND(el);
    };
  }

  /* ---------- ⑦ 地理学家的星球（地理 + 学习 = 四级词汇挑战）----------
     YYYY-MM-DD 我：第七章不是狐狸的星球，是地理学家的星球。
     狐狸的话收进终章角落的小彩蛋，这一页只留「把世界写成词」这件事。 */
  if (CHBY.fox) {
    CHBY.fox.html = function () {
      return '<div class="wrap narrow">' +
        head({
          no: '第 七 站', name: '地理学家', en: 'PLANET 07 · THE GEOGRAPHER',
          title: '十个单词，准备好了吗？',
          lead: '有些很简单，有些可能要想一想。'
        }) +
        '<div class="divider"></div>' +
        segBody('cet4', 1) +
        nextHint('第八站', '地球',
          '一路走到这里，你已经看过自己的成长，回忆了我们的相遇，也完成了几项特别任务。<br>' +
          '接下来，没有新的考试，也没有需要提交的答案。我只是还有一些话，想认真告诉你。') +
      '</div>';
    };
    CHBY.fox.enter = function (el) {
      segEnter('cet4', el);
      window.SEG_BIND(el);
    };
  }

  /* ---------- ⑤ 地球 · 沙漠（玫瑰 + 相册 + 信 + 礼物） ---------- */
  /* 走马灯（连播轮播）已废弃：我 YYYY-MM-DD 要求「只保留最后一页最后一张、
     前面连播的删掉」。最后一帧现在由终章烟花页（reel.js）承载：深蓝夜空 +
     城堡 + 满天烟花 + 一张占位照片。
     下面的 dead 函数（marqueeHTML / mqFaces）已删除。 */

  if (CHBY.finale) {
    CHBY.finale.html = function () {
      var body = segBody('finale', 1);
      /* YYYY-MM-DD 我：终章不再放录音那一幕，后面幕次顺延。 */
      body = body.replace(/<h2 class="h2" style="margin-top:20px;">礼物二 · 一封信<\/h2>/, '');
      /* 老的那朵贴纸玫瑰换成真正的玻璃罩玫瑰 */
      body = body.replace(/<div class="rose-stage"[\s\S]*?<\/div>\s*(?=<p class="quote")/, '');
      body = body.replace(/<p class="quote" style="text-align:center;margin:6px 0 0;">[\s\S]*?<\/p>/, '');
      body = body.replace(/<div class="lp-finale-end">[\s\S]*?<\/div>\s*(?=<div class="btn-row" style="justify-content:center;margin-top:20px;">)/, '');
      /* 上面那条正则会被 segBody 提前摘掉按钮而失效，再兜一次底：
         「【TA，生日快乐】 + 语录」这段中段的老结语整块挖掉，只留最下面那版 */
      body = cutBlock(body, 'class="lp-finale-end"');
      return '<div class="wrap">' +
        head({
          no: '第 八 站', name: '地球', en: 'PLANET 08 · EARTH',
          title: '最后一站，<em>留给你</em>。',
          lead: '这里有照片，还有一封信。慢慢看，不着急。'
        }) +
        '<p class="quote" style="text-align:center;margin:10px 0 0;">这一站没有通关时间。</p>' +
        '<div class="divider"></div>' +
        '<div class="kicker" style="text-align:center;">01 · 给你的玫瑰</div>' +
        '<div class="rose-hero" id="roseStage" role="button" tabindex="0" aria-label="点开这朵玫瑰，读那封信">' +
          '<span class="rh-glow" aria-hidden="true"></span>' +
          '<img src="assets/bg/rose_glass.png" alt="玻璃罩里的玫瑰">' +
          '<span class="rh-tip">点一下这朵玫瑰</span>' +
        '</div>' +
        '<p class="rose-after" id="roseAfter">这朵玫瑰送给你。</p>' +
        '<div class="card taped planet-link" style="margin-top:10px;">' +
          '<p style="margin:0;">TA，【N 岁生日快乐】。</p>' +
          '<p style="margin-bottom:0;">继续做喜欢的事，去想去的地方。' +
          '生活里的小麻烦，一个一个解决就好，不用急着通关整个人生。</p>' +
        '</div>' +
        '<div class="kicker" style="margin-top:18px;text-align:center;">02 · 写给你的信</div>' +
        body +
        '<div class="divider"></div>' +
        '<div class="kicker" style="text-align:center;">03 · 我们的照片</div>' +
        '<h2 class="h2">我们的照片</h2>' +
        '<p>【写写这组照片】</p>' +
        '<p style="margin:0;">慢慢看。今天是你生日，允许你点评几句。</p>' +
        '<div class="reel-trigger" style="text-align:center;margin:14px 0 4px;">' +
          '<button class="btn primary" id="mqBtn">🎞 打开我们的相册</button>' +
        '</div>' +
        '<div class="divider"></div>' +
        '<h2 class="h2">星球相册</h2>' +
        '<div class="card taped planet-link" style="margin-bottom:10px;">' +
          '<div class="kicker">LE PETIT PRINCE</div>' +
          '<p style="margin:8px 0 0;">这里还有 20 张小王子、29 张TA Q 版、20 张合照插画，和 15 张我 Q 版。</p>' +
          '<p style="margin-bottom:0;">【写一句玩笑话】</p>' +
        '</div>' +
        segBody('album') +
        '<div class="divider"></div>' +
        /* YYYY-MM-DD 我：这块大狐狸彩蛋删掉，只留页面角落那只狐狸 */
        '<div class="kicker" style="text-align:center;">04 · 最后一份生日祝福</div>' +
        '<div class="earth-end">' +
          '<div class="ee-inner">' +
            '<p class="ee-kicker">【TA，恭喜你完成本次星际旅行】</p>' +
            '<p class="ee-date">【出生年】 —— 【今年】</p>' +
            '<div class="ee-wish">' +
              '<p>【写一句给新一岁的祝福】</p>' +
              '<p>【写一句给新一岁的祝福】。</p>' +
              '<p>至于这份礼物，如果以后某一天你重新打开它，希望你还能记得：' +
              '【写一句祝福】</p>' +
              '<p>把一些小事放进星球，把一些回忆放进照片，' +
              '也把一些没来得及说完的话，写进了这封信里。</p>' +
            '</div>' +
            '<p class="ee-sign">【TA，生日快乐。】<br>你的下一段旅程，现在开始。</p>' +
            '<div class="ee-mark">【星球名】 ✦ 未完待续</div>' +
          '</div>' +
        '</div>' +
        '<p class="small" style="text-align:center;margin:10px 0 2px;color:rgba(240,231,209,.4);">' +
          '最后那件事是烟花 —— 再往下滑一点，天上会下流星雨。</p>' +
        /* 页面最底下这块夜空：城堡 + 烟花 + 流星雨，滚到底才开场 */
        '<div class="sky-stage" id="skyStage"></div>' +
        '<button class="corner-fox" id="cornerFox" aria-label="角落里还有一只小狐狸">' +
          '<img src="assets/art/fox_vivid.png?v=2061" alt="">' +
        '</button>' +
        tail() +
      '</div>';
    };
    CHBY.finale.enter = function (el) {
      window.__EARTH = true;
      window.BIND_EGG(el);
      try {
        /* 相册段：横向一条，不再铺满整页 */
        try { segEnter('album', el); } catch (e) {}
        segEnter('finale', el);

        /* ---------- 玫瑰：12 秒没人点，自己把信摊开、慢慢往下挪 ---------- */
        var letterBox = el.querySelector('#letterBox');
        var roseBtn   = el.querySelector('#roseBtn');
        var roseHd    = el.querySelector('#roseStage');
        var autoT     = null;

        /* 第一幕的反馈：点玫瑰，玻璃罩淡掉，那句话浮出来 */
        var roseAfter = el.querySelector('#roseAfter');
        if (roseHd && roseAfter) {
          roseHd.addEventListener('click', function () {
            roseHd.classList.add('opened');
            roseAfter.classList.add('on');
          });
        }

        /* 我 YYYY-MM-DD：信整封摊开，一页读完，不再分五页翻。 */

        function letterOpen() {
          return !!(letterBox && letterBox.style.display === 'block');
        }

        /* 缓慢滚动：自己记浮点位置，被取整也不会卡住 */
        var slowIv = null, slowStop = false;
        function endSlow() {
          slowStop = true;
          if (slowIv) { clearInterval(slowIv); slowIv = null; }
          el.style.scrollBehavior = '';
        }
        function slowTo(target, dur) {
          var from = el.scrollTop, dist = target - from;
          if (Math.abs(dist) < 16) return;
          slowStop = false;
          var t0 = performance.now();
          el.style.scrollBehavior = 'auto';
          slowIv = setInterval(function () {
            if (slowStop || !el.classList.contains('on')) { endSlow(); return; }
            var p = Math.min(1, (performance.now() - t0) / dur);
            var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
            el.scrollTop = from + dist * e;
            if (p >= 1) endSlow();
          }, 16);
        }
        ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (t) {
          el.addEventListener(t, function () { slowStop = true; }, { passive: true });
        });

        /* 展开之后，页面往下挪到信的末尾，让他顺着读 */
        function driftDown(fromY) {
          var card = el.querySelector('#letterCard');
          if (!card) return;
          var r = card.getBoundingClientRect();
          var top = el.getBoundingClientRect().top;
          var want = fromY + (r.bottom - top) - el.clientHeight + 48;
          var max = el.scrollHeight - el.clientHeight;
          want = Math.max(0, Math.min(max, want));
          var d = Math.abs(want - fromY);
          if (d < 40) return;
          slowTo(want, Math.min(28000, Math.max(10000, d * 24)));
        }

        autoT = window.setTimeout(function () {
          autoT = null;
          if (!el.classList.contains('on')) return;
          if (letterOpen()) return;
          if (roseBtn) roseBtn.click();          /* 复用旧逻辑展开信 */
          driftDown(el.scrollTop);
        }, 12000);

        /* 他自己点了，就不必再替他动 */
        [roseBtn, roseHd].forEach(function (n) {
          if (!n) return;
          n.addEventListener('click', function () {
            if (autoT) { clearTimeout(autoT); autoT = null; }
          });
        });

        /* 角落里那只小狐狸：不显眼，点了才说一句话 */
        var f = el.querySelector('#cornerFox');
        var w = document.getElementById('foxWhisper');
        if (!w) {
          w = document.createElement('div');
          w.id = 'foxWhisper';
          w.className = 'fox-whisper';
          w.innerHTML = '「你为你的玫瑰花费的时间，<br>才让你的玫瑰变得那么重要。」' +
            '<div class="fw-sub">—— 那只狐狸，只在这儿待一会儿</div>';
          document.body.appendChild(w);
        }
        if (f && w) {
          f.addEventListener('click', function (ev) {
            ev.stopPropagation();
            w.classList.toggle('on');
          });
          /* 点狐狸以外的地方就收回去，免得它一直挂在页面上关不掉 */
          if (!w.dataset.wired) {
            w.dataset.wired = '1';
            document.addEventListener('click', function (e) {
              if (!w.classList.contains('on')) return;
              if (w.contains(e.target)) { w.classList.remove('on'); return; }
              var foxBtn = document.getElementById('cornerFox');
              if (foxBtn && foxBtn.contains(e.target)) return;
              w.classList.remove('on');
            });
          }
        }
        /* Photos（#mqBtn）现在只放照片；城堡和烟花挪到页面最下面的 #skyStage，
           滚到那一块开始下流星雨，点一下还能在那儿放一朵。 */
        var mbtn = el.querySelector('#mqBtn');
        if (mbtn) mbtn.addEventListener('click', function () {
          try {
            if (window.MarqueeFinale) window.MarqueeFinale.open();
            else if (window.TOAST) window.TOAST('照片还没加载好', '稍等一下，或刷新页面再试试 ✦');
          } catch (e) {}
        });

        /* 页面最底下那块夜空：滚到它就开始下流星雨（城堡 + 烟花也在这儿） */
        try {
          if (window.SkyStage) window.SkyStage.mount(el.querySelector('#skyStage'));
        } catch (e) {}

        /* 结尾自动放烟花已取消：烟花只在走马灯放完最后一张后出现，避免重复两次 */
        window.SEG_BIND(el);
      } finally {
        window.__EARTH = false;
      }
    };
  }


  /* ============================================================
     星球解锁：一颗走到底，下一颗才亮
     ------------------------------------------------------------
     "看完"不是进来就算，是滚到这一页的底。
     走法固定成和地图上那条虚线一样：1 → 2 → 3 → 4 → 8 → 7 → 6 → 5。
     ============================================================ */
  var DONE_KEY = 'planet_done_v2';
  /* 旧版（v1）里攒下的进度就作废——不然新一版一打开就是八颗全亮 */
  try { localStorage.removeItem('planet_done_v1'); } catch (e) {}
  window.SEEN_DONE = (function () {
    try { return JSON.parse(localStorage.getItem(DONE_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  })();
  function markDone(id) {
    if (window.SEEN_DONE[id]) return;
    window.SEEN_DONE[id] = true;
    try { localStorage.setItem(DONE_KEY, JSON.stringify(window.SEEN_DONE)); } catch (e) {}
  }
  window.markDonePlanet = markDone;
  window.STORY_DONE = function (id) { return !!window.SEEN_DONE[id]; };

  /* 把进度清干净，从第一颗重新走 */
  window.RESET_PLANETS = function () {
    window.SEEN_DONE = {};
    window.SEEN = {};
    try {
      localStorage.removeItem(DONE_KEY);
      localStorage.removeItem('planet_done_v1');
      localStorage.removeItem('planet_seen_v1');
    } catch (e) {}
    try { location.hash = '#map'; } catch (e) {}
    location.reload();
  };

  /* 虚线那条路，按走法排 */
  var CHAIN = ['news', 'birth', 'meet', 'hotspring', 'eggs', 'travel', 'fox', 'finale'];
  var CHAIN_NAME = {
    news: 'B612 星球', birth: '黄色圆顶城堡星球',
    meet: '红白条纹马戏团帐篷星球', hotspring: '荒漠小屋星球',
    eggs: 'TA的小星球', travel: '点灯人星球',
    fox: '地理学家星球', finale: '地球'
  };
  window.IS_PLANET = function (id) { return CHAIN.indexOf(id) >= 0; };
  window.CHAIN = CHAIN;
  window.PLANET_LOCKED = function (id) {
    var k = CHAIN.indexOf(id);
    if (k <= 0) return false;              /* 第一颗永远开着 */
    return !window.SEEN_DONE[CHAIN[k - 1]];
  };
  window.PLANET_LOCK_HINT = function (id) {
    var k = CHAIN.indexOf(id);
    if (k <= 0) return '';
    return '【先去《' + (CHAIN_NAME[CHAIN[k - 1]] || '上一颗') + '》，把那一页看完哦。】】';
  };

  /* 给八颗星球挂"看完了就算走完"：
     - 内容比一屏长 → 必须真的滚到底（差 90px 以内）才算看完；
     - 内容一屏装得下 → 进来停 2.4 秒才算看完。
     以前是 900ms + 150px，太松了：一进页面没看就被判"看完"，
     下一颗跟着亮起来，看着就像全解锁。 */
  (function () {
    CH.forEach(function (ch) {
      if (CHAIN.indexOf(ch.id) < 0) return;
      var old = ch.enter;
      ch.enter = function (el) {
        if (typeof old === 'function') {
          try { old(el); } catch (e) { console.error('[enter] ' + ch.id, e); }
        }
        var fired = false;
        function mark() { if (fired) return; fired = true; markDone(ch.id); }
        function check() {
          if (fired) return;
          var gap = el.scrollHeight - el.scrollTop - el.clientHeight;
          /* 必须真的往下滑过、并且滑到底，才算看完 */
          if (el.scrollTop > 30 && gap <= 90) mark();
        }
        /* 同一个容器来回进出，别把旧监听器留着 */
        if (el.__planetCheck) el.removeEventListener('scroll', el.__planetCheck);
        el.__planetCheck = check;
        el.addEventListener('scroll', check, { passive: true });

        /* 一屏就装得下的短页：等图片都加载完（readyState=complete）、
           量准了高度之后再判，停够 2.6 秒才算看完。
           以前是进来 900ms 就判，图片没加载好高度偏小 → 一进页面
           就被当成"短页看完"，下一颗跟着亮，看着就像全解锁了。 */
        var tries = 0, timer = null;
        timer = window.setInterval(function () {
          if (fired) { clearInterval(timer); return; }
          if (++tries > 10) { clearInterval(timer); return; }
          if (document.readyState !== 'complete') return;
          clearInterval(timer);
          if (el.scrollHeight <= el.clientHeight + 24) mark();
        }, 1100);
      };
    });
  })();

})();
