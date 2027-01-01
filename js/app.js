(function () {
  "use strict";
  const GITHUB_RAW = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";
  console.log("✅ app.js loaded");

  // --- Utilities ---
  function stageFor(slug) {
    var h = 0; for (var i = 0; i < slug.length; i++) { h = (h * 31 + slug.charCodeAt(i)) >>> 0; }
    var m = h % 3;
    return m === 0 ? ['Evergreen', 'stage-evergreen'] : m === 1 ? ['Budding', 'stage-budding'] : ['Seedling', 'stage-seedling'];
  }
  function fmtDate(d) { if (!d) return ''; var dt = new Date(d); return isNaN(dt) ? d : dt.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }); }
  function renderIcons() { if (window.lucide) lucide.createIcons(); }

  // --- Parser ---
  function parseFrontmatter(text) {
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) return { body: text };
    const data = { body: text.slice(match[0].length).trim() };
    match[1].split('\n').forEach(line => {
      const idx = line.indexOf(':');
      if (idx > -1) {
        let val = line.slice(idx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
        data[line.slice(0, idx).trim()] = val;
      }
    });
    return data;
  }

  // --- Loaders ---
  function loadHomepage() {
    fetch(GITHUB_RAW + "home.md?t=" + Date.now()).then(r => r.ok ? r.text() : null).then(text => {
      if (!text) return;
      const get = (k) => { const m = text.match(new RegExp(`^${k}:\\s*["']?(.*?)["']?\\s*$`, 'm')); return m ? m[1].trim() : ''; };
      const motto = get('motto'); if (motto) { const el = document.getElementById('site-motto'); if (el) el.textContent = motto; }
      const thought = get('thought_of_the_day'); if (thought) { const el = document.getElementById('thought-text'); if (el) el.textContent = '"' + thought + '"'; }
      const photo = get('profile_photo'); if (photo) document.querySelectorAll('.sidebar-avatar').forEach(img => img.src = photo);
    }).catch(err => console.error("Home error:", err));
  }

  var notesData = [], galleryData = [], toolsData = [];
  
  async function loadNotes() {
    try {
      const res = await fetch(GITHUB_RAW + "notes-manifest.json?t=" + Date.now());
      if (!res.ok) return;
      const manifest = await res.json();
      const promises = (manifest.notes || []).map(slug => fetch(GITHUB_RAW + "notes/" + encodeURIComponent(slug) + ".md?t=" + Date.now()).then(r => r.ok ? r.text() : null));
      notesData = (await Promise.all(promises)).filter(t => t).map(t => parseFrontmatter(t)).sort((a,b) => new Date(b.date) - new Date(a.date));
    } catch (e) { console.error("Notes error:", e); }
  }

  async function loadGallery() {
    try {
      const res = await fetch(GITHUB_RAW + "gallery-manifest.json?t=" + Date.now());
      if (!res.ok) return;
      const manifest = await res.json();
      const promises = (manifest.items || []).map(slug => fetch(GITHUB_RAW + "gallery/" + encodeURIComponent(slug) + ".md?t=" + Date.now()).then(r => r.ok ? r.text() : null));
      galleryData = (await Promise.all(promises)).filter(t => t).map(t => parseFrontmatter(t)).sort((a,b) => new Date(b.date) - new Date(a.date));
    } catch (e) { console.error("Gallery error:", e); }
  }

  function loadTools() {
    if (typeof TOOLS_LIST === 'undefined') { toolsData = []; return; }
    toolsData = TOOLS_LIST.filter(f => f.endsWith('.html')).slice(0, 9).map(f => {
      var m = (typeof HTML_TOOLS_META !== 'undefined' && HTML_TOOLS_META[f]) || {};
      return { file: f, title: m.title || f.replace('.html', ''), icon: m.icon || '🔧', description: m.description || "" };
    });
  }

  // --- Render & Cycle ---
  function renderNotes() {
    var box = document.getElementById('notes-list'); if (!box) return;
    if (!notesData.length) { box.innerHTML = '<div class="loading-state">No notes yet.</div>'; return; }
    var html = '';
    for (var i = 0; i < Math.min(3, notesData.length); i++) {
      var n = notesData[i]; var st = stageFor(n.slug || n.title);
      html += '<a class="note-row" href="note.html?slug=' + encodeURIComponent(n.slug || '') + '"><div><span class="note-row-title">' + (n.title || 'Untitled') + '</span><span class="note-row-date">' + fmtDate(n.date) + '</span></div><span class="stage-pill ' + st[1] + '">' + st[0] + '</span></a>';
    }
    box.innerHTML = html;
  }

  var noteIdx = 0, picIdx = 0, toolIdx = 0, noteTimer, picTimer, toolTimer;
  function cycleNotes() { noteIdx = (noteIdx + 1) % notesData.length; renderNotes(); }
  function cyclePic() {
    var im = document.getElementById('polaroid-img'), cap = document.getElementById('polaroid-cap');
    if (!im || !galleryData.length) return;
    var g = galleryData[picIdx];
    im.style.opacity = 0;
    setTimeout(() => { im.src = g.image || 'https://via.placeholder.com/300'; im.alt = g.title; cap.textContent = g.title; im.style.opacity = 1; }, 200);
    picIdx = (picIdx + 1) % galleryData.length;
  }
  function cycleTool() {
    var tEl = document.getElementById('tool-title'), dEl = document.getElementById('tool-desc'), icEl = document.getElementById('tool-icon-display');
    if (!tEl || !toolsData.length) return;
    var tl = toolsData[toolIdx];
    tEl.textContent = tl.title; if (dEl) dEl.textContent = tl.description; if (icEl) icEl.textContent = tl.icon;
    document.getElementById('toolCard').setAttribute('data-href', 'tools/' + tl.file);
    toolIdx = (toolIdx + 1) % toolsData.length;
  }
  function startTimers() {
    if (notesData.length > 3) noteTimer = setInterval(cycleNotes, 8000);
    if (galleryData.length > 1) picTimer = setInterval(cyclePic, 10000);
    if (toolsData.length > 1) toolTimer = setInterval(cycleTool, 8000);
  }
  function pause(el, which) {
    if (!el) return;
    el.addEventListener('mouseenter', () => clearInterval(which === 'n' ? noteTimer : which === 'p' ? picTimer : toolTimer));
    el.addEventListener('mouseleave', startTimers);
  }
  function bindToolCard() {
    var c = document.getElementById('toolCard'); if (!c) return;
    c.addEventListener('click', () => { var h = c.getAttribute('data-href'); if (h) window.location.href = h; });
  }

  // --- Init ---
  function init() {
    loadHomepage();
    Promise.all([loadNotes(), loadGallery()]).then(() => {
      loadTools(); renderNotes(); cyclePic(); cycleTool(); bindToolCard(); startTimers();
      pause(document.getElementById('notesCard'), 'n'); pause(document.getElementById('polaroidCard'), 'p'); pause(document.getElementById('toolCard'), 't');
      renderIcons();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
