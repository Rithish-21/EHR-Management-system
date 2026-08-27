import React, { useState } from 'react';
import { Database, Play, RefreshCw, Download, Table, CheckCircle, AlertTriangle, FileSpreadsheet, Copy, FileJson } from 'lucide-react';
import { apiUrl } from '../api';

export default function PatientRecords({ currentUser, showToast }) {
  const [query, setQuery] = useState(`SELECT 
  p.PatientID,
  p.FullName AS PatientName, 
  p.DateOfBirth,
  p.Gender,
  d.FullName AS AttendingDoctor, 
  d.Specialty, 
  m.VisitDate, 
  m.Diagnosis,
  m.Prescription
FROM Patients p
LEFT JOIN MedicalRecords m ON p.PatientID = m.PatientID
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
      label: 'Medical Encounters JOIN Doctors',
      sql: `SELECT m.RecordID, p.FullName AS Patient, d.FullName AS Doctor, d.Specialty, m.VisitDate, m.Diagnosis, m.Prescription 
FROM MedicalRecords m
LEFT JOIN Patients p ON m.PatientID = p.PatientID
LEFT JOIN Doctors d ON m.DoctorID = d.DoctorID;`
    },
    {
      label: 'Patient Demographics Count',
      sql: 'SELECT Gender, COUNT(*) as TotalPatients FROM Patients GROUP BY Gender;'
    },
    {
      label: 'Cardiology Encounters',
      sql: `SELECT p.FullName AS Patient, m.VisitDate, m.Diagnosis 
FROM MedicalRecords m 
JOIN Patients p ON m.PatientID = p.PatientID 
JOIN Doctors d ON m.DoctorID = d.DoctorID 
WHERE d.Specialty = 'Cardiology';`
    },
    {
      label: 'All Doctors by Specialty',
      sql: 'SELECT Specialty, COUNT(*) as TotalDoctors, GROUP_CONCAT(FullName, ", ") as Physicians FROM Doctors GROUP BY Specialty;'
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
        if (showToast) {
          showToast(
            'success', 
            data.type === 'SELECT' ? `Query returned ${data.rowCount} rows` : `Query executed (${data.changes} rows affected)`,
            'Query Successful'
          );
        }
      } else {
        setError(data.error || 'Query execution failed');
        if (showToast) showToast('error', data.error || 'Query execution failed', 'SQL Error');
      }
    } catch (err) {
      setError('Failed to reach SQL server');
      if (showToast) showToast('error', 'Failed to reach database server', 'Connection Error');
    } finally {
      setLoading(false);
    }
  };

  const handleResetDb = async () => {
    if (window.confirm('Reset database back to original EHR_System schema and initial seed data?')) {
      try {
        const res = await fetch(apiUrl('/api/reset'), { method: 'POST' });
        const data = await res.json();
        setStatusMsg(data.message);
        if (showToast) showToast('success', data.message, 'Database Reset');
        handleExecute();
      } catch (err) {
        setError('Failed to reset database');
        if (showToast) showToast('error', 'Failed to reset database', 'Error');
      }
    }
  };

  const exportToJson = () => {
    if (!result?.data) return;
    const blob = new Blob([JSON.stringify(result.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ehr_query_export_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    if (showToast) showToast('success', 'Exported query results to JSON file', 'Exported');
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">
            <FileSpreadsheet className="text-primary" size={28} />
            SQL Console & Records Inspector
          </h1>
          <p className="section-subtitle">Execute live relational SQL queries against Patients, Doctors, and MedicalRecords</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {currentUser?.Role === 'Admin' && (
            <button className="btn-secondary" onClick={handleResetDb}>
              <RefreshCw size={16} /> Reset DB Seed Data
            </button>
          )}
          <a className="btn-primary" href="/schema.sql" download="EHR_System.sql" style={{ textDecoration: 'none' }}>
            <Download size={16} /> Download SQL Schema
          </a>
        </div>
      </div>

      {/* Database Schema Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="stat-card" style={{ padding: '1rem' }}>
          <Table size={20} className="text-primary" />
          <div>
            <div style={{ fontWeight: '800', fontSize: '0.95rem' }}>Patients Table</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PatientID, FullName, DOB, Gender, Phone, Email, Address, RegistrationDate</div>
          </div>
        </div>

        <div className="stat-card" style={{ padding: '1rem' }}>
          <Table size={20} style={{ color: 'var(--accent-emerald)' }} />
          <div>
            <div style={{ fontWeight: '800', fontSize: '0.95rem' }}>Doctors Table</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DoctorID, FullName, Specialty, PhoneNumber, Email</div>
          </div>
        </div>

        <div className="stat-card" style={{ padding: '1rem' }}>
          <Table size={20} style={{ color: 'var(--accent-purple)' }} />
          <div>
            <div style={{ fontWeight: '800', fontSize: '0.95rem' }}>MedicalRecords Table</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>RecordID, PatientID (FK), DoctorID (FK), VisitDate, Diagnosis, Prescription, Notes</div>
          </div>
        </div>
      </div>

      {/* Preset Query Shortcuts */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Quick Presets:</span>
        {sampleQueries.map((item, idx) => (
          <button 
            key={idx} 
            className="btn-secondary" 
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
            onClick={() => setQuery(item.sql)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Query Console Editor */}
      <div style={{ marginBottom: '1.5rem' }}>
        <textarea 
          className="code-editor"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter query e.g. SELECT * FROM Patients..."
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Supports standard SELECT, JOIN, GROUP BY, INSERT, UPDATE, and DELETE operations.
          </span>
          <button className="btn-primary" onClick={handleExecute} disabled={loading}>
            <Play size={16} /> {loading ? 'Running SQL...' : 'Execute Query'}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid var(--accent-emerald)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle size={18} /> {statusMsg}
        </div>
      )}

      {error && (
        <div style={{ background: 'rgba(244, 63, 94, 0.15)', border: '1px solid var(--accent-rose)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertTriangle size={18} /> Query Error: {error}
        </div>
      )}

      {result && (
        <div className="table-container" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontWeight: '800', fontSize: '0.95rem' }}>
              Query Execution Result ({result.type === 'SELECT' ? `${result.rowCount} records returned` : `Affected ${result.changes} rows`})
            </span>
            {result.type === 'SELECT' && result.data?.length > 0 && (
              <button className="btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} onClick={exportToJson}>
                <FileJson size={14} /> Export to JSON
              </button>
            )}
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
                        <td key={cidx} style={{ fontFamily: typeof val === 'number' ? 'var(--font-mono)' : 'inherit', fontSize: '0.85rem' }}>
                          {val === null ? <span style={{ color: 'var(--text-dim)', fontStyle: 'italic' }}>NULL</span> : String(val)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : result.type === 'SELECT' ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              Query executed successfully. 0 records returned.
            </div>
          ) : (
            <div style={{ padding: '1rem', color: 'var(--accent-emerald)', fontWeight: '600' }}>
              Statement executed successfully. Affected rows: {result.changes}.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
