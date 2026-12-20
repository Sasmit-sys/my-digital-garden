// ========================================
// THEME.JS (Production-Ready)
// ========================================
// Handles Theme Toggling and Mobile Navigation.
// NOTE: Footer logic has been moved to footer.js to prevent conflicts.

(function() {
    'use strict';

    // ========================================
    // 1. THEME INITIALIZATION (Prevents Flash)
    // ========================================
    // Check localStorage, then system preference, then default to 'light'
    const savedTheme = localStorage.getItem('theme');
    let initialTheme = savedTheme;

    if (!initialTheme) {
        // Detect OS/System preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            initialTheme = 'dark';
        } else {
            initialTheme = 'light'; // Fallback to match <html data-theme="light">
        }
    }

    // Apply immediately before the page renders to prevent white flash
    document.documentElement.setAttribute('data-theme', initialTheme);

    // ========================================
    // 2. DOM READY SETUP
    // ========================================
    document.addEventListener('DOMContentLoaded', () => {
        setupThemeToggle();
        setupMobileMenu();
    });

    // ========================================
    // 3. THEME TOGGLE LOGIC
    // ========================================
    function setupThemeToggle() {
        const toggleBtn = document.getElementById('themeToggle');
        if (!toggleBtn) return;

        updateToggleIcon(initialTheme);

        toggleBtn.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const newTheme = current === 'dark' ? 'light' : 'dark';

            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateToggleIcon(newTheme);
        });
    }

    function updateToggleIcon(theme) {
        const toggleBtn = document.getElementById('themeToggle');
        if (!toggleBtn) return;
        
        // Sun icon when in dark mode (click to go light), Moon when in light mode
        toggleBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
        
        // Accessibility: Update aria-label for screen readers
        toggleBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }

    // ========================================
    // 4. MOBILE MENU LOGIC
    // ========================================
    function setupMobileMenu() {
        const menuToggle = document.getElementById('mobileMenuToggle');
        const nav = document.querySelector('.main-nav');
        if (!menuToggle || !nav) return;

        // Create overlay dynamically if it doesn't exist in HTML
        let overlay = document.getElementById('navOverlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'navOverlay';
            overlay.className = 'nav-overlay';
            document.body.appendChild(overlay);
        }

        function closeMenu() {
            nav.classList.remove('active');
            overlay.classList.remove('active');
            menuToggle.textContent = '☰';
            menuToggle.setAttribute('aria-expanded', 'false');
        }

        function openMenu() {
            nav.classList.add('active');
            overlay.classList.add('active');
            menuToggle.textContent = '✕';
            menuToggle.setAttribute('aria-expanded', 'true');
        }

        // Toggle on button click
        menuToggle.addEventListener('click', () => {
            const isOpen = nav.classList.contains('active');
            isOpen ? closeMenu() : openMenu();
        });

        // Close when clicking outside (on the overlay)
        overlay.addEventListener('click', closeMenu);

        // Close when clicking a navigation link
        nav.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', closeMenu);
        });

        // UPGRADE: Close menu when pressing the Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && nav.classList.contains('active')) {
                closeMenu();
                menuToggle.focus(); // Return focus to the button for accessibility
            }
        });
    }
})();
