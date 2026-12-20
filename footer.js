// ========================================
// FOOTER.JS (Production-Ready)
// ========================================
// Automatically populates footer from settings.json
// Features: Expanded icon support, XSS protection, and graceful fallbacks.
(function () {
    'use strict';
    
    // Guard against double execution
    if (window.__footerLoaded) return;
    window.__footerLoaded = true;

    // ========================================
    // CONFIGURATION & DATA
    // ========================================
    const CONFIG = {
        settingsUrl: 'settings.json',
        fallbackYear: new Date().getFullYear()
    };

    // Expanded Icon Map (Add more as needed)
    const ICON_MAP = {
        'Email': '✉️', 'Facebook': '📘', 'Twitter': '🐦', 'X': '🐦',
        'Instagram': '📸', 'LinkedIn': '💼', 'GitHub': '💻',
        'YouTube': '📺', 'TikTok': '🎵', 'Pinterest': '📌',
        'Reddit': '👽', 'WhatsApp': '💬', 'Telegram': '✈️',
        'Discord': '🎮', 'Spotify': '🎧', 'CodePen': '✒️',
        'StackOverflow': '📚', 'Medium': '✍️', 'Dev.to': '👩‍💻',
        'Dribbble': '🏀', 'Behance': '🎨', 'Twitch': '🎮'
    };

    // ========================================
    // SECURITY: HTML Escaper
    // ========================================
    // Prevents XSS if settings.json is ever compromised
    function escapeHtml(text) {
        if (!text) return '';
        return String(text)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // ========================================
    // MAIN LOGIC
    // ========================================
    document.addEventListener('DOMContentLoaded', async () => {
        
        // 1. Ensure footer structure exists (inject only if missing)
        if (!document.querySelector('.site-footer')) {
            const footerHTML = `
                <footer class="site-footer">
                    <div class="footer-social" id="footerSocial"></div>
                    <div class="footer-links" id="footerLinks"></div>
                    <p class="footer-copy">&copy; <span id="currentYear"></span> Sasmit Adhikari. All rights reserved.</p>
                </footer>
            `;
            document.body.insertAdjacentHTML('beforeend', footerHTML);
        }

        try {
            // 2. Fetch Settings
            const response = await fetch(CONFIG.settingsUrl);
            if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            const settings = await response.json();

            // 3. Render Social Icons
            const socialEl = document.getElementById('footerSocial');
            if (socialEl && Array.isArray(settings.socialMedia)) {
                const activeSocials = settings.socialMedia.filter(s => s.active);
                
                if (activeSocials.length > 0) {
                    socialEl.innerHTML = activeSocials.map(s => {
                        const name = escapeHtml(s.name);
                        const url = escapeHtml(s.url);
                        const icon = ICON_MAP[s.name] || '🔗'; // Fallback to link emoji
                        const isExternal = !url.startsWith('mailto:') && !url.startsWith('tel:');
                        
                        return `<a href="${url}" 
                            ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''} 
                            class="social-icon" 
                            title="${name}" 
                            aria-label="Visit ${name} profile">
                            ${icon}
                        </a>`;
                    }).join('');
                }
            }

            // 4. Render Footer Links
            const linksEl = document.getElementById('footerLinks');
            if (linksEl && Array.isArray(settings.footerLinks)) {
                const activeLinks = settings.footerLinks.filter(l => l.active);
                
                if (activeLinks.length > 0) {
                    linksEl.innerHTML = activeLinks.map(l => {
                        const name = escapeHtml(l.name);
                        const url = escapeHtml(l.url);
                        return `<a href="${url}" class="footer-link-item">${name}</a>`;
                    }).join('');
                }
            }

            // 5. Update Year
            const yearEl = document.getElementById('currentYear');
            if (yearEl) {
                yearEl.textContent = CONFIG.fallbackYear;
            }

        } catch (err) {
            console.error('[Footer.js] Failed to load settings:', err);
            
            // Graceful Fallback: If settings.json fails, ensure at least the year is correct
            const yearEl = document.getElementById('currentYear');
            if (yearEl) yearEl.textContent = CONFIG.fallbackYear;
            
            // Optional: Show a basic message if links fail to load
            const linksEl = document.getElementById('footerLinks');
            if (linksEl && !linksEl.innerHTML.trim()) {
                linksEl.innerHTML = '<a href="legal.html?page=privacy" class="footer-link-item">Privacy</a>';
            }
        }
    });
})();
