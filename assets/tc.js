/* TehoCore — applique les réglages de config.js à la page (s'exécute avant ar.js) */
(function () {
  'use strict';
  var C = window.TEHOCORE || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var eur = function (n) { return Number(n).toFixed(2).replace('.', ',') + ' €'; };
  var get = function (path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, C); };
  window.AR_CONFIG = { moneyFormat: '{{amount_with_comma_separator}} €', preview: !!C.preview };

  /* Textes simples : data-tc="offer.title", data-tc="company.email"… */
  $$('[data-tc]').forEach(function (el) {
    var v = get(el.getAttribute('data-tc'));
    if (v == null || v === '') { if (el.hasAttribute('data-tc-optional')) el.hidden = true; return; }
    el.textContent = v;
    if (el.tagName === 'A' && el.getAttribute('data-tc') === 'company.email') el.href = 'mailto:' + v;
  });
  $$('[data-tc-href]').forEach(function (el) {
    var v = get(el.getAttribute('data-tc-href'));
    if (!v) { el.hidden = true; return; }
    el.href = v;
  });
  $$('[data-tc-social-col]').forEach(function (col) {
    if (!$$('[data-tc-href]', col).some(function (a) { return !a.hidden; })) col.hidden = true;
  });

  /* Fin d'offre : bandeau, pastille, encart */
  if (C.offer && C.offer.end) $$('[data-ar-countdown]').forEach(function (el) { el.setAttribute('data-ar-countdown', C.offer.end); });
  $$('[data-ar-demand]').forEach(function (el) { el.setAttribute('data-initial', C.demandInitial || 0); });
  $$('[data-ar-tl]').forEach(function (el) {
    if (C.shipDays != null) el.setAttribute('data-ship', C.shipDays);
    if (C.deliverDays != null) el.setAttribute('data-deliver', C.deliverDays);
  });

  /* Note des avis */
  if (C.rating && C.rating.value) {
    $$('[data-tc-rating]').forEach(function (el) {
      el.hidden = false;
      $$('[data-tc-rating-value]', el).forEach(function (x) { x.textContent = C.rating.value; });
      $$('[data-tc-rating-count]', el).forEach(function (x) { x.textContent = C.rating.count; });
    });
  }

  /* Avis clients */
  var row = $('[data-tc-reviews]');
  if (row && C.reviews && C.reviews.length) {
    row.innerHTML = C.reviews.map(function (r) {
      var n = Math.max(1, Math.min(5, r.stars || 5));
      return '<article class="ar-rev">' +
        (r.photo ? '<div class="ar-rev__img"><img src="' + esc(r.photo) + '" alt="" width="700" height="600" loading="lazy"></div>' : '') +
        '<div class="ar-rev__b"><div class="ar-rev__top"><span class="ar-stars">' + '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n) + '</span><span>' + esc(r.name) + '</span></div>' +
        (r.title ? '<h3 class="ar-rev__t">' + esc(r.title) + '</h3>' : '') +
        '<div class="ar-rev__txt"><p>' + esc(r.text) + '</p></div>' +
        (r.verified === false ? '' : '<span class="ar-rev__ok">✓ Varmistettu ostos</span>') + '</div></article>';
    }).join('');
    $$('[data-tc-reviews-section]').forEach(function (s) { s.hidden = false; });
  }

  /* Résultats de l'enquête clients */
  var res = $('[data-tc-results]');
  if (res && C.results && C.results.items && C.results.items.length) {
    res.innerHTML = C.results.items.map(function (r) {
      var fill = Math.max(0, Math.min(100, parseFloat(String(r.value).replace(',', '.')) || 100));
      return '<div class="ar-ring" data-ar-ring="' + fill + '"><div class="ar-ring__c"><svg viewBox="0 0 72 72"><circle class="ar-ring__bg" cx="36" cy="36" r="32"/><circle class="ar-ring__fg" cx="36" cy="36" r="32"/></svg>' +
        '<span class="ar-ring__v">' + esc(r.value) + '</span></div><div class="ar-ring__t"><p>' + esc(r.text) + '</p></div></div>';
    }).join('');
    var src = $('[data-tc-results-source]');
    if (src && C.results.source) { src.textContent = 'Lähde: ' + C.results.source; src.hidden = false; }
    $$('[data-tc-results-section]').forEach(function (s) { s.hidden = false; });
  }

  /* Bulles vidéo */
  var st = $$('[data-tc-stories]');
  if (st.length && C.stories && C.stories.length) {
    var html = C.stories.map(function (s) {
      return '<button type="button" class="ar-story" data-ar-video="video" data-src="' + esc(s.video) + '"><span class="ar-story__ring">' +
        '<img src="' + esc(s.thumb) + '" alt="" width="72" height="72" loading="lazy"><span class="ar-story__play"><svg class="ar-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span></span>' +
        '<span class="ar-story__l">' + esc(s.label) + '</span></button>';
    }).join('');
    st.forEach(function (el) { el.innerHTML = html; el.closest('[data-tc-stories-section]').hidden = false; });
  }

  /* Galerie produit */
  var thumbs = $('.ar-thumbs');
  if (thumbs && C.gallery && C.gallery.length) {
    thumbs.innerHTML = C.gallery.map(function (g, i) {
      var isV = typeof g === 'object';
      var src = isV ? g.thumb : g;
      return '<button type="button" class="ar-thumb' + (i ? '' : ' is-active') + '" data-ar-thumb data-full="' + esc(src) + '"' +
        (isV ? ' data-video-type="video" data-video-src="' + esc(g.video) + '"' : '') + ' aria-label="Media ' + (i + 1) + '">' +
        '<img src="' + esc(src) + '" alt="" width="200" height="200" loading="lazy">' + (isV ? '<span class="ar-thumb__play">▶</span>' : '') + '</button>';
    }).join('');
    var first = C.gallery[0]; var main = $('[data-ar-main]');
    if (main) main.src = typeof first === 'object' ? first.thumb : first;
    $$('[data-tc-total]').forEach(function (x) { x.textContent = C.gallery.length; });
  }

  /* Formules : prix, noms, images, liens, stock */
  if (C.variants && C.variants.length) {
    $$('[data-ar-product]').forEach(function (root) {
      var js = $('[data-ar-json]', root); if (!js) return;
      var data = JSON.parse(js.textContent);
      var home = root.hasAttribute('data-tc-home');
      var def = (home ? C.defaultVariantHome : C.defaultVariant) || 1;
      data.variants.forEach(function (v, i) {
        var c = C.variants[i]; if (!c) return;
        v.title = c.name; v.price = Math.round(c.price * 100); v.compare = c.compare ? Math.round(c.compare * 100) : 0;
        v.link = c.stripeLink || ''; v.tracked = c.stock != null; v.qty = c.stock || 0; v.image = c.image || null; v.available = c.stock !== 0;
        var lab = $('[data-ar-variant="' + v.id + '"]', root); if (!lab) return;
        var name = $('.ar-variant__name', lab); if (name) name.textContent = c.name;
        var pr = $('.ar-variant__price', lab);
        if (pr) pr.innerHTML = eur(c.price) + (c.compare > c.price ? '<s>' + eur(c.compare) + '</s>' : '');
        var save = $('.ar-save', lab);
        if (c.compare > c.price) {
          if (!save) { save = document.createElement('span'); save.className = 'ar-save'; $('.ar-variant__row', lab).after(save); }
          save.textContent = 'Säästä ' + eur(c.compare - c.price);
        } else if (save) save.remove();
        var im = $('.ar-variant__img', lab); if (im && c.image) im.src = c.image;
      });
      var d = data.variants[def - 1] || data.variants[0];
      data.current = d.id;
      js.textContent = JSON.stringify(data);
    });
  }

  /* Données structurées pour Google */
  if (C.variants && $('[data-ar-product]') && /tuote/.test(location.pathname)) {
    var ld = { '@context': 'https://schema.org', '@type': 'Product', name: 'TehoCore-vatsavyö', brand: { '@type': 'Brand', name: 'TehoCore' },
      image: (C.gallery || []).filter(function (g) { return typeof g === 'string'; }).map(function (g) { return (C.siteUrl || '') + '/' + g; }),
      description: 'EMS-vyö vatsalihasten vahvistamiseen ja kiinteyttämiseen 15 minuutissa päivässä.',
      offers: C.variants.map(function (v) { return { '@type': 'Offer', name: v.name, price: v.price, priceCurrency: 'EUR', availability: v.stock === 0 ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock', url: (C.siteUrl || '') + '/tuote.html' }; }) };
    if (C.rating && C.rating.value) ld.aggregateRating = { '@type': 'AggregateRating', ratingValue: String(C.rating.value).replace(',', '.'), reviewCount: C.rating.count };
    var s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); document.head.appendChild(s);
  }

  /* Menu mobile */
  var burger = $('[data-tc-burger]');
  if (burger) burger.addEventListener('click', function () {
    var open = document.body.classList.toggle('tc-menu-open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* Consentement + Google tag (chargé uniquement après acceptation) */
  if (C.googleTagId) {
    var KEY = 'tehocore-consent';
    var read = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
    var save = function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} };
    var load = function () {
      var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.googleTagId);
      document.head.appendChild(g);
      window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', C.googleTagId);
    };
    var choice = read();
    if (choice === 'yes') load();
    else if (choice !== 'no') {
      var b = document.createElement('div');
      b.className = 'tc-consent'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Evästeet');
      b.innerHTML = '<p>Käytämme evästeitä mainonnan ja kävijäseurannan mittaamiseen vain suostumuksellasi. <a href="tietosuojaseloste.html">Lue lisää</a></p>' +
        '<div><button type="button" data-v="no">Hylkää</button><button type="button" data-v="yes">Hyväksy</button></div>';
      document.body.appendChild(b);
      b.addEventListener('click', function (e) {
        var v = e.target.getAttribute && e.target.getAttribute('data-v'); if (!v) return;
        save(v); b.remove(); if (v === 'yes') load();
      });
    }
  }
  $$('[data-tc-consent-reset]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); try { localStorage.removeItem('tehocore-consent'); } catch (x) {} location.reload(); });
  });
})();
