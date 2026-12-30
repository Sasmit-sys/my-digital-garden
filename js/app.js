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
        const notes = await response.json();
        
        // Get latest 5 notes
        const latestNotes = notes.slice(0, 5);
        
        if (latestNotes.length === 0) {
            container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">No notes yet.</p>';
            return;
        }

        // Create carousel items
        container.innerHTML = latestNotes.map((note, index) => `
            <a href="note.html?slug=${note.slug}" class="carousel-item ${index === 0 ? 'active' : ''} note-carousel-item">
                <div class="note-carousel-title">${note.title}</div>
                <div class="note-carousel-excerpt">${note.excerpt || 'Click to read more...'}</div>
                <div class="note-carousel-meta">
                    <span>${note.date}</span>
                    ${note.category ? `<span>• ${note.category}</span>` : ''}
                </div>
            </a>
        `).join('');

        // Create dots
        dotsContainer.innerHTML = latestNotes.map((_, index) => `
            <button class="carousel-dot ${index === 0 ? 'active' : ''}" data-index="${index}"></button>
        `).join('');

        // Auto-rotate
        let currentIndex = 0;
        const items = container.querySelectorAll('.carousel-item');
        const dots = dotsContainer.querySelectorAll('.carousel-dot');

        function showNote(index) {
            items.forEach(item => item.classList.remove('active'));
            dots.forEach(dot => dot.classList.remove('active'));
            items[index].classList.add('active');
            dots[index].classList.add('active');
        }

        // Dot click handlers
        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                currentIndex = parseInt(dot.dataset.index);
                showNote(currentIndex);
            });
        });

        // Auto-rotate every 4 seconds
        setInterval(() => {
            currentIndex = (currentIndex + 1) % latestNotes.length;
            showNote(currentIndex);
        }, 4000);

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
        const gallery = await response.json();
        
        // Get latest 5 gallery items
        const latestGallery = gallery.slice(0, 5);
        
        if (latestGallery.length === 0) {
            container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">No gallery items yet.</p>';
            return;
        }

        // Create carousel items
        container.innerHTML = latestGallery.map((item, index) => `
            <a href="gallery.html#${item.slug}" class="carousel-item ${index === 0 ? 'active' : ''} gallery-carousel-item">
                <img src="${item.image}" alt="${item.title}" class="gallery-carousel-img" loading="lazy">
                <div class="gallery-carousel-title">${item.title}</div>
                <div class="gallery-carousel-desc">${item.description || ''}</div>
            </a>
        `).join('');

        // Create dots
        dotsContainer.innerHTML = latestGallery.map((_, index) => `
            <button class="carousel-dot ${index === 0 ? 'active' : ''}" data-index="${index}"></button>
        `).join('');

        // Auto-rotate
        let currentIndex = 0;
        const items = container.querySelectorAll('.carousel-item');
        const dots = dotsContainer.querySelectorAll('.carousel-dot');

        function showGallery(index) {
            items.forEach(item => item.classList.remove('active'));
            dots.forEach(dot => dot.classList.remove('active'));
            items[index].classList.add('active');
            dots[index].classList.add('active');
        }

        // Dot click handlers
        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                currentIndex = parseInt(dot.dataset.index);
                showGallery(currentIndex);
            });
        });

        // Auto-rotate every 5 seconds
        setInterval(() => {
            currentIndex = (currentIndex + 1) % latestGallery.length;
            showGallery(currentIndex);
        }, 5000);

    } catch (error) {
        console.error('Error loading gallery:', error);
        container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">Unable to load gallery.</p>';
    }
}

// 3. Tools Carousel
function initToolsCarousel() {
    const container = document.getElementById('tools-carousel');
    const dotsContainer = document.getElementById('tools-dots');
    if (!container || typeof TOOLS_LIST === 'undefined') return;

    // Get first 5 tools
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

    // Create carousel items
    container.innerHTML = featuredTools.map((tool, index) => `
        <a href="${tool.filename}" class="carousel-item ${index === 0 ? 'active' : ''} tool-carousel-item">
            <div class="tool-carousel-icon">${tool.icon}</div>
            <div class="tool-carousel-info">
                <div class="tool-carousel-title">${tool.title}</div>
                <div class="tool-carousel-desc">${tool.description}</div>
            </div>
        </a>
    `).join('');

    // Create dots
    dotsContainer.innerHTML = featuredTools.map((_, index) => `
        <button class="carousel-dot ${index === 0 ? 'active' : ''}" data-index="${index}"></button>
    `).join('');

    // Auto-rotate
    let currentIndex = 0;
    const items = container.querySelectorAll('.carousel-item');
    const dots = dotsContainer.querySelectorAll('.carousel-dot');

    function showTool(index) {
        items.forEach(item => item.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        items[index].classList.add('active');
        dots[index].classList.add('active');
    }

    // Dot click handlers
    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            currentIndex = parseInt(dot.dataset.index);
            showTool(currentIndex);
        });
    });

    // Auto-rotate every 4.5 seconds
    setInterval(() => {
        currentIndex = (currentIndex + 1) % featuredTools.length;
        showTool(currentIndex);
    }, 4500);
}

// Initialize all carousels when page loads
if (document.getElementById('notes-carousel')) {
    initNotesCarousel();
    initGalleryCarousel();
    initToolsCarousel();
}
