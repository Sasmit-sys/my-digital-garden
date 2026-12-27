// ========================================
// NOTES.JS (Manifest-Based - No Rate Limits!)
// ========================================

const CONFIG = {
    REPO_OWNER: 'Sasmit-sys',
    REPO_NAME: 'my-digital-garden',
    BRANCH: 'main',
    NOTES_MANIFEST: '/content/notes-manifest.json',
    NOTES_FOLDER: '/content/notes'
};

let allNotes = [];
let searchDebounceTimer;

document.addEventListener('DOMContentLoaded', () => {
    showLoadingState();
    loadNotes()
        .then(() => setupEventListeners())
        .catch(err => {
            console.error('Notes init failed:', err);
            showErrorState('Failed to load notes.');
        });
});

async function loadNotes() {
    try {
        // Step 1: Fetch the manifest (regular file, no API rate limit!)
        const manifestUrl = `https://raw.githubusercontent.com/${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}/${CONFIG.BRANCH}${CONFIG.NOTES_MANIFEST}?t=${Date.now()}`;
        const manifestResponse = await fetch(manifestUrl);
        
        if (!manifestResponse.ok) throw new Error('Failed to load notes manifest');
        
        const manifest = await manifestResponse.json();
        const filenames = manifest.notes || [];
        
        if (filenames.length === 0) {
            allNotes = [];
            renderNotes([]);
            return;
        }
        
        // Step 2: Fetch each note file directly (no API calls!)
        const notePromises = filenames.map(async (filename) => {
            try {
                const fileUrl = `https://raw.githubusercontent.com/${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}/${CONFIG.BRANCH}${CONFIG.NOTES_FOLDER}/${encodeURIComponent(filename)}?t=${Date.now()}`;
                const response = await fetch(fileUrl);
                if (!response.ok) return null;
                const text = await response.text();
                return parseNoteFile(text, filename);
            } catch (err) {
                console.warn(`Failed to load ${filename}:`, err);
                return null;
            }
        });
        
        const notes = await Promise.all(notePromises);
        allNotes = notes.filter(n => n !== null);
        
        // Sort by date (newest first)
        allNotes.sort((a, b) => {
            const dateA = new Date(a.date || 0).getTime();
            const dateB = new Date(b.date || 0).getTime();
            return dateB - dateA;
        });
        
        populateCategoryFilter();
        renderNotes(allNotes);
        
    } catch (error) {
        console.error('Error loading notes:', error);
        throw error;
    }
}

function parseNoteFile(text, filename) {
    const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/;
    const match = text.match(frontmatterRegex);
    if (!match) return null;
    
    const frontmatter = match[1];
    const body = text.substring(match[0].length).trim();
    const data = { body, filename, slug: filename.replace('.md', '') };
    
    frontmatter.split('\n').forEach(line => {
        const colonIndex = line.indexOf(':');
        if (colonIndex > 0) {
            const key = line.substring(0, colonIndex).trim();
            let value = line.substring(colonIndex + 1).trim();
            if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
                value = value.slice(1, -1);
            }
            data[key] = value;
        }
    });
    return data;
}

function showLoadingState() {
    const grid = document.getElementById('notesGrid');
    if (grid) grid.innerHTML = '<div class="notes-loading"><div class="spinner"></div><p>Loading notes...</p></div>';
}

function showErrorState(msg) {
    const grid = document.getElementById('notesGrid');
    if (grid) grid.innerHTML = `<p class="no-results">${msg}</p>`;
}

function renderNotes(notes) {
    const grid = document.getElementById('notesGrid');
    if (!grid) return;
    grid.innerHTML = '';
    
    if (notes.length === 0) {
        grid.innerHTML = '<p class="no-results">No notes found.</p>';
        return;
    }
    
    notes.forEach((note, index) => {
        const card = document.createElement('article');
        card.className = `note-card ${index === 0 ? 'featured' : ''}`;
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        
        const imageHtml = note.image 
            ? `<img src="${escapeHtml(note.image)}" alt="${escapeHtml(note.title)}" class="note-card-img" loading="lazy">`
            : `<div class="note-card-img-placeholder"></div>`;
        
        card.innerHTML = `
            ${imageHtml}
            <div class="note-card-content">
                <div class="note-card-meta">
                    <span class="note-date">${formatDate(note.date)}</span>
                    <span class="note-category">${escapeHtml(note.category || 'General')}</span>
                </div>
                <h3 class="note-title">${escapeHtml(note.title || 'Untitled')}</h3>
                <p class="note-excerpt">${escapeHtml(note.excerpt || '')}</p>
            </div>
        `;
        
        const goToNote = () => {
            const params = new URLSearchParams({ slug: note.slug, file: note.filename });
            window.location.href = `note.html?${params}`;
        };
        card.addEventListener('click', goToNote);
        card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goToNote(); } });
        grid.appendChild(card);
    });
}

function populateCategoryFilter() {
    const filter = document.getElementById('categoryFilter');
    if (!filter) return;
    const categories = ['all', ...new Set(allNotes.map(n => n.category).filter(Boolean))].sort();
    filter.innerHTML = '';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat === 'all' ? 'All Categories' : cat;
        filter.appendChild(option);
    });
}

function setupEventListeners() {
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    if (searchInput) searchInput.addEventListener('input', (e) => {
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => filterNotes(), 300);
    });
    if (categoryFilter) categoryFilter.addEventListener('change', filterNotes);
}

function filterNotes() {
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const selectedCategory = categoryFilter ? categoryFilter.value : 'all';
    
    const filtered = allNotes.filter(note => {
        const title = (note.title || '').toLowerCase();
        const excerpt = (note.excerpt || '').toLowerCase();
        const category = note.category || '';
        return (!searchTerm || title.includes(searchTerm) || excerpt.includes(searchTerm)) && (selectedCategory === 'all' || category === selectedCategory);
    });
    renderNotes(filtered);
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? dateString : date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
