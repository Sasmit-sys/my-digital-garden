console.log("✅ [Pipeline] note.js initialized");
const RAW_BASE = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";

document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');
    
    const titleEl = document.getElementById('note-title');
    const dateEl = document.getElementById('note-date');
    const contentEl = document.getElementById('note-content');

    if (!slug) {
        if (contentEl) contentEl.innerHTML = '<p>No note selected. <a href="notes.html">Return to Notes</a>.</p>';
        return;
    }

    if (contentEl) contentEl.innerHTML = '<p>Loading content...</p>';

    try {
        // Reuse the exact same pipeline function (copy fetchNoteData from notes.js if they are separate files, 
        // or put fetchNoteData in a shared js/pipeline.js file)
        const note = await fetchNoteData(slug);

        // Safe DOM updates for metadata
        if (titleEl) titleEl.textContent = note.title;
        if (dateEl) dateEl.textContent = note.date;

        if (contentEl && note.rawBody) {
            // 1. Parse Markdown to HTML using marked
            const rawHtml = marked.parse(note.rawBody);
            
            // 2. Sanitize HTML to prevent XSS using DOMPurify
            const cleanHtml = DOMPurify.sanitize(rawHtml);
            
            contentEl.innerHTML = cleanHtml;
        }

    } catch (error) {
        console.error("[Pipeline] Reader failure:", error);
        if (contentEl) {
            contentEl.innerHTML = `
                <div style="text-align:center; padding:40px;">
                    <p style="color:red;">Failed to load note: "${slug}"</p>
                    <p style="font-size:0.9rem; color:#666;">${error.message}</p>
                    <a href="notes.html" style="color:var(--accent);">← Return to Notes</a>
                </div>
            `;
        }
    }
});

// --- SHARED PIPELINE FUNCTION (Must be included here if not in a separate file) ---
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
    return { title: meta.title || slug, date: meta.date || '', rawBody: body.trim() };
}
