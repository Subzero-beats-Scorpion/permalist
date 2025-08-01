// routes/todos.js
import express from "express";
import pool from "../db/pool.js";

const router = express.Router();

// Listare TODOs for the logged user
router.get("/", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.redirect("/login");
  }
  const { id } = req.user;
  const result = await pool.query(
    "SELECT * FROM todos WHERE user_id = $1 ORDER BY id DESC",
    [id]
  );
  res.render("dashboard", { user: req.user, todos: result.rows });
});

// Add new Todo
router.post("/", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.redirect("/login");
  }
  const { id } = req.user;
  const { text } = req.body;
  if (!text) return res.redirect("/dashboard");

  await pool.query("INSERT INTO todos (user_id, text) VALUES ($1, $2)", [
    id,
    text,
  ]);
  res.redirect("/dashboard");
});

// Mark as done
router.post("/:id/done", async (req, res) => {
  if (!req.isAuthenticated()) return res.redirect("/login");
  const { id } = req.params;
  await pool.query("UPDATE todos SET done = true WHERE id = $1", [id]);
  res.redirect("/dashboard");
});

// Delete TODO
router.post("/:id/delete", async (req, res) => {
  if (!req.isAuthenticated()) return res.redirect("/login");
  const { id } = req.params;
  await pool.query("DELETE FROM todos WHERE id = $1", [id]);
  res.redirect("/dashboard");
});

export default router;
