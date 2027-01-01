(function() {
  'use strict';
  console.log("✅ Notes script starting...");
  const RAW = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";

  document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('notesGrid');
    if (!grid) { console.log("❌ notesGrid not found in HTML"); return; }
    
    grid.innerHTML = '<p>Loading notes...</p>';

    fetch(RAW + 'notes-manifest.json?t=' + Date.now())
      .then(r => r.json())
      .then(data => {
        const slugs = data.notes || [];
        if (slugs.length === 0) { grid.innerHTML = '<p>No notes found.</p>'; return; }
        
        const promises = slugs.map(slug => 
          fetch(RAW + 'notes/' + slug + '.md?t=' + Date.now()).then(r => r.text())
        );
        
        return Promise.all(promises).then(files => {
          let html = '<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:20px;">';
          files.forEach((text, i) => {
            const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
            let title = slugs[i];
            let date = '';
            let excerpt = '';
            if (match) {
              const fm = match[1];
              const tMatch = fm.match(/title:\s*(.*)/i);
              const dMatch = fm.match(/date:\s*(.*)/i);
              const eMatch = fm.match(/excerpt:\s*(.*)/i);
              if (tMatch) title = tMatch[1].replace(/['"]/g, '').trim();
              if (dMatch) date = dMatch[1].replace(/['"]/g, '').trim();
              if (eMatch) excerpt = eMatch[1].replace(/['"]/g, '').trim();
            }
            html += `<a href="note.html?slug=${slugs[i]}" style="border:1px solid var(--border-subtle, #ccc); padding:20px; border-radius:8px; text-decoration:none; color:inherit; display:block; background:var(--bg-card, #fff);">
              <h3 style="margin:0 0 10px 0; font-size:1.2rem;">${title}</h3>
              <p style="margin:0; font-size:0.85rem; color:var(--text-muted, #666);">${date}</p>
              <p style="margin:10px 0 0 0; font-size:0.95rem;">${excerpt}</p>
            </a>`;
          });
          html += '</div>';
          grid.innerHTML = html;
        });
      })
      .catch(e => { grid.innerHTML = '<p>Error loading notes: ' + e.message + '</p>'; console.error(e); });
  });
})();
