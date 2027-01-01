console.log("1. notes.js started");

const RAW_URL = "https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/";

document.addEventListener('DOMContentLoaded', function() {
    console.log("2. DOM loaded");
    const grid = document.getElementById('notesGrid');
    
    if (!grid) {
        console.error("3. ERROR: Could not find #notesGrid in HTML!");
        return;
    }

    console.log("3. Fetching manifest...");
    fetch(RAW_URL + 'notes-manifest.json?t=' + Date.now())
        .then(response => {
            console.log("4. Manifest response:", response.status);
            if (!response.ok) throw new Error('Manifest failed');
            return response.json();
        })
        .then(data => {
            console.log("5. Manifest data:", data);
            const slugs = data.notes || [];
            if (slugs.length === 0) {
                grid.innerHTML = "No notes found.";
                return;
            }

            // Fetch all notes
            const promises = slugs.map(slug => 
                fetch(RAW_URL + 'notes/' + slug + '.md?t=' + Date.now())
                    .then(r => r.ok ? r.text() : '')
            );

            return Promise.all(promises).then(files => {
                console.log("6. Fetched files:", files.length);
                let html = '<div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px;">';
                
                files.forEach((text, index) => {
                    const slug = slugs[index];
                    let title = slug;
                    let date = '';
                    
                    // Simple parsing
                    if (text.includes('---')) {
                        const parts = text.split('---');
                        const meta = parts[1];
                        const titleMatch = meta.match(/title:\s*(.*)/i);
                        const dateMatch = meta.match(/date:\s*(.*)/i);
                        
                        if (titleMatch) title = titleMatch[1].replace(/['"]/g, '').trim();
                        if (dateMatch) date = dateMatch[1].replace(/['"]/g, '').trim();
                    }

                    html += `
                        <a href="note.html?slug=${slug}" style="border:1px solid #ccc; padding:20px; border-radius:8px; text-decoration:none; color:inherit; display:block; background:#fff;">
                            <h3 style="margin:0 0 10px 0;">${title}</h3>
                            <p style="margin:0; font-size:0.85rem; color:#666;">${date}</p>
                        </a>
                    `;
                });
                
                html += '</div>';
                grid.innerHTML = html;
                console.log("7. Notes rendered!");
            });
        })
        .catch(error => {
            console.error("8. FINAL ERROR:", error);
            grid.innerHTML = "Error loading notes. Check console (F12).";
        });
});
