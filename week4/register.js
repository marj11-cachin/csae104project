const form = document.querySelector("#register");
const message = document.querySelector("#message");

// Returns a message when something is wrong, or null when everything is fine.
function validate(data) {
  if (data.name.trim() === "") return "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return "Enter a valid email address.";
  if (data.password.length < 8) return "The password needs at least 8 characters.";
  if (data.password !== data.confirm) return "The two passwords do not match.";
  return null;
}

form.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading
  const data = Object.fromEntries(new FormData(form));
  data.email = data.email.trim(); // trim before validating

  const problem = validate(data);
  if (problem) {
    message.textContent = problem;
    return;
  }

  const email = data.email.toLowerCase();
  const users = JSON.parse(localStorage.getItem("users") || "[]");
  if (users.some((u) => u.email === email)) {
    message.textContent = "That email is already registered.";
    return;
  }

  users.push({ name: data.name.trim(), email }); // the password is never stored
  localStorage.setItem("users", JSON.stringify(users));
  location.href = "login.html?registered=1";
});