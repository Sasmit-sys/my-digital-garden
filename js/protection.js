// ========================================
// PROTECTION.JS v4.0
// ========================================
// Balanced protection for sasmitadhikari.com.np
//
// Gallery photos: right-click + drag blocked (strict)
// Notes: copy citation
// Tools: fully free
// Everything else: normal
//
// Escape hatches (add to HTML):
//   data-allow-save="true"   → allow image save
//   data-allow-copy="true"   → allow copy without citation
//   data-no-cite="true"      → copy but skip citation
//   data-protect="off"       → full bypass
//   data-protect="soft"      → gallery image: drag blocked, right-click allowed
//   data-protect="gallery"   → explicitly mark as gallery image
//   class="no-protection"    → full bypass
//   class="tool-card"        → tool exemption (automatic)
//   class="lightbox"         → lightbox exemption (automatic)

(function () {
    'use strict';

    // ========================================
    // CONFIGURATION
    // ========================================
    const CONFIG = {
        siteUrl: window.location.origin,
        siteName: 'Sasmit Adhikari',
        sitePath: window.location.pathname,

        // Pages where copy citation is applied
        citePages: ['/notes.html', '/notes'],

        // Console warning
        enableConsoleWarning: true,

        // Copy citation
        enableCopyCitation: true,
        copyCitationMinLength: 80,

        // Gallery image protection
        enableGalleryImageProtection: true,
        gallerySelectors: [
            '.gallery-grid',
            '.gallery-item',
            '.gallery-image',
            '[data-protect="gallery"]',
            '.photo-grid',
            '.album'
        ].join(','),

        // Keyboard blocking (minimal)
        blockViewSource: true,
        blockDevTools: true,

        // Console warning style
        consoleTitleStyle: 'font-size: 32px; font-weight: bold; color: #ef4444; text-shadow: 2px 2px 0 #000;',
        consoleBodyStyle: 'font-size: 13px; color: #fff; background: #1e293b; padding: 10px; border-radius: 5px; line-height: 1.5;'
    };

    // ========================================
    // ALLOW-LIST (fully exempt from all protection)
    // ========================================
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
        try { fn(); } catch (e) {}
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

                if (isInAllowList(e.target)) return;

                const anchor = selection.anchorNode?.parentElement;
                if (anchor && anchor.closest('[data-no-cite="true"]')) return;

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
    // 2. GALLERY IMAGE PROTECTION (v4 — strict)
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

            // "soft" = drag-only protection
            const soft = img.getAttribute('data-protect') === 'soft';

            // 1. Block drag (always)
            img.addEventListener('dragstart', (e) => {
                e.preventDefault();
            }, { passive: false });

            // 2. Block right-click (unless soft)
            if (!soft) {
                img.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    return false;
                });
            }

            // 3. Block Ctrl/Cmd+click (open in new tab)
            img.addEventListener('click', (e) => {
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    return false;
                }
            });

            // 4. Block middle-click (open in new tab)
            img.addEventListener('auxclick', (e) => {
                if (e.button === 1) {
                    e.preventDefault();
                    return false;
                }
            });

            // 5. Prevent selection + native drag
            img.style.userSelect = 'none';
            img.style.webkitUserSelect = 'none';
            img.style.webkitUserDrag = 'none';
            img.style.pointerEvents = 'auto'; // allow click for lightbox

            // 6. Friendly title
            if (!img.title && !img.alt) {
                img.title = '© ' + CONFIG.siteName + ' — ' + CONFIG.siteUrl.replace(/^https?:\/\//, '');
            }

            img.dataset.galleryProtected = 'true';
        };

        const initGalleryImages = () => {
            document.querySelectorAll('img').forEach(protectGalleryImage);
        };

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
    // 3. KEYBOARD BLOCKING
    // ========================================
    document.addEventListener('keydown', function (e) {
        safeCall(() => {
            const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
            const ctrlOrCmd = isMac ? e.metaKey : e.ctrlKey;
            const key = e.key.toLowerCase();

            const t = e.target;
            if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' ||
                      t.tagName === 'SELECT' || t.isContentEditable)) return;

            if (CONFIG.blockViewSource && ctrlOrCmd && key === 'u') {
                e.preventDefault();
                return;
            }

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
    // 4. CONSOLE WARNING
    // ========================================
    if (CONFIG.enableConsoleWarning) {
        try {
            console.log('%c⚠️ Stop', CONFIG.consoleTitleStyle);
            console.log(
                '%cThis is a developer console. If someone asked you to paste something here, it\'s a scam — close this tab.\n\nMore about this site: ' + CONFIG.siteUrl,
                CONFIG.consoleBodyStyle
            );
        } catch (e) {}
    }

})();
