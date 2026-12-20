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
    'image-resizer-converter.html',
    'youtube-thumbnail-downloader.html',
    'strike-dip-converter.html',
    'mineral-identifier.html',
    'geological-time.html',
    'himalayan-geology-tools.html',
    'color-picker.md',
    'color-blender.md'
];

// Rich, SEO-optimized metadata with keywords for instant findability
const HTML_TOOLS_META = {
    'nepali-converter.html': {
        title: 'Nepali Roman to Unicode Converter',
        icon: '🇳🇵',
        description: 'Type in English, get perfect Nepali Unicode instantly. Accurate phonetic conversion with large text boxes for easy writing and copying.',
        keywords: ['nepali', 'unicode', 'roman', 'typing', 'converter', 'devanagari', 'nepali typing', 'romanized nepali', 'translate']
    },
    'age-calculator.html': {
        title: 'Advanced Age Calculator (AD & BS)',
        icon: '🎂',
        description: 'Calculate exact age with live seconds, birthday countdown, zodiac sign, and life stats. Supports both English (AD) and Nepali (BS) calendars.',
        keywords: ['age', 'calculator', 'nepali', 'bs', 'ad', 'birthday', 'zodiac', 'birth date', 'years old', 'bikram sambat']
    },
    'qr-generator.html': {
        title: 'Free QR Code Generator',
        icon: '🔳',
        description: 'Generate beautiful, customizable QR codes for URLs, text, emails, and WiFi. Choose colors, size, and error correction. Free and fast.',
        keywords: ['qr', 'code', 'generator', 'create', 'custom', 'url', 'text', 'wifi', 'download', 'free', 'scanner']
    },
    'ad-bs-converter.html': {
        title: 'BS to AD Date Converter',
        icon: '📅',
        description: 'Convert dates between AD (English) and BS (Nepali) calendars instantly with 100% accurate historical data.',
        keywords: ['date', 'converter', 'bs', 'ad', 'nepali', 'english', 'calendar', 'bikram sambat', 'gregorian', 'convert']
    },
    'exif-stripper.html': {
        title: 'EXIF Data Stripper & Metadata Remover',
        icon: '🛡️',
        description: 'Remove hidden metadata, GPS location, and camera details from your photos instantly. 100% private, all processing happens in your browser.',
        keywords: ['exif', 'metadata', 'remover', 'stripper', 'gps', 'location', 'privacy', 'photo', 'image', 'clean', 'security']
    },
    'nepali-number-to-words.html': {
        title: 'Nepali Number to Words Converter',
        icon: '🔢',
        description: 'Convert numbers to words in English and Nepali. Supports Lakh, Crore, Arba, Kharba. Perfect for cheques, invoices, and legal documents.',
        keywords: ['number', 'words', 'nepali', 'converter', 'cheque', 'invoice', 'lakh', 'crore', 'arba', 'kharba', 'rs to words', 'spelling']
    },
    'image-compressor.html': {
        title: 'Free Image Compressor',
        icon: '🗜️',
        description: 'Reduce image file size by up to 90% without losing visible quality. Supports JPG, PNG, WebP. 100% private, works offline.',
        keywords: ['image', 'compressor', 'reduce', 'size', 'jpg', 'png', 'webp', 'optimize', 'photo', 'compress', 'free', 'shrink']
    },
    'image-resizer-converter.html': {
        title: 'Image Resizer & Format Converter',
        icon: '📐',
        description: 'Resize images to exact dimensions and convert between JPG, PNG, WebP formats in one step. Perfect for social media and websites.',
        keywords: ['image', 'resizer', 'converter', 'resize', 'convert', 'dimensions', 'jpg to png', 'png to webp', 'webp to jpg', 'format', 'size', 'pixels']
    },
    'youtube-thumbnail-downloader.html': { 
        title: 'YouTube Thumbnail Downloader',
        icon: '📺',
        description: 'Download high-quality thumbnails from any YouTube video instantly. Get Max, HD, SD, and MQ resolutions for free. No signup required.',
        keywords: ['youtube', 'thumbnail', 'downloader', 'grabber', 'video', 'preview', 'image', 'hd', 'max resolution', 'free', 'save', 'yt', 'cover']
    },
    'strike-dip-converter.html': { 
        title: 'Strike & Dip Converter',
        icon: '🧭',
        description: 'Convert geological measurements between Quadrant (N30°E, 45°SE) and Azimuth (030/45) notation. Perfect for field geologists and students.',
        keywords: ['strike', 'dip', 'converter', 'geology', 'quadrant', 'azimuth', 'right hand rule', 'structural geology', 'field geology', 'compass', 'measurement', 'geological']
    },
    'mineral-identifier.html': { 
        title: 'Mineral Identification Helper',
        icon: '🔬',
        description: 'Interactive mineral ID tool. Filter by hardness, streak, cleavage, luster, and special properties to identify 22 common rock-forming minerals.',
        keywords: ['mineral', 'identification', 'ID', 'geology', 'rock forming', 'mohs', 'hardness', 'streak', 'cleavage', 'luster', 'quartz', 'feldspar', 'mica', 'mineral properties']
    },
    'geological-time.html': {
        title: 'Geological Time Scale Explorer',
        icon: '🌍',
        description: 'Interactive geological time scale with deep time calculator, radiometric dating tool, era comparator, and quiz mode. Explore Earth\'s 4.54 billion-year history.',
        keywords: ['geological', 'time', 'scale', 'explorer', 'calculator', 'radiometric', 'dating', 'deep time', 'era', 'period', 'epoch', 'eon', 'fossil', 'extinction', 'jurassic', 'cretaceous', 'cambrian', 'earth history', 'million years']
    },
    'himalayan-geology-tools.html': {
    title: 'Himalayan Geology Field Tools',
    icon: '🏔️',
    description: 'Specialized Nepal geology tools: Siwalik sediment classifier (Lower/Middle/Upper), thrust dip calculator (MFT/MBT/MCT/STDS), apparent dip solver, and offline field log with CSV export.',
    keywords: ['siwalik', 'churia', 'himalayan', 'geology', 'thrust', 'dip', 'apparent dip', 'MBT', 'MCT', 'MFT', 'STDS', 'nepal', 'structural geology', 'sediment', 'classifier', 'field log', 'tribhuvan']
}
};

