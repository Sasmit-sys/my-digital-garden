// ========================================
// GLOBAL COPY PROTECTION
// ========================================

// Block right-click context menu
document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
    console.log('Right-click disabled');
});

// Block copy shortcuts (Ctrl+C, Cmd+C, Ctrl+X, etc.)
document.addEventListener('keydown', function(e) {
    // Block Ctrl+C / Cmd+C (Copy)
    if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        e.preventDefault();
        console.log('Copy disabled');
    }
    
    // Block Ctrl+X / Cmd+X (Cut)
    if ((e.ctrlKey || e.metaKey) && e.key === 'x') {
        e.preventDefault();
        console.log('Cut disabled');
    }
    
    // Block Ctrl+A / Cmd+A (Select All)
    if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        e.preventDefault();
        console.log('Select all disabled');
    }
    
    // Block Ctrl+S / Cmd+S (Save)
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        console.log('Save disabled');
    }
    
    // Block Ctrl+P / Cmd+P (Print)
    if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        console.log('Print disabled');
    }
    
    // Block F12 (Developer Tools)
    if (e.key === 'F12') {
        e.preventDefault();
        console.log('Developer tools disabled');
    }
    
    // Block Ctrl+Shift+I / Cmd+Option+I (Inspect)
    if ((e.ctrlKey && e.shiftKey && e.key === 'I') || (e.metaKey && e.altKey && e.key === 'i')) {
        e.preventDefault();
        console.log('Inspect disabled');
    }
    
    // Block Ctrl+Shift+J / Cmd+Option+J (Console)
    if ((e.ctrlKey && e.shiftKey && e.key === 'J') || (e.metaKey && e.altKey && e.key === 'j')) {
        e.preventDefault();
        console.log('Console disabled');
    }
});

// Block copy event
document.addEventListener('copy', function(e) {
    e.preventDefault();
    console.log('Copy event blocked');
});

// Block cut event
document.addEventListener('cut', function(e) {
    e.preventDefault();
    console.log('Cut event blocked');
});

// Block drag and drop (prevents dragging images)
document.addEventListener('dragstart', function(e) {
    e.preventDefault();
    console.log('Drag disabled');
});

// Block image dragging
document.addEventListener('drag', function(e) {
    e.preventDefault();
});

// Optional: Show a message when someone tries to copy
document.addEventListener('copy', function(e) {
    alert('Content is protected and cannot be copied.');
});
