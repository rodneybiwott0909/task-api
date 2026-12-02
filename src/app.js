const express = require("express");
const fs = require("fs");
const path = require("path");

const PRIORITIES = ["low", "medium", "high"];

function createApp(dataFile = path.join(__dirname, "..", "data.json")) {
  const app = express();
  app.use(express.json());

  const read = () => {
    try { return JSON.parse(fs.readFileSync(dataFile, "utf8")); }
    catch { return []; }
  };
  const write = (tasks) => fs.writeFileSync(dataFile, JSON.stringify(tasks, null, 2));

  function validate(body, partial = false) {
    const errors = [];
    if (!partial || "title" in body) {
      if (typeof body.title !== "string" || !body.title.trim()) errors.push("title is required");
    }
    if ("priority" in body && !PRIORITIES.includes(body.priority))
      errors.push(`priority must be one of: ${PRIORITIES.join(", ")}`);
    if ("done" in body && typeof body.done !== "boolean") errors.push("done must be a boolean");
    return errors;
  }

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  app.get("/tasks", (req, res) => {
    let tasks = read();
    if (req.query.done !== undefined) tasks = tasks.filter((t) => String(t.done) === req.query.done);
    if (req.query.priority) tasks = tasks.filter((t) => t.priority === req.query.priority);
    if (req.query.q) tasks = tasks.filter((t) => t.title.toLowerCase().includes(String(req.query.q).toLowerCase()));
    res.json(tasks);
  });

  app.get("/tasks/:id", (req, res) => {
    const task = read().find((t) => t.id === Number(req.params.id));
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  });

  app.post("/tasks", (req, res) => {
    const errors = validate(req.body);
    if (errors.length) return res.status(400).json({ errors });
    const tasks = read();
    const task = {
      id: tasks.reduce((m, t) => Math.max(m, t.id), 0) + 1,
      title: req.body.title.trim(),
      priority: req.body.priority || "medium",
      done: false,
      createdAt: new Date().toISOString(),
    };
    tasks.push(task);
    write(tasks);
    res.status(201).json(task);
  });

  app.patch("/tasks/:id", (req, res) => {
    const errors = validate(req.body, true);
    if (errors.length) return res.status(400).json({ errors });
    const tasks = read();
    const task = tasks.find((t) => t.id === Number(req.params.id));
    if (!task) return res.status(404).json({ error: "Task not found" });
    for (const k of ["title", "priority", "done"]) if (k in req.body) task[k] = k === "title" ? req.body[k].trim() : req.body[k];
    write(tasks);
    res.json(task);
  });

  app.delete("/tasks/:id", (req, res) => {
    const tasks = read();
    const idx = tasks.findIndex((t) => t.id === Number(req.params.id));
    if (idx === -1) return res.status(404).json({ error: "Task not found" });
    tasks.splice(idx, 1);
    write(tasks);
    res.status(204).end();
  });

  app.use((err, _req, res, _next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

module.exports = { createApp };
