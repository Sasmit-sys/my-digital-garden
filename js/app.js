(function () {
  "use strict";
  const RAW = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";
  console.log("✅ app.js loaded");

  function stageFor(slug){ let h=0; for(let i=0;i<slug.length;i++){h=(h*31+slug.charCodeAt(i))>>>0;} const m=h%3; return m===0?['Evergreen','stage-evergreen']:m===1?['Budding','stage-budding']:['Seedling','stage-seedling']; }
  function fmtDate(d){ if(!d)return ''; const dt=new Date(d); return isNaN(dt)?d:dt.toLocaleDateString('en-GB',{month:'short',year:'numeric'}); }
  function renderIcons(){ if(window.lucide) lucide.createIcons(); }

  function parseFrontmatter(text){
    const match=text.match(/^---\r?\n([\s\S]*?)\r?\n---/); if(!match)return {body:text};
    const data={body:text.slice(match[0].length).trim()};
    match[1].split('\n').forEach(line=>{ const i=line.indexOf(':'); if(i>-1){ let v=line.slice(i+1).trim(); if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'")))v=v.slice(1,-1); data[line.slice(0,i).trim()]=v; } });
    return data;
  }

  function loadHomepage(){
    fetch(RAW+"home.md?t="+Date.now()).then(r=>r.ok?r.text():null).then(text=>{
      if(!text)return;
      const get=k=>{const m=text.match(new RegExp('^'+k+':\\s*["\']?(.*?)["\']?\\s*$','m'));return m?m[1].trim():'';};
      const motto=get('motto'); if(motto){const el=document.getElementById('site-motto'); if(el)el.textContent=motto;}
      const thought=get('thought_of_the_day'); if(thought){const el=document.getElementById('thought-text'); if(el)el.textContent='"'+thought+'"';}
      const photo=get('profile_photo'); if(photo) document.querySelectorAll('.sidebar-avatar').forEach(img=>img.src=photo);
    }).catch(()=>{});
  }

  var notesData=[], galleryData=[], toolsData=[];
  async function loadNotes(){ try{ const r=await fetch(RAW+'notes-manifest.json?t='+Date.now()); if(!r.ok)return; const m=await r.json(); const p=(m.notes||[]).map(s=>fetch(RAW+'notes/'+encodeURIComponent(s)+'.md?t='+Date.now()).then(x=>x.ok?x.text().then(t=>Object.assign(parseFrontmatter(t),{slug:s})):null)); notesData=(await Promise.all(p)).filter(Boolean).sort((a,b)=>new Date(b.date)-new Date(a.date)); }catch(e){} }
  async function loadGallery(){ try{ const r=await fetch(RAW+'gallery-manifest.json?t='+Date.now()); if(!r.ok)return; const m=await r.json(); const p=(m.items||[]).map(s=>fetch(RAW+'gallery/'+encodeURIComponent(s)+'.md?t='+Date.now()).then(x=>x.ok?x.text():null)); galleryData=(await Promise.all(p)).filter(Boolean).map(t=>parseFrontmatter(t)).sort((a,b)=>new Date(b.date)-new Date(a.date)); }catch(e){} }
  function loadTools(){ if(typeof TOOLS_LIST==='undefined'){toolsData=[];return;} toolsData=TOOLS_LIST.filter(f=>f.endsWith('.html')).slice(0,9).map(f=>{ const m=(typeof HTML_TOOLS_META!=='undefined'&&HTML_TOOLS_META[f])||{}; return {file:f,title:m.title||f.replace('.html',''),icon:m.icon||'🔧',description:m.description||''}; }); }

  function renderNotes(){ const box=document.getElementById('notes-list'); if(!box)return; if(!notesData.length){box.innerHTML='<div class="loading-state">No notes yet.</div>';return;} let html=''; for(let i=0;i<Math.min(3,notesData.length);i++){ const n=notesData[i]; const st=stageFor(n.slug||n.title); html+='<a class="note-row" href="note.html?slug='+encodeURIComponent(n.slug||'')+'"><div><span class="note-row-title">'+(n.title||'Untitled')+'</span><span class="note-row-date">'+fmtDate(n.date)+'</span></div><span class="stage-pill '+st[1]+'">'+st[0]+'</span></a>'; } box.innerHTML=html; }

  var noteIdx=0,picIdx=0,toolIdx=0,noteTimer,picTimer,toolTimer;
  function cycleNotes(){ noteIdx=(noteIdx+1)%notesData.length; renderNotes(); }
  function cyclePic(){ const im=document.getElementById('polaroid-img'),cap=document.getElementById('polaroid-cap'); if(!im||!galleryData.length)return; const g=galleryData[picIdx]; im.style.opacity=0; setTimeout(()=>{im.src=g.image||'https://via.placeholder.com/300';im.alt=g.title||'Photo';cap.textContent=g.title||'Untitled';im.style.transition='opacity .4s ease';im.style.opacity=1;},200); picIdx=(picIdx+1)%galleryData.length; }
  function cycleTool(){ const t=document.getElementById('tool-title'),d=document.getElementById('tool-desc'),ic=document.getElementById('tool-icon-display'); if(!t||!toolsData.length)return; const tl=toolsData[toolIdx]; t.textContent=tl.title; if(d)d.textContent=tl.description; if(ic)ic.textContent=tl.icon; const c=document.getElementById('toolCard'); if(c)c.setAttribute('data-href','tools/'+tl.file); toolIdx=(toolIdx+1)%toolsData.length; }
  function startTimers(){ if(notesData.length>3)noteTimer=setInterval(cycleNotes,8000); if(galleryData.length>1)picTimer=setInterval(cyclePic,10000); if(toolsData.length>1)toolTimer=setInterval(cycleTool,8000); }
  function pause(el,w){ if(!el)return; el.addEventListener('mouseenter',()=>clearInterval(w==='n'?noteTimer:w==='p'?picTimer:toolTimer)); el.addEventListener('mouseleave',startTimers); }
  function bindToolCard(){ const c=document.getElementById('toolCard'); if(!c)return; c.addEventListener('click',()=>{ const h=c.getAttribute('data-href'); if(h)window.location.href=h; }); }

  // ---- SEARCH (restored) ----
  function initSearch(){
    const modal=document.getElementById('searchModal'); if(!modal)return;
    const input=document.getElementById('searchInput'); const res=document.getElementById('searchResults');
    const path=window.location.pathname.split('/').pop()||'index.html'; const pageKey=path.replace('.html','')||'index';
    const ctx={ index:{ph:'Search notes, photos, tools...',empty:'Type to search across your garden.'}, notes:{ph:'Search notes...',empty:'Type to search your notes.'}, gallery:{ph:'Search photos...',empty:'Type to search your gallery.'}, tools:{ph:'Search tools...',empty:'Type to search your tools.'} }[pageKey]||{ph:'Search...',empty:'Type to search.'};
    input.placeholder=ctx.ph;
    const open=()=>{modal.classList.add('open');input.placeholder=ctx.ph;setTimeout(()=>input.focus(),50);};
    const close=()=>{modal.classList.remove('open');input.value='';res.innerHTML='<div class="search-empty">'+ctx.empty+'</div>';};
    const b1=document.getElementById('searchBtn'), b2=document.getElementById('mobileSearch');
    if(b1)b1.addEventListener('click',open); if(b2)b2.addEventListener('click',open);
    modal.addEventListener('click',e=>{if(e.target===modal)close();});
    document.addEventListener('keydown',e=>{ if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault(); modal.classList.contains('open')?close():open();} if(e.key==='Escape')close(); });
    res.innerHTML='<div class="search-empty">'+ctx.empty+'</div>';
    input.addEventListener('input',()=>{
      const q=input.value.trim().toLowerCase(); if(!q){res.innerHTML='<div class="search-empty">'+ctx.empty+'</div>';return;}
      let out='';
      const sN=(pageKey==='index'||pageKey==='notes'), sG=(pageKey==='index'||pageKey==='gallery'), sT=(pageKey==='index'||pageKey==='tools');
      if(sN&&notesData.length){ const h=notesData.filter(n=>((n.title||'')+(n.excerpt||'')).toLowerCase().includes(q)).slice(0,5); if(h.length){out+='<div class="search-group-label">Notes</div>';h.forEach(n=>{out+='<a class="search-item" href="note.html?slug='+encodeURIComponent(n.slug||'')+'"><span class="search-item-title">'+(n.title||'')+'</span><span class="search-item-type">note</span></a>';});} }
      if(sG&&galleryData.length){ const h=galleryData.filter(g=>((g.title||'')+(g.description||'')).toLowerCase().includes(q)).slice(0,5); if(h.length){out+='<div class="search-group-label">Gallery</div>';h.forEach(g=>{out+='<a class="search-item" href="gallery.html"><span class="search-item-title">'+(g.title||'')+'</span><span class="search-item-type">photo</span></a>';});} }
      if(sT&&toolsData.length){ const h=toolsData.filter(t=>(t.title||'').toLowerCase().includes(q)).slice(0,5); if(h.length){out+='<div class="search-group-label">Tools</div>';h.forEach(t=>{out+='<a class="search-item" href="tools/'+t.file+'"><span class="search-item-title">'+(t.title||'')+'</span><span class="search-item-type">tool</span></a>';});} }
      res.innerHTML=out?out:'<div class="search-empty">No results for "'+q+'".</div>';
    });
  }

  // ---- INIT with DOM GUARDS ----
  function init(){
    loadHomepage();
    
    // Only fetch heavy data if the relevant elements exist on this page
    const hasNotes = document.getElementById('notes-list') || document.getElementById('notesGrid');
    const hasGallery = document.getElementById('polaroid-img') || document.getElementById('galleryGrid');
    
    const promises = [];
    if (hasNotes) promises.push(loadNotes());
    if (hasGallery) promises.push(loadGallery());
    
    Promise.all(promises).then(()=>{
      loadTools();
      if (hasNotes) renderNotes();
      if (hasGallery) cyclePic();
      cycleTool(); bindToolCard(); startTimers();
      pause(document.getElementById('notesCard'),'n'); pause(document.getElementById('polaroidCard'),'p'); pause(document.getElementById('toolCard'),'t');
      initSearch(); renderIcons();
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
