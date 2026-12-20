console.log("🚀 [footer.js] Script loaded and running...");

document.addEventListener('DOMContentLoaded', async () => {
    console.log("🔍 [footer.js] DOM is ready. Looking for footer...");

    // 1. Inject the footer HTML structure if it doesn't exist
    if (!document.querySelector('.site-footer')) {
        console.log("⚠️ [footer.js] No .site-footer found in HTML. Injecting it now...");
        const footerHTML = `
            <footer class="site-footer">
                <div class="footer-social" id="footerSocial"></div>
                <div class="footer-links" id="footerLinks"></div>
                <p>&copy; <span id="currentYear"></span> Sasmit Adhikari. All rights reserved.</p>
            </footer>
        `;
        document.body.insertAdjacentHTML('beforeend', footerHTML);
    } else {
        console.log("✅ [footer.js] Found existing .site-footer in HTML.");
    }

    // 2. Fetch settings and populate the footer
    try {
        console.log("📡 [footer.js] Attempting to fetch settings.json...");
        const response = await fetch('settings.json');
        
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status} ${response.statusText}`);
        }
        
        const settings = await response.json();
        console.log("✅ [footer.js] settings.json loaded successfully!", settings);
        
        // --- Populate Social Icons ---
        const socialContainer = document.getElementById('footerSocial');
        if (socialContainer && settings.socialMedia) {
            const iconMap = {
                'Email': '✉️',
                'Facebook': '📘',
                'Twitter': '🐦',
                'Instagram': '📸',
                'LinkedIn': '💼',
                'GitHub': '💻'
            };
            
            const activeSocials = settings.socialMedia.filter(social => social.active);
            console.log(`🔗 [footer.js] Found ${activeSocials.length} active social links.`);
            
            socialContainer.innerHTML = activeSocials.map(social => `
                <a href="${social.url}" target="_blank" rel="noopener noreferrer" class="social-icon" title="${social.name}" aria-label="${social.name}">
                    ${iconMap[social.name] || '🔗'}
                </a>
            `).join('');
        }

        // --- Populate Footer Links ---
        const linksContainer = document.getElementById('footerLinks');
        if (linksContainer && settings.footerLinks) {
            const activeLinks = settings.footerLinks.filter(link => link.active);
            console.log(`🔗 [footer.js] Found ${activeLinks.length} active footer links.`);
            
            linksContainer.innerHTML = activeLinks
                .map(link => `<a href="${link.url}">${link.name}</a>`)
                .join(' <span style="color: var(--border); margin: 0 0.5rem;">|</span> ');
        }

        // --- Set Current Year ---
        const yearEl = document.getElementById('currentYear');
        if (yearEl) {
            yearEl.textContent = new Date().getFullYear();
        }
        console.log("🎉 [footer.js] Footer setup complete!");

    } catch (error) {
        console.error("❌ [footer.js] FAILED to load footer settings:", error);
        console.error("💡 TIP: Make sure 'settings.json' is in the root folder, spelled exactly like that, and you are viewing the site via a web server (like GitHub Pages or VS Code Live Server), not directly from your hard drive (file://).");
    }
});
