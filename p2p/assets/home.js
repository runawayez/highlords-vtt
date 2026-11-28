/* Navegação da página inicial: menu no celular e destaque da seção visível. */
addEventListener('DOMContentLoaded', () => {
  const nav = document.getElementById('homeNav');
  const alternar = document.getElementById('navToggle');
  if (!nav || !alternar) return;
  const fechar = () => {
    nav.removeAttribute('data-open');
    alternar.setAttribute('aria-expanded', 'false');
    alternar.setAttribute('aria-label', 'Abrir menu de seções');
  };
  alternar.addEventListener('click', () => {
    const abrir = !nav.hasAttribute('data-open');
    nav.toggleAttribute('data-open', abrir);
    alternar.setAttribute('aria-expanded', String(abrir));
    alternar.setAttribute('aria-label', abrir ? 'Fechar menu de seções' : 'Abrir menu de seções');
  });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) fechar(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.hasAttribute('data-open')) { fechar(); alternar.focus(); }
  });

  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const secoes = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (!('IntersectionObserver' in window)) return;
  const visiveis = new Map();
  const observador = new IntersectionObserver((entradas) => {
    for (const e of entradas) visiveis.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
    let melhor = null;
    for (const s of secoes) if ((visiveis.get(s.id) || 0) > (melhor ? visiveis.get(melhor.id) : 0)) melhor = s;
    for (const a of links) {
      if (melhor && a.getAttribute('href') === '#' + melhor.id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  }, { rootMargin: '-72px 0px -45% 0px', threshold: [0, 0.15, 0.4, 0.7] });
  for (const s of secoes) observador.observe(s);
});
