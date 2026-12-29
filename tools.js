// ========================================
// TOOLS.JS 
// ========================================


const CONFIG = {
    REPO_OWNER: 'Sasmit-sys',
    REPO_NAME: 'my-digital-garden',
    BRANCH: 'main',
    TOOLS_PATH: '/content/tools/'
};

// ========================================
// DATA & METADATA
// ========================================
const TOOLS_LIST = [
    'dehydration-engine.html',
    'strike-dip-converter.html', 
    'mineral-identifier.html', 
    'geological-time.html',
    'himalayan-geology-tools.html',
    'citizenship-pdf-maker.html',
    'signature-remover.html',
    'passport-photo-sheet.html',
    'nepali-application-maker.html',
    'pdf-toolkit.html',
    'rent-receipt-maker.html',
    'age-calculator.html', 
    'qr-generator.html',
    'ad-bs-converter.html', 
    'exif-stripper.html', 
    'nepali-number-to-words.html',
    'image-compressor.html', 
    'image-resizer-converter.html', 
    'youtube-thumbnail-downloader.html',
    'color-picker.md',
    'color-blender.md'  
];

const HTML_TOOLS_META = {
    'dehydration-engine.html': { 
        title: 'Dehydration Science Engine', 
        icon: '🔬', 
        description: 'Professional-grade tool for multi-phase drying profiles, water activity (aw) calculation, HACCP validation, and defect diagnostics.', 
        keywords: ['dehydration', 'drying', 'food science', 'haccp', 'water activity', 'moisture', 'calculator'] 
    },
    'age-calculator.html': { title: 'Advanced Age Calculator (AD & BS)', icon: '🎂', description: 'Calculate exact age with live seconds, birthday countdown, zodiac sign, and life stats.', keywords: ['age', 'calculator', 'nepali', 'bs', 'ad', 'birthday', 'zodiac'] },
    'qr-generator.html': { title: 'Free QR Code Generator', icon: '🔳', description: 'Generate beautiful, customizable QR codes for URLs, text, emails, and WiFi.', keywords: ['qr', 'code', 'generator', 'url', 'text', 'wifi'] },
    'ad-bs-converter.html': { title: 'BS to AD Date Converter', icon: '📅', description: 'Convert dates between AD (English) and BS (Nepali) calendars instantly.', keywords: ['date', 'converter', 'bs', 'ad', 'nepali', 'calendar'] },
    'exif-stripper.html': { title: 'EXIF Data Stripper', icon: '🛡️', description: 'Remove hidden metadata, GPS location, and camera details from your photos.', keywords: ['exif', 'metadata', 'remover', 'gps', 'privacy', 'photo'] },
    'nepali-number-to-words.html': { title: 'Nepali Number to Words', icon: '🔢', description: 'Convert numbers to words in English and Nepali. Supports Lakh, Crore, Arba.', keywords: ['number', 'words', 'nepali', 'cheque', 'lakh', 'crore'] },
    'image-compressor.html': { title: 'Free Image Compressor', icon: '🗜️', description: 'Reduce image file size by up to 90% without losing visible quality.', keywords: ['image', 'compressor', 'reduce', 'size', 'jpg', 'png'] },
    'image-resizer-converter.html': { title: 'Image Resizer & Converter', icon: '📐', description: 'Resize images and convert between JPG, PNG, WebP formats in one step.', keywords: ['image', 'resizer', 'convert', 'resize', 'dimensions'] },
    'youtube-thumbnail-downloader.html': { title: 'YouTube Thumbnail Downloader', icon: '📺', description: 'Download high-quality thumbnails from any YouTube video instantly.', keywords: ['youtube', 'thumbnail', 'downloader', 'video', 'image'] },
    'strike-dip-converter.html': { title: 'Strike & Dip Converter', icon: '🧭', description: 'Convert geological measurements between Quadrant and Azimuth notation.', keywords: ['strike', 'dip', 'geology', 'converter', 'azimuth'] },
    'mineral-identifier.html': { title: 'Mineral Identification Helper', icon: '🔬', description: 'Interactive mineral ID tool. Filter by hardness, streak, cleavage, and luster.', keywords: ['mineral', 'identification', 'geology', 'rock', 'mohs'] },
    'geological-time.html': { title: 'Geological Time Scale Explorer', icon: '🌍', description: 'Interactive time scale with deep time calculator, radiometric dating, and quiz.', keywords: ['geological', 'time', 'scale', 'explorer', 'dating', 'history'] },
    'himalayan-geology-tools.html': { title: 'Himalayan Geology Field Tools', icon: '🏔️', description: 'Siwalik classifier, thrust dip calculator, and offline field log.', keywords: ['siwalik', 'himalayan', 'geology', 'thrust', 'field log'] },
    'color-picker.html': { title: 'Advanced Color Picker', icon: '🎯', description: 'Pick, convert, and identify colors with HEX, RGB, HSL, and named color support.', keywords: ['color', 'picker', 'converter', 'hex', 'rgb', 'hsl'] },
    'color-blender.html': { title: 'Advanced Color Blender', icon: '🌈', description: 'Professional color blending with RGB, HSL, LAB, and OKLAB color spaces. Export to CSS/Tailwind.', keywords: ['color', 'blending', 'css', 'design', 'oklab'] },
    'pdf-toolkit.html': { 
        title: 'Privacy-First PDF Toolkit', 
        icon: '🛡️', 
        description: 'Merge, split, redact, and OCR PDFs. 100% client-side, zero uploads.', 
        keywords: ['pdf', 'merge', 'split', 'redact', 'ocr', 'privacy', 'toolkit', 'document'] 
    },
    'citizenship-pdf-maker.html': { 
    title: 'Citizenship PDF Maker (नागरिकता)', 
    icon: '🇳🇵', 
    description: 'Join front and back of Nepali citizenship on one A4 PDF, or compress images for online forms. 100% private.', 
    keywords: ['citizenship', 'नागरिकता', 'pdf', 'nepal', 'front', 'back', 'compress', 'image'] 
},
    'signature-remover.html': { 
    title: 'Signature Background Remover', 
    icon: '✍️', 
    description: 'Remove paper background from signature photos and download a transparent PNG. 100% private.', 
    keywords: ['signature', 'हस्ताक्षर', 'background', 'remover', 'transparent', 'png', 'document'] 
},
    'passport-photo-sheet.html': { 
    title: 'Passport Photo Print Sheet', 
    icon: '📸', 
    description: 'Make multiple copies of a passport photo on 4x6 or A4 paper. Includes drag-to-crop and zoom. 100% private.', 
    keywords: ['passport', 'photo', 'print', 'sheet', 'crop', 'a4', '4x6', 'nepal', 'नागरिकता'] 
},
    'nepali-application-maker.html': { 
    title: 'Nepali Application Letter Maker', 
    icon: '📝', 
    description: 'Generate formal Nepali application letters for Ward offices, banks, schools, and more. 100% private.', 
    keywords: ['nepali', 'application', 'letter', 'निवेदन', 'ward', 'bank', 'school', 'format', 'maker'] 
},
    'rent-receipt-maker.html': { 
    title: 'House Rent Receipt Maker', 
    icon: '🧾', 
    description: 'Generate monthly house rent receipts with electricity, water, and waste calculations. Saves details locally.', 
    keywords: ['rent', 'receipt', 'bhada', 'rasid', 'घर भाडा', 'landlord', 'tenant', 'nepal', 'calculator'] 
}
};

