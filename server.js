import express from 'express';
import cors from 'cors';
import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors());
app.use(express.json());

let db = null;
let initPromise = null;

const DB_FILE = process.env.VERCEL
  ? path.join('/tmp', 'ehr_system.sqlite')
  : path.join(__dirname, 'ehr_system.sqlite');

const SEED_DB_FILE = path.join(__dirname, 'ehr_system.sqlite');

function saveDb() {
  if (db) {
    try {
      const data = db.export();
      const buffer = Buffer.from(data);
      fs.writeFileSync(DB_FILE, buffer);
    } catch (err) {
      console.warn('Could not persist database to disk (ignoring in serverless/read-only env):', err.message);
    }
  }
}

// SQL Helper functions
function runQuery(sql, params = []) {
  if (!db) throw new Error('Database not initialized');
  const stmt = db.prepare(sql);
  if (params.length > 0) stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function runExec(sql, params = []) {
  if (!db) throw new Error('Database not initialized');
  db.run(sql, params);
  const res = runQuery('SELECT last_insert_rowid() as lastId, changes() as affected');
  saveDb();
  return { lastInsertRowid: res[0]?.lastId || 0, changes: res[0]?.affected || 0 };
}

async function initDatabase() {
  let SQL;
  try {
    const wasmPath = path.join(__dirname, 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
    if (fs.existsSync(wasmPath)) {
      SQL = await initSqlJs({ locateFile: () => wasmPath });
    } else {
      SQL = await initSqlJs();
    }
  } catch (e) {
    SQL = await initSqlJs();
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const fileBuffer = fs.readFileSync(DB_FILE);
      db = new SQL.Database(fileBuffer);
    } catch (e) {
      db = new SQL.Database();
    }
  } else if (fs.existsSync(SEED_DB_FILE)) {
    try {
      const fileBuffer = fs.readFileSync(SEED_DB_FILE);
      db = new SQL.Database(fileBuffer);
    } catch (e) {
      db = new SQL.Database();
    }
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA foreign_keys = ON;');

  // Schema creation
  db.run(`
    CREATE TABLE IF NOT EXISTS Patients (
      PatientID INTEGER PRIMARY KEY AUTOINCREMENT,
      FullName TEXT NOT NULL,
      DateOfBirth TEXT NOT NULL,
      Gender TEXT CHECK(Gender IN ('Male', 'Female', 'Other')) NOT NULL,
      PhoneNumber TEXT,
      Email TEXT UNIQUE,
      Address TEXT,
      RegistrationDate DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS Doctors (
      DoctorID INTEGER PRIMARY KEY AUTOINCREMENT,
      FullName TEXT NOT NULL,
      Specialty TEXT NOT NULL,
      PhoneNumber TEXT,
      Email TEXT UNIQUE
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS MedicalRecords (
      RecordID INTEGER PRIMARY KEY AUTOINCREMENT,
      PatientID INTEGER,
      DoctorID INTEGER,
      VisitDate TEXT NOT NULL,
      Diagnosis TEXT NOT NULL,
      Prescription TEXT,
      Notes TEXT,
      FOREIGN KEY (PatientID) REFERENCES Patients(PatientID) ON DELETE CASCADE,
      FOREIGN KEY (DoctorID) REFERENCES Doctors(DoctorID) ON DELETE SET NULL
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS Users (
      UserID INTEGER PRIMARY KEY AUTOINCREMENT,
      Email TEXT UNIQUE NOT NULL,
      Password TEXT NOT NULL,
      Role TEXT CHECK(Role IN ('Admin', 'Patient')) NOT NULL,
      PatientID INTEGER NULL,
      FOREIGN KEY (PatientID) REFERENCES Patients(PatientID) ON DELETE CASCADE
    );
  `);

  // Seed Doctors
  const docCheck = runQuery('SELECT COUNT(*) as count FROM Doctors');
  if (docCheck[0].count === 0) {
    db.run('INSERT INTO Doctors (FullName, Specialty, PhoneNumber, Email) VALUES (?, ?, ?, ?)', ['Dr. Sarah Jenkins', 'Cardiology', '555-0198', 's.jenkins@ehr.com']);
    db.run('INSERT INTO Doctors (FullName, Specialty, PhoneNumber, Email) VALUES (?, ?, ?, ?)', ['Dr. Robert Chen', 'Neurology', '555-0245', 'r.chen@ehr.com']);
    db.run('INSERT INTO Doctors (FullName, Specialty, PhoneNumber, Email) VALUES (?, ?, ?, ?)', ['Dr. Elena Rostova', 'Pediatrics', '555-0312', 'e.rostova@ehr.com']);
    db.run('INSERT INTO Doctors (FullName, Specialty, PhoneNumber, Email) VALUES (?, ?, ?, ?)', ['Dr. Marcus Vance', 'Orthopedics', '555-0489', 'm.vance@ehr.com']);
  }

  // Seed Patients
  const patCheck = runQuery('SELECT COUNT(*) as count FROM Patients');
  if (patCheck[0].count === 0) {
    db.run('INSERT INTO Patients (FullName, DateOfBirth, Gender, PhoneNumber, Email, Address) VALUES (?, ?, ?, ?, ?, ?)', ['John Doe', '1985-06-15', 'Male', '555-0123', 'john.doe@example.com', '123 Maple St, Springfield']);
    db.run('INSERT INTO Patients (FullName, DateOfBirth, Gender, PhoneNumber, Email, Address) VALUES (?, ?, ?, ?, ?, ?)', ['Jane Smith', '1992-11-03', 'Female', '555-0456', 'jane.smith@example.com', '456 Oak Ave, Metropolis']);
    db.run('INSERT INTO Patients (FullName, DateOfBirth, Gender, PhoneNumber, Email, Address) VALUES (?, ?, ?, ?, ?, ?)', ['Alex Taylor', '1978-04-22', 'Other', '555-0789', 'alex.taylor@example.com', '789 Pine Rd, Gotham']);
    db.run('INSERT INTO Patients (FullName, DateOfBirth, Gender, PhoneNumber, Email, Address) VALUES (?, ?, ?, ?, ?, ?)', ['Emily Davis', '2001-08-30', 'Female', '555-0912', 'emily.davis@example.com', '321 Elm St, Star City']);
  }

  // Seed Medical Records
  const recCheck = runQuery('SELECT COUNT(*) as count FROM MedicalRecords');
  if (recCheck[0].count === 0) {
    db.run('INSERT INTO MedicalRecords (PatientID, DoctorID, VisitDate, Diagnosis, Prescription, Notes) VALUES (?, ?, ?, ?, ?, ?)', [
      1, 1, '2026-07-10', 
      'Hypertension & Routine Cardiac Checkup', 
      'Lisinopril 10mg once daily\nAspirin 81mg once daily', 
      'Patient reports occasional mild chest tightness after heavy exercise. ECG normal. Advised low sodium diet.'
    ]);
    db.run('INSERT INTO MedicalRecords (PatientID, DoctorID, VisitDate, Diagnosis, Prescription, Notes) VALUES (?, ?, ?, ?, ?, ?)', [
      2, 2, '2026-07-15', 
      'Migraine with Aura', 
      'Sumatriptan 50mg as needed\nMagnesium Glycinate 400mg daily', 
      'Patient experiences visual aura prior to headache. Frequency: 2-3 times per month. Recommended stress reduction.'
    ]);
    db.run('INSERT INTO MedicalRecords (PatientID, DoctorID, VisitDate, Diagnosis, Prescription, Notes) VALUES (?, ?, ?, ?, ?, ?)', [
      3, 4, '2026-07-18', 
      'Right Knee Meniscal Strain', 
      'Ibuprofen 600mg TID with food\nPhysical Therapy 2x/week', 
      'Sports injury during soccer match. Mild joint effusion present. Range of motion slightly restricted.'
    ]);
  }

  // Seed Users
  const userCheck = runQuery('SELECT COUNT(*) as count FROM Users');
  if (userCheck[0].count === 0) {
    db.run('INSERT INTO Users (Email, Password, Role, PatientID) VALUES (?, ?, ?, ?)', ['admin@ehr.com', 'admin123', 'Admin', null]);
    db.run('INSERT INTO Users (Email, Password, Role, PatientID) VALUES (?, ?, ?, ?)', ['john.doe@example.com', 'patient123', 'Patient', 1]);
    db.run('INSERT INTO Users (Email, Password, Role, PatientID) VALUES (?, ?, ?, ?)', ['jane.smith@example.com', 'patient123', 'Patient', 2]);
  }

  saveDb();
  console.log('Database initialized successfully.');
  return db;
}

async function ensureDb() {
  if (db) return db;
  if (!initPromise) {
    initPromise = initDatabase().catch(err => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return db;
}

// Ensure DB is initialized before any request is processed
app.use(async (req, res, next) => {
  try {
    await ensureDb();
    next();
  } catch (err) {
    console.error('Database connection error:', err);
    res.status(500).json({ error: 'Database initialization failed: ' + err.message });
  }
});

// Create API Router for all endpoints
const apiRouter = express.Router();

// --- HEALTH CHECK ---
apiRouter.get('/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'Electronic Health Record Management System',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// --- AUTHENTICATION ENDPOINTS ---

// LOGIN
apiRouter.post('/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = runQuery('SELECT u.*, p.FullName as PatientName FROM Users u LEFT JOIN Patients p ON u.PatientID = p.PatientID WHERE LOWER(u.Email) = LOWER(?)', [email])[0];
    
    if (!user || user.Password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    res.json({
      token: `token_${user.UserID}_${Date.now()}`,
      user: {
        UserID: user.UserID,
        Email: user.Email,
        Role: user.Role,
        PatientID: user.PatientID,
        Name: user.Role === 'Admin' ? 'Administrator' : (user.PatientName || 'Patient User')
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// SIGN UP / REGISTER
apiRouter.post('/auth/signup', (req, res) => {
  try {
    const { fullName, email, password, role, dateOfBirth, gender, phoneNumber, address } = req.body;

    if (!fullName || !email || !password || !role) {
      return res.status(400).json({ error: 'FullName, Email, Password, and Role are required' });
    }

    const existing = runQuery('SELECT * FROM Users WHERE LOWER(Email) = LOWER(?)', [email])[0];
    if (existing) {
      return res.status(400).json({ error: 'An account with this email address already exists' });
    }

    let createdPatientID = null;

    if (role === 'Patient') {
      if (!dateOfBirth || !gender) {
        return res.status(400).json({ error: 'Date of Birth and Gender are required for Patient registration' });
      }
      const patInfo = runExec(
        'INSERT INTO Patients (FullName, DateOfBirth, Gender, PhoneNumber, Email, Address) VALUES (?, ?, ?, ?, ?, ?)',
        [fullName, dateOfBirth, gender, phoneNumber || null, email, address || null]
      );
      createdPatientID = patInfo.lastInsertRowid;
    }

    const userInfo = runExec(
      'INSERT INTO Users (Email, Password, Role, PatientID) VALUES (?, ?, ?, ?)',
      [email, password, role, createdPatientID]
    );

    res.status(201).json({
      message: 'Account created successfully',
      user: {
        UserID: userInfo.lastInsertRowid,
        Email: email,
        Role: role,
        PatientID: createdPatientID,
        Name: role === 'Admin' ? (fullName || 'Administrator') : fullName
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET USER PROFILE
apiRouter.get('/auth/profile/:userId', (req, res) => {
  try {
    const user = runQuery(`
      SELECT u.UserID, u.Email, u.Role, u.PatientID,
        p.FullName, p.DateOfBirth, p.Gender, p.PhoneNumber, p.Address
      FROM Users u
      LEFT JOIN Patients p ON u.PatientID = p.PatientID
      WHERE u.UserID = ?
    `, [req.params.userId])[0];

    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE USER PROFILE
apiRouter.put('/auth/profile/:userId', (req, res) => {
  try {
    const { fullName, phoneNumber, address, currentPassword, newPassword } = req.body;
    const userId = req.params.userId;

    const user = runQuery('SELECT * FROM Users WHERE UserID = ?', [userId])[0];
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ error: 'Current password is required to change password' });
      }
      if (user.Password !== currentPassword) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }
      runExec('UPDATE Users SET Password = ? WHERE UserID = ?', [newPassword, userId]);
    }

    if (user.PatientID) {
      if (fullName) {
        runExec('UPDATE Patients SET FullName = ? WHERE PatientID = ?', [fullName, user.PatientID]);
      }
      if (phoneNumber !== undefined) {
        runExec('UPDATE Patients SET PhoneNumber = ? WHERE PatientID = ?', [phoneNumber || null, user.PatientID]);
      }
      if (address !== undefined) {
        runExec('UPDATE Patients SET Address = ? WHERE PatientID = ?', [address || null, user.PatientID]);
      }
    }

    const updated = runQuery(`
      SELECT u.UserID, u.Email, u.Role, u.PatientID,
        p.FullName, p.DateOfBirth, p.Gender, p.PhoneNumber, p.Address
      FROM Users u
      LEFT JOIN Patients p ON u.PatientID = p.PatientID
      WHERE u.UserID = ?
    `, [userId])[0];

    res.json({ message: 'Profile updated successfully', profile: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Dashboard Stats
apiRouter.get('/stats', (req, res) => {
  try {
    const patientCount = runQuery('SELECT COUNT(*) as count FROM Patients')[0]?.count || 0;
    const doctorCount = runQuery('SELECT COUNT(*) as count FROM Doctors')[0]?.count || 0;
    const recordCount = runQuery('SELECT COUNT(*) as count FROM MedicalRecords')[0]?.count || 0;
    const userCount = runQuery('SELECT COUNT(*) as count FROM Users')[0]?.count || 0;
    
    const recentRecords = runQuery(`
      SELECT 
        m.RecordID, m.VisitDate, m.Diagnosis, m.Prescription, m.Notes,
        p.PatientID, p.FullName as PatientName, p.Gender,
        d.DoctorID, d.FullName as DoctorName, d.Specialty as DoctorSpecialty
      FROM MedicalRecords m
      LEFT JOIN Patients p ON m.PatientID = p.PatientID
      LEFT JOIN Doctors d ON m.DoctorID = d.DoctorID
      ORDER BY m.VisitDate DESC, m.RecordID DESC
      LIMIT 6
    `);

    const specialtyDistribution = runQuery('SELECT Specialty, COUNT(*) as count FROM Doctors GROUP BY Specialty ORDER BY count DESC');
    const genderDistribution = runQuery('SELECT Gender, COUNT(*) as count FROM Patients GROUP BY Gender');
    const featuredDoctors = runQuery('SELECT DoctorID, FullName, Specialty, PhoneNumber, Email FROM Doctors LIMIT 4');

    res.json({
      patients: patientCount,
      doctors: doctorCount,
      records: recordCount,
      users: userCount,
      recentRecords,
      specialtyDistribution,
      genderDistribution,
      featuredDoctors
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public Stats (Landing page)
apiRouter.get('/public-stats', (req, res) => {
  try {
    const patientCount = runQuery('SELECT COUNT(*) as count FROM Patients')[0]?.count || 0;
    const doctorCount = runQuery('SELECT COUNT(*) as count FROM Doctors')[0]?.count || 0;
    const recordCount = runQuery('SELECT COUNT(*) as count FROM MedicalRecords')[0]?.count || 0;
    const specialtyDistribution = runQuery('SELECT Specialty, COUNT(*) as count FROM Doctors GROUP BY Specialty ORDER BY count DESC');
    const featuredDoctors = runQuery('SELECT DoctorID, FullName, Specialty, PhoneNumber, Email FROM Doctors LIMIT 4');

    res.json({
      patients: patientCount,
      doctors: doctorCount,
      records: recordCount,
      specialties: specialtyDistribution.length,
      specialtyDistribution,
      featuredDoctors
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Patients
apiRouter.get('/patients', (req, res) => {
  try {
    const search = req.query.search || '';
    let query = 'SELECT * FROM Patients';
    let params = [];
    if (search) {
      query += ' WHERE FullName LIKE ? OR Email LIKE ? OR PhoneNumber LIKE ? OR Address LIKE ?';
      const term = `%${search}%`;
      params = [term, term, term, term];
    }
    query += ' ORDER BY PatientID DESC';
    const patients = runQuery(query, params);
    res.json(patients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.get('/patients/:id', (req, res) => {
  try {
    const patient = runQuery('SELECT * FROM Patients WHERE PatientID = ?', [req.params.id])[0];
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    
    const records = runQuery(`
      SELECT m.*, d.FullName as DoctorName, d.Specialty as DoctorSpecialty
      FROM MedicalRecords m
      LEFT JOIN Doctors d ON m.DoctorID = d.DoctorID
      WHERE m.PatientID = ?
      ORDER BY m.VisitDate DESC
    `, [req.params.id]);

    res.json({ ...patient, medicalRecords: records });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.post('/patients', (req, res) => {
  try {
    const { FullName, DateOfBirth, Gender, PhoneNumber, Email, Address } = req.body;
    if (!FullName || !DateOfBirth || !Gender) {
      return res.status(400).json({ error: 'FullName, DateOfBirth, and Gender are required' });
    }
    const info = runExec(
      'INSERT INTO Patients (FullName, DateOfBirth, Gender, PhoneNumber, Email, Address) VALUES (?, ?, ?, ?, ?, ?)',
      [FullName, DateOfBirth, Gender, PhoneNumber || null, Email || null, Address || null]
    );

    if (Email) {
      runExec('INSERT OR IGNORE INTO Users (Email, Password, Role, PatientID) VALUES (?, ?, ?, ?)', [
        Email, 'patient123', 'Patient', info.lastInsertRowid
      ]);
    }

    const newPatient = runQuery('SELECT * FROM Patients WHERE PatientID = ?', [info.lastInsertRowid])[0];
    res.status(201).json(newPatient);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.put('/patients/:id', (req, res) => {
  try {
    const { FullName, DateOfBirth, Gender, PhoneNumber, Email, Address } = req.body;
    const info = runExec(
      'UPDATE Patients SET FullName = ?, DateOfBirth = ?, Gender = ?, PhoneNumber = ?, Email = ?, Address = ? WHERE PatientID = ?',
      [FullName, DateOfBirth, Gender, PhoneNumber || null, Email || null, Address || null, req.params.id]
    );
    if (info.changes === 0) return res.status(404).json({ error: 'Patient not found' });
    const updated = runQuery('SELECT * FROM Patients WHERE PatientID = ?', [req.params.id])[0];
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.delete('/patients/:id', (req, res) => {
  try {
    runExec('DELETE FROM MedicalRecords WHERE PatientID = ?', [req.params.id]);
    runExec('DELETE FROM Users WHERE PatientID = ?', [req.params.id]);
    const info = runExec('DELETE FROM Patients WHERE PatientID = ?', [req.params.id]);
    if (info.changes === 0) return res.status(404).json({ error: 'Patient not found' });
    res.json({ message: 'Patient deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Doctors
apiRouter.get('/doctors', (req, res) => {
  try {
    const search = req.query.search || '';
    let query = 'SELECT * FROM Doctors';
    let params = [];
    if (search) {
      query += ' WHERE FullName LIKE ? OR Specialty LIKE ? OR Email LIKE ?';
      const term = `%${search}%`;
      params = [term, term, term];
    }
    query += ' ORDER BY DoctorID DESC';
    const doctors = runQuery(query, params);
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.get('/doctors/:id', (req, res) => {
  try {
    const doctor = runQuery('SELECT * FROM Doctors WHERE DoctorID = ?', [req.params.id])[0];
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });

    const records = runQuery(`
      SELECT m.*, p.FullName as PatientName
      FROM MedicalRecords m
      LEFT JOIN Patients p ON m.PatientID = p.PatientID
      WHERE m.DoctorID = ?
      ORDER BY m.VisitDate DESC
    `, [req.params.id]);

    res.json({ ...doctor, medicalRecords: records });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.post('/doctors', (req, res) => {
  try {
    const { FullName, Specialty, PhoneNumber, Email } = req.body;
    if (!FullName || !Specialty) {
      return res.status(400).json({ error: 'FullName and Specialty are required' });
    }
    const info = runExec(
      'INSERT INTO Doctors (FullName, Specialty, PhoneNumber, Email) VALUES (?, ?, ?, ?)',
      [FullName, Specialty, PhoneNumber || null, Email || null]
    );
    const newDoc = runQuery('SELECT * FROM Doctors WHERE DoctorID = ?', [info.lastInsertRowid])[0];
    res.status(201).json(newDoc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.put('/doctors/:id', (req, res) => {
  try {
    const { FullName, Specialty, PhoneNumber, Email } = req.body;
    const info = runExec(
      'UPDATE Doctors SET FullName = ?, Specialty = ?, PhoneNumber = ?, Email = ? WHERE DoctorID = ?',
      [FullName, Specialty, PhoneNumber || null, Email || null, req.params.id]
    );
    if (info.changes === 0) return res.status(404).json({ error: 'Doctor not found' });
    const updated = runQuery('SELECT * FROM Doctors WHERE DoctorID = ?', [req.params.id])[0];
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.delete('/doctors/:id', (req, res) => {
  try {
    runExec('UPDATE MedicalRecords SET DoctorID = NULL WHERE DoctorID = ?', [req.params.id]);
    const info = runExec('DELETE FROM Doctors WHERE DoctorID = ?', [req.params.id]);
    if (info.changes === 0) return res.status(404).json({ error: 'Doctor not found' });
    res.json({ message: 'Doctor deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Medical Records
apiRouter.get('/medical-records', (req, res) => {
  try {
    const { patientId, doctorId, search } = req.query;
    let query = `
      SELECT 
        m.RecordID, m.PatientID, m.DoctorID, m.VisitDate, m.Diagnosis, m.Prescription, m.Notes,
        p.FullName as PatientName, p.DateOfBirth as PatientDOB, p.Gender as PatientGender,
        d.FullName as DoctorName, d.Specialty as DoctorSpecialty
      FROM MedicalRecords m
      LEFT JOIN Patients p ON m.PatientID = p.PatientID
      LEFT JOIN Doctors d ON m.DoctorID = d.DoctorID
    `;
    const conditions = [];
    const params = [];

    if (patientId) {
      conditions.push('m.PatientID = ?');
      params.push(patientId);
    }
    if (doctorId) {
      conditions.push('m.DoctorID = ?');
      params.push(doctorId);
    }
    if (search) {
      conditions.push('(m.Diagnosis LIKE ? OR m.Prescription LIKE ? OR m.Notes LIKE ? OR p.FullName LIKE ? OR d.FullName LIKE ?)');
      const term = `%${search}%`;
      params = [term, term, term, term, term];
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY m.VisitDate DESC, m.RecordID DESC';

    const records = runQuery(query, params);
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.post('/medical-records', (req, res) => {
  try {
    const { PatientID, DoctorID, VisitDate, Diagnosis, Prescription, Notes } = req.body;
    if (!VisitDate || !Diagnosis) {
      return res.status(400).json({ error: 'VisitDate and Diagnosis are required' });
    }
    const info = runExec(
      'INSERT INTO MedicalRecords (PatientID, DoctorID, VisitDate, Diagnosis, Prescription, Notes) VALUES (?, ?, ?, ?, ?, ?)',
      [PatientID || null, DoctorID || null, VisitDate, Diagnosis, Prescription || null, Notes || null]
    );

    const newRecord = runQuery(`
      SELECT 
        m.RecordID, m.PatientID, m.DoctorID, m.VisitDate, m.Diagnosis, m.Prescription, m.Notes,
        p.FullName as PatientName, d.FullName as DoctorName, d.Specialty as DoctorSpecialty
      FROM MedicalRecords m
      LEFT JOIN Patients p ON m.PatientID = p.PatientID
      LEFT JOIN Doctors d ON m.DoctorID = d.DoctorID
      WHERE m.RecordID = ?
    `, [info.lastInsertRowid])[0];

    res.status(201).json(newRecord);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.put('/medical-records/:id', (req, res) => {
  try {
    const { PatientID, DoctorID, VisitDate, Diagnosis, Prescription, Notes } = req.body;
    const info = runExec(
      'UPDATE MedicalRecords SET PatientID = ?, DoctorID = ?, VisitDate = ?, Diagnosis = ?, Prescription = ?, Notes = ? WHERE RecordID = ?',
      [PatientID || null, DoctorID || null, VisitDate, Diagnosis, Prescription || null, Notes || null, req.params.id]
    );
    if (info.changes === 0) return res.status(404).json({ error: 'Medical record not found' });

    const updated = runQuery(`
      SELECT 
        m.RecordID, m.PatientID, m.DoctorID, m.VisitDate, m.Diagnosis, m.Prescription, m.Notes,
        p.FullName as PatientName, d.FullName as DoctorName, d.Specialty as DoctorSpecialty
      FROM MedicalRecords m
      LEFT JOIN Patients p ON m.PatientID = p.PatientID
      LEFT JOIN Doctors d ON m.DoctorID = d.DoctorID
      WHERE m.RecordID = ?
    `, [req.params.id])[0];

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.delete('/medical-records/:id', (req, res) => {
  try {
    const info = runExec('DELETE FROM MedicalRecords WHERE RecordID = ?', [req.params.id]);
    if (info.changes === 0) return res.status(404).json({ error: 'Medical record not found' });
    res.json({ message: 'Medical record deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// SQL Console / Patient Records Query
apiRouter.post('/sql', (req, res) => {
  try {
    const { query } = req.body;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: 'SQL Query string required' });
    }

    const trimmed = query.trim();
    if (trimmed.toUpperCase().startsWith('SELECT') || trimmed.toUpperCase().startsWith('PRAGMA')) {
      const results = runQuery(trimmed);
      res.json({ type: 'SELECT', rowCount: results.length, data: results });
    } else {
      const info = runExec(trimmed);
      res.json({ type: 'EXECUTE', changes: info.changes, lastInsertRowid: info.lastInsertRowid });
    }
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Reset Database
apiRouter.post('/reset', async (req, res) => {
  try {
    if (fs.existsSync(DB_FILE)) {
      try { fs.unlinkSync(DB_FILE); } catch (e) {}
    }
    db = null;
    await initDatabase();
    res.json({ message: 'Database reset to initial schema and seed data successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mount router under both '/api' and root '/'
app.use('/api', apiRouter);
app.use(apiRouter);

// JSON parse error handler
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Malformed JSON payload' });
  }
  next(err);
});

async function startServer() {
  await ensureDb();

  const isProduction = process.env.NODE_ENV === 'production' || process.argv.includes('--production');

  if (isProduction && fs.existsSync(path.join(__dirname, 'dist'))) {
    // In production, serve the pre-built Vite output
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    // In development, use Vite's dev server as middleware
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = process.env.PORT || 3000;
  const server = app.listen(port, () => {
    console.log(`\n======================================================`);
    console.log(` EHR System running on http://localhost:${port}`);
    console.log(` API Health Check: http://localhost:${port}/api/health`);
    console.log(` Demo Admin: admin@ehr.com / admin123`);
    console.log(` Demo Patient: john.doe@example.com / patient123`);
    console.log(`======================================================\n`);
  });

  const handleShutdown = () => {
    console.log('\nGracefully shutting down EHR system...');
    saveDb();
    server.close(() => {
      console.log('Database saved. Server closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', handleShutdown);
  process.on('SIGTERM', handleShutdown);
}

const isVercel = process.env.VERCEL === '1' || !!process.env.VERCEL_ENV;
if (!isVercel && process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  startServer();
}

export default app;
