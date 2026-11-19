/* ==========================================================================
   《小王子 · 星辰之旅》· 3D 立体弹出书
   第 3 部分 · JS 交互层
   --------------------------------------------------------------------------
   职责只有四件事：
     1. 把书的尺寸算对（StPageFlip 90% 的"初始化报错 / 翻页错乱"都来自这一步）
     2. 启动翻页引擎并接管上一页 / 下一页
     3. 鼠标视差（parallax）
     4. 插件没加载上时的降级
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- DOM */
  var stage   = document.getElementById('stage');
  var bookEl  = document.getElementById('book');
  var tiltEl  = document.getElementById('bookTilt');
  var stageEl = document.getElementById('bookStage');
  var btnPrev = document.getElementById('btnPrev');
  var btnNext = document.getElementById('btnNext');
  var pgCount = document.getElementById('pgCount');
  var openBtn = document.getElementById('openBook');

  var pages = Array.prototype.slice.call(bookEl.querySelectorAll('.page'));
  var pageFlip = null;

  /* ================================================================
     一、尺寸同步 —— 这一步是"规避 StPageFlip 常见报错"的核心
     ----------------------------------------------------------------
     常见坑，逐条说明：

     坑 1｜把宽高写死
        size:'stretch' 模式下，插件读的是【父容器的实际像素尺寸】。
        如果父容器只有 width:100% 而没有确定的高度，clientHeight 会是 0，
        初始化就是一张 0 高的纸 —— 表现是白屏，或者翻页时纸张位置全错。
        做法：下面 syncSize() 用 offsetWidth / offsetHeight 把真实像素
        写回 #book 的 style，插件永远拿到确定的数字。

     坑 2｜用 getBoundingClientRect()
        这个容器外面加了 rotateX(6deg)，getBoundingClientRect 返回的是
        【旋转之后】的包围盒，比真实尺寸矮一点点。offsetWidth/offsetHeight
        返回的是布局尺寸，不受 transform 影响 —— 这里必须用后者。

     坑 3｜在图片加载完之前初始化
        页内尺寸全部用百分比 / em，所以图片晚到不会撑破版面；
        但为了保险，window.load 之后再 update() 一次。

     坑 4｜给翻书容器加 overflow:hidden
        会把自己画的纸张投影裁掉，书就"贴"在背景上了，厚度全丢。
        本项目只在 .pg-inner（页内容器）上加 overflow:hidden，外壳不加。

     坑 5｜内容溢出书页
        溢出的元素在翻页形变时会被拉出纸面，出现撕裂。所有内容都限制在
        .pg-inner 的 padding 盒里，并 overflow:hidden。
     ================================================================ */
  function syncSize() {
    if (!tiltEl || !bookEl) return;
    var w = tiltEl.offsetWidth;
    var h = tiltEl.offsetHeight;
    if (!w || !h) return;
    bookEl.style.width  = w + 'px';
    bookEl.style.height = h + 'px';
  }

  /* ================================================================
     二、翻页引擎
     ================================================================ */
  function initBook() {
    // 插件没加载上 → 走静态兜底（见文件末尾），绝不白屏
    if (!window.St || !window.St.PageFlip) {
      document.documentElement.classList.add('no-flip');
      if (pgCount) pgCount.textContent = '静态模式';
      return;
    }

    syncSize();

    pageFlip = new window.St.PageFlip(bookEl, {
      /* —— 尺寸 ——
         stretch 时这两个值只是"基准比例"，真正生效的是 syncSize() 给的像素。
         它们仍然必须写，插件要拿 width/height 算单页的宽高比。 */
      width: 520,
      height: 700,
      size: 'stretch',

      /* 上下限：防止超宽屏把书撑成一张大饼，也防止小屏挤成指甲盖 */
      minWidth: 300,
      maxWidth: 620,
      minHeight: 420,
      maxHeight: 840,

      /* —— 画面 —— */
      drawShadow: true,        // 纸张弯曲时的渐变阴影，立体感主要靠它
      maxShadowOpacity: 0.55,  // 阴影最深不超过 0.55，太黑会显脏
      showCover: true,         // 第 1 页单独一张（合上的封面），第 6 页单独一张（封底）
      usePortrait: true,       // 窄屏自动切成单页
      mobileScrollSupport: true, // 手机上竖向滑动时不抢手势，不会卡住页面

      /* —— 手感 —— */
      flippingTime: 900,       // 翻一页 0.9 秒，再快就没有"纸"的重量了
      useMouseEvents: true,    // 鼠标可以直接拖纸角
      showPageCorners: true,   // 右下角出现可以捏的纸角
      disableFlipByClick: false,
      swipeDistance: 30,       // 手机滑动 30px 才算翻页，避免误触
      clickEventForward: true,
      startPage: 0,

      /* 纸张密度：封面封底用 hard（硬壳，翻起来是整块转的）
         —— 对应 HTML 里的 data-density="hard" */
      showPageCorners2: false
    });

    /* 把 .page 交给引擎。注意：传的是"节点列表"，引擎会自己接管它们的
       显示 / 定位 / 尺寸，所以别在这之后再手动改这些 .page 的 style。 */
    pageFlip.loadFromHTML(pages);

    /* —— 引擎事件 —— */
    pageFlip.on('flip', updateUI);
    pageFlip.on('init', updateUI);
    pageFlip.on('changeOrientation', updateUI);

    /* 图片 / 字体晚到，重新量一次，防止极端情况下比例算偏 */
    window.addEventListener('load', function () {
      syncSize();
      if (pageFlip) pageFlip.update();
      updateUI();
    });

    // 窗口尺寸变化：防抖后重新量 + 让引擎重算
    var rt = null;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        syncSize();
        if (pageFlip) pageFlip.update();
        updateUI();
      }, 180);
    });
  }

  /* ================================================================
     三、页码与按钮状态
     ================================================================ */
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function updateUI() {
    if (!pageFlip) return;

    var total = pageFlip.getPageCount();
    var idx   = pageFlip.getCurrentPageIndex();
    var mode  = pageFlip.getOrientation();   // 'portrait' | 'landscape'

    /* 对开时一次看到两页，页码就写成「02–03」；
       封面（第 1 页）和封底（最后一页）是单独一张，只写一个数 */
    var right = (mode === 'landscape' && idx > 0 && idx < total - 1) ? idx + 1 : null;
    if (pgCount) {
      pgCount.textContent = right === null
        ? pad(idx + 1) + ' / ' + pad(total)
        : pad(idx + 1) + '–' + pad(right + 1) + ' / ' + pad(total);
    }

    if (btnPrev) btnPrev.disabled = (idx <= 0);
    if (btnNext) btnNext.disabled = (idx >= total - 1);
  }

  /* ================================================================
     四、翻页触发：按钮 / 键盘 / 封面信封
     ================================================================ */
  function bindControls() {
    if (btnPrev) {
      btnPrev.addEventListener('click', function () {
        if (pageFlip) pageFlip.flipPrev();
      });
    }
    if (btnNext) {
      btnNext.addEventListener('click', function () {
        if (pageFlip) pageFlip.flipNext();
      });
    }
    if (openBtn) {
      openBtn.addEventListener('click', function (e) {
        e.preventDefault();
        if (pageFlip) pageFlip.flipNext();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (!pageFlip) return;
      var t = e.target;
      // 输入框里按方向键不该翻书
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;

      if (e.key === 'ArrowLeft')  { pageFlip.flipPrev(); }
      if (e.key === 'ArrowRight') { pageFlip.flipNext(); }
    });
  }

  /* ================================================================
     五、视差
     ----------------------------------------------------------------
     只在 .stage 上写两个 CSS 变量 --px / --py（范围 -1 ~ 1）。
     每个元素自己用 --par 决定位移多少像素：越靠前的"纸片"动得越多，
     越靠后的动得越少 —— 大脑就是靠这个差值判断层级的。

     用 requestAnimationFrame 合并同一帧里的多次 mousemove，
     避免每动一像素就重算一次样式。
     ================================================================ */
  function bindParallax() {
    if (!stage) return;
    // 触屏设备没有鼠标，直接跳过，省掉一堆无用的监听
    if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;

    var tx = 0, ty = 0, cx = 0, cy = 0, ticking = false;

    function apply() {
      // 简单的弹簧跟随：每帧靠近目标 12%，比直接赋值更"柔"
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      stage.style.setProperty('--px', cx.toFixed(4));
      stage.style.setProperty('--py', cy.toFixed(4));

      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) {
        requestAnimationFrame(apply);
      } else {
        ticking = false;
      }
    }

    stage.addEventListener('mousemove', function (e) {
      var r = stage.getBoundingClientRect();
      // 归一化到 -1 ~ 1，并压到 ±0.8 以内，动作太大会晕
      tx = ((e.clientX - r.left) / r.width  * 2 - 1) * 0.8;
      ty = ((e.clientY - r.top)  / r.height * 2 - 1) * 0.8;

      if (!ticking) { ticking = true; requestAnimationFrame(apply); }
    });

    stage.addEventListener('mouseleave', function () {
      tx = 0; ty = 0;
      if (!ticking) { ticking = true; requestAnimationFrame(apply); }
    });
  }

  /* ================================================================
     六、启动
     ================================================================ */
  function boot() {
    // DOM 已在脚本末尾，这里只等字体，免得字体回退把版面撑变一次
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(initBook);
    } else {
      initBook();
    }
    bindControls();
    bindParallax();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  /* 调试用：控制台里可以直接 __book.flipNext() */
  window.__book = function () { return pageFlip; };
})();
