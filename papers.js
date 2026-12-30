// Lightweight BibTeX reader for the fields used on this website.
// Handles nested braces, quoted strings, and bare numbers in ordinary entries.
function readPapers(source) {
  const papers = [];
  const start = /^@(\w+)\s*\{\s*([^,\n]+),/gm;
  const field = /([\w-]+)\s*=\s*/y;
  let m;
  while ((m = start.exec(source))) {
    const record = {kind: m[1].toLowerCase(), key: m[2]};
    let i = start.lastIndex;
    while (i < source.length) {
      while (/[\s,]/.test(source[i])) i++;
      if (source[i] === '}') break;
      field.lastIndex = i;
      const name = field.exec(source);
      if (!name) break;
      i = field.lastIndex;
      const open = source[i];
      let value;
      if (open === '{' || open === '"') {
        const a = ++i;
        let depth = 1;
        while (i < source.length && depth) {
          const c = source[i++];
          if (c === '\\') { i++; continue; }
          if (open === '"' && c === '"') depth--;
          if (open === '{') {
            if (c === '{') depth++;
            if (c === '}') depth--;
          }
        }
        value = source.slice(a,i-1);
      } else {
        const a = i;
        while (i < source.length && !/[,}]/.test(source[i])) i++;
        value = source.slice(a,i);
      }
      record[name[1].toLowerCase()] = value.replace(/[{}]/g,'').trim()
        .replace(/\\([&_%#])/g,'$1').replace(/\s+/g,' ');
    }
    if (!record.title || !record.year || source[i] !== '}') continue;
    record.bib = source.slice(m.index, i+1);
    record.type = record.type === 'Patent application' ? 'Patent filing' : ({article:'Journal',inproceedings:'Conference',conference:'Conference',
      phdthesis:'Thesis',mastersthesis:'Thesis',misc:'Preprint',unpublished:'Preprint'})[record.kind] || 'Other';
    record.topics = (record.keywords || '').split(/[,;]/).map(v=>v.trim()).filter(Boolean);
    record.authors = (record.author || '').split(/\s+and\s+/i).map(a => a.split(', ').reverse().join(' '));
    record.venue = record.journal || record.booktitle || record.school || record.howpublished || record.publisher || '';
    if (!record.url && record.doi) record.url='https://doi.org/'+record.doi;
    if (!record.url && record.eprint) record.url='https://arxiv.org/abs/'+record.eprint;
    papers.push(record);
  }
  return papers.sort((a,b) => +b.year - +a.year);
}
function make(tag, label, cls) {
  const el = document.createElement(tag);
  if (label) el.textContent = label;
  if (cls) el.className = cls;
  return el;
}
function resource(url, label) {
  if (!/^https?:\/\//i.test(url)) return make('span',label);
  const a = make('a',label);
  a.href = url;
  return a;
}
function paperRow(p, compact = false) {
  const row = make('article', '', 'paper');
  // The homepage needs its own year and type. The catalogue has section headings.
  if (compact) {
    const meta = make('div','','paper-meta');
    meta.append(make('strong',p.year),make('span',p.type));
    row.append(meta);
  }
  const body = make('div','','paper-body');
  const title = make(compact ? 'h3' : 'h4');
  title.append(resource(p.url,p.title));
  const authors = make('p','','authors');
  p.authors.forEach((author,i) => {
    if (i) authors.append(', ');
    authors.append(make(/^(R\.|Rawad) Bitar$/.test(author)?'strong':'span',author));
  });
  const volume = p.volume ? 'Vol. '+p.volume+(p.number?' ('+p.number+')':'') : '';
  const venue = make('p',[p.venue,volume,p.note].filter(Boolean).join(' · '),'venue');
  body.append(title,authors,venue);
  if (!compact) {
    const actions=make('div','','paper-actions');
    const cite=make('button','BibTeX','textlink');
    cite.setAttribute('aria-label','BibTeX for '+p.title);
    cite.onclick=()=>showCitation(p.bib);
    if (p.url) {
      const label = p.type === 'Patent filing' ? 'Patent application'
        : /arxiv\.org/.test(p.url) ? 'arXiv'
        : /openreview\.net/.test(p.url) ? 'OpenReview'
        : /zenodo\.org/.test(p.url) ? 'Zenodo'
        : /neurips\.cc/.test(p.url) ? 'NeurIPS' : 'Paper';
      actions.append(resource(p.url, label));
    }
    if (p.preprint) actions.append(resource(p.preprint,'arXiv'));
    actions.append(cite);
    body.append(actions);
  }
  row.append(body);
  return row;
}
const papers = readPapers(bibliography);
const byId = id => document.getElementById(id);
if (byId('featured')) {
  const picks=papers.filter(p=>Number(p.featured)).sort((a,b)=>a.featured-b.featured);
  byId('featured').replaceChildren(...(picks.length?picks:papers.slice(0,3)).map(p=>paperRow(p,true)));
}
function showCitation(bib) {
  const dlg=byId('citation'), pre=dlg.querySelector('pre');
  pre.textContent=bib;
  byId('copy').textContent='Copy citation';
  byId('copy').onclick=async () => {
    try {
      await navigator.clipboard.writeText(bib);
      byId('copy').textContent='Copied';
    } catch {
      const range=document.createRange();
      range.selectNodeContents(pre);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      byId('copy').textContent='Selected · press Ctrl+C or ⌘C';
    }
  };
  byId('close').onclick=()=>dlg.close();
  dlg.showModal();
}
if (byId('results')) {
  const results = byId('results');
  const groups = [...results.querySelectorAll('details[data-type]')].filter(group => {
    if (papers.some(p => p.type === group.dataset.type)) return true;
    group.remove();
    return false;
  });
  const filters=['query','topic','year','type'].map(byId);
  const [query,topic,year,type] = filters;
  const fill=(el,options)=> [...new Set(options)].forEach(v=>el.add(new Option(v,v)));
  fill(topic,papers.flatMap(p=>p.topics).sort());
  fill(year,papers.map(p=>p.year));
  fill(type,groups.map(group=>group.dataset.type));
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ß/g,'ss');
  let openBeforeFiltering;
  function renderGroups(matches, filtering) {
    if (filtering && !openBeforeFiltering) {
      openBeforeFiltering = new Set(groups.filter(group => group.open));
    }
    for (const group of groups) {
      const entries = matches.filter(p => p.type === group.dataset.type);
      group.hidden = entries.length === 0;
      if (filtering) group.open = !group.hidden;
      else if (openBeforeFiltering) group.open = openBeforeFiltering.has(group);

      // readPapers returns newest first. Keep the bibliography order within each year.
      const body = group.querySelector('.group-body');
      body.replaceChildren();
      let section, lastYear;
      for (const paper of entries) {
        if (paper.year !== lastYear) {
          lastYear = paper.year;
          section = make('section', '', 'publication-year');
          section.append(make('h3', paper.year));
          body.append(section);
        }
        section.append(paperRow(paper));
      }
    }
    if (!filtering) openBeforeFiltering = null;
    results.dispatchEvent(new Event('groupschange'));
  }
  function filter(updateUrl) {
    const search=normalize(query.value.trim()).split(/\s+/);
    const matches=papers.filter(p=>
      (!year.value || year.value===p.year) && (!topic.value || p.topics.includes(topic.value)) &&
      (!type.value || type.value===p.type) &&
      search.every(term=>normalize([p.title,p.preprinttitle,p.authors.join(' '),p.venue,p.keywords,p.year].join(' ')).includes(term)));
    const params=new URLSearchParams();
    filters.filter(el=>el.value).forEach(el=>params.set(el.id,el.value));
    if (updateUrl && location.protocol !== 'file:') {
      const url=new URL(location.href);
      url.search=params.toString();
      history.replaceState(null,'',url);
    }
    byId('count').textContent=matches.length+(matches.length===1?' publication':' publications');
    byId('clear').hidden=!params.toString();
    renderGroups(matches, !!params.toString());
    document.querySelector('.noresults').hidden = matches.length > 0;
    byId('export').disabled=!matches.length;
    byId('export').onclick=()=>{
      const bib=matches.map(p=>p.bib).join('\n\n')+'\n';
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([bib],{type:'text/plain;charset=utf-8'}));
      link.download='rawad-bitar-publications.bib';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    };
  }
  const initial=new URLSearchParams(location.search);
  filters.forEach(el=>{
    el.value=initial.get(el.id)||'';
    if (!el.value) el.value='';
    el.addEventListener(el===query?'input':'change',()=>filter(true));
  });
  byId('clear').onclick=()=>{
    filters.forEach(el=>el.value='');
    filter(true);
    query.focus();
  };
  filter(false);
}
