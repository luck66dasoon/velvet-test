/* =========================================================
   velvet 法絨|網站互動
   - 手機版漢堡選單
   - 捲動後頁首加陰影
   - 區塊捲動淡入
   - 頁尾自動顯示今年年份
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  /* ---------- 手機版選單 ---------- */
  function setNav(open) {
    header.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setNav(!header.classList.contains('nav-open'));
    });

    // 點選單項目後自動收起
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });

    // 按 Esc 收起
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setNav(false);
    });
  }

  /* ---------- 捲動後頁首加陰影 ---------- */
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 捲動淡入 ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 尚未填入網址的社群連結:點了不跳走 ---------- */
  document.querySelectorAll('a[data-todo="true"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (a.getAttribute('href') === '#') e.preventDefault();
    });
  });

  /* ---------- 主視覺:跟著捲動「走進法絨」 ----------
     捲動進度 0 → 1 對應到第 1 幕 → 最後一幕:
     - 目前這一幕慢慢放大(往 --fx/--fy 焦點推進),像鏡頭往前走;
     - 快到下一幕時,下一幕從上層淡入;
     - 開場文字在一開始捲動時淡出,之後每一幕顯示自己的說明。 */
  var walk = document.querySelector('.walk');
  if (walk) {
    var stage = walk.querySelector('.walk-stage');
    var scenes = Array.prototype.slice.call(walk.querySelectorAll('.walk-scene'));
    var intro = walk.querySelector('.walk-intro');
    var hint = walk.querySelector('.walk-hint');
    var progress = walk.querySelector('.walk-progress');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var N = scenes.length;
    var FADE = 0.35;   // 下一幕提前多少開始淡入(以「一幕」為單位)
    var ZOOM = 0.28;   // 每一幕最多放大多少
    var HOLD = 0.6;    // 最後一幕額外停留的長度
    var ticking = false;

    var dots = scenes.map(function () {
      var li = document.createElement('li');
      progress.appendChild(li);
      return li;
    });

    var clamp = function (v, min, max) { return Math.min(max, Math.max(min, v)); };

    function render() {
      ticking = false;
      var scrollable = walk.offsetHeight - stage.offsetHeight;
      var top = walk.getBoundingClientRect().top - header.offsetHeight;
      var p = scrollable > 0 ? clamp(-top / scrollable, 0, 1) : 0;
      var pos = p * (N - 1 + HOLD);            // 0 ~ N-1+HOLD,整數部分就是第幾幕
      var zoom = reduceMotion.matches ? 0 : ZOOM;

      scenes.forEach(function (scene, i) {
        // 淡入:第 i 幕在 pos 到達 i-FADE 時開始出現,到 i 時完全不透明
        var opacity = i === 0 ? 1 : clamp((pos - (i - FADE)) / FADE, 0, 1);
        // 放大:從開始淡入到下一幕蓋過它為止,持續推進
        var start = i === 0 ? 0 : i - FADE;   // 第一幕從原尺寸開始
        var t = clamp((pos - start) / (i + 1 - start), 0, 1);
        scene.style.opacity = opacity;
        scene.style.zIndex = i + 1;
        scene.querySelector('img').style.transform = 'scale(' + (1 + zoom * t).toFixed(4) + ')';

        var cap = scene.querySelector('figcaption');
        if (cap) {
          // 說明文字在這一幕的中段最清楚,前後淡入淡出
          var c = i === N - 1
            ? clamp((pos - (i - 0.1)) / 0.3, 0, 1)              // 最後一幕:出現後就停著
            : clamp(1 - Math.abs(pos - (i + 0.2)) / 0.45, 0, 1);
          cap.style.opacity = c;
          cap.style.transform = 'translateY(' + ((1 - c) * 16).toFixed(1) + 'px)';
          cap.style.visibility = c > 0.02 ? 'visible' : 'hidden';
        }
      });

      var introAlpha = clamp(1 - pos / 0.45, 0, 1);
      intro.style.opacity = introAlpha;
      intro.style.transform = 'translateY(' + ((1 - introAlpha) * -24).toFixed(1) + 'px)';
      intro.style.visibility = introAlpha > 0.02 ? 'visible' : 'hidden';
      hint.style.opacity = clamp(1 - pos / 0.25, 0, 1);

      var active = clamp(Math.round(pos), 0, N - 1);
      dots.forEach(function (d, i) { d.classList.toggle('is-active', i === active); });
    }

    function requestRender() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(render);
      }
    }

    // 開場文字、進度點、提示要疊在所有場景之上
    [intro, progress, hint].forEach(function (el) { el.style.zIndex = N + 1; });

    window.addEventListener('scroll', requestRender, { passive: true });
    window.addEventListener('resize', requestRender);
    render();
  }

  /* ---------- 頁尾年份 ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
