// ========================================
// THEME TOGGLE
// ========================================
(function() {
    // Get saved theme or default to dark
    var savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    // Wait for DOM
    document.addEventListener('DOMContentLoaded', function() {
        setupThemeToggle();
        setupMobileMenu();
    });
    
    function setupThemeToggle() {
        var toggleBtn = document.getElementById('themeToggle');
        if (!toggleBtn) return;
        
        updateToggleIcon();
        
        toggleBtn.addEventListener('click', function() {
            var current = document.documentElement.getAttribute('data-theme');
            var newTheme = current === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateToggleIcon();
        });
    }
    
    function updateToggleIcon() {
        var toggleBtn = document.getElementById('themeToggle');
        if (!toggleBtn) return;
        
        var current = document.documentElement.getAttribute('data-theme');
        toggleBtn.textContent = current === 'dark' ? '☀️' : '🌙';
        toggleBtn.title = current === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    }
    
    // ========================================
    // MOBILE MENU
    // ========================================
    function setupMobileMenu() {
        var menuToggle = document.getElementById('mobileMenuToggle');
        var nav = document.querySelector('.main-nav');
        var overlay = document.getElementById('navOverlay');
        
        if (!menuToggle || !nav) return;
        
        // Create overlay if it doesn't exist
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'navOverlay';
            overlay.className = 'nav-overlay';
            document.body.appendChild(overlay);
        }
        
        menuToggle.addEventListener('click', function() {
            nav.classList.toggle('active');
            overlay.classList.toggle('active');
            menuToggle.textContent = nav.classList.contains('active') ? '✕' : '☰';
        });
        
        overlay.addEventListener('click', function() {
            nav.classList.remove('active');
            overlay.classList.remove('active');
            menuToggle.textContent = '☰';
        });
        
        // Close menu when clicking a link
        var navLinks = nav.querySelectorAll('.nav-link');
        navLinks.forEach(function(link) {
            link.addEventListener('click', function() {
                nav.classList.remove('active');
                overlay.classList.remove('active');
                menuToggle.textContent = '☰';
            });
        });
    }
})();
