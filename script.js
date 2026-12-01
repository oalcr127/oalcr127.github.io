(function () {
  var r = document.getElementById('reader');
  if (!r) return;
  var folder = r.dataset.folder, count = parseInt(r.dataset.count, 10) || 0;
  var ext = r.dataset.ext || 'jpg', alt = r.dataset.alt || '';
  var lang = document.documentElement.lang;
  var rtl = false;                               // 한국식(왼쪽 → 오른쪽)으로 넘겨요. 일본식으로 하려면 false를 true로 바꾸세요.
  var T = lang === 'ja' ? { scroll: 'スクロール', flip: 'めくる', prev: '前へ', next: '次へ' }
        : lang === 'en' ? { scroll: 'Scroll', flip: 'Flip pages', prev: 'Previous', next: 'Next' }
        : { scroll: '스크롤로 보기', flip: '넘겨보기', prev: '이전', next: '다음' };

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  // 파일 이름이 1.png 이든 01.png 이든, png/jpg/webp 이든 알아서 찾아요.
  function candidates(i) {
    var names = [String(i), String(i).padStart(2, '0')], exts = [ext, 'png', 'jpg', 'jpeg', 'webp'], out = [];
    names.forEach(function (n) { exts.forEach(function (x) {
      var c = folder + '/' + n + '.' + x; if (out.indexOf(c) < 0) out.push(c);
    }); });
    return out;
  }
  function path(i) { return folder + '/' + i + '.' + ext; }
  function img(i, eager) {
    var list = candidates(i), k = 0, m = new Image();
    m.alt = alt + ' ' + i; m.loading = eager ? 'eager' : 'lazy';
    m.onerror = function () {
      k++;
      if (k < list.length) { m.src = list[k]; return; }
      var d = el('div', 'missing tone', path(i) + ' 파일을 올려 주세요');
      if (m.parentNode) m.parentNode.replaceChild(d, m);
    };
    m.src = list[0];
    return m;
  }

  // ----- 위쪽 버튼 (보기 방식 바꾸기) -----
  var bar = el('div', 'toolbar');
  var modeBtn = el('button', 'btn');
  bar.appendChild(modeBtn);
  r.appendChild(bar);

  // ----- 스크롤 보기 -----
  var scrollBox = el('div', 'scrollbox');
  for (var i = 1; i <= count; i++) {
    var fig = el('figure');
    fig.appendChild(img(i, i < 3));
    fig.appendChild(el('figcaption', null, 'p.' + i));
    scrollBox.appendChild(fig);
  }
  r.appendChild(scrollBox);

  // ----- 넘겨보기 -----
  var flipBox = el('div', 'flip');
  var stage = el('div', 'stage');
  stage.tabIndex = 0;
  var nav = el('div', 'flipnav');
  var leftBtn = el('button', 'btn', '‹');
  var rightBtn = el('button', 'btn', '›');
  var counter = el('span', 'counter');
  leftBtn.setAttribute('aria-label', rtl ? T.next : T.prev);
  rightBtn.setAttribute('aria-label', rtl ? T.prev : T.next);
  nav.appendChild(leftBtn); nav.appendChild(counter); nav.appendChild(rightBtn);
  flipBox.appendChild(stage); flipBox.appendChild(nav);
  r.appendChild(flipBox);

  var cur = 1, preloaded = null;
  function show(n) {
    var prevScrollY = window.scrollY; // 스크롤 유지
    cur = Math.max(1, Math.min(count, n));
    stage.textContent = '';
 var currentImg = img(cur, true);
    stage.textContent = '';
    stage.appendChild(currentImg);
    counter.textContent = cur + ' / ' + count;
    // 왼쪽/오른쪽 버튼이 더 갈 곳이 없으면 비활성화
    var leftIsNext = rtl;
    leftBtn.disabled = leftIsNext ? cur >= count : cur <= 1;
    rightBtn.disabled = leftIsNext ? cur <= 1 : cur >= count;
    if (cur < count) { preloaded = img(cur + 1, true); }   // 다음 장 미리 불러오기
    function keepScroll() {
      window.scrollTo({ top: prevScrollY, left: 0, behavior: 'instant' });
    }
    requestAnimationFrame(keepScroll);
    currentImg.addEventListener('load', keepScroll);
  }
  function press(side) {                         // side: 'left' | 'right'
    var forward = (side === 'right') !== rtl;
    show(cur + (forward ? 1 : -1));
  }
  leftBtn.onclick = function () { press('left'); };
  rightBtn.onclick = function () { press('right'); };
  stage.addEventListener('click', function (e) {
    var b = stage.getBoundingClientRect();
    press(e.clientX < b.left + b.width / 2 ? 'left' : 'right');
  });
  document.addEventListener('keydown', function (e) {
    if (flipBox.hidden) return;
    if (e.key === 'ArrowLeft') press('left');
    if (e.key === 'ArrowRight') press('right');
  });
  var sx = null;
  stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (sx == null) return;
    var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) press(dx < 0 ? 'right' : 'left');
  });

  // ----- 보기 방식 전환 -----
  function setMode(m) {
    var flip = m === 'flip';
    flipBox.hidden = !flip; scrollBox.hidden = flip;
    modeBtn.textContent = flip ? T.scroll : T.flip;
    try { localStorage.setItem('readMode', m); } catch (e) {}
    if (flip) show(cur);
  }
  var saved = 'flip';
  try { saved = localStorage.getItem('readMode') || 'flip'; } catch (e) {}
  modeBtn.onclick = function () { setMode(flipBox.hidden ? 'flip' : 'scroll'); };
  setMode(saved);
})();
