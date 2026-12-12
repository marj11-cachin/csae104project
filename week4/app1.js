const $ = (id) => document.getElementById(id);
const screens = ['splash', 'board', 'register', 'login'];

const USERS_KEY = 'users';
const SESSION_KEY = 'session';

const getUsers = () => { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch { return []; } };
const saveUsers = (u) => localStorage.setItem(USERS_KEY, JSON.stringify(u));
const getSession = () => { try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; } };

function show(id) {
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

/* ---------- Register ---------- */
$('regForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const name = f.get('name').trim();
  const email = f.get('email').trim().toLowerCase();
  const password = f.get('password');
  const msg = $('regMsg');

  if (password.length < 8) { msg.textContent = 'Password too short (8+ characters).'; return; }
  if (password !== f.get('confirm')) { msg.textContent = 'Passwords do not match.'; return; }
  const users = getUsers();
  if (users.some((u) => u.email === email)) { msg.textContent = 'That email is already registered.'; return; }

  users.push({ name, email, password });
  saveUsers(users);
  e.target.reset();
  msg.textContent = '';
  $('logMsg').textContent = 'Account created. Please log in.';
  show('login');
});

/* ---------- Login ---------- */
$('logForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const email = f.get('email').trim().toLowerCase();
  const user = getUsers().find((u) => u.email === email && u.password === f.get('password'));

  if (!user) { $('logMsg').textContent = 'Wrong email or password.'; return; }

  localStorage.setItem(SESSION_KEY, JSON.stringify({ name: user.name, email: user.email }));
  e.target.reset();
  $('logMsg').textContent = '';
  renderAuthBar();
  show('board');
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
