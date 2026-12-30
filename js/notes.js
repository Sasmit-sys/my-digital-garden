(function() {
  'use strict';
  
  document.addEventListener('DOMContentLoaded', function() {
    const grid = document.getElementById('notesGrid');
    const filterContainer = document.getElementById('categoryFilter');
    if (!grid) return;

    fetch('content/notes-manifest.json')
      .then(res => res.ok ? res.json() : null)
      .then(manifest => {
        if (!manifest || !manifest.notes || !manifest.notes.length) {
          grid.innerHTML = '<div class="loading-state">No notes found.</div>';
          return;
        }

        const fetchPromises = manifest.notes.map(slug => 
          fetch(`content/notes/${slug}`).then(res => res.ok ? res.text() : null)
        );

        Promise.all(fetchPromises).then(files => {
          const notes = files.map(text => {
            if (!text) return null;
            const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
            if (!match) return null;
            const fm = match[1];
            const getVal = (key) => {
              const m = fm.match(new RegExp(key + ':\\s*["\']?([^"\'\\n]+)["\']?'));
              return m ? m[1].trim() : '';
            };
            return {
              title: getVal('title') || 'Untitled',
              date: getVal('date') || '',
              category: getVal('category') || '',
              excerpt: getVal('excerpt') || '',
              slug: getVal('slug') || ''
            };
          }).filter(n => n !== null);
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
          <a href="note.html?slug=${note.slug}" class="note-card" style="background:var(--bg-card); border:1px solid var(--border-subtle); border-radius:var(--r-lg); padding:24px; display:flex; flex-direction:column; transition:var(--t); text-decoration:none; color:inherit;">
            <div style="margin-bottom:12px;">
              ${note.category ? `<span style="font-family:var(--font-mono); font-size:0.7rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--accent); background:var(--bg-canvas); padding:4px 10px; border-radius:var(--r-full);">${note.category}</span>` : ''}
            </div>
            <h3 style="font-family:var(--font-heading); font-size:1.25rem; font-weight:600; margin-bottom:8px; color:var(--text-primary);">${note.title}</h3>
            ${note.excerpt ? `<p style="font-size:0.9rem; color:var(--text-muted); line-height:1.5; margin-bottom:16px; flex-grow:1;">${note.excerpt}</p>` : ''}
            <div style="font-family:var(--font-mono); font-size:0.75rem; color:var(--text-muted); margin-top:auto;">${date}</div>
          </a>
        `;
      });
      grid.innerHTML = html;
    }
  });
})();
