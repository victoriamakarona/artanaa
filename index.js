import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import Database from "@replit/database";

const db = new Database();
const app = express();

app.use(cors());
app.use(bodyParser.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// serve static
app.use(express.static(path.join(__dirname, "public")));

// API routes
app.get("/api/appointments", async (req, res) => {
  const all = (await db.get("appointments")) || [];
  const { date, service } = req.query;
  let filtered = all;
  if (date) filtered = filtered.filter(a => a.date === date);
  if (service) filtered = filtered.filter(a => a.service === service);
  res.json(filtered);
});

app.post("/api/appointments", async (req, res) => {
  const { name, phone, date, time, service, notes } = req.body || {};
  if (!name || !phone || !date || !time || !service) {
    return res.status(400).json({ error: "Missing required fields." });
  }
  const id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const newAppt = { id, name, phone, date, time, service, notes: notes || "", createdAt: Date.now() };
  const all = (await db.get("appointments")) || [];
  all.push(newAppt);
  await db.set("appointments", all);
  res.status(201).json(newAppt);
});

app.delete("/api/appointments/:id", async (req, res) => {
  const id = req.params.id;
  const all = (await db.get("appointments")) || [];
  const next = all.filter(a => a.id !== id);
  await db.set("appointments", next);
  res.json({ ok: true });
});

// pages
app.get("/", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.get("/admin", (_req, res) => res.sendFile(path.join(__dirname, "public", "admin.html")));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
