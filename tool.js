// ========================================
// TOOL.JS (Production-Ready)
// ========================================
// Dynamically loads tools from Markdown files in GitHub.
// Handles Frontmatter parsing, CSS/JS injection, and error states.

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
        const { metadata, body } = parseToolMarkdown(text);

        if (!metadata.title) throw new Error('Tool is missing a title in frontmatter.');

        // 1. Update UI
        if (titleEl) titleEl.textContent = `${metadata.icon || '🔧'} ${metadata.title}`;
        document.title = `${metadata.title} | Sasmit Adhikari`;

        // 2. Inject CSS (if present)
        if (metadata.css_content) {
            const style = document.createElement('style');
            style.id = `tool-css-${safeSlug}`; // Unique ID for cleanup
            style.textContent = metadata.css_content;
            document.head.appendChild(style);
        }

        // 3. Inject HTML
        if (containerEl) {
            containerEl.innerHTML = `<div class="tool-card-internal">${body}</div>`;
        }

        // 4. Inject JS (if present)
        // We use a small timeout to ensure the HTML is fully rendered in the DOM before JS runs
        if (metadata.js_content) {
            setTimeout(() => {
                const script = document.createElement('script');
                script.id = `tool-js-${safeSlug}`;
                script.textContent = metadata.js_content;
                document.body.appendChild(script);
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
// MARKDOWN & FRONTMATTER PARSER
// ========================================
function parseToolMarkdown(text) {
    const result = { metadata: {}, body: '' };
    
    // Robust regex to find frontmatter between the first two ---
    const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---/;
    const match = text.match(frontmatterRegex);

    if (!match) {
        // No frontmatter found, treat entire file as body
        result.body = text;
        return result;
    }

    const frontmatterStr = match[1];
    result.body = text.substring(match[0].length).trim();

    // Parse YAML-like frontmatter line by line
    const lines = frontmatterStr.split('\n');
    let currentKey = null;
    let isMultiline = false;
    let multilineBuffer = [];

    const saveCurrentKey = () => {
        if (currentKey) {
            let value = isMultiline ? multilineBuffer.join('\n').trim() : multilineBuffer.join(' ').trim();
            // Remove surrounding quotes if present
            if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
                value = value.slice(1, -1);
            }
            result.metadata[currentKey] = value;
        }
    };

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        // Check for key: value pair (must start at beginning of line, no indentation)
        const keyMatch = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
        
        if (keyMatch) {
            saveCurrentKey(); // Save previous key
            currentKey = keyMatch[1];
            const val = keyMatch[2].trim();

            // Check for multiline indicators (|, |-, >, >-)
            if (val === '|' || val === '|-' || val === '>' || val === '>-') {
                isMultiline = true;
                multilineBuffer = [];
            } else {
                isMultiline = false;
                multilineBuffer = [val];
            }
        } else if (currentKey && isMultiline) {
            // Continue multiline block
            multilineBuffer.push(line);
        } else if (currentKey && !isMultiline && line.trim() !== '') {
            // Handle edge case where a value might wrap without indentation (rare in standard YAML but possible here)
             multilineBuffer.push(line);
        }
    }
    
    saveCurrentKey(); // Save the last key
    return result;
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
