const fs = require('fs');
const path = require('path');

// ==========================================
// CONFIGURATION
// ==========================================
const BASE_URL = 'https://sasmitadhikari.com.np';
const TODAY = new Date().toISOString().split('T')[0];

// ==========================================
// 1. STATIC PAGES
// ==========================================
const staticPages = [
  { loc: '/', priority: '1.0', changefreq: 'daily' },
  { loc: '/notes.html', priority: '0.9', changefreq: 'daily' },
  { loc: '/gallery.html', priority: '0.8', changefreq: 'weekly' },
  { loc: '/tools.html', priority: '0.8', changefreq: 'monthly' }
];

// ==========================================
// 2. DYNAMIC PAGES (NOTES)
// ==========================================
let dynamicPages = [];
const manifestPath = path.join(__dirname, 'content', 'notes-manifest.json');
const notesDir = path.join(__dirname, 'content', 'notes');

if (fs.existsSync(manifestPath)) {
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    
    manifest.notes.forEach(slug => {
      const filePath = path.join(notesDir, `${slug}.md`);
      let lastmod = TODAY;
      
      // Try to extract the actual date from the note's frontmatter
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf8');
        const match = content.match(/^date:\s*["']?([^"'\n]+)["']?/m);
        if (match) {
          // Clean up the date to YYYY-MM-DD format
          lastmod = match[1].trim().split('T')[0]; 
        }
      }
      
      dynamicPages.push({
        // encodeURIComponent ensures Nepali/Unicode slugs don't break the XML
        loc: `/note.html?slug=${encodeURIComponent(slug)}`, 
        lastmod: lastmod,
        priority: '0.7',
        changefreq: 'monthly'
      });
    });
    console.log(`✅ Found ${dynamicPages.length} notes in manifest.`);
  } catch (e) {
    console.warn('⚠️ Could not parse notes manifest:', e.message);
  }
} else {
  console.warn('⚠️ notes-manifest.json not found. Skipping dynamic notes.');
}

// ==========================================
// 3. BUILD XML
// ==========================================
let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

[...staticPages, ...dynamicPages].forEach(page => {
  xml += '  <url>\n';
  xml += `    <loc>${BASE_URL}${page.loc}</loc>\n`;
  if (page.lastmod) xml += `    <lastmod>${page.lastmod}</lastmod>\n`;
  if (page.changefreq) xml += `    <changefreq>${page.changefreq}</changefreq>\n`;
  if (page.priority) xml += `    <priority>${page.priority}</priority>\n`;
  xml += '  </url>\n';
});

xml += '</urlset>\n';

// ==========================================
// 4. SAVE FILE
// ==========================================
const outputPath = path.join(__dirname, 'sitemap.xml');
fs.writeFileSync(outputPath, xml);
console.log(`🎉 Sitemap successfully generated at ${outputPath} with ${staticPages.length + dynamicPages.length} URLs.`);
