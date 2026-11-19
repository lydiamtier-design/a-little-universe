/* ============================================================
   自助编辑：换照片 / 改文字
   - 网址后加 ?edit=1，或连点头部标题 5 下，进入编辑模式
   - 编辑模式下：点任意照片 → 选电脑里的图，立刻替换
   - 文字直接点进去改
   - 改动存在浏览器本地，刷新还在；导出成 json 发我即可永久固化
   ============================================================ */
(function () {
  'use strict';

  var LS_PHOTO = 'planet_photo_overrides';
  var LS_TEXT = 'planet_text_overrides';

  function readStore(k) {
    try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; }
  }
  function writeStore(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  var PHOTOS = readStore(LS_PHOTO);
  var TEXTS = readStore(LS_TEXT);

  /* ---------------- 给「照片自助更换」面板用的小接口 ---------------- */
  window.PHOTO_STORE = PHOTOS;
  window.PHOTO_SAVE = function () {
    try { writeStore(LS_PHOTO, PHOTOS); return true; } catch (e) { return false; }
  };
  window.PHOTO_SET = function (slot, data) { PHOTOS[slot] = data; return window.PHOTO_SAVE(); };
  window.PHOTO_DEL = function (slot) { delete PHOTOS[slot]; return window.PHOTO_SAVE(); };
  window.PHOTO_HAS = function (slot) { return !!PHOTOS[slot]; };
  window.PHOTO_CLEAR = function () {
    Object.keys(PHOTOS).forEach(function (k) { delete PHOTOS[k]; });
    try { localStorage.removeItem(LS_PHOTO); } catch (e) {}
  };
  /* 改完立刻在页面上生效（相册里点开看大图的那份也一起换） */
  window.PHOTO_REFRESH = function () {
    document.querySelectorAll('img[data-slot]').forEach(function (img) {
      var v = PHOTOS[img.getAttribute('data-slot')];
      if (!v) return;
      if (img.getAttribute('src') !== v) img.setAttribute('src', v);
      var holder = img.closest('[data-full]');
      if (holder) { holder.setAttribute('data-full', v); holder.setAttribute('data-alb', v); }
    });
  };

  /* ---------------- 照片位 ---------------- */
  window.PHOTO = function (slot, src) {
    var s = PHOTOS[slot] || src;
    return ' data-slot="' + slot + '" src="' + s + '"';
  };

  window.PHOTO_APPLY = function (root) {
    if (!root) return;
    root.querySelectorAll('img[data-slot]').forEach(function (img) {
      var o = PHOTOS[img.getAttribute('data-slot')];
      if (!o) return;
      if (img.getAttribute('src') !== o) img.setAttribute('src', o);
      var holder = img.closest('[data-full]');
      if (holder) { holder.setAttribute('data-full', o); holder.setAttribute('data-alb', o); }
    });
  };

  window.PHOTO_SRC = function (slot, def) {
    return PHOTOS[slot] || def;
  };

  /* ---------------- 文字位 ---------------- */
  var TEXT_SEL = 'h1,h2,h3,h4,p,li,figcaption,.kicker,.quote,.lead,.small,.g-tag,.g-t,.c-t,.c-k,.c-line';

  function collect(root, id) {
    var list = root.querySelectorAll(TEXT_SEL);
    Array.prototype.forEach.call(list, function (el, i) {
      // 跳过纯容器（含块级子元素的）
      if (el.querySelector('div,ul,ol,figure,section,p')) return;
      el.setAttribute('data-tkey', id + '|' + i);
    });
  }

  window.TEXT_APPLY = function (root, id) {
    if (!root) return;
    collect(root, id);
    root.querySelectorAll('[data-tkey]').forEach(function (el) {
      var v = TEXTS[el.getAttribute('data-tkey')];
      if (typeof v === 'string' && el.innerHTML !== v) el.innerHTML = v;
    });
  };

  /* ---------------- 页尾贴纸 ----------------
     页尾不再放照片（YYYY-MM-DD：每页最下面那张照片删掉，不好看），
     只在正文结尾盖一张他的小王子 Q 版，像贴在这页末尾的贴纸。 */
  window.APPEND_COUPLE = function (id) {
    if (id === 'cover') return '';
    var mark = window.PAGE_STICKER ? window.PAGE_STICKER(id) : '';
    if (!mark) return '';
    return '<div class="wrap page-mark-wrap">' +
      '<div class="page-mark"><img src="' + mark + '" alt=""></div>' +
    '</div>';
  };

  /* ---------------- 编辑模式 ---------------- */
  var EDIT = /[?&]edit=1/.test(location.search);
  var viewId = 'cover';

  window.EDITOR_VIEW = function (id) { viewId = id; };

  function currentRoot() { return document.getElementById('v-' + viewId); }

  function markEditable() {
    var root = currentRoot();
    if (!root) return;
    root.querySelectorAll(TEXT_SEL).forEach(function (el) {
      if (el.querySelector('div,ul,ol,figure,section,p')) return;
      el.setAttribute('contenteditable', 'true');
      el.classList.add('editable-text');
    });
  }

  function unmarkEditable() {
    document.querySelectorAll('.editable-text').forEach(function (el) {
      el.removeAttribute('contenteditable');
      el.classList.remove('editable-text');
    });
  }

  /* 文字改动：防抖保存 */
  var tSave = null;
  document.addEventListener('input', function (e) {
    if (!EDIT) return;
    var el = e.target.closest && e.target.closest('[data-tkey]');
    if (!el) return;
    var k = el.getAttribute('data-tkey');
    clearTimeout(tSave);
    tSave = setTimeout(function () {
      TEXTS[k] = el.innerHTML;
      writeStore(LS_TEXT, TEXTS);
    }, 400);
  });

  /* 换图：点照片 */
  var fileInput = null;
  function ensureInput() {
    if (fileInput) return fileInput;
    fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.style.display = 'none';
    document.body.appendChild(fileInput);
    return fileInput;
  }

  var pendingImg = null;

  document.addEventListener('click', function (e) {
    if (!EDIT) return;
    var img = e.target.closest && e.target.closest('img[data-slot]');
    if (!img) return;
    e.preventDefault();
    e.stopPropagation();
    pendingImg = img;
    var fi = ensureInput();
    fi.value = '';
    fi.click();
  }, true);

  document.addEventListener('change', function (e) {
    if (!EDIT || e.target !== fileInput || !pendingImg) return;
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var slot = pendingImg.getAttribute('data-slot');
    var imgEl = pendingImg;
    var reader = new FileReader();
    reader.onload = function () {
      var im = new Image();
      im.onload = function () {
        var max = 1400;
        var w = im.width, h = im.height;
        if (Math.max(w, h) > max) {
          var r = max / Math.max(w, h);
          w = Math.round(w * r); h = Math.round(h * r);
        }
        var cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(im, 0, 0, w, h);
        var data = cv.toDataURL('image/jpeg', 0.86);
        PHOTOS[slot] = data;
        try {
          writeStore(LS_PHOTO, PHOTOS);
        } catch (err) {
          window.TOAST && window.TOAST('这张图有点大，换个小的试试', '');
          return;
        }
        imgEl.setAttribute('src', data);
        window.TOAST && window.TOAST('换好了', '');
      };
      im.src = reader.result;
    };
    reader.readAsDataURL(f);
  });

  /* ---------------- 编辑工具条 ---------------- */
  var bar = null;
  function buildBar() {
    bar = document.createElement('div');
    bar.className = 'edit-bar';
    bar.innerHTML =
      '<span class="eb-t">编辑模式</span>' +
      '<button class="eb-btn" data-eb="photo">换个图</button>' +
      '<button class="eb-btn" data-eb="undo">撤销这次</button>' +
      '<button class="eb-btn" data-eb="export">导出改动</button>' +
      '<button class="eb-btn" data-eb="quit">退出</button>';
    document.body.appendChild(bar);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-eb]');
      if (!b) return;
      var k = b.getAttribute('data-eb');
      if (k === 'export') exportJSON();
      else if (k === 'quit') setEdit(false);
      else if (k === 'photo') window.TOAST && window.TOAST('直接点页面上的照片，就会让你选图', '');
      else if (k === 'undo') {
        if (!confirm('清掉所有换图和改字，恢复原样？')) return;
        localStorage.removeItem(LS_PHOTO);
        localStorage.removeItem(LS_TEXT);
        location.reload();
      }
    });
  }

  function exportJSON() {
    var data = { photos: PHOTOS, texts: TEXTS, at: new Date().toISOString() };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '星球漫游-我的改动.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    window.TOAST && window.TOAST('导出好了，把这个文件发我就行', '');
  }
  window.EXPORT_CHANGES = exportJSON;

  function setEdit(on) {
    EDIT = on;
    document.body.classList.toggle('editing', on);
    if (on) {
      if (!bar) buildBar();
      bar.classList.add('on');
      markEditable();
      window.TOAST && window.TOAST('编辑模式：点文字直接改，点照片可以换图', '');
    } else {
      if (bar) bar.classList.remove('on');
      unmarkEditable();
      try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
    }
  }

  /* 连点标题 5 下也能进 */
  var taps = 0, tapTimer = null;
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#hdrTitle')) return;
    taps++;
    clearTimeout(tapTimer);
    tapTimer = setTimeout(function () { taps = 0; }, 1600);
    if (taps >= 5) {
      taps = 0;
      if (window.PHOTOPANEL) window.PHOTOPANEL.open();
      else setEdit(true);
    }
  });

  /* 长按标题 0.8 秒也能开「照片自助更换」 */
  var pressTimer = null;
  document.addEventListener('pointerdown', function (e) {
    if (!e.target.closest || !e.target.closest('#hdrTitle')) return;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(function () {
      if (window.PHOTOPANEL) window.PHOTOPANEL.open();
    }, 800);
  }, true);
  ['pointerup', 'pointercancel', 'pointermove'].forEach(function (ev) {
    document.addEventListener(ev, function () { clearTimeout(pressTimer); }, true);
  });

  /* 每次切页后：重挂可编辑 + 重新应用文字/照片 */
  window.EDITOR_REFRESH = function (id) {
    viewId = id;
    if (EDIT) markEditable();
  };

  window.addEventListener('load', function () {
    if (EDIT) setEdit(true);
  });
})();
