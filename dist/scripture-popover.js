(() => {
  const {parse,views} = globalThis.GTScriptureReferences;
  const references = new WeakMap();
  const localBooks = new Map();
  const pending = new Set();
  const ignore = 'a,button,input,textarea,select,iframe,script,style,code,[data-no-scripture],.scripture-pop';
  let scheduled = false, active = null, list = [], generation = 0, timer = 0, mode = 'local';
  let panel, title, versions, status, passage, frame, external, alternate;

  function createPanel() {
    panel = document.createElement('aside');
    panel.id = 'scripturePopover';
    panel.className = 'scripture-pop';
    panel.hidden = true;
    panel.setAttribute('aria-labelledby','scriptureTitle');
    panel.innerHTML = `
      <header class="scripture-top">
        <div><small>经文对读</small><h2 id="scriptureTitle"></h2></div>
        <button class="scripture-close" type="button" aria-label="关闭经文">×</button>
      </header>
      <div class="scripture-modes" role="group" aria-label="选择经文译本">
        <button type="button" data-verse-mode="local" aria-pressed="true">新标点和合本</button>
        <button type="button" data-verse-mode="online" aria-pressed="false">和合本修订版 2010</button>
      </div>
      <label class="scripture-versions">段落 <select aria-label="选择经文章节"></select></label>
      <p class="scripture-status" role="status"></p>
      <div class="scripture-passage" aria-label="新标点和合本经文" tabindex="0"></div>
      <iframe title="和合本修订版 2010 经文" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms" hidden></iframe>
      <footer class="scripture-links"><small class="scripture-license"></small>
        <div><a class="scripture-external" target="_blank" rel="noopener">2010 · 信望爱 ↗</a>
        <a class="scripture-alternate" target="_blank" rel="noopener">2010 · YouVersion ↗</a></div>
      </footer>`;
    document.body.append(panel);
    title = panel.querySelector('h2');
    versions = panel.querySelector('select');
    status = panel.querySelector('[role=status]');
    passage = panel.querySelector('.scripture-passage');
    frame = panel.querySelector('iframe');
    external = panel.querySelector('.scripture-external');
    alternate = panel.querySelector('.scripture-alternate');
    panel.querySelector('.scripture-close').onclick = () => close(true);
    versions.onchange = () => show(Number(versions.value));
    for (const button of panel.querySelectorAll('[data-verse-mode]')) {
      button.onclick = () => {
        if (mode === button.dataset.verseMode) return;
        mode = button.dataset.verseMode;
        for (const item of panel.querySelectorAll('[data-verse-mode]')) {
          item.setAttribute('aria-pressed', String(item === button));
        }
        show(Number(versions.value));
      };
    }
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

  function localBook(code) {
    if (!localBooks.has(code)) {
      const asset = new URL('assets/bible/' + code + '.json', document.baseURI);
      const request = fetch(asset).then(response => {
        if (!response.ok) throw new Error('Book unavailable');
        return response.json();
      }).catch(error => {
        localBooks.delete(code);
        throw error;
      });
      localBooks.set(code, request);
    }
    return localBooks.get(code);
  }

  async function showLocal(selected, request) {
    status.textContent = '正在读取本站经文…';
    try {
      const book = await localBook(selected.code);
      if (request !== generation) return;
      const entries = Object.entries(book[selected.chapter] ?? {}).filter(([key]) => {
        const number = Number(key);
        return number >= selected.from && (!selected.to || number <= selected.to);
      });
      const rows = entries.map(([number, text]) => {
        const row = document.createElement('p');
        const verse = document.createElement('sup');
        verse.textContent = number;
        row.append(verse, document.createTextNode(text));
        return row;
      });
      passage.replaceChildren(...rows);
      passage.scrollTop = 0;
      status.textContent = rows.length
        ? rows.length + (rows.length > 2 ? ' 节 · 可滚动阅读全段' : ' 节 · 本站经文')
        : '此节号在本站译本中没有独立条目，可查看 2010 版。';
    } catch {
      if (request !== generation) return;
      status.textContent = '本站经文暂未加载。请重试，或打开下方的 2010 版入口。';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = '重试';
      retry.onclick = () => show(Number(versions.value));
      passage.replaceChildren(retry);
    }
  }

  function show(index) {
    const selected = list[index];
    if (!selected) return;
    const request = ++generation;
    clearTimeout(timer);
    frame.onload = null;
    frame.removeAttribute('src');
    external.href = selected.fhl;
    alternate.href = selected.bible;
    const useLocal = mode === 'local';
    panel.querySelector('.scripture-license').textContent = useLocal
      ? '新标点和合本 · eBible.org 公版' : '2010 译文 © 香港圣经公会';
    frame.hidden = useLocal;
    passage.hidden = !useLocal;
    if (useLocal) {
      passage.replaceChildren();
      void showLocal(selected, request);
      return;
    }
    frame.title = '和合本修订版 2010 · ' + selected.label;
    status.textContent = '正在打开信望爱授权的 2010 版…';
    frame.onload = () => {
      if (request !== generation) return;
      clearTimeout(timer);
      status.textContent = '若此处空白，可切回本站经文，或另开下方的 2010 版入口。';
    };
    timer = setTimeout(() => {
      if (request !== generation) return;
      frame.onload = null;
      frame.removeAttribute('src');
      frame.hidden = true;
      status.textContent = '2010 版暂未响应。可切回本站经文，或另开下方入口。';
    },4200);
    frame.src = selected.fhl.replace('/new/read.php', '/gbdoc/new/read.php');
  }

  function position(button) {
    const rect = button.getBoundingClientRect();
    const roomAbove = rect.top - 24;
    const roomBelow = innerHeight - rect.bottom - 24;
    const aboveTrigger = roomAbove > roomBelow;
    panel.classList.toggle('top-edge', aboveTrigger);
    panel.style.setProperty('--verse-room', Math.max(270, aboveTrigger ? roomAbove : roomBelow) + 'px');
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
