import { api, renderNav, itemCard, fillCategories, showMsg } from './api.js';
renderNav();

const form = document.getElementById('filters');
const grid = document.getElementById('grid');
const msg = document.getElementById('msg');
let page = 1, pages = 1;
fillCategories(form.category);

async function load() {
  const params = new URLSearchParams({ page, limit: 12 });
  new FormData(form).forEach((v, k) => { if (v.trim()) params.set(k, v.trim()); });
  try {
    showMsg(msg, '');
    const { items, total, pages: p } = await api('/items?' + params);
    pages = p;
    const searching = [...params.keys()].some(k => !['page', 'limit', 'sort'].includes(k));
    document.getElementById('results-title').textContent = searching ? `${total} result${total === 1 ? '' : 's'}` : 'Recently reported';
    grid.innerHTML = items.length ? items.map(itemCard).join('') : '<p>No items match your search. Try fewer filters.</p>';
    document.getElementById('pageinfo').textContent = `Page ${page} of ${pages}`;
    document.getElementById('prev').disabled = page <= 1;
    document.getElementById('next').disabled = page >= pages;
  } catch (e) { showMsg(msg, e.message); }
}

form.addEventListener('submit', e => { e.preventDefault(); page = 1; load(); });
document.getElementById('prev').addEventListener('click', () => { page--; load(); });
document.getElementById('next').addEventListener('click', () => { page++; load(); });
load();
