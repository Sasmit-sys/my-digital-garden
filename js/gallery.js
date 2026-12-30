(function() {
  'use strict';

  document.addEventListener('DOMContentLoaded', function() {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;

    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbCap = document.getElementById('lightbox-cap');
    const lbClose = document.getElementById('lightbox-close');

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
          html += '<figure class="polaroid gallery-item">' +
                  '<img src="' + imgSrc + '" alt="' + (item.title || 'Photo') + '" loading="lazy">' +
                  '<figcaption>' + (item.title || '') + '</figcaption>' +
                  '</figure>';
        });
        grid.innerHTML = html;
        bindLightbox();
        if (window.lucide) lucide.createIcons();
      })
      .catch(err => {
        console.error('Failed to load gallery:', err);
        grid.innerHTML = '<div class="loading-state">Failed to load gallery.</div>';
      });

    function openLightbox(src, cap) {
      lbImg.src = src;
      lbCap.textContent = cap || '';
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
      setTimeout(() => { lbImg.src = ''; }, 300);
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
      window.addEventListener('popstate', () => { if (lightbox.classList.contains('open')) closeLightbox(); });
    }
  });
})();
