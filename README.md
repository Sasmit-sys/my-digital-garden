# 🌿 Sasmit's Digital Garden

> *"All that is, ever was, or ever will be."*

**Live Website:** [sasmitadhikari.com.np](https://sasmitadhikari.com.np)

*Built with care, curiosity, and a love for the open web.*

---

Welcome to my corner of the internet. Unlike a traditional blog, this digital garden is a living collection of evolving thoughts, visual moments, and interactive tools. It is designed to be a calm, privacy-first space for learning, sharing, and solving everyday problems—especially for users in Nepal.

## ✨ Features

- 📝 **Evolving Notes:** Thoughts, articles, and documentation categorized by their growth stage (Seedling, Budding, Evergreen).
- 🖼️ **Visual Gallery:** A masonry-style collection of photography and visual memories.
- 🛠️ **Interactive Tools:** A suite of privacy-first, 100% client-side utilities. No data is ever sent to a server.
  - 📐 **Nepali Land Area Converter:** Convert between Ropani, Aana, Paisa, Daam, Bigha, Kattha, Dhur, and metric units.
  - 🍛 **Nepali Recipe Nutrition Calculator:** Calculate calories and macros for traditional dishes using DFTQC and USDA data.
- 🌗 **Adaptive Theme:** Beautiful, seamless Light and Dark mode support.
- 🔍 **Instant Search:** Fast, client-side search across all notes, tools, and gallery items.
- 📱 **Fully Responsive:** Optimized for both desktop and mobile with a custom floating navigation dock.

## 🛠️ Tech Stack

- **Core:** HTML5, CSS3, Vanilla JavaScript (No heavy frameworks, ensuring lightning-fast load times).
- **CMS:** [Sveltia CMS](https://github.com/sveltia/sveltia-cms) for seamless GitHub-backed content management.
- **Automation:** GitHub Actions for automatic sitemap generation.
- **Hosting:** GitHub Pages.

## 📂 Project Structure

```text
my-digital-garden/
├── admin/             # Sveltia CMS configuration
├── content/           # Markdown files for Notes, Gallery, and Categories
├── css/               # Global styles and design tokens
├── js/                # Core scripts (app.js, theme.js, search, etc.)
├── tools/             # Standalone client-side tool pages
├── images/            # Uploaded media
├── robots.txt         # Search engine crawling rules (blocks AI scrapers)
├── sitemap.xml        # Auto-generated sitemap for Google Search Console
└── index.html         # Homepage
