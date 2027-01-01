// Single note reader: side picture + distraction-free reading mode
(function () {
  'use strict';
  const el = id => document.getElementById(id);

  function setupReadingMode() {
    let size = 1.3;
    try { size = parseFloat(localStorage.getItem('readSize')) || size; } catch (e) {}

    const resize = step => {
      size = Math.min(1.9, Math.max(1, Math.round((size + step) * 10) / 10));
      document.body.style.setProperty('--read-size', `${size}rem`);
      try { localStorage.setItem('readSize', size); } catch (e) {}
    };
    const progress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el('readingProgress').style.width = `${max > 0 ? Math.min(100, window.scrollY / max * 100) : 100}%`;
    };
    const toggle = on => {
      document.body.classList.toggle('reading-mode', on);
      window.scrollTo(0, 0);
      progress();
    };

    resize(0);
    el('readBtn').addEventListener('click', () => toggle(true));
    el('readExit').addEventListener('click', () => toggle(false));
    el('fontDown').addEventListener('click', () => resize(-0.1));
    el('fontUp').addEventListener('click', () => resize(0.1));
    window.addEventListener('scroll', progress, { passive: true });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      const zoom = el('imageModal');
      if (zoom.classList.contains('open')) zoom.classList.remove('open');
      else toggle(false);
    });
  }

  // Moves the note's main picture out of the text and into the right-hand column
  function placeFigure(note) {
    const content = el('note-content');
    const src = note.cover;
    if (!src) return;

    content.querySelectorAll('img').forEach(img => {
      if (img.getAttribute('src') !== src) return;
      const parent = img.parentElement;
      img.remove();
      if (parent !== content && !parent.textContent.trim() && !parent.children.length) parent.remove();
    });

    el('figureImg').src = src;
    el('figureImg').alt = note.title;
    el('figureCap').textContent = note.title;
    el('noteFigure').hidden = false;
    el('noteLayout').classList.add('has-figure');

    const zoom = el('imageModal');
    el('figureZoom').addEventListener('click', () => {
      el('zoomImg').src = src;
      el('zoomImg').alt = note.title;
      zoom.classList.add('open');
    });
    zoom.addEventListener('click', () => zoom.classList.remove('open'));
  }

  async function init() {
    const content = el('note-content');
    if (!content) return;

    setupReadingMode();
    const { find, escapeHtml, formatDate } = window.Notes;
    const slug = new URLSearchParams(window.location.search).get('slug');
    const fail = message => {
      el('note-title').textContent = 'Note not available';
      el('readBtn').hidden = true;
      content.innerHTML = `<p>${escapeHtml(message)} <a href="notes.html">Return to Notes</a></p>`;
    };

    if (!slug) return fail('No note selected.');

    try {
      const note = await find(slug);
      document.title = `${note.title} | Sasmit Adhikari`;
      el('note-title').textContent = note.title;
      el('note-date').textContent = formatDate(note.date, { day: 'numeric', month: 'long', year: 'numeric' });

      const category = el('note-category');
      category.textContent = note.category;
      category.hidden = !note.category;

      const words = note.body.split(/\s+/).filter(Boolean).length;
      el('note-read').textContent = `${Math.max(1, Math.round(words / 200))} min read`;

      // breaks:true keeps each line of a verse on its own line
      content.innerHTML = DOMPurify.sanitize(marked.parse(note.body, { breaks: true }));
      placeFigure(note);
    } catch (error) {
      console.error('[Note]', error);
      fail(`Could not load this note (${error.message}).`);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
