// config/passport.js

import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import bcrypt from "bcrypt";
import pool from "../db/pool.js";

// This function sets up authentication strategies and session serialization for Passport
export function initialize(passport) {
  // Local Strategy for email + password authentication
  passport.use(
    new LocalStrategy(
      { usernameField: "email" }, // We use "email" instead of default "username"
      async (email, password, done) => {
        try {
          // Look up the user in the DB by email
          const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
          );
          const user = result.rows[0];

          // If user not found, fail authentication
          if (!user) return done(null, false, { message: "User not found" });

          // Compare password hashes
          const isMatch = await bcrypt.compare(password, user.password);
          if (!isMatch) return done(null, false, { message: "Wrong password" });

          // Auth successful
          return done(null, user);
        } catch (err) {
          // Pass error to Passport
          return done(err);
        }
      }
    )
  );

  // Google OAuth2 Strategy
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID, // From your .env
        clientSecret: process.env.GOOGLE_CLIENT_SECRET, // From your .env
        callbackURL: process.env.GOOGLE_CALLBACK_URL, // From your .env
      },
      async (accessToken, refreshToken, profile, done) => {
        // Called when Google has authenticated the user
        try {
          // Extract user's email from Google profile
          const email = profile.emails[0].value;

          // Look for user in local DB
          let result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
          );
          let user = result.rows[0];

          // If user doesn't exist, create a new one
          if (!user) {
            result = await pool.query(
              "INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING *",
              [profile.displayName, email, null] // password is null for OAuth
            );
            user = result.rows[0];
          }

          // Done! Pass user to next step
          return done(null, user);
        } catch (err) {
          // Something failed
          return done(err, null);
        }
      }
    )
  );

  // Serialize user ID to save in session
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  // Deserialize user by looking up user in DB with the ID stored in session
  passport.deserializeUser(async (id, done) => {
    try {
      const result = await pool.query("SELECT * FROM users WHERE id = $1", [
        id,
      ]);
      const user = result.rows[0];
      done(null, user);
    } catch (err) {
      done(err);
    }
  });
}
