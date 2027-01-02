// ========================================
// TOOLS.JS
// ========================================
// Loads and renders all tools from TOOLS_LIST and HTML_TOOLS_META
// Supports both HTML tools and Markdown-based tools from GitHub

// ========================================
// 1. CONFIGURATION
// ========================================
const CONFIG = {
    REPO_OWNER: 'Sasmit-sys',
    REPO_NAME: 'my-digital-garden',
    BRANCH: 'main',
    TOOLS_PATH: '/content/tools/',
    TOOLS_BASE: 'tools/'
};

// ========================================
// 2. TOOLS LIST
// ========================================
const TOOLS_LIST = [
    'dehydration-engine.html',
    'nepali-recipe-nutrition.html',
    'nepali-land-converter.html',
    'structural-geology-calculator.html',
    'mineral-identifier.html',
    'geological-time-explorer.html',
    'himalayan-geology-tools.html',
    'citizenship-pdf-maker.html',
    'signature-background-remover.html',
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
    'media-thumbnail-downloader.html',
    'color-studio.html'
];

// ========================================
// 3. TOOLS METADATA
// ========================================
const HTML_TOOLS_META = {
    'dehydration-engine.html': {
        title: 'Dehydration Science Engine',
        icon: '🔬',
        description: 'Professional-grade tool for multi-phase drying profiles, water activity (aw) calculation, HACCP validation, and defect diagnostics.',
        keywords: ['dehydration', 'drying', 'food science', 'haccp', 'water activity', 'moisture', 'calculator']
    },
    'age-calculator.html': {
        title: 'Advanced Age Calculator (AD & BS)',
        icon: '🎂',
        description: 'Calculate exact age with live seconds, birthday countdown, zodiac sign, and life stats.',
        keywords: ['age', 'calculator', 'nepali', 'bs', 'ad', 'birthday', 'zodiac']
    },
    'qr-generator.html': {
        title: 'QR Code Generator — Custom QR Codes with Logo, Gradients & More',
        icon: '🔳',
        description: 'Generate beautiful QR codes for URLs, WiFi, vCards, events, geo locations, and more. Logo overlay, gradients, SVG/PNG export — 100% client-side, works offline.',
        keywords: ['qr', 'code', 'generator', 'url', 'wifi', 'vcard', 'logo', 'svg', 'png', 'gradient', 'custom', 'free', 'offline']
    },
    'ad-bs-converter.html': {
        title: 'BS to AD Date Converter',
        icon: '📅',
        description: 'Convert dates between AD (English) and BS (Nepali) calendars instantly.',
        keywords: ['date', 'converter', 'bs', 'ad', 'nepali', 'calendar']
    },
    'exif-stripper.html': {
        title: 'EXIF Data Stripper',
        icon: '🛡️',
        description: 'Remove hidden metadata, GPS location, and camera details from your photos.',
        keywords: ['exif', 'metadata', 'remover', 'gps', 'privacy', 'photo']
    },
    'nepali-number-to-words.html': {
        title: 'Nepali Number to Words — English & Nepali, Lakh/Crore/Arba',
        icon: '🔢',
        description: 'Convert numbers to words in English and Nepali. Supports Lakh, Crore, Arba, Kharba, Nepali digits, negative numbers, word-to-number, batch mode, and history. 100% client-side.',
        keywords: ['nepali', 'number', 'words', 'converter', 'lakh', 'crore', 'arba', 'kharba', 'cheque', 'invoice', 'devanagari', 'rupees', 'paisa', 'batch', 'history']
    },
    'image-compressor.html': {
        title: 'Free Image Compressor',
        icon: '🗜️',
        description: 'Reduce image file size by up to 90% without losing visible quality.',
        keywords: ['image', 'compressor', 'reduce', 'size', 'jpg', 'png']
    },
    'image-resizer-converter.html': {
        title: 'Image Resizer & Converter',
        icon: '📐',
        description: 'Resize images and convert between JPG, PNG, WebP formats in one step.',
        keywords: ['image', 'resizer', 'convert', 'resize', 'dimensions']
    },
    'media-thumbnail-downloader.html': {
        title: 'Media Thumbnail Downloader',
        icon: '🖼️',
        description: 'Download thumbnails from YouTube, Vimeo, and Dailymotion in all available resolutions. Batch mode, preview, favorites, history, and copy-all — 100% client-side.',
        keywords: ['thumbnail', 'downloader', 'youtube', 'vimeo', 'dailymotion', 'video', 'image', 'cover', 'poster', 'batch', 'free']
    },
    'structural-geology-calculator.html': {
        title: 'Structural Geology Calculator',
        icon: '🧭',
        description: 'Complete structural geology toolkit: strike & dip converter, apparent dip, three-point problem, stereonet, pole/plane, rake, stratigraphic thickness, and more. 100% client-side.',
        keywords: ['geology', 'strike', 'dip', 'structural', 'apparent dip', 'three-point', 'stereonet', 'pole', 'rake', 'thickness', 'azimuth', 'quadrant', 'field']
    },
    'mineral-identifier.html': {
        title: 'Mineral Identification Helper',
        icon: '🔬',
        description: 'Scientific mineral identification with 40 minerals, 5-step wizard, filter by 11 physical properties, Nepal geological context, look-alike warnings, and reference guides.',
        keywords: ['mineral', 'identification', 'geology', 'rocks', 'mohs', 'streak', 'cleavage', 'hardness', 'luster', 'nepal', 'field guide', 'geologist', 'wizard', 'reference']
    },
    'geological-time-explorer.html': {
        title: 'Geological Time, Fossils & Deep Time Explorer',
        icon: '🌍',
        description: 'Complete geological time toolkit: ICS time scale with hierarchy, fossil range explorer, radiometric dating, mass extinctions, paleoclimate charts, Nepal geology, and quiz.',
        keywords: ['geology', 'time scale', 'deep time', 'fossil', 'radiometric', 'dating', 'extinction', 'nepal', 'himalaya', 'eon', 'era', 'period', 'gssp', 'paleontology', 'paleoclimate']
    },
    'himalayan-geology-tools.html': {
        title: 'Himalayan Geology Field Tools',
        icon: '🏔️',
        description: 'Field geology aids for the Himalayas: Siwalik classifier with confidence scoring, thrust dip calculator with Everest 1830 datum conversion, interactive cross-section, and offline field station log with CSV/JSON import/export.',
        keywords: ['geology', 'himalaya', 'siwalik', 'thrust', 'mft', 'mbt', 'mct', 'datum', 'everest 1830', 'wgs84', 'field log', 'nepal', 'fossil', 'stratigraphy']
    },
    'color-studio.html': {
        title: 'Advanced Color Studio',
        icon: '🎨',
        description: 'Professional color studio with OKLCH picker, harmonies, palettes with lock pins & drag reorder, gradients, shadows, glassmorphism, noise, SVG generator, WCAG 2.1 + APCA contrast, and color blindness simulation.',
        keywords: ['color', 'color picker', 'oklch', 'palette', 'palette generator', 'color harmonies', 'gradient', 'gradient generator', 'box shadow', 'glassmorphism', 'noise', 'grain', 'svg generator', 'contrast checker', 'wcag', 'apca', 'accessibility', 'a11y', 'color blindness', 'color blender', 'css', 'design']
    },
    'pdf-toolkit.html': {
        title: 'Privacy-First PDF Toolkit — Merge, Split, Redact, OCR, Compress & More',
        icon: '🛡️',
        description: '100% client-side PDF toolkit: merge, split, redact, OCR, compress, rotate, extract text, extract images, convert to images, watermark, page numbers. Your documents never leave your browser.',
        keywords: ['pdf', 'merge', 'split', 'redact', 'ocr', 'compress', 'rotate', 'watermark', 'extract', 'images', 'page numbers', 'privacy', 'toolkit', 'document', 'client-side']
    },
    'citizenship-pdf-maker.html': {
        title: 'Citizenship PDF Maker (नागरिकता)',
        icon: '🇳🇵',
        description: 'Join front and back of Nepali citizenship on one A4 PDF, or compress images for online forms. 100% private.',
        keywords: ['citizenship', 'नागरिकता', 'pdf', 'nepal', 'front', 'back', 'compress', 'image']
    },
    'signature-background-remover.html': {
        title: 'Signature Background Remover',
        icon: '✍️',
        description: 'Remove the background from a signature photo and download a transparent PNG. Crop, despeckle, format options — 100% client-side, private.',
        keywords: ['signature', 'background', 'remover', 'transparent', 'png', 'handwriting', 'scan', 'document', 'nepal', 'हस्ताक्षर']
    },
    'passport-photo-sheet.html': {
        title: 'Passport Photo Print Sheet — 100% Private, No Upload',
        icon: '📸',
        description: 'Make multiple copies of one passport size photo on 4×6, A4, 5×7, or Letter paper. Rotation, flip, background color, brightness, contrast, corner marks — all in your browser.',
        keywords: ['passport', 'photo', 'print', 'sheet', 'crop', 'a4', '4x6', 'nepal', 'नागरिकता', 'id photo', 'visa', 'document', 'private', 'client-side']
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
    },
    'nepali-recipe-nutrition.html': {
        title: 'Nepali Recipe Nutrition Calculator',
        icon: '🍛',
        description: 'Calculate calories, protein, carbs and fat for Nepali dishes. Built-in library with official DFTQC data for sekuwa, sukuti, choyla, momo and more. 100% client-side.',
        keywords: ['nutrition', 'recipe', 'calorie', 'protein', 'nepali', 'food', 'dal bhat', 'sekuwa', 'sukuti', 'choyla', 'momo', 'dhido', 'gundruk', 'dftqc', 'calculator', 'macros']
    },
    'nepali-land-converter.html': {
    title: 'Nepali Land Area Converter',
    icon: '📐',
    description: 'Convert between Ropani, Aana, Paisa, Daam, Bigha, Kattha, Dhur, square feet, square meters and hectares. Cross-converts hill and Terai systems instantly. 100% client-side.',
    keywords: ['nepali', 'land', 'ropani', 'bigha', 'kattha', 'aana', 'paisa', 'daam', 'dhur', 'area', 'converter', 'square feet', 'hectare']
    }
};

