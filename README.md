# Permalist

Permalist is a full-stack To-Do list application built with Node.js, Express, EJS, and PostgreSQL.  
It includes user authentication via email/password as well as Google OAuth.

---

## 🚀 Features

- User registration and login (email/password or Google)
- Create, read, mark as done, and delete tasks (todos)
- Tasks are linked to specific users
- Session-based authentication (`express-session`)
- Clean EJS frontend with Bootstrap styling (mobile-friendly)

---

## 📁 Project Structure

permalist/
├── routes/ # Express route files (auth, todos)
├── views/ # EJS templates
├── public/ # Static files (CSS)
├── db/ # Database connection (pool.js)
├── config/ # Passport.js configuration
├── .env # Environment variables (DO NOT PUSH)
├── app.js # Main app entry point
├── package.json # Dependencies and scripts
├── README.md # This file

---

## 🛠️ Technologies Used

- Node.js
- Express.js
- PostgreSQL
- EJS (Embedded JavaScript Templates)
- Passport.js (local & Google OAuth 2.0)
- express-session
- bcrypt
- dotenv
- Bootstrap 5

---

## 🔧 Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/Subzero-beats-Scorpion/permalist.git
   cd permalist
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Create a `.env` file in the root:**

   ```
   SESSION_SECRET=your_session_secret
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
   DATABASE_URL=your_postgresql_connection_url
   ```

4. **Start PostgreSQL and create the required tables:**  
   (see `/db/pool.js` and migrations if provided, or use pgAdmin/psql)

5. **Run the app:**
   ```bash
   npm run dev
   ```
   The app runs on [http://localhost:3000](http://localhost:3000).

---

## 👤 Authentication

- Email/password registration with encrypted passwords (`bcrypt`)
- Google Sign-In using Passport.js
- Session-based login using `express-session`

---

## 📌 Notes

- PostgreSQL must be installed and running.
- The `.env` file is **required** but should **never** be pushed to GitHub or made public.
- This project is built as a portfolio/demo for full-stack web development roles.

---

## 📎 License

MIT — Free to use and modify.
