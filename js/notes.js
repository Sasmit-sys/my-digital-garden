(function() {
  'use strict';

  // Robust Frontmatter Parser
  function parseFrontmatter(text) {
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) return {};
    const data = {};
    match[1].split('\n').forEach(line => {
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
  
  document.addEventListener('DOMContentLoaded', function() {
    const grid = document.getElementById('notesGrid');
    const filterContainer = document.getElementById('categoryFilter');
    if (!grid) return;

    // 1. Fetch the Manifest
    fetch('content/notes-manifest.json?t=' + Date.now())
      .then(res => res.ok ? res.json() : null)
      .then(manifest => {
        if (!manifest || !manifest.notes || !manifest.notes.length) {
          grid.innerHTML = '<div class="loading-state">No notes found.</div>';
          return;
        }

        // 2. Fetch individual .md files (FIXED: added .md extension and cache busting)
        const fetchPromises = manifest.notes.map(slug => 
          fetch(`content/notes/${slug}.md?t=${Date.now()}`).then(res => res.ok ? res.text() : null)
        );

        Promise.all(fetchPromises).then(files => {
          const notes = files.map(text => {
            if (!text) return null;
            const meta = parseFrontmatter(text);
            return {
              title: meta.title || 'Untitled',
              date: meta.date || '',
              category: meta.category || '',
              excerpt: meta.excerpt || '',
              slug: meta.slug || ''
            };
          }).filter(n => n !== null);

          // Sort by date (newest first)
          notes.sort((a, b) => new Date(b.date) - new Date(a.date));

          renderNotes(notes);
        });
      })
      .catch(err => {
        console.error('Failed to load notes:', err);
        grid.innerHTML = '<div class="loading-state">Failed to load notes.</div>';
      });

    function renderNotes(notes) {
      const categories = ['All', ...new Set(notes.map(n => n.category).filter(c => c))];
      
      if (filterContainer) {
        filterContainer.innerHTML = categories.map(cat => 
          `<button class="pill-btn ${cat === 'All' ? 'active' : ''}" data-cat="${cat}">${cat}</button>`
        ).join('');
        
        filterContainer.querySelectorAll('.pill-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            filterContainer.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const cat = btn.dataset.cat;
            const filtered = cat === 'All' ? notes : notes.filter(n => n.category === cat);
            updateGrid(filtered);
          });
        });
      }
      updateGrid(notes);
    }

    function updateGrid(notes) {
      if (!notes.length) {
        grid.innerHTML = '<div class="loading-state">No notes in this category.</div>';
        return;
      }
      let html = '';
      notes.forEach(note => {
        const date = note.date ? new Date(note.date).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
        html += `
          <a href="note.html?slug=${note.slug}" class="note-card" style="background:var(--bg-card); border:1px solid var(--border-subtle); border-radius:16px; padding:24px; display:flex; flex-direction:column; transition:var(--t); text-decoration:none; color:inherit;">
            <div style="margin-bottom:12px;">
              ${note.category ? `<span style="font-family:var(--font-mono, monospace); font-size:0.7rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--accent); background:var(--bg-canvas); padding:4px 10px; border-radius:999px;">${note.category}</span>` : ''}
            </div>
            <h3 style="font-family:var(--font-heading, serif); font-size:1.25rem; font-weight:600; margin:0 0 8px 0; color:var(--text-primary);">${note.title}</h3>
            ${note.excerpt ? `<p style="font-size:0.9rem; color:var(--text-muted); line-height:1.5; margin:0 0 16px 0; flex-grow:1;">${note.excerpt}</p>` : ''}
            <div style="font-family:var(--font-mono, monospace); font-size:0.75rem; color:var(--text-muted); margin-top:auto;">${date}</div>
          </a>
        `;
      });
      grid.innerHTML = html;
    }
  });
})();
