const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3001;

// LOGGER MIDDLEWARE
function logger(req, res, next) {
    console.log(`${req.method} ${req.url}`);
    next();
}

app.use(logger);

app.use(cors());
app.use(express.json());

// YOUR ROUTES HERE

app.get("/", (req, res) => {
    res.send("Notices API is running!");
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});