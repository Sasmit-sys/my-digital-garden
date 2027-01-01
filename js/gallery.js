(function() {
  'use strict';
  const GITHUB_RAW = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";
  console.log("✅ gallery.js loaded");

  function parseFrontmatter(text) {
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) return {};
    const data = {};
    match[1].split('\n').forEach(line => {
      const idx = line.indexOf(':');
      if (idx > -1) {
        let val = line.slice(idx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
        data[line.slice(0, idx).trim()] = val;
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

    fetch(GITHUB_RAW + 'gallery-manifest.json?t=' + Date.now())
      .then(res => res.ok ? res.json() : null)
      .then(async (manifest) => {
        if (!manifest || !manifest.items || !manifest.items.length) { grid.innerHTML = '<div class="loading-state">No photos yet.</div>'; return; }
        const fetchPromises = manifest.items.map(slug => fetch(GITHUB_RAW + 'gallery/' + encodeURIComponent(slug) + '.md?t=' + Date.now()).then(r => r.ok ? r.text() : null));
        const texts = await Promise.all(fetchPromises);
        let html = '';
        texts.forEach(text => {
          if (!text) return;
          const meta = parseFrontmatter(text);
          if (meta.image) {
            html += `<figure class="polaroid gallery-item" style="cursor:pointer;"><img src="${meta.image}" alt="${meta.title || 'Photo'}" loading="lazy"><figcaption>${meta.title || ''}</figcaption></figure>`;
          }
        });
        grid.innerHTML = html || '<div class="loading-state">No photos yet.</div>';
        bindLightbox();
        if (window.lucide) lucide.createIcons();
      })
      .catch(err => { console.error(err); grid.innerHTML = '<div class="loading-state">Failed to load gallery.</div>'; });

    function openLightbox(src, cap) { if(lbImg) lbImg.src = src; if(lbCap) lbCap.textContent = cap || ''; if(lightbox) lightbox.style.display = 'flex'; document.body.style.overflow = 'hidden'; }
    function closeLightbox() { if(lightbox) lightbox.style.display = 'none'; if(lbImg) lbImg.src = ''; document.body.style.overflow = ''; }
    function bindLightbox() {
      if (!lightbox) return;
      grid.querySelectorAll('.gallery-item').forEach(fig => {
        fig.addEventListener('click', () => { const img = fig.querySelector('img'); if (img) openLightbox(img.src, fig.querySelector('figcaption')?.textContent); });
      });
      if(lbClose) lbClose.addEventListener('click', (e) => { e.stopPropagation(); closeLightbox(); });
      lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    }
  });
})();
