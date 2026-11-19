/* ============================================================
   照片自助更换面板
   - 打开方式：手机连点标题 5 下 / 长按标题 0.8 秒 / 网址后加 ?photos=1
   - 面板里列出全站每一张照片位，点哪张换哪张
   - 换完立刻生效，存在这台设备上；点「导出我的改动」发我即可永久固化
   ============================================================ */
(function () {
  'use strict';

  var MAX1 = 1400, Q1 = 0.85;
  var MAX2 = 1100, Q2 = 0.78;
  var MAX3 = 900, Q3 = 0.70;

  /* ---------------- 照片位清单 ---------------- */
  var SHORT = {
    map: '星球地图', album: '星球相册', news: '那天的世界', birth: '第一站',
    meet: '相遇之城', hotspring: '旅途', gym: '健身', travel: '远行之地',
    eggs: '鸡蛋王国', ai: 'AI 小宇宙', fox: '狐狸', cet4: '四级', finale: '终章'
  };

  function albumItems() {
    var out = [];
    for (var i = 1; i <= 35; i++) {
      var n = ('0' + i).slice(-2);
      out.push({
        slot: 'album-p' + n,
        def: 'assets/placeholder/photo.png',
        label: '相册 ' + n,
        sub: ''
      });
    }
    return out;
  }

  function inlineItems() {
    return [
      { slot: 'trip-p14', def: 'assets/placeholder/photo.png', label: '【照片说明】', sub: '' },
      { slot: 'trip-p17', def: 'assets/placeholder/photo.png', label: '【照片说明】', sub: '' }
    ];
  }

  var GROUPS = [
    { key: 'album', title: '星球相册 · 35 张', hint: '想换哪张照片就换哪张，顺序不会乱', get: albumItems },
    { key: 'inline', title: '站内插图', hint: '正文里的两张', get: inlineItems }
  ];

  /* ---------------- 压缩 ---------------- */
  function compress(file, max, q, done) {
    var reader = new FileReader();
    reader.onload = function () {
      var im = new Image();
      im.onload = function () {
        var w = im.width, h = im.height, m = Math.max(w, h);
        if (m > max) { var r = max / m; w = Math.round(w * r); h = Math.round(h * r); }
        var cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(im, 0, 0, w, h);
        done(cv.toDataURL('image/jpeg', q));
      };
      im.onerror = function () { done(null); };
      im.src = reader.result;
    };
    reader.onerror = function () { done(null); };
    reader.readAsDataURL(file);
  }

  var fileInput = null, pending = null;
  function ensureInput() {
    if (fileInput) return fileInput;
    fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.style.display = 'none';
    document.body.appendChild(fileInput);
    fileInput.addEventListener('change', onPicked);
    return fileInput;
  }

  function toast(msg) { window.TOAST && window.TOAST(msg, ''); }

  function onPicked(e) {
    var f = e.target.files && e.target.files[0];
    if (!f || !pending) return;
    var slot = pending;
    pending = null;
    compress(f, MAX1, Q1, function (data) {
      if (!data) { toast('这张图读不出来，换一张试试'); return; }
      var ok = window.PHOTO_SET(slot, data);
      if (!ok) {
        compress(f, MAX2, Q2, function (d2) {
          var ok2 = d2 && window.PHOTO_SET(slot, d2);
          if (!ok2) {
            compress(f, MAX3, Q3, function (d3) {
              var ok3 = d3 && window.PHOTO_SET(slot, d3);
              if (!ok3) {
                toast('这台设备的存储塞不下了，先点「导出」把已换的存下来');
                return;
              }
              afterChange(slot, d3);
            });
            return;
          }
          afterChange(slot, d2);
        });
        return;
      }
      afterChange(slot, data);
    });
  }

  function afterChange(slot, data) {
    window.PHOTO_REFRESH();
    var cell = sheet.querySelector('.ps-item[data-slot="' + slot + '"]');
    if (cell) {
      cell.classList.add('changed');
      var im = cell.querySelector('img');
      if (im) im.src = data;
    }
    toast('换好了');
  }

  /* ---------------- 面板 ---------------- */
  var overlay = null, sheet = null, built = false;

  function build() {
    if (built) return;
    built = true;

    overlay = document.createElement('div');
    overlay.className = 'ps-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML =
      '<div class="ps-sheet" role="dialog" aria-label="照片自助更换">' +
        '<div class="ps-head">' +
          '<div>' +
            '<div class="ps-k">PHOTO MANAGER</div>' +
            '<h2 class="ps-h">照片自助更换</h2>' +
          '</div>' +
          '<button class="ps-x" data-ps="close" aria-label="关闭">完成</button>' +
        '</div>' +
        '<p class="ps-tip">点任意一张 → 选手机或电脑里的图 → 立刻就换掉。改动先存在这台设备上；全部换完点最下面的「导出我的改动」，把文件发我，我永久写进源码。</p>' +
        '<div class="ps-body" id="psBody"></div>' +
        '<div class="ps-foot">' +
          '<button class="ps-btn primary" data-ps="export">导出我的改动</button>' +
          '<button class="ps-btn" data-ps="reset">全部恢复原图</button>' +
          '<button class="ps-btn ghost" data-ps="close">收起</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);

    sheet = overlay.querySelector('.ps-sheet');
    render();

    overlay.addEventListener('click', function (e) {
      var act = e.target.closest('[data-ps]');
      var item = e.target.closest('.ps-item');

      if (act) {
        var k = act.getAttribute('data-ps');
        if (k === 'close') close();
        else if (k === 'export') { window.EXPORT_CHANGES ? window.EXPORT_CHANGES() : toast('导出失败了'); }
        else if (k === 'reset') {
          if (!confirm('把换过的照片全部恢复成原图？')) return;
          window.PHOTO_CLEAR();
          location.reload();
        } else if (k === 'pick' && item) {
          pending = item.getAttribute('data-slot');
          var fi = ensureInput();
          fi.value = '';
          fi.click();
        } else if (k === 'revert' && item) {
          var s = item.getAttribute('data-slot');
          window.PHOTO_DEL(s);
          var def = item.getAttribute('data-def');
          var im = item.querySelector('img');
          if (im) im.src = def;
          item.classList.remove('changed');
          window.PHOTO_REFRESH();
          toast('已恢复原图');
        }
        return;
      }

      /* 直接点图也能换 */
      if (item) {
        pending = item.getAttribute('data-slot');
        var f2 = ensureInput();
        f2.value = '';
        f2.click();
      }
    });
  }

  function render() {
    var body = overlay.querySelector('#psBody');
    var html = '';
    GROUPS.forEach(function (g) {
      var items = g.get();
      html += '<section class="ps-group">' +
        '<h3 class="ps-gt">' + g.title + ' <b>' + items.length + '</b></h3>' +
        '<p class="ps-gh">' + g.hint + '</p>' +
        '<div class="ps-grid">';
      items.forEach(function (it) {
        var changed = window.PHOTO_HAS(it.slot);
        var src = window.PHOTO_STORE[it.slot] || it.def;
        html += '<figure class="ps-item' + (changed ? ' changed' : '') + '"' +
          ' data-slot="' + it.slot + '" data-def="' + it.def + '">' +
          '<div class="ps-pic"><img src="' + src + '" alt="' + it.label + '" loading="lazy"></div>' +
          '<figcaption>' + it.label + (it.sub ? '<i>' + it.sub + '</i>' : '') + '</figcaption>' +
          '<div class="ps-acts">' +
            '<button data-ps="pick">换这张</button>' +
            '<button data-ps="revert">复原</button>' +
          '</div>' +
        '</figure>';
      });
      html += '</div></section>';
    });
    body.innerHTML = html;
  }

  function open() {
    build();
    overlay.classList.add('on');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('ps-open');
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function close() {
    if (!overlay) return;
    overlay.classList.remove('on');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('ps-open');
  }

  window.PHOTOPANEL = { open: open, close: close };

  window.addEventListener('load', function () {
    if (/[?&]photos=1/.test(location.search)) open();
  });
})();
