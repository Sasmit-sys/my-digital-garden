console.log("✅ [Pipeline] notes.js initialized");
const RAW_BASE = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";

document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('notesGrid');
    if (!grid) return;

    grid.innerHTML = '<div class="loading-state"><div class="spinner"></div>Loading notes...</div>';

    try {
        const manifestRes = await fetch(`${RAW_BASE}notes-manifest.json?t=${Date.now()}`);
        if (!manifestRes.ok) throw new Error(`Manifest HTTP ${manifestRes.status}`);
        const manifest = await manifestRes.json();
        const slugs = manifest.notes || [];
        
        if (slugs.length === 0) { grid.innerHTML = '<p>No notes published yet.</p>'; return; }

        const notePromises = slugs.map(slug => fetchNoteData(slug));
        const results = await Promise.allSettled(notePromises);

        let html = '';
        let validCount = 0;

        results.forEach(result => {
            if (result.status === 'fulfilled' && result.value) {
                const note = result.value;
                validCount++;
                const dateStr = note.date ? new Date(note.date).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
                
                // Clean, beautiful card HTML
                html += `
                <a href="note.html?slug=${encodeURIComponent(note.slug)}" class="note-card" style="border:1px solid var(--border-subtle, #e5e7eb); padding:24px; border-radius:12px; text-decoration:none; color:inherit; display:flex; flex-direction:column; background:var(--bg-card, #fff); transition:transform 0.2s;">
                    <div style="margin-bottom:12px;">
                        ${note.category ? `<span style="font-size:0.7rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--accent); background:var(--bg-canvas); padding:4px 10px; border-radius:999px;">${note.category}</span>` : ''}
                    </div>
                    <h3 style="font-family:var(--font-heading, serif); font-size:1.25rem; font-weight:600; margin:0 0 8px 0; color:var(--text-primary);">${note.title}</h3>
                    ${note.excerpt ? `<p style="font-size:0.9rem; color:var(--text-muted); line-height:1.5; margin:0 0 16px 0; flex-grow:1;">${note.excerpt}</p>` : ''}
                    <div style="font-family:var(--font-mono, monospace); font-size:0.75rem; color:var(--text-muted); margin-top:auto;">${dateStr}</div>
                </a>`;
            }
        });

        grid.innerHTML = validCount > 0 ? html : '<p style="text-align:center;">Failed to load valid notes.</p>';

    } catch (error) {
        console.error("[Pipeline] Critical failure:", error);
        grid.innerHTML = `<p style="color:red; text-align:center;">Error loading notes: ${error.message}</p>`;
    }
});

// --- SHARED PIPELINE FUNCTION ---
async function fetchNoteData(slug) {
    const url = `${RAW_BASE}notes/${encodeURIComponent(slug)}.md?t=${Date.now()}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status} for slug "${slug}"`);
    
    const text = await res.text();
    const parts = text.split(/^---\r?\n/);
    let meta = {};
    let body = text;
    
    if (parts.length >= 3) {
        const fmText = parts[1];
        body = parts.slice(2).join('---');
        fmText.split('\n').forEach(line => {
            const match = line.match(/^([\w-]+):\s*(.*)$/);
            if (match) {
                let val = match[2].trim();
                if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
                meta[match[1]] = val;
            }
        });
    }

    let excerpt = meta.excerpt || '';
    if (!excerpt && body) {
        excerpt = body.replace(/[#*_`>\[\]!]/g, '').replace(/\n+/g, ' ').trim().substring(0, 120);
        if (body.length > 120) excerpt += '...';
    }

    return { slug, title: meta.title || slug, date: meta.date || '', category: meta.category || '', excerpt, rawBody: body.trim() };
}
