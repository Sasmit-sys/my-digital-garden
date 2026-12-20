document.addEventListener('DOMContentLoaded', async () => {
    // 1. Inject the footer HTML structure if it doesn't exist
    if (!document.querySelector('.site-footer')) {
        const footerHTML = `
            <footer class="site-footer">
                <div class="footer-social" id="footerSocial"></div>
                <div class="footer-links" id="footerLinks"></div>
                <p>&copy; <span id="currentYear"></span> Sasmit Adhikari. All rights reserved.</p>
            </footer>
        `;
        document.body.insertAdjacentHTML('beforeend', footerHTML);
    }

    // 2. Fetch settings and populate the footer
    try {
        const response = await fetch('settings.json');
        
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const settings = await response.json();
        
        // --- Populate Social Icons ---
        const socialContainer = document.getElementById('footerSocial');
        if (socialContainer && settings.socialMedia) {
            const iconMap = { 'Email': '✉️', 'Facebook': '📘', 'Twitter': '🐦', 'Instagram': '📸', 'LinkedIn': '💼', 'GitHub': '💻' };
            socialContainer.innerHTML = settings.socialMedia
                .filter(social => social.active)
                .map(social => `<a href="${social.url}" target="_blank" rel="noopener noreferrer" class="social-icon" title="${social.name}">${iconMap[social.name] || '🔗'}</a>`)
                .join('');
        }

        // --- Populate Footer Links ---
        const linksContainer = document.getElementById('footerLinks');
        if (linksContainer && settings.footerLinks) {
            linksContainer.innerHTML = settings.footerLinks
                .filter(link => link.active)
                .map(link => `<a href="${link.url}">${link.name}</a>`)
                .join(' <span style="color: var(--border); margin: 0 0.5rem;">|</span> ');
        }

        // --- Set Current Year ---
        const yearEl = document.getElementById('currentYear');
        if (yearEl) yearEl.textContent = new Date().getFullYear();

    } catch (error) {
        // THIS IS THE NEW PART: It writes the error directly to the screen!
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = "position: fixed; top: 0; left: 0; width: 100%; background: #ef4444; color: white; padding: 1rem; text-align: center; font-weight: bold; z-index: 99999; font-family: monospace;";
        errorDiv.innerHTML = `❌ FOOTER ERROR: Could not load settings.json. <br> Details: ${error.message} <br> (Check that settings.json is in the root folder and spelled correctly)`;
        document.body.prepend(errorDiv);
    }
});
