// ========================================
// NOTES.JS (Production-Ready)
// ========================================
// Handles loading, filtering, and rendering the notes list.

const CONFIG = {
    REPO_OWNER: 'Sasmit-sys',
    REPO_NAME: 'my-digital-garden',
    BRANCH: 'main',
    NOTES_JSON_PATH: '/content/notes.json'
};

let allNotes = [];
let searchDebounceTimer;

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    showLoadingState();
    loadNotes()
        .then(() => setupEventListeners())
        .catch(err => console.error('Notes init failed:', err));
});

// ========================================
// DATA LOADING
// ========================================
async function loadNotes() {
    const url = `https://raw.githubusercontent.com/${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}/${CONFIG.BRANCH}${CONFIG.NOTES_JSON_PATH}?t=${Date.now()}`;
    
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const data = await response.json();
        allNotes = parseNotesData(data);
        
        // Sort by date (newest first), handle invalid dates gracefully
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

// Robust parser for Sveltia CMS and standard JSON structures
function parseNotesData(data) {
    let extracted = [];
    
    if (Array.isArray(data)) {
        data.forEach(item => {
            // Sveltia list widget structure: [{ notes: [...] }, { notes: [...] }]
            if (item.notes && Array.isArray(item.notes)) {
                extracted = extracted.concat(item.notes);
            } 
            // Standard flat array: [{ title: '...', slug: '...' }]
            else if (item.slug) {
                extracted.push(item);
            }
        });
    } 
    // Object with notes key: { notes: [...] }
    else if (data && Array.isArray(data.notes)) {
        extracted = data.notes;
    }
    
    return extracted;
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
        // First note gets 'featured' class for special styling
        card.className = `note-card ${index === 0 ? 'featured' : ''}`;
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', `Read note: ${note.title}`);
        
        // Image handling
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
        
        // Navigation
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
    
    // Get unique categories, sort them alphabetically
    const categories = ['all', ...new Set(allNotes.map(n => n.category).filter(Boolean))].sort();
    
    // Clear existing options (except the first one if it's hardcoded)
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
        // Debounce search for better performance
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
    if (isNaN(date.getTime())) return dateString; // Fallback if invalid
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