let allTools = [];
let searchDebounceTimer;

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    showLoadingState();
    loadTools()
        .then(() => setupSearch())
        .catch(err => console.error('Tools init failed:', err));
});

// ========================================
// HIGH-PERFORMANCE LOADING
// ========================================
async function loadTools() {
    const grid = document.getElementById('toolsGrid');
    if (!grid) return;

    try {
        // 1. Synchronously load HTML tools (Instant)
        TOOLS_LIST.filter(f => f.endsWith('.html')).forEach(filename => {
            const meta = HTML_TOOLS_META[filename] || {};
            allTools.push({
                filename,
                slug: filename.replace('.html', ''),
                title: meta.title || filename,
                icon: meta.icon || '🔧',
                description: meta.description || '',
                keywords: meta.keywords || [],
                isHtml: true
            });
        });

        // 2. Asynchronously load Markdown tools (Concurrent fetching for speed)
        const mdFiles = TOOLS_LIST.filter(f => f.endsWith('.md'));
        const fetchPromises = mdFiles.map(async (filename) => {
            try {
                const url = `https://raw.githubusercontent.com/${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}/${CONFIG.BRANCH}${CONFIG.TOOLS_PATH}${filename}`;
                const response = await fetch(url);
                if (!response.ok) return null;
                
                const text = await response.text();
                const data = parseFrontmatter(text);
                
                return {
                    filename,
                    slug: filename.replace('.md', ''),
                    title: data.title || filename,
                    icon: data.icon || '📄',
                    description: data.description || '',
                    keywords: data.keywords ? data.keywords.split(',').map(k => k.trim().toLowerCase()) : [],
                    isHtml: false,
                    css_content: data.css_content,
                    js_content: data.js_content
                };
            } catch (error) {
                console.warn(`Failed to load ${filename}:`, error);
                return null;
            }
        });

        // Wait for all MD files to finish fetching simultaneously
        const mdResults = await Promise.all(fetchPromises);
        
        // Add successful MD tools to the main list
        mdResults.forEach(tool => {
            if (tool && tool.title) allTools.push(tool);
        });

        renderTools(allTools);

    } catch (error) {
        console.error('Critical error loading tools:', error);
        grid.innerHTML = '<p class="no-results">Could not load tools. Please check your connection.</p>';
    }
}

