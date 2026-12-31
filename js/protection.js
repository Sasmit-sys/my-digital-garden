// ========================================
// PROTECTION.JS (Professional, Smart & Tool-Friendly)
// ========================================
// Protects your content without breaking the user's browser, accessibility, or your own tools.
// Upgrades: Selective image protection (allows saving tool outputs & gallery lightbox), 
// smarter clipboard handling, and passive event listeners.

(function () {
    'use strict';

    // ========================================
    // CONFIGURATION
    // ========================================
    const CONFIG = {
        siteUrl: window.location.origin,
        siteName: 'Sasmit Adhikari',
        enableConsoleWarning: true,
        // Excludes elements where copying/saving should be allowed (e.g., your tools, forms, and gallery lightbox)
        allowSelectors: '.tool-output, .tool-card-internal, .lightbox, .lightbox-content, [data-allow-save="true"]'
    };

    // ========================================
    // 1. SMART COPY PROTECTION
    // ========================================
    // Appends a citation to copied text, but allows unrestricted copying inside tools and forms.
    document.addEventListener('copy', function (e) {
        const selection = window.getSelection();
        const selectedText = selection.toString().trim();
        if (!selectedText) return;

        // Allow unrestricted copying inside form inputs, textareas, or designated tool areas
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.closest(CONFIG.allowSelectors)) {
            return; 
        }

        const citation = `\n\n---------------------------------\nRead more at ${CONFIG.siteUrl} | © ${new Date().getFullYear()} ${CONFIG.siteName}`;
        e.clipboardData.setData('text/plain', selectedText + citation);
        e.preventDefault();
    }, { passive: false });

    // ========================================
    // 2. SELECTIVE IMAGE PROTECTION
    // ========================================
    // Protects site images, but allows users to save generated tool outputs and gallery lightbox images.
    document.addEventListener('DOMContentLoaded', () => {
        const images = document.querySelectorAll('img');
        
        images.forEach(img => {
            // Skip protection for images inside tools, the lightbox, or explicitly marked as safe
            if (img.closest(CONFIG.allowSelectors) || img.hasAttribute('data-allow-save')) {
                return;
            }
            
            img.addEventListener('contextmenu', e => {
                e.preventDefault();
            }, { passive: false });
            
            img.addEventListener('dragstart', e => {
                e.preventDefault();
            }, { passive: false });
            
            if (!img.title) {
                img.title = '© ' + CONFIG.siteName;
            }
        });
    });

    // ========================================
    // 3. KEYBOARD SHORTCUT BLOCKING (Refined)
    // ========================================
    document.addEventListener('keydown', function (e) {
        const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
        const ctrlOrCmd = isMac ? e.metaKey : e.ctrlKey;

        // Block View Source (Ctrl+U / Cmd+U)
        if (ctrlOrCmd && e.key.toLowerCase() === 'u') {
            e.preventDefault();
        }
        
        // Block Developer Tools (F12, Ctrl+Shift+I/J/C)
        if (e.key === 'F12' || (ctrlOrCmd && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase()))) {
            e.preventDefault();
        }
    }, { passive: false });

    // ========================================
    // 4. CONSOLE WARNING (Psychological Deterrent)
    // ========================================
    if (CONFIG.enableConsoleWarning) {
        const styleTitle = 'font-size: 40px; font-weight: bold; color: #ef4444; text-shadow: 2px 2px 0 #000;';
        const styleBody = 'font-size: 14px; color: #fff; background: #1e293b; padding: 10px; border-radius: 5px; line-height: 1.5;';
        
        console.log('%c⚠️ STOP!', styleTitle);
        console.log(
            '%cThis browser feature is intended for developers. If someone told you to copy-paste something here, it is a scam and will give them access to your account or steal your data.',
            styleBody
        );
    }

})();
