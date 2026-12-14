(function () {
  'use strict';
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- The shelf ---- */
  var shelf = document.getElementById('shelf-list');
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  // Tag colours: the three bars of "What's in the box".
  var KIND_COLOUR = { 'Energy tool': 'coral', 'Concept': 'coral', 'Live app': 'teal', 'Utility app': 'teal', 'Game': 'ink', 'Kids game': 'ink' };
  (window.PROJECTS || []).forEach(function (p) {
    var tile = el('li', 'tile lift');
    var media = el('div', 'tile-media');
    if (p.shot) {
      var img = el('img');
      img.src = p.shot; img.alt = ''; img.loading = 'lazy'; img.width = 960; img.height = 600;
      media.appendChild(img);
    } else {
      media.appendChild(el('div', 'title', p.title));
    }
    if (p.clip && !still) {
      var v = el('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.src = p.clip;
      v.setAttribute('aria-hidden', 'true');
      media.appendChild(v);
      var play = function () { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); media.classList.add('playing'); };
      var stop = function () { v.pause(); media.classList.remove('playing'); };
      tile.addEventListener('mouseenter', play);
      tile.addEventListener('mouseleave', stop);
      tile.addEventListener('focusin', play);
      tile.addEventListener('focusout', stop);
      // Touch screens have no hover: play while the tile is well inside the screen.
      if (window.matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.intersectionRatio > 0.75) play(); else stop(); });
        }, { threshold: [0, 0.75, 1] }).observe(media);
      }
    }
    media.appendChild(el('div', 'kind ' + (KIND_COLOUR[p.kind] || 'ink'), p.kind));
    tile.appendChild(media);

    var body = el('div', 'tile-body');
    var text = el('div');
    text.appendChild(el('h3', '', p.title));
    text.appendChild(el('p', '', p.desc));
    body.appendChild(text);
    if (p.url) {
      var a = el('a', 'open', 'Open');
      a.href = p.url;
      a.setAttribute('aria-label', 'Open ' + p.title);
      body.appendChild(a);
    } else if (p.note) {
      body.appendChild(el('div', 'note', p.note));
    }
    tile.appendChild(body);
    if (p.special) tile.appendChild(el('p', 'special', p.special));
    shelf.appendChild(tile);
  });

  /* ---- The box: turns with the scroll position, tilts towards the mouse anywhere on the page ---- */
  var card = document.querySelector('.box-card');
  if (!card || still) return;
  var a = -10, tx = 0, ty = 0, raf = 0;
  function apply() {
    card.style.transform = 'rotateY(' + (a + tx).toFixed(1) + 'deg) rotateX(' + (4 + ty).toFixed(1) + 'deg)';
  }
  function onScroll() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      var vh = window.innerHeight || 0;
      if (vh < 200) return;
      var r = card.getBoundingClientRect();
      // Below the middle of the screen: turned right. In the middle: straight. Above: turned left.
      var k = Math.max(-1, Math.min(1, ((r.top + r.height / 2) / vh - 0.5) * 2));
      // Narrow screens get a smaller turn, so the box stays inside the page.
      var next = Math.round(k * (window.innerWidth < 700 ? 18 : 34));
      if (next !== a) { a = next; apply(); }
    });
  }
  // Distance from the middle of the box in box widths and heights. Far away the tilt levels off.
  // Measured on the parent, because the card itself moves.
  var mouse = null;
  function tilt() {
    var e = mouse, r = card.parentElement.getBoundingClientRect();
    mouse = null;
    if (!e || r.bottom < 0 || r.top > window.innerHeight) return;
    tx = Math.tanh((e.clientX - r.left) / r.width - 0.5) * 18;
    ty = Math.tanh((e.clientY - r.top) / r.height - 0.5) * -5;
    apply();
  }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    if (!mouse) requestAnimationFrame(tilt);
    mouse = e;
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () { mouse = null; tx = 0; ty = 0; apply(); });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
