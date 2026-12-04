const getUsers = () => {
  try {
    return JSON.parse(localStorage.getItem("users")) ?? [];
  } catch {
    return [];
  }
};

const screens = document.querySelectorAll(".screen");
const regForm = document.querySelector("#regForm");
const regMsg = document.querySelector("#regMsg");
const logForm = document.querySelector("#logForm");
const logMsg = document.querySelector("#logMsg");
const hello = document.querySelector("#welcomeText");

const show = (id) => {
  screens.forEach((s) => {
    s.classList.toggle("hidden", s.id !== id);
  });
  regMsg.textContent = "";
  logMsg.textContent = "";
};

// Splash: leave as soon as the page (and logo) has loaded,
// but never before SPLASH_MS has passed since the page started.
const SPLASH_MS = 800;
window.addEventListener("load", () => {
  setTimeout(() => show("register"), Math.max(0, SPLASH_MS - performance.now()));
});

document.addEventListener("click", (e) => {
  const id = e.target.id;
  if (id === "toLogin" || id === "toRegister") e.preventDefault();
  if (id === "toLogin") show("login");
  if (id === "toRegister") show("register");
  if (id === "logout") show("login");
});

regForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = regForm.elements;
  try {
    const email = f.email.value.trim().toLowerCase();
    if (f.password.value.length < 8)
      throw new Error("Password too short");
    if (f.password.value !== f.confirm.value)
      throw new Error("Passwords do not match");
    if (getUsers().some((u) => u.email === email))
      throw new Error("Email already used");

    const users = [...getUsers(), {
      name: f.name.value.trim(),
      email,
      password: f.password.value,
    }];
    localStorage.setItem("users", JSON.stringify(users));
    regForm.reset();
    show("login");
  } catch (error) {
    regMsg.textContent = error.message;
  }
});

logForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = logForm.elements;
  const mail = f.email.value.trim().toLowerCase();
  const user = getUsers().find((u) => u.email === mail);
  if (user?.password === f.password.value) {
    hello.textContent = `Welcome, ${user.name}!`;
    logForm.reset();
    show("welcome");
  } else {
    logMsg.textContent = "Wrong email or password";
  }
});

const root = document.documentElement;
const toggle = document.querySelector("#themeToggle");

const setTheme = (name) => {
  const dark = name === "dark";
  root.dataset.theme = name;
  toggle.textContent = dark ? "Light" : "Dark";
  localStorage.setItem("theme", name);
};
const systemDark = matchMedia("(prefers-color-scheme: dark)").matches;
const saved = localStorage.getItem("theme");
setTheme(saved ?? (systemDark ? "dark" : "light"));

toggle.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});
