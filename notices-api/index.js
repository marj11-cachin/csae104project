
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3001;

// MIDDLEWARE
function logger(req, res, next) {
    console.log(`${req.method} ${req.url}`);
    next();
}

app.use(logger);
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// TEMPORARY DATABASE
let notices = [
    {
        id: 1,
        title: "Library hours extended",
        message: "Open until 9 PM.",
        createdAt: "2026-10-12T08:00:00.000Z"
    }
];

let nextId = 2;

// VALIDATE NOTICE
function validateNotice(body) {
    const { title, message } = body || {};

    if (typeof title !== "string" || title.trim() === "") {
        return "Title is required.";
    }

    if (typeof message !== "string" || message.trim() === "") {
        return "Message is required.";
    }

    if (title.trim().length > 100) {
        return "Title must be 100 characters or fewer.";
    }

    return null;
}

// GET ALL NOTICES
app.get("/api/notices", (req, res) => {
    const { search } = req.query;

    if (search) {
        return res.json(
            notices.filter(n =>
                n.title.toLowerCase().includes(search.toLowerCase())
            )
        );
    }

    res.json(notices);
});

// GET ONE NOTICE
app.get("/api/notices/:id", (req, res) => {
    const notice = notices.find(
        n => n.id === Number(req.params.id)
    );

    if (!notice) {
        return res.status(404).json({ error: "Notice not found." });
    }

    res.json(notice);
});

// POST - CREATE A NOTICE
app.post("/api/notices", (req, res) => {
    const problem = validateNotice(req.body);

    if (problem) {
        return res.status(400).json({ error: problem });
    }

    const notice = {
        id: nextId++,
        title: req.body.title.trim(),
        message: req.body.message.trim(),
        createdAt: new Date().toISOString()
    };

    notices.push(notice);

    res.status(201).json(notice);
});

app.put("/api/notices/:id", (req, res) => {
  const notice = notices.find((n) => n.id === Number(req.params.id));
  if (!notice) return res.status(404).json({ error: "Notice not found." });
  const problem = validateNotice(req.body);
  if (problem) return res.status(400).json({ error: problem });
  notice.title = req.body.title.trim();
  notice.message = req.body.message.trim();
  res.json(notice);
});
app.delete("/api/notices/:id", (req, res) => {
  const index = notices.findIndex((n) => n.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Notice not found." });
  notices.splice(index, 1);
  res.status(204).send();
});


app.listen(3001, () => console.log("API on http://localhost:3001"));
// START SERVER
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
