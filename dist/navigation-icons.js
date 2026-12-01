(() => {
  const shapes = {
    back:'M20 12H4m6-6-6 6 6 6', forward:'M4 12h16m-6-6 6 6-6 6',
    home:'m3 10 9-7 9 7v10H3zM9 20v-6h6v6', top:'M12 20V5m-6 6 6-6 6 6M4 3h16',
    bottom:'M12 4v15m-6-6 6 6 6-6M4 21h16', toc:'M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1',
    edit:'m4 19 5-1 11-11-4-4-11 11zM13 6l4 4', dots:'M12 5h.01M12 12h.01M12 19h.01',
    map:'m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
    read:'M4 20l5-15 5 15M6 14h6m5 6v-9m0-4h.01',
    cards:'M5 4h14v16H5zM8 8h8m-8 4h8m-8 4h6'
  };
  for (const node of document.querySelectorAll('[data-gt-glyph]')) {
    const d=shapes[node.dataset.gtGlyph];
    if (!d) continue;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',d);
    svg.append(path);
    node.replaceChildren(svg);
  }
  const dock=document.querySelector('.gt-side-dock');
  if (!dock) return;
  const actions={
    back:()=>history.back(),forward:()=>history.forward(),
    top:()=>scrollTo({top:0,behavior:'instant'}),
    bottom:()=>document.getElementById('pageEnd').scrollIntoView({behavior:'instant'})
  };
  dock.addEventListener('click',event=>{
    const button=event.target.closest('[data-gt-action]');
    if (button) actions[button.dataset.gtAction]?.();
  });
})();
