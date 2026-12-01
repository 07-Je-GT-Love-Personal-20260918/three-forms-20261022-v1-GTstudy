(() => {
  const modes = [['tiles','一屏图标'],['titles','完整标题'],['groups','教义分组'],['route','顺序路线'],['words','关键词']];
  const glyphs = [
    'M4 19V5l8 3 8-3v14l-8 3zM12 8v14',
    'M12 3v18M6 8h12',
    'M3 12h18M12 3v18M5 5l14 14M19 5 5 19',
    'M12 22s7-5 7-12a7 7 0 0 0-14 0c0 7 7 12 7 12zM12 8v4',
    'M4 20h16M6 20V9l6-5 6 5v11M10 20v-5h4v5'
  ];
  const bands = ['原典与启示','基督与恩典','信仰与感恩','历史与地理','教会与应用'];
  function icon(index) {
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',glyphs[index]);
    svg.append(path);
    return svg;
  }

  function theme(text) {
    if (/地理|历史|地图|图尔奈|安特卫普|莱顿|多德雷赫特/.test(text)) return 3;
    if (/应许|拣选|基督|赎|恩典|称义|成圣|安慰/.test(text)) return 1;
    if (/教会|圣礼|洗礼|圣餐|应用/.test(text)) return 4;
    if (/祷告|诫|感恩|复习|背诵/.test(text)) return 2;
    return 0;
  }
  function shortTitle(text) {
    return text.replace(/^(?:第[零一二三四五六七八九十百0-9]+[条讲章]|主日[ ]*[0-9]+)[ ·：:]*/,'').split(/[｜：]/)[0].trim() || text;
  }

  function draw(host,rows) {
    if (!rows.length) return;
    host.hidden=false;
    host.replaceChildren();
    const title=document.createElement('p');
    title.className='gt-map-title';
    title.append(icon(0),'记忆地图');
    const tabs=document.createElement('div');
    tabs.className='gt-map-tabs';
    tabs.setAttribute('role','tablist');
    tabs.setAttribute('aria-label','记忆地图视图');
    const pane=document.createElement('div');
    pane.className='gt-map-pane';
    pane.setAttribute('role','tabpanel');
    pane.id=host.id+'-pane';
    const cache=new Map();
    const buttons=modes.map(([key,label])=>{
      const button=document.createElement('button');
      button.type='button';
      button.id=host.id+'-'+key;
      button.textContent=label;
      button.setAttribute('role','tab');
      button.setAttribute('aria-controls',pane.id);
      button.onclick=()=>activate(key);
      tabs.append(button);
      return button;
    });
    function link(row,key,i) {
      const item=document.createElement('a');
      item.href=row.href;
      item.className='gt-map-node';
      item.dataset.tint=row.tone;
      item.append(icon(row.tone));
      if (key==='tiles' || key==='route') {
        const number=document.createElement('b');
        number.textContent=row.number || i+1;
        item.append(number);
      }
      const text=document.createElement('span');
      text.textContent=key==='titles'?row.title:row.short;
      item.title=row.title;
      item.append(text);
      return item;
    }
    function activate(key) {
      const current=modes.findIndex(([mode])=>mode===key);
      buttons.forEach((button,i)=>{
        button.tabIndex=i===current?0:-1;
        button.setAttribute('aria-selected',String(i===current));
      });
      pane.setAttribute('aria-labelledby',buttons[current].id);
      pane.dataset.view=key;
      if (!cache.has(key)) {
        if (key==='groups') {
          const grouped=new Map();
          rows.forEach((row,i)=>{
            const category=row.group || bands[row.tone];
            if (!grouped.has(category)) grouped.set(category,[]);
            grouped.get(category).push(link(row,'titles',i));
          });
          cache.set(key,[...grouped].map(([category,links])=>{
            const section=document.createElement('div');
            section.className='gt-map-band';
            const h=document.createElement('b');
            h.textContent=category;
            section.append(h,...links);
            return section;
          }));
        } else cache.set(key,rows.map((row,i)=>link(row,key,i)));
      }
      pane.replaceChildren(...cache.get(key));
    }
    tabs.addEventListener('keydown',event=>{
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      const i=buttons.indexOf(event.target);
      if (i<0) return;
      event.preventDefault();
      const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:
        (i+buttons.length+(event.key==='ArrowRight'?1:-1))%buttons.length;
      activate(modes[next][0]);
      buttons[next].focus();
    });
    host.append(title,tabs,pane);
    activate('tiles');
  }

  function entry(title,href,number='',group='') {
    return {title,href,number,group,tone:theme(title),short:shortTitle(title)};
  }
  function mount(section,rows) {
    if (!section || !rows.length) return;
    const id='map-'+section.id;
    let host=document.getElementById(id);
    if (!host) {
      host=document.createElement('div');
      host.className='gt-memory-map';
      host.id=id;
      const anchor=section.querySelector(':scope > .flow,:scope > .table-wrap') ||
        section.querySelector(':scope > .scope-links') ||
        section.querySelector(':scope > .section-head,:scope > h2') || section.firstElementChild;
      if (document.body.classList.contains('reader-layout')) {
        const fold=document.createElement('details');
        fold.className='memory-fold';
        const caption=document.createElement('summary');
        caption.textContent='展开记忆地图 · '+rows.length+' 个节点';
        fold.append(caption, host);
        function render() {
          if (!fold.open) return;
          draw(host,rows);
          caption.textContent='记忆地图 · '+rows.length+' 个节点';
          fold.removeEventListener('toggle',render);
        }
        fold.addEventListener('toggle',render);
        anchor.after(fold);
        return;
      }
      anchor.after(host);
    }
    draw(host,rows);
  }
  for (const section of document.querySelectorAll('main > section[id]:not(.library)')) {
    if (section.id==='reader' || section.id==='sources' || section.id==='cciIndex') continue;
    const list=[...section.querySelectorAll('h3')].filter(heading=>!heading.closest('#atlas'));
    if (section.id==='official') {
      mount(section,[...section.querySelectorAll('a[data-creed-source]')].map(a=>entry(a.textContent,a.href)));
    } else if (list.length>1) {
      mount(section,list.map((heading,i)=>{
        if (!heading.id) heading.id=section.id+'-topic-'+(i+1);
        return entry(heading.textContent.trim(),'#'+heading.id);
      }));
    }
  }
  document.addEventListener('gt:ready',()=>{
    const guides=[
      ['heidelberg','#hcContent > details',[['归属',1],['罪苦',2],['拯救',5],['感恩',32]]],
      ['belgic','#bcContent > details',[['神与启示',1],['创造、堕落与应许',12],['基督与救恩',18],['教会与末世',27]]],
      ['dort','#dortContent .dort-head',[]]
    ];
    for (const [id,selector,groups] of guides) {
      const rows=[...document.querySelectorAll(selector)].map((element,i)=>{
        const heading=element.querySelector('summary b,h3');
        const number=element.querySelector('summary .num')?.textContent || ['I','II','III/IV','V'][i];
        const group=groups.findLast(([,start])=>i+1>=start)?.[0];
        const name=heading.textContent.trim();
        const row=entry(number+' · '+name,'#'+element.id,number,group);
        row.short=shortTitle(name);
        return row;
      });
      mount(document.getElementById(id),rows);
    }
  });
  document.addEventListener('gt:course-map',({detail:book})=>{
    const host=document.getElementById('courseMemory');
    if (!host) return;
    draw(host,book.chapters.map(item=>entry(item.title,'#'+book.key+'/'+item.page,item.page)));
  });
})();
