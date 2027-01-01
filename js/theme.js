// ========================================
// THEME.JS v2.0
// ========================================
// Robust theme toggle for sasmitadhikari.com.np
//
// Improvements over v1:
//   • System preference fallback (prefers-color-scheme)
//   • Live sync with OS theme (unless user explicitly chose)
//   • Accessible toggle (aria-label, aria-pressed, title)
//   • Updates <meta name="theme-color"> for mobile browser chrome
//   • Fires 'themechange' custom event for other scripts
//   • Works with dynamically added toggle buttons
//   • Safe storage access (private mode, quota, disabled)
//   • Lucide retry if icons weren't ready
//   • No flash on first load (even before CSS paints)
//   • Preserves all v1 behavior (localStorage, MutationObserver, onclick)

(function () {
    'use strict';

    const STORAGE_KEY = 'theme';
    const ATTR = 'data-theme';
    const DARK = 'dark';
    const LIGHT = 'light';

    // ========================================
    // 1. EARLY THEME APPLICATION (prevents white flash)
    // ========================================
    // Run before anything else — even before DOMContentLoaded.
    // This must be synchronous and fast.
    (function applyEarlyTheme() {
        let theme = null;

        // Try saved theme first
        try {
            theme = localStorage.getItem(STORAGE_KEY);
        } catch (e) {
            // Storage disabled (private mode, blocked cookies) — fall through
        }

        // If no saved theme, use system preference
        if (theme !== DARK && theme !== LIGHT) {
            try {
                if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                    theme = DARK;
                } else {
                    theme = LIGHT;
                }
            } catch (e) {
                theme = LIGHT;
            }
        }

        document.documentElement.setAttribute(ATTR, theme);
    })();

    // ========================================
    // 2. HELPERS
    // ========================================
    function getTheme() {
        return document.documentElement.getAttribute(ATTR) === DARK ? DARK : LIGHT;
    }

    function isDark() {
        return getTheme() === DARK;
    }

    function hasSavedTheme() {
        try {
            const v = localStorage.getItem(STORAGE_KEY);
            return v === DARK || v === LIGHT;
        } catch (e) {
            return false;
        }
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (e) {
            // Storage may fail in private mode / quota — site still works
        }
    }

    function applyTheme(theme, opts = {}) {
        if (theme !== DARK && theme !== LIGHT) return;

        const prev = getTheme();
        document.documentElement.setAttribute(ATTR, theme);

        // Persist unless explicitly told not to (e.g., system sync)
        if (opts.persist !== false) {
            saveTheme(theme);
        }

        // Notify other scripts
        if (prev !== theme) {
            try {
                document.dispatchEvent(new CustomEvent('themechange', {
                    detail: { theme, previous: prev }
                }));
            } catch (e) {
                // CustomEvent unsupported (very old browsers) — ignore
            }
        }
    }

    // ========================================
    // 3. ICON SYNC
    // ========================================
    function syncThemeIcons() {
        const iconName = isDark() ? 'sun' : 'moon';
        const ariaLabel = isDark() ? 'Switch to light mode' : 'Switch to dark mode';
        const title = ariaLabel;

        const buttons = document.querySelectorAll('.theme-toggle');
        let needsLucide = false;

        buttons.forEach(function (btn) {
            // Update icon
            const newHTML = '<i data-lucide="' + iconName + '" class="ti"></i>';
            if (btn.innerHTML !== newHTML) {
                btn.innerHTML = newHTML;
                needsLucide = true;
            }

            // Accessibility
            btn.setAttribute('aria-label', ariaLabel);
            btn.setAttribute('aria-pressed', String(isDark()));
            btn.setAttribute('title', title);
            btn.setAttribute('role', 'button');
            if (!btn.hasAttribute('type') && btn.tagName === 'BUTTON') {
                btn.setAttribute('type', 'button');
            }
        });

        // Re-render Lucide icons if we changed any
        if (needsLucide) {
            renderLucide();
        }
    }

    // Retry Lucide render if it wasn't loaded yet
    let lucideRetries = 0;
    function renderLucide() {
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            try { window.lucide.createIcons(); } catch (e) {}
            return;
        }
        // Retry up to 5 times, 300ms apart
        if (lucideRetries < 5) {
            lucideRetries++;
            setTimeout(renderLucide, 300);
        }
    }

    // ========================================
    // 4. META THEME-COLOR (mobile browser chrome)
    // ========================================
    function updateMetaThemeColor() {
        // Only if the page already has a theme-color meta, or we create one
        let meta = document.querySelector('meta[name="theme-color"]');
        if (!meta) {
            // Don't create one if the site doesn't want it — only update existing
            return;
        }
        // Read the actual computed background color of the body
        try {
            const bg = getComputedStyle(document.body).backgroundColor;
            if (bg && bg !== 'rgba(0, 0, 0, 0)') {
                meta.setAttribute('content', bg);
            }
        } catch (e) {
            // Fall back to a sensible default
            meta.setAttribute('content', isDark() ? '#0f172a' : '#ffffff');
        }
    }

    // ========================================
    // 5. TOGGLE
    // ========================================
    function toggleTheme() {
        applyTheme(isDark() ? LIGHT : DARK);
        // syncThemeIcons will be triggered by the MutationObserver
    }

    // ========================================
    // 6. WATCH FOR THEME CHANGES
    // ========================================
    // Any external change to data-theme (e.g., another script) re-syncs icons + meta.
    try {
        new MutationObserver(function () {
            syncThemeIcons();
            updateMetaThemeColor();
        }).observe(document.documentElement, {
            attributes: true,
            attributeFilter: [ATTR]
        });
    } catch (e) {
        // MutationObserver unsupported (very old browsers) — icons still update on click
    }

    // ========================================
    // 7. WATCH FOR SYSTEM THEME CHANGES
    // ========================================
    // If the user hasn't explicitly chosen a theme, follow OS changes live.
    function setupSystemThemeWatcher() {
        if (!window.matchMedia) return;
        try {
            const mq = window.matchMedia('(prefers-color-scheme: dark)');
            const handler = function (e) {
                // Only auto-switch if the user hasn't chosen a theme
                if (!hasSavedTheme()) {
                    applyTheme(e.matches ? DARK : LIGHT, { persist: false });
                }
            };
            // Modern API
            if (mq.addEventListener) mq.addEventListener('change', handler);
            else if (mq.addListener) mq.addListener(handler); // Old Safari
        } catch (e) {}
    }

    // ========================================
    // 8. BIND TOGGLE BUTTONS
    // ========================================
    function initThemeButtons() {
        syncThemeIcons();
        updateMetaThemeColor();

        document.querySelectorAll('.theme-toggle').forEach(function (btn) {
            // Guard against double-binding (e.g., if init runs twice)
            if (btn.dataset.themeBound === 'true') return;
            btn.dataset.themeBound = 'true';

            // Use onclick (not addEventListener) so re-binding replaces, not stacks
            btn.onclick = toggleTheme;

            // Ensure button is keyboard-accessible
            btn.setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode');
            btn.setAttribute('aria-pressed', String(isDark()));
            if (btn.tagName === 'BUTTON' && !btn.getAttribute('type')) {
                btn.setAttribute('type', 'button');
            }
        });
    }

    // ========================================
    // 9. WATCH FOR NEW BUTTONS (dynamic content)
    // ========================================
    function watchNewButtons() {
        if (!('MutationObserver' in window)) return;
        try {
            const obs = new MutationObserver(function (mutations) {
                let foundNew = false;
                for (const m of mutations) {
                    for (const node of m.addedNodes) {
                        if (node.nodeType !== 1) continue;
                        if (node.matches && node.matches('.theme-toggle')) foundNew = true;
                        else if (node.querySelectorAll && node.querySelectorAll('.theme-toggle').length > 0) foundNew = true;
                    }
                }
                if (foundNew) initThemeButtons();
            });
            obs.observe(document.body, { childList: true, subtree: true });
        } catch (e) {}
    }

    // ========================================
    // 10. PUBLIC API (optional — for other scripts)
    // ========================================
    window.ThemeManager = {
        get: getTheme,
        isDark: isDark,
        set: applyTheme,
        toggle: toggleTheme,
        hasSaved: hasSavedTheme
    };

    // ========================================
    // 11. BOOTSTRAP
    // ========================================
    function init() {
        initThemeButtons();
        setupSystemThemeWatcher();
        watchNewButtons();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
