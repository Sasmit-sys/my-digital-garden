(function () {
  "use strict";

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

  function renderIcons() { 
    if (window.lucide) {
      lucide.createIcons();
    }
  }

  function syncThemeIcon() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var iconName = dark ? 'sun' : 'moon';
    
    // Replace button content with fresh icon element
    document.querySelectorAll('.theme-toggle').forEach(function(btn) {
      btn.innerHTML = '<i data-lucide="' + iconName + '"></i>';
    });
    
    // Re-render all icons
    renderIcons();
  }
  
  new MutationObserver(syncThemeIcon).observe(document.documentElement, { 
    attributes: true, 
    attributeFilter: ['data-theme'] 
  });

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

  function loadSettings() {
    fetch('settings.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
      if (!s) return;
      var sr = document.getElementById('social-row');
      if (sr) {
        var map = { github: 'github', twitter: 'twitter', x: 'twitter', instagram: 'instagram', email: 'mail', linkedin: 'linkedin', facebook: 'facebook' };
        var html = '';
        (s.socialMedia || []).forEach(function (it) {
          var key = (it.name || '').toLowerCase(); var ic = map[key] || 'link';
          if (key === 'email') { html += '<button class="social-feedback" id="socialMail" title="Send Feedback" style="background:none;border:none;cursor:pointer;color:inherit;display:inline-flex;padding:0"><i data-lucide="' + ic + '"></i></button>'; }
          else { html += '<a href="' + it.url + '" target="_blank" rel="noopener" title="' + it.name + '"><i data-lucide="' + ic + '"></i></a>'; }
        });
        sr.innerHTML = html;
        var sm = document.getElementById('socialMail'); if (sm) sm.addEventListener('click', openFeedback);
      }
      var fl = document.getElementById('foot-line');
      if (fl) { fl.innerHTML = '<a href="legal.html?page=privacy" style="color:inherit;text-decoration:none;">Privacy</a> <span class="dot">·</span> <a href="legal.html?page=terms" style="color:inherit;text-decoration:none;">Terms of Use</a><br>© 2026 Sasmit Adhikari'; }
      renderIcons();
    }).catch(function () {});
  }

  function loadThought() {
    fetch('content/home.md').then(function (r) { return r.ok ? r.text() : null; }).then(function (t) {
      if (!t) return;
      var m = t.match(/thought_of_the_day:\s*["']?([^"'\n]+)["']?/);
      if (m) { var el = document.getElementById('thought-text'); if (el) el.textContent = '"' + m[1].trim() + '"'; }
      var mo = t.match(/motto:\s*["']?([^"'\n]+)["']?/);
      if (mo) { var me = document.getElementById('site-motto'); if (me) me.textContent = mo[1].trim(); }
    }).catch(function () {});
  }

  var notesData = [], galleryData = [], toolsData = [];
  function loadNotes() { return fetch('content/notes.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { notesData = (d && d.notes) ? d.notes.slice(0, 9) : []; }).catch(function () { notesData = []; }); }
  function loadGallery() { return fetch('content/gallery.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { galleryData = (d && d.items) ? d.items.slice(0, 9) : []; }).catch(function () { galleryData = []; }); }
  function loadTools() { if (typeof TOOLS_LIST === 'undefined') { toolsData = []; return; } toolsData = TOOLS_LIST.filter(function (f) { return f.endsWith('.html'); }).slice(0, 9).map(function (f) { var m = (typeof HTML_TOOLS_META !== 'undefined' && HTML_TOOLS_META[f]) || {}; return { file: f, title: m.title || f.replace('.html', ''), icon: m.icon || '🔧', description: m.description || "" }; }); }

  function renderNotes() {
    var box = document.getElementById('notes-list'); if (!box) return;
    if (!notesData.length) { box.innerHTML = '<div class="loading-state">No notes yet.</div>'; return; }
    var html = '';
    for (var i = 0; i < Math.min(3, notesData.length); i++) {
      var n = notesData[(noteIdx + i) % notesData.length]; var st = stageFor(n.slug || n.title);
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
    setTimeout(function () { im.src = g.image || 'https://via.placeholder.com/300'; im.alt = g.title || 'Photo'; cap.textContent = g.title || 'Untitled'; im.style.transition = 'opacity .4s ease'; im.style.opacity = 1; }, 200);
    picIdx = (picIdx + 1) % galleryData.length;
  }
  function cycleTool() {
    var tEl = document.getElementById('tool-title'); var dEl = document.getElementById('tool-desc'); var icEl = document.getElementById('tool-icon-display');
    if (!tEl || !toolsData.length) return;
    var tl = toolsData[toolIdx];
    tEl.textContent = tl.title; if (dEl) dEl.textContent = tl.description; if (icEl) icEl.textContent = tl.icon;
    var link = document.getElementById('toolCard'); if (link) link.setAttribute('data-href', 'tools/' + tl.file);
    toolIdx = (toolIdx + 1) % toolsData.length;
  }
  function startTimers() { if (notesData.length > 3) noteTimer = setInterval(cycleNotes, 8000); if (galleryData.length > 1) picTimer = setInterval(cyclePic, 10000); if (toolsData.length > 1) toolTimer = setInterval(cycleTool, 8000); }
  function pause(el, which) { if (!el) return; el.addEventListener('mouseenter', function () { clearInterval(which === 'n' ? noteTimer : which === 'p' ? picTimer : toolTimer); }); el.addEventListener('mouseleave', startTimers); }
  function bindToolCard() { var c = document.getElementById('toolCard'); if (!c) return; c.addEventListener('click', function () { var h = c.getAttribute('data-href'); if (h) window.location.href = h; }); }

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
        if (nHits.length) { out += '<div class="search-group-label">Notes</div>'; nHits.forEach(function (n) { out += '<a class="search-item" href="note.html?slug=' + encodeURIComponent(n.slug || '') + '"><span class="search-item-title">' + (n.title || '') + '</span><span class="search-item-type">note</span></a>'; }); }
      }
      if (searchGallery && galleryData.length) {
        var gHits = galleryData.filter(function (g) { return ((g.title || '') + (g.description || '')).toLowerCase().indexOf(q) > -1; }).slice(0, 5);
        if (gHits.length) { out += '<div class="search-group-label">Gallery</div>'; gHits.forEach(function (g) { out += '<a class="search-item" href="gallery.html"><span class="search-item-title">' + (g.title || '') + '</span><span class="search-item-type">photo</span></a>'; }); }
      }
      if (searchTools && toolsData.length) {
        var tHits = toolsData.filter(function (t) { return (t.title || '').toLowerCase().indexOf(q) > -1; }).slice(0, 5);
        if (tHits.length) { out += '<div class="search-group-label">Tools</div>'; tHits.forEach(function (t) { out += '<a class="search-item" href="tools/' + t.file + '"><span class="search-item-title">' + (t.title || '') + '</span><span class="search-item-type">tool</span></a>'; }); }
      }
      res.innerHTML = out ? out : '<div class="search-empty">No results for "' + q + '".</div>';
    });
  }

  function init() {
    // Theme toggle handler - works for all buttons on all pages
    var themeBtns = document.querySelectorAll('.theme-toggle');
    themeBtns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        var newTheme = isDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
      });
    });

    loadSettings();
    loadThought();
    initSearch();

    var fc = document.getElementById('fbCancel'); var fs = document.getElementById('fbSend'); var fm = document.getElementById('feedbackModal');
    if (fc) fc.addEventListener('click', closeFeedback); if (fs) fs.addEventListener('click', sendFeedback); if (fm) fm.addEventListener('click', function (e) { if (e.target === fm) closeFeedback(); });
    
    Promise.all([loadNotes(), loadGallery()]).then(function () {
      loadTools(); renderNotes(); cyclePic(); cycleTool(); bindToolCard(); startTimers();
      pause(document.getElementById('notesCard'), 'n'); pause(document.getElementById('polaroidCard'), 'p'); pause(document.getElementById('toolCard'), 't');
      renderIcons();
    });
  }
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
