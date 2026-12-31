// ========================================
// FOOTER.JS (Production-Ready v3)
// ========================================
// Automatically populates footer from settings.json
// Features: Lucide icons, automatic centering, caching, and dual-layout support.
(function () {
    'use strict';
    if (window.__footerLoaded) return;
    window.__footerLoaded = true;

    const CONFIG = {
        cacheKey: 'footer_settings_cache_v3',
        cacheDuration: 24 * 60 * 60 * 1000 // Cache for 24 hours
    };

    // Lucide Icon Map (Maps platform names to Lucide icon names)
    const ICON_MAP = {
        'email': 'mail', 'facebook': 'facebook', 'twitter': 'twitter', 'x': 'twitter',
        'instagram': 'instagram', 'linkedin': 'linkedin', 'github': 'github',
        'youtube': 'youtube', 'tiktok': 'tiktok', 'pinterest': 'pinterest',
        'reddit': 'reddit', 'whatsapp': 'message-circle', 'telegram': 'send',
        'discord': 'message-square', 'spotify': 'music', 'medium': 'book-open',
        'codepen': 'codepen', 'stackoverflow': 'code', 'dev.to': 'codepen',
        'dribbble': 'dribbble', 'behance': 'behance', 'twitch': 'twitch'
    };

    function escapeHtml(text) {
        if (!text) return '';
        return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
    }

    function getLucideIcon(name) {
        if (!name) return 'link';
        return ICON_MAP[name.toLowerCase().trim()] || 'link';
    }

    function isExternalUrl(url) {
        if (!url) return false;
        const lowerUrl = url.toLowerCase().trim();
        return !lowerUrl.startsWith('mailto:') && !lowerUrl.startsWith('tel:') && !lowerUrl.startsWith('#') && !lowerUrl.startsWith('/');
    }

    // Smart URL resolver: works from root or /tools/ subfolder
    function getSettingsUrl() {
        const path = window.location.pathname;
        if (path.includes('/tools/') || path.includes('/notes/') || path.includes('/gallery/')) {
            return '../settings.json';
        }
        return 'settings.json';
    }

    async function getSettings() {
        try {
            const cached = localStorage.getItem(CONFIG.cacheKey);
            if (cached) {
                const { data, timestamp } = JSON.parse(cached);
                if (Date.now() - timestamp < CONFIG.cacheDuration) return data;
            }
        } catch (e) {}

        const response = await fetch(getSettingsUrl());
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const settings = await response.json();

        try {
            localStorage.setItem(CONFIG.cacheKey, JSON.stringify({ data: settings, timestamp: Date.now() }));
        } catch (e) {}
        return settings;
    }

    // Inject clean, centralized styles for standalone footers
    function injectFooterStyles() {
        if (document.getElementById('footer-injected-styles')) return;
        const style = document.createElement('style');
        style.id = 'footer-injected-styles';
        style.textContent = `
            .site-footer {
                text-align: center;
                padding: 2rem 1rem;
                margin-top: auto;
                color: var(--text-muted, #6b7280);
                font-size: 0.85rem;
                border-top: 1px solid var(--border-subtle, #e5e7eb);
            }
            .footer-social {
                display: flex;
                justify-content: center;
                gap: 1rem;
                margin-bottom: 1rem;
            }
            .footer-social a {
                color: var(--text-muted, #6b7280);
                transition: color 0.2s ease, transform 0.2s ease;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                text-decoration: none;
            }
            .footer-social a:hover {
                color: var(--accent, #f59e0b);
                transform: translateY(-2px);
            }
            .footer-social svg { width: 18px; height: 18px; }
            .footer-links {
                display: flex;
                justify-content: center;
                flex-wrap: wrap;
                gap: 0.5rem;
                margin-bottom: 0.75rem;
            }
            .footer-links a {
                color: var(--text-muted, #6b7280);
                text-decoration: none;
                transition: color 0.2s ease;
            }
            .footer-links a:hover { color: var(--accent, #f59e0b); }
            .footer-links .dot { opacity: 0.4; margin: 0 0.25rem; }
            .footer-copy { margin: 0; font-size: 0.8rem; opacity: 0.8; }
        `;
        document.head.appendChild(style);
    }

    function renderIcons() {
        if (window.lucide) lucide.createIcons();
    }

    document.addEventListener('DOMContentLoaded', async () => {
        injectFooterStyles();

        try {
            const settings = await getSettings();
            const year = new Date().getFullYear();

            // --- 1. Handle New Sidebar Footer (#social-row, #foot-line) ---
            const socialRow = document.getElementById('social-row');
            const footLine = document.getElementById('foot-line');
            
            if (socialRow && Array.isArray(settings.socialMedia)) {
                const activeSocials = settings.socialMedia.filter(s => s && s.active);
                socialRow.innerHTML = activeSocials.map(s => {
                    const name = s.name || 'Link';
                    const url = s.url || '#';
                    const icon = getLucideIcon(name);
                    const external = isExternalUrl(url);
                    return `<a href="${escapeHtml(url)}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''} title="${escapeHtml(name)}" aria-label="${escapeHtml(name)}"><i data-lucide="${icon}"></i></a>`;
                }).join('');
            }

            if (footLine && Array.isArray(settings.footerLinks)) {
                const activeLinks = settings.footerLinks.filter(l => l && l.active);
                const linksHtml = activeLinks.map(l => `<a href="${escapeHtml(l.url)}">${escapeHtml(l.name)}</a>`).join(' <span class="dot">·</span> ');
                footLine.innerHTML = `${linksHtml}<br>© ${year} Sasmit Adhikari`;
            }

            // --- 2. Handle Old Standalone Footer (#footerSocial, #footerLinks, #currentYear) ---
            const footerSocial = document.getElementById('footerSocial');
            const footerLinks = document.getElementById('footerLinks');
            const currentYear = document.getElementById('currentYear');

            if (footerSocial && Array.isArray(settings.socialMedia)) {
                const activeSocials = settings.socialMedia.filter(s => s && s.active);
                footerSocial.innerHTML = activeSocials.map(s => {
                    const name = s.name || 'Link';
                    const url = s.url || '#';
                    const icon = getLucideIcon(name);
                    const external = isExternalUrl(url);
                    return `<a href="${escapeHtml(url)}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''} aria-label="${escapeHtml(name)}"><i data-lucide="${icon}"></i></a>`;
                }).join('');
            }

            if (footerLinks && Array.isArray(settings.footerLinks)) {
                const activeLinks = settings.footerLinks.filter(l => l && l.active);
                footerLinks.innerHTML = activeLinks.map(l => `<a href="${escapeHtml(l.url)}">${escapeHtml(l.name)}</a>`).join(' <span class="dot">·</span> ');
            }

            if (currentYear) currentYear.textContent = year;

            renderIcons();

        } catch (err) {
            console.error('[Footer.js] Failed to load settings:', err);
            // Graceful Fallback
            const footLine = document.getElementById('foot-line');
            if (footLine && !footLine.innerHTML.trim()) {
                footLine.innerHTML = '<a href="legal.html?page=privacy">Privacy</a> <span class="dot">·</span> <a href="legal.html?page=terms">Terms</a><br>© ' + new Date().getFullYear() + ' Sasmit Adhikari';
            }
            renderIcons();
        }
    });
})();
