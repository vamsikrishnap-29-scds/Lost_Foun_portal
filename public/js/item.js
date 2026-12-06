import { api, renderNav, currentUser, showMsg, esc, fmtDate } from './api.js';
renderNav();

const msg = document.getElementById('msg');
const box = document.getElementById('detail');
const id = new URLSearchParams(location.search).get('id');

async function load() {
  try {
    const { item } = await api('/items/' + encodeURIComponent(id));
    const u = currentUser();
    const own = u && item.reporter && u.id === item.reporter._id;
    let action = '';
    if (item.status !== 'open') action = `<p class="msg ok">This item is ${esc(item.status)}.</p>`;
    else if (!u) action = '<p><a href="/auth.html">Log in</a> to claim this item.</p>';
    else if (own) action = '<p class="meta">This is your listing. Manage claims from your dashboard.</p>';
    else action = `<form id="claim-form" class="panel stack"><h2 style="margin:0">Claim this item</h2>
      <div id="claim-msg" class="msg" hidden></div>
      <div><label for="message">Describe how you can prove it is yours</label>
      <textarea id="message" required minlength="5" maxlength="500"></textarea></div>
      <button class="btn" type="submit">Submit claim</button></form>`;
    box.innerHTML = `<div>${item.imageUrl ? `<img src="${esc(item.imageUrl)}" alt="${esc(item.title)}">` : '<div class="ph" style="height:240px;border-radius:8px">No photo</div>'}</div>
      <div class="stack"><span class="tag ${item.type}">${item.type === 'lost' ? 'Lost' : 'Found'}</span>
      <h1>${esc(item.title)}</h1>
      <p>${esc(item.description)}</p>
      <p class="meta">Category: ${esc(item.category)}<br>Location: ${esc(item.location)}<br>Date: ${fmtDate(item.date)}<br>Reported by: ${esc(item.reporter?.name || 'Unknown')}<br>Status: <span class="tag ${item.status}">${esc(item.status)}</span></p>
      ${action}</div>`;
    document.title = item.title + ' | Campus Lost & Found';
    document.getElementById('claim-form')?.addEventListener('submit', async e => {
      e.preventDefault();
      const cm = document.getElementById('claim-msg');
      try {
        await api('/claims', { method: 'POST', body: { itemId: item._id, message: document.getElementById('message').value } });
        showMsg(cm, 'Claim submitted. Track it from your dashboard.', 'ok');
        e.target.querySelector('button').disabled = true;
      } catch (err) { showMsg(cm, err.message); }
    });
  } catch (e) { showMsg(msg, e.message); }
}
load();
