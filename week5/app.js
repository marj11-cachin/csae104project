const $ = (id) => document.getElementById(id);
const screens = ['splash', 'board', 'register', 'login'];

const USERS_KEY = 'users';
const SESSION_KEY = 'session';
const NOTICES_KEY = 'campusNotices';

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
   SPLASH_MS = how long the loading page stays (6000 = 6 seconds).
   If you change it, also change the 6s "fill" animation in style.css. */
const SPLASH_MS = 6000;
window.addEventListener('load', () => {
  setTimeout(() => {
    renderAuthBar();
    show('board');
  }, Math.max(0, SPLASH_MS - performance.now()));
});

/* ---------- Account menu ---------- */
function closeMenu() {
  $('accountMenu').classList.add('hidden');
  $('accountBtn').setAttribute('aria-expanded', 'false');
}
$('accountBtn').onclick = (e) => {
  e.stopPropagation();
  const open = $('accountMenu').classList.toggle('hidden') === false;
  $('accountBtn').setAttribute('aria-expanded', String(open));
};
document.addEventListener('click', (e) => { if (!e.target.closest('#accountMenu')) closeMenu(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

/* ---------- Navigation between screens ---------- */
$('openLogin').onclick    = () => { closeMenu(); show('login'); };
$('openRegister').onclick = () => { closeMenu(); show('register'); };
$('toLogin').onclick      = () => show('login');
$('toRegister').onclick   = () => show('register');
document.querySelectorAll('.toBoard').forEach((a) => { a.onclick = () => show('board'); });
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
  $('postMsg').textContent = '';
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

/* ---------- Notices: load, save, render ---------- */
const defaultNotices = [
  { title: 'Library hours extended', date: '2026-10-12', category: 'Academic',
    message: 'The library stays open until 5 PM during the periodical test week.' },
  { title: 'Foundation Day program', date: '2026-10-15', category: 'Event',
    message: 'The program starts at 8 AM at the school grounds. Wear your school uniform.' },
  { title: 'Enrollment reminder', date: '2026-10-18', category: 'General',
    message: 'The last day to submit enrollment forms is Friday. Submit them to your class adviser.' },
  { title: 'Reading contest', date: '2026-10-20', category: 'Event',
    message: 'Sign up with your class adviser by Monday. Teams of three are allowed.' },
  { title: 'Wi-Fi maintenance', date: '2026-10-24', category: 'General',
    message: 'The school network will be down on Sunday morning for maintenance.' },
  { title: 'Honor roll recognition', date: '2026-10-27', category: 'Academic',
    message: 'Learners with an average of 90 or higher will be recognized at the flag ceremony.' }
];

const ICONS = {
  Academic: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  Event: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
  General: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>'
};

function loadNotices() {
  try {
    const saved = JSON.parse(localStorage.getItem(NOTICES_KEY));
    if (Array.isArray(saved)) return saved;
  } catch { /* use defaults */ }
  return [...defaultNotices];
}
const saveNotices = () => localStorage.setItem(NOTICES_KEY, JSON.stringify(notices));
let notices = loadNotices();

function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

const grid = $('noticeGrid');
const searchInput = $('searchInput');
const categorySelect = $('filterCategory');

function renderNotices() {
  const q = searchInput.value.trim().toLowerCase();
  const cat = categorySelect.value;
  const visible = notices.filter((n) =>
    n.title.toLowerCase().includes(q) && (cat === 'all' || n.category === cat));

  grid.innerHTML = '';
  visible.forEach((n) => {
    const card = document.createElement('article');
    card.className = 'notice';

    const icon = document.createElement('span');
    icon.className = 'icon';
    icon.innerHTML = ICONS[n.category] || ICONS.General;

    const h3 = document.createElement('h3');
    h3.textContent = n.title;

    const meta = document.createElement('div');
    meta.className = 'meta';
    const date = document.createElement('span');
    date.textContent = formatDate(n.date);
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = n.category;
    meta.append(date, tag);

    const p = document.createElement('p');
    p.textContent = n.message;

    card.append(icon, h3, meta, p);
    grid.appendChild(card);
  });

  $('noResults').classList.toggle('hidden', visible.length > 0);
  $('searchCount').textContent = (q || cat !== 'all') ? `${visible.length} of ${notices.length}` : '';
}

searchInput.addEventListener('input', renderNotices);
categorySelect.addEventListener('change', renderNotices);

/* ---------- Post a notice (anyone can post, logged in or not) ---------- */
$('noticeForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const msg = $('postMsg');

  const title = $('title').value.trim();
  const message = $('message').value.trim();
  if (!title || !message) return;

  // newest notice goes to the top of Latest notices
  notices.unshift({ title, category: $('category').value, date: $('date').value, message });
  saveNotices();

  e.target.reset();
  msg.textContent = '';
  searchInput.value = '';
  categorySelect.value = 'all';
  renderNotices();
  $('notices').scrollIntoView({ behavior: 'smooth' });
});

renderNotices();
