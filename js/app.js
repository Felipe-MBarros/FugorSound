/* FugorSound — navegação não linear, progresso e tratamento de mídias ausentes */
(function () {
  'use strict';

  var panels = Array.prototype.slice.call(document.querySelectorAll('.panel'));
  var menuLinks = Array.prototype.slice.call(document.querySelectorAll('#menu a'));
  var tracked = menuLinks.filter(function (a) { return a.hasAttribute('data-track'); });
  var visited = {};

  try {
    var saved = JSON.parse(localStorage.getItem('fugorsound-visited') || '[]');
    saved.forEach(function (id) { visited[id] = true; });
  } catch (e) { /* armazenamento indisponível: segue sem persistência */ }

  function saveVisited() {
    try { localStorage.setItem('fugorsound-visited', JSON.stringify(Object.keys(visited))); } catch (e) {}
  }

  function updateProgress() {
    var done = 0;
    tracked.forEach(function (a) {
      var seen = !!visited[a.dataset.go];
      a.classList.toggle('visited', seen);
      if (seen) done++;
    });
    document.getElementById('progress-fill').style.width = (done / tracked.length * 100) + '%';
    document.getElementById('progress-text').textContent =
      done + ' de ' + tracked.length + ' seções visitadas';
  }

  function show(id) {
    if (!document.getElementById('p-' + id)) id = 'home';
    panels.forEach(function (p) { p.hidden = p.id !== 'p-' + id; });
    menuLinks.forEach(function (a) {
      var on = a.dataset.go === id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (id !== 'home') { visited[id] = true; saveVisited(); }
    updateProgress();
    window.scrollTo(0, 0);
    var h = document.querySelector('#p-' + id + ' h2');
    if (h) h.focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent('panelshown', { detail: id }));
  }

  function route() { show(location.hash.replace('#', '') || 'home'); }
  window.addEventListener('hashchange', route);

  /* ---------- mídias ausentes: mostra aviso com o caminho esperado ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.media-slot'), function (slot) {
    var el = slot.querySelector('img, audio, video');
    if (!el) return;
    function check() {
      var missing = false;
      if (el.tagName === 'IMG') missing = el.complete && el.naturalWidth === 0;
      else missing = el.networkState === 3; // NETWORK_NO_SOURCE
      slot.classList.toggle('is-missing', missing);
      if (slot.hasAttribute('data-optional')) slot.hidden = missing; // mídia opcional ausente: some da página
    }
    slot.addEventListener('error', function () { setTimeout(check, 80); }, true);
    check();
    setTimeout(check, 700);
  });

  route();
})();
