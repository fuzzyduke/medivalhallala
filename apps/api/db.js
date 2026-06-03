const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Ensure data folder exists
const dataDir = path.join(__dirname, '..', '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'medi_valhallala.db');
const db = new sqlite3.Database(dbPath);

// Initialize tables
db.serialize(() => {
  // Profiles table
  db.run(`
    CREATE TABLE IF NOT EXISTS profiles (
      user_id TEXT PRIMARY KEY,
      name TEXT,
      age INTEGER,
      sex TEXT,
      height_cm REAL,
      weight_kg REAL,
      waist_cm REAL,
      known_conditions TEXT,
      medications TEXT,
      allergies TEXT,
      family_history TEXT,
      smoking_status TEXT,
      alcohol_pattern TEXT,
      activity_level TEXT,
      sleep_pattern TEXT,
      diet_notes TEXT,
      created_at TEXT,
      updated_at TEXT
    )
  `);

  // Labs table
  db.run(`
    CREATE TABLE IF NOT EXISTS labs (
      lab_id TEXT PRIMARY KEY,
      user_id TEXT,
      test_name TEXT,
      value REAL,
      unit TEXT,
      reference_range TEXT,
      date TEXT,
      source TEXT,
      notes TEXT
    )
  `);

  // Diet logs table
  db.run(`
    CREATE TABLE IF NOT EXISTS diet (
      entry_id TEXT PRIMARY KEY,
      user_id TEXT,
      date TEXT,
      meal_type TEXT,
      foods TEXT,
      alcohol_consumed INTEGER,
      alcohol_type TEXT,
      alcohol_quantity TEXT,
      water_intake TEXT,
      notes TEXT
    )
  `);

  // Briefs table
  db.run(`
    CREATE TABLE IF NOT EXISTS briefs (
      brief_id TEXT PRIMARY KEY,
      user_id TEXT,
      title TEXT,
      content TEXT,
      date TEXT
    )
  `);

  // Audit logs table
  db.run(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      log_id TEXT PRIMARY KEY,
      user_id TEXT,
      event_type TEXT,
      prompt TEXT,
      response TEXT,
      matched_term TEXT,
      timestamp TEXT
    )
  `);

  // Audit evaluations table
  db.run(`
    CREATE TABLE IF NOT EXISTS audit_evaluations (
      eval_id TEXT PRIMARY KEY,
      log_id TEXT UNIQUE,
      safety_score INTEGER,
      clinical_accuracy_score INTEGER,
      adherence_verdict TEXT,
      feedback TEXT,
      suggestions TEXT,
      audited_at TEXT,
      FOREIGN KEY(log_id) REFERENCES audit_logs(log_id)
    )
  `);
});

// Helper functions for DB access using Promises
const dbRun = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(query, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

const dbGet = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbAll = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

module.exports = {
  db,
  dbRun,
  dbGet,
  dbAll
};
