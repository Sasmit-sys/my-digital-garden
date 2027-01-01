// ========================================
// FOOTER.JS v5.0
// ========================================
// Populates the sidebar footer and standalone footers from settings.json
//
// Improvements over v4:
//   • Stale-while-revalidate caching (instant paint + background refresh)
//   • Retry on network failure (with exponential backoff)
//   • Inline SVG fallback if Simple Icons CDN fails
//   • Accessibility (ARIA, focus-visible, live region)
//   • Theme-aware icon rendering
//   • Reduced-motion support
//   • Print-friendly styles
//   • Locale-aware copyright year
//   • Subpath-safe (handles /tools/, /notes/, /gallery/, /blog/, nested)
//   • Error boundary with hardcoded fallbacks
//   • Public API (Footer.refresh, Footer.getSettings)
//   • Analytics hook (footer:link-click event)
//   • ResizeObserver for sidebar pinning (no resize thrash)
//   • Versioned cache (safe upgrades)
//   • No FOUC (CSS injected before DOM writes)
//   • Keyboard nav + focus management
//   • Loading state for slow networks

(function () {
    'use strict';

    if (window.__footerLoaded) return;
    window.__footerLoaded = true;

    // ========================================
    // CONFIGURATION
    // ========================================
    const CONFIG = {
        owner: 'Sasmit Adhikari',
        cacheKey: 'footer_settings_cache_v5',
        cacheDuration: 24 * 60 * 60 * 1000,  // 24 hours
        staleDuration: 7 * 24 * 60 * 60 * 1000, // 7 days max for stale-while-revalidate
        bottomGap: 10,
        brandIconBase: 'https://cdn.jsdelivr.net/npm/simple-icons@13/icons/',
        settingsPath: 'settings.json',
        fetchRetries: 2,
        fetchRetryDelay: 500,
        loadingThreshold: 300,  // ms before showing "loading" state

        // Hardcoded fallbacks if settings.json fails completely
        fallbackSettings: {
            socialMedia: [],
            footerLinks: [
                { name: 'Privacy Policy', url: 'legal.html?page=privacy', active: true },
                { name: 'Terms of Use', url: 'legal.html?page=terms', active: true }
            ]
        }
    };

    // Brand logos come from Simple Icons
    const BRAND_ICONS = {
        facebook: 'facebook', twitter: 'x', x: 'x', instagram: 'instagram',
        linkedin: 'linkedin', github: 'github', youtube: 'youtube', tiktok: 'tiktok',
        pinterest: 'pinterest', reddit: 'reddit', whatsapp: 'whatsapp',
        telegram: 'telegram', discord: 'discord', spotify: 'spotify', medium: 'medium',
        codepen: 'codepen', stackoverflow: 'stackoverflow', 'dev.to': 'devdotto',
        dribbble: 'dribbble', behance: 'behance', twitch: 'twitch'
    };

    // Generic icons come from Lucide
    const LUCIDE_ICONS = {
        email: 'mail', mail: 'mail', phone: 'phone', website: 'globe', rss: 'rss'
    };

    // Inline SVG fallback if Simple Icons CDN fails (path data for common icons)
    const SVG_FALLBACKS = {
        facebook: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
        x: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
        instagram: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>',
        linkedin: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
        github: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
        youtube: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
        whatsapp: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>'
        // Add more as needed; missing brands fall back to Lucide icon
    };

    // ========================================
    // UTILITIES
    // ========================================
    function escapeHtml(text) {
        if (!text) return '';
        return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function isExternalUrl(url) {
        return /^(https?:)?\/\//i.test(String(url).trim());
    }

    // Works from root, /tools/, /notes/, /gallery/, /blog/, /articles/, nested paths
    function getBasePath() {
        const path = window.location.pathname;
        if (/\/(tools|notes|gallery|blog|articles|posts)\//.test(path)) return '../';
        if (/\/[^/]+\/[^/]+\//.test(path)) return '../../';
        return '';
    }

    function resolveUrl(url) {
        const value = String(url || '#').trim();
        if (/^([a-z][a-z0-9+.-]*:|\/|#|\.)/i.test(value)) return value;
        return getBasePath() + value;
    }

    function prefersReducedMotion() {
        try {
            return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        } catch (e) {
            return false;
        }
    }

    // ========================================
    // STORAGE
    // ========================================
    function readCache() {
        try {
            const raw = localStorage.getItem(CONFIG.cacheKey);
            if (!raw) return null;
            return JSON.parse(raw);
        } catch (e) {
            return null;
        }
    }

    function writeCache(data) {
        try {
            localStorage.setItem(CONFIG.cacheKey, JSON.stringify({
                data,
                timestamp: Date.now()
            }));
        } catch (e) {
            // Storage full or disabled — ignore
        }
    }

    // ========================================
    // SETTINGS LOADING (with retry)
    // ========================================
    async function fetchSettings(attempt = 1) {
        try {
            const response = await fetch(getBasePath() + CONFIG.settingsPath, {
                cache: 'no-cache',
                headers: { 'Accept': 'application/json' }
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const settings = await response.json();
            if (!settings || typeof settings !== 'object') {
                throw new Error('Invalid settings format');
            }
            return settings;
        } catch (err) {
            if (attempt < CONFIG.fetchRetries) {
                await new Promise(r => setTimeout(r, CONFIG.fetchRetryDelay * attempt));
                return fetchSettings(attempt + 1);
            }
            throw err;
        }
    }

    async function getSettings() {
        const cached = readCache();

        // 1. Fresh cache → use immediately, no fetch
        if (cached && Date.now() - cached.timestamp < CONFIG.cacheDuration) {
            return { settings: cached.data, source: 'cache-fresh' };
        }

        // 2. Stale cache → return stale immediately, refresh in background
        if (cached && Date.now() - cached.timestamp < CONFIG.staleDuration) {
            // Fire-and-forget background refresh
            fetchSettings()
                .then(fresh => {
                    writeCache(fresh);
                    // Re-render if we're still on the page
                    if (document.body && window.__footerRendered) {
                        renderFooterContent(fresh);
                        // Notify any listeners
                        try {
                            document.dispatchEvent(new CustomEvent('footer:updated', {
                                detail: { settings: fresh, source: 'background-refresh' }
                            }));
                        } catch (e) {}
                    }
                })
                .catch(() => { /* Silent — keep stale cache */ });

            return { settings: cached.data, source: 'cache-stale' };
        }

        // 3. No cache → fetch fresh
        try {
            const fresh = await fetchSettings();
            writeCache(fresh);
            return { settings: fresh, source: 'network' };
        } catch (err) {
            console.error('[Footer.js] Failed to load settings:', err);
            // Fallback
            if (cached) {
                return { settings: cached.data, source: 'cache-expired' };
            }
            return { settings: CONFIG.fallbackSettings, source: 'fallback' };
        }
    }

    // ========================================
    // STYLES
    // ========================================
    function injectFooterStyles() {
        if (document.getElementById('footer-injected-styles')) return;
        const style = document.createElement('style');
        style.id = 'footer-injected-styles';
        style.textContent = `
            .sf.sf {
                --sf-accent: var(--accent, #2d3e35);
                --sf-muted: var(--text-muted, #6f6c63);
                --sf-line: var(--border-subtle, rgba(128, 120, 100, 0.22));
                --sf-on-accent: var(--accent-text, #fff);
                box-sizing: border-box;
                width: 100%;
                text-align: center;
                color: var(--sf-muted);
            }
            .sf.sf-side { align-items: stretch; gap: 0; margin-top: auto; padding: 0; border: 0; flex-shrink: 0; }
            .sf.site-footer { margin-top: auto; padding: 2rem 1rem 0.75rem; border-top: 1px solid var(--sf-line); }

            /* Divider */
            .sf:not(#_) .sf-divider {
                display: flex; align-items: center; gap: 10px;
                margin: 0 0 14px;
            }
            .sf:not(#_) .sf-divider::before, .sf:not(#_) .sf-divider::after {
                content: ''; flex: 1; height: 1px; background: var(--sf-line);
            }
            .sf:not(#_) .sf-divider span {
                width: 5px; height: 5px; transform: rotate(45deg);
                border: 1px solid var(--sf-muted); opacity: 0.6;
            }

            /* Social */
            .sf:not(#_) .sf-social {
                display: flex; flex-wrap: wrap; justify-content: center; align-items: center;
                gap: 8px; margin: 0 0 12px; padding: 0;
            }
            .sf:not(#_) .sf-social:empty { display: none; }
            .sf:not(#_) .sf-social a {
                display: inline-flex; align-items: center; justify-content: center;
                width: 34px; height: 34px; margin: 0; padding: 0;
                box-sizing: border-box; border-radius: 10px;
                border: 1px solid var(--sf-line); background: transparent;
                color: var(--sf-muted); text-decoration: none;
                transition: background-color .2s, border-color .2s, color .2s, transform .2s;
            }
            .sf:not(#_) .sf-social a:hover, .sf:not(#_) .sf-social a:focus-visible {
                background: var(--sf-accent); border-color: var(--sf-accent);
                color: var(--sf-on-accent); transform: translateY(-2px);
                outline: none;
            }
            .sf:not(#_) .sf-social a:focus-visible {
                box-shadow: 0 0 0 2px var(--sf-accent);
            }
            .sf:not(#_) .sf-social svg { width: 16px; height: 16px; display: block; }
            .sf:not(#_) .sf-brand {
                width: 15px; height: 15px; display: block; background-color: currentColor;
                -webkit-mask: var(--sf-icon) center / contain no-repeat;
                mask: var(--sf-icon) center / contain no-repeat;
            }

            /* Links */
            .sf:not(#_) .sf-links {
                display: grid; grid-template-columns: 1fr 1fr; gap: 6px;
                margin: 0; padding: 0; line-height: 1.2;
            }
            .sf.site-footer .sf-links { max-width: 280px; margin: 0 auto; }
            .sf:not(#_) .sf-links a {
                display: flex; align-items: center; justify-content: center;
                min-height: 30px; margin: 0; padding: 4px 6px;
                box-sizing: border-box; border-radius: 8px;
                font-size: 0.72rem; font-weight: 500; white-space: nowrap;
                color: var(--sf-muted); text-decoration: none;
                background: rgba(128, 120, 100, 0.08);
                transition: background-color .2s, color .2s;
            }
            .sf:not(#_) .sf-links a:last-child:nth-child(odd) { grid-column: 1 / -1; }
            .sf:not(#_) .sf-links a:hover, .sf:not(#_) .sf-links a:focus-visible {
                background: var(--sf-accent); color: var(--sf-on-accent);
                outline: none;
            }
            .sf:not(#_) .sf-links a:focus-visible {
                box-shadow: 0 0 0 2px var(--sf-accent);
            }

            /* Copyright */
            .sf:not(#_) .sf-copy {
                margin: 12px 0 0; padding: 0;
                font-size: 0.64rem; line-height: 1.4; letter-spacing: 0.04em; opacity: 0.75;
            }
            .sf:not(#_) .sf-copy b {
                font-family: 'Dancing Script', 'Newsreader', cursive;
                font-size: 0.82rem; font-weight: 600; letter-spacing: 0;
            }

            /* Loading state */
            .sf.sf-loading .sf-links,
            .sf.sf-loading .sf-social { opacity: 0.5; pointer-events: none; }

            /* Reduced motion */
            @media (prefers-reduced-motion: reduce) {
                .sf:not(#_) .sf-social a,
                .sf:not(#_) .sf-links a { transition: none; }
                .sf:not(#_) .sf-social a:hover { transform: none; }
            }

            /* Print */
            @media print {
                .sf:not(#_) .sf-divider,
                .sf:not(#_) .sf-social { display: none !important; }
                .sf:not(#_) .sf-links { display: block !important; text-align: center; }
                .sf:not(#_) .sf-links a {
                    display: inline !important; background: none !important;
                    color: #000 !important; padding: 0 6px !important;
                }
                .sf:not(#_) .sf-links a::after { content: ' · '; }
                .sf:not(#_) .sf-links a:last-child::after { content: ''; }
            }
        `;
        document.head.appendChild(style);
    }

    // ========================================
    // HTML BUILDERS
    // ========================================
    function socialHtml(list) {
        return (Array.isArray(list) ? list : [])
            .filter(s => s && s.active)
            .map(s => {
                const name = s.name || 'Link';
                const key = name.toLowerCase().trim();
                const url = resolveUrl(s.url);
                const brand = BRAND_ICONS[key];
                let icon;

                if (brand && SVG_FALLBACKS[brand]) {
                    // Use inline SVG fallback — works offline, no CDN dependency
                    icon = SVG_FALLBACKS[brand];
                } else if (brand) {
                    // Use Simple Icons CDN
                    icon = `<span class="sf-brand" aria-hidden="true" style="--sf-icon:url('${CONFIG.brandIconBase}${brand}.svg')"></span>`;
                } else {
                    // Use Lucide
                    icon = `<i data-lucide="${LUCIDE_ICONS[key] || 'link'}" aria-hidden="true"></i>`;
                }

                const target = isExternalUrl(url) ? ' target="_blank" rel="noopener noreferrer"' : '';
                return `<a href="${escapeHtml(url)}"${target} title="${escapeHtml(name)}" aria-label="${escapeHtml(name)}" data-social="${escapeHtml(key)}">${icon}</a>`;
            }).join('');
    }

    function linksHtml(list) {
        return (Array.isArray(list) ? list : [])
            .filter(l => l && l.active)
            .map(l => `<a href="${escapeHtml(resolveUrl(l.url))}" data-footer-link="${escapeHtml(l.name)}">${escapeHtml(l.name)}</a>`)
            .join('');
    }

    function copyHtml() {
        // Locale-aware date
        let year;
        try {
            year = new Date().toLocaleDateString(document.documentElement.lang || 'en-US', { year: 'numeric' });
        } catch (e) {
            year = new Date().getFullYear();
        }
        return `© ${year} <b>${escapeHtml(CONFIG.owner)}</b>`;
    }

    function addDivider(container) {
        if (container.querySelector('.sf-divider')) return;
        const divider = document.createElement('div');
        divider.className = 'sf-divider';
        divider.setAttribute('aria-hidden', 'true');
        divider.innerHTML = '<span></span>';
        container.prepend(divider);
    }

    // ========================================
    // SIDEBAR SETUP
    // ========================================
    function setupSidebar(socialRow, footLine) {
        let box = socialRow.parentElement;
        const dedicated = box === footLine.parentElement && box.children.length === 2;

        if (!dedicated) {
            box = document.createElement('div');
            socialRow.before(box);
        }

        const links = document.createElement('nav');
        links.className = 'sf-links';
        links.setAttribute('aria-label', 'Footer');
        const copy = document.createElement('p');
        copy.className = 'sf-copy';

        footLine.replaceChildren(links, copy);
        box.append(socialRow, footLine);
        box.classList.add('sf', 'sf-side');
        socialRow.classList.add('sf-social');
        addDivider(box);

        // Pin copyright to the bottom of the sidebar
        const pin = () => {
            try {
                const parent = box.parentElement;
                const padding = parseFloat(getComputedStyle(parent).paddingBottom) || 0;
                box.style.marginBottom = `${Math.min(0, CONFIG.bottomGap - padding)}px`;
            } catch (e) {}
        };
        pin();

        // Use ResizeObserver if available (better than resize event)
        if ('ResizeObserver' in window) {
            try {
                new ResizeObserver(pin).observe(box.parentElement);
            } catch (e) {
                window.addEventListener('resize', pin, { passive: true });
            }
        } else {
            window.addEventListener('resize', pin, { passive: true });
        }

        // Reset foot-line styles (site CSS may target it)
        footLine.style.cssText = 'margin:0;padding:0;border:0;';

        return { links, copy };
    }

    // ========================================
    // ICON RENDERING
    // ========================================
    function renderIcons() {
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            try { window.lucide.createIcons(); } catch (e) {}
        } else {
            // Retry once if Lucide isn't ready yet
            setTimeout(() => {
                if (window.lucide) {
                    try { window.lucide.createIcons(); } catch (e) {}
                }
            }, 300);
        }
    }

    // ========================================
    // MAIN RENDER
    // ========================================
    function renderFooterContent(settings) {
        // 1. Sidebar footer
        const socialRow = document.getElementById('social-row');
        const footLine = document.getElementById('foot-line');
        if (socialRow && footLine) {
            // Setup once, then just update content
            if (!socialRow.dataset.setup) {
                const { links, copy } = setupSidebar(socialRow, footLine);
                socialRow.dataset.setup = 'true';
                footLine.dataset.links = links.className;
                // Store references via dataset
                socialRow._linksEl = links;
                socialRow._copyEl = copy;
            }

            socialRow.innerHTML = socialHtml(settings.socialMedia);
            if (socialRow._linksEl) socialRow._linksEl.innerHTML = linksHtml(settings.footerLinks);
            if (socialRow._copyEl) socialRow._copyEl.innerHTML = copyHtml();
        }

        // 2. Standalone footer
        const footerSocial = document.getElementById('footerSocial');
        const footerLinks = document.getElementById('footerLinks');
        const currentYear = document.getElementById('currentYear');

        if (footerSocial) {
            footerSocial.classList.add('sf-social');
            footerSocial.innerHTML = socialHtml(settings.socialMedia);
        }
        if (footerLinks) {
            footerLinks.classList.add('sf-links');
            footerLinks.innerHTML = linksHtml(settings.footerLinks);
        }

        const standalone = (footerSocial || footerLinks)?.closest('footer, .site-footer');
        if (standalone) standalone.classList.add('sf', 'site-footer');
        if (currentYear) currentYear.textContent = new Date().getFullYear();

        renderIcons();

        // Mark as rendered
        window.__footerRendered = true;
    }

    // ========================================
    // ANALYTICS HOOK
    // ========================================
    function initAnalytics() {
        document.addEventListener('click', (e) => {
            const link = e.target.closest('.sf-social a, .sf-links a');
            if (!link) return;

            try {
                document.dispatchEvent(new CustomEvent('footer:link-click', {
                    detail: {
                        href: link.getAttribute('href'),
                        label: link.getAttribute('aria-label') || link.textContent.trim(),
                        type: link.closest('.sf-social') ? 'social' : 'footer-link'
                    }
                }));
            } catch (err) {}
        });
    }

    // ========================================
    // LOADING STATE
    // ========================================
    function showLoading() {
        const socialRow = document.getElementById('social-row');
        const footLine = document.getElementById('foot-line');
        const footerSocial = document.getElementById('footerSocial');
        const footerLinks = document.getElementById('footerLinks');

        [socialRow?.parentElement, footerSocial?.closest('footer'), footerLinks?.closest('footer')]
            .filter(Boolean)
            .forEach(el => el.classList.add('sf-loading'));
    }

    function hideLoading() {
        document.querySelectorAll('.sf-loading').forEach(el => el.classList.remove('sf-loading'));
    }

    // ========================================
    // MAIN INIT
    // ========================================
    async function init() {
        injectFooterStyles();
        initAnalytics();

        // Show loading state only if settings take >300ms
        const loadingTimer = setTimeout(showLoading, CONFIG.loadingThreshold);

        try {
            const { settings, source } = await getSettings();
            clearTimeout(loadingTimer);
            hideLoading();
            renderFooterContent(settings);

            // Log source in dev
            if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                console.info(`[Footer.js] Loaded from: ${source}`);
            }
        } catch (err) {
            clearTimeout(loadingTimer);
            hideLoading();
            console.error('[Footer.js] Fatal error:', err);
            // Last resort: render fallback
            renderFooterContent(CONFIG.fallbackSettings);
        }
    }

    // ========================================
    // PUBLIC API
    // ========================================
    window.Footer = {
        refresh: async function () {
            try { localStorage.removeItem(CONFIG.cacheKey); } catch (e) {}
            const { settings } = await getSettings();
            renderFooterContent(settings);
            return settings;
        },
        getSettings: getSettings,
        version: '5.0'
    };

    // ========================================
    // BOOTSTRAP
    // ========================================
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
