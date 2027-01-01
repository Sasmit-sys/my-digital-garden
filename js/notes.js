(function() {
  'use strict';
  const GITHUB_RAW = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";
  console.log("✅ notes.js loaded");

  function parseFrontmatter(text) {
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) return {};
    const data = {};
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

  document.addEventListener('DOMContentLoaded', function() {
    const grid = document.getElementById('notesGrid');
    const filterContainer = document.getElementById('categoryFilter');
    if (!grid) return;

    fetch(GITHUB_RAW + 'notes-manifest.json?t=' + Date.now())
      .then(res => res.ok ? res.json() : null)
      .then(manifest => {
        if (!manifest || !manifest.notes || !manifest.notes.length) {
          grid.innerHTML = '<div class="loading-state">No notes found.</div>'; return;
        }
        
        // Fetch all notes using the manifest slugs
        const fetchPromises = manifest.notes.map(slug => 
          fetch(GITHUB_RAW + 'notes/' + encodeURIComponent(slug) + '.md?t=' + Date.now()).then(res => res.ok ? res.text() : null)
        );
        
        Promise.all(fetchPromises).then(files => {
          const notes = files.map((text, index) => {
            if (!text) return null;
            const meta = parseFrontmatter(text);
            // CRITICAL FIX: Use the manifest filename as the slug if the file's slug is empty
            const finalSlug = meta.slug || manifest.notes[index]; 
            return { 
              title: meta.title || 'Untitled', 
              date: meta.date || '', 
              category: meta.category || '', 
              excerpt: meta.excerpt || '', 
              slug: finalSlug 
            };
          }).filter(n => n !== null);
          
          notes.sort((a, b) => new Date(b.date) - new Date(a.date));
          renderNotes(notes);
        }).catch(err => { console.error(err); grid.innerHTML = '<div class="loading-state">Error loading notes.</div>'; });
      })
      .catch(err => { console.error(err); grid.innerHTML = '<div class="loading-state">Failed to connect.</div>'; });

    function renderNotes(notes) {
      const categories = ['All', ...new Set(notes.map(n => n.category).filter(c => c))];
      if (filterContainer) {
        filterContainer.innerHTML = categories.map(cat => `<button class="pill-btn ${cat === 'All' ? 'active' : ''}" data-cat="${cat}">${cat}</button>`).join('');
        filterContainer.querySelectorAll('.pill-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            filterContainer.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateGrid(btn.dataset.cat === 'All' ? notes : notes.filter(n => n.category === btn.dataset.cat));
          });
        });
      }
      updateGrid(notes);
    }

    function updateGrid(notes) {
      if (!notes.length) { grid.innerHTML = '<div class="loading-state">No notes in this category.</div>'; return; }
      let html = '';
      notes.forEach(note => {
        const date = note.date ? new Date(note.date).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
        // CRITICAL FIX: The link now uses the guaranteed correct slug
        html += `<a href="note.html?slug=${encodeURIComponent(note.slug)}" class="note-card" style="background:var(--bg-card); border:1px solid var(--border-subtle); border-radius:16px; padding:24px; display:flex; flex-direction:column; text-decoration:none; color:inherit;">
          <div style="margin-bottom:12px;">${note.category ? `<span style="font-size:0.7rem; text-transform:uppercase; color:var(--accent); background:var(--bg-canvas); padding:4px 10px; border-radius:999px;">${note.category}</span>` : ''}</div>
          <h3 style="font-size:1.25rem; font-weight:600; margin:0 0 8px 0; color:var(--text-primary);">${note.title}</h3>
          ${note.excerpt ? `<p style="font-size:0.9rem; color:var(--text-muted); line-height:1.5; margin:0 0 16px 0; flex-grow:1;">${note.excerpt}</p>` : ''}
          <div style="font-size:0.75rem; color:var(--text-muted); margin-top:auto;">${date}</div>
        </a>`;
      });
      grid.innerHTML = html;
    }
  });
})();
