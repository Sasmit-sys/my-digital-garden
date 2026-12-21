// ========================================
// GALLERY.JS (Individual Files Version)
// ========================================

const CONFIG = {
    REPO_OWNER: 'Sasmit-sys',
    REPO_NAME: 'my-digital-garden',
    BRANCH: 'main',
    GALLERY_FOLDER: '/content/gallery',
    LAZY_LOADING_THRESHOLD: '200px'
};

let allGalleryItems = [];
let filteredItems = [];
let currentLightboxIndex = -1;

document.addEventListener('DOMContentLoaded', () => {
    showLoadingState();
    loadGallery()
        .then(() => {
            setupFilters();
            setupLightbox();
            setupKeyboardNavigation();
            setupTouchSupport();
        })
        .catch(error => {
            console.error('Gallery initialization failed:', error);
            showErrorState('Failed to load gallery.');
        });
});

// ========================================
// DATA LOADING
// ========================================
async function loadGallery() {
    try {
        // Step 1: Get list of all gallery files
        const listUrl = `https://api.github.com/repos/${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}/contents${CONFIG.GALLERY_FOLDER}?ref=${CONFIG.BRANCH}`;
        const listResponse = await fetch(listUrl);
        
        if (!listResponse.ok) throw new Error(`HTTP ${listResponse.status}`);
        
        const files = await listResponse.json();
        const mdFiles = files.filter(f => f.name.endsWith('.md'));
        
        if (mdFiles.length === 0) {
            allGalleryItems = [];
            filteredItems = [];
            renderGallery([]);
            return;
        }
        
        // Step 2: Fetch each gallery item in parallel
        const itemPromises = mdFiles.map(async (file) => {
            try {
                const response = await fetch(file.download_url);
                if (!response.ok) return null;
                const text = await response.text();
                return parseGalleryFile(text, file.name);
            } catch (err) {
                console.warn(`Failed to load ${file.name}:`, err);
                return null;
            }
        });
        
        const items = await Promise.all(itemPromises);
        allGalleryItems = items.filter(i => i !== null);
        
        // Sort by date (newest first)
        allGalleryItems.sort((a, b) => {
            const dateA = new Date(a.date || 0).getTime();
            const dateB = new Date(b.date || 0).getTime();
            return dateB - dateA;
        });
        
        filteredItems = [...allGalleryItems];
        renderGallery(filteredItems);
        
    } catch (error) {
        console.error('Error loading gallery:', error);
        showErrorState('Could not load gallery.');
        throw error;
    }
}

function parseGalleryFile(text, filename) {
    const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/;
    const match = text.match(frontmatterRegex);
    
    if (!match) return null;
    
    const frontmatter = match[1];
    const data = {};
    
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
    
    data.slug = filename.replace('.md', '');
    return data;
}

// ========================================
// RENDERING
// ========================================
function showLoadingState() {
    const grid = document.getElementById('galleryGrid');
    if (grid) {
        grid.innerHTML = '<div class="loading-state"><div class="spinner"></div><p>Loading gallery...</p></div>';
    }
}

function showErrorState(message) {
    const grid = document.getElementById('galleryGrid');
    if (grid) {
        grid.innerHTML = `<p class="error-state">${message}</p>`;
    }
}

function renderGallery(items) {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    if (items.length === 0) {
        grid.innerHTML = '<p class="no-results">No items found.</p>';
        return;
    }
    
    items.forEach((item, index) => {
        const card = createGalleryCard(item, index);
        grid.appendChild(card);
    });
    
    setupLazyLoading();
}

function createGalleryCard(item, index) {
    const card = document.createElement('div');
    card.className = `gallery-card ${item.type || 'photo'}`;
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `View ${item.title || 'gallery item'}`);
    card.dataset.index = index;
    
    const isVideo = item.type === 'video';
    const thumbnailSrc = item.image || 'https://via.placeholder.com/400x300?text=No+Image';
    const title = escapeHtml(item.title || 'Untitled');
    const description = escapeHtml(item.description || '');
    
    card.innerHTML = `
        <div class="gallery-media ${isVideo ? 'video-thumbnail' : ''}">
            <img 
                data-src="${thumbnailSrc}" 
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect fill='%23f0f0f0' width='400' height='300'/%3E%3C/svg%3E"
                alt="${title}"
                class="lazy-image"
                loading="lazy"
            >
            ${isVideo ? '<span class="play-icon" aria-hidden="true">▶</span>' : ''}
        </div>
        <div class="gallery-info">
            <h3 class="gallery-title">${title}</h3>
            ${description ? `<p class="gallery-desc">${description}</p>` : ''}
        </div>
    `;
    
    card.addEventListener('click', () => openLightbox(index));
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openLightbox(index);
        }
    });
    
    return card;
}

