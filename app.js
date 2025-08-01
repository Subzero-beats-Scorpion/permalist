import express from "express";
import session from "express-session";
import passport from "passport";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname } from "path";
import authRoutes from "./routes/auth.js";
import todoRoutes from "./routes/todos.js";
import { initialize } from "./config/passport.js";
import expressLayouts from "express-ejs-layouts";

// Load environment variables from .env file
dotenv.config();

const app = express();

// Required for __dirname usage in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Set EJS as the template/view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(expressLayouts);
app.set("layout", "layout"); // looks for views/layout.ejs by default

// Middleware for parsing form data
app.use(express.urlencoded({ extended: true }));

// Serve static files from /public
app.use(express.static(path.join(__dirname, "public")));

// Configure sessions (needed for login/session tracking)
app.use(
  session({
    secret: process.env.SESSION_SECRET || "secret", // Secret for signing session cookies
    resave: false, // Don't save session if unmodified
    saveUninitialized: false, // Don't create session until something stored
  })
);

// Initialize Passport.js (authentication)
app.use(passport.initialize());
app.use(passport.session());
initialize(passport); // Call our custom Passport config

// Mount authentication routes (register, login, logout)
app.use("/", authRoutes);

// Middleware to protect private routes
function ensureAuthenticated(req, res, next) {
  // If user is logged in, proceed to next middleware/route
  if (req.isAuthenticated()) {
    return next();
  }
  // Otherwise, redirect to login
  res.redirect("/login");
}

// All /dashboard routes require authentication, and handle todos
app.use("/dashboard", ensureAuthenticated, todoRoutes);

// Redirect root URL to dashboard for convenience
app.get("/", (req, res) => {
  res.redirect("/dashboard");
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
