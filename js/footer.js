// ========================================
// FOOTER.JS (Production-Ready v2)
// ========================================
// Automatically populates footer from settings.json
// Features: Case-insensitive matching, caching, XSS protection, and graceful fallbacks.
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
        cacheKey: 'footer_settings_cache',
        cacheDuration: 5 * 60 * 1000, // Cache for 5 minutes
        fallbackYear: new Date().getFullYear()
    };

    // Expanded Icon Map (keys normalized to lowercase for case-insensitive matching)
    const ICON_MAP = {
        'email': '✉️', 'facebook': '📘', 'twitter': '🐦', 'x': '🐦',
        'instagram': '📸', 'linkedin': '💼', 'github': '💻',
        'youtube': '📺', 'tiktok': '🎵', 'pinterest': '📌',
        'reddit': '👽', 'whatsapp': '💬', 'telegram': '✈️',
        'discord': '🎮', 'spotify': '🎧', 'codepen': '✒️',
        'stackoverflow': '📚', 'medium': '✍️', 'dev.to': '👩‍💻',
        'dribbble': '🏀', 'behance': '🎨', 'twitch': '🎮'
    };

    // ========================================
    // SECURITY: HTML Escaper
    // ========================================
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
    // UTILITY: Case-insensitive icon lookup
    // ========================================
    function getIcon(name) {
        if (!name) return '🔗';
        const normalizedName = name.toLowerCase().trim();
        return ICON_MAP[normalizedName] || '🔗';
    }

    // ========================================
    // UTILITY: Check if URL is external
    // ========================================
    function isExternalUrl(url) {
        if (!url) return false;
        const lowerUrl = url.toLowerCase().trim();
        return !lowerUrl.startsWith('mailto:') && 
               !lowerUrl.startsWith('tel:') && 
               !lowerUrl.startsWith('#') &&
               !lowerUrl.startsWith('/');
    }

    // ========================================
    // CACHING: Get settings with cache support
    // ========================================
    async function getSettings() {
        // Check cache first
        try {
            const cached = localStorage.getItem(CONFIG.cacheKey);
            if (cached) {
                const { data, timestamp } = JSON.parse(cached);
                if (Date.now() - timestamp < CONFIG.cacheDuration) {
                    return data;
                }
            }
        } catch (e) {
            // localStorage might be disabled
        }

        // Fetch fresh data
        const response = await fetch(CONFIG.settingsUrl);
        if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

        const settings = await response.json();

        // Store in cache
        try {
            localStorage.setItem(CONFIG.cacheKey, JSON.stringify({
                data: settings,
                timestamp: Date.now()
            }));
        } catch (e) {
            // Ignore cache errors
        }

        return settings;
    }

    // ========================================
    // MAIN LOGIC
    // ========================================
    document.addEventListener('DOMContentLoaded', async () => {

        // 1. Ensure footer structure exists (inject only if missing)
        // CHANGED: skip injection on new .app-shell pages so it doesn't duplicate the sidebar footer
        if (!document.querySelector('.site-footer') && !document.querySelector('.app-shell')) {
            const footerHTML = `
                <footer class="site-footer" role="contentinfo" aria-label="Site footer">
                    <div class="footer-social" id="footerSocial"></div>
                    <div class="footer-links" id="footerLinks"></div>
                    <p class="footer-copy">&copy; <span id="currentYear"></span> Sasmit Adhikari. All rights reserved.</p>
                </footer>
            `;
            document.body.insertAdjacentHTML('beforeend', footerHTML);
        }

        try {
            // 2. Fetch Settings (with caching)
            const settings = await getSettings();

            // 3. Render Social Icons
            const socialEl = document.getElementById('footerSocial');
            if (socialEl && Array.isArray(settings.socialMedia)) {
                const activeSocials = settings.socialMedia.filter(s => s && s.active);

                if (activeSocials.length > 0) {
                    socialEl.innerHTML = activeSocials.map(s => {
                        const name = s.name || 'Unknown';
                        const url = s.url || '#';
                        const icon = getIcon(name);
                        const external = isExternalUrl(url);

                        return `<a href="${escapeHtml(url)}" 
                            ${external ? 'target="_blank" rel="noopener noreferrer"' : ''} 
                            class="social-icon" 
                            title="${escapeHtml(name)}" 
                            aria-label="Visit ${escapeHtml(name)} profile">
                            ${icon}
                        </a>`;
                    }).join('');
                }
            }

            // 4. Render Footer Links
            const linksEl = document.getElementById('footerLinks');
            if (linksEl && Array.isArray(settings.footerLinks)) {
                const activeLinks = settings.footerLinks.filter(l => l && l.active);

                if (activeLinks.length > 0) {
                    linksEl.innerHTML = activeLinks.map(l => {
                        const name = l.name || 'Link';
                        const url = l.url || '#';
                        return `<a href="${escapeHtml(url)}" class="footer-link-item">${escapeHtml(name)}</a>`;
                    }).join('');
                }
            }

            // 5. Update Year (with auto-update on midnight)
            updateYear();
            scheduleYearUpdate();

        } catch (err) {
            console.error('[Footer.js] Failed to load settings:', err);

            // Graceful Fallback
            updateYear();

            const linksEl = document.getElementById('footerLinks');
            if (linksEl && !linksEl.innerHTML.trim()) {
                linksEl.innerHTML = '<a href="legal.html?page=privacy" class="footer-link-item">Privacy</a>';
            }
        }
    });

    // ========================================
    // YEAR MANAGEMENT
    // ========================================
    function updateYear() {
        const yearEl = document.getElementById('currentYear');
        if (yearEl) {
            yearEl.textContent = new Date().getFullYear();
        }
    }

    function scheduleYearUpdate() {
        // Calculate time until midnight
        const now = new Date();
        const midnight = new Date(now);
        midnight.setHours(24, 0, 0, 0);
        const msUntilMidnight = midnight - now;

        // Schedule update at midnight
        setTimeout(() => {
            updateYear();
            // Schedule next day's update
            scheduleYearUpdate();
        }, msUntilMidnight);
    }
})();
