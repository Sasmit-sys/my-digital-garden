(function () {
  "use strict";

  // ==========================================
  // UTILITY FUNCTIONS
  // ==========================================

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

  // ==========================================
  // FRONTMATTER PARSER
  // Extracts metadata from markdown files
  // ==========================================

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
        if ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }
        data[key] = value;
      }
    });
    return data;
  }

  // ==========================================
  // FEEDBACK MODAL
  // ==========================================

  function openFeedback() {
    var m = document.getElementById('feedbackModal');
    if (m) { m.classList.add('open'); var t = document.getElementById('fbText'); if (t) setTimeout(function () { t.focus(); }, 50); }
  }
  function closeFeedback() { var m = document.getElementById('feedbackModal'); if (m) m.classList.remove('open'); }
  function sendFeedback() {
    var t = document.getElementById('fbText'); var msg = t ? t.value.trim() : '';
    if (!msg) return;
    var sub = encodeURIComponent('Feedback from sasmitadhikari.com.np');
    var body = encodeURIComponent(msg + '\n\n---\nPage: ' + window.location.href);
    window.location.href = 'mailto:contact@sasmitadhikari.com.np?subject=' + sub + '&body=' + body;
    closeFeedback();
  }

  // ==========================================
  // LOAD SETTINGS (Social & Footer)
  // ==========================================

  function loadSettings() {
    fetch('/settings.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
      if (!s) return;
      var sr = document.getElementById('social-row');
      if (sr) {
        // Lucide removed brand icons, so we use generic equivalents
        var map = {
          github: 'github',
          twitter: 'message-circle',
          x: 'message-circle',
          instagram: 'camera',
          email: 'mail',
          linkedin: 'briefcase',
          facebook: 'globe'
        };
        var html = '';
        (s.socialMedia || []).forEach(function (it) {
          var key = (it.name || '').toLowerCase();
          var ic = map[key] || 'link';
          if (key === 'email') {
            html += '<button class="social-feedback" id="socialMail" title="Send Feedback" style="background:none;border:none;cursor:pointer;color:inherit;display:inline-flex;padding:0"><i data-lucide="' + ic + '"></i></button>';
          } else {
            html += '<a href="' + it.url + '" target="_blank" rel="noopener" title="' + it.name + '"><i data-lucide="' + ic + '"></i></a>';
          }
        });
        sr.innerHTML = html;
        var sm = document.getElementById('socialMail');
        if (sm) sm.addEventListener('click', openFeedback);
      }
      var fl = document.getElementById('foot-line');
      if (fl) {
        fl.innerHTML = '<a href="/legal.html?page=privacy" style="color:inherit;text-decoration:none;">Privacy</a> <span class="dot">·</span> <a href="/legal.html?page=terms" style="color:inherit;text-decoration:none;">Terms of Use</a><br>© 2026 Sasmit Adhikari';
      }
      renderIcons();
    }).catch(function () {});
  }

  // ==========================================
  // LOAD HOMEPAGE CONTENT (Motto, Thought, Avatar)
  // ==========================================

  function loadHomepage() {
    fetch('/content/home.md?t=' + new Date().getTime())
      .then(r => r.ok ? r.text() : null)
      .then(text => {
        if (!text) return;

        const get = (key) => {
          const regex = new RegExp(`^${key}:\\s*["']?(.*?)["']?\\s*$`, 'm');
          const match = text.match(regex);
          return match ? match[1].trim() : '';
        };

        const motto = get('motto');
        if (motto) {
          const el = document.getElementById('site-motto');
          if (el) el.textContent = motto;
        }

        const thought = get('thought_of_the_day');
        if (thought) {
          const el = document.getElementById('thought-text');
          if (el) el.textContent = '"' + thought + '"';
        }

        const photo = get('profile_photo');
        if (photo) {
          document.querySelectorAll('.sidebar-avatar').forEach(img => {
            img.src = photo;
          });
        }
      })
      .catch(err => console.error('Homepage load error:', err));
  }

  // ==========================================
  // LOAD NOTES (Manifest + Markdown)
  // ==========================================

  var notesData = [];

  async function loadNotes() {
    try {
      const manifestRes = await fetch('/content/notes-manifest.json?t=' + new Date().getTime());
      if (!manifestRes.ok) { notesData = []; return; }
      const manifest = await manifestRes.json();

      const notePromises = (manifest.notes || []).map(async (slug) => {
        const res = await fetch('/content/notes/' + slug + '.md?t=' + new Date().getTime());
        if (!res.ok) return null;
        const text = await res.text();
        const meta = parseFrontmatter(text);
        return { slug: slug, ...meta };
      });

      const notes = (await Promise.all(notePromises)).filter(n => n !== null);
      notes.sort((a, b) => new Date(b.date) - new Date(a.date));
      notesData = notes.slice(0, 9);
    } catch (error) {
      console.error('Error loading notes:', error);
      notesData = [];
    }
  }

  // ==========================================
  // LOAD GALLERY (Manifest + Markdown)
  // ==========================================

  var galleryData = [];

  async function loadGallery() {
    try {
      const manifestRes = await fetch('/content/gallery-manifest.json?t=' + new Date().getTime());
      if (!manifestRes.ok) { galleryData = []; return; }
      const manifest = await manifestRes.json();

      const galleryPromises = (manifest.items || []).map(async (slug) => {
        const res = await fetch('/content/gallery/' + slug + '.md?t=' + new Date().getTime());
        if (!res.ok) return null;
        const text = await res.text();
        const meta = parseFrontmatter(text);
        return { slug: slug, ...meta };
      });

      const items = (await Promise.all(galleryPromises)).filter(g => g !== null);
      items.sort((a, b) => new Date(b.date) - new Date(a.date));
      galleryData = items.slice(0, 9);
    } catch (error) {
      console.error('Error loading gallery:', error);
      galleryData = [];
    }
  }

  // ==========================================
  // LOAD TOOLS
  // ==========================================

  var toolsData = [];

  function loadTools() {
    if (typeof TOOLS_LIST === 'undefined') { toolsData = []; return; }
    toolsData = TOOLS_LIST.filter(function (f) { return f.endsWith('.html'); }).slice(0, 9).map(function (f) {
      var m = (typeof HTML_TOOLS_META !== 'undefined' && HTML_TOOLS_META[f]) || {};
      return { file: f, title: m.title || f.replace('.html', ''), icon: m.icon || '🔧', description: m.description || "" };
    });
  }

  // ==========================================
  // RENDER & CYCLE FUNCTIONS
  // ==========================================

  function renderNotes() {
    var box = document.getElementById('notes-list');
    if (!box) return;
    if (!notesData.length) { box.innerHTML = '<div class="loading-state">No notes yet.</div>'; return; }
    var html = '';
    for (var i = 0; i < Math.min(3, notesData.length); i++) {
      var n = notesData[(noteIdx + i) % notesData.length];
      var st = stageFor(n.slug || n.title);
      html += '<a class="note-row" href="/note.html?slug=' + encodeURIComponent(n.slug || '') + '"><div><span class="note-row-title">' + (n.title || 'Untitled') + '</span><span class="note-row-date">' + fmtDate(n.date) + '</span></div><span class="stage-pill ' + st[1] + '">' + st[0] + '</span></a>';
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
    setTimeout(function () {
      im.src = g.image || 'https://via.placeholder.com/300';
      im.alt = g.title || 'Photo';
      cap.textContent = g.title || 'Untitled';
      im.style.transition = 'opacity .4s ease';
      im.style.opacity = 1;
    }, 200);
    picIdx = (picIdx + 1) % galleryData.length;
  }

  function cycleTool() {
    var tEl = document.getElementById('tool-title');
    var dEl = document.getElementById('tool-desc');
    var icEl = document.getElementById('tool-icon-display');
    if (!tEl || !toolsData.length) return;
    var tl = toolsData[toolIdx];
    tEl.textContent = tl.title;
    if (dEl) dEl.textContent = tl.description;
    if (icEl) icEl.textContent = tl.icon;
    var link = document.getElementById('toolCard');
    if (link) link.setAttribute('data-href', 'tools/' + tl.file);
    toolIdx = (toolIdx + 1) % toolsData.length;
  }

  function startTimers() {
    if (notesData.length > 3) noteTimer = setInterval(cycleNotes, 8000);
    if (galleryData.length > 1) picTimer = setInterval(cyclePic, 10000);
    if (toolsData.length > 1) toolTimer = setInterval(cycleTool, 8000);
  }

  function pause(el, which) {
    if (!el) return;
    el.addEventListener('mouseenter', function () { clearInterval(which === 'n' ? noteTimer : which === 'p' ? picTimer : toolTimer); });
    el.addEventListener('mouseleave', startTimers);
  }

  function bindToolCard() {
    var c = document.getElementById('toolCard');
    if (!c) return;
    c.addEventListener('click', function () {
      var h = c.getAttribute('data-href');
      if (h) window.location.href = h;
    });
  }

  // ==========================================
  // SEARCH FUNCTIONALITY
  // ==========================================

  function initSearch() {
    var modal = document.getElementById('searchModal');
    if (!modal) return;
    var input = document.getElementById('searchInput');
    var res = document.getElementById('searchResults');

    var path = window.location.pathname.split('/').pop() || 'index.html';
    var pageKey = path.replace('.html', '') || 'index';
    var ctx = {
      index:   { ph: 'Search notes, photos, tools...', empty: 'Type to search across your garden.' },
      notes:   { ph: 'Search notes...',               empty: 'Type to search your notes.' },
      gallery: { ph: 'Search photos...',              empty: 'Type to search your gallery.' },
      tools:   { ph: 'Search tools...',               empty: 'Type to search your tools.' }
    }[pageKey] || { ph: 'Search...', empty: 'Type to search.' };

    input.placeholder = ctx.ph;

    function open() { modal.classList.add('open'); input.placeholder = ctx.ph; setTimeout(function () { input.focus(); }, 50); }
    function close() { modal.classList.remove('open'); input.value = ''; res.innerHTML = '<div class="search-empty">' + ctx.empty + '</div>'; }

    var b1 = document.getElementById('searchBtn');
    var b2 = document.getElementById('mobileSearch');
    if (b1) b1.addEventListener('click', open);
    if (b2) b2.addEventListener('click', open);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); modal.classList.contains('open') ? close() : open(); }
      if (e.key === 'Escape') { close(); closeFeedback(); }
    });

    res.innerHTML = '<div class="search-empty">' + ctx.empty + '</div>';

    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      if (!q) { res.innerHTML = '<div class="search-empty">' + ctx.empty + '</div>'; return; }
      var out = '';
      var searchNotes = (pageKey === 'index' || pageKey === 'notes');
      var searchGallery = (pageKey === 'index' || pageKey === 'gallery');
      var searchTools = (pageKey === 'index' || pageKey === 'tools');

      if (searchNotes && notesData.length) {
        var nHits = notesData.filter(function (n) { return ((n.title || '') + (n.excerpt || '')).toLowerCase().indexOf(q) > -1; }).slice(0, 5);
        if (nHits.length) {
          out += '<div class="search-group-label">Notes</div>';
          nHits.forEach(function (n) { out += '<a class="search-item" href="/note.html?slug=' + encodeURIComponent(n.slug || '') + '"><span class="search-item-title">' + (n.title || '') + '</span><span class="search-item-type">note</span></a>'; });
        }
      }
      if (searchGallery && galleryData.length) {
        var gHits = galleryData.filter(function (g) { return ((g.title || '') + (g.description || '')).toLowerCase().indexOf(q) > -1; }).slice(0, 5);
        if (gHits.length) {
          out += '<div class="search-group-label">Gallery</div>';
          gHits.forEach(function (g) { out += '<a class="search-item" href="/gallery.html"><span class="search-item-title">' + (g.title || '') + '</span><span class="search-item-type">photo</span></a>'; });
        }
      }
      if (searchTools && toolsData.length) {
        var tHits = toolsData.filter(function (t) { return (t.title || '').toLowerCase().indexOf(q) > -1; }).slice(0, 5);
        if (tHits.length) {
          out += '<div class="search-group-label">Tools</div>';
          tHits.forEach(function (t) { out += '<a class="search-item" href="/tools/' + t.file + '"><span class="search-item-title">' + (t.title || '') + '</span><span class="search-item-type">tool</span></a>'; });
        }
      }
      res.innerHTML = out ? out : '<div class="search-empty">No results for "' + q + '".</div>';
    });
  }

  // ==========================================
  // INITIALIZATION
  // ==========================================

  function init() {
    loadSettings();
    loadHomepage();
    initSearch();

    var fc = document.getElementById('fbCancel');
    var fs = document.getElementById('fbSend');
    var fm = document.getElementById('feedbackModal');
    if (fc) fc.addEventListener('click', closeFeedback);
    if (fs) fs.addEventListener('click', sendFeedback);
    if (fm) fm.addEventListener('click', function (e) { if (e.target === fm) closeFeedback(); });

    Promise.all([loadNotes(), loadGallery()]).then(function () {
      loadTools();
      renderNotes();
      cyclePic();
      cycleTool();
      bindToolCard();
      startTimers();
      pause(document.getElementById('notesCard'), 'n');
      pause(document.getElementById('polaroidCard'), 'p');
      pause(document.getElementById('toolCard'), 't');
      renderIcons();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
