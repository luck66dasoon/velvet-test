/* =========================================================
   velvet 法絨|網站互動
   - 手機版漢堡選單、子選單展開
   - 公告列輪播、往下捲後頁首縮小
   - 區塊捲動淡入
   - 主視覺捲動式 banner
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  /* ---------- 手機版選單(漢堡選單) ---------- */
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

  /* ---------- 子選單:點小箭頭展開/收起(桌機滑過也會展開) ---------- */
  document.querySelectorAll('.sub-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var li = btn.closest('.has-sub');
      var open = !li.classList.contains('is-open');
      li.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- 公告列:幾則公告輪流出現 ---------- */
  var notices = document.querySelectorAll('.announcement-item');
  if (notices.length > 1) {
    var noticeIndex = 0;
    window.setInterval(function () {
      var prev = notices[noticeIndex];
      noticeIndex = (noticeIndex + 1) % notices.length;
      var next = notices[noticeIndex];
      prev.classList.remove('is-active');
      prev.classList.add('is-leaving');
      next.classList.remove('is-leaving');
      next.classList.add('is-active');
      window.setTimeout(function () { prev.classList.remove('is-leaving'); }, 600);
    }, 4000);
  }

  /* ---------- 往下捲後頁首縮小(同官網) ----------
     捲超過 40px 才縮小、回到最上方才放大,避免在臨界點來回跳 */
  function onScroll() {
    var y = window.scrollY;
    if (y > 40) header.classList.add('is-collapsed');
    else if (y < 4) header.classList.remove('is-collapsed');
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
     捲動進度 0 → 1 對應到第 1 幕 → 最後一幕。照片之間用「視窗轉場」(data-enter,見下方 enterType),
     沒有設定的幕(拱形展示牆 → 禮盒)則是「放大穿越」:
     - 停留:目前這一幕慢慢往 --fx/--fy 焦點推進(說明文字在這時出現,速度最慢);
     - 穿越:接著加速放大、衝向鏡頭並消失,露出疊在後面的下一幕;
     - 下一幕在被露出的同時就開始慢慢推進,動作不中斷,像一路往前走。
     節奏「忽快忽慢」:停留時幾乎停住、穿越時加速;畫面帶慣性滑動,不會一格一格跳。
     走到拱形展示牆後,接著是店內半空中的 3D 禮盒,一幕一款:
     自己慢慢轉、往下捲會多轉;換款時舊的放大衝過去,新的從遠處由小變大浮過來。 */
  var walk = document.querySelector('.walk');
  if (walk) {
    var stage = walk.querySelector('.walk-stage');
    var scenes = Array.prototype.slice.call(walk.querySelectorAll('.walk-scene'));
    var intro = walk.querySelector('.walk-intro');
    // 開場文字的分層視差:每一層在開場淡出的哪一段(from → to,0~1)離開、往上移多少 px、縮小多少
    var INTRO_BLUR = 6;   // 開場文字淡出時最多模糊幾 px(景深失焦)
    var introLayers = [
      { sel: '.hero-actions', from: 0, to: 0.6, rise: 64, shrink: 0.04 },
      { sel: '.hero-tagline', from: 0.1, to: 0.8, rise: 40, shrink: 0.04 },
      { sel: '.hero-logo', from: 0.2, to: 1, rise: 18, shrink: 0.06, logo: true }
    ].map(function (l) { l.el = intro.querySelector(l.sel); return l; })
      .filter(function (l) { return l.el; });
    var hint = walk.querySelector('.walk-hint');
    var progress = walk.querySelector('.walk-progress');
    // banner 的走近效果是網站主視覺,依使用者決定:即使電腦開了「減少動態效果」也照常播放。
    // 想改回「開了就只淡入淡出」,把 RESPECT_REDUCE 改成 true。
    var RESPECT_REDUCE = false;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var isStill = function () { return RESPECT_REDUCE && reduceMotion.matches; };
    var N = scenes.length;
    var FADE = 0.35;      // 穿越到下一幕佔一幕的多少(以「一幕」為單位)
    var TURN_SPAN = 0.7;  // 往右轉(甩鏡頭)佔一幕的多少,越大轉得越慢
    var ZOOM = 0.25;      // 停留時慢慢推進多少(可在 figure 加 data-zoom 個別調整)
    var CHAIN_ZOOM = 0.05; // 同一張背景連續好幾幕(禮盒幕)時,每捲過一幕背景再放大多少
    var FLY = 1.2;        // 穿越時再放大多少(越大衝得越猛)
    var BASE = 1.04;      // 圖片基本放大,模糊時邊緣才不會露白
    var BLUR = 8;         // 穿越時的動態模糊最多幾 px(0 = 不模糊)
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
    // 每一幕的背景照片
    var imgs = scenes.map(function (s) { return s.querySelector('picture img'); });
    // 視窗轉場:畫面像一扇視窗在整張照片上移動,在移得最快、最模糊的時候交棒給下一幕(data-enter 設在下一幕)
    // - "turn":往右轉(台北門市 → 店內)。照片往左移、露出右邊的內容,下一幕再從照片左側移到焦點;轉得比較慢(TURN_SPAN)
    // - "pan":往右移,和 turn 一樣但比較快(PAN_SPAN)
    // - "forward":往前走。視窗朝這一幕的焦點(--fx/--fy)推近,推得最快時交棒,下一幕接著往前推(PAN_SPAN)
    var enterType = scenes.map(function (s) { return s.getAttribute('data-enter'); });
    var turnIn = enterType.map(function (t) { return t === 'turn' || t === 'pan'; });
    var fwdIn = enterType.map(function (t) { return t === 'forward'; });
    var PAN_SPAN = 0.5;   // 一般視窗轉場佔一幕的多少(剩下的是停留)
    var FWD_ZOOM = 0.6;   // 往前走時,交棒前視窗再推近多少
    var FWD_BLUR = 6;     // 往前走交棒時的動態模糊最多幾 px
    var PAN_BLUR = 26;    // 甩鏡頭時水平動態模糊最多幾 px
    var TURN_ZOOM = 0.35; // 轉頭時照片多放大多少(放大後左右才有多的內容可以移動,照片邊緣不會露出來)
    var panBlur = document.querySelector('#pan-blur feGaussianBlur');
    // 每一幕照片的焦點(桌機用 --fx/--fy,手機用 --mx/--my),轉頭時從焦點往旁邊移
    var narrow = window.matchMedia('(max-width: 760px)');
    function focusOf(i) {
      var st = scenes[i].style;
      var x = parseFloat(st.getPropertyValue(narrow.matches ? '--mx' : '--fx'));
      var y = parseFloat(st.getPropertyValue(narrow.matches ? '--my' : '--fy'));
      return [isNaN(x) ? 50 : x, isNaN(y) ? 50 : y];
    }
    // data-pass:這一幕不停留,直接走過去(只佔 PASS_WEIGHT 幕的捲動長度、等速)
    var PASS_WEIGHT = 0.6;
    var passes = scenes.map(function (s) { return s.hasAttribute('data-pass'); });
    var weights = passes.map(function (p) { return p ? PASS_WEIGHT : 1; });
    // 第一幕:開場文字淡出後,照片再多停一下(多佔 FIRST_HOLD 幕的捲動長度)才換下一張;
    // 開場文字在捲動 INTRO_FADE 幕的長度內淡出。改 FIRST_HOLD 時,css 的 .walk --scenes 也要跟著調
    var FIRST_HOLD = 0.6;
    var INTRO_FADE = 0.35;
    weights[0] += FIRST_HOLD;
    var TOTAL = HOLD;     // 整段 banner 的捲動長度(以「一幕」為單位)
    for (var w = 0; w < N - 1; w++) TOTAL += weights[w];
    // 換到第 i 幕的過程佔多長:往右轉的比較長(慢),其他是放大穿越
    var span = enterType.map(function (t) {
      return t === 'turn' ? TURN_SPAN : t === 'pan' || t === 'forward' ? PAN_SPAN : FADE;
    });
    // 和下一幕用同一張背景(展示牆 → 禮盒幕):換幕時背景不中斷,只換禮盒
    var sameBgNext = imgs.map(function (img, i) {
      var next = imgs[i + 1];
      return !!(img && next && img.getAttribute('src') === next.getAttribute('src'));
    });
    // 同一張背景的一串幕,都跟著這串的第一幕一起放大(chainHead = 這串的第一幕)
    var chainHead = [];
    scenes.forEach(function (s, i) { chainHead[i] = i > 0 && sameBgNext[i - 1] ? chainHead[i - 1] : i; });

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
      // 禮盒一律慢慢自轉(即使開了「減少動態效果」也轉,這是商品展示的重點),往下捲會多轉
      var ry = -30 + now / 1000 * GIFT_AUTO + g.scroll;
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
      if (any) {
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
        var leave = i < N - 1 ? clamp((pos - (i + 1 - FADE)) / FADE, 0, 1) : 0; // 離場進度
        g.scroll = Math.max(0, pos - (i - FADE)) * GIFT_SCROLL;
        // 進場:從遠處由小變大浮過來(先快後慢);離場:加速放大、衝向鏡頭
        var come = 1 - Math.pow(1 - enter, 3);
        var s = (0.12 + 0.88 * come) * (1 + 2.4 * leave * leave);
        var y = (1 - come) * -40;
        g.anchor.style.transform =
          'translateY(' + y.toFixed(1) + 'px) scale(' + s.toFixed(3) + ')';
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
      return p * TOTAL;                       // 0 ~ TOTAL(捲動長度,以「一幕」為單位)
    }

    // 捲動長度 → 畫面進度:一般幕套用「停留時慢、換幕時快」的節奏;
    // data-pass 的幕不停留,用等速、較短的長度直接走過去
    function toPos(r) {
      for (var k = 0; k < N - 1; k++) {
        if (r < weights[k]) {
          var u = r / weights[k];
          return k + (passes[k] ? u : rhythm(u));
        }
        r -= weights[k];
      }
      return N - 1 + rhythm(Math.min(r, HOLD));
    }

    // 第 i 幕「被換掉」的進度(0 → 1)
    function leaveOf(i, pos) {
      return i < N - 1 ? clamp((pos - (i + 1 - span[i + 1])) / span[i + 1], 0, 1) : 0;
    }
    // 第 i 幕停留推進的進度:從換進來開始,到開始被換掉為止(0 → 1)
    function holdOf(i, pos) {
      var start = i === 0 ? 0 : i - span[i];
      var end = i + 1 - (i < N - 1 ? span[i + 1] : FADE);
      return clamp((pos - start) / (end - start), 0, 1);
    }
    // 背景照片隨捲動的放大倍率(不含穿越時的衝刺)
    function baseScale(i, pos) {
      var a = chainHead[i];
      // 第一幕從整張照片最寬的地方開始(不先放大),走得比較遠
      var s = (a === 0 ? 1 : BASE) + zooms[a] * holdOf(a, pos);
      // 同一張背景連續好幾幕(展示牆 → 禮盒):停留結束後繼續慢慢放大,整串用同一個倍率,畫面不會跳
      if (sameBgNext[a]) s += CHAIN_ZOOM * Math.max(0, pos - (a + 1 - span[a + 1]));
      return s;
    }

    function draw(raw) {
      var pos = toPos(raw);
      var still = isStill();

      var smooth = function (x) { return x * x * (3 - 2 * x); }; // 起步、收尾都柔和
      var panAmount = 0;                 // 往右轉頭的進度(用來決定水平動態模糊)
      scenes.forEach(function (scene, i) {
        // 前面的幕疊在上層;每一幕穿越(放大衝走)後,露出下面的下一幕
        var leave = leaveOf(i, pos);
        var rush = leave * leave;                         // 先慢後快,越衝越快
        var turnThis = turnIn[i] && !still;                 // 這一幕是「右轉」之後看到的畫面
        var turnNext = i < N - 1 && turnIn[i + 1] && !still; // 走進這一幕後要往右轉
        var fwdThis = fwdIn[i] && !still;                    // 這一幕是往前走過來的
        var fwdNext = i < N - 1 && fwdIn[i + 1] && !still;   // 這一幕之後要往前走
        var arrive = clamp((pos - (i - span[i])) / span[i], 0, 1);
        // 穿越後段才變透明,前段是純放大;
        // 視窗轉場時,這一張在移得最快、最模糊的那一段(轉場到一半)才淡掉,交棒給下一張
        var opacity = still ? 1 - leave
          : turnNext || fwdNext ? 1 - smooth(clamp((leave - 0.35) / 0.3, 0, 1))
          : 1 - clamp((leave - 0.35) / 0.65, 0, 1);
        scene.style.opacity = opacity.toFixed(3);
        scene.style.zIndex = N - i;
        // 往右轉:像拿著相機往右甩鏡頭,畫面裡的東西往左移。
        // 照片本身在框裡往左移(露出照片右邊的內容,不會整張滑走、露出邊緣),
        // 轉到一半交棒給下一張,下一張接著從它的左側往左移到定位
        var panning = (turnNext && leave > 0) || (turnThis && arrive < 1);
        scene.style.transform = '';
        scene.style.filter = panning ? 'url(#pan-blur)' : '';
        if (turnThis && arrive > 0 && arrive < 1) panAmount = arrive;
        // 還沒輪到(被上一幕完全擋住)或已經穿越完的幕隱藏,省效能
        var waiting = i > 0 && pos < i - span[i] - 0.02;
        scene.style.visibility = waiting || leave >= 1 ? 'hidden' : 'visible';

        var img = imgs[i];
        if (img) {
          // 往下捲就一直放大(走近);同一張背景的幕之間不穿越;要右轉時不穿越,只再往前走一點
          var flyThis = !still && !sameBgNext[i] && !turnNext && !fwdNext;
          // 轉頭:放大一點,再把焦點往右推(照片往左移);下一張從照片左側(焦點 0%)移到它的焦點
          var extra = 0;
          var focus = null;
          if (turnNext || turnThis) {
            var f = focusOf(i);
            if (turnThis && arrive < 1) {
              // 剛被交棒:從照片左側(放大一點才有空間移)移到焦點,同時慢慢回到平常的大小
              var a = smooth(arrive);
              extra = TURN_ZOOM * (passes[i] ? 1 : 1 - a);
              focus = (f[0] * a) + '% ' + f[1] + '%';
            } else if (turnNext && leave > 0) {
              // 要交棒給下一幕:放大一點,焦點往右推到照片右緣(照片往左移)
              var p = smooth(leave);
              var from = turnThis && passes[i] ? TURN_ZOOM : 0;
              extra = from + (TURN_ZOOM - from) * p;
              focus = (f[0] + (100 - f[0]) * p) + '% ' + f[1] + '%';
            } else if (turnThis && passes[i]) {
              extra = TURN_ZOOM;   // 不停留的幕(4b)維持轉過來時的大小,直接往前走
            }
          }
          // 往前走:視窗朝焦點推近(先慢後快、再收),推到一半交棒;交棒前後兩張都帶一點模糊
          var fwdBlur = 0;
          if (fwdNext && leave > 0) {
            extra += FWD_ZOOM * smooth(leave);
            fwdBlur = Math.sin(Math.PI * leave) * FWD_BLUR;
          }
          if (fwdThis && arrive < 1) {
            fwdBlur = Math.max(fwdBlur, Math.sin(Math.PI * arrive) * FWD_BLUR);
          }
          img.style.objectPosition = focus || '';
          img.style.transformOrigin = focus || '';
          var scale = still ? BASE
            : baseScale(i, pos) + extra + (flyThis ? FLY * rush : 0);
          img.style.transform = 'scale(' + scale.toFixed(4) + ')';
          var blur = flyThis ? leave * BLUR : fwdBlur;    // 衝過去 / 往前走交棒時帶一點動態模糊
          img.style.filter = blur > 0.3 ? 'blur(' + blur.toFixed(1) + 'px)' : '';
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

      // 甩鏡頭的水平動態模糊:轉到一半最糊,兩張的接縫就被抹開
      if (panBlur) {
        var smear = Math.sin(Math.PI * panAmount) * PAN_BLUR;
        panBlur.setAttribute('stdDeviation', smear.toFixed(1) + ' 0');
      }

      // 開場文字依捲動距離淡出(第一幕加長後,淡出的速度不變,淡出後照片多停一下)
      // 分層視差 + 景深失焦:按鈕最先、移得最多,短句其次,標誌最後、移得最少;
      // 淡出時一邊模糊、微微縮小,像鏡頭的對焦點從文字移到門市
      var t = clamp(raw / INTRO_FADE, 0, 1);
      var depth = window.innerWidth < 760 ? 0.7 : 1;   // 手機移動幅度小一點
      var logoAlpha = 1;
      introLayers.forEach(function (layer) {
        var a = smooth(clamp((t - layer.from) / (layer.to - layer.from), 0, 1));
        var el = layer.el;
        el.style.opacity = (1 - a).toFixed(3);
        el.style.transform = a > 0
          ? 'translateY(' + (-layer.rise * depth * a).toFixed(1) + 'px) scale(' + (1 - layer.shrink * a).toFixed(4) + ')'
          : '';
        el.style.filter = a > 0.01 ? 'blur(' + (INTRO_BLUR * a).toFixed(1) + 'px)' : '';
        if (layer.logo) logoAlpha = 1 - a;
      });
      intro.style.visibility = t < 0.98 ? 'visible' : 'hidden';
      // 開場文字後面的奶油色光暈跟著標誌(最後消失的那層)一起淡掉,文字消失後照片就是清楚的
      scenes[0].style.setProperty('--veil', logoAlpha.toFixed(3));
      hint.style.opacity = clamp(1 - raw / (INTRO_FADE * 0.6), 0, 1);

      var active = clamp(Math.round(pos), 0, N - 1);
      dots.forEach(function (d, i) { d.classList.toggle('is-active', i === active); });

      updateGifts(pos);
    }

    // 每一格動畫:current 往 target 靠近一點(依經過的時間計算,不受螢幕更新率影響)
    function tick(now) {
      var dt = lastTime ? Math.min(now - lastTime, 64) : 16.7;
      lastTime = now;
      if (isStill()) {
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
})();
