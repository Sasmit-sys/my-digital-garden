// Notes list: category filters + notes grouped by year
(function () {
  'use strict';

  async function init() {
    const list = document.getElementById('notesList');
    const filters = document.getElementById('categoryFilter');
    const count = document.getElementById('notesCount');
    if (!list) return;

    const { loadAll, escapeHtml, formatDate } = window.Notes;
    let notes;
    try {
      notes = await loadAll();
    } catch (error) {
      console.error('[Notes]', error);
      list.innerHTML = `<div class="loading-state">Could not load notes (${escapeHtml(error.message)}). Please refresh.</div>`;
      return;
    }

    if (!notes.length) {
      list.innerHTML = '<div class="loading-state">No notes published yet.</div>';
      return;
    }

    const row = n => `
      <a class="year-row" href="note.html?slug=${encodeURIComponent(n.slug)}">
        <span class="year-row-main">
          <span class="year-row-title">${escapeHtml(n.title)}</span>
          <span class="year-row-sum">${escapeHtml(n.excerpt)}</span>
        </span>
        <span class="year-row-right">
          <span class="year-row-date">${escapeHtml(formatDate(n.date, { day: 'numeric', month: 'short' }))}</span>
          ${n.category ? `<span class="stage-pill stage-evergreen">${escapeHtml(n.category)}</span>` : ''}
        </span>
      </a>`;

    function render(category) {
      const shown = category ? notes.filter(n => n.category === category) : notes;
      const years = new Map();
      shown.forEach(n => {
        const year = String(n.date).slice(0, 4) || 'Undated';
        if (!years.has(year)) years.set(year, []);
        years.get(year).push(n);
      });
      list.innerHTML = [...years].map(([year, items]) =>
        `<section class="year-group"><h2 class="year-label">${escapeHtml(year)}</h2>${items.map(row).join('')}</section>`
      ).join('');
      if (count) count.textContent = `${shown.length} ${shown.length === 1 ? 'note' : 'notes'}`;
    }

    const categories = [...new Set(notes.map(n => n.category).filter(Boolean))].sort();
    if (filters && categories.length) {
      filters.innerHTML = ['', ...categories].map((c, i) =>
        `<button type="button" class="pill-btn${i === 0 ? ' active' : ''}" data-category="${escapeHtml(c)}">${escapeHtml(c || 'All')}</button>`
      ).join('');
      filters.addEventListener('click', event => {
        const button = event.target.closest('.pill-btn');
        if (!button) return;
        filters.querySelectorAll('.pill-btn').forEach(b => b.classList.toggle('active', b === button));
        render(button.dataset.category);
      });
    }

    render('');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
