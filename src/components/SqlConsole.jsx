import React, { useState } from 'react';
import { Database, Play, RefreshCw, Download, Table, CheckCircle, AlertTriangle } from 'lucide-react';
import { apiUrl } from '../api';

export default function SqlConsole() {
  const [query, setQuery] = useState(`SELECT 
  m.RecordID, 
  p.FullName AS PatientName, 
  d.FullName AS DoctorName, 
  d.Specialty, 
  m.VisitDate, 
  m.Diagnosis 
FROM MedicalRecords m
LEFT JOIN Patients p ON m.PatientID = p.PatientID
LEFT JOIN Doctors d ON m.DoctorID = d.DoctorID;`);
  
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [statusMsg, setStatusMsg] = useState(null);

  const sampleQueries = [
    {
      label: 'All Patients',
      sql: 'SELECT * FROM Patients;'
    },
    {
      label: 'All Doctors',
      sql: 'SELECT * FROM Doctors;'
    },
    {
      label: 'Medical Records with Joins',
      sql: `SELECT m.RecordID, p.FullName AS Patient, d.FullName AS Doctor, d.Specialty, m.VisitDate, m.Diagnosis, m.Prescription 
FROM MedicalRecords m
LEFT JOIN Patients p ON m.PatientID = p.PatientID
LEFT JOIN Doctors d ON m.DoctorID = d.DoctorID;`
    },
    {
      label: 'Patients per Gender',
      sql: 'SELECT Gender, COUNT(*) as Total FROM Patients GROUP BY Gender;'
    },
    {
      label: 'Cardiology Specialists',
      sql: "SELECT * FROM Doctors WHERE Specialty = 'Cardiology';"
    }
  ];

  const handleExecute = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setStatusMsg(null);
    try {
      const res = await fetch(apiUrl('/api/sql'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      const data = await res.json();

      if (res.ok) {
        setResult(data);
      } else {
        setError(data.error || 'SQL Query execution failed');
      }
    } catch (err) {
      setError('Failed to reach SQL server');
    } finally {
      setLoading(false);
    }
  };

  const handleResetDb = async () => {
    if (window.confirm('Reset database back to original EHR_System schema and sample data?')) {
      try {
        const res = await fetch(apiUrl('/api/reset'), { method: 'POST' });
        const data = await res.json();
        setStatusMsg(data.message);
        handleExecute();
      } catch (err) {
        setError('Failed to reset database');
      }
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">
            <Database className="text-primary" size={28} />
            SQL Query Console & Schema Inspector
          </h1>
          <p className="section-subtitle">Execute live SQL statements against the EHR_System database tables</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-secondary" onClick={handleResetDb}>
            <RefreshCw size={16} /> Reset DB Seed Data
          </button>
          <a className="btn-primary" href="/schema.sql" download="EHR_System.sql" style={{ textDecoration: 'none' }}>
            <Download size={16} /> Download MySQL Script
          </a>
        </div>
      </div>

      {/* Schema quick overview cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="stat-card" style={{ padding: '1rem' }}>
          <Table size={20} className="text-primary" />
          <div>
            <div style={{ fontWeight: '700' }}>Patients Table</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PatientID, FullName, DOB, Gender, Phone, Email, Address, RegistrationDate</div>
          </div>
        </div>

        <div className="stat-card" style={{ padding: '1rem' }}>
          <Table size={20} style={{ color: 'var(--accent-emerald)' }} />
          <div>
            <div style={{ fontWeight: '700' }}>Doctors Table</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DoctorID, FullName, Specialty, PhoneNumber, Email</div>
          </div>
        </div>

        <div className="stat-card" style={{ padding: '1rem' }}>
          <Table size={20} style={{ color: 'var(--accent-purple)' }} />
          <div>
            <div style={{ fontWeight: '700' }}>MedicalRecords Table</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>RecordID, PatientID (FK), DoctorID (FK), VisitDate, Diagnosis, Prescription, Notes</div>
          </div>
        </div>
      </div>

      {/* Sample Query Presets */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Preset Queries:</span>
        {sampleQueries.map((item, idx) => (
          <button 
            key={idx} 
            className="btn-secondary" 
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
            onClick={() => setQuery(item.sql)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Query Editor */}
      <div style={{ marginBottom: '1.5rem' }}>
        <textarea 
          className="code-editor"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter SQL command e.g. SELECT * FROM Patients..."
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Supports standard SQL SELECT, INSERT, UPDATE, DELETE, JOIN, and GROUP BY operations.
          </span>
          <button className="btn-primary" onClick={handleExecute} disabled={loading}>
            <Play size={16} /> {loading ? 'Executing...' : 'Run Query'}
          </button>
        </div>
      </div>

      {/* Feedback & Result Output */}
      {statusMsg && (
        <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid var(--accent-emerald)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle size={18} /> {statusMsg}
        </div>
      )}

      {error && (
        <div style={{ background: 'rgba(244, 63, 94, 0.15)', border: '1px solid var(--accent-rose)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertTriangle size={18} /> SQL Error: {error}
        </div>
      )}

      {result && (
        <div className="table-container" style={{ padding: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>
              Query Execution Result ({result.type === 'SELECT' ? `${result.rowCount} rows returned` : `Affected ${result.changes} rows`})
            </span>
          </div>

          {result.type === 'SELECT' && result.data && result.data.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    {Object.keys(result.data[0]).map(col => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.data.map((row, idx) => (
                    <tr key={idx}>
                      {Object.values(row).map((val, cidx) => (
                        <td key={cidx} style={{ fontFamily: typeof val === 'number' ? 'var(--font-mono)' : 'inherit' }}>
                          {val === null ? <span style={{ color: 'var(--text-dim)', italic: 'true' }}>NULL</span> : String(val)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : result.type === 'SELECT' ? (
            <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              Query executed successfully. 0 rows returned.
            </div>
          ) : (
            <div style={{ padding: '1rem', color: 'var(--accent-emerald)' }}>
              Statement executed successfully. Affected rows: {result.changes}. Last Insert ID: {result.lastInsertRowid || 'N/A'}.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
