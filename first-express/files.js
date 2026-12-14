const fs = require("fs");
 
// 1. Read the file as text ("utf8" = normal text)
const text = fs.readFileSync("notices.json", "utf8");
 
// 2. JSON text -> a real JavaScript array
const notices = JSON.parse(text);
console.log("Read", notices.length, "notices");
 
// 3. Change the array
notices.push({ id: 3, title: "Programming contest" });
 
// 4. Array -> JSON text (2 = indent), then save
fs.writeFileSync("notices.json",
  JSON.stringify(notices, null, 2));
console.log("Saved", notices.length, "notices");