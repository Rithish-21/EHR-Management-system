import React, { useState, useEffect } from 'react';
import { User, Calendar, FileText, Stethoscope, Phone, Mail, MapPin, Pill, Printer, Shield, ShieldCheck } from 'lucide-react';
import { apiUrl } from '../api';

export default function PatientPortal({ user, onViewRecord, showToast }) {
  const [patientData, setPatientData] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatientPortalData = async () => {
      setLoading(true);
      try {
        if (user.PatientID) {
          const [patRes, docRes] = await Promise.all([
            fetch(apiUrl(`/api/patients/${user.PatientID}`)),
            fetch(apiUrl('/api/doctors'))
          ]);

          const [pat, docs] = await Promise.all([
            patRes.json(),
            docRes.json()
          ]);

          setPatientData(pat);
          setDoctors(docs);
        }
      } catch (err) {
        if (showToast) showToast('error', 'Failed to load health records portal', 'Portal Error');
      } finally {
        setLoading(false);
      }
    };

    fetchPatientPortalData();
  }, [user]);

  if (loading) return <div className="empty-state">Loading your personalized health portal...</div>;

  if (!patientData) {
    return (
      <div className="empty-state">
        <Shield size={40} className="text-primary" />
        <h2>Patient Account Not Linked</h2>
        <p>Your user profile is not currently linked to a registered patient ID in the database.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">
            <User className="text-primary" size={28} />
            Welcome, {patientData.FullName}
          </h1>
          <p className="section-subtitle">Your personal Electronic Health Record & Prescription Portal</p>
        </div>
        <span className="badge badge-blue" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
          Patient ID: #{patientData.PatientID}
        </span>
      </div>

      {/* Patient Profile Card */}
      <div className="table-container" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: '800', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={20} className="text-primary" />
          Personal Demographics & Identification
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '800' }}>Date of Birth</div>
            <div style={{ fontWeight: '700', marginTop: '0.2rem' }}>{patientData.DateOfBirth}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '800' }}>Gender</div>
            <span className="badge badge-blue" style={{ marginTop: '0.2rem' }}>{patientData.Gender}</span>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '800' }}>Phone</div>
            <div style={{ fontSize: '0.9rem', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Phone size={14} className="text-primary" /> {patientData.PhoneNumber || 'N/A'}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '800' }}>Email</div>
            <div style={{ fontSize: '0.9rem', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Mail size={14} className="text-primary" /> {patientData.Email || 'N/A'}
            </div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '800' }}>Address</div>
            <div style={{ fontSize: '0.9rem', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <MapPin size={14} className="text-primary" /> {patientData.Address || 'No residential address registered'}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        {/* Personal Medical History & Visit Records */}
        <div className="table-container" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: '800', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} className="text-primary" />
            My Consultation History & Prescriptions ({patientData.medicalRecords?.length || 0})
          </h2>

          {patientData.medicalRecords && patientData.medicalRecords.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {patientData.medicalRecords.map(rec => (
                <div 
                  key={rec.RecordID} 
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.25rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', alignItems: 'center' }}>
                    <span className="badge badge-purple">Visit Date: {rec.VisitDate}</span>
                    <button className="btn-secondary" style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem' }} onClick={() => onViewRecord(rec)}>
                      <Printer size={13} /> Print Summary
                    </button>
                  </div>

                  <div style={{ fontSize: '1rem', fontWeight: '800', color: 'var(--accent-teal)', marginBottom: '0.4rem' }}>
                    Diagnosis: {rec.Diagnosis}
                  </div>

                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    <strong>Attending Specialist:</strong> {rec.DoctorName ? `${rec.DoctorName} (${rec.DoctorSpecialty || 'General'})` : 'Unassigned'}
                  </div>

                  {rec.Prescription && (
                    <div style={{ background: 'rgba(14, 165, 233, 0.1)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', fontFamily: 'var(--font-mono)', color: '#38bdf8' }}>
                      <strong style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.2rem' }}>
                        <Pill size={14} /> Prescribed Rx:
                      </strong>
                      <div style={{ whiteSpace: 'pre-line' }}>{rec.Prescription}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
              No medical consultation records found for your account.
            </div>
          )}
        </div>

        {/* Available Attending Doctors Directory */}
        <div className="table-container" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: '800', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Stethoscope size={18} style={{ color: 'var(--accent-emerald)' }} />
            Hospital Specialists & Physicians
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {doctors.map(d => (
              <div key={d.DoctorID} style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: '700' }}>{d.FullName}</div>
                    <span className="badge badge-purple" style={{ marginTop: '0.25rem' }}>{d.Specialty}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {d.PhoneNumber && <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Phone size={12} /> {d.PhoneNumber}</div>}
                    {d.Email && <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Mail size={12} /> {d.Email}</div>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
