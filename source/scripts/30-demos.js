/* Wires TreeViz into the deck.
   1. Demo slides (.demo[data-demo]): the deck's build steps drive the demonstration, so
      the arrow keys / clicker walk through it; the on-slide buttons do the same via PA.go.
   2. The playground (.playground): its own algorithm selector, step controls, autoplay,
      step list, side-by-side comparison and simulation settings. */
(function () {
  'use strict';
  if (!window.TreeViz || !window.PA) return;
  var TV = window.TreeViz, PA = window.PA;
  var LIVE = PA.mode === 'present';
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var DEFAULTS = { seed: 8, nTrees: 3, maxFeatures: 2, k: 1, rfBoot: true, etBoot: false };
  var STAR = [5, 5];

  function btn(label, act, extra) { return '<button type="button" class="pg-btn ' + (extra || '') + '" data-act="' + act + '"><span>' + label + '</span></button>'; }
  var ICON = { prev: '\u25C0', next: '\u25B6', play: '\u25B6\uFE0E Play', pause: '\u275A\u275A Pause', restart: '\u21BA Restart' };
  function blurSoon(e) { var b = e.target.closest('button,input'); if (b && b.type !== 'range') setTimeout(function () { b.blur(); }, 0); }

  /* ---------------- 1. demo slides ---------------- */
  document.querySelectorAll('.demo[data-demo]').forEach(function (host) {
    var alg = host.getAttribute('data-demo'), slide = host.closest('.slide'), idx = slides.indexOf(slide);
    var stage = host.querySelector('.demo-stage');
    var viz = TV.create(stage, { alg: alg, opt: { alg: alg, seed: DEFAULTS.seed, nTrees: 3, maxFeatures: 2, k: 1, bootstrap: alg === 'rf' }, star: STAR });
    var n = viz.steps.length, timer = null;
    var bar = host.querySelector('.demo-bar');
    var dots = '';
    for (var i = 0; i < n; i++) dots += '<button type="button" class="pg-dot" data-go="' + i + '" title="' + viz.title(i) + '"><span>' + (i + 1) + '</span></button>';
    bar.innerHTML = btn(ICON.restart, 'restart') + btn(ICON.prev, 'prev', 'sq') + btn(ICON.play, 'play', 'wide') + btn(ICON.next, 'next', 'sq') +
      '<div class="pg-dots">' + dots + '</div><span class="pg-hint">or press \u2192</span>';
    function sync(s) {
      viz.go(s);
      bar.querySelectorAll('.pg-dot').forEach(function (d, k) { d.classList.toggle('on', k === s); d.classList.toggle('done', k < s); });
    }
    function goDeck(s) { PA.go(idx, { step: Math.max(0, Math.min(n - 1, s)) }); }
    function stop() { if (timer) { clearTimeout(timer); timer = null; } bar.querySelector('[data-act=play]').innerHTML = ICON.play; }
    function tick() {
      if (PA.index !== idx) return stop();
      if (PA.step >= n - 1) return stop();
      goDeck(PA.step + 1);
      timer = setTimeout(tick, viz.duration(PA.step) * 1000);
    }
    bar.addEventListener('click', function (e) {
      blurSoon(e);
      var b = e.target.closest('button'); if (!b) return;
      var a = b.getAttribute('data-act'), g = b.getAttribute('data-go');
      if (g !== null) { stop(); goDeck(+g); return; }
      if (a === 'next') { stop(); goDeck(PA.step + 1); }
      if (a === 'prev') { stop(); goDeck(PA.step - 1); }
      if (a === 'restart') { stop(); goDeck(0); viz.replay(); }
      if (a === 'play') {
        if (timer) return stop();
        if (PA.step >= n - 1) { goDeck(0); viz.replay(); }
        b.innerHTML = ICON.pause; timer = setTimeout(tick, 900);
      }
    });
    window.addEventListener('pa:change', function (e) {
      if (e.detail.index !== idx) { stop(); return; }
      sync(Math.min(n - 1, e.detail.step));
    });
    sync(LIVE ? 0 : n - 1);
  });

  /* ---------------- 2. playground ---------------- */
  var pg = document.querySelector('.playground');
  if (!pg) return;
  var pslide = pg.closest('.slide'), pidx = slides.indexOf(pslide);
  var set = Object.assign({}, DEFAULTS), mode = 'compare', vizs = [], i = 0, timer = null;

  pg.innerHTML =
    '<div class="pg-panel">' +
      '<div class="pg-group"><div class="pg-lab">Algorithm</div><div class="pg-seg" data-k="mode">' +
        btn('Random Forest', 'mode:rf', 'rf') + btn('Extra Trees', 'mode:et', 'et') + btn('Compare side by side', 'mode:compare', 'both') + '</div></div>' +
      '<div class="pg-group"><div class="pg-lab">Simulation settings <span class="pg-sub">educational, not all scikit-learn defaults</span></div>' +
        '<label class="pg-row"><span>Trees in the forest</span><input type="range" min="1" max="9" step="1" data-set="nTrees"><b data-out="nTrees"></b></label>' +
        '<div class="pg-row"><span>Features per split<br><small>max_features (scikit-learn \u201csqrt\u201d = 1)</small></span><div class="pg-seg small" data-k="maxFeatures">' + btn('1', 'mf:1') + btn('2', 'mf:2') + '</div></div>' +
        '<label class="pg-row"><span>Random thresholds per feature<br><small>Extra Trees only (scikit-learn = 1)</small></span><input type="range" min="1" max="5" step="1" data-set="k"><b data-out="k"></b></label>' +
        '<div class="pg-row"><span>Bootstrap sampling<br><small>scikit-learn default: RF on, ET off</small></span><span class="pg-checks">' +
          '<label class="pg-check rf"><input type="checkbox" data-set="rfBoot"> RF</label><label class="pg-check et"><input type="checkbox" data-set="etBoot"> ET</label></span></div>' +
        '<div class="pg-row"><span>Random draw <b data-out="seed"></b></span><span>' + btn('New random draw', 'reseed', 'small') + '</span></div>' +
        btn('Reset to demo settings', 'reset', 'link') +
      '</div>' +
    '</div>' +
    '<div class="pg-main">' +
      '<div class="pg-bar">' + btn(ICON.restart, 'restart') + btn(ICON.prev + ' Previous', 'prev') + btn(ICON.play, 'play', 'wide') + btn(ICON.pause, 'pause', 'wide') +
        btn('Next ' + ICON.next, 'next') + btn('\u2630 All steps', 'all', 'toggle') + '<span class="pg-pos"></span></div>' +
      '<ol class="pg-list" hidden></ol>' +
      '<div class="pg-views"></div>' +
    '</div>';
  var views = pg.querySelector('.pg-views'), list = pg.querySelector('.pg-list');

  function optFor(alg) { return { alg: alg, seed: set.seed, nTrees: set.nTrees, maxFeatures: set.maxFeatures, k: set.k, bootstrap: alg === 'rf' ? set.rfBoot : set.etBoot }; }
  function build() {
    var phase = vizs.length ? vizs[0].phase() : null;
    views.innerHTML = '';
    views.className = 'pg-views ' + (mode === 'compare' ? 'two' : 'one');
    var algs = mode === 'compare' ? ['rf', 'et'] : [mode];
    vizs = algs.map(function (a) {
      var box = document.createElement('div'); box.className = 'pg-view'; views.appendChild(box);
      return TV.create(box, { alg: a, opt: optFor(a), star: STAR, compact: mode === 'compare' });
    });
    var k = phase ? vizs[0].steps.indexOf(phase) : 0;
    show(k < 0 ? Math.min(i, vizs[0].steps.length - 1) : k);
    refreshUI();
  }
  function n() { return vizs[0].steps.length; }
  function show(s) {
    i = Math.max(0, Math.min(n() - 1, s));
    vizs.forEach(function (v) { v.go(i); });
    pg.querySelector('.pg-pos').textContent = 'Step ' + (i + 1) + ' of ' + n() + ': ' + vizs[0].title(i).replace('Random Forest', '').trim();
    if (mode === 'compare') pg.querySelector('.pg-pos').textContent = 'Step ' + (i + 1) + ' of ' + n();
    list.innerHTML = vizs[0].steps.map(function (p, k) {
      var t = mode === 'compare' ? TV.TITLES.rf[p] + (TV.TITLES.et[p] !== TV.TITLES.rf[p] ? ' / ' + TV.TITLES.et[p] : '') : vizs[0].title(k);
      return '<li class="' + (k === i ? 'on' : k < i ? 'done' : '') + '"><button type="button" data-go="' + k + '">' + (k + 1) + '. ' + t + '</button></li>';
    }).join('');
  }
  function stop() { if (timer) { clearTimeout(timer); timer = null; } pg.classList.remove('playing'); }
  function tick() {
    if (PA.index !== pidx || i >= n() - 1) return stop();
    show(i + 1);
    timer = setTimeout(tick, Math.max.apply(null, vizs.map(function (v) { return v.duration(i); })) * 1000);
  }
  function refreshUI() {
    pg.querySelectorAll('[data-act^="mode:"]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-act') === 'mode:' + mode); });
    pg.querySelectorAll('[data-act^="mf:"]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-act') === 'mf:' + set.maxFeatures); });
    pg.querySelectorAll('input[type=range]').forEach(function (r) { r.value = set[r.getAttribute('data-set')]; });
    pg.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.checked = !!set[c.getAttribute('data-set')]; });
    pg.querySelectorAll('[data-out]').forEach(function (o) { var k = o.getAttribute('data-out'); o.textContent = k === 'seed' ? '#' + set.seed : set[k]; });
    var kRow = pg.querySelector('[data-set=k]').closest('.pg-row'); kRow.classList.toggle('off', mode === 'rf');
  }
  function apply() { vizs.forEach(function (v) { v.set(optFor(v.alg)); }); refreshUI(); show(i); }

  pg.addEventListener('click', function (e) {
    blurSoon(e);
    var b = e.target.closest('button'); if (!b) return;
    var a = b.getAttribute('data-act') || '', g = b.getAttribute('data-go');
    if (g !== null) { stop(); show(+g); return; }
    if (a.indexOf('mode:') === 0) { stop(); mode = a.slice(5); build(); return; }
    if (a.indexOf('mf:') === 0) { set.maxFeatures = +a.slice(3); apply(); return; }
    switch (a) {
      case 'next': stop(); show(i + 1); break;
      case 'prev': stop(); show(i - 1); break;
      case 'restart': stop(); vizs.forEach(function (v) { v.replay(); }); show(0); break;
      case 'play': if (timer) break; if (i >= n() - 1) show(0); pg.classList.add('playing'); timer = setTimeout(tick, 700); break;
      case 'pause': stop(); break;
      case 'all': list.hidden = !list.hidden; b.classList.toggle('on', !list.hidden); break;
      case 'reseed': set.seed += 1; apply(); break;
      case 'reset': stop(); set = Object.assign({}, DEFAULTS); apply(); break;
    }
  });
  pg.addEventListener('input', function (e) {
    var t = e.target, k = t.getAttribute('data-set'); if (!k) return;
    set[k] = t.type === 'checkbox' ? t.checked : +t.value;
    apply();
  });
  pg.addEventListener('change', function (e) { var t = e.target; if (t.type === 'range' || t.type === 'checkbox') setTimeout(function () { t.blur(); }, 0); });
  window.addEventListener('pa:change', function (e) { if (e.detail.index !== pidx) stop(); });

  build();
  if (!LIVE) show(vizs[0].steps.indexOf('best'));
})();
