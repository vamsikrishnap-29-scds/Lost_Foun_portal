import { api, renderNav, requireAuth, showMsg, esc, fmtDate } from './api.js';
renderNav();
requireAuth('admin');
const msg = document.getElementById('msg');
const tag = s => `<span class="tag ${esc(s)}">${esc(s)}</span>`;

async function load() {
  try {
    const [s, items, claims] = await Promise.all([api('/admin/stats'), api('/items?limit=50'), api('/admin/claims')]);
    const stat = (label, n) => `<div class="stat"><b>${n}</b>${label}</div>`;
    document.getElementById('stats').innerHTML = [
      stat('Users', s.users), stat('Total items', s.items.total), stat('Lost', s.items.lost), stat('Found', s.items.found),
      stat('Open', s.items.open), stat('Returned', s.items.returned), stat('Pending claims', s.claims.pending), stat('Approved claims', s.claims.approved)].join('');
    const max = Math.max(1, ...s.byCategory.map(c => c.count));
    document.getElementById('chart').innerHTML = s.byCategory.map(c =>
      `<div class="bar-row"><span>${esc(c._id)}</span><i style="width:${(c.count / max) * 100}%"></i><b>${c.count}</b></div>`).join('') || 'No data yet.';
    document.getElementById('items').innerHTML = `<table><thead><tr><th>Item</th><th>Type</th><th>Location</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>${items.items.map(i =>
      `<tr><td><a href="/item.html?id=${esc(i._id)}">${esc(i.title)}</a></td><td>${tag(i.type)}</td><td>${esc(i.location)}</td><td>${fmtDate(i.date)}</td>
      <td><select data-status="${esc(i._id)}" aria-label="Status of ${esc(i.title)}">${['open', 'returned', 'closed'].map(o => `<option ${o === i.status ? 'selected' : ''}>${o}</option>`).join('')}</select></td>
      <td><button class="btn bad sm" data-act="delete" data-id="${esc(i._id)}">Delete</button></td></tr>`).join('')}</tbody></table>`;
    document.getElementById('claims').innerHTML = claims.claims.length ? `<table><thead><tr><th>Item</th><th>Claimant</th><th>Message</th><th>Status</th><th>Actions</th></tr></thead><tbody>${claims.claims.map(c =>
      `<tr><td>${esc(c.item?.title)}</td><td>${esc(c.claimant?.name)}</td><td>${esc(c.message)}</td><td>${tag(c.status)}</td>
      <td>${c.status === 'pending' ? `<button class="btn ok sm" data-act="approved" data-id="${esc(c._id)}">Approve</button> <button class="btn bad sm" data-act="rejected" data-id="${esc(c._id)}">Reject</button>` : ''}</td></tr>`).join('')}</tbody></table>` : '<p class="meta">No claims yet.</p>';
  } catch (e) { showMsg(msg, e.message); }
}

const main = document.querySelector('main');
main.addEventListener('click', async e => {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  const { act, id } = b.dataset;
  try {
    if (act === 'delete') { if (!confirm('Delete this listing and its claims?')) return; await api('/items/' + id, { method: 'DELETE' }); }
    else await api('/claims/' + id, { method: 'PATCH', body: { status: act } });
    showMsg(msg, 'Updated.', 'ok'); load();
  } catch (err) { showMsg(msg, err.message); }
});
main.addEventListener('change', async e => {
  const sel = e.target.closest('select[data-status]');
  if (!sel) return;
  try { await api('/items/' + sel.dataset.status, { method: 'PUT', body: { status: sel.value } }); showMsg(msg, 'Status updated.', 'ok'); load(); }
  catch (err) { showMsg(msg, err.message); }
});
load();