// ========================================
// RENDERING
// ========================================
function showLoadingState() {
    const grid = document.getElementById('toolsGrid');
    if (grid) {
        grid.innerHTML = `
            <div class="tools-loading" style="grid-column: 1/-1; text-align: center; padding: 3rem;">
                <div class="spinner"></div>
                <p>Loading tools...</p>
            </div>
        `;
    }
}

function renderTools(tools) {
    const grid = document.getElementById('toolsGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    if (tools.length === 0) {
        grid.innerHTML = '<p class="no-results" style="text-align:center; grid-column: 1/-1; padding: 2rem; color: var(--text-secondary);">No tools found matching your search.</p>';
        return;
    }
    
    tools.forEach(tool => {
        const card = document.createElement('a');
        card.className = 'tool-card';
        card.href = tool.isHtml ? tool.filename : `tool.html?slug=${tool.slug}`;
        card.setAttribute('aria-label', `Open ${tool.title}`);

        const icon = document.createElement('div');
        icon.className = 'tool-icon';
        icon.textContent = tool.icon || '🔧';
        icon.setAttribute('aria-hidden', 'true');

        const title = document.createElement('h3');
        title.className = 'tool-title';
        title.textContent = tool.title;

        const description = document.createElement('p');
        description.className = 'tool-desc';
        description.textContent = tool.description;

        card.append(icon, title, description);
        grid.appendChild(card);
    });
}

// ========================================
// SEARCH (Debounced)
// ========================================
function setupSearch() {
    const searchInput = document.getElementById('toolsSearch');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
            const searchTerm = e.target.value.toLowerCase().trim();
            
            const filtered = allTools.filter(tool => {
                const title = (tool.title || '').toLowerCase();
                const desc = (tool.description || '').toLowerCase();
                const keywords = Array.isArray(tool.keywords) ? tool.keywords.join(' ').toLowerCase() : '';
                
                return title.includes(searchTerm) || desc.includes(searchTerm) || keywords.includes(searchTerm);
            });
            
            renderTools(filtered);
        }, 200); // 200ms debounce
    });
}

// ========================================
// ROBUST FRONTMATTER PARSER
// ========================================
function parseFrontmatter(text) {
    const result = {};
    const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---/;
    const match = text.match(frontmatterRegex);

    if (!match) return result;

    const frontmatterStr = match[1];
    const lines = frontmatterStr.split('\n');
    let currentKey = null;
    let isMultiline = false;
    let multilineBuffer = [];

    const saveCurrentKey = () => {
        if (currentKey) {
            let value = isMultiline ? multilineBuffer.join('\n').trim() : multilineBuffer.join(' ').trim();
            if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
                value = value.slice(1, -1);
            }
            result[currentKey] = value;
        }
    };

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const keyMatch = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
        
        if (keyMatch) {
            saveCurrentKey();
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
            multilineBuffer.push(line);
        }
    }
    
    saveCurrentKey();
    return result;
}
