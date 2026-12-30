(function() {
  "use strict";
  
  // 1. Apply saved theme immediately (prevents white flash)
  var savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
  }

  // 2. Function to update the moon/sun icons
  function syncThemeIcons() {
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    var iconName = isDark ? 'sun' : 'moon';
    
    document.querySelectorAll('.theme-toggle').forEach(function(btn) {
      btn.innerHTML = '<i data-lucide="' + iconName + '" class="ti"></i>';
    });
    
    if (window.lucide) lucide.createIcons();
  }

  // 3. The actual toggle function
  function toggleTheme() {
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    var newTheme = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  }

  // 4. Watch for theme changes and update icons automatically
  new MutationObserver(syncThemeIcons).observe(document.documentElement, { 
    attributes: true, 
    attributeFilter: ['data-theme'] 
  });

  // 5. Attach listeners safely
  function initThemeButtons() {
    syncThemeIcons();
    document.querySelectorAll('.theme-toggle').forEach(function(btn) {
      // Using onclick prevents duplicate listeners from stacking up
      btn.onclick = toggleTheme; 
    });
  }

  // Run immediately if DOM is ready, otherwise wait
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThemeButtons);
  } else {
    initThemeButtons();
  }
})();