// ========================================
// 4. CATEGORY MAP
// ========================================
const CATEGORY_MAP = {
    'dehydration-engine.html': 'SCIENCE',
    'strike-dip-converter.html': 'SCIENCE',
    'mineral-identifier.html': 'SCIENCE',
    'geological-time.html': 'SCIENCE',
    'himalayan-geology-tools.html': 'SCIENCE',
    'age-calculator.html': 'UTILITY',
    'ad-bs-converter.html': 'UTILITY',
    'qr-generator.html': 'UTILITY',
    'exif-stripper.html': 'PRIVACY',
    'image-compressor.html': 'MEDIA',
    'image-resizer-converter.html': 'MEDIA',
    'youtube-thumbnail-downloader.html': 'MEDIA',
    'pdf-toolkit.html': 'DOCUMENTS',
    'citizenship-pdf-maker.html': 'DOCUMENTS',
    'signature-remover.html': 'DOCUMENTS',
    'passport-photo-sheet.html': 'DOCUMENTS',
    'nepali-application-maker.html': 'DOCUMENTS',
    'rent-receipt-maker.html': 'DOCUMENTS',
    'nepali-number-to-words.html': 'WRITING',
    'color-studio.html': 'DESIGN'
};

// ========================================
// 5. STATE
// ========================================
let allTools = [];

