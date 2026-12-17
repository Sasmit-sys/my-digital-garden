const REPO_OWNER = 'Sasmit-sys';
const REPO_NAME = 'my-digital-garden';
const BRANCH = 'main';

// Hardcoded list of tools to avoid GitHub API rate limits
// Add new tool filenames here when you create them in the Admin Panel
const TOOLS_LIST = [
    'color-picker.md',
    'age-calculator.md',
    'ad-bs-converter.md',
    'color-blender.md',
    'nepali-converter.html'  // Direct link to standalone HTML
];

let allTools = [];

document.addEventListener('DOMContentLoaded', async () => {
    await loadTools();
});

async function loadTools() {
    try {
        for (const filename of TOOLS_LIST) {
            const contentResponse = await fetch(`https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/content/tools/${filename}`);
            
            if (!contentResponse.ok) continue;
            
            const buffer = await contentResponse.arrayBuffer();
            const decoder = new TextDecoder('utf-8');
            const text = decoder.decode(buffer);
            
            const data = parseFrontmatter(text);
            data.filename = filename;
            data.slug = filename.replace('.md', '');
            
            if (data.title) {
                allTools.push(data);
            }
        }
        
        renderTools(allTools);
    } catch (error) {
        console.error('Error loading tools:', error);
        document.getElementById('toolsGrid').innerHTML = '<p class="no-results">Could not load tools.</p>';
    }
}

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

function renderTools(tools) {
    const grid = document.getElementById('toolsGrid');
    grid.innerHTML = '';
    
    if (tools.length === 0) {
        grid.innerHTML = '<p class="no-results">No tools available yet. Add some in the Admin Panel!</p>';
        return;
    }
    
    tools.forEach(tool => {
        const card = document.createElement('a');
        card.className = 'tool-card';
        card.href = `tool.html?slug=${tool.slug}`;
        
        card.innerHTML = `
            <div class="tool-icon">${tool.icon || '🔧'}</div>
            <h3 class="tool-title">${tool.title}</h3>
            <p class="tool-desc">${tool.description || ''}</p>
        `;
        
        grid.appendChild(card);
    });
}
