// Configuration
const REPO_OWNER = 'Sasmit-sys';
const REPO_NAME = 'my-digital-garden';
const BRANCH = 'main';

// Global variables
let allNotes = [];

// Initialize when page loads
document.addEventListener('DOMContentLoaded', async () => {
    await loadNotes();
    setupEventListeners();
});

// Load notes from the single, fast JSON file
async function loadNotes() {
    try {
        const response = await fetch(`https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/content/notes.json?t=${Date.now()}`);
        
        if (!response.ok) {
            throw new Error('Failed to load notes.json');
        }

        const data = await response.json();
        
        // Handle Sveltia CMS list widget structure: [{ "notes": [...] }, { "notes": [...] }]
        let extractedNotes = [];
        
        if (Array.isArray(data)) {
            // Flatten: collect notes from ALL objects in the outer array
            data.forEach(item => {
                if (item.notes && Array.isArray(item.notes)) {
                    extractedNotes = extractedNotes.concat(item.notes);
                } else if (item.slug) {
                    extractedNotes.push(item);
                }
            });
        } else if (data && data.notes) {
            extractedNotes = data.notes;
        }
        
        allNotes = extractedNotes;
        
        // Sort notes by date (newest first)
        allNotes.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        renderNotes(allNotes);
        populateCategoryFilter();
        
    } catch (error) {
        console.error('Error loading notes:', error);
        document.getElementById('notesGrid').innerHTML = '<p class="no-results" style="text-align: center; grid-column: 1/-1; padding: 2rem; color: var(--text-secondary);">Unable to load notes. Please check your connection.</p>';
    }
}

// Populate category filter dropdown dynamically from the loaded notes
function populateCategoryFilter() {
    const filter = document.getElementById('categoryFilter');
    if (!filter) return;
    
    // Get unique categories from the notes
    const categories = ['all', ...new Set(allNotes.map(note => note.category).filter(Boolean))];
    
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat === 'all' ? 'All Categories' : cat;
        filter.appendChild(option);
    });
}

// Render notes grid
function renderNotes(notes) {
    const grid = document.getElementById('notesGrid');
    grid.innerHTML = '';
    
    if (notes.length === 0) {
        grid.innerHTML = '<p class="no-results" style="text-align: center; grid-column: 1/-1; padding: 2rem; color: var(--text-secondary);">No notes found matching your search.</p>';
        return;
    }
    
    notes.forEach((note, index) => {
        const card = document.createElement('article');
        card.className = `note-card ${index === 0 ? 'featured' : ''}`;
        card.style.cursor = 'pointer';
        card.style.background = 'var(--bg-secondary)';
        card.style.border = '1px solid var(--border)';
        card.style.borderRadius = '12px';
        card.style.overflow = 'hidden';
        card.style.transition = 'transform 0.2s, box-shadow 0.2s';
        
        card.onmouseenter = () => { card.style.transform = 'translateY(-4px)'; card.style.boxShadow = 'var(--shadow)'; };
        card.onmouseleave = () => { card.style.transform = 'translateY(0)'; card.style.boxShadow = 'none'; };
        
        const imageHtml = note.image 
            ? `<img src="${note.image}" alt="${note.title}" style="width: 100%; height: 200px; object-fit: cover;">`
            : `<div style="width: 100%; height: 200px; background: var(--bg-primary);"></div>`;
        
        card.innerHTML = `
            ${imageHtml}
            <div style="padding: 1.5rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                    <span style="font-size: 0.85rem; color: var(--text-secondary);">${formatDate(note.date)}</span>
                    <span style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: var(--accent); background: var(--accent-light, rgba(245,158,11,0.1)); padding: 0.25rem 0.5rem; border-radius: 4px;">${note.category || 'Uncategorized'}</span>
                </div>
                <h3 style="margin: 0 0 0.75rem 0; font-size: 1.25rem; font-weight: 700; color: var(--text-primary);">${note.title}</h3>
                <p style="margin: 0; color: var(--text-secondary); font-size: 0.95rem; line-height: 1.6;">${note.excerpt || ''}</p>
            </div>
        `;
        
        // Clicking the card goes to the note reader page
        card.addEventListener('click', () => {
            window.location.href = `note.html?slug=${encodeURIComponent(note.slug)}`;
        });
        
        grid.appendChild(card);
    });
}

// Format date
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Setup event listeners
function setupEventListeners() {
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    
    if (searchInput) searchInput.addEventListener('input', filterNotes);
    if (categoryFilter) categoryFilter.addEventListener('change', filterNotes);
}

// Filter notes based on search and category
function filterNotes() {
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    
    const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const selectedCategory = categoryFilter ? categoryFilter.value : 'all';
    
    const filtered = allNotes.filter(note => {
        const matchesSearch = !searchTerm || 
            (note.title && note.title.toLowerCase().includes(searchTerm)) ||
            (note.excerpt && note.excerpt.toLowerCase().includes(searchTerm));
        
        const matchesCategory = selectedCategory === 'all' || 
            note.category === selectedCategory;
        
        return matchesSearch && matchesCategory;
    });
    
    renderNotes(filtered);
}
