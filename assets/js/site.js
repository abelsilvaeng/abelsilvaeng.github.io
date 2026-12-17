/* Portfólio v5: filtro legado (sem uso na home v5) e abertura de blocos expansíveis por âncora. */
(function () {
  var list = document.getElementById('st-list');
  if (!list) return;
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var items = Array.prototype.slice.call(list.children);
  var label = document.getElementById('st-label');
  var clear = document.getElementById('st-clear');
  var current = null;

  function apply() {
    var n = 0;
    items.forEach(function (li) {
      var show = current === null ? li.hasAttribute('data-sel') : (' ' + li.getAttribute('data-chips') + ' ').indexOf(' ' + current + ' ') > -1;
      li.hidden = !show;
      if (show) n++;
    });
    chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-chip') === current ? 'true' : 'false'); });
    if (current === null) {
      label.textContent = label.getAttribute('data-ini');
    } else {
      var chip = chips.filter(function (c) { return c.getAttribute('data-chip') === current; })[0];
      var name = chip.firstChild.textContent;
      label.textContent = label.getAttribute('data-res') + ' ' + name + ': ' + n + ' ' + label.getAttribute(n === 1 ? 'data-n1' : 'data-n');
    }
    clear.hidden = current === null;
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var id = c.getAttribute('data-chip');
      current = current === id ? null : id;
      apply();
    });
  });
  clear.addEventListener('click', function () { current = null; apply(); });
})();

/* Ancora para um projeto ou fase dentro de um bloco expansivel: abre o bloco antes de rolar. */
(function () {
  function openTo() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var el = document.getElementById(id);
    if (!el) return;
    var n = el, found = false;
    while (n) { if (n.tagName === 'DETAILS' && !n.open) { n.open = true; found = true; } n = n.parentElement; }
    if (found) el.scrollIntoView();
  }
  window.addEventListener('hashchange', openTo);
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (a && a.getAttribute('href') === location.hash) openTo();
  });
  openTo();
})();

/* rodada 6: loop */
/* Fila contínua de projetos e de municípios. A cópia da fila é só visual (aria-hidden, inerte, sem foco).
   Passo: a área visível se renova a cada 15 segundos, igual nas duas filas. Pausa ao passar o mouse, com foco no teclado ou pelo botão. */
(function () {
  var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduz) return;
  var SEG = 15, en = document.documentElement.lang === 'en';
  var txt = en ? ['Pause motion', 'Resume motion'] : ['Pausar movimento', 'Retomar movimento'];
  Array.prototype.forEach.call(document.querySelectorAll('[data-loop]'), function (box) {
    var tr = box.querySelector('.loop-track');
    if (!tr) return;
    Array.prototype.slice.call(tr.children).forEach(function (k) {
      var c = k.cloneNode(true);
      c.setAttribute('aria-hidden', 'true'); c.setAttribute('inert', '');
      Array.prototype.forEach.call(c.querySelectorAll('a,button,[tabindex]'), function (a) { a.setAttribute('tabindex', '-1'); });
      Array.prototype.forEach.call(c.querySelectorAll('[id]'), function (e) { e.removeAttribute('id'); });
      tr.appendChild(c);
    });
    function passo() {
      var vel = Math.max(box.clientWidth, 1) / SEG;            // px por segundo
      tr.style.setProperty('--dur', ((tr.scrollWidth / 2) / vel).toFixed(1) + 's');
    }
    passo(); window.addEventListener('resize', passo);
    box.classList.add('on');
    if (box.classList.contains('loop-mun')) return;          // os municípios dividem um botão só, abaixo dos logos
    botao([box], box);
  });
  var mun = document.querySelectorAll('.loop-mun.on'), inst = document.getElementById('instituicoes');
  if (mun.length && inst) botao(Array.prototype.slice.call(mun), inst, 'loop-btn-mun');
  function botao(boxes, depois, cls) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'loop-btn' + (cls ? ' ' + cls : ''); b.textContent = txt[0]; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      var p = !boxes[0].classList.contains('pausa');
      boxes.forEach(function (x) { x.classList.toggle('pausa', p); });
      b.textContent = txt[p ? 1 : 0]; b.setAttribute('aria-pressed', p ? 'true' : 'false');
    });
    depois.parentNode.insertBefore(b, depois.nextSibling);
  }
})();
