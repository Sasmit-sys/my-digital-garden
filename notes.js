// Configuration
const REPO_OWNER = 'Sasmit-sys';
const REPO_NAME = 'my-digital-garden';
const BRANCH = 'main';

// Global variables
let allNotes = [];
let allCategories = [];

// Initialize when page loads
document.addEventListener('DOMContentLoaded', async () => {
    await loadCategories();
    await loadNotes();
    setupEventListeners();
});

// Load categories from GitHub
async function loadCategories() {
    try {
        const response = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/content/categories?ref=${BRANCH}`);
        const files = await response.json();
        
        for (const file of files) {
            if (file.name.endsWith('.md')) {
                const contentResponse = await fetch(`https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/content/categories/${file.name}`);
                const buffer = await contentResponse.arrayBuffer();
                const decoder = new TextDecoder('utf-8');
                const text = decoder.decode(buffer);
                
                const category = parseFrontmatter(text);
                if (category.title) {
                    allCategories.push(category);
                }
            }
        }
        
        populateCategoryFilter();
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Load notes from GitHub
async function loadNotes() {
    try {
        const response = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/content/notes?ref=${BRANCH}`);
        const files = await response.json();
        
        for (const file of files) {
            if (file.name.endsWith('.md')) {
                const contentResponse = await fetch(`https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/content/notes/${file.name}`);
                const buffer = await contentResponse.arrayBuffer();
                const decoder = new TextDecoder('utf-8');
                const text = decoder.decode(buffer);
                
                const note = parseFrontmatter(text);
                note.filename = file.name;
                note.fullContent = text.split('---\n').slice(2).join('---\n').trim();
                
                if (note.title) {
                    allNotes.push(note);
                }
            }
        }
        
        // Sort notes by date (newest first)
        allNotes.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        renderNotes(allNotes);
    } catch (error) {
        console.error('Error loading notes:', error);
    }
}

// Parse markdown frontmatter
function parseFrontmatter(text) {
    const match = text.match(/---\n([\s\S]*?)\n---/);
    if (!match) return {};
    
    const frontmatter = match[1];
    const data = {};
    
    frontmatter.split('\n').forEach(line => {
        const colonIndex = line.indexOf(':');
        if (colonIndex > 0) {
            const key = line.substring(0, colonIndex).trim();
            let value = line.substring(colonIndex + 1).trim();
            
            // Remove quotes if present
            if (value.startsWith('"') && value.endsWith('"')) {
                value = value.slice(1, -1);
            }
            
            data[key] = value;
        }
    });
    
    return data;
}

// Populate category filter dropdown
function populateCategoryFilter() {
    const filter = document.getElementById('categoryFilter');
    
    allCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.title;
        option.textContent = category.title;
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
        
        card.addEventListener('click', () => {
            window.location.href = `note.html?file=${encodeURIComponent(note.filename)}`;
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
    
    searchInput.addEventListener('input', filterNotes);
    categoryFilter.addEventListener('change', filterNotes);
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