let allTools = [];

document.addEventListener('DOMContentLoaded', async () => {
    await loadTools();
    setupSearch(); // Initialize the live search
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
                    keywords: meta.keywords || [],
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
            // Parse keywords from CMS if they exist, otherwise empty array
            data.keywords = data.keywords ? data.keywords.split(',').map(k => k.trim().toLowerCase()) : [];
            
            if (data.title) {
                allTools.push(data);
            }
        }
        
        renderTools(allTools);
    } catch (error) {
        console.error('Error loading tools:', error);
        document.getElementById('toolsGrid').innerHTML = '<p class="no-results" style="text-align:center; grid-column: 1/-1;">Could not load tools.</p>';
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
        grid.innerHTML = '<p class="no-results" style="text-align:center; grid-column: 1/-1; padding: 2rem; color: var(--text-secondary);">No tools found matching your search.</p>';
        return;
    }
    
    tools.forEach(tool => {
        const card = document.createElement('a');
        card.className = 'tool-card';
        card.href = tool.isHtml ? tool.filename : `tool.html?slug=${tool.slug}`;

        const icon = document.createElement('div');
        icon.className = 'tool-icon';
        icon.textContent = tool.icon || '🔧';

        const title = document.createElement('h3');
        title.className = 'tool-title';
        title.textContent = tool.title || '';

        const description = document.createElement('p');
        description.className = 'tool-desc';
        description.textContent = tool.description || '';

        card.append(icon, title, description);
        
        grid.appendChild(card);
    });
}

// Live Search Functionality
function setupSearch() {
    const searchInput = document.getElementById('toolsSearch');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase().trim();
            
            const filtered = allTools.filter(tool => {
                const matchTitle = (tool.title || '').toLowerCase().includes(searchTerm);
                const matchDesc = (tool.description || '').toLowerCase().includes(searchTerm);
                const keywords = Array.isArray(tool.keywords) ? tool.keywords : [];
                const matchKeywords = keywords.some(keyword =>
                    String(keyword || '').toLowerCase().includes(searchTerm)
                );
                
                return matchTitle || matchDesc || matchKeywords;
            });
            
            renderTools(filtered);
        });
    }
}
