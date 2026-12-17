// ==========================================================================
// OPTIMIZED NOTES LOADER (Fast, Cached, Parallel Fetching)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    const notesGrid = document.getElementById('notesGrid');
    const searchInput = document.getElementById('searchInput');
    const categoryFilters = document.getElementById('categoryFilters');

    // 1. Show loading state immediately so the page doesn't feel broken
    notesGrid.innerHTML = '<p class="no-results" style="padding: 3rem;">Loading notes...</p>';

    // ⚠️ IMPORTANT: Add the paths to your markdown files here!
    // This is MUCH faster than trying to scan a folder dynamically.
    const noteFiles = [
        'content/notes/first-note.md',
        'content/notes/second-note.md',
        // Add more paths here as you create new notes
    ];

    async function loadNotes() {
        // 2. Check cache first for instant loading on return visits (5-minute cache)
        const cachedData = sessionStorage.getItem('notesData');
        const cacheTime = sessionStorage.getItem('notesCacheTime');
        const now = Date.now();

        if (cachedData && cacheTime && (now - cacheTime < 300000)) {
            renderNotes(JSON.parse(cachedData));
            return;
        }

        try {
            // 3. Fetch ALL notes in PARALLEL (Promise.all) instead of one-by-one
            const fetchPromises = noteFiles.map(async (filePath) => {
                try {
                    const response = await fetch(filePath + '?t=' + now); // Cache-bust
                    if (!response.ok) return null;
                    const text = await response.text();
                    return parseNote(text, filePath);
                } catch (err) {
                    console.warn(`Failed to load ${filePath}`, err);
                    return null;
                }
            });

            const results = await Promise.all(fetchPromises);
            
            // Filter out failed loads and sort by date (newest first)
            const validNotes = results.filter(note => note !== null)
                                      .sort((a, b) => new Date(b.date) - new Date(a.date));

            // 4. Save to session cache for instant future loads
            sessionStorage.setItem('notesData', JSON.stringify(validNotes));
            sessionStorage.setItem('notesCacheTime', now);

            renderNotes(validNotes);
        } catch (error) {
            console.error('Error loading notes:', error);
            notesGrid.innerHTML = '<p class="no-results">Failed to load notes. Please try again later.</p>';
        }
    }

    function parseNote(text, filePath) {
        const frontmatterMatch = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
        let metadata = { title: 'Untitled', date: '1970-01-01', category: 'General', excerpt: '' };
        let content = text;

        if (frontmatterMatch) {
            const frontmatter = frontmatterMatch[1];
            frontmatter.split('\n').forEach(line => {
                const cleanLine = line.trim();
                const colonIndex = cleanLine.indexOf(':');
                if (colonIndex > 0) {
                    const key = cleanLine.substring(0, colonIndex).trim().toLowerCase();
                    const value = cleanLine.substring(colonIndex + 1).trim().replace(/^["']|["']$/g, '');
                    metadata[key] = value;
                }
            });
            content = text.substring(frontmatterMatch[0].length).trim();
        }

        // Generate a clean excerpt (first 120 chars of actual text)
        const plainText = content.replace(/[#*`\[\]]/g, '').trim();
        metadata.excerpt = plainText.substring(0, 120) + (plainText.length > 120 ? '...' : '');
        
        // Create a clean slug from the filename for the link
        const slug = filePath.split('/').pop().replace('.md', '');
        metadata.slug = slug;

        return metadata;
    }

    function renderNotes(notes) {
        notesGrid.innerHTML = ''; // Clear loading spinner

        if (notes.length === 0) {
            notesGrid.innerHTML = '<p class="no-results">No notes found.</p>';
            return;
        }

        // Extract unique categories for filters
        const categories = ['All', ...new Set(notes.map(n => n.category).filter(Boolean))];
        renderCategoryFilters(categories);

        // Render cards
        notes.forEach(note => {
            const card = document.createElement('div');
            card.className = 'note-card';
            card.dataset.category = note.category || 'General';
            card.dataset.title = note.title.toLowerCase();
            card.dataset.excerpt = note.excerpt.toLowerCase();
            
            card.innerHTML = `
                <div class="note-content">
                    <div class="note-meta">
                        <span class="note-category">${note.category || 'General'}</span>
                        <span class="note-date">${note.date || 'Unknown Date'}</span>
                    </div>
                    <h3 class="note-title">${note.title}</h3>
                    <p class="note-excerpt">${note.excerpt}</p>
                    <a href="note.html?slug=${note.slug}" class="btn btn-secondary" style="margin-top: 1rem; width: 100%; text-align: center;">Read More →</a>
                </div>
            `;
            
            // Make the whole card clickable
            card.addEventListener('click', (e) => {
                if (e.target.tagName !== 'A') {
                    window.location.href = `note.html?slug=${note.slug}`;
                }
            });

            notesGrid.appendChild(card);
        });
    }

    function renderCategoryFilters(categories) {
        categoryFilters.innerHTML = '';
        categories.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = 'filter-btn' + (cat === 'All' ? ' active' : '');
            btn.textContent = cat;
            btn.style.cssText = "background: transparent; border: 1px solid var(--border); color: var(--text-secondary); padding: 0.6rem 1.5rem; border-radius: 50px; cursor: pointer; font-size: 0.95rem; transition: all 0.3s; margin: 0 0.25rem 0.5rem 0;";
            
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => {
                    b.classList.remove('active');
                    b.style.background = 'transparent';
                    b.style.color = 'var(--text-secondary)';
                });
                btn.classList.add('active');
                btn.style.background = 'var(--accent)';
                btn.style.color = 'var(--bg-primary)';
                btn.style.borderColor = 'var(--accent)';
                
                filterNotes(cat);
            });
            categoryFilters.appendChild(btn);
        });
        
        // Set initial active style
        const firstBtn = categoryFilters.querySelector('.filter-btn');
        if (firstBtn) {
            firstBtn.style.background = 'var(--accent)';
            firstBtn.style.color = 'var(--bg-primary)';
            firstBtn.style.borderColor = 'var(--accent)';
        }
    }

    function filterNotes(category) {
        const cards = document.querySelectorAll('.note-card');
        const searchTerm = searchInput.value.toLowerCase();

        cards.forEach(card => {
            const matchesCategory = category === 'All' || card.dataset.category === category;
            const matchesSearch = card.dataset.title.includes(searchTerm) || card.dataset.excerpt.includes(searchTerm);
            
            card.style.display = (matchesCategory && matchesSearch) ? 'flex' : 'none';
        });
    }

    // Debounced search (waits 300ms after you stop typing to prevent lag)
    let searchTimeout;
    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            const activeCategory = document.querySelector('.filter-btn.active')?.textContent || 'All';
            filterNotes(activeCategory);
        }, 300);
    });

    // Initialize
    loadNotes();
});
