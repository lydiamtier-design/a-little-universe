/* ============================================================
   每一页只盖一张他的小王子 Q 版
   规则（我 YYYY-MM-DD 定）：
   1. 首页 cover 不放
   2. 每一页只放一张，贴在正文结尾、合照上方
   3. 十三个页面互不重复
   ============================================================ */
(function () {
  'use strict';

  /* 小王子形态的TA，15 张 */
  var LP = [];
  for (var i = 1; i <= 15; i++) LP.push('assets/placeholder/sticker.png');

  /* 按书的顺序（首页除外），共 13 页，一张对一张 */
  var PAGES = ['map', 'album', 'news', 'birth', 'meet', 'hotspring',
    'gym', 'travel', 'eggs', 'ai', 'fox', 'cet4', 'finale'];

  var plan = {};
  PAGES.forEach(function (p, n) { plan[p] = LP[n % LP.length]; });

  /* 给这一页配哪张 */
  window.PAGE_STICKER = function (pageId) {
    return plan[pageId] || '';
  };

  /* 旧的「四角贴纸」已经不用了，这里留个空壳免得别处报错 */
  window.CORNERS = function () {};
})();
