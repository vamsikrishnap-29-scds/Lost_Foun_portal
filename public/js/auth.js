import { api, setAuth, renderNav, showMsg, token } from './api.js';
renderNav();
if (token()) location.href = '/dashboard.html';

const msg = document.getElementById('msg');
const forms = { login: document.getElementById('login-form'), register: document.getElementById('register-form') };

function show(which) {
  for (const k of Object.keys(forms)) {
    forms[k].hidden = k !== which;
    document.getElementById('tab-' + k).setAttribute('aria-selected', k === which);
  }
  showMsg(msg, '');
}
document.getElementById('tab-login').addEventListener('click', () => show('login'));
document.getElementById('tab-register').addEventListener('click', () => show('register'));

async function submit(e, path, body) {
  e.preventDefault();
  try {
    const { token: t, user } = await api(path, { method: 'POST', body });
    setAuth(t, user);
    location.href = user.role === 'admin' ? '/admin.html' : '/dashboard.html';
  } catch (err) { showMsg(msg, err.message); }
}
forms.login.addEventListener('submit', e =>
  submit(e, '/auth/login', { email: document.getElementById('l-email').value, password: document.getElementById('l-pass').value }));
forms.register.addEventListener('submit', e =>
  submit(e, '/auth/register', { name: document.getElementById('r-name').value, email: document.getElementById('r-email').value, password: document.getElementById('r-pass').value }));
