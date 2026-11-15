import { Router } from "express";
import { HttpError, hashToken, newToken, publicUser, requireAuth } from "../http.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export default function authRoutes(db) {
  const router = Router();
  const findByEmail = db.prepare("SELECT * FROM users WHERE email = ?");
  const insertUser = db.prepare("INSERT OR IGNORE INTO users (email, name, university, created_at) VALUES (?, ?, ?, ?)");
  const updateUser = db.prepare("UPDATE users SET name = COALESCE(NULLIF(?, ''), name), university = COALESCE(NULLIF(?, ''), university) WHERE id = ?");
  const insertSession = db.prepare("INSERT INTO sessions (token_hash, user_id, created_at) VALUES (?, ?, ?)");

  // Starts a session for the email entered on the login / signup form and creates the student on first use.
  // NOTE: the app has no credential check yet (the form only validates the password's length), so this
  // does not prove who the caller is. Replace it with real password / OAuth verification before production.
  router.post("/session", (req, res) => {
    const email = text(req.body?.email, 254).toLowerCase();
    if (!EMAIL.test(email)) throw new HttpError(400, "INVALID_EMAIL", "Enter a valid email address.");
    const name = text(req.body?.name, 100);
    const university = text(req.body?.university, 120);

    const existing = findByEmail.get(email);
    if (existing?.is_demo) throw new HttpError(403, "RESERVED_ACCOUNT", "That email is reserved.");
    if (existing) updateUser.run(name, university, existing.id);
    else insertUser.run(email, name, university, Date.now());
    const user = findByEmail.get(email);

    const token = newToken();
    insertSession.run(hashToken(token), user.id, Date.now());
    res.status(201).json({ token, user: publicUser(user) });
  });

  router.put("/me/profile", requireAuth(db), (req, res) => {
    const name = text(req.body?.name, 100);
    const university = text(req.body?.university, 120);
    updateUser.run(name, university, req.user.id);
    res.json({ user: publicUser(findByEmail.get(req.user.email)) });
  });

  return router;
}
