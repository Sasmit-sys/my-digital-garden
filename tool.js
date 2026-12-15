const REPO_OWNER = 'Sasmit-sys';
const REPO_NAME = 'my-digital-garden';
const BRANCH = 'main';

const urlParams = new URLSearchParams(window.location.search);
const toolSlug = urlParams.get('slug');

document.addEventListener('DOMContentLoaded', async () => {
    if (!toolSlug) {
        document.getElementById('toolTitle').textContent = 'Tool not found';
        return;
    }
    
    await loadTool(toolSlug);
});

async function loadTool(slug) {
    try {
        const filename = slug + '.md';
        const response = await fetch(`https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/content/tools/${filename}`);
        
        if (!response.ok) {
            throw new Error('Tool not found');
        }
        
        const buffer = await response.arrayBuffer();
        const decoder = new TextDecoder('utf-8');
        const text = decoder.decode(buffer);
        
        // Parse frontmatter
        const frontmatterMatch = text.match(/^---\s*([\s\S]*?)\s*^---\s*/m);
        if (!frontmatterMatch) {
            throw new Error('Invalid tool format');
        }
        
        const frontmatter = frontmatterMatch[1];
        const data = parseFrontmatter(frontmatter);
        
        // Extract body content (everything after the second ---)
        const bodyStart = text.indexOf('---', text.indexOf('---') + 3) + 3;
        const bodyContent = text.substring(bodyStart).trim();
        
        // Update page title
        document.getElementById('toolTitle').textContent = `${data.icon || '🔧'} ${data.title || 'Tool'}`;
        document.title = `${data.title || 'Tool'} | Sasmit Adhikari`;
        
        // Inject custom CSS if present
        if (data.css_content) {
            const styleElement = document.createElement('style');
            styleElement.textContent = data.css_content;
            document.head.appendChild(styleElement);
        }
        
        // Inject HTML content
        const container = document.getElementById('toolContainer');
        container.innerHTML = `<div class="tool-card-internal">${bodyContent}</div>`;
        
        // Execute JavaScript if present
        if (data.js_content) {
            const scriptElement = document.createElement('script');
            scriptElement.textContent = data.js_content;
            document.body.appendChild(scriptElement);
        }
        
    } catch (error) {
        console.error('Error loading tool:', error);
        document.getElementById('toolTitle').textContent = 'Error loading tool';
        document.getElementById('toolContainer').innerHTML = `<p>Could not load the tool. ${error.message}</p>`;
    }
}

function parseFrontmatter(frontmatter) {
    const data = {};
    const lines = frontmatter.split('\n');
    
    let currentKey = null;
    let currentValue = [];
    let isMultiLine = false;
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const colonIndex = line.indexOf(':');
        
        if (colonIndex > 0 && line.charAt(0) !== ' ' && line.charAt(0) !== '\t') {
            if (currentKey) {
                if (isMultiLine) {
                    data[currentKey] = currentValue.join('\n').trim();
                } else {
                    let value = currentValue.join(' ').trim();
                    if (value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') {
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
            if (value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') {
                value = value.slice(1, -1);
            }
            data[currentKey] = value;
        }
    }
    
    return data;
}
