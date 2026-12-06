export const CATEGORIES = ['Electronics', 'Books & Stationery', 'ID & Cards', 'Clothing', 'Accessories', 'Keys', 'Bags', 'Other'];

export const token = () => localStorage.getItem('token');
export const currentUser = () => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } };
export function setAuth(t, u) { localStorage.setItem('token', t); localStorage.setItem('user', JSON.stringify(u)); }
export function logout() { localStorage.clear(); location.href = '/auth.html'; }

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export async function api(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  if (token()) headers.Authorization = 'Bearer ' + token();
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch('/api' + path, { method, headers, body: form || (body ? JSON.stringify(body) : undefined) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token()) logout();
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export function requireAuth(role) {
  const u = currentUser();
  if (!token() || !u) { location.href = '/auth.html'; return null; }
  if (role && u.role !== role) { location.href = '/'; return null; }
  return u;
}

export function renderNav() {
  const u = currentUser();
  const here = location.pathname;
  const link = (href, text) => `<a href="${href}" ${here === href ? 'aria-current="page"' : ''}>${text}</a>`;
  document.getElementById('nav').innerHTML = [
    link('/', 'Browse'),
    u ? link('/report.html', 'Report item') + link('/dashboard.html', 'My dashboard') : '',
    u?.role === 'admin' ? link('/admin.html', 'Admin') : '',
    u ? `<button id="logout-btn" type="button">Log out (${esc(u.name.split(' ')[0])})</button>` : link('/auth.html', 'Log in / Register')
  ].join('');
  document.getElementById('logout-btn')?.addEventListener('click', logout);
}

export function showMsg(el, text, kind = 'err') {
  el.className = 'msg ' + kind; el.textContent = text; el.hidden = !text;
}

export function itemCard(i) {
  const img = i.imageUrl ? `<img src="${esc(i.imageUrl)}" alt="${esc(i.title)}" loading="lazy">` : '<div class="ph">No photo</div>';
  return `<article class="card">${img}<div class="body">
    <span class="tag ${i.type}">${i.type === 'lost' ? 'Lost' : 'Found'}</span>
    <h3><a href="/item.html?id=${esc(i._id)}">${esc(i.title)}</a></h3>
    <div class="meta">${esc(i.category)} · ${esc(i.location)}</div>
    <div class="meta">${fmtDate(i.date)}${i.status !== 'open' ? ` · <span class="tag ${i.status}">${esc(i.status)}</span>` : ''}</div>
  </div></article>`;
}

export function fillCategories(select, withAll = true) {
  select.innerHTML = (withAll ? '<option value="">All categories</option>' : '<option value="" disabled selected>Choose a category</option>')
    + CATEGORIES.map(c => `<option>${esc(c)}</option>`).join('');
}
