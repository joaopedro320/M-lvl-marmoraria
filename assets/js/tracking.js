/* LvL Marmoraria | eventos de conversão (padrão QH4)
   Envia para o dataLayer (GTM) e, se existirem, para fbq (Meta) e gtag (Google).
   Eventos: whatsapp_click {origem}, clique {nome}, form_start, form_submit, generate_lead (obrigado.html). */
(function () {
  'use strict';
  window.dataLayer = window.dataLayer || [];

  function track(evento, dados) {
    dados = dados || {};
    var payload = { event: evento, pagina: location.pathname };
    for (var k in dados) if (Object.prototype.hasOwnProperty.call(dados, k)) payload[k] = dados[k];
    window.dataLayer.push(payload);
    try {
      if (typeof window.gtag === 'function') window.gtag('event', evento, dados);
      if (typeof window.fbq === 'function') {
        if (evento === 'whatsapp_click') window.fbq('track', 'Contact', { content_name: dados.origem || '' });
        else if (evento === 'generate_lead') window.fbq('track', 'Lead');
        else window.fbq('trackCustom', evento, dados);
      }
    } catch (e) {}
  }
  window.lvlTrack = track;

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('wa.me/') > -1 || href.indexOf('api.whatsapp.com') > -1) {
      track('whatsapp_click', { origem: a.getAttribute('data-wa') || a.getAttribute('data-local') || 'sem-origem' });
    } else if (a.hasAttribute('data-track')) {
      track('clique', { nome: a.getAttribute('data-track') });
    }
  }, true);

  if (document.body && document.body.getAttribute('data-pagina') === 'obrigado') {
    var origem = (location.search.match(/origem=([^&]+)/) || [])[1] || 'direto';
    track('generate_lead', { origem: decodeURIComponent(origem) });
  }
})();
