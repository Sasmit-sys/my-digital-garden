// ========================================
// NOTES.JS (Individual Files Version)
// ========================================

const CONFIG = {
    REPO_OWNER: 'Sasmit-sys',
    REPO_NAME: 'my-digital-garden',
    BRANCH: 'main',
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

// ========================================
// DATA LOADING (Using GitHub API)
// ========================================
async function loadNotes() {
    try {
        // Step 1: Get list of all note files from GitHub API
        const listUrl = `https://api.github.com/repos/${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}/contents${CONFIG.NOTES_FOLDER}?ref=${CONFIG.BRANCH}`;
        const listResponse = await fetch(listUrl);
        
        if (!listResponse.ok) throw new Error(`HTTP ${listResponse.status}`);
        
        const files = await listResponse.json();
        
        // Step 2: Filter only .md files
        const mdFiles = files.filter(f => f.name.endsWith('.md'));
        
        if (mdFiles.length === 0) {
            allNotes = [];
            renderNotes([]);
            return;
        }
        
        // Step 3: Fetch each note file in parallel
        const notePromises = mdFiles.map(async (file) => {
            try {
                const response = await fetch(file.download_url);
                if (!response.ok) return null;
                const text = await response.text();
                return parseNoteFile(text, file.name);
            } catch (err) {
                console.warn(`Failed to load ${file.name}:`, err);
                return null;
            }
        });
        
        const notes = await Promise.all(notePromises);
        allNotes = notes.filter(n => n !== null);
        
        // Step 4: Sort by date (newest first)
        allNotes.sort((a, b) => {
            const dateA = new Date(a.date || 0).getTime();
            const dateB = new Date(b.date || 0).getTime();
            return dateB - dateA;
        });
        
        populateCategoryFilter();
        renderNotes(allNotes);
        
    } catch (error) {
        console.error('Error loading notes:', error);
        showErrorState('Unable to load notes. Please check your connection.');
    }
}

// Parse a single note markdown file
function parseNoteFile(text, filename) {
    const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/;
    const match = text.match(frontmatterRegex);
    
    if (!match) return null;
    
    const frontmatter = match[1];
    const body = text.substring(match[0].length).trim();
    const data = { body };
    
    // Parse frontmatter
    frontmatter.split('\n').forEach(line => {
        const colonIndex = line.indexOf(':');
        if (colonIndex > 0) {
            const key = line.substring(0, colonIndex).trim();
            let value = line.substring(colonIndex + 1).trim();
            if ((value.startsWith('"') && value.endsWith('"')) || 
                (value.startsWith("'") && value.endsWith("'"))) {
                value = value.slice(1, -1);
            }
            data[key] = value;
        }
    });
    
    // Derive slug from filename
    data.slug = filename.replace('.md', '');
    
    return data;
}

// ========================================
// RENDERING
// ========================================
function showLoadingState() {
    const grid = document.getElementById('notesGrid');
    if (grid) {
        grid.innerHTML = '<div class="notes-loading"><div class="spinner"></div><p>Loading notes...</p></div>';
    }
}

function showErrorState(msg) {
    const grid = document.getElementById('notesGrid');
    if (grid) {
        grid.innerHTML = `<p class="no-results">${msg}</p>`;
    }
}

function renderNotes(notes) {
    const grid = document.getElementById('notesGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    if (notes.length === 0) {
        grid.innerHTML = '<p class="no-results">No notes found matching your search.</p>';
        return;
    }
    
    notes.forEach((note, index) => {
        const card = document.createElement('article');
        card.className = `note-card ${index === 0 ? 'featured' : ''}`;
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', `Read note: ${note.title}`);
        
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
            window.location.href = `note.html?slug=${encodeURIComponent(note.slug)}`;
        };
        
        card.addEventListener('click', goToNote);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                goToNote();
            }
        });
        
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

// ========================================
// FILTERING & SEARCH
// ========================================
function setupEventListeners() {
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchDebounceTimer);
            searchDebounceTimer = setTimeout(() => filterNotes(), 300);
        });
    }
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterNotes);
    }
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
        
        const matchesSearch = !searchTerm || title.includes(searchTerm) || excerpt.includes(searchTerm);
        const matchesCategory = selectedCategory === 'all' || category === selectedCategory;
        
        return matchesSearch && matchesCategory;
    });
    
    renderNotes(filtered);
}

// ========================================
// UTILITIES
// ========================================
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
