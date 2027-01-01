// ========================================
// FOOTER.JS (v4)
// ========================================
// Populates the sidebar footer and standalone footers from settings.json
(function () {
    'use strict';
    if (window.__footerLoaded) return;
    window.__footerLoaded = true;

    const CONFIG = {
        owner: 'Sasmit Adhikari',
        cacheKey: 'footer_settings_cache_v4',
        cacheDuration: 24 * 60 * 60 * 1000, // 24 hours
        bottomGap: 10, // px between the copyright and the bottom edge of the sidebar
        brandIconBase: 'https://cdn.jsdelivr.net/npm/simple-icons@13/icons/'
    };

    // Brand logos come from Simple Icons (Lucide no longer ships brand icons)
    const BRAND_ICONS = {
        facebook: 'facebook', twitter: 'x', x: 'x', instagram: 'instagram',
        linkedin: 'linkedin', github: 'github', youtube: 'youtube', tiktok: 'tiktok',
        pinterest: 'pinterest', reddit: 'reddit', whatsapp: 'whatsapp',
        telegram: 'telegram', discord: 'discord', spotify: 'spotify', medium: 'medium',
        codepen: 'codepen', stackoverflow: 'stackoverflow', 'dev.to': 'devdotto',
        dribbble: 'dribbble', behance: 'behance', twitch: 'twitch'
    };

    // Generic icons still come from Lucide
    const LUCIDE_ICONS = { email: 'mail', mail: 'mail', phone: 'phone', website: 'globe', rss: 'rss' };

    function escapeHtml(text) {
        if (!text) return '';
        return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function isExternalUrl(url) {
        return /^(https?:)?\/\//i.test(String(url).trim());
    }

    // Works from the root or from /tools/, /notes/, /gallery/
    function getBasePath() {
        return /\/(tools|notes|gallery)\//.test(window.location.pathname) ? '../' : '';
    }

    // Makes site-relative links (e.g. "legal.html") work inside subfolders too
    function resolveUrl(url) {
        const value = String(url || '#').trim();
        if (/^([a-z][a-z0-9+.-]*:|\/|#|\.)/i.test(value)) return value;
        return getBasePath() + value;
    }

    async function getSettings() {
        try {
            const cached = localStorage.getItem(CONFIG.cacheKey);
            if (cached) {
                const { data, timestamp } = JSON.parse(cached);
                if (Date.now() - timestamp < CONFIG.cacheDuration) return data;
            }
        } catch (e) {}

        const response = await fetch(getBasePath() + 'settings.json');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const settings = await response.json();

        try {
            localStorage.setItem(CONFIG.cacheKey, JSON.stringify({ data: settings, timestamp: Date.now() }));
        } catch (e) {}
        return settings;
    }

    function injectFooterStyles() {
        if (document.getElementById('footer-injected-styles')) return;
        const style = document.createElement('style');
        style.id = 'footer-injected-styles';
        style.textContent = `
            .sf.sf {
                --sf-accent: var(--accent, #2d3e35);
                --sf-muted: var(--text-muted, #6f6c63);
                --sf-line: var(--border-subtle, rgba(128, 120, 100, 0.22));
                box-sizing: border-box;
                width: 100%;
                text-align: center;
                color: var(--sf-muted);
            }
            .sf.sf-side { align-items: stretch; gap: 0; margin-top: auto; padding: 0; border: 0; flex-shrink: 0; }
            .sf.site-footer { margin-top: auto; padding: 2rem 1rem 0.75rem; border-top: 1px solid var(--sf-line); }

            /* Small ornament divider */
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

            /* Social icons */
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
                color: var(--sf-on-accent, #fff); transform: translateY(-2px);
            }
            .sf:not(#_) .sf-social svg { width: 16px; height: 16px; display: block; }
            .sf:not(#_) .sf-brand {
                width: 15px; height: 15px; display: block; background-color: currentColor;
                -webkit-mask: var(--sf-icon) center / contain no-repeat;
                mask: var(--sf-icon) center / contain no-repeat;
            }

            /* Links: two equal columns, an odd last item spans the full row */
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
                background: var(--sf-accent); color: var(--sf-on-accent, #fff);
            }

            /* Tiny signature at the very bottom */
            .sf:not(#_) .sf-copy {
                margin: 12px 0 0; padding: 0;
                font-size: 0.64rem; line-height: 1.4; letter-spacing: 0.04em; opacity: 0.75;
            }
            .sf:not(#_) .sf-copy b {
                font-family: 'Dancing Script', cursive;
                font-size: 0.82rem; font-weight: 600; letter-spacing: 0;
            }
        `;
        document.head.appendChild(style);
    }

    function socialHtml(list) {
        return (Array.isArray(list) ? list : []).filter(s => s && s.active).map(s => {
            const name = s.name || 'Link';
            const key = name.toLowerCase().trim();
            const url = resolveUrl(s.url);
            const brand = BRAND_ICONS[key];
            const icon = brand
                ? `<span class="sf-brand" aria-hidden="true" style="--sf-icon:url('${CONFIG.brandIconBase}${brand}.svg')"></span>`
                : `<i data-lucide="${LUCIDE_ICONS[key] || 'link'}" aria-hidden="true"></i>`;
            const target = isExternalUrl(url) ? ' target="_blank" rel="noopener noreferrer"' : '';
            return `<a href="${escapeHtml(url)}"${target} title="${escapeHtml(name)}" aria-label="${escapeHtml(name)}">${icon}</a>`;
        }).join('');
    }

    function linksHtml(list) {
        return (Array.isArray(list) ? list : []).filter(l => l && l.active)
            .map(l => `<a href="${escapeHtml(resolveUrl(l.url))}">${escapeHtml(l.name)}</a>`)
            .join('');
    }

    function copyHtml() {
        return `© ${new Date().getFullYear()} <b>${escapeHtml(CONFIG.owner)}</b>`;
    }

    function addDivider(container) {
        const divider = document.createElement('div');
        divider.className = 'sf-divider';
        divider.setAttribute('aria-hidden', 'true');
        divider.innerHTML = '<span></span>';
        container.prepend(divider);
    }

    // Builds: divider > social icons > links > copyright, pinned to the sidebar bottom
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

        // Cancel most of the sidebar's bottom padding so the copyright sits at the edge
        const pin = () => {
            const padding = parseFloat(getComputedStyle(box.parentElement).paddingBottom) || 0;
            box.style.marginBottom = `${Math.min(0, CONFIG.bottomGap - padding)}px`;
        };
        pin();
        window.addEventListener('resize', pin);

        // Existing site CSS may style #foot-line itself; reset it
        footLine.style.cssText = 'margin:0;padding:0;border:0;';

        return { links, copy };
    }

    function renderIcons() {
        if (window.lucide) window.lucide.createIcons();
    }

    async function init() {
        injectFooterStyles();

        let settings;
        try {
            settings = await getSettings();
        } catch (err) {
            console.error('[Footer.js] Failed to load settings:', err);
            settings = {
                footerLinks: [
                    { name: 'Privacy Policy', url: 'legal.html?page=privacy', active: true },
                    { name: 'Terms of Use', url: 'legal.html?page=terms', active: true }
                ]
            };
        }

        // 1. Sidebar footer (#social-row, #foot-line)
        const socialRow = document.getElementById('social-row');
        const footLine = document.getElementById('foot-line');
        if (socialRow && footLine) {
            const { links, copy } = setupSidebar(socialRow, footLine);
            socialRow.innerHTML = socialHtml(settings.socialMedia);
            links.innerHTML = linksHtml(settings.footerLinks);
            copy.innerHTML = copyHtml();
        }

        // 2. Standalone footer (#footerSocial, #footerLinks, #currentYear)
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
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
