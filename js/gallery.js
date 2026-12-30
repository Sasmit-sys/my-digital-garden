(function() {
  'use strict';

  document.addEventListener('DOMContentLoaded', function() {
    const grid = document.getElementById('galleryGrid');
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
          const imgSrc = item.image || item.url || '';
          if (!imgSrc) return;
          html += `
            <figure class="polaroid gallery-item">
              <img src="${imgSrc}" alt="${item.title || 'Photo'}" loading="lazy">
              <figcaption>${item.title || ''}</figcaption>
            </figure>
          `;
        });
        grid.innerHTML = html;
        bindLightbox();
        if (window.lucide) lucide.createIcons();
      })
      .catch(err => {
        console.error('Failed to load gallery:', err);
        grid.innerHTML = '<div class="loading-state">Failed to load gallery.</div>';
      });

    function bindLightbox() {
      const lightbox = document.getElementById('lightbox');
      const lbImg = document.getElementById('lightbox-img');
      const lbCap = document.getElementById('lightbox-cap');
      const lbClose = document.getElementById('lightbox-close');
      if (!lightbox || !lbImg) return;

      grid.querySelectorAll('.gallery-item').forEach(fig => {
        fig.addEventListener('click', () => {
          const img = fig.querySelector('img');
          const cap = fig.querySelector('figcaption');
          if (img && img.src) {
            lbImg.src = img.src;
            lbCap.textContent = cap ? cap.textContent : '';
            lightbox.classList.add('open');
            document.body.style.overflow = 'hidden';
          }
        });
      });

      const close = () => {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
      };
      lbClose.addEventListener('click', close);
      lightbox.addEventListener('click', (e) => { if(e.target === lightbox) close(); });
    }
  });
})();
