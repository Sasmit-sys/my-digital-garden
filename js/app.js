(function(){
"use strict";

function stageFor(slug){
  var h=0;for(var i=0;i<slug.length;i++){h=(h*31+slug.charCodeAt(i))>>>0;}
  var m=h%3;return m===0?['Evergreen','stage-evergreen']:m===1?['Budding','stage-budding']:['Seedling','stage-seedling'];
}
function fmtDate(d){if(!d)return '';var dt=new Date(d);if(isNaN(dt))return d;return dt.toLocaleDateString('en-GB',{month:'short',year:'numeric'});}

function renderIcons(){if(window.lucide)lucide.createIcons();}

function syncThemeIcon(){
  var dark=document.documentElement.getAttribute('data-theme')==='dark';
  document.querySelectorAll('.theme-toggle .ti').forEach(function(ic){
    ic.setAttribute('data-lucide',dark?'sun':'moon');
  });
  renderIcons();
}
new MutationObserver(syncThemeIcon).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

function loadSettings(){
  fetch('settings.json').then(function(r){return r.ok?r.json():null;}).then(function(s){
    if(!s)return;
    var sr=document.getElementById('social-row');
    if(sr){
      var map={github:'github',twitter:'twitter',x:'twitter',instagram:'instagram',email:'mail',linkedin:'linkedin',facebook:'facebook'};
      var html='';
      (s.socialMedia||[]).forEach(function(it){
        var key=(it.name||'').toLowerCase();var ic=map[key]||'link';
        html+='<a href="'+it.url+'" target="_blank" rel="noopener" title="'+it.name+'"><i data-lucide="'+ic+'"></i></a>';
      });
      sr.innerHTML=html;
    }
    var fl=document.getElementById('foot-line');
    if(fl){
      var parts=['<a href="about.html">About Me</a>'];
      (s.footerLinks||[]).filter(function(l){return l.active;}).forEach(function(l){
        parts.push('<a href="'+l.url+'">'+l.name+'</a>');
      });
      parts.push('© '+new Date().getFullYear());
      fl.innerHTML=parts.join('<span class="dot">·</span>');
    }
    renderIcons();
  }).catch(function(){});
}

function loadThought(){
  fetch('content/home.md').then(function(r){return r.ok?r.text():null;}).then(function(t){
    if(!t)return;
    var m=t.match(/thought_of_the_day:\s*["']?([^"'\n]+)["']?/);
    if(m){var el=document.getElementById('thought-text');if(el)el.textContent='"'+m[1].trim()+'"';}
    var mo=t.match(/motto:\s*["']?([^"'\n]+)["']?/);
    if(mo){var me=document.getElementById('site-motto');if(me)me.textContent=mo[1].trim();}
  }).catch(function(){});
}

var notesData=[],galleryData=[],toolsData=[];

function loadNotes(){
  return fetch('content/notes.json').then(function(r){return r.ok?r.json():null;}).then(function(d){
    notesData=(d&&d.notes)?d.notes.slice(0,9):[];
  }).catch(function(){notesData=[];});
}
function loadGallery(){
  return fetch('content/gallery.json').then(function(r){return r.ok?r.json():null;}).then(function(d){
    galleryData=(d&&d.items)?d.items.slice(0,9):[];
  }).catch(function(){galleryData=[];});
}
function loadTools(){
  if(typeof TOOLS_LIST==='undefined'){toolsData=[];return;}
  toolsData=TOOLS_LIST.filter(function(f){return f.endsWith('.html');}).slice(0,9).map(function(f){
    var m=(typeof HTML_TOOLS_META!=='undefined'&&HTML_TOOLS_META[f])||{};
    return {file:f,title:m.title||f.replace('.html',''),icon:m.icon||'🔧'};
  });
}

function renderNotes(){
  var box=document.getElementById('notes-list');if(!box)return;
  if(!notesData.length){box.innerHTML='<div class="loading-state">No notes yet.</div>';return;}
  var html='';
  for(var i=0;i<Math.min(3,notesData.length);i++){
    var n=notesData[(noteIdx+i)%notesData.length];
    var st=stageFor(n.slug||n.title);
    html+='<a class="note-row" href="note.html?slug='+encodeURIComponent(n.slug||'')+'">'+
      '<div><span class="note-row-title">'+(n.title||'Untitled')+'</span>'+
      '<span class="note-row-date">'+fmtDate(n.date)+'</span></div>'+
      '<span class="stage-pill '+st[1]+'">'+st[0]+'</span></a>';
  }
  box.innerHTML=html;
}

var noteIdx=0,picIdx=0,toolIdx=0;
var noteTimer,picTimer,toolTimer;

function cycleNotes(){noteIdx=(noteIdx+1)%notesData.length;renderNotes();}
function cyclePic(){
  var im=document.getElementById('polaroid-img'),cap=document.getElementById('polaroid-cap');
  if(!im||!galleryData.length)return;
  var g=galleryData[picIdx];
  im.style.opacity=0;
  setTimeout(function(){
    im.src=g.image||'https://via.placeholder.com/300';im.alt=g.title||'Photo';
    cap.textContent=g.title||'Untitled';
    im.style.transition='opacity .4s ease';im.style.opacity=1;
  },200);
  picIdx=(picIdx+1)%galleryData.length;
}
function cycleTool(){
  var tEl=document.getElementById('tool-title'),icEl=document.querySelector('#toolCard .tn-icon i');
  if(!tEl||!toolsData.length)return;
  var tl=toolsData[toolIdx];
  tEl.textContent=tl.title;
  if(icEl){icEl.setAttribute('data-lucide','edit-3');renderIcons();}
  var link=document.getElementById('toolCard');if(link)link.setAttribute('data-href','tools/'+tl.file);
  toolIdx=(toolIdx+1)%toolsData.length;
}

function startTimers(){
  if(notesData.length>3)noteTimer=setInterval(cycleNotes,4500);
  if(galleryData.length>1)picTimer=setInterval(cyclePic,5000);
  if(toolsData.length>1)toolTimer=setInterval(cycleTool,4500);
}
function pause(el,which){
  if(!el)return;
  el.addEventListener('mouseenter',function(){clearInterval(which==='n'?noteTimer:which==='p'?picTimer:toolTimer);});
  el.addEventListener('mouseleave',startTimers);
}

function bindToolCard(){
  var c=document.getElementById('toolCard');if(!c)return;
  c.addEventListener('click',function(){var h=c.getAttribute('data-href');if(h)window.location.href=h;});
}

function initSearch(){
  var modal=document.getElementById('searchModal'),input=document.getElementById('searchInput'),res=document.getElementById('searchResults');
  if(!modal)return;
  function open(){modal.classList.add('open');setTimeout(function(){input.focus();},50);}
  function close(){modal.classList.remove('open');input.value='';}
  var b1=document.getElementById('searchBtn'),b2=document.getElementById('mobileSearch');
  if(b1)b1.addEventListener('click',open);
  if(b2)b2.addEventListener('click',open);
  modal.addEventListener('click',function(e){if(e.target===modal)close();});
  document.addEventListener('keydown',function(e){
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();modal.classList.contains('open')?close():open();}
    if(e.key==='Escape')close();
  });
  input.addEventListener('input',function(){
    var q=input.value.trim().toLowerCase();
    if(!q){res.innerHTML='<div class="search-empty">Type to search across your garden.</div>';return;}
    var out='',count=0;
    var nHits=notesData.filter(function(n){return ((n.title||'')+(n.excerpt||'')).toLowerCase().indexOf(q)>-1;}).slice(0,5);
    if(nHits.length){out+='<div class="search-group-label">Notes</div>';nHits.forEach(function(n){count++;out+='<a class="search-item" href="note.html?slug='+encodeURIComponent(n.slug||'')+'"><span class="search-item-title">'+(n.title||'')+'</span><span class="search-item-type">note</span></a>';});}
    var gHits=galleryData.filter(function(g){return ((g.title||'')+(g.description||'')).toLowerCase().indexOf(q)>-1;}).slice(0,5);
    if(gHits.length){out+='<div class="search-group-label">Gallery</div>';gHits.forEach(function(g){count++;out+='<a class="search-item" href="gallery.html"><span class="search-item-title">'+(g.title||'')+'</span><span class="search-item-type">photo</span></a>';});}
    var tHits=toolsData.filter(function(t){return (t.title||'').toLowerCase().indexOf(q)>-1;}).slice(0,5);
    if(tHits.length){out+='<div class="search-group-label">Tools</div>';tHits.forEach(function(t){count++;out+='<a class="search-item" href="tools/'+t.file+'"><span class="search-item-title">'+(t.title||'')+'</span><span class="search-item-type">tool</span></a>';});}
    res.innerHTML=count?out:'<div class="search-empty">No results for "'+q+'".</div>';
  });
}

function init(){
  syncThemeIcon();
  loadSettings();
  loadThought();
  initSearch();
  Promise.all([loadNotes(),loadGallery()]).then(function(){
    loadTools();
    renderNotes();
    cyclePic();
    cycleTool();
    bindToolCard();
    startTimers();
    pause(document.getElementById('notesCard'),'n');
    pause(document.getElementById('polaroidCard'),'p');
    pause(document.getElementById('toolCard'),'t');
    renderIcons();
  });
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
