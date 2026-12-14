/**
 * Healthcare Appointment API — a small, self-contained system-under-test.
 *
 * This is intentionally a *demo* clinical scheduling service so the QA
 * framework in this repo has something real to exercise across every layer:
 * a browser UI, a REST API, and a SQLite database. It is NOT production code.
 */
const express = require('express');
const path = require('path');
const Database = require('better-sqlite3');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'appointments.db');
const PORT = process.env.PORT || 3000;

// Ensure the data directory exists before opening the database.
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS appointments (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_name  TEXT    NOT NULL,
    provider      TEXT    NOT NULL,
    date          TEXT    NOT NULL,
    time          TEXT    NOT NULL,
    reason        TEXT,
    status        TEXT    NOT NULL DEFAULT 'scheduled',
    created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`);

const PROVIDERS = [
  'Dr. Amara Okafor — Family Medicine',
  'Dr. Luis Moreno — Cardiology',
  'Dr. Priya Nair — Pediatrics',
  'Dr. Grace Kim — Dermatology',
];

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- Helpers ---------------------------------------------------------------
function validateAppointment(body) {
  const errors = [];
  const required = ['patient_name', 'provider', 'date', 'time'];
  for (const field of required) {
    if (!body[field] || String(body[field]).trim() === '') {
      errors.push(`${field} is required`);
    }
  }
  if (body.provider && !PROVIDERS.includes(body.provider)) {
    errors.push('provider is not recognized');
  }
  // Basic ISO-ish date guard (YYYY-MM-DD) to mimic real input validation.
  if (body.date && !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
    errors.push('date must be in YYYY-MM-DD format');
  }
  return errors;
}

// --- API -------------------------------------------------------------------
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.get('/api/providers', (_req, res) => res.json({ providers: PROVIDERS }));

app.post('/api/appointments', (req, res) => {
  const errors = validateAppointment(req.body || {});
  if (errors.length) {
    return res.status(400).json({ errors });
  }
  const { patient_name, provider, date, time, reason } = req.body;
  const stmt = db.prepare(
    `INSERT INTO appointments (patient_name, provider, date, time, reason)
     VALUES (@patient_name, @provider, @date, @time, @reason)`
  );
  const info = stmt.run({ patient_name, provider, date, time, reason: reason || null });
  const created = db.prepare('SELECT * FROM appointments WHERE id = ?').get(info.lastInsertRowid);
  return res.status(201).json(created);
});

app.get('/api/appointments', (req, res) => {
  const { patient } = req.query;
  let rows;
  if (patient) {
    rows = db
      .prepare('SELECT * FROM appointments WHERE patient_name = ? ORDER BY id DESC')
      .all(patient);
  } else {
    rows = db.prepare('SELECT * FROM appointments ORDER BY id DESC').all();
  }
  return res.json({ appointments: rows });
});

app.get('/api/appointments/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM appointments WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'appointment not found' });
  return res.json(row);
});

app.delete('/api/appointments/:id', (req, res) => {
  const info = db.prepare('DELETE FROM appointments WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'appointment not found' });
  return res.status(204).send();
});

// Serve the booking UI at the root.
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Healthcare Appointment app listening on http://localhost:${PORT}`);
  });
}

module.exports = { app, DB_PATH, PROVIDERS };
