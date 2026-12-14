// Configuration
const REPO_OWNER = 'Sasmit-sys';
const REPO_NAME = 'my-digital-garden';
const BRANCH = 'main';

// Get the filename from URL parameter
const urlParams = new URLSearchParams(window.location.search);
const filename = urlParams.get('file');

console.log('=== NOTE.JS LOADED ===');
console.log('Filename from URL:', filename);

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', async () => {
    console.log('DOM ready, starting to load note...');
    
    // Load the note
    if (filename) {
        await loadNote(filename);
    } else {
        console.error('No filename in URL!');
        document.getElementById('noteTitle').textContent = 'Note not found';
        document.getElementById('noteContent').textContent = 'No note file specified in URL.';
    }
    
    // Initialize controls AFTER the note is loaded
    initializeControls();
});

// Load and display the note
async function loadNote(filename) {
    try {
        console.log('=== LOADING NOTE ===');
        console.log('Filename:', filename);
        
        const url = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/content/notes/${filename}`;
        console.log('Fetching from:', url);
        
        const response = await fetch(url);
        console.log('Response status:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // Handle UTF-8 encoding for Nepali text
        const buffer = await response.arrayBuffer();
        const decoder = new TextDecoder('utf-8');
        const text = decoder.decode(buffer);
        
        console.log('Raw text length:', text.length);
        console.log('First 200 chars:', text.substring(0, 200));
        
        // Parse frontmatter
        const data = parseFrontmatter(text);
        console.log('Parsed data:', data);
        
        // Extract content (everything after the second ---)
        const firstDash = text.indexOf('---');
        const secondDash = text.indexOf('---', firstDash + 3);
        
        console.log('First --- at position:', firstDash);
        console.log('Second --- at position:', secondDash);
        
        let content = '';
        if (secondDash !== -1) {
            content = text.substring(secondDash + 3).trim();
        } else {
            console.warn('Could not find second --- marker');
            content = text;
        }
        
        console.log('Content length:', content.length);
        console.log('Content preview:', content.substring(0, 200));
        
        // Update the page
        document.getElementById('noteTitle').textContent = data.title || 'Untitled';
        document.getElementById('noteDate').textContent = formatDate(data.date);
        document.getElementById('noteCategory').textContent = data.category || 'Uncategorized';
        
        // Convert markdown to HTML
        const htmlContent = markdownToHtml(content);
        console.log('HTML content length:', htmlContent.length);
        console.log('HTML preview:', htmlContent.substring(0, 200));
        
        document.getElementById('noteContent').innerHTML = htmlContent;
        
        // Update page title
        document.title = `${data.title || 'Note'} | Sasmit Adhikari`;
        
        console.log('=== NOTE LOADED SUCCESSFULLY ===');
        
    } catch (error) {
        console.error('=== ERROR LOADING NOTE ===');
        console.error('Error:', error);
        console.error('Stack:', error.stack);
        
        document.getElementById('noteTitle').textContent = 'Error loading note';
        document.getElementById('noteContent').innerHTML = `
            <p>Could not load the note.</p>
            <p><strong>Error:</strong> ${error.message}</p>
            <p><strong>Filename:</strong> ${filename}</p>
            <p>Check browser console (F12) for details.</p>
        `;
    }
}

// Robust frontmatter parser
function parseFrontmatter(text) {
    console.log('Parsing frontmatter...');
    
    const match = text.match(/^---\s*([\s\S]*?)\s*^---\s*/m);
    if (!match) {
        console.warn('No frontmatter found');
        return {};
    }
    
    const frontmatter = match[1];
    console.log('Frontmatter:', frontmatter.substring(0, 200));
    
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
    
    console.log('Parsed frontmatter data:', data);
    return data;
}

// Better markdown to HTML converter
function markdownToHtml(markdown) {
    console.log('Converting markdown to HTML...');
    
    if (!markdown) {
        console.warn('No markdown content');
        return '<p>No content found.</p>';
    }
    
    let html = markdown;
    
    // Convert headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Convert bold and italic
    html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/gim, '<em>$1</em>');
    
    // Split into blocks by double newlines (paragraph breaks)
    const blocks = html.split(/\n\n+/);
    
    html = blocks.map(block => {
        block = block.trim();
        if (!block) return '';
        
        // Don't wrap headers in <p> tags
        if (block.match(/^<h[1-3]>/)) {
            return block;
        }
        
        // Check if this block has single line breaks (like poetry/lyrics)
        const lines = block.split('\n');
        
        if (lines.length > 1) {
            // Multiple lines - join with <br> for line breaks
            const joinedLines = lines.map(line => line.trim()).filter(line => line).join('<br>');
            return `<p>${joinedLines}</p>`;
        } else {
            // Single line - just wrap in <p>
            return `<p>${block}</p>`;
        }
    }).join('\n\n');
    
    console.log('HTML conversion complete, length:', html.length);
    return html;
}

// Format date
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

// ========================================
// NOTE OPTIMIZATION CONTROLS
// ========================================

function initializeControls() {
    console.log('Initializing controls...');
    
    const contentElement = document.getElementById('noteContent');
    if (!contentElement) {
        console.error('noteContent element not found!');
        return;
    }
    
    // Font Size Control
    let currentFontSize = 1.15;
    
    const fontDecreaseBtn = document.getElementById('fontDecrease');
    const fontIncreaseBtn = document.getElementById('fontIncrease');
    
    if (fontDecreaseBtn) {
        fontDecreaseBtn.addEventListener('click', () => {
            if (currentFontSize > 0.9) {
                currentFontSize -= 0.1;
                contentElement.style.fontSize = `${currentFontSize}rem`;
                console.log('Font size decreased to:', currentFontSize);
            }
        });
    }
    
    if (fontIncreaseBtn) {
        fontIncreaseBtn.addEventListener('click', () => {
            if (currentFontSize < 1.8) {
                currentFontSize += 0.1;
                contentElement.style.fontSize = `${currentFontSize}rem`;
                console.log('Font size increased to:', currentFontSize);
            }
        });
    }
    
    // Reading Mode Toggle
    const readingModeBtn = document.getElementById('readingModeToggle');
    let isReadingMode = false;
    
    if (readingModeBtn) {
        readingModeBtn.addEventListener('click', () => {
            isReadingMode = !isReadingMode;
            if (isReadingMode) {
                document.body.classList.add('reading-mode-active');
                readingModeBtn.textContent = '✕ Exit Reading Mode';
                console.log('Reading mode ON');
            } else {
                document.body.classList.remove('reading-mode-active');
                readingModeBtn.textContent = '📖 Reading Mode';
                console.log('Reading mode OFF');
            }
        });
    }
    
    // Exit reading mode on ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isReadingMode) {
            isReadingMode = false;
            document.body.classList.remove('reading-mode-active');
            if (readingModeBtn) {
                readingModeBtn.textContent = '📖 Reading Mode';
            }
            console.log('Reading mode exited via ESC');
        }
    });
    
    // Copy Protection
    document.addEventListener('contextmenu', (e) => {
        if (e.target.closest('.note-article-content')) {
            e.preventDefault();
            console.log('Right-click blocked');
        }
    });
    
    document.addEventListener('copy', (e) => {
        if (e.target.closest('.note-article-content')) {
            e.preventDefault();
            console.log('Copy blocked');
        }
    });
    
    console.log('Controls initialized successfully');
}
