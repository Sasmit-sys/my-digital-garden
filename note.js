// ========================================
// NOTE.JS (Bulletproof: Supports BOTH Individual Files and JSON)
// ========================================

const CONFIG = {
    REPO_OWNER: 'Sasmit-sys',
    REPO_NAME: 'my-digital-garden',
    BRANCH: 'main',
    NOTES_FOLDER: '/content/notes',
    NOTES_JSON_PATH: '/content/notes.json' // Fallback
};

const urlParams = new URLSearchParams(window.location.search);
const slug = urlParams.get('slug');
const filename = urlParams.get('file');

document.addEventListener('DOMContentLoaded', () => {
    initializeControls();
    
    if (slug) {
        showLoadingState();
        loadNote(slug, filename);
    } else {
        showNotFoundState();
    }
});

async function loadNote(slug, filename) {
    // Sanitize slug to prevent directory traversal attacks
    const safeSlug = slug.replace(/[^a-zA-Z0-9_-]/g, '');

    // 1. Prefer the manifest filename; frontmatter slugs do not always match filenames.
    try {
        const note = filename && await fetchMarkdownNote(filename);
        if (note) {
            renderNote(note);
            return;
        }
    } catch (err) {
        console.warn('Could not load note by filename; trying slug lookup.', err);
    }

    // Keep supporting older links where the slug is also the Markdown filename.
    try {
        const note = await fetchMarkdownNote(`${safeSlug}.md`);
        if (note) {
            renderNote(note);
            return;
        }
    } catch (err) {
        console.warn('Could not load note by slug; trying manifest lookup.', err);
    }

    // Resolve slug-only links against frontmatter when filenames and slugs differ.
    try {
        const manifestUrl = `https://raw.githubusercontent.com/${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}/${CONFIG.BRANCH}/content/notes-manifest.json?t=${Date.now()}`;
        const manifestResponse = await fetch(manifestUrl);
        if (!manifestResponse.ok) throw new Error(`Manifest HTTP ${manifestResponse.status}`);

        const manifest = await manifestResponse.json();
        if (!manifest || !Array.isArray(manifest.notes)) {
            throw new Error('Invalid notes manifest structure');
        }

        const candidates = await Promise.all(manifest.notes.map(async (noteFilename) => {
            if (!isSafeMarkdownFilename(noteFilename)) return null;
            try {
                return await fetchMarkdownNote(noteFilename);
            } catch (error) {
                console.warn(`Could not load note file "${noteFilename}".`, error);
                return null;
            }
        }));
        const note = candidates.find(candidate => candidate && candidate.slug === safeSlug);
        if (note) {
            renderNote(note);
            return;
        }
    } catch (err) {
        console.warn('Could not resolve note through manifest; trying JSON fallback.', err);
    }

    // 2. FALLBACK: Try the old notes.json method
    try {
        const jsonUrl = `https://raw.githubusercontent.com/${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}/${CONFIG.BRANCH}${CONFIG.NOTES_JSON_PATH}?t=${Date.now()}`;
        const response = await fetch(jsonUrl);
        
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const data = await response.json();
        
        let notesArray = [];
        if (Array.isArray(data)) {
            notesArray = data;
        } else if (data && Array.isArray(data.notes)) {
            notesArray = data.notes;
        } else {
            throw new Error('Invalid notes.json structure');
        }
        
        const note = notesArray.find(n => n.slug === safeSlug);
        if (!note) throw new Error('Note not found in database');
        
        renderNote(note);
        
    } catch (error) {
        console.error('Error loading note:', error);
        showErrorState(`Could not load the note "${safeSlug}". Please check if the file exists.`);
    }
}

async function fetchMarkdownNote(filename) {
    if (!isSafeMarkdownFilename(filename)) return null;

    const mdUrl = `https://raw.githubusercontent.com/${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}/${CONFIG.BRANCH}${CONFIG.NOTES_FOLDER}/${encodeURIComponent(filename)}?t=${Date.now()}`;
    const response = await fetch(mdUrl);
    if (!response.ok) return null;

    const text = await response.text();
    const { metadata, body } = parseMarkdownFile(text);
    return { ...metadata, body };
}

function isSafeMarkdownFilename(filename) {
    return typeof filename === 'string' &&
        filename.endsWith('.md') &&
        !filename.includes('..') &&
        !/[\/\\]/.test(filename);
}

function parseMarkdownFile(text) {
    const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/;
    const match = text.match(frontmatterRegex);
    
    if (!match) {
        return { metadata: {}, body: text };
    }
    
    const frontmatter = match[1];
    const body = text.substring(match[0].length).trim();
    const metadata = {};
    
    frontmatter.split('\n').forEach(line => {
        const colonIndex = line.indexOf(':');
        if (colonIndex > 0) {
            const key = line.substring(0, colonIndex).trim();
            let value = line.substring(colonIndex + 1).trim();
            if ((value.startsWith('"') && value.endsWith('"')) || 
                (value.startsWith("'") && value.endsWith("'"))) {
                value = value.slice(1, -1);
            }
            metadata[key] = value;
        }
    });
    
    return { metadata, body };
}

