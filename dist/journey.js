(() => {
  const links = [...document.querySelectorAll('.journey-node')];
  const relatedLinks = [...document.querySelectorAll('.journey-matrix [data-topic]')];
  const panels = new Map(links.map(link => [link.dataset.topic, document.querySelector(link.hash)]));
  const places = [...document.querySelectorAll('.journey-place[data-related-topic]')];
  const first = links[0].dataset.topic;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function select(id) {
    for (const [topic, panel] of panels) panel.hidden = topic !== id;
    for (const link of [...links, ...relatedLinks]) {
      if (link.dataset.topic === id) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    }
    for (const place of places) {
      place.classList.toggle('place-current', place.dataset.relatedTopic.split(' ').includes(id));
    }
  }

  function fromHash() {
    const id = location.hash.slice(1);
    if (!id) select(first);
    else if (panels.has(id)) select(id);
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-topic],a[data-return-to-map]');
    if (!link || event.button !== 0 || event.metaKey || event.altKey || event.shiftKey || event.ctrlKey) return;
    if (link.hasAttribute('data-return-to-map')) {
      event.preventDefault();
      document.getElementById('journey-top').scrollIntoView({block: 'start'});
      links.find(item => item.hasAttribute('aria-current'))?.focus({preventScroll: true});
      return;
    }
    const id = link.dataset.topic;
    if (!panels.has(id)) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    select(id);
    const panel = panels.get(id);
    panel.querySelector('h2').focus({preventScroll: true});
    if (!reduceMotion.matches && panel.animate) {
      panel.animate([{opacity: .72}, {opacity: 1}], {duration: 180, easing: 'ease-out'});
    }
    if (!link.classList.contains('journey-node')) panel.scrollIntoView({block: 'start'});
  });

  addEventListener('hashchange', fromHash);
  addEventListener('popstate', fromHash);
  select(first);
  fromHash();
})();
