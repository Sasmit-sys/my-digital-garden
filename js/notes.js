console.log("✅ [Pipeline] notes.js initialized");
const RAW_BASE = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";

document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('notesGrid');
    if (!grid) return;

    grid.innerHTML = '<p style="text-align:center; padding:40px;">Loading notes...</p>';

    try {
        // 1. Fetch Manifest with strict HTTP check
        const manifestRes = await fetch(`${RAW_BASE}notes-manifest.json?t=${Date.now()}`);
        if (!manifestRes.ok) throw new Error(`Manifest HTTP ${manifestRes.status}`);
        const manifest = await manifestRes.json();
        
        const slugs = manifest.notes || [];
        if (slugs.length === 0) {
            grid.innerHTML = '<p style="text-align:center;">No notes published yet.</p>';
            return;
        }

        // 2. Fetch all notes concurrently
        const notePromises = slugs.map(slug => fetchNoteData(slug));
        const results = await Promise.allSettled(notePromises);

        // 3. Render Grid
        let html = '<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:24px; padding:20px;">';
        let validCount = 0;

        results.forEach(result => {
            if (result.status === 'fulfilled' && result.value) {
                const note = result.value;
                validCount++;
                
                // Create card using DOM elements to prevent XSS (No innerHTML for user data)
                const card = document.createElement('a');
                card.href = `note.html?slug=${encodeURIComponent(note.slug)}`;
                card.className = 'note-card';
                card.style.cssText = 'border:1px solid var(--border-subtle, #e5e7eb); padding:24px; border-radius:12px; text-decoration:none; color:inherit; display:flex; flex-direction:column; background:var(--bg-card, #fff);';

                const title = document.createElement('h3');
                title.textContent = note.title; // Safe textContent
                title.style.cssText = 'margin:0 0 8px 0; font-size:1.25rem; font-family:var(--font-heading, serif);';

                const date = document.createElement('p');
                date.textContent = note.date;
                date.style.cssText = 'margin:0 0 16px 0; font-size:0.85rem; color:var(--text-muted, #6b7280); font-family:monospace;';

                const excerpt = document.createElement('p');
                excerpt.textContent = note.excerpt;
                excerpt.style.cssText = 'margin:0; font-size:0.95rem; line-height:1.5; color:var(--text-primary, #333); flex-grow:1;';

                card.appendChild(title);
                card.appendChild(date);
                if (note.excerpt) card.appendChild(excerpt);
                
                // Append card to a temporary container to get its HTML string for the grid
                const temp = document.createElement('div');
                temp.appendChild(card);
                html += temp.innerHTML;
            } else {
                console.warn(`[Pipeline] Skipped note due to error:`, result.reason);
            }
        });

        html += '</div>';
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
    
    // Strict HTTP check
    if (!res.ok) throw new Error(`HTTP ${res.status} for slug "${slug}"`);
    
    const text = await res.text();
    const parts = text.split(/^---\r?\n/);
    
    // Handle files with or without frontmatter
    let meta = {};
    let body = text;
    
    if (parts.length >= 3) {
        const fmText = parts[1];
        body = parts.slice(2).join('---');
        
        // Parse frontmatter safely
        fmText.split('\n').forEach(line => {
            const match = line.match(/^([\w-]+):\s*(.*)$/);
            if (match) {
                let val = match[2].trim();
                if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
                    val = val.slice(1, -1);
                }
                meta[match[1]] = val;
            }
        });
    }

    // Generate plain-text excerpt if CMS didn't provide one
    let excerpt = meta.excerpt || '';
    if (!excerpt && body) {
        excerpt = body.replace(/[#*_`>\[\]!]/g, '').replace(/\n+/g, ' ').trim().substring(0, 120);
        if (body.length > 120) excerpt += '...';
    }

    return {
        slug: slug,
        title: meta.title || slug,
        date: meta.date || '',
        category: meta.category || '',
        excerpt: excerpt,
        rawBody: body.trim()
    };
}
