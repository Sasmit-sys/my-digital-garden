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
          // Ensure we use the correct image property
          const imgSrc = item.image || item.url || '';
          html += `
            <figure class="polaroid gallery-item" data-src="${imgSrc}" data-title="${item.title || ''}">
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
        fig.addEventListener('click', (e) => {
          e.preventDefault();
          const src = fig.getAttribute('data-src');
          const title = fig.getAttribute('data-title');
          if (src) {
            lbImg.src = src;
            lbCap.textContent = title;
            lightbox.classList.add('open');
            document.body.style.overflow = 'hidden'; // Stop background scrolling
          }
        });
      });

      const closeLightbox = () => {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
        setTimeout(() => { lbImg.src = ''; }, 300);
      };

      if (lbClose) lbClose.addEventListener('click', closeLightbox);
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target === lightbox.querySelector('div')) closeLightbox();
      });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
    }
  });
})();
