(function() {
  'use strict';
  const GITHUB_RAW = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";
  console.log("✅ note.js loaded");

  function parseFrontmatter(text) {
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) return { body: text };
    const frontmatter = match[1];
    const body = text.slice(match[0].length).trim();
    const data = { body };
    frontmatter.split('\n').forEach(line => {
      const idx = line.indexOf(':');
      if (idx > -1) {
        let val = line.slice(idx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
        data[line.slice(0, idx).trim()] = val;
      }
    });
    return data;
  }

  function formatBody(md) {
    if (!md) return '<p>No content.</p>';
    let html = md;
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>')
               .replace(/^## (.*$)/gim, '<h2>$1</h2>')
               .replace(/^# (.*$)/gim, '<h1>$1</h1>')
               .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
               .replace(/\*(.*?)\*/gim, '<em>$1</em>')
               .replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2" target="_blank" rel="noopener">$1</a>')
               .replace(/\n\n/g, '</p><p>')
               .replace(/\n/g, '<br>');
    return '<p>' + html + '</p>';
  }

  document.addEventListener('DOMContentLoaded', function() {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');
    const contentEl = document.getElementById('note-content');
    const titleEl = document.getElementById('note-title');
    const dateEl = document.getElementById('note-date');
    const catEl = document.getElementById('note-category');

    console.log("🔍 Trying to load note with slug:", slug);

    if (!slug || !contentEl) {
      if(contentEl) contentEl.innerHTML = '<p>No note selected. Please go back to the <a href="notes.html">Notes list</a>.</p>';
      return;
    }

    const fileUrl = GITHUB_RAW + 'notes/' + encodeURIComponent(slug) + '.md?t=' + Date.now();
    console.log("📡 Fetching URL:", fileUrl);

    fetch(fileUrl)
      .then(res => {
        if (!res.ok) throw new Error('File not found (404)');
        return res.text();
      })
      .then(text => {
        console.log("✅ Note file downloaded successfully!");
        const meta = parseFrontmatter(text);

        if (meta.title && titleEl) titleEl.textContent = meta.title;
        if (meta.date && dateEl) {
          const d = new Date(meta.date);
          dateEl.textContent = isNaN(d) ? meta.date : d.toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
        }
        if (meta.category && catEl) {
          catEl.textContent = meta.category;
          catEl.className = 'stage-pill stage-budding';
        }
        if (meta.body) contentEl.innerHTML = formatBody(meta.body);
        if (window.lucide) lucide.createIcons();
      })
      .catch(err => {
        console.error('❌ Error loading note:', err);
        if (contentEl) contentEl.innerHTML = `<p>Failed to load note "<b>${slug}</b>". It might have been deleted or the name contains special characters.</p><p><a href="notes.html">← Back to Notes</a></p>`;
      });
  });
})();