// ========================================
// 6. INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('toolsGrid');
    if (!grid) return;
    showLoadingState();
    loadTools().catch(err => console.error('Tools init failed:', err));
});

// ========================================
// 7. HIGH-PERFORMANCE LOADING
// ========================================
async function loadTools() {
    const grid = document.getElementById('toolsGrid');
    if (!grid) return;

    try {
        // Load HTML tools from metadata
        TOOLS_LIST.filter(f => f.endsWith('.html')).forEach(filename => {
            const meta = HTML_TOOLS_META[filename] || {};
            allTools.push({
                filename,
                slug: filename.replace('.html', ''),
                title: meta.title || filename,
                icon: meta.icon || '🔧',
                description: meta.description || '',
                category: CATEGORY_MAP[filename] || 'TOOL',
                keywords: meta.keywords || [],
                isHtml: true
            });
        });

        // Load Markdown tools from GitHub (if any)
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
                    category: CATEGORY_MAP[filename] || 'TOOL',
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

        const mdResults = await Promise.all(fetchPromises);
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
// 8. RENDERING
// ========================================
function showLoadingState() {
    const grid = document.getElementById('toolsGrid');
    if (grid) {
        grid.innerHTML = `
            <div class="loading-state" style="grid-column: 1/-1;">
                <div class="spinner"></div>Loading tools...
            </div>
        `;
    }
}

function renderTools(tools) {
    const grid = document.getElementById('toolsGrid');
    if (!grid) return;

    if (tools.length === 0) {
        grid.innerHTML = '<p class="no-results" style="grid-column:1/-1; text-align:center; padding:2rem; color:var(--text-muted);">No tools found.</p>';
        return;
    }

    let html = '';
    tools.forEach(tool => {
        const href = tool.isHtml
            ? (CONFIG.TOOLS_BASE + tool.filename)
            : ('tool.html?slug=' + tool.slug);

        html += `
            <a href="${href}" class="tool-card" aria-label="Open ${tool.title}">
                <div class="tc-top">
                    <span class="tc-icon" aria-hidden="true">${tool.icon}</span>
                    <span class="tc-cat">${tool.category}</span>
                </div>
                <h3 class="tc-title">${tool.title}</h3>
                <p class="tc-desc">${tool.description}</p>
                <span class="tc-launch">Open Tool &rarr;</span>
            </a>
        `;
    });
    grid.innerHTML = html;
}

// ========================================
// 9. ROBUST FRONTMATTER PARSER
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
            let value = isMultiline
                ? multilineBuffer.join('\n').trim()
                : multilineBuffer.join(' ').trim();

            if ((value.startsWith('"') && value.endsWith('"')) ||
                (value.startsWith("'") && value.endsWith("'"))) {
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
