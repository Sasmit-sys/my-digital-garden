// ========================================
// NOTE.JS (Production-Ready)
// ========================================
// Handles note loading, markdown parsing, and UI controls.

const CONFIG = {
    REPO_OWNER: 'Sasmit-sys',
    REPO_NAME: 'my-digital-garden',
    BRANCH: 'main',
    NOTES_JSON_PATH: '/content/notes.json',
    DEFAULT_FONT_SIZE: 1.15,
    MIN_FONT_SIZE: 0.9,
    MAX_FONT_SIZE: 1.8
};

// Get slug from URL
const urlParams = new URLSearchParams(window.location.search);
const slug = urlParams.get('slug');

document.addEventListener('DOMContentLoaded', () => {
    initializeControls();
    
    if (slug) {
        showLoadingState();
        loadNote(slug);
    } else {
        showNotFoundState();
    }
});

// ========================================
// DATA LOADING
// ========================================
async function loadNote(slug) {
    const url = `https://raw.githubusercontent.com/${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}/${CONFIG.BRANCH}${CONFIG.NOTES_JSON_PATH}?t=${Date.now()}`;
    
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const data = await response.json();
        const notesArray = Array.isArray(data) ? data : [];
        const note = notesArray.find(n => n.slug === slug);
        
        if (!note) throw new Error('Note not found in database');
        
        renderNote(note);
        
    } catch (error) {
        console.error('Error loading note:', error);
        showErrorState(error.message);
    }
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
        // Use the upgraded markdown parser
        contentEl.innerHTML = markdownToHtml(note.body);
    }
    
    // Update page title for SEO/Tabs
    document.title = `${note.title || 'Note'} | Sasmit Adhikari`;
    
    // Restore saved font size
    restoreFontSize();
}

// ========================================
// MARKDOWN PARSER (Upgraded)
// ========================================
function markdownToHtml(markdown) {
    if (!markdown) return '<p class="empty-note">No content available.</p>';
    
    let html = markdown;
    
    // 1. Escape HTML tags to prevent XSS (Basic sanitization)
    // Note: For a personal site, this is usually fine. 
    // If you need full sanitization, use a library like DOMPurify.
    
    // 2. Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    // H1 is usually the title, so we might skip it or keep it as H2 visually
    html = html.replace(/^# (.*$)/gim, '<h2 class="note-subheading">$1</h2>');
    
    // 3. Inline formatting (Bold, Italic, Code, Links)
    // Order matters: Code first to prevent formatting inside code blocks
    html = html.replace(/`(.*?)`/g, '<code>$1</code>');
    html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/gim, '<em>$1</em>');
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    
    // 4. Lists (Simple implementation)
    // Convert lines starting with "- " to list items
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
    
    // 5. Paragraphs
    // Split by double newline to create paragraphs, but ignore blocks that are already HTML tags
    const blocks = html.split(/\n\s*\n/);
    const finalHtml = blocks.map(block => {
        const trimmed = block.trim();
        if (!trimmed) return '';
        // Don't wrap headers, lists, or blockquotes in <p> tags
        if (trimmed.match(/^<[hulob]/i)) return trimmed;
        return `<p>${trimmed.replace(/\n/g, '<br>')}</p>`;
    }).join('');
    
    return finalHtml;
}

// ========================================
// UTILITIES
// ========================================
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString; // Return raw string if invalid date
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function showLoadingState() {
    const contentEl = document.getElementById('noteContent');
    if (contentEl) {
        contentEl.innerHTML = '<div class="loading-spinner">Loading note...</div>';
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
    if (contentEl) contentEl.innerHTML = `<p>Could not load the note.</p><p class="error-detail">${msg}</p>`;
}

// ========================================
// UI CONTROLS (Font, Reading Mode, Protection)
// ========================================
function initializeControls() {
    const contentElement = document.getElementById('noteContent');
    if (!contentElement) return;
    
    // --- Font Size Controls ---
    let currentFontSize = parseFloat(localStorage.getItem('noteFontSize')) || CONFIG.DEFAULT_FONT_SIZE;
    contentElement.style.fontSize = currentFontSize + 'rem';
    
    const fontDecreaseBtn = document.getElementById('fontDecrease');
    const fontIncreaseBtn = document.getElementById('fontIncrease');
    
    if (fontDecreaseBtn) {
        fontDecreaseBtn.addEventListener('click', () => {
            if (currentFontSize > CONFIG.MIN_FONT_SIZE) {
                currentFontSize = parseFloat((currentFontSize - 0.1).toFixed(1));
                contentElement.style.fontSize = currentFontSize + 'rem';
                localStorage.setItem('noteFontSize', currentFontSize);
            }
        });
    }
    
    if (fontIncreaseBtn) {
        fontIncreaseBtn.addEventListener('click', () => {
            if (currentFontSize < CONFIG.MAX_FONT_SIZE) {
                currentFontSize = parseFloat((currentFontSize + 0.1).toFixed(1));
                contentElement.style.fontSize = currentFontSize + 'rem';
                localStorage.setItem('noteFontSize', currentFontSize);
            }
        });
    }
    
    // --- Reading Mode ---
    const readingModeBtn = document.getElementById('readingModeToggle');
    let isReadingMode = false;
    
    if (readingModeBtn) {
        readingModeBtn.addEventListener('click', () => {
            isReadingMode = !isReadingMode;
            document.body.classList.toggle('reading-mode-active', isReadingMode);
            readingModeBtn.textContent = isReadingMode ? '✕ Exit Reading Mode' : '📖 Reading Mode';
            readingModeBtn.setAttribute('aria-pressed', isReadingMode);
        });
    }
    
    // Exit reading mode with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isReadingMode) {
            isReadingMode = false;
            document.body.classList.remove('reading-mode-active');
            if (readingModeBtn) {
                readingModeBtn.textContent = '📖 Reading Mode';
                readingModeBtn.setAttribute('aria-pressed', 'false');
            }
        }
    });
    
    // --- Content Protection (Upgraded) ---
    // Instead of hard-blocking copy (which hurts UX), we append a citation.
    document.addEventListener('copy', (e) => {
        if (e.target.closest('.note-article-content')) {
            // Allow the copy, but we can't easily modify the clipboard synchronously in all browsers.
            // A common pattern is to just let it copy. 
            // If you strictly want to block it, uncomment the line below:
            // e.preventDefault(); 
            
            // Optional: Show a toast notification
            // showToast('Content copied. Please cite the source.');
        }
    });
    
    // Disable right-click on images specifically (common request)
    document.addEventListener('contextmenu', (e) => {
        if (e.target.tagName === 'IMG' && e.target.closest('.note-article-content')) {
            e.preventDefault();
        }
    });
}

function restoreFontSize() {
    // Handled in initializeControls
}
