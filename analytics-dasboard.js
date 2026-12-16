// ========================================
// ANALYTICS DASHBOARD
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
});

function checkAuth() {
    var isAuthenticated = false;
    
    try {
        var cmsUser = localStorage.getItem('sveltia-cms-user') || 
                     localStorage.getItem('netlify-cms-user');
        
        if (cmsUser) {
            var userData = JSON.parse(cmsUser);
            if (userData && userData.email) {
                isAuthenticated = true;
            }
        }
        
        var ghToken = localStorage.getItem('github-token') || 
                     localStorage.getItem('gh-token');
        if (ghToken) {
            isAuthenticated = true;
        }
    } catch (e) {
        console.log('Auth check error:', e);
    }
    
    if (isAuthenticated) {
        document.getElementById('analyticsContent').style.display = 'block';
        loadDashboard();
        setupEventListeners();
    } else {
        document.getElementById('accessDenied').style.display = 'block';
    }
}

function setupEventListeners() {
    document.getElementById('refreshData').addEventListener('click', loadDashboard);
    document.getElementById('clearData').addEventListener('click', function() {
        if (confirm('Are you sure you want to clear all analytics data?')) {
            localStorage.removeItem('siteAnalytics');
            loadDashboard();
            alert('Analytics data cleared!');
        }
    });
}

function loadDashboard() {
    var data = window.getSiteAnalytics ? window.getSiteAnalytics() : { pages: {}, dates: {}, total: 0 };
    
    document.getElementById('totalViews').textContent = data.total || 0;
    
    var today = new Date().toISOString().split('T')[0];
    document.getElementById('todayViews').textContent = data.dates[today] || 0;
    
    var uniquePages = Object.keys(data.pages || {}).length;
    document.getElementById('uniquePages').textContent = uniquePages;
    
    renderPagesChart(data.pages || {});
    renderDatesChart(data.dates || {});
}

function renderPagesChart(pages) {
    var container = document.getElementById('pagesChart');
    container.innerHTML = '';
    
    var sortedPages = Object.entries(pages).sort(function(a, b) {
        return b[1] - a[1];
    }).slice(0, 10);
    
    if (sortedPages.length === 0) {
        container.innerHTML = '<p class="no-data">No page view data yet. Start browsing the site!</p>';
        return;
    }
    
    var maxViews = sortedPages[0][1];
    
    sortedPages.forEach(function(item) {
        var path = item[0];
        var views = item[1];
        var percentage = (views / maxViews) * 100;
        
        var bar = document.createElement('div');
        bar.className = 'chart-bar';
        bar.innerHTML = '<div class="bar-label">' + path + '</div>' +
                       '<div class="bar-track">' +
                       '<div class="bar-fill" style="width: ' + percentage + '%"></div>' +
                       '</div>' +
                       '<div class="bar-value">' + views + ' views</div>';
        container.appendChild(bar);
    });
}

function renderDatesChart(dates) {
    var container = document.getElementById('datesChart');
    container.innerHTML = '';
    
    var last7Days = [];
    for (var i = 6; i >= 0; i--) {
        var date = new Date();
        date.setDate(date.getDate() - i);
        last7Days.push(date.toISOString().split('T')[0]);
    }
    
    var maxViews = 0;
    last7Days.forEach(function(date) {
        var views = dates[date] || 0;
        if (views > maxViews) maxViews = views;
    });
    
    if (maxViews === 0) {
        container.innerHTML = '<p class="no-data">No activity data yet.</p>';
        return;
    }
    
    last7Days.forEach(function(date) {
        var views = dates[date] || 0;
        var percentage = maxViews > 0 ? (views / maxViews) * 100 : 0;
        var dateObj = new Date(date);
        var dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
        var dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        var bar = document.createElement('div');
        bar.className = 'chart-bar';
        bar.innerHTML = '<div class="bar-label">' + dayName + '<br><small>' + dateStr + '</small></div>' +
                       '<div class="bar-track">' +
                       '<div class="bar-fill" style="width: ' + percentage + '%"></div>' +
                       '</div>' +
                       '<div class="bar-value">' + views + ' views</div>';
        container.appendChild(bar);
    });
}
