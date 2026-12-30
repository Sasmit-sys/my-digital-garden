(function() {
  'use strict';
  
  document.addEventListener('DOMContentLoaded', function() {
    const grid = document.getElementById('galleryGrid');
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbCap = document.getElementById('lightbox-cap');
    const lbClose = document.getElementById('lightbox-close');

    if (!grid) return;

    fetch('content/gallery.json')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (!data || !data.items || !data.items.length) {
          grid.innerHTML = '<div class="loading-state">No photos yet.</div>';
          return;
        }
        
        let html = '';
        data.items.forEach(item => {
          html += `
            <figure class="polaroid gallery-item" data-src="${item.image}" data-title="${item.title || ''}">
              <img src="${item.image}" alt="${item.title || 'Photo'}" loading="lazy">
              <figcaption>${item.title || ''}</figcaption>
            </figure>
          `;
        });
        grid.innerHTML = html;

        // Lightbox Logic
        if (lightbox && lbImg && lbCap && lbClose) {
          grid.querySelectorAll('.gallery-item').forEach(fig => {
            fig.addEventListener('click', () => {
              lbImg.src = fig.dataset.src;
              lbCap.textContent = fig.dataset.title;
              lightbox.classList.add('open');
            });
          });
          lbClose.addEventListener('click', () => lightbox.classList.remove('open'));
          lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) lightbox.classList.remove('open');
          });
        }
        
        if (window.lucide) lucide.createIcons();
      })
      .catch(err => {
        console.error('Failed to load gallery:', err);
        grid.innerHTML = '<div class="loading-state">Failed to load gallery.</div>';
      });
  });
})();
