(function () {
  "use strict";

  // GITHUB RAW BASE URL (Bypasses hosting issues)
  const GITHUB_RAW = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";

  console.log("✅ app.js loaded successfully");

  function stageFor(slug) {
    var h = 0;
    for (var i = 0; i < slug.length; i++) { h = (h * 31 + slug.charCodeAt(i)) >>> 0; }
    var m = h % 3;
    return m === 0 ? ['Evergreen', 'stage-evergreen'] : m === 1 ? ['Budding', 'stage-budding'] : ['Seedling', 'stage-seedling'];
  }

  function fmtDate(d) {
    if (!d) return '';
    var dt = new Date(d);
    if (isNaN(dt)) return d;
    return dt.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  }

  function renderIcons() { if (window.lucide) lucide.createIcons(); }

  function parseFrontmatter(text) {
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) return { body: text };
    const frontmatter = match[1];
    const body = text.slice(match[0].length).trim();
    const data = { body };
    frontmatter.split('\n').forEach(line => {
      const colonIndex = line.indexOf(':');
      if (colonIndex > -1) {
        const key = line.slice(0, colonIndex).trim();
        let value = line.slice(colonIndex + 1).trim();
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }
        data[key] = value;
      }
    });
    return data;
  }

  function loadHomepage() {
    console.log("🔄 Fetching home.md from GitHub...");
    fetch(GITHUB_RAW + "home.md?t=" + Date.now())
      .then(r => {
        if (!r.ok) throw new Error('home.md not found');
        return r.text();
      })
      .then(text => {
        console.log("✅ home.md loaded!");
        const get = (key) => {
          const regex = new RegExp(`^${key}:\\s*["']?(.*?)["']?\\s*$`, 'm');
          const match = text.match(regex);
          return match ? match[1].trim() : '';
        };
        const motto = get('motto');
        if (motto) { const el = document.getElementById('site-motto'); if (el) el.textContent = motto; }
        const thought = get('thought_of_the_day');
        if (thought) { const el = document.getElementById('thought-text'); if (el) el.textContent = '"' + thought + '"'; }
        const photo = get('profile_photo');
        if (photo) { document.querySelectorAll('.sidebar-avatar').forEach(img => { img.src = photo; }); }
      })
      .catch(err => console.error("❌ Homepage Error:", err));
  }

  var notesData = [];
  async function loadNotes() {
    try {
      console.log("🔄 Fetching notes manifest...");
      const res = await fetch(GITHUB_RAW + "notes-manifest.json?t=" + Date.now());
      if (!res.ok) throw new Error('Manifest not found');
      const manifest = await res.json();
      console.log("✅ Manifest loaded:", manifest);

      const promises = (manifest.notes || []).map(slug => 
        fetch(GITHUB_RAW + "notes/" + slug + ".md?t=" + Date.now()).then(r => r.ok ? r.text() : null)
      );
      const texts = await Promise.all(promises);
      notesData = texts.filter(t => t).map(t => parseFrontmatter(t)).sort((a,b) => new Date(b.date) - new Date(a.date));
      console.log("✅ Notes loaded:", notesData.length);
    } catch (err) { console.error("❌ Notes Error:", err); }
  }

  var galleryData = [];
  async function loadGallery() {
    try {
      console.log("🔄 Fetching gallery manifest...");
      const res = await fetch(GITHUB_RAW + "gallery-manifest.json?t=" + Date.now());
      if (!res.ok) throw new Error('Manifest not found');
      const manifest = await res.json();
      console.log("✅ Gallery Manifest loaded:", manifest);

      const promises = (manifest.items || []).map(slug => 
        fetch(GITHUB_RAW + "gallery/" + slug + ".md?t=" + Date.now()).then(r => r.ok ? r.text() : null)
      );
      const texts = await Promise.all(promises);
      galleryData = texts.filter(t => t).map(t => parseFrontmatter(t)).sort((a,b) => new Date(b.date) - new Date(a.date));
      console.log("✅ Gallery loaded:", galleryData.length);
    } catch (err) { console.error("❌ Gallery Error:", err); }
  }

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

  function cyclePic() {
    var im = document.getElementById('polaroid-img'), cap = document.getElementById('polaroid-cap');
    if (!im || !galleryData.length) return;
    var g = galleryData[0];
    im.src = g.image || 'https://via.placeholder.com/300';
    im.alt = g.title || 'Photo';
    cap.textContent = g.title || 'Untitled';
  }

  function init() {
    loadHomepage();
    Promise.all([loadNotes(), loadGallery()]).then(function () {
      renderNotes();
      cyclePic();
      renderIcons();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
