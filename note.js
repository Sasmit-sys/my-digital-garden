var REPO_OWNER = 'Sasmit-sys';
var REPO_NAME = 'my-digital-garden';
var BRANCH = 'main';

var urlParams = new URLSearchParams(window.location.search);
var filename = urlParams.get('file');

document.addEventListener('DOMContentLoaded', function() {
    if (filename) {
        loadNote(filename);
    } else {
        document.getElementById('noteTitle').textContent = 'Note not found';
        document.getElementById('noteContent').textContent = 'No note file specified.';
    }
    initializeControls();
});

function loadNote(filename) {
    var url = 'https://raw.githubusercontent.com/' + REPO_OWNER + '/' + REPO_NAME + '/' + BRANCH + '/content/notes/' + filename;
    
    fetch(url)
        .then(function(response) {
            if (!response.ok) {
                throw new Error('HTTP error! status: ' + response.status);
            }
            return response.arrayBuffer();
        })
        .then(function(buffer) {
            var decoder = new TextDecoder('utf-8');
            var text = decoder.decode(buffer);
            
            var data = parseFrontmatter(text);
            
            var firstDash = text.indexOf('---');
            var secondDash = text.indexOf('---', firstDash + 3);
            
            var content = '';
            if (secondDash !== -1) {
                content = text.substring(secondDash + 3).trim();
            }
            
            document.getElementById('noteTitle').textContent = data.title || 'Untitled';
            document.getElementById('noteDate').textContent = formatDate(data.date);
            document.getElementById('noteCategory').textContent = data.category || 'Uncategorized';
            
            var htmlContent = markdownToHtml(content);
            document.getElementById('noteContent').innerHTML = htmlContent;
            
            document.title = (data.title || 'Note') + ' | Sasmit Adhikari';
        })
        .catch(function(error) {
            console.error('Error loading note:', error);
            document.getElementById('noteTitle').textContent = 'Error loading note';
            document.getElementById('noteContent').innerHTML = '<p>Could not load the note.</p><p><strong>Error:</strong> ' + error.message + '</p>';
        });
}

function parseFrontmatter(text) {
    var match = text.match(/^---\s*([\s\S]*?)\s*^---\s*/m);
    if (!match) {
        return {};
    }
    
    var frontmatter = match[1];
    var data = {};
    var lines = frontmatter.split('\n');
    
    var currentKey = null;
    var currentValue = [];
    var isMultiLine = false;
    
    for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        var colonIndex = line.indexOf(':');
        
        if (colonIndex > 0 && line.charAt(0) !== ' ' && line.charAt(0) !== '\t') {
            if (currentKey) {
                if (isMultiLine) {
                    data[currentKey] = currentValue.join('\n').trim();
                } else {
                    var value = currentValue.join(' ').trim();
                    if (value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') {
                        value = value.slice(1, -1);
                    }
                    data[currentKey] = value;
                }
            }
            
            currentKey = line.substring(0, colonIndex).trim();
            var valuePart = line.substring(colonIndex + 1).trim();
            
            if (valuePart === '|-' || valuePart === '|' || valuePart === '>') {
                isMultiLine = true;
                currentValue = [];
            } else if (valuePart === '[]') {
                data[currentKey] = [];
                currentKey = null;
                currentValue = [];
                isMultiLine = false;
            } else {
                isMultiLine = false;
                currentValue = [valuePart];
            }
        } else if (currentKey && isMultiLine) {
            currentValue.push(line);
        }
    }
    
    if (currentKey) {
        if (isMultiLine) {
            data[currentKey] = currentValue.join('\n').trim();
        } else {
            var value = currentValue.join(' ').trim();
            if (value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') {
                value = value.slice(1, -1);
            }
            data[currentKey] = value;
        }
    }
    
    return data;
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
    // Split by double newline (or newline + spaces + newline) to get paragraphs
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
