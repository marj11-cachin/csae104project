import { notices } from "./notices.js";

// --- Arrow functions ---
const double = (n) => n * 2;
const greet = (name) => `Hello, ${name}`;
const isLong = (text) => text.length > 20;

// --- Array methods ---
const items = [
  { name: "Coffee sachet", price: 8 },
  { name: "Biscuit", price: 12 },
  { name: "Softdrink", price: 25 },
  { name: "Candy", price: 2 },
];

const names = items.map((item) => item.name);
const cheap = items.filter((item) => item.price < 20);
const total = items.reduce((sum, item) => sum + item.price, 0);

// --- Destructuring and spread ---
const notice = { id: 1, title: "Library hours", pinned: false };
const { title } = notice;                         // destructuring: pull out one field
const pinnedNotice = { ...notice, pinned: true }; // spread: copy, then override

console.log(double(4), greet("Ana"), isLong("A very long notice title here"));
console.log(names, cheap, total);
console.log(title, notice, pinnedNotice);

// --- Login gate: only logged-in visitors see the notices ---
const user = JSON.parse(sessionStorage.getItem("user") || "null");

if (!user) {
  location.replace("splash.html");
} else {
  startApp(user);
}

function startApp(user) {
  document.querySelector("#welcome").textContent = greet(user.name);
  document.querySelector("#logout").addEventListener("click", () => {
    sessionStorage.removeItem("user");
    location.href = "splash.html";
  });

  const list = document.querySelector("#list");
  const search = document.querySelector("#search");

  function render(visible) {
    list.innerHTML = ""; // clear the old list first
    if (visible.length === 0) {
      const li = document.createElement("li");
      li.textContent = "No notices found.";
      list.appendChild(li);
      return;
    }
    visible.forEach((n) => {
      const li = document.createElement("li");
      li.textContent = `${n.title}: ${n.message}`;
      list.appendChild(li);
    });
  }

  render(notices);

  search.addEventListener("input", () => {
    const text = search.value.trim().toLowerCase();
    render(notices.filter((n) => n.title.toLowerCase().includes(text)));
  });
}