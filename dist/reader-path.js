(() => {
  const sections = [...document.querySelectorAll('main > [data-reading-path]')];
  const tabs = [...document.querySelectorAll('.reading-tabs [data-path]')];
  const supported = new Set(tabs.map(tab => tab.dataset.path));
  let active;

  function sectionPath(id) {
    const section = document.getElementById(id)?.closest('[data-reading-path]');
    if (section) return section.dataset.readingPath;
    if (/^(?:hc-|map-heidelberg|bc-|map-belgic|dort-|map-dort)/.test(id)) return 'forms';
  }

  function show(path) {
    if (path === active) return;
    active = path;
    for (const section of sections) {
      section.hidden = path !== 'all' && section.dataset.readingPath !== path;
    }
    for (const tab of tabs) {
      if (tab.dataset.path === path) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
  }

  function sync() {
    const path = new URLSearchParams(location.search).get('path');
    const target = sectionPath(location.hash.slice(1));
    show(path === 'all' ? path : target || (supported.has(path) ? path : 'bible'));
  }

  function follow(path, hash) {
    if (!path || path === active || active === 'all') return;
    const url = new URL(location.href);
    url.searchParams.set('path', path);
    url.hash = hash;
    history.pushState(null, '', url);
    show(path);
  }

  const plainClick = event => event.button === 0 && !event.metaKey &&
    !event.ctrlKey && !event.shiftKey && !event.altKey;

  document.addEventListener('click', event => {
    if (!plainClick(event)) return;
    const link = event.target.closest('a');
    if (!link) return;

    if (link.matches('.reading-tabs [data-path], .reading-next')) {
      event.preventDefault();
      const url = new URL(link.href);
      if (url.href !== location.href) history.pushState(null, '', url);
      sync();
      document.getElementById(url.hash.slice(1))?.scrollIntoView({behavior: 'instant'});
      return;
    }

    if (link.getAttribute('href')?.startsWith('#')) {
      follow(sectionPath(link.hash.slice(1)), link.hash);
    }
  }, true);

  document.addEventListener('gt:reveal-note', ({detail: block}) => {
    const section = block.closest('[data-reading-path]');
    if (section) follow(section.dataset.readingPath, section.id);
  });
  addEventListener('popstate', sync);
  addEventListener('hashchange', sync);
  document.addEventListener('gt:ready', sync);
  sync();
})();
