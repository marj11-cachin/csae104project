const statusEl = document.querySelector("#status");
const postsEl = document.querySelector("#posts");
let allPosts = [];

async function loadPosts() {
  try {
    const res = await fetch("https://jsonplaceholder.typicode.com/posts");
    if (!res.ok) throw new Error(`Server answered ${res.status}`);
    allPosts = await res.json();
    console.log(allPosts.length); // should print 100
  } catch (err) {
        console.error(err);
  }
}

loadPosts();

function render(posts) {
  postsEl.innerHTML = "";
  posts.slice(0, 10).forEach((p) => {
    const card = document.createElement("article");
    card.innerHTML = `<h3>${p.title}</h3><p>${p.body}</p>`;
    postsEl.appendChild(card);
  });
}

async function loadPosts() {
  statusEl.textContent = "Loading...";
  try {
    const res = await fetch("https://jsonplaceholder.typicode.com/posts");
    if (!res.ok) throw new Error(`Server answered ${res.status}`);
    allPosts = await res.json();
    statusEl.textContent = "";
    render(allPosts);
  } catch (err) {
    statusEl.textContent = "Sorry, the posts could not be loaded. Please try again.";
      }
}