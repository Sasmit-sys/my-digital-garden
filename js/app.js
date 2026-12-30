/* ========================================
   SIMPLE CONTENT CYCLERS (Keeps original compact size)
   ======================================== */

// 1. Cycle Notes
async function cycleNotes() {
    const container = document.getElementById('compact-notes-container');
    if (!container) return;

    try {
        const response = await fetch('content/notes-manifest.json');
        if (!response.ok) throw new Error('Not found');
        const notes = await response.json();
        const latestNotes = Array.isArray(notes) ? notes.slice(0, 10) : []; // Get up to 10
        
        if (latestNotes.length === 0) {
            container.innerHTML = '<p style="color: var(--text-muted); padding: 1rem;">No notes yet.</p>';
            return;
        }

        let noteIndex = 0;
        function updateNote() {
            const note = latestNotes[noteIndex];
            const title = note.title || note.slug || 'Untitled';
            const date = note.date || '';
            
            // Build 3 rows to fill the box nicely
            let html = '';
            for (let i = 0; i < 3; i++) {
                const n = latestNotes[(noteIndex + i) % latestNotes.length];
                const nTitle = n.title || n.slug || 'Untitled';
                const nDate = n.date || '';
                html += `
                    <a href="note.html?slug=${n.slug}" class="note-row">
                        <span class="note-row-title">${nTitle}</span>
                        <span class="note-row-date">${nDate}</3span>
                    </a>
                `;
            }
            container.innerHTML = html;
            noteIndex = (noteIndex + 1) % latestNotes.length;
        }

        updateNote();
        setInterval(updateNote, 4000); // Cycle every 4 seconds

    } catch (error) {
        container.innerHTML = '<p style="color: var(--text-muted); padding: 1rem;">Unable to load notes.</p>';
    }
}

// 2. Cycle Polaroid
async function cyclePolaroid() {
    const imgEl = document.getElementById('polaroid-img');
    const captionEl = document.getElementById('polaroid-caption');
    if (!imgEl || !captionEl) return;

    try {
        const response = await fetch('content/gallery-manifest.json');
        if (!response.ok) throw new Error('Not found');
        const gallery = await response.json();
        const items = Array.isArray(gallery) ? gallery.slice(0, 10) : [];
        
        if (items.length === 0) {
            captionEl.textContent = 'No photos yet.';
            return;
        }

        let picIndex = 0;
        function updatePic() {
            const item = items[picIndex];
            imgEl.src = item.image || item.thumbnail || item.cover || 'https://via.placeholder.com/300';
            imgEl.alt = item.title || 'Gallery Image';
            captionEl.textContent = item.title || 'Untitled';
            picIndex = (picIndex + 1) % items.length;
        }

        updatePic();
        setInterval(updatePic, 5000); // Cycle every 5 seconds

    } catch (error) {
        captionEl.textContent = 'Unable to load gallery.';
    }
}

// 3. Cycle Tool
function cycleTool() {
    const iconEl = document.getElementById('tool-icon');
    const titleEl = document.getElementById('tool-title');
    const descEl = document.getElementById('tool-desc');
    const linkEl = document.getElementById('compact-tool');
    
    if (!iconEl || typeof TOOLS_LIST === 'undefined') return;

    const tools = TOOLS_LIST.slice(0, 10).map(filename => {
        const meta = HTML_TOOLS_META[filename] || {};
        return {
            filename,
            title: meta.title || filename.replace('.html', ''),
            icon: meta.icon || '🔧',
            description: meta.description || 'A useful utility tool.'
        };
    });

    if (tools.length === 0) return;

    let toolIndex = 0;
    function updateTool() {
        const tool = tools[toolIndex];
        iconEl.textContent = tool.icon;
        titleEl.textContent = tool.title;
        descEl.textContent = tool.description;
        linkEl.href = tool.filename;
        toolIndex = (toolIndex + 1) % tools.length;
    }

    updateTool();
    setInterval(updateTool, 4500); // Cycle every 4.5 seconds
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('compact-notes-container')) {
        cycleNotes();
        cyclePolaroid();
        cycleTool();
    }
});
