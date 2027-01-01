console.log("✅ Note script started");
const RAW = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";

document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');
    const titleEl = document.getElementById('note-title');
    const dateEl = document.getElementById('note-date');
    const contentEl = document.getElementById('note-content');

    if (!slug) { if (contentEl) contentEl.innerHTML = "No note selected."; return; }

    fetch(RAW + 'notes/' + slug + '.md?t=' + Date.now())
        .then(r => { if (!r.ok) throw new Error('Not found'); return r.text(); })
        .then(text => {
            let title = slug;
            let date = '';
            let body = text;

            // Parse Frontmatter
            if (text.includes('---')) {
                const parts = text.split('---');
                const meta = parts[1];
                body = parts.slice(2).join('---').trim(); // Get everything after second ---
                
                const tMatch = meta.match(/title:\s*(.*)/i);
                const dMatch = meta.match(/date:\s*(.*)/i);
                
                if (tMatch) title = tMatch[1].replace(/['"]/g, '').trim();
                if (dMatch) date = dMatch[1].replace(/['"]/g, '').trim();
            }

            if (titleEl) titleEl.textContent = title;
            if (dateEl) dateEl.textContent = date;

            // POEM FORMATTER:
            // 1. Split by double newline (\n\n) to get stanzas/paragraphs
            // 2. Wrap each stanza in <p>
            // 3. Replace single newlines (\n) inside stanza with <br>
            if (contentEl) {
                const stanzas = body.split(/\n\n+/);
                let html = stanzas.map(stanza => {
                    stanza = stanza.trim();
                    if (!stanza) return '';
                    const lines = stanza.replace(/\n/g, '<br>');
                    return `<p>${lines}</p>`;
                }).join('\n');
                contentEl.innerHTML = html;
            }
        })
        .catch(e => {
            console.error(e);
            if (contentEl) contentEl.innerHTML = "Error loading note.";
        });
});