function renderNote(note) {
    const titleEl = document.getElementById('noteTitle');
    const dateEl = document.getElementById('noteDate');
    const categoryEl = document.getElementById('noteCategory');
    const contentEl = document.getElementById('noteContent');
    
    if (titleEl) titleEl.textContent = note.title || 'Untitled';
    if (dateEl) dateEl.textContent = formatDate(note.date);
    if (categoryEl) categoryEl.textContent = note.category || 'General';
    
    if (contentEl) {
        contentEl.innerHTML = markdownToHtml(note.body);
    }
    
    document.title = `${note.title || 'Note'} | Sasmit Adhikari`;
    restoreFontSize();
}

function markdownToHtml(markdown) {
    if (!markdown) return '<p class="empty-note">No content available.</p>';
    
    let html = markdown;
    
    // 1. IMAGES (MUST come before links, so it doesn't get caught by the link regex)
    // Matches: ![alt text](image_url) or ![alt text](image_url "title")
    html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/gim, (match, alt, url) => {
        // Clean up the URL (removes optional title if the CMS adds one)
        const cleanUrl = url.split(/\s+/)[0]; 
        return `<img src="${cleanUrl}" alt="${alt}" class="note-inline-image" loading="lazy">`;
    });

    // 2. Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h2 class="note-subheading">$1</h2>');
    
    // 3. Inline formatting
    html = html.replace(/`(.*?)`/g, '<code>$1</code>');
    html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/gim, '<em>$1</em>');
    
    // 4. Links (Now it will only catch actual text links, not images)
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    
    // 5. Lists
    const lines = html.split('\n');
    let inList = false;
    let processedLines = [];
    
    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];
        if (line.trim().startsWith('- ')) {
            if (!inList) {
                processedLines.push('<ul>');
                inList = true;
            }
            processedLines.push(`<li>${line.trim().substring(2)}</li>`);
        } else {
            if (inList) {
                processedLines.push('</ul>');
                inList = false;
            }
            processedLines.push(line);
        }
    }
    if (inList) processedLines.push('</ul>');
    
    html = processedLines.join('\n');
    
    // 6. Paragraphs
    const blocks = html.split(/\n\s*\n/);
    const finalHtml = blocks.map(block => {
        const trimmed = block.trim();
        if (!trimmed) return '';
        // Don't wrap images, headers, or lists in <p> tags
        if (trimmed.match(/^<(img|h[1-3]|ul|ol|blockquote)/i)) return trimmed;
        return `<p>${trimmed.replace(/\n/g, '<br>')}</p>`;
    }).join('');
    
    return finalHtml;
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function showLoadingState() {
    const contentEl = document.getElementById('noteContent');
    if (contentEl) {
        contentEl.innerHTML = '<div class="loading-spinner"><div class="spinner"></div><p>Loading note...</p></div>';
    }
}

function showNotFoundState() {
    const titleEl = document.getElementById('noteTitle');
    const contentEl = document.getElementById('noteContent');
    if (titleEl) titleEl.textContent = 'Note not found';
    if (contentEl) contentEl.innerHTML = '<p>No note slug specified in the URL.</p>';
}

function showErrorState(msg) {
    const titleEl = document.getElementById('noteTitle');
    const contentEl = document.getElementById('noteContent');
    if (titleEl) titleEl.textContent = 'Error';
    if (contentEl) contentEl.innerHTML = `<div class="error-state"><p>Could not load the note.</p><p class="error-detail">${msg}</p></div>`;
}

function initializeControls() {
    const contentElement = document.getElementById('noteContent');
    if (!contentElement) return;
    
    let currentFontSize = parseFloat(localStorage.getItem('noteFontSize')) || 1.15;
    contentElement.style.fontSize = currentFontSize + 'rem';
    
    const fontDecreaseBtn = document.getElementById('fontDecrease');
    const fontIncreaseBtn = document.getElementById('fontIncrease');
    
    if (fontDecreaseBtn) {
        fontDecreaseBtn.addEventListener('click', () => {
            if (currentFontSize > 0.9) {
                currentFontSize = parseFloat((currentFontSize - 0.1).toFixed(1));
                contentElement.style.fontSize = currentFontSize + 'rem';
                localStorage.setItem('noteFontSize', currentFontSize);
            }
        });
    }
    
    if (fontIncreaseBtn) {
        fontIncreaseBtn.addEventListener('click', () => {
            if (currentFontSize < 1.8) {
                currentFontSize = parseFloat((currentFontSize + 0.1).toFixed(1));
                contentElement.style.fontSize = currentFontSize + 'rem';
                localStorage.setItem('noteFontSize', currentFontSize);
            }
        });
    }
    
    const readingModeBtn = document.getElementById('readingModeToggle');
    let isReadingMode = false;
    
    if (readingModeBtn) {
        readingModeBtn.addEventListener('click', () => {
            isReadingMode = !isReadingMode;
            document.body.classList.toggle('reading-mode-active', isReadingMode);
            readingModeBtn.textContent = isReadingMode ? '✕ Exit Reading Mode' : '📖 Reading Mode';
            
            if (isReadingMode) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isReadingMode) {
            isReadingMode = false;
            document.body.classList.remove('reading-mode-active');
            if (readingModeBtn) readingModeBtn.textContent = '📖 Reading Mode';
        }
    });
    
    document.addEventListener('contextmenu', (e) => {
        if (e.target.tagName === 'IMG' && e.target.closest('.note-article-content')) {
            e.preventDefault();
        }
    });
}

function restoreFontSize() {
    // Handled in initializeControls
}
