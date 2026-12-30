const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://sasmitadhikari.com.np';
const TODAY = new Date().toISOString().split('T')[0];

// 1. Core Static Pages
const staticPages = [
  { loc: '/', changefreq: 'weekly', priority: '1.0' },
  { loc: '/index.html', changefreq: 'weekly', priority: '1.0' },
  { loc: '/notes.html', changefreq: 'weekly', priority: '0.9' },
  { loc: '/gallery.html', changefreq: 'weekly', priority: '0.8' },
  { loc: '/tools.html', changefreq: 'weekly', priority: '0.8' },
  { loc: '/admin-nav.html', changefreq: 'monthly', priority: '0.3' }
];

let urls = [...staticPages];

// 2. Standalone HTML Tools in Root (e.g., age-calculator.html, nepali-converter.html)
const excludeFiles = ['index.html', 'notes.html', 'gallery.html', 'tools.html', 'admin-nav.html', 'sitemap.xml', '404.html', 'generate-sitemap.js'];
const rootFiles = fs.readdirSync('.').filter(f => f.endsWith('.html') && !excludeFiles.includes(f));
rootFiles.forEach(file => {
  urls.push({ loc: `/${file}`, changefreq: 'monthly', priority: '0.7' });
});

// 3. CMS Content: Notes
const notesDir = './content/notes';
if (fs.existsSync(notesDir)) {
  fs.readdirSync(notesDir).forEach(file => {
    if (file.endsWith('.md')) {
      const slug = path.basename(file, '.md');
      urls.push({ loc: `/note.html?slug=${slug}`, changefreq: 'monthly', priority: '0.6' });
    }
  });
}

// 4. CMS Content: Tools (Markdown-based)
const toolsDir = './content/tools';
if (fs.existsSync(toolsDir)) {
  fs.readdirSync(toolsDir).forEach(file => {
    if (file.endsWith('.md')) {
      const slug = path.basename(file, '.md');
      urls.push({ loc: `/tool.html?slug=${slug}`, changefreq: 'monthly', priority: '0.6' });
    }
  });
}

// 5. CMS Content: Gallery
const galleryDir = './content/gallery';
if (fs.existsSync(galleryDir)) {
  fs.readdirSync(galleryDir).forEach(file => {
    if (file.endsWith('.md')) {
      const slug = path.basename(file, '.md');
      // Adjust this URL pattern if your gallery uses a different slug structure
      urls.push({ loc: `/gallery.html?slug=${slug}`, changefreq: 'monthly', priority: '0.6' });
    }
  });
}

// Generate XML
let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
urls.forEach(url => {
  xml += `  <url>\n`;
  xml += `    <loc>${BASE_URL}${url.loc}</loc>\n`;
  xml += `    <lastmod>${TODAY}</lastmod>\n`;
  xml += `    <changefreq>${url.changefreq}</changefreq>\n`;
  xml += `    <priority>${url.priority}</priority>\n`;
  xml += `  </url>\n`;
});
xml += `</urlset>\n`;

fs.writeFileSync('sitemap.xml', xml);
console.log('✅ Sitemap generated successfully with', urls.length, 'URLs!');
