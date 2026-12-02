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
  $('authLinks').classList.toggle('hidden', !!user);
  $('userBar').classList.toggle('hidden', !user);
  $('welcomeText').textContent = user ? `Welcome, ${user.name}` : '';
}

/* ---------- Splash -> Board ---------- */
window.addEventListener('load', () => {
  setTimeout(() => {
    renderAuthBar();
    show('board');
  }, 2000);
});

/* ---------- Navigation between screens ---------- */
$('navLogin').onclick    = () => show('login');
$('navRegister').onclick = () => show('register');
$('toLogin').onclick     = (e) => { e.preventDefault(); show('login'); };
$('toRegister').onclick  = (e) => { e.preventDefault(); show('register'); };
$('regBack').onclick     = (e) => { e.preventDefault(); show('board'); };
$('logBack').onclick     = (e) => { e.preventDefault(); show('board'); };

/* ---------- Register ---------- */
$('regForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const name = f.get('name').trim();
  const email = f.get('email').trim().toLowerCase();
  const password = f.get('password');
  const msg = $('regMsg');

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
setTheme(localStorage.getItem('theme') || 'light');
toggle.onclick = () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');

/* SEARCH */
const searchInput = document.querySelector("#searchInput");
const searchCount = document.querySelector("#searchCount");
const noResults = document.querySelector("#noResults");
const notices = document.querySelectorAll(".notice");

searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  let shown = 0;
  notices.forEach((n) => {
    const match = n.textContent.toLowerCase().includes(q);
    n.classList.toggle("hidden", !match);
    if (match) shown++;
  });
  noResults.classList.toggle("hidden", shown > 0);
  searchCount.textContent = q ? `${shown} of ${notices.length}` : "";
});
