const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3001;
const DB_PATH = path.join(__dirname, "../data/db.json");

app.use(cors());
app.use(express.json());

function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// GET all bookings
app.get("/api/bookings", (req, res) => {
  const db = readDB();
  res.json(db.bookings);
});

// GET bookings for a specific date
app.get("/api/bookings/:date", (req, res) => {
  const db = readDB();
  const filtered = db.bookings.filter((b) => b.date === req.params.date);
  res.json(filtered);
});

// POST create a new booking
app.post("/api/bookings", (req, res) => {
  const { name, phone, service, price, date, time } = req.body;
  if (!name || !phone || !service || !price || !date || !time) {
    return res.status(400).json({ error: "All fields are required." });
  }
  const db = readDB();

  // Check for slot conflict
  const conflict = db.bookings.find((b) => b.date === date && b.time === time);
  if (conflict) {
    return res.status(409).json({ error: "That time slot is already booked." });
  }

  const booking = { id: db.nextId++, name, phone, service, price, date, time };
  db.bookings.push(booking);
  writeDB(db);
  res.status(201).json(booking);
});

// DELETE a booking
app.delete("/api/bookings/:id", (req, res) => {
  const db = readDB();
  const id = parseInt(req.params.id);
  const idx = db.bookings.findIndex((b) => b.id === id);
  if (idx === -1) return res.status(404).json({ error: "Booking not found." });
  db.bookings.splice(idx, 1);
  writeDB(db);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`\n✅ Barbershop API running at http://localhost:${PORT}`);
  console.log(`   Bookings saved to: data/db.json\n`);
});