function setupLazyLoading() {
    if (!('IntersectionObserver' in window)) {
        document.querySelectorAll('.lazy-image').forEach(img => {
            img.src = img.dataset.src;
        });
        return;
    }
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    }, { rootMargin: CONFIG.LAZY_LOADING_THRESHOLD });
    
    document.querySelectorAll('.lazy-image').forEach(img => {
        imageObserver.observe(img);
    });
}

// ========================================
// FILTERS
// ========================================
function setupFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filter = btn.getAttribute('data-filter');
            filteredItems = filter === 'all' 
                ? [...allGalleryItems] 
                : allGalleryItems.filter(item => item.type === filter);
            
            const grid = document.getElementById('galleryGrid');
            if (grid) {
                grid.style.opacity = '0';
                setTimeout(() => {
                    renderGallery(filteredItems);
                    grid.style.opacity = '1';
                }, 200);
            }
        });
    });
}

// ========================================
// LIGHTBOX
// ========================================
function setupLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;
    
    const closeBtn = lightbox.querySelector('.lightbox-close');
    
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });
}

function openLightbox(index) {
    if (index < 0 || index >= filteredItems.length) return;
    
    currentLightboxIndex = index;
    const item = filteredItems[index];
    
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxVideo = document.getElementById('lightbox-video');
    const caption = document.getElementById('lightbox-caption');
    
    if (!lightbox) return;
    
    caption.textContent = item.title + (item.description ? ' - ' + item.description : '');
    
    if (item.type === 'video' && item.video_url) {
        const videoUrl = parseVideoUrl(item.video_url);
        if (lightboxImg) lightboxImg.style.display = 'none';
        if (lightboxVideo) {
            lightboxVideo.style.display = 'block';
            lightboxVideo.src = videoUrl;
        }
    } else {
        if (lightboxVideo) {
            lightboxVideo.style.display = 'none';
            lightboxVideo.src = '';
        }
        if (lightboxImg) {
            lightboxImg.style.display = 'block';
            lightboxImg.src = item.image || '';
        }
    }
    
    lightbox.style.display = 'flex';
    lightbox.classList.add('active');
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lightboxVideo = document.getElementById('lightbox-video');
    
    if (!lightbox) return;
    
    lightbox.classList.remove('active');
    
    setTimeout(() => {
        lightbox.style.display = 'none';
        if (lightboxVideo) {
            lightboxVideo.pause();
            lightboxVideo.src = '';
        }
        currentLightboxIndex = -1;
    }, 300);
}

function navigateLightbox(direction) {
    if (currentLightboxIndex === -1) return;
    
    const newIndex = currentLightboxIndex + direction;
    
    if (newIndex >= 0 && newIndex < filteredItems.length) {
        const lightboxImg = document.getElementById('lightbox-img');
        const lightboxVideo = document.getElementById('lightbox-video');
        
        if (lightboxImg) lightboxImg.style.opacity = '0';
        if (lightboxVideo) lightboxVideo.style.opacity = '0';
        
        setTimeout(() => {
            openLightbox(newIndex);
            if (lightboxImg) lightboxImg.style.opacity = '1';
            if (lightboxVideo) lightboxVideo.style.opacity = '1';
        }, 150);
    }
}

function setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
        const lightbox = document.getElementById('lightbox');
        if (!lightbox || lightbox.style.display === 'none') return;
        
        switch (e.key) {
            case 'Escape': closeLightbox(); break;
            case 'ArrowLeft': e.preventDefault(); navigateLightbox(-1); break;
            case 'ArrowRight': e.preventDefault(); navigateLightbox(1); break;
        }
    });
}

function setupTouchSupport() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;
    
    let touchStartX = 0;
    let touchEndX = 0;
    
    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const swipeDistance = touchEndX - touchStartX;
        
        if (Math.abs(swipeDistance) < 50) return;
        
        if (swipeDistance > 0) navigateLightbox(-1);
        else navigateLightbox(1);
    }, { passive: true });
}

function parseVideoUrl(url) {
    if (!url) return '';
    
    const patterns = [
        /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
        /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
        /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
        /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/
    ];
    
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) {
            return `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0`;
        }
    }
    
    return url;
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
