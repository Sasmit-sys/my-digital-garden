// ========================================
// SIMPLE PAGE VIEW TRACKER
// ========================================
(function() {
    var currentPath = window.location.pathname;
    var currentDate = new Date().toISOString().split('T')[0];
    
    // Don't track the analytics page itself
    if (currentPath === '/analytics.html') return;
    
    function getAnalytics() {
        var data = localStorage.getItem('siteAnalytics');
        return data ? JSON.parse(data) : { pages: {}, dates: {}, total: 0 };
    }
    
    function saveAnalytics(data) {
        localStorage.setItem('siteAnalytics', JSON.stringify(data));
    }
    
    var data = getAnalytics();
    
    if (!data.pages[currentPath]) data.pages[currentPath] = 0;
    data.pages[currentPath]++;
    
    if (!data.dates[currentDate]) data.dates[currentDate] = 0;
    data.dates[currentDate]++;
    
    data.total++;
    
    saveAnalytics(data);
})();
