// routes/auth.js
import express from "express";
import bcrypt from "bcrypt";
import pool from "../db/pool.js";
import passport from "passport";

const router = express.Router();

// GET /register
router.get("/register", (req, res) => {
  res.render("register");
});

router.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  try {
    // 1. Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // 2. Save to database
    const result = await pool.query(
      "INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING id",
      [username, email, hashedPassword]
    );

    console.log("User created with ID:", result.rows[0].id);

    // 3. Redirect or login user (for now just redirect)
    res.redirect("/");
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).send("Something went wrong.");
  }
});

// GET /login
router.get("/login", (req, res) => {
  res.render("login");
});

// POST /login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Search user in DB
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    const user = result.rows[0];

    if (!user) {
      return res.status(400).send("User not found.");
    }

    // 2. Compare password with hashed passw
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).send("Invalid password.");
    }

    // 3. User Login
    req.login(user, (err) => {
      if (err) {
        console.error("Login error:", err);
        return res.status(500).send("Login failed.");
      }

      res.redirect("/");
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).send("Something went wrong.");
  }
});

// GET /logout
router.get("/logout", (req, res) => {
  req.logout((err) => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).send("Logout failed.");
    }
    res.redirect("/login");
  });
});

// Start Google authentication process
router.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// Google OAuth callback route
router.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/login", // Redirect here if login fails
    successRedirect: "/dashboard", // Redirect here if login succeeds
  })
);

export default router;
