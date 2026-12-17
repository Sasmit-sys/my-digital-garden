var urlParams = new URLSearchParams(window.location.search);
var slug = urlParams.get('slug');

document.addEventListener('DOMContentLoaded', function() {
    if (slug) {
        loadNote(slug);
    } else {
        var titleEl = document.getElementById('noteTitle');
        var contentEl = document.getElementById('noteContent');
        if (titleEl) titleEl.textContent = 'Note not found';
        if (contentEl) contentEl.textContent = 'No note specified.';
    }
    initializeControls();
});

function loadNote(slug) {
    var url = 'https://raw.githubusercontent.com/Sasmit-sys/my-digital-garden/main/content/notes.json?t=' + Date.now();
    
    fetch(url)
        .then(function(response) {
            if (!response.ok) {
                throw new Error('HTTP error! status: ' + response.status);
            }
            return response.json();
        })
        .then(function(data) {
            // SMART DETECTION: Handle whatever format Sveltia CMS produces
            var notesArray = [];
            if (Array.isArray(data)) {
                if (data.length > 0 && data[0].notes) {
                    notesArray = data[0].notes;
                } else if (data.length > 0 && data[0].slug) {
                    notesArray = data;
                }
            } else if (data && data.notes) {
                notesArray = data.notes;
            }
            
            // Find the specific note by its slug
            var note = notesArray.find(function(n) { return n.slug === slug; });
            
            if (!note) {
                throw new Error('Note not found in notes.json');
            }
            
            // Populate the page using the JSON data
            document.getElementById('noteTitle').textContent = note.title || 'Untitled';
            document.getElementById('noteDate').textContent = formatDate(note.date);
            document.getElementById('noteCategory').textContent = note.category || 'Uncategorized';
            
            // Convert the markdown body to HTML
            var htmlContent = markdownToHtml(note.body);
            document.getElementById('noteContent').innerHTML = htmlContent;
            
            document.title = (note.title || 'Note') + ' | Sasmit Adhikari';
        })
        .catch(function(error) {
            console.error('Error loading note:', error);
            document.getElementById('noteTitle').textContent = 'Error loading note';
            document.getElementById('noteContent').innerHTML = '<p>Could not load the note.</p><p><strong>Error:</strong> ' + error.message + '</p>';
        });
}

function markdownToHtml(markdown) {
    if (!markdown) {
        return '<p>No content found.</p>';
    }
    
    var html = markdown;
    
    // 1. Convert headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // 2. Convert bold and italic
    html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/gim, '<em>$1</em>');
    
    // 3. Handle paragraphs and line breaks perfectly
    var paragraphs = html.split(/\n\s*\n/);
    
    var result = [];
    for (var i = 0; i < paragraphs.length; i++) {
        var p = paragraphs[i].trim();
        if (!p) continue;
        
        // If it's already a header, don't wrap in <p>
        if (p.match(/^<h[1-3]>/)) {
            result.push(p);
        } else {
            // Split paragraph into lines, trim them, and join with <br>
            var lines = p.split('\n');
            var formattedLines = [];
            for (var j = 0; j < lines.length; j++) {
                var line = lines[j].trim();
                if (line) {
                    formattedLines.push(line);
                }
            }
            result.push('<p>' + formattedLines.join('<br>') + '</p>');
        }
    }
    
    return result.join('');
}

function formatDate(dateString) {
    if (!dateString) {
        return '';
    }
    var date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function initializeControls() {
    var contentElement = document.getElementById('noteContent');
    if (!contentElement) {
        return;
    }
    
    var currentFontSize = 1.15;
    
    var fontDecreaseBtn = document.getElementById('fontDecrease');
    var fontIncreaseBtn = document.getElementById('fontIncrease');
    
    if (fontDecreaseBtn) {
        fontDecreaseBtn.addEventListener('click', function() {
            if (currentFontSize > 0.9) {
                currentFontSize -= 0.1;
                contentElement.style.fontSize = currentFontSize + 'rem';
            }
        });
    }
    
    if (fontIncreaseBtn) {
        fontIncreaseBtn.addEventListener('click', function() {
            if (currentFontSize < 1.8) {
                currentFontSize += 0.1;
                contentElement.style.fontSize = currentFontSize + 'rem';
            }
        });
    }
    
    var readingModeBtn = document.getElementById('readingModeToggle');
    var isReadingMode = false;
    
    if (readingModeBtn) {
        readingModeBtn.addEventListener('click', function() {
            isReadingMode = !isReadingMode;
            if (isReadingMode) {
                document.body.classList.add('reading-mode-active');
                readingModeBtn.textContent = '✕ Exit Reading Mode';
            } else {
                document.body.classList.remove('reading-mode-active');
                readingModeBtn.textContent = '📖 Reading Mode';
            }
        });
    }
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && isReadingMode) {
            isReadingMode = false;
            document.body.classList.remove('reading-mode-active');
            if (readingModeBtn) {
                readingModeBtn.textContent = '📖 Reading Mode';
            }
        }
    });
    
    document.addEventListener('contextmenu', function(e) {
        if (e.target.closest('.note-article-content')) {
            e.preventDefault();
        }
    });
    
    document.addEventListener('copy', function(e) {
        if (e.target.closest('.note-article-content')) {
            e.preventDefault();
        }
    });
}
