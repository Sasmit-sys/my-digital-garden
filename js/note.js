(function() {
  'use strict';
  console.log("✅ Note script starting...");
  const RAW = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');
    const contentDiv = document.getElementById('note-content');
    const titleDiv = document.getElementById('note-title');
    
    console.log("🔍 Looking for slug:", slug);

    if (!slug) {
      if (contentDiv) contentDiv.innerHTML = '<p>No note selected. <a href="notes.html">Go back</a>.</p>';
      return;
    }

    if (contentDiv) contentDiv.innerHTML = '<p>Loading note...</p>';

    fetch(RAW + 'notes/' + slug + '.md?t=' + Date.now())
      .then(r => {
        if (!r.ok) throw new Error('Note not found (404)');
        return r.text();
      })
      .then(text => {
        console.log("✅ Note downloaded!");
        const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
        let body = text;
        let title = slug;
        
        if (match) {
          body = text.slice(match[0].length).trim();
          const fm = match[1];
          const tMatch = fm.match(/title:\s*(.*)/i);
          if (tMatch) title = tMatch[1].replace(/['"]/g, '').trim();
        }

        if (titleDiv) titleDiv.textContent = title;
        if (contentDiv) {
          // Simple, safe formatting
          let html = body
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');
          contentDiv.innerHTML = '<p>' + html + '</p>';
        }
      })
      .catch(e => {
        console.error("❌ Error:", e);
        if (contentDiv) contentDiv.innerHTML = '<p>Error loading note: ' + e.message + '</p><p><a href="notes.html">Go back</a></p>';
      });
  });
})();
