// ========================================
// PROTECTION.JS v3.0
// ========================================
// Balanced protection for sasmitadhikari.com.np
//
// Philosophy:
//   • Protect gallery photos (your images)
//   • Attribute text copied from notes (your writing)
//   • Leave tools, forms, and normal browsing alone
//   • Never break accessibility, keyboard nav, or user workflows
//
// What's protected:
//   • Gallery images (drag + right-click on <img> only)
//   • Text copied from notes.html gets a citation
//   • F12 / Ctrl+U (dev tools — most users never use these)
//   • Console warning
//
// What's NOT protected (users can do freely):
//   • Copy/paste anywhere except notes.html
//   • Save images from tools, lightbox, or anywhere with data-allow-save
//   • Print anything (receipts, palettes, notes)
//   • Right-click on text, links, or non-gallery images
//   • Drag links to bookmarks
//   • Ctrl+S (save page)
//   • Ctrl+P (print)
//   • Text selection, keyboard nav, screen readers
//
// Escape hatches (add to HTML):
//   data-allow-save="true"   → allow image save
//   data-allow-copy="true"   → allow copy without citation
//   data-no-cite="true"      → copy but skip citation
//   data-protect="off"       → full bypass
//   class="no-protection"    → full bypass
//   class="tool-card"        → tool exemption (automatic)
//   class="lightbox"         → lightbox exemption (automatic)
//
// Configuration: see CONFIG below. All features can be turned off.

