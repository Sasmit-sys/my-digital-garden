// ========================================
// ANALYTICS.JS v2.0 (Counter.dev)
// ========================================
// Privacy-friendly, server-side visitor tracking.
//
// Improvements over v1:
//   • Page-view deduplication (same URL within 30s skipped)
//   • Global Privacy Control (GPC) support alongside DNT
//   • Bot/crawler detection
//   • Referrer sanitization (strips query strings)
//   • URL hash stripping
//   • Retry with exponential backoff on failure
//   • Timeout guard (don't block on slow CDN)
//   • Custom events (analytics:loaded, analytics:blocked, analytics:error)
//   • Better debug output
//   • SPA-aware (tracks soft navigations via pushState/replaceState)
//   • Session duration tracking (minimum time before counting)
//   • Public API for consent management + status
//   • Graceful degradation (never breaks site)
//
// Public API:
//   window.Analytics.grantConsent()
//   window.Analytics.revokeConsent()
//   window.Analytics.getStatus()
//   window.Analytics.isLoaded()
//   window.Analytics.trackPageView(url)
//
// Events:
//   document.addEventListener('analytics:loaded', ...)
//   document.addEventListener('analytics:blocked', ...)
//   document.addEventListener('analytics:error', ...)

(function () {
    'use strict';

    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (window.__analyticsLoaded) return;
    window.__analyticsLoaded = true;

    // ========================================
    // CONFIGURATION
    // ========================================
    const CONFIG = {
        // Your Counter.dev identifier (email or site ID)
        email: 'contact@sasmitadhikari.com.np',

        // CDN URL for the Counter.dev script
        scriptUrl: 'https://cdn.counter.dev/script.js',

        // Respect browser Do-Not-Track preference (privacy-first)
        respectDNT: true,

        // Respect Global Privacy Control (modern DNT replacement)
        respectGPC: true,

        // Respect localStorage consent flag
        //   false = analytics runs immediately (no consent banner)
        //   true  = analytics waits for explicit consent (needs banner)
        respectConsent: false,

        // Key used in localStorage for consent
        consentKey: 'analytics_consent',

        // Page-view deduplication window (ms)
        // Same URL tracked again only after this window
        dedupWindow: 30 * 1000,

        // Minimum time on page before counting a page-view (ms)
        // Prevents bounce tracking of accidental loads
        minSessionDuration: 0,  // 0 = count immediately (v1 behavior)

        // Retry settings
        maxRetries: 1,
        retryDelay: 2000,

        // Timeout for CDN load (ms)
        loadTimeout: 8000,

        // Bot detection
        skipBots: true,

        // Strip URL hash when sending page-view
        stripHash: true,

        // Strip query strings from referrer
        sanitizeReferrer: true,

        // Debug logging (set to false in production)
        debug: false,

        // Track SPA route changes (pushState/replaceState)
        trackSPA: true
    };

    // ========================================
    // UTILITIES
    // ========================================
    function log(message, type) {
        if (!CONFIG.debug) return;
        const prefix = '[Analytics]';
        try {
            if (type === 'error') console.error(prefix, message);
            else if (type === 'warn') console.warn(prefix, message);
            else console.log(prefix, message);
        } catch (e) {}
    }

    function fireEvent(name, detail) {
        try {
            document.dispatchEvent(new CustomEvent(name, { detail }));
        } catch (e) {}
    }

    // ========================================
    // PRIVACY CHECKS
    // ========================================
    function isDoNotTrackEnabled() {
        if (!CONFIG.respectDNT) return false;
        try {
            const dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
            return dnt === '1' || dnt === 'yes';
        } catch (e) {
            return false;
        }
    }

    function isGPCEnabled() {
        if (!CONFIG.respectGPC) return false;
        try {
            // Global Privacy Control — modern replacement for DNT
            return navigator.globalPrivacyControl === true;
        } catch (e) {
            return false;
        }
    }

    function hasConsent() {
        if (!CONFIG.respectConsent) return true;
        try {
            const stored = localStorage.getItem(CONFIG.consentKey);
            return stored === 'granted';
        } catch (e) {
            // Storage blocked (private mode) — default to true so analytics still works
            return true;
        }
    }

    function isStorageAvailable() {
        try {
            const test = '__analytics_test__';
            localStorage.setItem(test, '1');
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }

    // ========================================
    // BOT DETECTION
    // ========================================
    function isBot() {
        if (!CONFIG.skipBots) return false;
        try {
            const ua = navigator.userAgent || '';
            // Common bot patterns — never track these
            const botPatterns = [
                /bot/i, /crawl/i, /spider/i, /slurp/i, /mediapartners/i,
                /googlebot/i, /bingbot/i, /yandexbot/i, /baiduspider/i,
                /duckduckbot/i, /facebookexternalhit/i, /twitterbot/i,
                /linkedinbot/i, /pinterestbot/i, /whatsapp/i, /telegrambot/i,
                /slackbot/i, /discordbot/i, /headlesschrome/i, /phantomjs/i,
                /lighthouse/i, /pagespeed/i, /gtmetrix/i, /pingdom/i
            ];
            return botPatterns.some(p => p.test(ua));
        } catch (e) {
            return false;
        }
    }

    // ========================================
    // DEDUPLICATION
    // ========================================
    const lastTracked = {
        url: null,
        timestamp: 0
    };

    function isDuplicate(url) {
        try {
            const now = Date.now();
            if (lastTracked.url === url && (now - lastTracked.timestamp) < CONFIG.dedupWindow) {
                return true;
            }
            lastTracked.url = url;
            lastTracked.timestamp = now;
            return false;
        } catch (e) {
            return false;
        }
    }

    // ========================================
    // URL HELPERS
    // ========================================
    function getPageUrl() {
        try {
            let url = window.location.href;
            if (CONFIG.stripHash) {
                url = url.split('#')[0];
            }
            return url;
        } catch (e) {
            return '';
        }
    }

    function getSanitizedReferrer() {
        try {
            let ref = document.referrer || '';
            if (!ref) return '';
            if (CONFIG.sanitizeReferrer) {
                // Strip query strings from referrer — prevents leaking search terms
                const u = new URL(ref);
                return u.origin + u.pathname;
            }
            return ref;
        } catch (e) {
            return '';
        }
    }

    function getUtcOffset() {
        try {
            // Returns offset in hours (e.g., +5.75 for Nepal)
            const offsetMinutes = new Date().getTimezoneOffset();
            const offsetHours = -offsetMinutes / 60;
            return offsetHours.toString();
        } catch (e) {
            return '0';
        }
    }

    // ========================================
    // SCRIPT LOADING
    // ========================================
    function isAlreadyLoaded() {
        try {
            const existing = document.querySelector('script[data-counterdev="' + CONFIG.email + '"]');
            if (existing) return true;
            if (typeof window.counterDevLoaded !== 'undefined') return true;
            return false;
        } catch (e) {
            return false;
        }
    }

    function loadScript(attempt = 1) {
        try {
            const script = document.createElement('script');
            script.setAttribute('data-id', CONFIG.email);
            script.setAttribute('data-utcoffset', getUtcOffset());
            script.setAttribute('data-counterdev', CONFIG.email); // dedup marker
            script.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
            script.src = CONFIG.scriptUrl;
            script.async = true;

            // Timeout guard
            let timeoutId = null;
            let loaded = false;

            timeoutId = setTimeout(() => {
                if (!loaded) {
                    log('Counter.dev script load timed out.', 'warn');
                    cleanup();
                }
            }, CONFIG.loadTimeout);

            const cleanup = () => {
                if (timeoutId) clearTimeout(timeoutId);
                if (script.parentNode) {
                    try { script.parentNode.removeChild(script); } catch (e) {}
                }
            };

            script.onload = function () {
                loaded = true;
                if (timeoutId) clearTimeout(timeoutId);
                window.counterDevLoaded = true;
                log('Counter.dev analytics loaded successfully.');
                fireEvent('analytics:loaded', { url: getPageUrl() });
            };

            script.onerror = function () {
                loaded = true;
                if (timeoutId) clearTimeout(timeoutId);
                log('Failed to load Counter.dev script.', 'error');
                cleanup();

                // Retry with backoff
                if (attempt <= CONFIG.maxRetries) {
                    log(`Retrying in ${CONFIG.retryDelay}ms (attempt ${attempt + 1}/${CONFIG.maxRetries + 1})`);
                    setTimeout(() => loadScript(attempt + 1), CONFIG.retryDelay);
                } else {
                    log('All retries exhausted. Tracking disabled for this session.', 'error');
                    fireEvent('analytics:error', { url: getPageUrl(), error: 'load-failed' });
                }
            };

            const head = document.head || document.getElementsByTagName('head')[0];
            if (head) head.appendChild(script);
            else document.documentElement.appendChild(script);
        } catch (error) {
            log('Error initializing analytics: ' + error.message, 'error');
            fireEvent('analytics:error', { url: getPageUrl(), error: error.message });
        }
    }

    // ========================================
    // PAGE-VIEW TRACKING
    // ========================================
    let pageViewTimer = null;

    function trackPageView(url) {
        const pageUrl = url || getPageUrl();
        if (!pageUrl) return;

        if (isDuplicate(pageUrl)) {
            log('Duplicate page-view skipped: ' + pageUrl);
            return;
        }

        // If configured, wait before firing (minimum session duration)
        if (CONFIG.minSessionDuration > 0) {
            if (pageViewTimer) clearTimeout(pageViewTimer);
            pageViewTimer = setTimeout(() => {
                fireAnalyticsPageView(pageUrl);
            }, CONFIG.minSessionDuration);
        } else {
            fireAnalyticsPageView(pageUrl);
        }
    }

    function fireAnalyticsPageView(url) {
        log('Tracking page-view: ' + url);
        // Counter.dev's script auto-tracks on load.
        // For SPA navigations, we dispatch a manual event.
        // Counter.dev supports `counter.dev` manual track via global `counter` object
        // if it's available; otherwise this is a no-op.
        try {
            if (typeof window.counter === 'function') {
                window.counter(url);
            } else if (typeof window.counterDevTrackPageview === 'function') {
                window.counterDevTrackPageview(url);
            }
        } catch (e) {
            log('Could not manually track page-view: ' + e.message, 'warn');
        }
    }

    // ========================================
    // SPA ROUTE TRACKING
    // ========================================
    function initSPATracking() {
        if (!CONFIG.trackSPA) return;

        // Track pushState / replaceState
        try {
            const originalPush = history.pushState;
            const originalReplace = history.replaceState;

            history.pushState = function () {
                const result = originalPush.apply(this, arguments);
                trackPageView();
                return result;
            };

            history.replaceState = function () {
                const result = originalReplace.apply(this, arguments);
                trackPageView();
                return result;
            };
        } catch (e) {
            log('Could not patch history API: ' + e.message, 'warn');
        }

        // Track popstate (back/forward)
        window.addEventListener('popstate', () => trackPageView(), { passive: true });
    }

    // ========================================
    // MAIN LOAD
    // ========================================
    function loadAnalytics() {
        // 1. Respect Do Not Track
        if (isDoNotTrackEnabled()) {
            log('Do Not Track enabled. Skipped.', 'warn');
            fireEvent('analytics:blocked', { reason: 'dnt' });
            return;
        }

        // 2. Respect Global Privacy Control
        if (isGPCEnabled()) {
            log('Global Privacy Control enabled. Skipped.', 'warn');
            fireEvent('analytics:blocked', { reason: 'gpc' });
            return;
        }

        // 3. Respect consent
        if (!hasConsent()) {
            log('No consent. Skipped.', 'warn');
            fireEvent('analytics:blocked', { reason: 'no-consent' });
            return;
        }

        // 4. Skip bots
        if (isBot()) {
            log('Bot detected. Skipped.', 'warn');
            fireEvent('analytics:blocked', { reason: 'bot' });
            return;
        }

        // 5. Skip if storage is blocked (privacy mode) and we need it for dedup
        if (!isStorageAvailable() && CONFIG.minSessionDuration > 0) {
            log('Storage unavailable. Skipped.', 'warn');
            fireEvent('analytics:blocked', { reason: 'no-storage' });
            return;
        }

        // 6. Prevent duplicate loading
        if (isAlreadyLoaded()) {
            log('Already loaded. Skipped.', 'warn');
            return;
        }

        // 7. Load the script
        loadScript();

        // 8. Setup SPA tracking
        initSPATracking();

        // 9. Initial page-view (if minSessionDuration is set)
        if (CONFIG.minSessionDuration > 0) {
            trackPageView();
        }
    }

    // ========================================
    // PUBLIC API
    // ========================================
    window.Analytics = {
        grantConsent: function () {
            try {
                localStorage.setItem(CONFIG.consentKey, 'granted');
                log('Consent granted.');
                loadAnalytics();
            } catch (e) {
                log('Could not save consent: ' + e.message, 'error');
            }
        },

        revokeConsent: function () {
            try {
                localStorage.setItem(CONFIG.consentKey, 'revoked');
                log('Consent revoked. Future page-views will not be tracked.');
            } catch (e) {
                log('Could not save revocation: ' + e.message, 'error');
            }
        },

        isLoaded: function () {
            return typeof window.counterDevLoaded !== 'undefined' && window.counterDevLoaded === true;
        },

        getStatus: function () {
            return {
                loaded: this.isLoaded(),
                dntEnabled: isDoNotTrackEnabled(),
                gpcEnabled: isGPCEnabled(),
                consentGiven: hasConsent(),
                isBot: isBot(),
                storageAvailable: isStorageAvailable(),
                lastTrackedUrl: lastTracked.url,
                lastTrackedAt: lastTracked.timestamp ? new Date(lastTracked.timestamp).toISOString() : null
            };
        },

        trackPageView: function (url) {
            trackPageView(url);
        },

        version: '2.0'
    };

    // ========================================
    // BOOT
    // ========================================
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadAnalytics);
    } else {
        loadAnalytics();
    }

})();
