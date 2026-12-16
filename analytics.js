// ========================================
// SIMPLE PRIVACY-FRIENDLY ANALYTICS
// ========================================
(function() {
    'use strict';
    
    var currentPath = window.location.pathname;
    var currentDate = new Date().toISOString().split('T')[0];
    
    function getAnalytics() {
        var data = localStorage.getItem('siteAnalytics');
        return data ? JSON.parse(data) : { pages: {}, dates: {}, total: 0 };
    }
    
    function saveAnalytics(data) {
        localStorage.setItem('siteAnalytics', JSON.stringify(data));
    }
    
    function trackPageView() {
        var data = getAnalytics();
        
        if (!data.pages[currentPath]) {
            data.pages[currentPath] = 0;
        }
        data.pages[currentPath]++;
        
        if (!data.dates[currentDate]) {
            data.dates[currentDate] = 0;
        }
        data.dates[currentDate]++;
        
        data.total++;
        
        saveAnalytics(data);
    }
    
    if (currentPath !== '/analytics.html') {
        trackPageView();
    }
    
    window.getSiteAnalytics = getAnalytics;
})();
