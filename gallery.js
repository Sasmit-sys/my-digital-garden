// ========================================
// GALLERY.JS (Production-Ready)
// ========================================
// Advanced gallery with lazy loading, keyboard navigation,
// touch/swipe support, and enhanced lightbox features.

const CONFIG = {
    REPO_OWNER: 'Sasmit-sys',
    REPO_NAME: 'my-digital-garden',
    BRANCH: 'main',
    GALLERY_JSON_PATH: '/content/gallery.json',
    LAZY_LOADING_THRESHOLD: '200px',
    LIGHTBOX_ANIMATION_DURATION: 300
};

let allGalleryItems = [];
let currentLightboxIndex = -1;
let filteredItems = [];

// ========================================
// INITIALIZATION
// ========================================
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
            showErrorState('Failed to load gallery. Please try again later.');
        });
});

// ========================================
// DATA LOADING
// ========================================
async function loadGallery() {
    try {
        const url = `https://raw.githubusercontent.com/${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}/${CONFIG.BRANCH}${CONFIG.GALLERY_JSON_PATH}`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        // Handle both array and object formats
        allGalleryItems = Array.isArray(data) ? data : (data.items || []);
        
        // Validate and clean data
        allGalleryItems = allGalleryItems.filter(item => item && item.image);
        
        // Sort by date (newest first)
        allGalleryItems.sort((a, b) => {
            const dateA = new Date(a.date || 0);
            const dateB = new Date(b.date || 0);
            return dateB - dateA;
        });
        
        filteredItems = [...allGalleryItems];
        renderGallery(filteredItems);
        
    } catch (error) {
        console.error('Error loading gallery:', error);
        showErrorState('Could not load gallery. Please check your connection.');
        throw error;
    }
}

// ========================================
// RENDERING
// ========================================
function showLoadingState() {
    const grid = document.getElementById('galleryGrid');
    if (grid) {
        grid.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p>Loading gallery...</p>
            </div>
        `;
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
        grid.innerHTML = '<p class="no-results">No items found matching your filter.</p>';
        return;
    }
    
    items.forEach((item, index) => {
        const card = createGalleryCard(item, index);
        grid.appendChild(card);
    });
    
    // Setup lazy loading after rendering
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
    
    // Click handler
    card.addEventListener('click', () => openLightbox(index));
    
    // Keyboard handler (Enter or Space)
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openLightbox(index);
        }
    });
    
    return card;
}

// ========================================
// LAZY LOADING
// ========================================
function setupLazyLoading() {
    if (!('IntersectionObserver' in window)) {
        // Fallback for older browsers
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
    }, {
        rootMargin: CONFIG.LAZY_LOADING_THRESHOLD
    });
    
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
            // Update active state
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Filter items
            const filter = btn.getAttribute('data-filter');
            filteredItems = filter === 'all' 
                ? [...allGalleryItems] 
                : allGalleryItems.filter(item => item.type === filter);
            
            // Re-render with animation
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
    
    // Close button
    if (closeBtn) {
        closeBtn.addEventListener('click', closeLightbox);
    }
    
    // Click outside to close
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });
    
    // Prevent image click from closing
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxVideo = document.getElementById('lightbox-video');
    
    if (lightboxImg) {
        lightboxImg.addEventListener('click', (e) => e.stopPropagation());
    }
    if (lightboxVideo) {
        lightboxVideo.addEventListener('click', (e) => e.stopPropagation());
    }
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
    
    // Set caption
    const captionText = item.title || '';
    const descriptionText = item.description || '';
    caption.textContent = captionText + (descriptionText ? ' - ' + descriptionText : '');
    
    // Handle video vs image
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
    
    // Show lightbox with animation
    lightbox.style.display = 'flex';
    lightbox.classList.add('active');
    
    // Trap focus
    if (lightbox.contains(document.activeElement)) {
        const closeBtn = lightbox.querySelector('.lightbox-close');
        if (closeBtn) closeBtn.focus();
    }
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
    }, CONFIG.LIGHTBOX_ANIMATION_DURATION);
}

function navigateLightbox(direction) {
    if (currentLightboxIndex === -1) return;
    
    const newIndex = currentLightboxIndex + direction;
    
    if (newIndex >= 0 && newIndex < filteredItems.length) {
        // Add transition effect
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

// ========================================
// KEYBOARD NAVIGATION
// ========================================
function setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
        const lightbox = document.getElementById('lightbox');
        if (!lightbox || lightbox.style.display === 'none') return;
        
        switch (e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                navigateLightbox(-1);
                break;
            case 'ArrowRight':
                e.preventDefault();
                navigateLightbox(1);
                break;
        }
    });
}

// ========================================
// TOUCH/SWIPE SUPPORT
// ========================================
function setupTouchSupport() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;
    
    let touchStartX = 0;
    let touchEndX = 0;
    const minSwipeDistance = 50;
    
    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });
    
    function handleSwipe() {
        const swipeDistance = touchEndX - touchStartX;
        
        if (Math.abs(swipeDistance) < minSwipeDistance) return;
        
        if (swipeDistance > 0) {
            // Swipe right - go to previous
            navigateLightbox(-1);
        } else {
            // Swipe left - go to next
            navigateLightbox(1);
        }
    }
}

// ========================================
// UTILITIES
// ========================================
function parseVideoUrl(url) {
    if (!url) return '';
    
    let videoId = '';
    
    // Handle various YouTube URL formats
    const patterns = [
        /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
        /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
        /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
        /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
        /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/
    ];
    
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) {
            videoId = match[1];
            break;
        }
    }
    
    // Fallback: try to extract from v= parameter
    if (!videoId) {
        const vParam = url.split('v=')[1];
        if (vParam) {
            videoId = vParam.split('&')[0];
        }
    }
    
    return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0` : url;
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
