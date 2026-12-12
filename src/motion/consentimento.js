const CHAVE = 'rm_cookie_consent';

function gtag() {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(arguments);
}

function aplicarConsentimento(valor) {
  const concedido = valor === 'accepted' ? 'granted' : 'denied';
  gtag('consent', 'update', { analytics_storage: concedido });
}

function evento(nome, params = {}) {
  if (typeof window.gtag !== 'function') return;
  window.gtag('event', nome, params);
}

function configurarEventos() {
  // Cliques (delegação) - sem dados pessoais
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (!href || href.startsWith('#')) return;

    if (href.includes('wa.me/')) {
      evento('whatsapp_click', { link_location: 'site', link_url: 'https://wa.me/5562982913912' });
      return;
    }
    if (href.startsWith('tel:') || href.startsWith('mailto:')) {
      evento('contact_click', { contact_type: href.startsWith('tel:') ? 'phone' : 'email' });
      return;
    }

    // link externo relevante
    try {
      const url = new URL(href, location.href);
      if (url.origin !== location.origin) {
        evento('outbound_click', { link_domain: url.hostname });
      }
    } catch (_) {}
  }, { passive: true });

  // Profundidade de rolagem simples (50% / 90%), sem conteúdo
  const marcas = new Set();
  const onScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    if (max <= 0) return;
    const pct = (window.scrollY / max) * 100;
    [50, 90].forEach((p) => {
      if (pct >= p && !marcas.has(p)) {
        marcas.add(p);
        evento('scroll_depth', { percent: p });
      }
    });
    if (marcas.has(50) && marcas.has(90)) window.removeEventListener('scroll', onScroll);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}

export function consentimento() {
  const banner = document.getElementById('cookie-banner');
  const aceitar = document.getElementById('cookie-aceitar');
  const rejeitar = document.getElementById('cookie-rejeitar');
  if (!banner || !aceitar || !rejeitar) return;

  const salvo = localStorage.getItem(CHAVE);
  if (salvo === 'accepted' || salvo === 'rejected') {
    aplicarConsentimento(salvo);
    banner.classList.remove('mostra');
    banner.setAttribute('aria-hidden', 'true');
  } else {
    banner.classList.add('mostra');
    banner.setAttribute('aria-hidden', 'false');
  }

  aceitar.addEventListener('click', () => {
    localStorage.setItem(CHAVE, 'accepted');
    aplicarConsentimento('accepted');
    banner.classList.remove('mostra');
    banner.setAttribute('aria-hidden', 'true');
  });
  rejeitar.addEventListener('click', () => {
    localStorage.setItem(CHAVE, 'rejected');
    aplicarConsentimento('rejected');
    banner.classList.remove('mostra');
    banner.setAttribute('aria-hidden', 'true');
  });

  configurarEventos();
}
