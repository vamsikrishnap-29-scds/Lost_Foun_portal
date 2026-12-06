import { api, renderNav, requireAuth, showMsg, esc, fmtDate } from './api.js';
renderNav();
requireAuth();
const msg = document.getElementById('msg');

const table = (heads, rows, empty) => rows.length
  ? `<table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`
  : `<p class="meta">${empty}</p>`;
const tag = s => `<span class="tag ${esc(s)}">${esc(s)}</span>`;

async function load() {
  try {
    const [mine, received, claims] = await Promise.all([api('/items/mine'), api('/claims/received'), api('/claims/mine')]);
    document.getElementById('my-items').innerHTML = table(['Item', 'Type', 'Date', 'Status', 'Actions'],
      mine.items.map(i => `<tr><td><a href="/item.html?id=${esc(i._id)}">${esc(i.title)}</a></td><td>${tag(i.type)}</td><td>${fmtDate(i.date)}</td><td>${tag(i.status)}</td>
        <td>${i.status === 'open' ? `<button class="btn sec sm" data-act="close" data-id="${esc(i._id)}">Close</button> ` : ''}<button class="btn bad sm" data-act="delete" data-id="${esc(i._id)}">Delete</button></td></tr>`),
      'You have not reported anything yet.');
    document.getElementById('received').innerHTML = table(['Item', 'Claimant', 'Message', 'Status', 'Actions'],
      received.claims.map(c => `<tr><td>${esc(c.item?.title)}</td><td>${esc(c.claimant?.name)}<br><span class="meta">${esc(c.claimant?.email)}</span></td><td>${esc(c.message)}</td><td>${tag(c.status)}</td>
        <td>${c.status === 'pending' ? `<button class="btn ok sm" data-act="approved" data-id="${esc(c._id)}">Approve</button> <button class="btn bad sm" data-act="rejected" data-id="${esc(c._id)}">Reject</button>` : ''}</td></tr>`),
      'No claims on your listings yet.');
    document.getElementById('my-claims').innerHTML = table(['Item', 'Submitted', 'Status'],
      claims.claims.map(c => `<tr><td>${c.item ? `<a href="/item.html?id=${esc(c.item._id)}">${esc(c.item.title)}</a>` : 'Deleted item'}</td><td>${fmtDate(c.createdAt)}</td><td>${tag(c.status)}</td></tr>`),
      'You have not submitted any claims.');
  } catch (e) { showMsg(msg, e.message); }
}

document.querySelector('main').addEventListener('click', async e => {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  const { act, id } = b.dataset;
  try {
    if (act === 'delete') { if (!confirm('Delete this listing and its claims?')) return; await api('/items/' + id, { method: 'DELETE' }); }
    else if (act === 'close') await api('/items/' + id, { method: 'PUT', body: { status: 'closed' } });
    else await api('/claims/' + id, { method: 'PATCH', body: { status: act } });
    showMsg(msg, 'Updated.', 'ok');
    load();
  } catch (err) { showMsg(msg, err.message); }
});
load();
