(function () {
    if (window.__footerLoaded) return; // guard against double-run
    window.__footerLoaded = true;

    document.addEventListener('DOMContentLoaded', async () => {
        // 1. Ensure footer structure exists (inject only if missing)
        if (!document.querySelector('.site-footer')) {
            document.body.insertAdjacentHTML('beforeend', `
                <footer class="site-footer">
                    <div class="footer-social" id="footerSocial"></div>
                    <div class="footer-links" id="footerLinks"></div>
                    <p class="footer-copy">&copy; <span id="currentYear"></span> Sasmit Adhikari. All rights reserved.</p>
                </footer>
            `);
        }

        try {
            const response = await fetch('settings.json');
            if (!response.ok) throw new Error('settings.json not found (' + response.status + ')');
            const settings = await response.json();

            const iconMap = {
                'Email': '✉️', 'Facebook': '📘', 'Twitter': '🐦',
                'Instagram': '📸', 'LinkedIn': '💼', 'GitHub': '💻'
            };

            // 2. Social icons (CLEAR then fill)
            const socialEl = document.getElementById('footerSocial');
            if (socialEl) {
                socialEl.innerHTML = (settings.socialMedia || [])
                    .filter(s => s.active)
                    .map(s => `<a href="${s.url}" ${s.url.startsWith('mailto:') ? '' : 'target="_blank" rel="noopener noreferrer"'} class="social-icon" title="${s.name}" aria-label="${s.name}">${iconMap[s.name] || '🔗'}</a>`)
                    .join('');
            }

            // 3. Footer links (CLEAR then fill)
            const linksEl = document.getElementById('footerLinks');
            if (linksEl) {
                linksEl.innerHTML = (settings.footerLinks || [])
                    .filter(l => l.active)
                    .map(l => `<a href="${l.url}">${l.name}</a>`)
                    .join('');
            }

            // 4. Year
            const yearEl = document.getElementById('currentYear');
            if (yearEl) yearEl.textContent = new Date().getFullYear();

        } catch (err) {
            console.error('Footer error:', err);
        }
    });
})();
