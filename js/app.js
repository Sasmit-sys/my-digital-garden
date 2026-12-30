/* ========================================
   SHARED APP LOGIC (Complete)
   ======================================== */

// 1. Theme Toggle Logic
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;
const sunIcon = document.querySelector('.sun-icon');
const moonIcon = document.querySelector('.moon-icon');

const currentTheme = localStorage.getItem('theme') || 'light';
html.setAttribute('data-theme', currentTheme);
updateThemeIcons(currentTheme);

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const newTheme = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        html.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcons(newTheme);
    });
}

function updateThemeIcons(theme) {
    if (!sunIcon || !moonIcon) return;
    if (theme === 'dark') {
        sunIcon.style.display = 'block';
        moonIcon.style.display = 'none';
    } else {
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
    }
}

// 2. Active Link Highlighting
const currentPath = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.dock-item, .nav-link').forEach(item => {
    if (item.getAttribute('href') === currentPath) {
        item.classList.add('active');
    }
});

// 3. Compact Content Cyclers (Homepage)
async function cycleNotes() {
    const container = document.getElementById('compact-notes-container');
    if (!container) return;

    try {
        const response = await fetch('content/notes-manifest.json');
        if (!response.ok) throw new Error('Not found');
        const notes = await response.json();
        const latestNotes = Array.isArray(notes) ? notes.slice(0, 10) : [];
        
        if (latestNotes.length === 0) {
            container.innerHTML = '<p style="color: var(--text-muted); padding: 1rem;">No notes yet.</p>';
            return;
        }

        let noteIndex = 0;
        function updateNote() {
            let html = '';
            for (let i = 0; i < 3; i++) {
                const n = latestNotes[(noteIndex + i) % latestNotes.length];
                const nTitle = n.title || n.slug || 'Untitled';
                const nDate = n.date || '';
                html += `
                    <a href="note.html?slug=${n.slug}" class="note-row">
                        <span class="note-row-title">${nTitle}</span>
                        <span class="note-row-date">${nDate}</span>
                    </a>
                `;
            }
            container.innerHTML = html;
            noteIndex = (noteIndex + 1) % latestNotes.length;
        }

        updateNote();
        setInterval(updateNote, 4000);

    } catch (error) {
        container.innerHTML = '<p style="color: var(--text-muted); padding: 1rem;">Unable to load notes.</p>';
    }
}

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
        setInterval(updatePic, 5000);

    } catch (error) {
        captionEl.textContent = 'Unable to load gallery.';
    }
}

function cycleTool() {
    const iconEl = document.getElementById('tool-icon');
    const titleEl = document.getElementById('tool-title');
    const descEl = document.getElementById('tool-desc');
    const linkEl = document.getElementById('compact-tool');
    
    if (!iconEl || typeof TOOLS_LIST === 'undefined') return;

    const tools = TOOLS_LIST.filter(f => f.endsWith('.html')).slice(0, 10).map(filename => {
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
    setInterval(updateTool, 4500);
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('compact-notes-container')) {
        cycleNotes();
        cyclePolaroid();
        cycleTool();
    }
});
