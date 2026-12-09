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
     - 開場文字在一開始捲動時淡出,之後每一幕顯示自己的說明。
     節奏「忽快忽慢」:
     - 每一幕在說明文字出現時幾乎停住,換幕時加速衝過去;
     - 換幕時畫面帶動態模糊、放大加速,像往前走了一大步;
     - 畫面追著捲動位置「滑」過去,有一點慣性,不會一格一格跳。
     走到拱形展示牆後,接著是店內半空中的 3D 禮盒,一幕一款:
     自己慢慢轉、往下捲會多轉,換幕時舊的往左上飛走、新的從右下飛進來。 */
  var walk = document.querySelector('.walk');
  if (walk) {
    var stage = walk.querySelector('.walk-stage');
    var scenes = Array.prototype.slice.call(walk.querySelectorAll('.walk-scene'));
    var intro = walk.querySelector('.walk-intro');
    var hint = walk.querySelector('.walk-hint');
    var progress = walk.querySelector('.walk-progress');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var N = scenes.length;
    var FADE = 0.35;      // 下一幕提前多少開始淡入(以「一幕」為單位)
    var ZOOM = 0.4;       // 每一幕預設放大多少(可在 figure 加 data-zoom 個別調整)
    var BASE = 1.04;      // 圖片基本放大,模糊時邊緣才不會露白
    var BLUR = 10;        // 換幕時最多模糊幾 px(0 = 不模糊)
    var HOLD = 0.6;       // 最後一幕額外停留的長度
    var RHYTHM = 0.96;    // 快慢差距:0 = 等速,越接近 1 停留越明顯、換幕越快(不可 ≥ 1)
    var REST = 0.33;      // 每一幕在哪個位置最慢(配合說明文字出現的時間點)
    var SMOOTH = 0.1;     // 慣性:越小越「滑」,越大越跟手
    var GIFT_AUTO = 22;   // 禮盒每秒自己轉幾度
    var GIFT_SCROLL = 200; // 捲過一款禮盒的這一幕,禮盒額外轉幾度
    var TAU = Math.PI * 2;

    var current = 0;      // 畫面目前顯示到的位置(會慢慢追上 target)
    var target = 0;       // 捲動位置換算出來的目標
    var lastTime = 0;
    var running = false;

    var dots = scenes.map(function () {
      var li = document.createElement('li');
      progress.appendChild(li);
      return li;
    });
    var zooms = scenes.map(function (s) {
      var z = parseFloat(s.getAttribute('data-zoom'));
      return isNaN(z) ? ZOOM : z;
    });
    // data-scale:背景固定放大倍率(不隨捲動推進),用在接續上一幕畫面的禮盒幕
    var fixedScale = scenes.map(function (s) { return parseFloat(s.getAttribute('data-scale')) || 0; });
    // 每一幕的背景照片,以及固定的景深模糊(figure 上的 data-blur,單位 px)
    var imgs = scenes.map(function (s) { return s.querySelector('picture img'); });
    var depthBlur = scenes.map(function (s) { return parseFloat(s.getAttribute('data-blur')) || 0; });

    var clamp = function (v, min, max) { return Math.min(max, Math.max(min, v)); };

    // ----- 3D 禮盒(一幕一款)-----
    // 四個側面各自朝向的角度,用來算轉到哪一面時比較亮
    var SIDES = [['.gift-front', 0], ['.gift-right', 90], ['.gift-back', 180], ['.gift-left', 270]];
    var gifts = scenes.filter(function (s) { return s.querySelector('.gift3d'); }).map(function (s) {
      return {
        index: scenes.indexOf(s),
        anchor: s.querySelector('.gift-anchor'),
        box: s.querySelector('.gift-box'),
        sides: SIDES.map(function (d) { return { el: s.querySelector(d[0]), angle: d[1] }; }),
        scroll: 0,      // 捲動帶來的旋轉角度
        shown: false    // 這一款現在看得到嗎
      };
    });
    var giftLoop = false;

    function drawGift(g, now) {
      var still = reduceMotion.matches;
      var ry = -30 + (still ? 0 : now / 1000 * GIFT_AUTO + g.scroll);
      g.box.style.transform = 'rotateX(-10deg) rotateY(' + (ry % 360).toFixed(2) + 'deg)';
      g.sides.forEach(function (s) {
        // 面向正前方(偏左上打光)最亮,轉到側邊、背面逐漸變暗
        var facing = Math.cos((s.angle + ry + 25) * Math.PI / 180);
        s.el.style.setProperty('--shade', (0.32 - 0.3 * Math.max(0, facing)).toFixed(3));
      });
    }

    function giftFrame(now) {
      var any = false;
      gifts.forEach(function (g) {
        if (g.shown) { drawGift(g, now); any = true; }
      });
      if (any && !reduceMotion.matches) {
        window.requestAnimationFrame(giftFrame);
      } else {
        giftLoop = false;
      }
    }

    function updateGifts(pos) {
      var inView = walk.getBoundingClientRect().bottom > header.offsetHeight;
      gifts.forEach(function (g) {
        var i = g.index;
        var enter = clamp((pos - (i - FADE)) / FADE, 0, 1);                 // 進場進度
        var leave = i < N - 1 ? clamp((pos - (i + 1 - FADE)) / FADE, 0, 1) : 0; // 被下一幕取代的進度
        g.scroll = Math.max(0, pos - (i - FADE)) * GIFT_SCROLL;
        // 進場:從右下方飛進來、由小變大;退場:往左上飛走、縮小
        var x = (1 - enter) * 220 - leave * 260;
        var y = (1 - enter) * 120 - leave * 160;
        var s = (0.55 + 0.45 * enter) * (1 - 0.35 * leave);
        g.anchor.style.transform =
          'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + s.toFixed(3) + ')';
        g.shown = inView && enter > 0.01 && leave < 1;
      });
      if (!giftLoop && gifts.some(function (g) { return g.shown; })) {
        giftLoop = true;
        window.requestAnimationFrame(giftFrame);
      }
    }

    // 把等速的捲動位置,變成「停留時慢、換幕時快」的位置(單調遞增,不會倒退)
    function rhythm(x) {
      return x - RHYTHM / TAU * (Math.sin(TAU * (x - REST)) + Math.sin(TAU * REST));
    }

    function readTarget() {
      var scrollable = walk.offsetHeight - stage.offsetHeight;
      var top = walk.getBoundingClientRect().top - header.offsetHeight;
      var p = scrollable > 0 ? clamp(-top / scrollable, 0, 1) : 0;
      return p * (N - 1 + HOLD);              // 0 ~ N-1+HOLD,整數部分就是第幾幕
    }

    function draw(raw) {
      var pos = rhythm(raw);
      var still = reduceMotion.matches;

      scenes.forEach(function (scene, i) {
        // 淡入:第 i 幕在 pos 到達 i-FADE 時開始出現,到 i 時完全不透明
        var opacity = i === 0 ? 1 : clamp((pos - (i - FADE)) / FADE, 0, 1);
        // 放大:從開始淡入到下一幕蓋過它為止,持續推進
        var start = i === 0 ? 0 : i - FADE;   // 第一幕從原尺寸開始
        var t = clamp((pos - start) / (i + 1 - start), 0, 1);
        // 被下一幕蓋過的程度;完全蓋住就隱藏,省下繪製(尤其是模糊)的效能
        var covered = i < N - 1 ? clamp((pos - (i + 1 - FADE)) / FADE, 0, 1) : 0;
        scene.style.opacity = opacity;
        scene.style.zIndex = i + 1;
        scene.style.visibility = covered >= 1 ? 'hidden' : 'visible';
        var img = imgs[i];
        if (img) {
          var scale = fixedScale[i] && !still ? fixedScale[i] : BASE + (still ? 0 : zooms[i]) * t;
          img.style.transform = 'scale(' + scale.toFixed(4) + ')';
          // 動態模糊:剛淡入的這一幕、以及正被下一幕蓋過的這一幕
          var blur = still || covered >= 1 ? 0 : (1 - opacity) * BLUR + covered * BLUR * 0.6;
          blur = Math.max(blur, depthBlur[i]);
          img.style.filter = blur > 0.2 ? 'blur(' + blur.toFixed(1) + 'px)' : '';
        }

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

      updateGifts(pos);
    }

    // 每一格動畫:current 往 target 靠近一點(依經過的時間計算,不受螢幕更新率影響)
    function tick(now) {
      var dt = lastTime ? Math.min(now - lastTime, 64) : 16.7;
      lastTime = now;
      if (reduceMotion.matches) {
        current = target;
      } else {
        current += (target - current) * (1 - Math.pow(1 - SMOOTH, dt / 16.7));
      }
      if (Math.abs(target - current) < 0.0005) current = target;
      draw(current);
      if (current !== target) {
        window.requestAnimationFrame(tick);
      } else {
        running = false;
        lastTime = 0;
      }
    }

    function onScroll() {
      target = readTarget();
      if (!running) {
        running = true;
        window.requestAnimationFrame(tick);
      }
    }

    // 開場文字、進度點、提示要疊在所有場景之上
    [intro, progress, hint].forEach(function (el) { el.style.zIndex = N + 1; });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    // 重新整理時若停在頁面中間,直接顯示對應的畫面
    current = target = readTarget();
    draw(current);
  }

  /* ---------- 頁尾年份 ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
