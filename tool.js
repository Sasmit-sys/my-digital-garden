// ========================================
// TOOL.JS (Production-Ready with Multiline Support)
// ========================================
// Dynamically loads tools from Markdown files in GitHub.
// Handles Frontmatter parsing (including multiline JS/CSS), CSS/JS injection, and error states.

const CONFIG = {
    REPO_OWNER: 'Sasmit-sys',
    REPO_NAME: 'my-digital-garden',
    BRANCH: 'main',
    TOOLS_PATH: '/content/tools/'
};

const urlParams = new URLSearchParams(window.location.search);
const toolSlug = urlParams.get('slug');

document.addEventListener('DOMContentLoaded', () => {
    const titleEl = document.getElementById('toolTitle');
    const containerEl = document.getElementById('toolContainer');

    if (!toolSlug) {
        if (titleEl) titleEl.textContent = 'Tool not specified';
        if (containerEl) containerEl.innerHTML = '<p class="tool-error">Please provide a valid tool slug in the URL (e.g., ?slug=my-tool).</p>';
        return;
    }

    showLoadingState(containerEl);
    loadTool(toolSlug, titleEl, containerEl);
});

// ========================================
// MAIN LOADER
// ========================================
async function loadTool(slug, titleEl, containerEl) {
    // Sanitize slug (allow only alphanumeric, hyphens, underscores)
    const safeSlug = slug.replace(/[^a-zA-Z0-9_-]/g, '');
    const url = `https://raw.githubusercontent.com/${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}/${CONFIG.BRANCH}${CONFIG.TOOLS_PATH}${safeSlug}.md?t=${Date.now()}`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}: Tool file not found.`);
        
        const text = await response.text();
        const { metadata, html } = parseMarkdown(text);

        if (!metadata.title) throw new Error('Tool is missing a title in frontmatter.');

        // 1. Update UI
        if (titleEl) titleEl.textContent = `${metadata.icon || '🔧'} ${metadata.title}`;
        document.title = `${metadata.title} | Sasmit Adhikari`;

        // 2. Inject CSS (if present)
        if (metadata.css_content && metadata.css_content.trim() !== '|' && metadata.css_content.trim() !== '') {
            const style = document.createElement('style');
            style.id = `tool-css-${safeSlug}`;
            style.textContent = metadata.css_content;
            document.head.appendChild(style);
        }

        // 3. Inject HTML
        if (containerEl) {
            containerEl.innerHTML = `<div class="tool-card-internal">${html}</div>`;
        }

        // 4. Inject JS (if present)
        // We use a small timeout to ensure the HTML is fully rendered in the DOM before JS runs
        if (metadata.js_content && metadata.js_content.trim() !== '|' && metadata.js_content.trim() !== '') {
            setTimeout(() => {
                try {
                    const script = document.createElement('script');
                    script.id = `tool-js-${safeSlug}`;
                    script.textContent = metadata.js_content;
                    document.body.appendChild(script);
                } catch (err) {
                    console.error('Error executing tool JS:', err);
                }
            }, 50);
        }

    } catch (error) {
        console.error('Error loading tool:', error);
        if (titleEl) titleEl.textContent = 'Error loading tool';
        if (containerEl) {
            containerEl.innerHTML = `
                <div class="tool-error">
                    <h3>⚠️ Could not load tool</h3>
                    <p>${error.message}</p>
                    <a href="tools.html" class="btn btn-secondary" style="margin-top: 1rem; display: inline-block;">← Back to Tools</a>
                </div>
            `;
        }
    }
}

// ========================================
// ROBUST MARKDOWN & FRONTMATTER PARSER
// ========================================
// This parser correctly handles YAML multiline strings (|, |-, >, >-)
function parseMarkdown(text) {
    const metadata = {};
    let content = text;
    
    const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/;
    const match = text.match(frontmatterRegex);

    if (match) {
        const frontmatter = match[1];
        const lines = frontmatter.split('\n');
        
        let currentKey = null;
        let isMultiline = false;
        let multilineBuffer = [];
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            // Check for key: value (must not be indented)
            const keyMatch = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
            
            if (keyMatch) {
                // Save previous key if it was multiline
                if (currentKey && isMultiline) {
                    metadata[currentKey] = multilineBuffer.join('\n').trim();
                } else if (currentKey) {
                    let val = multilineBuffer.join(' ').trim();
                    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
                        val = val.slice(1, -1);
                    }
                    metadata[currentKey] = val;
                }
                
                currentKey = keyMatch[1];
                const val = keyMatch[2].trim();
                
                if (val === '|' || val === '|-' || val === '>' || val === '>-') {
                    isMultiline = true;
                    multilineBuffer = [];
                } else {
                    isMultiline = false;
                    multilineBuffer = [val];
                }
            } else if (currentKey && isMultiline) {
                // It's a continuation of a multiline block (like JS or CSS code)
                multilineBuffer.push(line);
            } else if (currentKey && !isMultiline && line.trim() !== '') {
                // Fallback for wrapped lines
                multilineBuffer.push(line.trim());
            }
        }
        
        // Save the last key
        if (currentKey) {
            if (isMultiline) {
                metadata[currentKey] = multilineBuffer.join('\n').trim();
            } else {
                let val = multilineBuffer.join(' ').trim();
                if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
                    val = val.slice(1, -1);
                }
                metadata[currentKey] = val;
            }
        }
        
        content = text.substring(match[0].length).trim();
    }
    
    return { metadata, html: content };
}

// ========================================
// UI HELPERS
// ========================================
function showLoadingState(containerEl) {
    if (containerEl) {
        containerEl.innerHTML = `
            <div class="tool-loading">
                <div class="spinner"></div>
                <p>Loading tool environment...</p>
            </div>
        `;
    }
}
