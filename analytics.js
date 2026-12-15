// ========================================
// SIMPLE PRIVACY-FRIENDLY ANALYTICS
// ========================================
// Tracks page views using localStorage (no cookies, no external services)
(function() {
    'use strict';
    
    // Get current page path
    var currentPath = window.location.pathname;
    var currentDate = new Date().toISOString().split('T')[0];
    
    // Get or create analytics data
    function getAnalytics() {
        var data = localStorage.getItem('siteAnalytics');
        return data ? JSON.parse(data) : { pages: {}, dates: {}, total: 0 };
    }
    
    // Save analytics data
    function saveAnalytics(data) {
        localStorage.setItem('siteAnalytics', JSON.stringify(data));
    }
    
    // Track page view
    function trackPageView() {
        var data = getAnalytics();
        
        // Track by page
        if (!data.pages[currentPath]) {
            data.pages[currentPath] = 0;
        }
        data.pages[currentPath]++;
        
        // Track by date
        if (!data.dates[currentDate]) {
            data.dates[currentDate] = 0;
        }
        data.dates[currentDate]++;
        
        // Track total
        data.total++;
        
        saveAnalytics(data);
        console.log('Page view tracked:', currentPath);
    }
    
    // Track on page load
    trackPageView();
    
    // Expose function to get analytics (for dashboard)
    window.getSiteAnalytics = getAnalytics;
})();
