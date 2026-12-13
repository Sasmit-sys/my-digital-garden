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
        
        // Use the robust parser (handles multi-line YAML)
        const data = parseFrontmatter(text);
        
        // Extract the content (everything after the frontmatter)
        // Split by '---' on its own line to be safe
        const parts = text.split(/^---\s*$/m);
        const content = parts.length >= 3 ? parts.slice(2).join('---').trim() : '';
        
        // Update the page
        document.getElementById('noteTitle').textContent = data.title || 'Untitled';
        document.getElementById('noteDate').textContent = formatDate(data.date);
        document.getElementById('noteCategory').textContent = data.category || 'Uncategorized';
        
        // Convert markdown to HTML
        const htmlContent = markdownToHtml(content);
        document.getElementById('noteContent').innerHTML = htmlContent;
        
        // Update page title
        document.title = `${data.title || 'Note'} | Sasmit Adhikari`;
        
    } catch (error) {
        console.error('Error loading note:', error);
        document.getElementById('noteTitle').textContent = 'Error loading note';
        document.getElementById('noteContent').innerHTML = `<p>Could not load the note.</p><p><strong>Filename:</strong> ${filename}</p><p>Check browser console (F12) for details.</p>`;
    }
}

// Robust frontmatter parser (handles multi-line YAML like |-)
function parseFrontmatter(text) {
    const match = text.match(/---\n([\s\S]*?)\n---/);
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

// Simple markdown to HTML converter
function markdownToHtml(markdown) {
    let html = markdown;
    
    // Convert headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Convert bold
    html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
    
    // Convert italic
    html = html.replace(/\*(.*?)\*/gim, '<em>$1</em>');
    
    // Convert line breaks to paragraphs
    html = html.split('\n\n').map(paragraph => {
        paragraph = paragraph.trim();
        if (!paragraph) return '';
        if (paragraph.startsWith('<h')) {
            return paragraph;
        }
        return `<p>${paragraph}</p>`;
    }).join('\n');
    
    return html;
}

// Format date
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}
