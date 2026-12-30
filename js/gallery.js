(function() {
  'use strict';
  
  document.addEventListener('DOMContentLoaded', function() {
    const grid = document.getElementById('galleryGrid');
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbCap = document.getElementById('lightbox-cap');
    const lbClose = document.getElementById('lightbox-close');

    if (!grid) return;

    fetch('content/gallery-manifest.json')
      .then(res => res.ok ? res.json() : null)
      .then(manifest => {
        if (!manifest || !manifest.items || !manifest.items.length) {
          grid.innerHTML = '<div class="loading-state">No photos found.</div>';
          return;
        }

        const fetchPromises = manifest.items.map(file =>
          fetch(`content/gallery/${file}`).then(res => res.ok ? res.text() : null)
        );

        Promise.all(fetchPromises).then(files => {
          const items = files.map(text => {
            if (!text) return null;
            const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
            if (!match) return null;
            const fm = match[1];
            const getVal = (key) => {
              const m = fm.match(new RegExp(key + ':\\s*["\']?([^"\'\\n]+)["\']?'));
              return m ? m[1].trim() : '';
            };
            return {
              title: getVal('title'),
              image: getVal('image'),
              category: getVal('category')
            };
          }).filter(n => n !== null && n.image);

          renderGallery(items);
        });
      })
      .catch(err => {
        console.error('Failed to load gallery:', err);
        grid.innerHTML = '<div class="loading-state">Failed to load gallery.</div>';
      });

    function renderGallery(items) {
      if (!items.length) {
        grid.innerHTML = '<div class="loading-state">No photos in this category.</div>';
        return;
      }
      let html = '';
      items.forEach(item => {
        html += `
          <figure class="polaroid gallery-item" data-src="${item.image}" data-title="${item.title || ''}">
            <img src="${item.image}" alt="${item.title || 'Photo'}" loading="lazy">
            <figcaption>${item.title || ''}</figcaption>
          </figure>
        `;
      });
      grid.innerHTML = html;
      bindLightbox();
    }

    function bindLightbox() {
      if (!lightbox || !lbImg || !lbCap || !lbClose) return;
      grid.querySelectorAll('.gallery-item').forEach(fig => {
        fig.addEventListener('click', (e) => {
          e.preventDefault();
          lbImg.src = fig.dataset.src;
          lbCap.textContent = fig.dataset.title;
          lightbox.classList.add('open');
          document.body.style.overflow = 'hidden';
        });
      });
      lbClose.addEventListener('click', closeLightbox);
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
      });
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
})();
