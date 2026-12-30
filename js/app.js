/* ========================================
   AUTO-ROTATING CAROUSELS (Homepage)
   ======================================== */

// 1. Notes Carousel
async function initNotesCarousel() {
    const container = document.getElementById('notes-carousel');
    const dotsContainer = document.getElementById('notes-dots');
    if (!container) return;

    try {
        const response = await fetch('content/notes-manifest.json');
        if (!response.ok) throw new Error('Manifest not found');
        const notes = await response.json();
        
        // Get latest 5 notes
        const latestNotes = Array.isArray(notes) ? notes.slice(0, 5) : [];
        
        if (latestNotes.length === 0) {
            container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">No notes yet.</p>';
            return;
        }

        // Create carousel items
        container.innerHTML = latestNotes.map((note, index) => {
            const title = note.title || note.slug || 'Untitled';
            const excerpt = note.excerpt || note.description || 'Click to read more...';
            const date = note.date || '';
            const category = note.category || '';
            
            return `
                <a href="note.html?slug=${note.slug}" class="carousel-item ${index === 0 ? 'active' : ''} note-carousel-item">
                    <div class="note-carousel-title">${title}</div>
                    <div class="note-carousel-excerpt">${excerpt}</div>
                    <div class="note-carousel-meta">
                        ${date ? `<span>${date}</span>` : ''}
                        ${category ? `<span>• ${category}</span>` : ''}
                    </div>
                </a>
            `;
        }).join('');

        // Create dots
        dotsContainer.innerHTML = latestNotes.map((_, index) => `
            <button class="carousel-dot ${index === 0 ? 'active' : ''}" data-index="${index}"></button>
        `).join('');

        startCarousel(container, dotsContainer, latestNotes.length, 4000);

    } catch (error) {
        console.error('Error loading notes:', error);
        container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">Unable to load notes.</p>';
    }
}

// 2. Gallery Carousel
async function initGalleryCarousel() {
    const container = document.getElementById('gallery-carousel');
    const dotsContainer = document.getElementById('gallery-dots');
    if (!container) return;

    try {
        const response = await fetch('content/gallery-manifest.json');
        if (!response.ok) throw new Error('Manifest not found');
        const gallery = await response.json();
        
        const latestGallery = Array.isArray(gallery) ? gallery.slice(0, 5) : [];
        
        if (latestGallery.length === 0) {
            container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">No gallery items yet.</p>';
            return;
        }

        container.innerHTML = latestGallery.map((item, index) => {
            const title = item.title || item.slug || 'Untitled';
            const desc = item.description || item.caption || '';
            const image = item.image || item.thumbnail || item.cover || 'https://via.placeholder.com/400x250?text=No+Image';
            
            return `
                <a href="gallery.html" class="carousel-item ${index === 0 ? 'active' : ''} gallery-carousel-item">
                    <img src="${image}" alt="${title}" class="gallery-carousel-img" loading="lazy">
                    <div class="gallery-carousel-title">${title}</div>
                    ${desc ? `<div class="gallery-carousel-desc">${desc}</div>` : ''}
                </a>
            `;
        }).join('');

        dotsContainer.innerHTML = latestGallery.map((_, index) => `
            <button class="carousel-dot ${index === 0 ? 'active' : ''}" data-index="${index}"></button>
        `).join('');

        startCarousel(container, dotsContainer, latestGallery.length, 5000);

    } catch (error) {
        console.error('Error loading gallery:', error);
        container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">Unable to load gallery.</p>';
    }
}

// 3. Tools Carousel
function initToolsCarousel() {
    const container = document.getElementById('tools-carousel');
    const dotsContainer = document.getElementById('tools-dots');
    if (!container) return;

    // Check if tools.js is loaded
    if (typeof TOOLS_LIST === 'undefined' || typeof HTML_TOOLS_META === 'undefined') {
        console.error('tools.js not loaded');
        container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">Tools not available.</p>';
        return;
    }

    const featuredTools = TOOLS_LIST.slice(0, 5).map(filename => {
        const meta = HTML_TOOLS_META[filename] || {};
        return {
            filename,
            title: meta.title || filename.replace('.html', ''),
            icon: meta.icon || '🔧',
            description: meta.description || 'A useful tool'
        };
    });

    if (featuredTools.length === 0) {
        container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">No tools available.</p>';
        return;
    }

    container.innerHTML = featuredTools.map((tool, index) => `
        <a href="${tool.filename}" class="carousel-item ${index === 0 ? 'active' : ''} tool-carousel-item">
            <div class="tool-carousel-icon">${tool.icon}</div>
            <div class="tool-carousel-info">
                <div class="tool-carousel-title">${tool.title}</div>
                <div class="tool-carousel-desc">${tool.description}</div>
            </div>
        </a>
    `).join('');

    dotsContainer.innerHTML = featuredTools.map((_, index) => `
        <button class="carousel-dot ${index === 0 ? 'active' : ''}" data-index="${index}"></button>
    `).join('');

    startCarousel(container, dotsContainer, featuredTools.length, 4500);
}

// Universal carousel rotation function
function startCarousel(container, dotsContainer, itemCount, interval) {
    let currentIndex = 0;
    const items = container.querySelectorAll('.carousel-item');
    const dots = dotsContainer.querySelectorAll('.carousel-dot');

    function showItem(index) {
        items.forEach(item => item.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        items[index].classList.add('active');
        dots[index].classList.add('active');
    }

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            currentIndex = parseInt(dot.dataset.index);
            showItem(currentIndex);
        });
    });

    setInterval(() => {
        currentIndex = (currentIndex + 1) % itemCount;
        showItem(currentIndex);
    }, interval);
}

// Initialize all carousels
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('notes-carousel')) {
        initNotesCarousel();
        initGalleryCarousel();
        initToolsCarousel();
    }
});
