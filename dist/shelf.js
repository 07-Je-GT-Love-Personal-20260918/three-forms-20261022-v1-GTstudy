(() => {
  const directory = document.getElementById('shelf-directory');
  const context = directory.querySelector('.shelf-current');
  const trigger = directory.querySelector('summary');
  const panel = directory.querySelector('.shelf-directory-panel');
  let recent;

  function reveal(fragment, scroll = false) {
    const node = document.getElementById(fragment);
    if (!node) return;
    let opened = false;
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      if (parent.matches('main details:not([open])')) {
        parent.open = true;
        opened = true;
      }
    }
    if (opened || scroll) requestAnimationFrame(() => node.scrollIntoView({block: 'start'}));
  }

  function activeShelf() {
    if (recent?.node.open && Math.abs(scrollY - recent.y) < innerHeight) return recent.node;
    const line = Math.min(110, innerHeight / 4);
    const visible = [...document.querySelectorAll('.shelf-group, .shelf-book, #forms-desk, #reading-paths, .hub-library')]
      .filter(node => node.getClientRects().length);
    return visible.filter(node => {
      const box = node.getBoundingClientRect();
      return box.top <= line && box.bottom >= line;
    }).at(-1);
  }

  function updateContext() {
    const active = activeShelf();
    const book = active?.closest('.shelf-book');
    const group = active?.closest('.shelf-group');
    const title = book?.querySelector('h3').firstChild.textContent.trim() || group?.dataset.label ||
      active?.querySelector('h2')?.textContent.trim();
    if (!title) { context.hidden = true; return; }
    const entry = (id, text) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#' + id;
      link.textContent = text;
      item.append(link);
      return item;
    };
    const heading = document.createElement('strong');
    const list = document.createElement('ul');
    heading.textContent = title;
    if (book) {
      list.append(entry(book.id, '书卷概览'), entry(book.id+'-turn', '经文转折'),
        entry(book.id+'-forms', '三信条对读'));
    } else if (group) {
      for (const card of group.querySelectorAll('.shelf-book')) {
        list.append(entry(card.id, card.querySelector('h3').firstChild.textContent.trim()));
      }
    } else {
      for (const link of active.querySelectorAll('a')) {
        const item = document.createElement('li');
        const destination = document.createElement('a');
        destination.href = link.getAttribute('href');
        destination.textContent = link.querySelector('strong')?.textContent || link.textContent.trim();
        item.append(destination);
        list.append(item);
      }
    }
    context.replaceChildren(heading, list);
    context.hidden = false;
  }

  document.querySelector('main').addEventListener('toggle', event => {
    const node = event.target;
    if (!node.matches('.shelf-group, .shelf-book-depth')) return;
    if (node.open) recent = {node, y: scrollY};
    if (directory.open) updateContext();
  }, true);
  directory.addEventListener('toggle', () => {
    if (!directory.open) return;
    updateContext();
    panel.scrollTop = 0;
  });
  document.addEventListener('click', event => {
    if (!directory.open) return;
    const link = event.target.closest('#shelf-directory-panel a');
    if (link?.getAttribute('href').startsWith('#')) reveal(link.hash.slice(1), true);
    if (link || !directory.contains(event.target)) directory.open = false;
  });
  document.addEventListener('keydown', event => {
    if (!directory.open || event.key !== 'Escape') return;
    directory.open = false;
    trigger.focus({preventScroll: true});
  });
  addEventListener('hashchange', () => reveal(location.hash.slice(1)));
  reveal(location.hash.slice(1));
})();
