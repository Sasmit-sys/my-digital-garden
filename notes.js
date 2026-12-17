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
        // 1. Fetch the single JSON file (Lightning fast, 1 request)
        const response = await fetch(`https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/content/notes.json?t=${Date.now()}`);
        
        if (!response.ok) {
            throw new Error('Failed to load notes.json');
        }

        const data = await response.json();
        
        // 2. SMART DETECTION: Handle whatever format Sveltia CMS produces
        let extractedNotes = [];
        
        if (Array.isArray(data)) {
            if (data.length > 0 && data[0].notes) {
                // Sveltia format: [{ "notes": [...] }]
                extractedNotes = data[0].notes;
            } else if (data.length > 0 && data[0].slug) {
                // Plain array format: [{ "slug": "...", ... }]
                extractedNotes = data;
            }
        } else if (data && data.notes) {
            // Standard object format: { "notes": [...] }
            extractedNotes = data.notes;
        }
        
        allNotes = extractedNotes;
        
        // 3. Sort notes by date (newest first)
        allNotes.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        renderNotes(allNotes);
        populateCategoryFilter();
        
    } catch (error) {
        console.error('Error loading notes:', error);
        document.getElementById('notesGrid').innerHTML = '<p class="no-results">Unable to load notes. Please check your config.</p>';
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
        grid.innerHTML = '<p class="no-results">No notes found.</p>';
        return;
    }
    
    notes.forEach((note, index) => {
        const card = document.createElement('article');
        card.className = `note-card ${index === 0 ? 'featured' : ''}`;
        
        const imageHtml = note.image 
            ? `<img src="${note.image}" alt="${note.title}" class="note-image">`
            : `<div class="note-image-placeholder"></div>`;
        
        card.innerHTML = `
            ${imageHtml}
            <div class="note-content">
                <div class="note-meta">
                    <span class="note-date">${formatDate(note.date)}</span>
                    <span class="note-category">${note.category || 'Uncategorized'}</span>
                </div>
                <h3 class="note-title">${note.title}</h3>
                <p class="note-excerpt">${note.excerpt || ''}</p>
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
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const selectedCategory = document.getElementById('categoryFilter').value;
    
    const filtered = allNotes.filter(note => {
        const matchesSearch = !searchTerm || 
            note.title.toLowerCase().includes(searchTerm) ||
            (note.excerpt && note.excerpt.toLowerCase().includes(searchTerm));
        
        const matchesCategory = selectedCategory === 'all' || 
            note.category === selectedCategory;
        
        return matchesSearch && matchesCategory;
    });
    
    renderNotes(filtered);
}
