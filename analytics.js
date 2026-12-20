// ========================================
// COUNTER.DEV ANALYTICS (Production-Ready)
// ========================================
// Free, privacy-friendly, server-side visitor tracking
// Upgraded with: DNT respect, deduplication, timezone offset,
// error handling, and consent awareness.
(function () {
    'use strict';

    // ========================================
    // CONFIGURATION
    // ========================================
    var CONFIG = {
        // Your Counter.dev identifier (email or site ID)
        email: 'contact@sasmitadhikari.com.np',
        // CDN URL for the Counter.dev script
        scriptUrl: 'https://cdn.counter.dev/script.js',
        // Respect browser Do-Not-Track preference (privacy-first)
        respectDNT: true,
        // Respect localStorage consent flag (set to true if you add a consent banner later)
        respectConsent: false,
        // Key used in localStorage for consent (if respectConsent is true)
        consentKey: 'analytics_consent',
        // Enable debug logging in console (set to false in production)
        debug: false
    };

    // ========================================
    // GUARD: Don't run in certain environments
    // ========================================
    if (typeof window === 'undefined') return;
    if (typeof document === 'undefined') return;

    // ========================================
    // HELPER: Safe console logging
    // ========================================
    function log(message, type) {
        if (!CONFIG.debug) return;
        var prefix = '[Analytics]';
        if (type === 'error') console.error(prefix, message);
        else if (type === 'warn') console.warn(prefix, message);
        else console.log(prefix, message);
    }

    // ========================================
    // CHECK: Do Not Track (DNT)
    // ========================================
    function isDoNotTrackEnabled() {
        if (!CONFIG.respectDNT) return false;
        // Check navigator.doNotTrack, window.doNotTrack, and MSIE's legacy property
        var dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
        return dnt === '1' || dnt === 'yes';
    }

    // ========================================
    // CHECK: User consent (for future consent banners)
    // ========================================
    function hasConsent() {
        if (!CONFIG.respectConsent) return true;
        try {
            var stored = localStorage.getItem(CONFIG.consentKey);
            return stored === 'granted';
        } catch (e) {
            // If localStorage is blocked, default to true so analytics still works
            return true;
        }
    }

    // ========================================
    // CHECK: Is the script already loaded?
    // ========================================
    function isAlreadyLoaded() {
        // Check if our marker exists on the script tag
        var existing = document.querySelector('script[data-counterdev="' + CONFIG.email + '"]');
        if (existing) return true;

        // Also check if the global Counter.dev object already exists
        if (typeof window.counterDevLoaded !== 'undefined') return true;

        return false;
    }

    // ========================================
    // GET: Automatic UTC offset for accurate daily stats
    // ========================================
    function getUtcOffset() {
        try {
            // Returns offset in hours (e.g., +5.75 for Nepal)
            var offsetMinutes = new Date().getTimezoneOffset();
            var offsetHours = -offsetMinutes / 60;
            return offsetHours.toString();
        } catch (e) {
            return '0';
        }
    }

    // ========================================
    // MAIN: Load the analytics script
    // ========================================
    function loadAnalytics() {
        // 1. Respect Do Not Track
        if (isDoNotTrackEnabled()) {
            log('Do Not Track is enabled. Analytics skipped.', 'warn');
            return;
        }

        // 2. Respect user consent
        if (!hasConsent()) {
            log('User has not granted analytics consent. Skipped.', 'warn');
            return;
        }

        // 3. Prevent duplicate loading
        if (isAlreadyLoaded()) {
            log('Analytics already loaded. Skipping duplicate.', 'warn');
            return;
        }

        // 4. Create and configure the script tag
        try {
            var script = document.createElement('script');
            script.setAttribute('data-id', CONFIG.email);
            script.setAttribute('data-utcoffset', getUtcOffset());
            script.setAttribute('data-counterdev', CONFIG.email); // Our deduplication marker
            script.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
            script.src = CONFIG.scriptUrl;
            script.async = true;

            // 5. Success handler
            script.onload = function () {
                window.counterDevLoaded = true;
                log('Counter.dev analytics loaded successfully.');
            };

            // 6. Error handler (graceful fallback)
            script.onerror = function () {
                log('Failed to load Counter.dev analytics. Tracking disabled for this session.', 'error');
                // Remove the broken tag to keep DOM clean
                if (script.parentNode) script.parentNode.removeChild(script);
            };

            // 7. Inject into head
            var head = document.head || document.getElementsByTagName('head')[0];
            if (head) {
                head.appendChild(script);
            } else {
                // Fallback: append to document element
                document.documentElement.appendChild(script);
            }
        } catch (error) {
            log('Error initializing analytics: ' + error.message, 'error');
        }
    }

    // ========================================
    // PUBLIC API: Expose helpers for consent management
    // ========================================
    // You can call these from your consent banner later:
    //   window.Analytics.grantConsent()
    //   window.Analytics.revokeConsent()
    window.Analytics = {
        grantConsent: function () {
            try {
                localStorage.setItem(CONFIG.consentKey, 'granted');
                loadAnalytics();
                log('Consent granted. Analytics loaded.');
            } catch (e) {
                log('Could not save consent to localStorage.', 'error');
            }
        },
        revokeConsent: function () {
            try {
                localStorage.setItem(CONFIG.consentKey, 'revoked');
                log('Consent revoked. Analytics will not track future pageviews.');
            } catch (e) {
                log('Could not save consent revocation.', 'error');
            }
        },
        getStatus: function () {
            return {
                loaded: typeof window.counterDevLoaded !== 'undefined',
                dntEnabled: isDoNotTrackEnabled(),
                consentGiven: hasConsent()
            };
        }
    };

    // ========================================
    // BOOT: Load analytics when DOM is ready
    // ========================================
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadAnalytics);
    } else {
        loadAnalytics();
    }
})();
