const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());
function logger(req, res, next) {
  console.log(`${req.method} ${req.url}`);
  next();
}
app.use(logger);
const PORT = 3001;

app.get("/", (req, res) => {
  res.send("Hello from Express");
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});


app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));