console.log("1. note.js started");

const RAW_URL = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";

document.addEventListener('DOMContentLoaded', function() {
    console.log("2. DOM loaded");
    
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');
    
    const titleEl = document.getElementById('note-title');
    const dateEl = document.getElementById('note-date');
    const contentEl = document.getElementById('note-content');

    console.log("3. Slug from URL:", slug);

    if (!slug) {
        if (contentEl) contentEl.innerHTML = "No note selected. <a href='notes.html'>Go back</a>.";
        return;
    }

    console.log("4. Fetching note:", slug);
    fetch(RAW_URL + 'notes/' + slug + '.md?t=' + Date.now())
        .then(response => {
            console.log("5. Response status:", response.status);
            if (!response.ok) throw new Error('Note not found (404)');
            return response.text();
        })
        .then(text => {
            console.log("6. Note downloaded. Length:", text.length);
            
            let title = slug;
            let date = '';
            let body = text;

            // Simple parsing
            if (text.includes('---')) {
                const parts = text.split('---');
                const meta = parts[1];
                const bodyPart = parts.slice(2).join('---');
                
                const titleMatch = meta.match(/title:\s*(.*)/i);
                const dateMatch = meta.match(/date:\s*(.*)/i);
                
                if (titleMatch) title = titleMatch[1].replace(/['"]/g, '').trim();
                if (dateMatch) date = dateMatch[1].replace(/['"]/g, '').trim();
                if (bodyPart) body = bodyPart.trim();
            }

            // Update HTML
            if (titleEl) titleEl.textContent = title;
            if (dateEl) dateEl.textContent = date;
            if (contentEl) {
                // Very simple formatting: replace newlines with <br>
                let formattedBody = body.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>');
                contentEl.innerHTML = '<p>' + formattedBody + '</p>';
            }
            console.log("7. Note rendered!");
        })
        .catch(error => {
            console.error("8. FINAL ERROR:", error);
            if (contentEl) contentEl.innerHTML = "Error loading note. Check console (F12).";
        });
});
