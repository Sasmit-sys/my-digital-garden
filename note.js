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
    }
});

// Load and display the note
async function loadNote(filename) {
    try {
        const response = await fetch(`https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/content/notes/${filename}`);
        
        // Handle UTF-8 encoding for Nepali text
        const buffer = await response.arrayBuffer();
        const decoder = new TextDecoder('utf-8');
        const text = decoder.decode(buffer);
        
        // Parse frontmatter
        const frontmatterMatch = text.match(/---\n([\s\S]*?)\n---/);
        if (!frontmatterMatch) {
            document.getElementById('noteTitle').textContent = 'Invalid note format';
            return;
        }
        
        const frontmatter = frontmatterMatch[1];
        const data = {};
        
        frontmatter.split('\n').forEach(line => {
            const colonIndex = line.indexOf(':');
            if (colonIndex > 0) {
                const key = line.substring(0, colonIndex).trim();
                let value = line.substring(colonIndex + 1).trim();
                
                // Remove quotes if present
                if (value.startsWith('"') && value.endsWith('"')) {
                    value = value.slice(1, -1);
                }
                
                data[key] = value;
            }
        });
        
        // Extract the content (everything after the second ---)
        const content = text.split('---\n').slice(2).join('---\n').trim();
        
        // Update the page
        document.getElementById('noteTitle').textContent = data.title || 'Untitled';
        document.getElementById('noteDate').textContent = formatDate(data.date);
        document.getElementById('noteCategory').textContent = data.category || 'Uncategorized';
        
        // Convert markdown to HTML (simple conversion)
        const htmlContent = markdownToHtml(content);
        document.getElementById('noteContent').innerHTML = htmlContent;
        
        // Update page title
        document.title = `${data.title || 'Note'} | Sasmit Adhikari`;
        
    } catch (error) {
        console.error('Error loading note:', error);
        document.getElementById('noteTitle').textContent = 'Error loading note';
    }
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
        if (!paragraph.startsWith('<h')) {
            return `<p>${paragraph}</p>`;
        }
        return paragraph;
    }).join('\n');
    
    return html;
}

// Format date
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}
