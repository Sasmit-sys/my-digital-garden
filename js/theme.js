(function() {
  "use strict";
  
  // 1. Apply saved theme immediately on load
  var savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
  }

  // 2. Function to update the moon/sun icons
  function syncThemeIcon() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var iconName = dark ? 'sun' : 'moon';
    
    // Update ALL theme toggle buttons on the page
    document.querySelectorAll('.theme-toggle').forEach(function(btn) {
      btn.innerHTML = '<i data-lucide="' + iconName + '" class="ti"></i>';
    });
    
    // Re-render icons
    if (window.lucide) lucide.createIcons();
  }

  // 3. Watch for theme changes and update icons automatically
  new MutationObserver(syncThemeIcon).observe(document.documentElement, { 
    attributes: true, 
    attributeFilter: ['data-theme'] 
  });

  // 4. Add click listeners to all theme toggle buttons when DOM is ready
  document.addEventListener('DOMContentLoaded', function() {
    syncThemeIcon(); // Set correct icon on load
    
    var themeBtns = document.querySelectorAll('.theme-toggle');
    themeBtns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        var newTheme = isDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
      });
    });
  });
})();
