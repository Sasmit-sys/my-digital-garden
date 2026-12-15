// ========================================
// COUNTER.DEV ANALYTICS
// ========================================
// Tracks ALL visitors, stores data server-side
(function() {
    'use strict';
    
    // IMPORTANT: Replace with your actual email
    var EMAIL = 'contact@sasmitadhikari.com.np'; // <-- CHANGE THIS
    
    var script = document.createElement('script');
    script.setAttribute('data-id', EMAIL);
    script.src = 'https://cdn.counter.dev/script.js';
    script.async = true;
    document.head.appendChild(script);
    
    console.log('Analytics tracking enabled for:', EMAIL);
})();
