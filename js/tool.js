(function() {
  'use strict';

  document.addEventListener('DOMContentLoaded', function() {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');
    const container = document.getElementById('tool-container');
    
    if (!slug || !container) {
      if(container) container.innerHTML = '<p>Please select a tool.</p>';
      return;
    }

    const filename = slug + '.md';
    const url = `https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/tools/${filename}`;

    container.innerHTML = '<div class="loading-state"><div class="spinner"></div>Loading tool...</div>';

    fetch(url)
      .then(res => res.ok ? res.text() : null)
      .then(text => {
        if (!text) {
          container.innerHTML = '<p>Tool not found.</p>';
          return;
        }

        // Parse Frontmatter
        const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
        let body = text;
        let meta = {};

        if (match) {
          body = text.substring(match[0].length).trim();
          const fm = match[1];
          const getVal = (key) => {
            const m = fm.match(new RegExp(key + ':\\s*["\']?([^"\'\\n]+)["\']?'));
            return m ? m[1].trim() : '';
          };
          meta.title = getVal('title');
          meta.css_content = getVal('css_content'); // If you store CSS in frontmatter
        }

        // Set Title if element exists
        const titleEl = document.getElementById('tool-title');
        if (titleEl && meta.title) titleEl.textContent = meta.title;

        // Inject CSS if present in frontmatter
        if (meta.css_content) {
          const style = document.createElement('style');
          style.textContent = meta.css_content;
          document.head.appendChild(style);
        }

        // Render Body (Simple Markdown to HTML conversion)
        let html = body
          .replace(/^### (.*$)/gim, '<h3>$1</h3>')
          .replace(/^## (.*$)/gim, '<h2>$1</h2>')
          .replace(/^# (.*$)/gim, '<h1>$1</h1>')
          .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
          .replace(/\*(.*)\*/gim, '<em>$1</em>')
          .replace(/\n\n/g, '</p><p>')
          .replace(/\n/g, '<br>');
        
        container.innerHTML = '<div class="prose"><p>' + html + '</p></div>';

        // Note: If your MD files have complex JS in frontmatter, we can add that next. 
        // For now, this renders the UI.
      })
      .catch(err => {
        console.error(err);
        container.innerHTML = '<p>Failed to load tool.</p>';
      });
  });
})();
