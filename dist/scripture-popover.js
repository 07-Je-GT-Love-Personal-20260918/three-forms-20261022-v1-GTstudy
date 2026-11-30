(() => {
  const {parse,views} = globalThis.GTScriptureReferences;
  const references = new WeakMap();
  const pending = new Set();
  const ignore = 'a,button,input,textarea,select,iframe,script,style,code,[data-no-scripture],.scripture-pop';
  let scheduled = false, active = null, list = [], generation = 0, timer = 0;
  let panel, title, versions, status, frame, external, alternate;

  function createPanel() {
    panel = document.createElement('aside');
    panel.id = 'scripturePopover';
    panel.className = 'scripture-pop';
    panel.hidden = true;
    panel.setAttribute('aria-labelledby','scriptureTitle');
    panel.innerHTML = `
      <header class="scripture-top">
        <div><small>和合本修订版 · 2010</small><h2 id="scriptureTitle"></h2></div>
        <button class="scripture-close" type="button" aria-label="关闭经文">×</button>
      </header>
      <label class="scripture-versions">段落 <select aria-label="选择经文章节"></select></label>
      <p class="scripture-status" role="status"></p>
      <iframe title="和合本修订版 2010 经文" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms"></iframe>
      <footer class="scripture-links"><small>译文 © 2006、2010 香港圣经公会</small>
        <div><a class="scripture-external" target="_blank" rel="noopener">在信望爱阅读 ↗</a>
        <a class="scripture-alternate" target="_blank" rel="noopener">在 YouVersion 阅读 ↗</a></div>
      </footer>`;
    document.body.append(panel);
    title = panel.querySelector('h2');
    versions = panel.querySelector('select');
    status = panel.querySelector('[role=status]');
    frame = panel.querySelector('iframe');
    external = panel.querySelector('.scripture-external');
    alternate = panel.querySelector('.scripture-alternate');
    panel.querySelector('.scripture-close').onclick = () => close(true);
    versions.onchange = () => show(Number(versions.value));
  }

  function close(returnFocus = false) {
    if (!active) return;
    generation++;
    clearTimeout(timer);
    frame.onload = null;
    frame.removeAttribute('src');
    panel.hidden = true;
    active.setAttribute('aria-expanded','false');
    if (returnFocus && active.isConnected) active.focus({preventScroll:true});
    active = null;
  }

  function show(index) {
    const selected = list[index];
    if (!selected) return;
    const request = ++generation;
    clearTimeout(timer);
    external.href = selected.fhl;
    alternate.href = selected.bible;
    frame.title = '和合本修订版 2010 · ' + selected.label;
    status.textContent = '正在加载 ' + selected.label + '…';
    frame.onload = () => {
      if (request !== generation) return;
      clearTimeout(timer);
      status.textContent = '如经文区未显示，可使用下方独立入口。';
    };
    timer = setTimeout(() => {
      if (request === generation) status.textContent = '经文来源响应较慢，可使用下方独立入口。';
    },5500);
    frame.src = selected.fhl;
  }

  function position(button) {
    const rect = button.getBoundingClientRect();
    const roomAbove = rect.top - 24;
    const roomBelow = innerHeight - rect.bottom - 24;
    const aboveTrigger = roomAbove > roomBelow;
    panel.classList.toggle('top-edge', aboveTrigger);
    panel.style.setProperty('--verse-room', Math.max(190, aboveTrigger ? roomAbove : roomBelow) + 'px');
    if (innerWidth > 1050) panel.classList.toggle('opposite-side', rect.left > innerWidth / 2);
    else panel.classList.remove('opposite-side');
  }

  function open(button) {
    if (button === active) { close(); return; }
    if (!panel) createPanel();
    close();
    active = button;
    active.setAttribute('aria-expanded','true');
    const reference = references.get(button);
    title.textContent = reference.label;
    list = views(reference);
    versions.replaceChildren(...list.map((item,index) => new Option(item.label,index)));
    versions.parentElement.hidden = list.length <= 1;
    position(button);
    panel.hidden = false;
    show(0);
  }

  function linkText(node) {
    const parent = node.parentElement;
    if (!parent || parent.closest(ignore) || !/[0-9０-９]/.test(node.data)) return;
    const matches = parse(node.data);
    if (!matches.length) return;
    const fragment = document.createDocumentFragment();
    let offset = 0;
    for (const match of matches) {
      fragment.append(node.data.slice(offset,match.index));
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'scripture-ref';
      button.textContent = match.label;
      const term = parent.closest('[data-scripture-search]')?.dataset.scriptureSearch;
      if (term && match.label.toLowerCase().includes(term)) button.classList.add('scripture-search-hit');
      button.setAttribute('aria-label','经文 ' + match.label);
      button.setAttribute('aria-expanded','false');
      button.setAttribute('aria-controls','scripturePopover');
      references.set(button,match);
      fragment.append(button);
      offset = match.end;
    }
    fragment.append(node.data.slice(offset));
    node.replaceWith(fragment);
  }

  function scan(root) {
    if (!root?.isConnected || root.closest?.(ignore)) return;
    const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) linkText(node);
  }

  function queue(...roots) {
    for (const root of roots) if (root) pending.add(root);
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      const roots = [...pending];
      pending.clear();
      scheduled = false;
      if (active && (!active.isConnected || !active.getClientRects().length)) close();
      for (const root of roots) scan(root);
      if (roots.some(root => root.closest('#home') && !root.closest('#courseLayout,#memory'))) {
        document.dispatchEvent(new Event('gt:marked'));
      }
    });
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('.scripture-ref');
    if (trigger) open(trigger);
    else if (active && !panel.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) close(true);
  });
  document.addEventListener('toggle', event => {
    if (active && event.target.tagName === 'DETAILS' && !event.target.open && event.target.contains(active)) close();
  }, true);
  addEventListener('resize', () => { if (active) position(active); }, {passive:true});
  addEventListener('pagehide', () => close());

  scan(document.querySelector('main'));
  document.addEventListener('gt:ready', () => queue(...document.querySelectorAll('#hcContent,#bcContent,#dortContent')));
  document.addEventListener('gt:atlas', () => queue(document.querySelector('#placeStory')));
  document.addEventListener('gt:scripture-content', event => queue(event.detail));
})();
