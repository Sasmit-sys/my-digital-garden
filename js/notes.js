(function() {
  'use strict';
  
  document.addEventListener('DOMContentLoaded', function() {
    const grid = document.getElementById('notesGrid');
    if (!grid) return;

    fetch('content/notes.json')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (!data || !data.notes || !data.notes.length) {
          grid.innerHTML = '<div class="loading-state">No notes found.</div>';
          return;
        }
        
        let html = '<div class="notes-grid">';
        data.notes.forEach(note => {
          const title = note.title || 'Untitled';
          const date = note.date ? new Date(note.date).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
          const excerpt = note.excerpt || '';
          const slug = note.slug || '';
          const category = note.category || '';

          html += `
            <a href="note.html?slug=${slug}" class="note-card" style="background:var(--bg-card); border:1px solid var(--border-subtle); border-radius:var(--r-lg); padding:24px; display:flex; flex-direction:column; transition:var(--t); text-decoration:none; color:inherit;">
              <div style="margin-bottom:12px;">
                ${category ? `<span style="font-family:var(--font-mono); font-size:0.7rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--accent); background:var(--bg-canvas); padding:4px 10px; border-radius:var(--r-full);">${category}</span>` : ''}
              </div>
              <h3 style="font-family:var(--font-heading); font-size:1.25rem; font-weight:600; margin-bottom:8px; color:var(--text-primary);">${title}</h3>
              ${excerpt ? `<p style="font-size:0.9rem; color:var(--text-muted); line-height:1.5; margin-bottom:16px; flex-grow:1;">${excerpt}</p>` : ''}
              <div style="font-family:var(--font-mono); font-size:0.75rem; color:var(--text-muted); margin-top:auto;">${date}</div>
            </a>
          `;
        });
        html += '</div>';
        grid.innerHTML = html;
        if (window.lucide) lucide.createIcons();
      })
      .catch(err => {
        console.error('Failed to load notes:', err);
        grid.innerHTML = '<div class="loading-state">Failed to load notes.</div>';
      });
  });
})();
