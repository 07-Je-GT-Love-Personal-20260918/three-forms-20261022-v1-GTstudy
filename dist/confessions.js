(() => {
  const panels = [...document.querySelectorAll('[data-confession]')];
  const tabs = [...document.querySelectorAll('[data-confession-tab]')];
  const jump = document.getElementById('confessionJump');
  const select = document.getElementById('confessionTarget');
  const directory = document.querySelector('.edition-directory');
  let current;

  function activate(panel) {
    if (!panel || current === panel) return;
    current = panel;
    for (const item of panels) item.hidden = item !== panel;
    for (const tab of tabs) {
      if (tab.dataset.confessionTab === panel.id) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
    const options = [...panel.querySelectorAll('.original-entry, .original-question, .original-division')];
    select.replaceChildren(...options.map(node => {
      const heading = node.querySelector(':scope > summary b,:scope > h3,:scope > h4');
      const division = node.closest('.original-division');
      const label = heading.textContent.trim();
      const prefix = division && division !== node ? division.querySelector('h3').textContent.split(' ')[0] + ' · ' : '';
      return new Option(prefix + label, node.id);
    }));
    jump.hidden = false;
  }

  function reveal(node, scroll) {
    const panel = node.closest('[data-confession]');
    if (panel) activate(panel);
    let expanded = false;
    for (let item = node; item; item = item.parentElement) {
      if (item.matches('main details:not([open])')) { item.open = true; expanded = true; }
    }
    if (panel && node !== panel && [...select.options].some(option => option.value === node.id)) {
      select.value = node.id;
    }
    if (scroll || expanded) requestAnimationFrame(() => node.scrollIntoView({block: 'start'}));
  }

  function followHash() {
    const id = location.hash.slice(1);
    if (!id) { activate(panels[0]); return; }
    const node = document.getElementById(id);
    if (node) reveal(node, id.startsWith('text-'));
    else if (/^(?:book-|shelf-|books$)/.test(id)) history.replaceState(null, '', location.pathname + location.search);
    else if (id && panels.length) location.replace('study.html' + location.search + location.hash);
  }

  function go(node, scroll) {
    if (location.hash !== '#' + node.id) history.pushState(null, '', '#' + node.id);
    reveal(node, scroll);
  }

  if (panels.length) {
    activate(panels[0]);
    followHash();
    addEventListener('hashchange', followHash);
    jump.addEventListener('submit', event => {
      event.preventDefault();
      const node = document.getElementById(select.value);
      if (node) go(node, true);
    });
    document.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return;
      const link = event.target.closest('a[href^="#"]');
      if (directory.open && (event.target.closest('nav a') || !directory.contains(event.target))) directory.open = false;
      const node = link && document.getElementById(link.hash.slice(1));
      if (!node?.closest('[data-confession]')) return;
      event.preventDefault();
      go(node, !link.hasAttribute('data-confession-tab'));
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && directory.open) {
        directory.open = false;
        directory.querySelector('summary').focus();
      }
    });
  }

  const mask = document.getElementById('creedMask');
  if (!mask) return;
  const next = document.getElementById('creedReveal');
  const progress = document.getElementById('creedProgress');
  const parts = [...document.querySelectorAll('[data-creed-body] p')];
  let covered = [];

  function cover(item, hidden) {
    item.toggleAttribute('data-covered', hidden);
    if (hidden) item.setAttribute('aria-hidden', 'true');
    else item.removeAttribute('aria-hidden');
  }

  function update() {
    next.disabled = covered.length === 0;
    progress.textContent = mask.getAttribute('aria-pressed') === 'true'
      ? '已揭示 ' + (parts.length - covered.length) + ' / ' + parts.length + ' 段' : '';
  }

  mask.closest('.creed-controls').hidden = false;
  mask.onclick = () => {
    const hide = mask.getAttribute('aria-pressed') === 'false';
    mask.setAttribute('aria-pressed', String(hide));
    mask.textContent = hide ? '恢复原文' : '遮住正文';
    covered = hide ? [...parts] : [];
    for (const part of parts) cover(part, hide);
    update();
  };
  next.onclick = () => {
    const item = covered.shift();
    if (item) cover(item, false);
    update();
  };
})();
