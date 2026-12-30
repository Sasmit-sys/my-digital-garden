(function() {
  'use strict';
  
  document.addEventListener('DOMContentLoaded', function() {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');
    const contentEl = document.getElementById('note-content');
    const titleEl = document.getElementById('note-title');
    const dateEl = document.getElementById('note-date');
    const catEl = document.getElementById('note-category');

    if (!slug || !contentEl) {
      if(contentEl) contentEl.innerHTML = '<p>Note not found.</p>';
      return;
    }

    fetch(`content/notes/${slug}.md`)
      .then(res => res.ok ? res.text() : null)
      .then(text => {
        if (!text) {
          contentEl.innerHTML = '<p>Could not load this note.</p>';
          return;
        }

        const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
        let body = text;
        let meta = {};

        if (match) {
          const fm = match[1];
          body = text.substring(match[0].length).trim();
          
          const getVal = (key) => {
            const m = fm.match(new RegExp(key + ':\\s*["\']?([^"\'\\n]+)["\']?'));
            return m ? m[1].trim() : '';
          };
          meta.title = getVal('title');
          meta.date = getVal('date');
          meta.category = getVal('category');
        }

        if (meta.title) titleEl.textContent = meta.title;
        if (meta.date) {
          const d = new Date(meta.date);
          dateEl.textContent = isNaN(d) ? meta.date : d.toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
        }
        if (meta.category) {
          catEl.textContent = meta.category;
          catEl.className = 'stage-pill stage-budding';
        }

        contentEl.innerHTML = formatBody(body);
        if (window.lucide) lucide.createIcons();
      })
      .catch(err => {
        console.error(err);
        contentEl.innerHTML = '<p>Failed to load note.</p>';
      });
  });

  function formatBody(md) {
    let html = md;
    
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>')
               .replace(/^## (.*$)/gim, '<h2>$1</h2>')
               .replace(/^# (.*$)/gim, '<h1>$1</h1>')
               .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
               .replace(/\*(.*)\*/gim, '<em>$1</em>')
               .replace(/\n\n/g, '</p><p>')
               .replace(/\n/g, '<br>');

    return '<p>' + html + '</p>';
  }
})();