(function () {
    'use strict';

    // ========================================
    // CONFIGURATION
    // ========================================
    const CONFIG = {
        siteUrl: window.location.origin,
        siteName: 'Sasmit Adhikari',
        sitePath: window.location.pathname,

        // ---- Pages ----
        // Copy citation is ONLY applied on these paths.
        // Everything else (home, tools, gallery) allows free copying.
        citePages: ['/notes.html', '/notes'],

        // ---- Console warning ----
        enableConsoleWarning: true,

        // ---- Copy citation ----
        enableCopyCitation: true,
        copyCitationMinLength: 80,  // Notes paragraphs are usually >80 chars; small quotes skipped

        // ---- Gallery image protection ----
        // Only images inside the gallery or marked as protected get right-click/drag blocked.
        // Tool outputs, generated SVGs, lightbox images inside tools = allowed.
        enableGalleryImageProtection: true,
        gallerySelectors: [
            '.gallery-grid',
            '.gallery-item',
            '.gallery-image',
            '[data-protect="gallery"]',
            '.photo-grid',
            '.album'
        ].join(','),

        // ---- Keyboard blocking ----
        // Only the two shortcuts most users never use.
        // Ctrl+S, Ctrl+P, Ctrl+C, Ctrl+V, etc. all work normally.
        blockViewSource: true,   // Ctrl/Cmd + U
        blockDevTools: true,     // F12, Ctrl/Cmd + Shift + I/J/C

        // ---- Console warning style ----
        consoleTitleStyle: 'font-size: 32px; font-weight: bold; color: #ef4444; text-shadow: 2px 2px 0 #000;',
        consoleBodyStyle: 'font-size: 13px; color: #fff; background: #1e293b; padding: 10px; border-radius: 5px; line-height: 1.5;'
    };

    // ========================================
    // ALLOW-LIST (elements exempt from ALL protection)
    // ========================================
    // Anything inside these selectors is completely free.
    const ALLOW_SELECTORS = [
        '.tool-card',
        '.tool-output',
        '.tool-tabs',
        '.tool-page',
        '.lightbox',
        '.lightbox-content',
        '.modal',
        '.popup',
        '[data-allow-save="true"]',
        '[data-allow-copy="true"]',
        '[data-no-cite="true"]',
        '[data-protect="off"]',
        '.no-protection',
        'input',
        'textarea',
        'select',
        'button',
        '[contenteditable="true"]',
        'code',
        'pre',
        'kbd'
    ].join(',');

    // ========================================
    // UTILITIES
    // ========================================
    function isInAllowList(el) {
        if (!el) return false;
        try { return !!el.closest(ALLOW_SELECTORS); } catch (e) { return false; }
    }

    function isOnCitePage() {
        return CONFIG.citePages.some(p =>
            CONFIG.sitePath === p ||
            CONFIG.sitePath.endsWith(p) ||
            CONFIG.sitePath.includes(p.replace('.html', ''))
        );
    }

    function safeCall(fn) {
        try { fn(); } catch (e) { /* silent — never break the site */ }
    }

    // ========================================
    // 1. COPY CITATION (notes.html only)
    // ========================================
    if (CONFIG.enableCopyCitation && isOnCitePage()) {
        document.addEventListener('copy', function (e) {
            safeCall(() => {
                const selection = window.getSelection();
                if (!selection) return;

                const selectedText = selection.toString().trim();
                if (!selectedText) return;

                // Allow copying in tool areas, inputs, code blocks, etc.
                if (isInAllowList(e.target)) return;

                // Allow if selection anchor is inside a no-cite element
                const anchor = selection.anchorNode?.parentElement;
                if (anchor && anchor.closest('[data-no-cite="true"]')) return;

                // Don't cite tiny selections (single words, short phrases)
                if (selectedText.length < CONFIG.copyCitationMinLength) return;

                const year = new Date().getFullYear();
                const citation = `\n\n---------------------------------\nRead more at ${CONFIG.siteUrl}${CONFIG.sitePath} | © ${year} ${CONFIG.siteName}`;

                if (e.clipboardData) {
                    e.clipboardData.setData('text/plain', selectedText + citation);
                    e.preventDefault();
                }
            });
        }, { passive: false });
    }

    // ========================================
    // 2. GALLERY IMAGE PROTECTION
    // ========================================
    if (CONFIG.enableGalleryImageProtection) {
        const protectGalleryImage = (img) => {
            if (!img || img.dataset.galleryProtected === 'true') return;

            // Must be inside a gallery container to be protected
            if (!img.closest(CONFIG.gallerySelectors)) return;

            // Skip if inside allow-list
            if (isInAllowList(img)) return;

            // Skip if explicitly marked safe
            if (img.hasAttribute('data-allow-save') || img.hasAttribute('data-protect="off"')) return;

            // Block drag (the main annoyance — prevents accidental drag-to-desktop)
            img.addEventListener('dragstart', (e) => {
                e.preventDefault();
            }, { passive: false });

            // Friendly title (only if no title/alt already)
            if (!img.title && !img.alt) {
                img.title = '© ' + CONFIG.siteName + ' — ' + CONFIG.siteUrl.replace(/^https?:\/\//, '');
            }

            // Mark as protected so we don't re-process
            img.dataset.galleryProtected = 'true';
        };

        const initGalleryImages = () => {
            document.querySelectorAll('img').forEach(protectGalleryImage);
        };

        // Catch dynamically added gallery images (lightbox, lazy load)
        const observeGalleryImages = () => {
            if (!('MutationObserver' in window)) return;
            const observer = new MutationObserver((mutations) => {
                for (const m of mutations) {
                    for (const node of m.addedNodes) {
                        if (node.nodeType !== 1) continue;
                        if (node.tagName === 'IMG') protectGalleryImage(node);
                        else if (node.querySelectorAll) node.querySelectorAll('img').forEach(protectGalleryImage);
                    }
                }
            });
            observer.observe(document.body, { childList: true, subtree: true });
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                initGalleryImages();
                observeGalleryImages();
            });
        } else {
            initGalleryImages();
            observeGalleryImages();
        }
    }

    // ========================================
    // 3. KEYBOARD BLOCKING (minimal)
    // ========================================
    // Only blocks F12 and Ctrl/Cmd + U.
    // Ctrl+S (save), Ctrl+P (print), Ctrl+C, Ctrl+V, etc. all work normally.
    document.addEventListener('keydown', function (e) {
        safeCall(() => {
            const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
            const ctrlOrCmd = isMac ? e.metaKey : e.ctrlKey;
            const key = e.key.toLowerCase();

            // Never block inside form fields
            const t = e.target;
            if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' ||
                      t.tagName === 'SELECT' || t.isContentEditable)) return;

            // Ctrl/Cmd + U — View Source
            if (CONFIG.blockViewSource && ctrlOrCmd && key === 'u') {
                e.preventDefault();
                return;
            }

            // F12 or Ctrl/Cmd + Shift + I/J/C — DevTools
            if (CONFIG.blockDevTools) {
                if (e.key === 'F12' ||
                    (ctrlOrCmd && e.shiftKey && ['i', 'j', 'c'].includes(key))) {
                    e.preventDefault();
                    return;
                }
            }
        });
    }, { passive: false });

    // ========================================
    // 4. CONSOLE WARNING (friendly)
    // ========================================
    if (CONFIG.enableConsoleWarning) {
        try {
            console.log('%c⚠️ Stop', CONFIG.consoleTitleStyle);
            console.log(
                '%cThis is a developer console. If someone asked you to paste something here, it\'s a scam — close this tab.\n\nMore about this site: ' + CONFIG.siteUrl,
                CONFIG.consoleBodyStyle
            );
        } catch (e) { /* console unavailable */ }
    }

})();
