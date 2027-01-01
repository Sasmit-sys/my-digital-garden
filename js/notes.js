console.log("✅ Notes script started");
const RAW = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";

document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('notesGrid');
    if (!grid) return;

    grid.innerHTML = '<p style="text-align:center; padding:40px;">Loading notes...</p>';

    fetch(RAW + 'notes-manifest.json?t=' + Date.now())
        .then(r => r.json())
        .then(data => {
            const slugs = data.notes || [];
            if (slugs.length === 0) { grid.innerHTML = '<p>No notes found.</p>'; return; }

            const promises = slugs.map(slug => fetch(RAW + 'notes/' + slug + '.md?t=' + Date.now()).then(r => r.text()));

            Promise.all(promises).then(files => {
                let html = '<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:24px; padding:20px;">';
                
                files.forEach((text, i) => {
                    const slug = slugs[i];
                    let title = slug;
                    let date = '';
                    let excerpt = '';

                    // Parse Frontmatter
                    if (text.includes('---')) {
                        const parts = text.split('---');
                        const meta = parts[1];
                        const tMatch = meta.match(/title:\s*(.*)/i);
                        const dMatch = meta.match(/date:\s*(.*)/i);
                        const eMatch = meta.match(/excerpt:\s*(.*)/i); // FIX: Look for excerpt

                        if (tMatch) title = tMatch[1].replace(/['"]/g, '').trim();
                        if (dMatch) date = dMatch[1].replace(/['"]/g, '').trim();
                        if (eMatch) excerpt = eMatch[1].replace(/['"]/g, '').trim();
                    }

                    // Render Card
                    html += `
                        <a href="note.html?slug=${slug}" style="border:1px solid var(--border-subtle, #e5e7eb); padding:24px; border-radius:12px; text-decoration:none; color:inherit; display:flex; flex-direction:column; background:var(--bg-card, #fff); transition:transform 0.2s;">
                            <h3 style="margin:0 0 8px 0; font-size:1.25rem; font-family:var(--font-heading, serif);">${title}</h3>
                            <p style="margin:0 0 16px 0; font-size:0.85rem; color:var(--text-muted, #6b7280); font-family:monospace;">${date}</p>
                            ${excerpt ? `<p style="margin:0; font-size:0.95rem; line-height:1.5; color:var(--text-primary, #333); flex-grow:1;">${excerpt}</p>` : ''}
                        </a>
                    `;
                });
                html += '</div>';
                grid.innerHTML = html;
            });
        })
        .catch(e => { grid.innerHTML = '<p>Error loading notes.</p>'; console.error(e); });
});
