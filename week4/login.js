const form = document.querySelector("#login");
const message = document.querySelector("#message");

// The register page sends people here with ?registered=1
if (new URLSearchParams(location.search).get("registered")) {
  message.className = "ok";
  message.textContent = "Account created. Please log in.";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = form.elements.email.value.trim().toLowerCase();
  const password = form.elements.password.value;

  const users = JSON.parse(localStorage.getItem("users") || "[]");
  const user = users.find((u) => u.email === email);

  // Practice only: a real server checks the password against a hash (Week 16).
  if (!user || password.length < 8) {
    message.className = "error";
    message.textContent = "The email or password is not right.";
    return;
  }

  sessionStorage.setItem("user", JSON.stringify(user)); // forgotten when the tab closes
  location.href = "index.html";
});