(function() {
  'use strict';

  // Robust Frontmatter Parser
  function parseFrontmatter(text) {
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) return { body: text };
    const frontmatter = match[1];
    const body = text.slice(match[0].length).trim();
    const data = { body };

    frontmatter.split('\n').forEach(line => {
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

  // Clean Markdown to HTML Parser
  function formatBody(md) {
    if (!md) return '';
    let html = md;
    
    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>')
               .replace(/^## (.*$)/gim, '<h2>$1</h2>')
               .replace(/^# (.*$)/gim, '<h1>$1</h1>');

    // Bold & Italic
    html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
               .replace(/\*(.*?)\*/gim, '<em>$1</em>');

    // Links [text](url)
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2" target="_blank" rel="noopener">$1</a>');

    // Smart Paragraphs (prevents nesting <p> inside <h1>)
    html = html.split(/\n\n+/).map(block => {
      block = block.trim();
      if (!block) return '';
      if (block.startsWith('<h1>') || block.startsWith('<h2>') || block.startsWith('<h3>') || 
          block.startsWith('<ul>') || block.startsWith('<ol>') || block.startsWith('<blockquote>')) {
        return block;
      }
      return '<p>' + block.replace(/\n/g, '<br>') + '</p>';
    }).join('\n');

    return html;
  }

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

    // Fetch with cache-busting (?t=...)
    fetch(`content/notes/${slug}.md?t=${Date.now()}`)
      .then(res => res.ok ? res.text() : null)
      .then(text => {
        if (!text) {
          contentEl.innerHTML = '<p>Could not load this note. It may have been moved or deleted.</p>';
          return;
        }

        const meta = parseFrontmatter(text);

        if (meta.title && titleEl) titleEl.textContent = meta.title;

        if (meta.date && dateEl) {
          const d = new Date(meta.date);
          dateEl.textContent = isNaN(d) ? meta.date : d.toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
        }

        if (meta.category && catEl) {
          catEl.textContent = meta.category;
          catEl.className = 'stage-pill stage-budding'; // Keep your existing styling class
        }

        if (meta.body) {
          contentEl.innerHTML = formatBody(meta.body);
        }

        if (window.lucide) lucide.createIcons();
      })
      .catch(err => {
        console.error('Error loading note:', err);
        contentEl.innerHTML = '<p>Failed to load note. Please check your connection.</p>';
      });
  });
})();
