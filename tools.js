const REPO_OWNER = 'Sasmit-sys';
const REPO_NAME = 'my-digital-garden';
const BRANCH = 'main';

const TOOLS_LIST = [
    'nepali-converter.html',
    'age-calculator.html',
    'qr-generator.html',
    'ad-bs-converter.html',
    'exif-stripper.html',
    'nepali-number-to-words.html',
    'image-compressor.html',
    'color-picker.md',
    'color-blender.md'
 ];

const HTML_TOOLS_META = {
    'age-calculator.html': {
        title: 'Advanced Age Calculator',
        icon: '🎂',
        description: 'Calculate exact age with live seconds, birthday countdown, zodiac sign, and life stats. Supports both AD and BS calendars!'
    },
    'nepali-converter.html': {
        title: 'Nepali Roman to Unicode',
        icon: '🇳🇵',
        description: 'Type in English, get perfect Nepali Unicode instantly. Features large text boxes for easy writing and copying.'
    },
    'qr-generator.html': {
        title: 'QR Code Generator',
        icon: '🔳',
        description: 'Generate beautiful, customizable QR codes for URLs, text, emails, and more. Free and fast.'
    },
    'ad-bs-converter.html': {
        title: 'BS To AD Date Converter',
        icon: '📅',
        description: 'Convert dates between AD (English) and BS (Nepali) calendars with accurate data.'
    },
    'exif-stripper.html': { // <-- Added metadata here
        title: 'EXIF Data Stripper',
        icon: '🛡️',
        description: 'Remove hidden metadata, GPS location, and camera details from your photos instantly. 100% private.'
    },
    'nepali-number-to-words.html': { // <-- Added metadata here
        title: 'Nepali Number to Words',
        icon: '🔢',
        description: 'Convert numbers to words in English and Nepali. Perfect for cheques, invoices, and legal documents.'
    },
    'image-compressor.html': { // <-- Added metadata here
        title: 'Image Compressor',
        icon: '🗜️',
        description: 'Reduce image file size by up to 90% without losing visible quality. Supports JPG, PNG, WebP.'
    }
};

let allTools = [];

document.addEventListener('DOMContentLoaded', async () => {
    await loadTools();
});

async function loadTools() {
    try {
        for (const filename of TOOLS_LIST) {
            if (filename.endsWith('.html')) {
                const meta = HTML_TOOLS_META[filename] || {};
                allTools.push({
                    filename: filename,
                    slug: filename.replace('.html', ''),
                    title: meta.title || filename,
                    icon: meta.icon || '🔧',
                    description: meta.description || '',
                    isHtml: true
                });
                continue;
            }

            const contentResponse = await fetch(`https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/content/tools/${filename}`);
            if (!contentResponse.ok) continue;
            
            const buffer = await contentResponse.arrayBuffer();
            const decoder = new TextDecoder('utf-8');
            const text = decoder.decode(buffer);
            
            const data = parseFrontmatter(text);
            data.filename = filename;
            data.slug = filename.replace('.md', '');
            data.isHtml = false;
            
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
        card.href = tool.isHtml ? tool.filename : `tool.html?slug=${tool.slug}`;
        
        card.innerHTML = `
            <div class="tool-icon">${tool.icon || '🔧'}</div>
            <h3 class="tool-title">${tool.title}</h3>
            <p class="tool-desc">${tool.description || ''}</p>
        `;
        
        grid.appendChild(card);
    });
}
