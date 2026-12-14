// Configuration
const REPO_OWNER = 'Sasmit-sys';
const REPO_NAME = 'my-digital-garden';
const BRANCH = 'main';

// Get the filename from URL parameter
const urlParams = new URLSearchParams(window.location.search);
const filename = urlParams.get('file');

console.log('=== NOTE.JS LOADED ===');
console.log('Filename from URL:', filename);

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', async () => {
    console.log('DOM ready, starting to load note...');
    
    // Load the note
    if (filename) {
        await loadNote(filename);
    } else {
        console.error('No filename in URL!');
        document.getElementById('noteTitle').textContent = 'Note not found';
        document.getElementById('noteContent').textContent = 'No note file specified in URL.';
    }
    
    // Initialize controls AFTER the note is loaded
    initializeControls();
});

// Load and display the note
async function loadNote(filename) {
    try {
        console.log('=== LOADING NOTE ===');
        console.log('Filename:', filename);
        
        const url = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/content/notes/${filename}`;
        console.log('Fetching from:', url);
        
        const response =
