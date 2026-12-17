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
/* Filas de projetos e de logos: avançam um item por vez (projetos a cada 15 s, logos a cada 3 s). A cópia da fila é só visual (aria-hidden, inerte, sem foco).
   Pausa ao passar o mouse, com foco no teclado ou pelo botão. Sem movimento para quem pede menos animação. */
(function () {
  var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduz) return;
  var PASSO = 3000, en = document.documentElement.lang === 'en';
  var txt = en ? ['Pause motion', 'Resume motion'] : ['Pausar movimento', 'Retomar movimento'];
  var filas = [];
  Array.prototype.forEach.call(document.querySelectorAll('[data-loop]'), function (box) {
    var tr = box.querySelector('.loop-track');
    if (!tr || tr.children.length < 2) return;
    var n = tr.children.length;
    Array.prototype.slice.call(tr.children).forEach(function (k) {
      var c = k.cloneNode(true);
      c.setAttribute('aria-hidden', 'true'); c.setAttribute('inert', '');
      Array.prototype.forEach.call(c.querySelectorAll('a,button,[tabindex]'), function (x) { x.setAttribute('tabindex', '-1'); });
      Array.prototype.forEach.call(c.querySelectorAll('[id]'), function (e) { e.removeAttribute('id'); });
      tr.appendChild(c);
    });
    var f = { box: box, tr: tr, n: n, i: 0, sobre: false };
    box.addEventListener('mouseenter', function () { f.sobre = true; });
    box.addEventListener('mouseleave', function () { f.sobre = false; });
    box.addEventListener('focusin', function () { f.sobre = true; });
    box.addEventListener('focusout', function () { f.sobre = false; });
    tr.addEventListener('transitionend', function () {
      if (f.i >= f.n) { tr.classList.remove('anda'); f.i -= f.n; mover(f); }
    });
    box.classList.add('on');
    filas.push(f);
  });
  function mover(f) { f.tr.style.transform = 'translateX(' + (-f.tr.children[f.i].offsetLeft) + 'px)'; }
  filas.forEach(function (f) {                                // cada fila no seu passo: projetos a cada 15 s, logos a cada 3 s
    setInterval(function () {
      if (f.sobre || f.box.classList.contains('pausa') || document.hidden) return;
      if (f.ultimo && Date.now() - f.ultimo < 4000) return;   // logo depois de um clique na seta, espera
      f.tr.classList.add('anda'); f.i += 1; mover(f);
    }, parseInt(f.box.getAttribute('data-passo'), 10) || PASSO);
  });
  window.addEventListener('resize', function () { filas.forEach(function (f) { f.tr.classList.remove('anda'); mover(f); }); });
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
  filas.forEach(function (f) { if (!f.box.classList.contains('loop-mun')) { botao([f.box], f.box); setas(f); } });
  // setas para passar os projetos à mão
  function setas(f) {
    var en2 = en, w = document.createElement('div'); w.className = 'loop-setas';
    [['ant', en2 ? 'Previous project' : 'Projeto anterior', '\u2039', -1], ['prox', en2 ? 'Next project' : 'Próximo projeto', '\u203A', 1]].forEach(function (d) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'loop-seta loop-seta-' + d[0]; b.setAttribute('aria-label', d[1]); b.textContent = d[2];
      b.addEventListener('click', function () { passa(f, d[3]); });
      w.appendChild(b);
    });
    f.box.appendChild(w);
  }
  function passa(f, dir) {
    if (dir < 0 && f.i === 0) { f.tr.classList.remove('anda'); f.i = f.n; mover(f); void f.tr.offsetWidth; }
    f.tr.classList.add('anda'); f.i += dir; mover(f); f.ultimo = Date.now();
  }
  var mun = filas.filter(function (f) { return f.box.classList.contains('loop-mun'); }).map(function (f) { return f.box; });
  var inst = document.getElementById('instituicoes');
  if (mun.length && inst) botao(mun, inst, 'loop-btn-mun');
})();
