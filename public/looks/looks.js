// The few things that answer a guest in the three looks. Every page reads and links without it.
{
  // A: narrow the places by island and guests
  const find = document.querySelector('[data-find]');
  if (find) {
    const tiles = [...document.querySelectorAll('.places .tile')];
    const run = () => {
      const { island, guests } = Object.fromEntries(new FormData(find));
      let shown = 0;
      for (const t of tiles) {
        const fits = (island === 'All' || t.dataset.in === island) && Number(t.dataset.guests) >= Number(guests);
        t.hidden = !fits;
        shown += fits;
      }
      for (const g of document.querySelectorAll('[data-group]')) {
        const n = g.querySelectorAll('.tile:not([hidden])').length;
        g.hidden = n === 0;
        g.querySelector('.count').textContent = `${n} ${n === 1 ? 'place' : 'places'}`;
      }
      document.querySelector('.places').toggleAttribute('data-narrowed', shown < tiles.length);
      document.querySelector('[data-find-count]').textContent = `${shown} ${shown === 1 ? 'place' : 'places'}`;
      document.querySelector('[data-find-none]').hidden = shown > 0;
    };
    find.addEventListener('change', run);
    find.addEventListener('submit', (e) => e.preventDefault());
    run();
  }

  const film = document.querySelector('.film');
  for (const b of document.querySelectorAll('[data-film]')) {
    b.addEventListener('click', () => film.scrollBy({ left: Number(b.dataset.film) * film.clientWidth * 0.7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  }

  // B: the name pointed at shows its photograph and gives the page its island's colour
  const names = document.querySelector('[data-names]');
  if (names) {
    const all = [...names.querySelectorAll('[data-name]')];
    const show = (li) => {
      for (const o of all) o.toggleAttribute('data-on', o === li);
      document.querySelector('.look').dataset.island = li.dataset.in;
    };
    for (const li of all) {
      const h = li.querySelector('h3');
      h.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(li); });
      li.addEventListener('focusin', () => show(li));
    }
  }

  // C: on a small screen the map moves to the card being read; on a wide one a card marks its spot
  const chart = document.querySelector('[data-chart]');
  if (chart) {
    const inner = chart.querySelector('.chart__in');
    const cards = [...document.querySelectorAll('.cards .card')];
    const small = matchMedia('(max-width: 1247px)');
    let active;
    const mark = (card) => {
      active = card;
      for (const el of document.querySelectorAll('[data-dot],[data-tie]')) el.toggleAttribute('data-on', (el.dataset.dot ?? el.dataset.tie) === card?.id);
      if (!small.matches || !card) { inner.style.transform = ''; return; }
      const k = inner.offsetWidth / 500;
      inner.style.transform = `translate(${chart.clientWidth / 2 - card.dataset.x * k}px, ${chart.clientHeight / 2 - card.dataset.y * k}px)`;
    };
    const follow = () => {
      if (!small.matches) return;
      const line = chart.getBoundingClientRect().bottom + 140;
      const now = cards.findLast((c) => c.getBoundingClientRect().top < line) ?? cards[0];
      if (now !== active) mark(now);
    };
    addEventListener('scroll', follow, { passive: true });
    addEventListener('resize', () => { active = null; if (small.matches) follow(); else mark(null); });
    for (const c of cards) {
      c.addEventListener('pointerenter', () => { if (!small.matches) mark(c); });
      c.addEventListener('focusin', () => { if (!small.matches) mark(c); });
    }
    follow();
  }
}
