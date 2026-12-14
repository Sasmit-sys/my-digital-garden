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
        // TEMPORARY WORKAROUND: Load specific file to bypass GitHub API rate limit (403)
        // CHANGE 'first-photo.md' BELOW to the EXACT name of your file in the gallery folder
        const filename = 'first-photo.md'; 
        
        console.log('Loading specific gallery file:', filename);
        
        const contentResponse = await fetch(`https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/content/gallery/${filename}`);
        
        if (!contentResponse.ok) {
            throw new Error(`Could not fetch ${filename}. Status: ${contentResponse.status}`);
        }
        
        const buffer = await contentResponse.arrayBuffer();
        const decoder = new TextDecoder('utf-8');
        const text = decoder.decode(buffer);
        
        const data = parseFrontmatter(text);
        data.filename = filename;
        
        if (data.title) {
            allGalleryItems.push(data);
        }
        
        // Sort by date (newest first)
        allGalleryItems.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        renderGallery(allGalleryItems);
        
    } catch (error) {
        console.error('Error loading gallery:', error);
        document.getElementById('galleryGrid').innerHTML = `<p class="no-results">Could not load gallery. <br><small>Check console for details. Make sure the filename in gallery.js matches your file exactly.</small></p>`;
    }
}

function parseFrontmatter(text) {
    const match = text.match(/^---\s*([\s\S]*?)\s*^---\s*/m);
    if (!match) return {};
    
    const frontmatter = match[1];
    const data = {};
    const lines = frontmatter.split('\n');
    
    let currentKey = null;
    let currentValue = [];
    let isMultiLine = false;
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const colonIndex = line.indexOf(':');
        
        if (colonIndex > 0 && line.charAt(0) !== ' ' && line.charAt(0) !== '\t') {
            if (currentKey) {
                if (isMultiLine) {
                    data[currentKey] = currentValue.join('\n').trim();
                } else {
                    let value = currentValue.join(' ').trim();
                    if (value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') {
                        value = value.slice(1, -1);
                    }
                    data[currentKey] = value;
                }
            }
            
            currentKey = line.substring(0, colonIndex).trim();
            const valuePart = line.substring(colonIndex + 1).trim();
            
            if (valuePart === '|-' || valuePart === '|' || valuePart === '>') {
                isMultiLine = true;
                currentValue = [];
            } else if (valuePart === '[]') {
                data[currentKey] = [];
                currentKey = null;
                currentValue = [];
                isMultiLine = false;
            } else {
                isMultiLine = false;
                currentValue = [valuePart];
            }
        } else if (currentKey && isMultiLine) {
            currentValue.push(line);
        }
    }
    
    if (currentKey) {
        if (isMultiLine) {
            data[currentKey] = currentValue.join('\n').trim();
        } else {
            let value = currentValue.join(' ').trim();
            if (value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') {
                value = value.slice(1, -1);
            }
            data[currentKey] = value;
        }
    }
    
    return data;
}

function renderGallery(items) {
    const grid = document.getElementById('galleryGrid');
    grid.innerHTML = '';
    
    if (items.length === 0) {
        grid.innerHTML = '<p class="no-results">No items found.</p>';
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
            // Update active button
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Filter items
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
        // Simple YouTube embed conversion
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
