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
  var KIND_COLOUR = { 'Energy tool': 'coral', 'Concept': 'coral', 'Live app': 'teal', 'Utility app': 'teal', 'Game': 'ink', 'Kids game': 'ink', 'Kids app': 'ink', 'Education': 'teal' };
  // A clip plays while the mouse is on its tile. Touch screens have no hover: there only the row of tiles
  // closest to the middle of the screen plays, and only inside the middle third. The rest stands still.
  var touch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  var clips = new Map(), medias = [], waiting = 0;
  function playCentral() {
    waiting = 0;
    var mid = window.innerHeight / 2, best = window.innerHeight / 6;
    var off = medias.map(function (m) { var r = m.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - mid); });
    off.forEach(function (d) { best = Math.min(best, d); });
    medias.forEach(function (m, i) {
      var clip = clips.get(m);
      if (clip) { clip.central = off[i] <= best + 8; clip.update(); }
    });
  }
  // Text on the tiles is set by setShelfLang, so the language switch in i18n.js can change it.
  var tiles = [];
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
      var clip = {
        pointed: false, central: false,
        update: function () {
          var on = clip.pointed || clip.central;
          if (on === media.classList.contains('playing')) return;
          media.classList.toggle('playing', on);
          if (!on) { v.pause(); return; }
          var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
        }
      };
      clips.set(media, clip);
      var point = function (on) { return function (e) { if (e.pointerType !== 'touch') { clip.pointed = on; clip.update(); } }; };
      tile.addEventListener('pointerenter', point(true));
      tile.addEventListener('pointerleave', point(false));
      if (!touch) { tile.addEventListener('focusin', point(true)); tile.addEventListener('focusout', point(false)); }
    }
    medias.push(media);
    var t = { p: p, kind: el('div', 'kind ' + (KIND_COLOUR[p.kind] || 'ink'), p.kind) };
    media.appendChild(t.kind);
    tile.appendChild(media);

    var body = el('div', 'tile-body');
    var text = el('div');
    text.appendChild(el('h3', '', p.title));
    t.desc = text.appendChild(el('p', '', p.desc));
    if (p.url && p.note) t.note = text.appendChild(el('div', 'note under', p.note));
    body.appendChild(text);
    if (p.url) {
      t.open = el('a', 'open', 'Open');
      t.open.href = p.url;
      body.appendChild(t.open);
    } else if (p.note) {
      t.note = body.appendChild(el('div', 'note', p.note));
    }
    tile.appendChild(body);
    if (p.special) t.special = tile.appendChild(el('p', 'special', p.special));
    shelf.appendChild(tile);
    tiles.push(t);
  });
  window.setShelfLang = function (lang) {
    var L = window.I18N, de = lang === 'de';
    tiles.forEach(function (t) {
      var p = t.p, d = de && p.de || {};
      t.kind.textContent = L ? L.kind(lang, p.kind) : p.kind;
      t.desc.textContent = d.desc || p.desc;
      if (t.special) t.special.textContent = d.special || p.special;
      if (t.note) t.note.textContent = L ? L.note(lang, p.note) : p.note;
      if (t.open) {
        t.open.textContent = L ? L.open(lang) : 'Open';
        t.open.setAttribute('aria-label', t.open.textContent + ' ' + p.title);
      }
    });
  };
  window.setShelfLang('en');
  if (touch && clips.size) {
    var wait = function () { if (!waiting) waiting = requestAnimationFrame(playCentral); };
    window.addEventListener('scroll', wait, { passive: true });
    window.addEventListener('resize', wait);
    wait();
  }

  /* ---- The box: turns with the scroll position, tilts towards the mouse anywhere on
     the page, and turns under a finger that moves sideways on it ---- */
  var card = document.querySelector('.box-card');
  if (!card || still) return;
  var box = card.parentElement, a = 10, tx = 0, ty = 0, raf = 0;
  function apply() {
    card.style.transform = 'rotateY(' + (a + tx).toFixed(1) + 'deg) rotateX(' + (4 + ty).toFixed(1) + 'deg)';
  }
  function onScroll() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      var vh = window.innerHeight || 0;
      if (vh < 200) return;
      var r = box.getBoundingClientRect(), y = Math.max(0, window.scrollY);
      // The box is straight once it has reached the middle of the screen, but never before a short
      // scroll: at the top of the page it always starts turned right, to show that it is 3D.
      // After that it turns left.
      var straight = Math.max(y + r.top + r.height / 2 - vh / 2, vh * 0.16);
      var k = Math.max(-1, Math.min(1, (straight - y) / vh * 2));
      // Narrow screens get a smaller turn, so the box stays inside the page.
      var next = Math.round(k * (window.innerWidth < 700 ? 18 : 34));
      if (next !== a) { a = next; apply(); }
    });
  }
  // Distance from the middle of the box in box widths and heights. Far away the tilt levels off.
  // Measured on the parent, because the card itself moves.
  var mouse = null;
  function tilt() {
    var e = mouse, r = box.getBoundingClientRect();
    mouse = null;
    if (!e || r.bottom < 0 || r.top > window.innerHeight) return;
    tx = Math.tanh((e.clientX - r.left) / r.width - 0.5) * 18;
    ty = Math.tanh((e.clientY - r.top) / r.height - 0.5) * -5;
    apply();
  }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' || finger) return;
    if (!mouse) requestAnimationFrame(tilt);
    mouse = e;
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () { mouse = null; tx = 0; ty = 0; apply(); });
  // Finger or pen: sideways turns the box, the further the harder. It swings back when let go. Up and
  // down scrolls the page as usual (touch-action in styles.css); the browser then cancels the pointer.
  var finger = null;
  box.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' || finger) return;
    finger = { id: e.pointerId, x: e.clientX };
    mouse = null;
    card.classList.remove('released');
    card.classList.add('held');
  });
  window.addEventListener('pointermove', function (e) {
    if (!finger || e.pointerId !== finger.id) return;
    tx = Math.tanh((e.clientX - finger.x) / box.offsetWidth * 1.3) * 42;
    apply();
  }, { passive: true });
  function letGo(e) {
    if (!finger || e.pointerId !== finger.id) return;
    finger = null; tx = 0; ty = 0;
    card.classList.remove('held');
    card.classList.add('released');
    apply();
  }
  window.addEventListener('pointerup', letGo);
  window.addEventListener('pointercancel', letGo);
  card.addEventListener('transitionend', function (e) { if (e.target === card) card.classList.remove('released'); });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
