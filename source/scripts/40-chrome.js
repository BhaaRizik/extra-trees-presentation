/* Deck chrome: automatic page numbers and an on-screen control bar (previous, next,
   overview, notes, fullscreen, help). The bar shows when the mouse moves. */
(function () {
  'use strict';
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  slides.forEach(function (s, i) { var p = s.querySelector('.page-num'); if (p) p.textContent = i + 1; });
  if (!window.PA || window.PA.mode !== 'present' || /[?&]noui\b/.test(location.search)) return;
  function key(k) { document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); }
  var bar = document.createElement('nav');
  bar.className = 'et-nav'; bar.setAttribute('aria-label', 'Presentation controls');
  var items = [['\u25C0', 'Previous (\u2190)', function () { PA.prev(); }], ['\u25B6', 'Next (\u2192)', function () { PA.next(); }],
    ['\u25A6', 'All slides (O)', function () { key('o'); }], ['\u270E', 'Speaker notes (N)', function () { key('n'); }],
    ['\u2922', 'Full screen (F)', function () { key('f'); }], ['?', 'Keyboard help (?)', function () { key('?'); }]];
  items.forEach(function (it) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = it[0]; b.title = it[1]; b.setAttribute('aria-label', it[1]);
    b.addEventListener('click', function (e) { e.stopPropagation(); it[2](); b.blur(); });
    bar.appendChild(b);
  });
  var pos = document.createElement('span'); pos.className = 'et-pos'; bar.appendChild(pos);
  document.body.appendChild(bar);
  function upd() { pos.textContent = (PA.index + 1) + ' / ' + PA.total; }
  window.addEventListener('pa:change', upd); upd();
})();
