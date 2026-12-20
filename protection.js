// ========================================
// PROTECTION.JS (Professional & Smart)
// ========================================
// Protects your content without breaking the user's browser or your own tools.
// Features: Smart Copy (Citation appending), Image Protection, and Console Deterrent.

(function () {
    'use strict';

    // ========================================
    // CONFIGURATION
    // ========================================
    const CONFIG = {
        // Your site URL for the clipboard citation
        siteUrl: window.location.origin,
        siteName: 'Sasmit Adhikari',
        // Enable the "Console Warning" (The big red "STOP!" message)
        enableConsoleWarning: true,
        // Strictness: 'smart' (allows inputs) or 'strict' (blocks everything)
        mode: 'smart' 
    };

    // ========================================
    // 1. SMART COPY PROTECTION (The "Pro" Move)
    // ========================================
    // Instead of blocking copy, we append a "Read more" citation to the clipboard.
    document.addEventListener('copy', function (e) {
        // If in strict mode, or if they are copying from a protected text area
        const selection = window.getSelection();
        const selectedText = selection.toString().trim();

        if (!selectedText) return;

        // Don't block copying inside form inputs (your tools need this!)
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return; 
        }

        // Create the citation text
        const citation = `\n\n---------------------------------\nRead more at ${CONFIG.siteUrl} | © ${CONFIG.siteName}`;
        
        // Create a new text payload
        const newPayload = selectedText + citation;
        
        // Overwrite the clipboard data
        e.clipboardData.setData('text/plain', newPayload);
        e.preventDefault();
    });

    // ========================================
    // 2. IMAGE PROTECTION (Targeted)
    // ========================================
    // Only protect images, don't break the rest of the site.
    document.addEventListener('DOMContentLoaded', () => {
        const images = document.querySelectorAll('img');
        
        images.forEach(img => {
            // Prevent right-click on images
            img.addEventListener('contextmenu', e => e.preventDefault());
            
            // Prevent dragging images (stops "Save Image As" via drag)
            img.addEventListener('dragstart', e => e.preventDefault());
            
            // Add a subtle title to deter casual savers
            if (!img.title) img.title = '© ' + CONFIG.siteName;
        });
    });

    // ========================================
    // 3. KEYBOARD SHORTCUT BLOCKING
    // ========================================
    document.addEventListener('keydown', function (e) {
        const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
        const ctrlOrCmd = isMac ? e.metaKey : e.ctrlKey;

        // Block View Source (Ctrl+U / Cmd+U)
        if (ctrlOrCmd && e.key === 'u') {
            e.preventDefault();
            return;
        }

        // Block Developer Tools (F12, Ctrl+Shift+I/J/C)
        if (e.key === 'F12') {
            e.preventDefault();
            return;
        }
        if (ctrlOrCmd && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) {
            e.preventDefault();
            return;
        }
    });

    // ========================================
    // 4. CONSOLE WARNING (Psychological Deterrent)
    // ========================================
    // If they manage to open the console, show them a scary warning.
    if (CONFIG.enableConsoleWarning) {
        const styleTitle = 'font-size: 40px; font-weight: bold; color: #ef4444; text-shadow: 2px 2px 0 #000;';
        const styleBody = 'font-size: 16px; color: #fff; background: #1e293b; padding: 10px; border-radius: 5px;';
        
        console.log('%c⚠️ STOP!', styleTitle);
        console.log(
            '%cThis browser feature is intended for developers. If someone told you to copy-paste something here, it is a scam and will give them access to your account or steal your data.',
            styleBody
        );
    }

})();
