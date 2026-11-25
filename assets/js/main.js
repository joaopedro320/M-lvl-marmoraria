/* LvL Marmoraria | UI da LP (padrão QH4). Sem bibliotecas. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var anim = root.classList.contains('html-anim');
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  var ano = $('#ano'); if (ano) ano.textContent = new Date().getFullYear();

  /* ---------- topo: borda ao rolar, some ao descer, volta ao subir ---------- */
  var topo = $('#topo'), ultimoY = 0, menuAberto = false;
  function onScrollTopo() {
    var y = window.scrollY || 0;
    topo.classList.toggle('is-rolado', y > 20);
    if (!menuAberto) topo.classList.toggle('is-oculto', y > 480 && y > ultimoY + 4);
    if (y < ultimoY - 4 || y < 480) topo.classList.remove('is-oculto');
    ultimoY = y;
  }
  window.addEventListener('scroll', onScrollTopo, { passive: true });
  onScrollTopo();

  var menuBtn = $('.menu-btn');
  function fecharMenu() { menuAberto = false; topo.classList.remove('menu-aberto'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Abrir menu'); }
  menuBtn.addEventListener('click', function () {
    menuAberto = !menuAberto;
    topo.classList.toggle('menu-aberto', menuAberto);
    menuBtn.setAttribute('aria-expanded', String(menuAberto));
    menuBtn.setAttribute('aria-label', menuAberto ? 'Fechar menu' : 'Abrir menu');
  });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', fecharMenu); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuAberto) { fecharMenu(); menuBtn.focus(); } });

  /* ---------- hero: título palavra a palavra + veios desenhados ---------- */
  $$('.desenha path').forEach(function (p) {
    var len = 3000;
    if (!p.hasAttribute('vector-effect')) { try { len = Math.ceil(p.getTotalLength()) + 4; } catch (e) {} }
    p.style.setProperty('--len', len);
  });
  if (anim) {
    $$('[data-split]').forEach(function (el) {
      var palavras = el.textContent.trim().split(/\s+/);
      el.setAttribute('aria-label', el.textContent.trim());
      el.innerHTML = palavras.map(function (w, i) {
        return '<span class="pal" aria-hidden="true"><span style="--i:' + i + '">' + w.replace(/[&<>"']/g, '') + '</span></span>';
      }).join(' ');
    });
  }
  var hero = $('#hero');
  requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('is-pronto'); }); });

  /* ---------- revelação no scroll ---------- */
  var alvos = $$('.reveal, .desenha:not(.hero-veios .desenha):not(.foto-veio)');
  if ('IntersectionObserver' in window && anim) {
    var obsReveal = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); obsReveal.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    alvos.forEach(function (el) { obsReveal.observe(el); });
  } else { alvos.forEach(function (el) { el.classList.add('is-in'); }); }

  /* ---------- botão de WhatsApp entra depois do hero ---------- */
  var waFlut = $('.wa-flut');
  if ('IntersectionObserver' in window) {
    var obsHero = new IntersectionObserver(function (en) { waFlut.classList.toggle('is-visivel', !en[0].isIntersecting); }, { threshold: .25 });
    obsHero.observe(hero);
  } else { waFlut.classList.add('is-visivel'); }

  /* ---------- abas (serviços e materiais) ---------- */
  $$('[data-abas]').forEach(function (lista) {
    var abas = $$('[role="tab"]', lista);
    var hover = lista.getAttribute('data-abas') === 'servicos' && matchMedia('(hover: hover) and (pointer: fine)').matches;
    function selecionar(aba, foco) {
      if (aba.getAttribute('aria-selected') === 'true') return;
      abas.forEach(function (a) {
        var ativo = a === aba;
        a.setAttribute('aria-selected', String(ativo));
        a.tabIndex = ativo ? 0 : -1;
        var painel = doc.getElementById(a.getAttribute('aria-controls'));
        if (!painel) return;
        painel.hidden = !ativo;
        if (ativo) {
          painel.classList.add('is-in');
          painel.classList.remove('is-entrando'); void painel.offsetWidth; painel.classList.add('is-entrando');
        }
      });
      if (foco) aba.focus();
    }
    abas.forEach(function (aba, i) {
      aba.addEventListener('click', function () { selecionar(aba); });
      if (hover) aba.addEventListener('mouseenter', function () { selecionar(aba); });
      aba.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = abas[(i + 1) % abas.length];
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = abas[(i - 1 + abas.length) % abas.length];
        if (e.key === 'Home') n = abas[0];
        if (e.key === 'End') n = abas[abas.length - 1];
        if (n) { e.preventDefault(); selecionar(n, true); }
      });
    });
  });

  /* ---------- linha do processo preenche com o scroll ---------- */
  var passos = $('#passos'), linha = passos && $('.passos-linha i', passos), tick = false;
  function progresso() {
    tick = false;
    var r = passos.getBoundingClientRect(), vh = window.innerHeight;
    var p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
    linha.style.setProperty('--p', p.toFixed(3));
  }
  if (linha) {
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(progresso); } }, { passive: true });
    progresso();
  }

  /* ---------- galeria + lightbox ---------- */
  var lb = $('#lb'), lbImg = $('img', lb), lbLeg = $('.lb-legenda', lb), itens = $$('#galeria .obra'), atual = 0, origemFoco = null;
  function abrir(i) {
    atual = (i + itens.length) % itens.length;
    var img = $('img', itens[atual]);
    lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
    lbLeg.textContent = $('figcaption', itens[atual]).textContent;
    if (!lb.classList.contains('is-aberto')) { origemFoco = doc.activeElement; lb.classList.add('is-aberto'); doc.body.style.overflow = 'hidden'; $('.lb-fechar', lb).focus(); }
  }
  function fechar() { lb.classList.remove('is-aberto'); doc.body.style.overflow = ''; if (origemFoco) origemFoco.focus(); }
  itens.forEach(function (it, i) { $('button', it).addEventListener('click', function () { abrir(i); }); });
  $('.lb-fechar', lb).addEventListener('click', fechar);
  $('.lb-ant', lb).addEventListener('click', function () { abrir(atual - 1); });
  $('.lb-prox', lb).addEventListener('click', function () { abrir(atual + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  doc.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('is-aberto')) return;
    if (e.key === 'Escape') fechar();
    if (e.key === 'ArrowRight') abrir(atual + 1);
    if (e.key === 'ArrowLeft') abrir(atual - 1);
    if (e.key === 'Tab') { var f = $$('button', lb), pri = f[0], ult = f[f.length - 1]; if (e.shiftKey && doc.activeElement === pri) { e.preventDefault(); ult.focus(); } else if (!e.shiftKey && doc.activeElement === ult) { e.preventDefault(); pri.focus(); } }
  });

  /* ---------- mapa sob demanda ---------- */
  var btnMapa = $('#mapa-carregar');
  if (btnMapa) btnMapa.addEventListener('click', function () {
    var f = doc.createElement('iframe');
    f.title = 'Mapa da LvL Marmoraria em Limeira';
    f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    f.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Estrada LIM 346 km 2,6 Bairro dos Loiolas Limeira SP') + '&output=embed';
    $('#mapa').appendChild(f); btnMapa.remove();
  });

  /* ---------- formulário → WhatsApp ---------- */
  var form = $('#form-orcamento');
  if (!form) return;
  var WA = '5519981382348';
  var btn = $('#f-enviar'), aviso = $('#f-aviso'), tel = $('#f-whats'), iniciou = false;

  tel.addEventListener('input', function () {
    var d = tel.value.replace(/\D/g, '').slice(0, 11), v = d;
    if (d.length > 2) v = '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length > 7) v = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
    tel.value = v;
  });

  function dados() {
    var fd = new FormData(form);
    return {
      nome: (fd.get('nome') || '').trim(),
      whatsapp: (fd.get('whatsapp') || '').trim(),
      local: (fd.get('local') || '').trim(),
      ambientes: fd.getAll('ambiente'),
      material: fd.get('material') || '',
      fase: fd.get('fase') || '',
      detalhes: (fd.get('detalhes') || '').trim(),
      hp: fd.get('empresa') || ''
    };
  }
  function faltando(d) {
    var f = [];
    if (d.nome.length < 2) f.push('nome');
    var dig = d.whatsapp.replace(/\D/g, '');
    if (dig.length < 10 || dig.length > 11) f.push('WhatsApp com DDD');
    if (d.local.length < 3) f.push('cidade e bairro');
    if (!d.ambientes.length) f.push('o que você precisa');
    if (!d.material) f.push('material');
    if (!d.fase) f.push('fase');
    return f;
  }
  function validar() {
    var f = faltando(dados());
    btn.disabled = f.length > 0;
    aviso.textContent = f.length ? 'Falta: ' + f.join(', ') + '.' : 'Tudo certo. É só enviar.';
  }
  form.addEventListener('input', function () {
    if (!iniciou) { iniciou = true; if (window.lvlTrack) window.lvlTrack('form_start', { form: 'orcamento' }); }
    validar();
  });
  form.addEventListener('change', validar);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = dados();
    if (d.hp || faltando(d).length) { validar(); return; }
    var linhas = [
      'Olá! Vim pelo site e quero um orçamento.',
      '',
      '*Nome:* ' + d.nome,
      '*WhatsApp:* ' + d.whatsapp,
      '*Obra em:* ' + d.local,
      '*Preciso de:* ' + d.ambientes.join(', '),
      '*Material:* ' + d.material,
      '*Fase:* ' + d.fase
    ];
    if (d.detalhes) linhas.push('*Detalhes:* ' + d.detalhes);
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(linhas.join('\n'));
    if (window.lvlTrack) window.lvlTrack('form_submit', { form: 'orcamento', material: d.material, fase: d.fase, ambientes: d.ambientes.join('|') });
    try { sessionStorage.setItem('lvl_lead', '1'); } catch (err) {}
    var a = doc.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener';
    doc.body.appendChild(a); a.click(); a.remove();
    btn.disabled = true; aviso.textContent = 'Abrindo o WhatsApp...';
    setTimeout(function () { location.href = 'obrigado.html?origem=formulario'; }, 700);
  });
  validar();
})();
