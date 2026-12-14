const os = require("os");      // about the computer
const path = require("path");  // build file paths
 
console.log("Computer:", os.platform());
console.log("This file:", path.basename(__filename));
console.log("Joined path:", path.join("data", "notices.json"));
