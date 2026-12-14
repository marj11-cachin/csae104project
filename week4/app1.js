const $ = (id) => document.getElementById(id);
const screens = ['splash', 'board', 'register', 'login'];

const USERS_KEY = 'users';
const SESSION_KEY = 'session';

const getUsers = () => { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch { return []; } };
const saveUsers = (u) => localStorage.setItem(USERS_KEY, JSON.stringify(u));
const getSession = () => { try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; } };

/* ---------- Password hashing ----------
   Passwords are never saved as plain text. Each account gets a random salt and
   the password is hashed with PBKDF2 (SHA-256) before it is stored.
   NOTE: everything here lives in this browser only (localStorage). That is fine
   for a school project / demo, but a real website must check accounts on a server. */
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, key, 256);
  return b64(bits);
}
function startSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ name: user.name, email: user.email }));
  renderAuthBar();
  show('board');
}

function show(id) {
  if (id !== 'login') $('logMsg').textContent = '';
  if (id !== 'register') $('regMsg').textContent = '';
  screens.forEach((s) => $(s).classList.toggle('hidden', s !== id));
  window.scrollTo(0, 0);
}

function renderAuthBar() {
  const user = getSession();
  $('guestLinks').classList.toggle('hidden', !!user);
  $('userArea').classList.toggle('hidden', !user);
  $('welcomeText').textContent = user ? `Welcome, ${user.name}` : '';
}

/* ---------- Splash -> Board ----------
   The splash stays on screen for SPLASH_MS milliseconds (counted from when
   the page started), then the board appears.
   Change this number to make the loading page shorter or longer:
   4000 = 4 seconds, 6000 = 6 seconds, 8000 = 8 seconds.
   If you change it, also change the 6s in the "fill" animation in style1.css. */
const SPLASH_MS = 6000;
window.addEventListener('load', () => {
  setTimeout(() => {
    renderAuthBar();
    show('board');
  }, Math.max(0, SPLASH_MS - performance.now()));
});

/* ---------- Account menu (hides Log in / Create account) ---------- */
function closeMenu() {
  $('accountMenu').classList.add('hidden');
  $('accountBtn').setAttribute('aria-expanded', 'false');
}
$('accountBtn').onclick = (e) => {
  e.stopPropagation();
  const open = $('accountMenu').classList.toggle('hidden') === false;
  $('accountBtn').setAttribute('aria-expanded', String(open));
};
document.addEventListener('click', (e) => {
  if (!e.target.closest('#accountMenu')) closeMenu();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

/* ---------- Navigation between screens ---------- */
$('openLogin').onclick    = () => { closeMenu(); show('login'); };
$('openRegister').onclick = () => { closeMenu(); show('register'); };
$('toLogin').onclick      = () => show('login');
$('toRegister').onclick   = () => show('register');
document.querySelectorAll('.toBoard').forEach((a) => {
  a.onclick = () => show('board');
});
// Stop every href="#" link from jumping the page
document.addEventListener('click', (e) => {
  if (e.target.closest('a[href="#"]')) e.preventDefault();
});

/* ---------- Register (saves the account, then logs the user in) ---------- */
$('regForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const f = new FormData(form);
  const name = f.get('name').trim();
  const email = f.get('email').trim().toLowerCase();
  const password = f.get('password');
  const msg = $('regMsg');

  if (!name) { msg.textContent = 'Please enter your name.'; return; }
  if (password.length < 8) { msg.textContent = 'Password too short (8+ characters).'; return; }
  if (password !== f.get('confirm')) { msg.textContent = 'Passwords do not match.'; return; }
  const users = getUsers();
  if (users.some((u) => u.email === email)) { msg.textContent = 'That email is already registered. Try logging in.'; return; }

  try {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hash = await hashPassword(password, salt);
    const user = { name, email, salt: b64(salt), hash };
    users.push(user);
    saveUsers(users);
    form.reset();
    msg.textContent = '';
    startSession(user);               // account saved -> already logged in
  } catch {
    msg.textContent = 'Could not save the account in this browser.';
  }
});

/* ---------- Login (checks the saved accounts) ---------- */
$('logForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const f = new FormData(form);
  const email = f.get('email').trim().toLowerCase();
  const password = f.get('password');
  const users = getUsers();
  const user = users.find((u) => u.email === email);
  let ok = false;

  try {
    if (user && user.hash) {
      ok = (await hashPassword(password, unb64(user.salt))) === user.hash;
    } else if (user && user.password === password) {
      // account made with the older version (plain text): upgrade it to a hash now
      const salt = crypto.getRandomValues(new Uint8Array(16));
      user.salt = b64(salt);
      user.hash = await hashPassword(password, salt);
      delete user.password;
      saveUsers(users);
      ok = true;
    }
  } catch {
    $('logMsg').textContent = 'Could not check the account in this browser.';
    return;
  }

  if (!ok) { $('logMsg').textContent = 'Wrong email or password.'; return; }

  form.reset();
  $('logMsg').textContent = '';
  startSession(user);
});

/* ---------- Logout ---------- */
$('logout').onclick = () => {
  localStorage.removeItem(SESSION_KEY);
  renderAuthBar();
  show('board');
};

/* ---------- Theme toggle ---------- */
const root = document.documentElement;
const toggle = $('themeToggle');
function setTheme(t) {
  root.setAttribute('data-theme', t);
  toggle.textContent = t === 'dark' ? 'Light' : 'Dark';
  localStorage.setItem('theme', t);
}
const systemDark = matchMedia('(prefers-color-scheme: dark)').matches;
setTheme(localStorage.getItem('theme') || (systemDark ? 'dark' : 'light'));
toggle.onclick = () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');

/* ---------- Search ---------- */
const searchInput = $('searchInput');
const searchCount = $('searchCount');
const noResults = $('noResults');
const notices = document.querySelectorAll('.notice');

searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  let shown = 0;
  notices.forEach((n) => {
    const match = n.textContent.toLowerCase().includes(q);
    n.classList.toggle('hidden', !match);
    if (match) shown++;
  });
  noResults.classList.toggle('hidden', shown > 0);
  searchCount.textContent = q ? `${shown} of ${notices.length}` : '';
});
