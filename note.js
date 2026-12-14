// Configuration
const REPO_OWNER = 'Sasmit-sys';
const REPO_NAME = 'my-digital-garden';
const BRANCH = 'main';

// Get the filename from URL parameter
const urlParams = new URLSearchParams(window.location.search);
const filename = urlParams.get('file');

// Load the note when page loads
document.addEventListener('DOMContentLoaded', async () => {
    if (filename) {
        await loadNote(filename);
    } else {
        document.getElementById('noteTitle').textContent = 'Note not found';
        document.getElementById('noteContent').textContent = 'No note file specified.';
    }
});

// Load and display the note
async function loadNote(filename) {
    try {
        console.log('Attempting to load note:', filename);
        
        const response = await fetch(`https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/content/notes/${filename}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // Handle UTF-8 encoding for Nepali text
        const buffer = await response.arrayBuffer();
        const decoder = new TextDecoder('utf-8');
        const text = decoder.decode(buffer);
        
        // 1. Parse frontmatter
        const data = parseFrontmatter(text);
        
        // 2. Extract content (Everything after the SECOND '---')
        const firstDash = text.indexOf('---');
        const secondDash = text.indexOf('---', firstDash + 3);
        
        let content = '';
        if (secondDash !== -1) {
            content = text.substring(secondDash + 3).trim();
        } else {
            content = text; // Fallback if no frontmatter exists
        }
        
        // Update the page
        document.getElementById('noteTitle').textContent = data.title || 'Untitled';
        document.getElementById('noteDate').textContent = formatDate(data.date);
        document.getElementById('noteCategory').textContent = data.category || 'Uncategorized';
        
        // 3. Convert markdown to HTML
        const htmlContent = markdownToHtml(content);
        document.getElementById('noteContent').innerHTML = htmlContent;
        
        // Update page title
        document.title = `${data.title || 'Note'} | Sasmit Adhikari`;
        
    } catch (error) {
        console.error('Error loading note:', error);
        document.getElementById('noteTitle').textContent = 'Error loading note';
        document.getElementById('noteContent').innerHTML = `<p>Could not load the note.</p><p><strong>Filename:</strong> ${filename}</p>`;
    }
}

// Robust frontmatter parser
function parseFrontmatter(text) {
    const match = text.match(/^---\s*([\s\S]*?)\s*^---\s*/m);
    if (!match) return {};
    
    const frontmatter = match[1];
    const data = {};
    const lines = frontmatter.split('\n');
    
    let currentKey = null;
    let currentValue = [];
    let isMultiLine = false;
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const colonIndex = line.indexOf(':');
        
        if (colonIndex > 0 && !line.startsWith(' ') && !line.startsWith('\t')) {
            if (currentKey) {
                if (isMultiLine) {
                    data[currentKey] = currentValue.join('\n').trim();
                } else {
                    let value = currentValue.join(' ').trim();
                    if (value.startsWith('"') && value.endsWith('"')) {
                        value = value.slice(1, -1);
                    }
                    data[currentKey] = value;
                }
            }
            
            currentKey = line.substring(0, colonIndex).trim();
            const valuePart = line.substring(colonIndex + 1).trim();
            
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
            let value = currentValue.join(' ').trim();
            if (value.startsWith('"') && value.endsWith('"')) {
                value = value.slice(1, -1);
            }
            data[currentKey] = value;
        }
    }
    
    return data;
}

// Improved markdown to HTML converter (handles single line breaks)
function markdownToHtml(markdown) {
    if (!markdown) return '<p>No content found.</p>';
    
    let html = markdown;
    
    // Convert headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Convert bold and italic
    html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/gim, '<em>$1</em>');
    
    // Split by double newline for paragraphs
    const paragraphs = html.split(/\n\n+/);
    
    html = paragraphs.map(p => {
        p = p.trim();
        if (!p) return '';
        
        // Don't wrap headers in <p> tags
        if (p.startsWith('<h1>') || p.startsWith('<h2>') || p.startsWith('<h3>')) {
            return p;
        }
        
        // Replace single newlines with <br> inside paragraphs (great for Nepali poetry/lyrics)
        p = p.replace(/\n/g, '<br>');
        
        return `<p>${p}</p>`;
    }).join('\n');
    
    return html;
}

// Format date
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

// ========================================
// NOTE OPTIMIZATION LOGIC
// ========================================

// 1. Font Size Control
let currentFontSize = 1.15; // Matches default CSS
const contentElement = document.getElementById('noteContent');

document.getElementById('fontDecrease').addEventListener('click', () => {
    if (currentFontSize > 0.9) {
        currentFontSize -= 0.1;
        contentElement.style.fontSize = `${currentFontSize}rem`;
    }
});

document.getElementById('fontIncrease').addEventListener('click', () => {
    if (currentFontSize < 1.8) {
        currentFontSize += 0.1;
        contentElement.style.fontSize = `${currentFontSize}rem`;
    }
});

// 2. Reading Mode Toggle
const readingModeBtn = document.getElementById('readingModeToggle');
let isReadingMode = false;

function toggleReadingMode() {
    isReadingMode = !isReadingMode;
    if (isReadingMode) {
        document.body.classList.add('reading-mode-active');
        readingModeBtn.textContent = '✕ Exit Reading Mode';
    } else {
        document.body.classList.remove('reading-mode-active');
        readingModeBtn.textContent = '📖 Reading Mode';
    }
}

readingModeBtn.addEventListener('click', toggleReadingMode);

// Exit reading mode on ESC key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isReadingMode) {
        toggleReadingMode();
    }
});

// Exit reading mode when clicking outside the article content
document.addEventListener('click', (e) => {
    if (isReadingMode && !e.target.closest('.note-article')) {
        toggleReadingMode();
    }
});

// 3. Copy Protection (Prevent Right-Click and Copy shortcut)
document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.note-article-content')) {
        e.preventDefault(); // Blocks right-click menu
    }
});

document.addEventListener('copy', (e) => {
    if (e.target.closest('.note-article-content')) {
        e.preventDefault(); // Blocks Ctrl+C / Cmd+C
    }
});
