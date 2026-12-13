/* TehoCore — comportements des sections AR */
(function () {
  'use strict';

  var pad = function (n) { return ('0' + n).slice(-2); };
  var CFG = window.AR_CONFIG || {};

  function money(cents) {
    var fmt = CFG.moneyFormat || '{{amount_with_comma_separator}} €';
    var v = (cents / 100).toFixed(2).split('.');
    var thou = function (s, sep) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, sep); };
    return fmt
      .replace(/\{\{\s*amount_with_comma_separator\s*\}\}/, thou(v[0], ' ') + ',' + v[1])
      .replace(/\{\{\s*amount_no_decimals_with_comma_separator\s*\}\}/, thou(v[0], ' '))
      .replace(/\{\{\s*amount_no_decimals\s*\}\}/, thou(v[0], ','))
      .replace(/\{\{\s*amount\s*\}\}/, thou(v[0], ',') + '.' + v[1]);
  }

  /* ---------- Comptes à rebours ---------- */
  function initCountdowns(scope) {
    scope.querySelectorAll('[data-ar-countdown]:not([data-ar-ready])').forEach(function (el) {
      el.setAttribute('data-ar-ready', '');
      var end = new Date(el.getAttribute('data-ar-countdown')).getTime();
      var hideTarget = el.closest('[data-ar-hide-on-end]') || el;
      var tick = function () {
        var s = Math.floor((end - Date.now()) / 1000);
        if (isNaN(end) || s <= 0) { hideTarget.hidden = true; return false; }
        var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
        var q = function (k) { return el.querySelector('[data-' + k + ']'); };
        if (q('d')) {
          q('d').textContent = pad(d); q('h').textContent = pad(h); q('m').textContent = pad(m); q('s').textContent = pad(x);
        } else {
          el.textContent = (d ? d + ' pv ' : '') + pad(h) + ':' + pad(m) + ':' + pad(x);
        }
        return true;
      };
      if (tick()) { var t = setInterval(function () { if (!tick()) clearInterval(t); }, 1000); }
    });
  }

  /* ---------- Lecteur vidéo plein écran ---------- */
  var modal;
  function openVideo(type, src) {
    if (!src) return;
    if (!modal) {
      modal = document.createElement('div');
      modal.className = 'ar ar-modal';
      modal.innerHTML = '<div class="ar-modal__in"><button type="button" class="ar-modal__x" aria-label="Sulje">✕</button><div class="ar-modal__slot"></div></div>';
      document.body.appendChild(modal);
      var close = function () { modal.classList.remove('is-open'); modal.querySelector('.ar-modal__slot').innerHTML = ''; };
      modal.querySelector('.ar-modal__x').addEventListener('click', close);
      modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    }
    modal.querySelector('.ar-modal__slot').innerHTML = type === 'iframe'
      ? '<iframe src="' + src + '" allow="autoplay; fullscreen" allowfullscreen></iframe>'
      : '<video src="' + src + '" controls autoplay playsinline></video>';
    modal.classList.add('is-open');
  }
  function initVideos(scope) {
    scope.querySelectorAll('[data-ar-video]:not([data-ar-ready])').forEach(function (b) {
      b.setAttribute('data-ar-ready', '');
      b.addEventListener('click', function () { openVideo(b.getAttribute('data-ar-video'), b.getAttribute('data-src')); });
    });
  }

  /* ---------- Bloc produit ---------- */
  function initProduct(root) {
    if (root.hasAttribute('data-ar-ready')) return;
    root.setAttribute('data-ar-ready', '');
    var data = JSON.parse(root.querySelector('[data-ar-json]').textContent);
    var variants = data.variants;
    var state = { id: data.current };
    var find = function (id) { return variants.filter(function (v) { return String(v.id) === String(id); })[0]; };

    // Galerie
    var main = root.querySelector('[data-ar-main]');
    var thumbs = [].slice.call(root.querySelectorAll('[data-ar-thumb]'));
    var count = root.querySelector('[data-ar-count]');
    var idx = 0;
    var show = function (i, click) {
      if (!thumbs.length) return;
      idx = (i + thumbs.length) % thumbs.length;
      var t = thumbs[idx];
      main.src = t.getAttribute('data-full');
      thumbs.forEach(function (x) { x.classList.toggle('is-active', x === t); });
      if (count) count.textContent = idx + 1;
      if (click && t.getAttribute('data-video-src')) openVideo(t.getAttribute('data-video-type'), t.getAttribute('data-video-src'));
      t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    };
    thumbs.forEach(function (t, i) { t.addEventListener('click', function () { show(i, true); }); });
    var prev = root.querySelector('[data-ar-prev]'), next = root.querySelector('[data-ar-next]');
    if (prev) prev.addEventListener('click', function () { show(idx - 1); });
    if (next) next.addEventListener('click', function () { show(idx + 1); });
    if (main) {
      var x0 = null;
      main.parentNode.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      main.parentNode.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
        x0 = null;
      });
    }

    // Stock
    var stockEls = [].slice.call(root.querySelectorAll('[data-ar-stock]'));
    // Demande
    var demand = root.querySelector('[data-ar-demand]');
    if (demand) {
      var initial = parseInt(demand.getAttribute('data-initial'), 10) || 0;
      var tracked = variants.filter(function (v) { return v.tracked; });
      var pctWrap = demand.querySelector('[data-ar-demand-pctwrap]');
      var bar = demand.querySelector('[data-ar-demand-bar]');
      var fixed = parseInt(demand.getAttribute('data-fixed'), 10);
      var pct = null;
      if (!isNaN(fixed) && fixed > 0) pct = fixed;
      else if (initial && tracked.length) {
        var left = tracked.reduce(function (a, v) { return a + Math.max(0, v.qty); }, 0);
        pct = Math.max(0, Math.min(99, Math.round((initial - left) / initial * 100)));
      }
      if (pct === null) { bar.hidden = true; pctWrap.hidden = true; }
      else {
        demand.querySelector('[data-ar-demand-pct]').textContent = pct + ' %';
        setTimeout(function () { demand.querySelector('[data-ar-demand-fill]').style.width = pct + '%'; }, 200);
      }
    }

    // Variantes
    var idInputs = [].slice.call(root.querySelectorAll('[data-ar-id]'));
    var ctas = [].slice.call(root.querySelectorAll('[data-ar-cta]'));
    var split = root.querySelector('[data-ar-split]');
    var sticky = root.querySelector('[data-ar-sticky]');
    function select(id, fromUser) {
      var v = find(id); if (!v) return;
      state.id = v.id;
      idInputs.forEach(function (i) { i.value = v.id; });
      root.querySelectorAll('[data-ar-variant]').forEach(function (el) {
        var on = el.getAttribute('data-ar-variant') === String(v.id);
        el.classList.toggle('is-active', on);
        var r = el.querySelector('input'); if (r) r.checked = on;
      });
      ctas.forEach(function (b) { b.disabled = !v.available; if (!v.available) b.textContent = 'Loppuunmyyty'; else b.textContent = b.getAttribute('data-label'); });
      if (split) split.textContent = money(Math.round(v.price / 3));
      stockEls.forEach(function (s) {
        var thr = parseInt(s.getAttribute('data-threshold'), 10) || 0;
        var fixedQ = parseInt(s.getAttribute('data-fixed'), 10);
        var q = !isNaN(fixedQ) && fixedQ > 0 ? fixedQ : (v.tracked && v.qty > 0 && v.qty <= thr ? v.qty : 0);
        s.hidden = !q;
        var n = s.querySelector('[data-ar-stock-n]'); if (n) n.textContent = q;
      });
      if (sticky) {
        sticky.querySelector('[data-ar-sticky-name]').textContent = v.title;
        sticky.querySelector('[data-ar-sticky-price]').innerHTML = money(v.price) + (v.compare > v.price ? '<s>' + money(v.compare) + '</s>' : '');
        if (v.image) sticky.querySelector('img').src = v.image;
      }
      if (fromUser && /\/products\//.test(location.pathname) && history.replaceState) {
        var u = new URL(location.href); u.searchParams.set('variant', v.id); history.replaceState({}, '', u);
      }
    }
    root.querySelectorAll('[data-ar-variant] input').forEach(function (i) {
      i.addEventListener('change', function () { select(i.value, true); });
    });
    select(state.id);

    // Frise de livraison
    root.querySelectorAll('[data-ar-tl]').forEach(function (tl) {
      var add = function (d, n) { var r = new Date(d); while (n > 0) { r.setDate(r.getDate() + 1); if (r.getDay() % 6) n--; } return r; };
      var f = function (d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.'; };
      var now = new Date();
      var ship = add(now, parseInt(tl.getAttribute('data-ship'), 10) || 1);
      var del = add(ship, parseInt(tl.getAttribute('data-deliver'), 10) || 4);
      var ds = tl.querySelectorAll('[data-ar-date]');
      ds[0].textContent = f(now); ds[1].textContent = f(ship); ds[2].textContent = f(del);
    });

    // Ajout au panier
    var err = root.querySelector('[data-ar-error]');
    function addToCart(btn) {
      var v = find(state.id);
      if (err) err.hidden = true;
      if (CFG.preview) { document.dispatchEvent(new CustomEvent('ar:added', { detail: { id: state.id } })); return; }
      if (v && v.link) { btn.disabled = true; location.href = v.link; setTimeout(function () { btn.disabled = false; }, 4000); return; }
      if (err) { err.textContent = 'Maksu ei ole vielä käytössä. Ota yhteyttä asiakaspalveluun.'; err.hidden = false; }
      if (window.console) console.warn('TehoCore : stripeLink manquant dans config.js pour « ' + (v && v.title) + ' »');
    }
    ctas.forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); addToCart(b); }); });

    // Barre collante : visible quand le bouton principal n'est plus à l'écran
    var mainCta = root.querySelector('[data-ar-cta-main]');
    if (sticky && mainCta && 'IntersectionObserver' in window) {
      var passed = false;
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { passed = !e.isIntersecting && e.boundingClientRect.top < 0; sticky.classList.toggle('is-on', passed); });
      }).observe(mainCta);
    }
  }

  /* ---------- Avant / après ---------- */
  function initBA(root) {
    if (root.hasAttribute('data-ar-ready')) return;
    root.setAttribute('data-ar-ready', '');
    var wrap = root.querySelector('[data-ar-ba-wrap]');
    var before = root.querySelector('[data-ar-ba-before]');
    var line = root.querySelector('[data-ar-ba-line]');
    var handle = root.querySelector('[data-ar-ba-handle]');
    var after = root.querySelector('[data-ar-ba-after]');
    var drag = false;
    var set = function (p) { p = Math.max(0, Math.min(100, p)); before.style.clipPath = 'inset(0 ' + (100 - p) + '% 0 0)'; line.style.left = handle.style.left = p + '%'; };
    var from = function (e) { var r = wrap.getBoundingClientRect(); var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left; set(x / r.width * 100); };
    wrap.addEventListener('mousedown', function (e) { drag = true; from(e); });
    wrap.addEventListener('touchstart', function (e) { drag = true; from(e); }, { passive: true });
    window.addEventListener('mousemove', function (e) { if (drag) from(e); });
    wrap.addEventListener('touchmove', function (e) { if (drag) from(e); }, { passive: true });
    window.addEventListener('mouseup', function () { drag = false; });
    window.addEventListener('touchend', function () { drag = false; });
    handle.addEventListener('keydown', function (e) { var c = parseFloat(line.style.left) || 50; if (e.key === 'ArrowLeft') set(c - 5); if (e.key === 'ArrowRight') set(c + 5); });
    root.querySelectorAll('[data-ar-ba-tab]').forEach(function (t) {
      t.addEventListener('click', function () {
        root.querySelectorAll('[data-ar-ba-tab]').forEach(function (x) { x.classList.toggle('is-active', x === t); });
        after.src = t.getAttribute('data-src');
        set(50);
      });
    });
    set(50);
  }

  /* ---------- Anneaux ---------- */
  function initRings(scope) {
    var rings = [].slice.call(scope.querySelectorAll('[data-ar-ring]:not([data-ar-ready])'));
    var fill = function (r) {
      var c = r.querySelector('.ar-ring__fg'); var len = 2 * Math.PI * 32;
      c.style.strokeDasharray = len; c.style.strokeDashoffset = len * (1 - (parseFloat(r.getAttribute('data-ar-ring')) || 0) / 100);
    };
    rings.forEach(function (r) {
      r.setAttribute('data-ar-ready', '');
      var c = r.querySelector('.ar-ring__fg'); var len = 2 * Math.PI * 32;
      c.style.strokeDasharray = len; c.style.strokeDashoffset = len;
    });
    if (!('IntersectionObserver' in window)) { rings.forEach(fill); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { fill(e.target); io.unobserve(e.target); } }); }, { threshold: .4 });
    rings.forEach(function (r) { io.observe(r); });
  }

  function init(scope) {
    scope = scope || document;
    initCountdowns(scope);
    initVideos(scope);
    scope.querySelectorAll('[data-ar-product]').forEach(initProduct);
    scope.querySelectorAll('[data-ar-ba]').forEach(initBA);
    initRings(scope);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
  else init();
  document.addEventListener('shopify:section:load', function (e) { init(e.target); });
  window.AR = { init: init, openVideo: openVideo };
})();
