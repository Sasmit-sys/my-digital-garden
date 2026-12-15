const REPO_OWNER = 'Sasmit-sys';
const REPO_NAME = 'my-digital-garden';
const BRANCH = 'main';

let allGalleryItems = [];

document.addEventListener('DOMContentLoaded', async () => {
    await loadGallery();
    setupFilters();
    setupLightbox();
});

async function loadGallery() {
    try {
        // Fetch the single gallery file (No API rate limits!)
        const response = await fetch(`https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/content/gallery.md`);
        const buffer = await response.arrayBuffer();
        const decoder = new TextDecoder('utf-8');
        const text = decoder.decode(buffer);
        
        // Parse the list of items
        allGalleryItems = parseGalleryList(text);
        
        // Sort by date (newest first)
        allGalleryItems.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        renderGallery(allGalleryItems);
    } catch (error) {
        console.error('Error loading gallery:', error);
        document.getElementById('galleryGrid').innerHTML = '<p class="no-results">Could not load gallery.</p>';
    }
}

// Specialized parser for the gallery list format
function parseGalleryList(text) {
    const match = text.match(/^---\s*([\s\S]*?)\s*^---\s*/m);
    if (!match) return [];
    
    const frontmatter = match[1];
    const items = [];
    let currentItem = null;
    
    const lines = frontmatter.split('\n');
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        // Check for new list item (starts with "- ")
        if (line.trim().startsWith('- ')) {
            if (currentItem) items.push(currentItem);
            currentItem = {};
            
            // Parse first property on the same line, e.g., "- title: My Photo"
            const firstProp = line.trim().substring(2).trim();
            const colonIdx = firstProp.indexOf(':');
            if (colonIdx > 0) {
                const key = firstProp.substring(0, colonIdx).trim();
                let val = firstProp.substring(colonIdx + 1).trim();
                currentItem[key] = cleanYamlValue(val);
            }
        } else if (currentItem && line.trim().length > 0 && !line.trim().startsWith('#')) {
            // Parse subsequent indented properties
            const trimmed = line.trim();
            const colonIdx = trimmed.indexOf(':');
            if (colonIdx > 0) {
                const key = trimmed.substring(0, colonIdx).trim();
                let val = trimmed.substring(colonIdx + 1).trim();
                currentItem[key] = cleanYamlValue(val);
            }
        }
    }
    if (currentItem) items.push(currentItem);
    return items;
}

function cleanYamlValue(val) {
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        return val.slice(1, -1);
    }
    return val;
}

function renderGallery(items) {
    const grid = document.getElementById('galleryGrid');
    grid.innerHTML = '';
    
    if (items.length === 0) {
        grid.innerHTML = '<p class="no-results">No items found. Add some in the Admin Panel!</p>';
        return;
    }
    
    items.forEach(item => {
        const card = document.createElement('div');
        card.className = `gallery-card ${item.type || 'photo'}`;
        
        const mediaHtml = item.type === 'video' 
            ? `<div class="gallery-media video-thumbnail"><span class="play-icon">▶</span><img src="${item.image || 'https://via.placeholder.com/400x300?text=Video'}" alt="${item.title}"></div>`
            : `<div class="gallery-media"><img src="${item.image || 'https://via.placeholder.com/400x300?text=No+Image'}" alt="${item.title}"></div>`;
        
        card.innerHTML = `
            ${mediaHtml}
            <div class="gallery-info">
                <h3 class="gallery-title">${item.title}</h3>
                <p class="gallery-desc">${item.description || ''}</p>
            </div>
        `;
        
        card.addEventListener('click', () => openLightbox(item));
        grid.appendChild(card);
    });
}

function setupFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filter = btn.getAttribute('data-filter');
            const filtered = filter === 'all' 
                ? allGalleryItems 
                : allGalleryItems.filter(item => item.type === filter);
            
            renderGallery(filtered);
        });
    });
}

function setupLightbox() {
    const lightbox = document.getElementById('lightbox');
    const closeBtn = document.querySelector('.lightbox-close');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxVideo = document.getElementById('lightbox-video');
    const caption = document.getElementById('lightbox-caption');
    
    closeBtn.addEventListener('click', () => {
        lightbox.style.display = 'none';
        lightboxVideo.pause();
    });
    
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            lightbox.style.display = 'none';
            lightboxVideo.pause();
        }
    });
}

function openLightbox(item) {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxVideo = document.getElementById('lightbox-video');
    const caption = document.getElementById('lightbox-caption');
    
    caption.textContent = item.title + (item.description ? ' - ' + item.description : '');
    
    if (item.type === 'video' && item.video_url) {
        let videoId = item.video_url.split('v=')[1];
        const ampersandPosition = videoId ? videoId.indexOf('&') : -1;
        if (ampersandPosition !== -1) {
            videoId = videoId.substring(0, ampersandPosition);
        }
        
        lightboxImg.style.display = 'none';
        lightboxVideo.style.display = 'block';
        lightboxVideo.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
    } else {
        lightboxVideo.style.display = 'none';
        lightboxVideo.src = '';
        lightboxImg.style.display = 'block';
        lightboxImg.src = item.image || '';
    }
    
    lightbox.style.display = 'flex';
}
