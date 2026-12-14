// Load the Express library from node_modules

const express = require("express");

// Calling express() creates the app.

// "app" is your whole server.

const app = express();

// The port the server listens on

const PORT = 3001;

// ... middleware and routes go here (Steps 2 to 8) ...

// Start listening. The arrow function runs once,

// when the server is ready.

app.listen(PORT, () =>

console.log(`Running at http://localhost:${PORT}`));

// req = what the browser asked for

// res = what we will send back

// next = hands the request to the next handler

function logger(req, res, next) {

// e.g. prints "GET /api/notices"

console.log(`${req.method} ${req.url}`);

// Pass the request on. Without next(),

// the browser keeps loading forever.

next();

}

// app.use() runs it for ALL requests

app.use(logger);

// Send files from the "public" folder:

// /index.html -> public/index.html

// /styles.css -> public/styles.css

app.use(express.static("public"));