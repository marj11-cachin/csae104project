// Show the loading bar, then reveal the two buttons after two seconds.
// A visitor who is already logged in skips straight to the notices.
const user = JSON.parse(sessionStorage.getItem("user") || "null");

if (user) {
  location.href = "index.html";
} else {
  setTimeout(() => {
    document.querySelector("#loading").hidden = true;
    document.querySelector("#choices").hidden = false;
  }, 2000);
}