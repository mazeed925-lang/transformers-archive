const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
  home:'<path d="m3 10 9-7 9 7v11H5V10m4 11v-8h6v8"/>',
  users:'<circle cx="9" cy="8" r="3"/><path d="M2 21v-2a7 7 0 0 1 14 0v2m1-16a3 3 0 0 1 0 6m1 3a6 6 0 0 1 4 6"/>',
  layers:'<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 3"/>',
  quiz:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 4m0 3h.1"/>',
  search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
  star:'<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',back:'<path d="M20 12H5m6-6-6 6 6 6"/>',
  grid:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="14" y="3" width="7" height="8" rx="2"/><rect x="3" y="14" width="8" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  pulse:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.1"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',check:'<path d="m4 12 5 5L20 6"/>'
};
function icon(name,size=20){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||''}</svg>`;}
function brand(){return `<svg viewBox="0 0 48 50" aria-hidden="true"><path d="M24 2 45 11 40 34 24 48 8 34 3 11Z" fill="#ef4e43" stroke="#ff9280" stroke-width="1.3"/><path d="M24 7 39 14 35 31 24 40 13 31 9 14Z" fill="#182335"/><path d="m12 16 10 5-2 8-7-4z m24 0-10 5 2 8 7-4z M19 32l5-4 5 4-5 5Z" fill="#f4f7fc"/><path d="M24 8v11" stroke="#f45e50" stroke-width="3"/></svg>`;}
const NAV=[['overview','Overview','home'],['characters','Characters','users'],['factions','Factions','layers'],['timeline','Timeline','clock'],['quiz','Quiz','quiz']];
const featured=['optimus-prime','bumblebee','megatron','optimus-primal'];
let featuredIndex=0, saved=[], gallery={q:'',faction:'',series:'',sort:'featured'}, quizState=null;
try{const a=JSON.parse(localStorage.getItem('cybertron-saved-v1')||'[]');if(Array.isArray(a))saved=a.filter(id=>CHARACTERS.some(c=>c.id===id));}catch{}
function persist(){try{localStorage.setItem('cybertron-saved-v1',JSON.stringify(saved));}catch{}}
function isSaved(id){return saved.includes(id);}
let toastTimer;
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2100);}
function toggleSave(id){
  if(!CHARACTERS.some(c=>c.id===id))return;
  saved=isSaved(id)?saved.filter(x=>x!==id):[...saved,id];persist();
  document.querySelectorAll('[data-save]').forEach(b=>{if(b.dataset.save===id){b.classList.toggle('on',isSaved(id));b.setAttribute('aria-pressed',String(isSaved(id)));b.setAttribute('aria-label',(isSaved(id)?'Remove from':'Add to')+' saved characters');}});
  toast(isSaved(id)?'Character saved':'Character removed');
  if(route().page==='saved')render();
}
function saveButton(c){return `<button class="favorite ${isSaved(c.id)?'on':''}" data-save="${c.id}" aria-pressed="${isSaved(c.id)}" aria-label="${isSaved(c.id)?'Remove from':'Add to'} saved characters">${icon('star',17)}</button>`;}
function tag(c){return `<span class="tag" style="--faction:${FACTIONS[c.faction].color}">${esc(c.faction)}</span>`;}
function card(c){return `<article class="card"><a class="card-link" href="#character/${c.id}"><div class="card-art" data-model="${c.id}" data-model-kind="card">${botArt(c)}</div><div class="card-body">${tag(c)}<h3>${esc(c.name)}</h3><p>${esc(c.role)} · ${esc(c.alt)}</p></div></a>${saveButton(c)}</article>`;}
function factionCard(name){const f=FACTIONS[name];return `<a class="faction-card" style="--faction:${f.color}" href="#characters?faction=${encodeURIComponent(name)}">${emblem(name)}<h3>${name}</h3><p>${esc(f.title)}</p><small>${CHARACTERS.filter(c=>c.faction===name).length} profiles →</small></a>`;}
function sectionHead(kicker,title,desc,link,label){return `<div class="section-head"><div><div class="eyebrow">${esc(kicker)}</div><h2>${esc(title)}</h2>${desc?`<p>${esc(desc)}</p>`:''}</div>${link?`<a class="text-link" href="${link}">${esc(label)} ${icon('arrow',16)}</a>`:''}</div>`;}
function hero(){
  const c=CHARACTERS.find(x=>x.id===featured[featuredIndex]);
  return `<section class="hero" aria-label="Cybertron Archive highlights">
    ${cityScene()}<div class="hero-copy"><div class="eyebrow">Independent fan database</div>
    <h1>Robots in<br><span>Disguise</span></h1>
    <p>Explore the Transformers universe through character files, faction histories and stories from Cybertron to Earth.</p>
    <div class="hero-actions"><a class="btn primary" href="#characters">Explore characters ${icon('arrow',17)}</a><a class="btn" href="#factions">Browse factions</a></div>
    </div><div class="hero-figure" aria-hidden="true" data-model="${c.id}" data-model-kind="hero">${botArt(c,true)}</div>
    <div class="hero-caption"><div><b>${esc(c.name)}</b><small>${String(featuredIndex+1).padStart(2,'0')} / 04 · FEATURED</small></div>
      <button data-feature="-1" aria-label="Previous featured character">${icon('back',15)}</button><button data-feature="1" aria-label="Next featured character">${icon('arrow',15)}</button></div>
    </section>`;
}
function home(){
  const metrics=[['users',CHARACTERS.length,'Character files'],['layers',Object.keys(FACTIONS).length,'Factions'],['clock',ERAS.length,'Story milestones']];
  const picks=['optimus-prime','bumblebee','megatron','starscream'].map(id=>CHARACTERS.find(c=>c.id===id));
  return hero()+`<div class="metrics">${metrics.map(([ic,n,l])=>`<div class="metric"><span class="metric-icon">${icon(ic)}</span><div><b>${n}</b><small>${l}</small></div></div>`).join('')}</div>
    <section class="section">${sectionHead('01 / Character files','Featured Transformers','Meet some of the archive’s best-known figures.','#characters','All characters')}<div class="card-grid">${picks.map(card).join('')}</div></section>
    <section class="section">${sectionHead('02 / Faction records','Explore the factions','','#factions','Faction guide')}<div class="faction-grid">${Object.keys(FACTIONS).map(factionCard).join('')}</div></section>
    <section class="section">${sectionHead('03 / Archive challenge','Test your knowledge','Play a quick round of Transformers trivia.','#quiz','Start quiz')}</section>`;
}
function pageHead(kicker,title,desc){return `<div class="page-head"><div class="eyebrow">${esc(kicker)}</div><h1>${esc(title)}</h1><p>${esc(desc)}</p></div>`;}
function options(arr,chosen,first){return `<option value="">${esc(first)}</option>`+arr.map(v=>`<option value="${esc(v)}" ${v===chosen?'selected':''}>${esc(v)}</option>`).join('');}
function charactersPage(){
  return pageHead('Character archive','Character files','Browse the roster by faction or story continuity.')+`
    <div class="panel filters">
      <div class="field"><label for="charQuery">Search characters</label><input id="charQuery" type="search" value="${esc(gallery.q)}" placeholder="Name, role or alternate form"></div>
      <div class="field"><label for="factionFilter">Faction</label><select id="factionFilter">${options(Object.keys(FACTIONS),gallery.faction,'All factions')}</select></div>
      <div class="field"><label for="seriesFilter">Continuity</label><select id="seriesFilter">${options([...new Set(CHARACTERS.flatMap(c=>c.series))].sort(),gallery.series,'All stories')}</select></div>
      <div class="field"><label for="sortFilter">Sort</label><select id="sortFilter"><option value="featured" ${gallery.sort==='featured'?'selected':''}>Archive order</option><option value="name" ${gallery.sort==='name'?'selected':''}>Name A–Z</option></select></div>
      <button class="btn" data-action="clear-filters">Clear</button>
    </div><p class="count" id="resultCount"></p><div class="card-grid" id="characterGrid"></div>`;
}
function renderGallery(){
  if(!$('characterGrid'))return;
  const q=gallery.q.trim().toLowerCase();
  let list=CHARACTERS.filter(c=>(!gallery.faction||c.faction===gallery.faction)&&(!gallery.series||c.series.includes(gallery.series))&&(!q||[c.name,c.faction,c.role,c.alt,c.summary].join(' ').toLowerCase().includes(q)));
  if(gallery.sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name));
  $('resultCount').textContent=list.length+' of '+CHARACTERS.length+' character files';
  $('characterGrid').innerHTML=list.length?list.map(card).join(''):'<div class="empty" style="grid-column:1/-1">No characters match these filters.</div>';
  hydrateModels();
}
function profile(c){
  const related=CHARACTERS.filter(x=>x.faction===c.faction&&x.id!==c.id).slice(0,4);
  return `<a class="back" href="#characters?faction=${encodeURIComponent(c.faction)}">${icon('back',16)} Character files</a>
    ${pageHead('Character record',c.name,c.role+' · '+c.faction)}
    <div class="profile"><div class="panel profile-art">
      <div class="model-stage" id="modelStage">
        ${botArt(c)}
        <canvas id="modelCanvas" tabindex="0" role="img" aria-label="Interactive 3D model of ${esc(c.name)}. Use arrow keys to rotate and plus or minus to zoom."></canvas>
        <span class="model-badge" id="modelBadge">3D model</span>
      </div>
      <div class="model-controls" id="modelControls">
        <span class="model-hint">Drag to rotate · Scroll or pinch to zoom</span>
        <div class="model-buttons">
          <button class="btn" data-view="out" aria-label="Zoom out">−</button>
          <button class="btn" data-view="in" aria-label="Zoom in">+</button>
          <button class="btn" data-view="spin" aria-pressed="false">Auto rotate</button>
          <button class="btn" data-view="reset">Reset view</button>
        </div>
      </div>
      <div class="caption" id="modelCaption">Original 3D fan model</div>
    </div>
      <div class="stack"><section class="panel"><h2>Field profile</h2><p>${esc(c.summary)}</p><p style="margin-top:10px">${esc(c.note)}</p>
      <div class="facts"><div class="fact"><small>Faction</small><b>${esc(c.faction)}</b></div><div class="fact"><small>Role</small><b>${esc(c.role)}</b></div>
      <div class="fact"><small>Alternate form</small><b>${esc(c.alt)}</b></div><div class="fact"><small>Record ID</small><b>${c.id.toUpperCase()}</b></div></div>
      <div class="actions"><button class="btn" data-save="${c.id}" aria-pressed="${isSaved(c.id)}">${icon('star',17)} ${isSaved(c.id)?'Saved':'Save character'}</button></div></section>
      <section class="panel"><h3>Notable stories</h3><div class="chips">${c.series.map(s=>`<span class="chip">${esc(s)}</span>`).join('')}</div></section></div></div>
    <section class="section">${sectionHead('Related records','More from '+c.faction,'','#characters?faction='+encodeURIComponent(c.faction),'View faction')}<div class="card-grid">${related.map(card).join('')}</div></section>`;
}
function factionsPage(){
  return pageHead('Faction guide','The factions','Explore the groups that shape the Transformers stories. Names and allegiances can vary by continuity.')+
    `<div class="faction-grid">${Object.keys(FACTIONS).map(factionCard).join('')}</div>
    <section class="section">${Object.entries(FACTIONS).map(([name,f])=>`<article class="panel" style="margin-bottom:12px;--faction:${f.color}"><div style="display:flex;gap:14px;align-items:center"><div style="width:48px">${emblem(name)}</div><div><h2>${name}</h2><p>${esc(f.title)}</p></div></div><p style="margin-top:12px">${esc(f.description)}</p><div class="actions"><a class="btn" href="#characters?faction=${encodeURIComponent(name)}">Browse records ${icon('arrow',16)}</a></div></article>`).join('')}</section>`;
}
function timelinePage(){return pageHead('Story archive','Timeline','Selected milestones across different Transformers continuities.')+
  `<div class="timeline">${ERAS.map(([year,title,series,desc])=>`<article class="panel timeline-row"><div class="year">${year}</div><div><div class="eyebrow">${esc(series)}</div><h3>${esc(title)}</h3><p>${esc(desc)}</p><a class="text-link" href="#characters?series=${encodeURIComponent(series)}">Browse related characters ${icon('arrow',15)}</a></div></article>`).join('')}</div>`;}
function savedPage(){
  const list=CHARACTERS.filter(c=>isSaved(c.id));
  return pageHead('Personal collection','Saved characters','Your saved files stay in this browser.')+(list.length?`<div class="card-grid">${list.map(card).join('')}</div>`:'<div class="empty">No saved characters yet. Tap the star on a character card to save it.</div>');
}
function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
function startQuiz(){quizState={items:shuffle(QUIZ).slice(0,8).map(([q,a,...rest])=>({q,a,choices:shuffle([a,...rest.slice(0,3)]),why:rest[3]})),i:0,answer:null,score:0,done:false};render();}
function quizPage(){
  const head=pageHead('Archive challenge','Transformers quiz','Test your knowledge with eight randomized questions.');
  if(!quizState)return head+`<section class="panel quiz-panel"><h2>Ready to play?</h2><p>Choose an answer, read the explanation and move to the next question.</p><div class="actions"><button class="btn primary" data-action="start-quiz">Start quiz ${icon('arrow',16)}</button></div></section>`;
  const s=quizState;
  if(s.done)return head+`<section class="panel quiz-panel"><div class="eyebrow">Session complete</div><h2>Score · ${s.score} / ${s.items.length}</h2><p>Try another round to see a new selection.</p><div class="actions"><button class="btn primary" data-action="start-quiz">Play again</button><button class="btn" data-action="reset-quiz">Quiz home</button></div></section>`;
  const q=s.items[s.i],answered=s.answer!==null;
  return head+`<section class="panel quiz-panel"><div class="eyebrow">Question ${s.i+1} of ${s.items.length}</div><div class="progress"><i style="width:${(s.i+1)/s.items.length*100}%"></i></div>
    <h2 style="font-size:clamp(22px,3vw,32px);margin-bottom:14px">${esc(q.q)}</h2>
    ${q.choices.map((v,i)=>`<button class="quiz-option ${answered?(v===q.a?'correct':i===s.answer?'wrong':''):''}" data-answer="${i}" ${answered?'disabled':''}>${String.fromCharCode(65+i)} · ${esc(v)}</button>`).join('')}
    ${answered?`<p style="margin-top:15px">${s.items[s.i].choices[s.answer]===q.a?'Correct. ':'Correct answer · '+esc(q.a)+'. '}${esc(q.why)}</p><div class="actions"><button class="btn primary" data-action="next-quiz">${s.i===s.items.length-1?'See results':'Next question'} ${icon('arrow',16)}</button></div>`:''}</section>`;
}
function aboutPage(){return pageHead('Archive information','About this project','An independent fan-made Transformers reference.')+
  `<div class="panel stack"><p>Character summaries are original fan-written descriptions. Designs are original stylized illustrations. Transformers stories vary by continuity, so roles and alternate forms may change.</p>
    <h3>Further reading</h3><a class="text-link" href="https://newsroom.hasbro.com/news-releases/news-release-details/hero-collector-and-hasbro-bring-transformers-chess-kickstarter" target="_blank" rel="noreferrer">Hasbro character overview ${icon('arrow',16)}</a>
    <a class="text-link" href="https://transformers-bios.hasbro.com/en-us/arcee-autobot" target="_blank" rel="noreferrer">Hasbro Arcee profile ${icon('arrow',16)}</a>
    <p>Transformers and related marks belong to their respective owners. This archive is unaffiliated with Hasbro.</p></div>`;}
function route(){
  const [p,q='']=location.hash.replace(/^#/,'').split('?'),[page='overview',id='']=(p||'overview').split('/');
  return {page,id,params:new URLSearchParams(q)};
}
function render(){
  unmountViewer();
  const r=route(),c=r.page==='character'?CHARACTERS.find(x=>x.id===r.id):null;
  const active=r.page==='character'?'characters':r.page;
  $('nav').innerHTML=NAV.map(([p,l,ic])=>`<a class="${p===active?'active':''}" href="#${p}" ${p===active?'aria-current="page"':''}>${icon(ic,16)}${l}</a>`).join('');
  $('savedButton').classList.toggle('saved',r.page==='saved');
  let html;
  switch(r.page){
    case 'overview':html=home();break;
    case 'characters':html=charactersPage();break;
    case 'character':html=c?profile(c):null;break;
    case 'factions':html=factionsPage();break;
    case 'timeline':html=timelinePage();break;
    case 'quiz':html=quizPage();break;
    case 'saved':html=savedPage();break;
    case 'about':html=aboutPage();break;
  }
  $('main').innerHTML=`<div class="wrap content">${html||pageHead('Archive notice','Record not found','Return to the overview to continue.')+ '<a class="btn" href="#overview">Return home</a>'}</div>`;
  if(r.page==='characters')renderGallery();
  hydrateModels();
  if(c)mountViewer(c);
  document.title=(c?c.name+' · ':'')+'Cybertron Archive';
}
function onRoute(){
  const r=route();
  if(r.page==='characters')gallery={q:'',faction:FACTIONS[r.params.get('faction')]?r.params.get('faction'):'',series:r.params.get('series')||'',sort:'featured'};
  render();window.scrollTo({top:0,behavior:'instant'});
}
function searchResults(){
  const q=$('globalSearch').value.trim().toLowerCase();
  const results=q?[
    ...CHARACTERS.filter(c=>[c.name,c.faction,c.role,c.alt].join(' ').toLowerCase().includes(q)).map(c=>[c.name,c.faction,'#character/'+c.id]),
    ...Object.keys(FACTIONS).filter(f=>f.toLowerCase().includes(q)).map(f=>[f,'Faction','#characters?faction='+encodeURIComponent(f)])
  ].slice(0,12):CHARACTERS.slice(0,5).map(c=>[c.name,c.faction,'#character/'+c.id]);
  $('searchResults').innerHTML=results.length?results.map(([name,type,url])=>`<a class="result-link" href="${url}"><span><b>${esc(name)}</b><br><small>${esc(type)}</small></span>${icon('arrow',16)}</a>`).join(''):'<p>No matching records.</p>';
}
function openSearch(){$('searchDialog').showModal();$('globalSearch').value='';searchResults();$('globalSearch').focus();}
document.addEventListener('click',e=>{
  if(e.target.closest('.skip')){e.preventDefault();$('main').focus();return;}
  const s=e.target.closest('[data-save]');if(s){toggleSave(s.dataset.save);if(route().page==='character')render();return;}
  const f=e.target.closest('[data-feature]');if(f){featuredIndex=(featuredIndex+Number(f.dataset.feature)+featured.length)%featured.length;render();document.querySelector(`[data-feature="${f.dataset.feature}"]`)?.focus();return;}
  const a=e.target.closest('[data-action]')?.dataset.action;
  if(a==='search')openSearch();
  else if(a==='close-search')$('searchDialog').close();
  else if(a==='clear-filters'){gallery={q:'',faction:'',series:'',sort:'featured'};render();}
  else if(a==='start-quiz')startQuiz();
  else if(a==='next-quiz'&&quizState?.answer!==null){if(quizState.i===quizState.items.length-1)quizState.done=true;else{quizState.i++;quizState.answer=null;}render();}
  else if(a==='reset-quiz'){quizState=null;render();}
  const answer=e.target.closest('[data-answer]');
  if(answer&&quizState&&quizState.answer===null){quizState.answer=Number(answer.dataset.answer);if(quizState.items[quizState.i].choices[quizState.answer]===quizState.items[quizState.i].a)quizState.score++;render();}
  if(e.target.closest('#searchResults a'))$('searchDialog').close();
});
document.addEventListener('input',e=>{
  if(e.target.id==='charQuery'){gallery.q=e.target.value;renderGallery();}
  if(e.target.id==='globalSearch')searchResults();
});
document.addEventListener('change',e=>{
  const keys={factionFilter:'faction',seriesFilter:'series',sortFilter:'sort'};
  if(keys[e.target.id]){gallery[keys[e.target.id]]=e.target.value;renderGallery();}
});
document.addEventListener('keydown',e=>{
  if((e.key==='/'&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){
    e.preventDefault();if(!$('searchDialog').open)openSearch();
  }
});
$('brandMark').innerHTML=brand();$('searchButton').innerHTML=icon('search');$('savedButton').innerHTML=icon('star');
window.addEventListener('hashchange',onRoute);onRoute();
