/* Landing page: nav hide-on-scroll + scroll reveal. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY; $('#nav').classList.toggle('hide', y > lastY && y > 400); lastY = y;
  }, { passive: true });
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .15 });
  $$('.tile, .cta, .rv').forEach((el, i) => { el.classList.add('reveal'); el.style.transitionDelay = (i % 4) * 90 + 'ms'; io.observe(el); });
})();
