import { api, renderNav, requireAuth, fillCategories, showMsg, esc, fmtDate } from './api.js';
renderNav();
requireAuth();

const form = document.getElementById('report-form');
const msg = document.getElementById('msg');
const dupes = document.getElementById('dupes');
fillCategories(form.category, false);
form.date.max = new Date().toISOString().split('T')[0];

// Custom feature: duplicate-item alert
async function checkDuplicates() {
  const title = form.title.value.trim();
  if (title.length < 3 || !form.category.value) { dupes.hidden = true; return; }
  try {
    const { items } = await api(`/items/similar?title=${encodeURIComponent(title)}&category=${encodeURIComponent(form.category.value)}`);
    dupes.hidden = !items.length;
    dupes.innerHTML = items.length
      ? `<strong>Similar open listings exist.</strong> Check them before posting:<ul>${items.map(i =>
        `<li><a href="/item.html?id=${esc(i._id)}" target="_blank" rel="noopener">${esc(i.title)}</a> (${esc(i.type)}, ${esc(i.location)}, ${fmtDate(i.date)})</li>`).join('')}</ul>`
      : '';
  } catch { dupes.hidden = true; }
}
form.title.addEventListener('blur', checkDuplicates);
form.category.addEventListener('change', checkDuplicates);

form.addEventListener('submit', async e => {
  e.preventDefault();
  const data = new FormData(form);
  if (!form.image.files.length) data.delete('image');
  try {
    const { item } = await api('/items', { method: 'POST', form: data });
    location.href = '/item.html?id=' + item._id;
  } catch (err) { showMsg(msg, err.message); }
});
