// process.argv = the words typed after "node"
// The words YOU typed start at position 2
const words = process.argv.slice(2);
console.log("You typed:", words);
 
console.log("Node version:", process.version);
