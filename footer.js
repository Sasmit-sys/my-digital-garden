document.addEventListener('DOMContentLoaded', async () => {
    // 1. Inject the footer HTML structure automatically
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
        const settings = await response.json();
        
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
            
            socialContainer.innerHTML = settings.socialMedia
                .filter(social => social.active)
                .map(social => `
                    <a href="${social.url}" target="_blank" rel="noopener noreferrer" class="social-icon" title="${social.name}" aria-label="${social.name}">
                        ${iconMap[social.name] || '🔗'}
                    </a>
                `).join('');
        }

        // --- Populate Footer Links ---
        const linksContainer = document.getElementById('footerLinks');
        if (linksContainer && settings.footerLinks) {
            linksContainer.innerHTML = settings.footerLinks
                .filter(link => link.active)
                .map(link => `<a href="${link.url}">${link.name}</a>`)
                .join(' <span style="color: var(--border);">|</span> ');
        }

        // --- Set Current Year ---
        const yearEl = document.getElementById('currentYear');
        if (yearEl) {
            yearEl.textContent = new Date().getFullYear();
        }

    } catch (error) {
        console.error('Failed to load footer settings:', error);
    }
});
