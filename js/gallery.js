(function() {
  'use strict';

  // Helper to extract data from Markdown files
  function parseFrontmatter(text) {
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) return {};
    const data = {};
    match[1].split('\n').forEach(line => {
      const colonIndex = line.indexOf(':');
      if (colonIndex > -1) {
        const key = line.slice(0, colonIndex).trim();
        let value = line.slice(colonIndex + 1).trim();
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }
        data[key] = value;
      }
    });
    return data;
  }

  document.addEventListener('DOMContentLoaded', function() {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;

    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbCap = document.getElementById('lightbox-cap');
    const lbClose = document.getElementById('lightbox-close');

    // 1. Fetch the Manifest
    fetch('https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/gallery-manifest.json...')
      .then(res => res.ok ? res.json() : null)
      .then(async (manifest) => {
        if (!manifest || !manifest.items || !manifest.items.length) {
          grid.innerHTML = '<div class="loading-state">No photos yet.</div>';
          return;
        }

        // 2. Fetch each individual Markdown file
        const fetchPromises = manifest.items.map(slug => 
          fetch(hˋttps://raw.githubusercontent.com/Sasmit−sys/my−digital−garden/main/content/gallery/{slug}.md...`)`

        const texts = await Promise.all(fetchPromises);
        
        let html = '';
        texts.forEach(text => {
          if (!text) return;
          const meta = parseFrontmatter(text);
          const imgSrc = meta.image || '';
          
          // Only render if there is an image
          if (imgSrc) {
            html += '<figure class="polaroid gallery-item" style="cursor:pointer;">' +
                    '<img src="' + imgSrc + '" alt="' + (meta.title || 'Photo') + '" loading="lazy">' +
                    '<figcaption>' + (meta.title || '') + '</figcaption>' +
                    '</figure>';
          }
        });

        grid.innerHTML = html || '<div class="loading-state">No photos yet.</div>';
        bindLightbox();
        if (window.lucide) lucide.createIcons();
      })
      .catch(err => {
        console.error('Failed to load gallery:', err);
        grid.innerHTML = '<div class="loading-state">Failed to load gallery.</div>';
      });

    // --- Lightbox Logic (Unchanged) ---
    function openLightbox(src, cap) {
      if (!lbImg || !lbCap || !lightbox) return;
      lbImg.src = src;
      lbCap.textContent = cap || '';
      lightbox.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      if (!lightbox || !lbImg) return;
      lightbox.style.display = 'none';
      lbImg.src = '';
      document.body.style.overflow = '';
    }

    function bindLightbox() {
      if (!lightbox || !lbImg || !lbClose) return;
      
      grid.querySelectorAll('.gallery-item').forEach(fig => {
        fig.addEventListener('click', () => {
          const img = fig.querySelector('img');
          const cap = fig.querySelector('figcaption');
          if (img && img.src) openLightbox(img.src, cap ? cap.textContent : '');
        });
      });

      lbClose.addEventListener('click', (e) => { e.stopPropagation(); closeLightbox(); });
      lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
    }
  });
})();
