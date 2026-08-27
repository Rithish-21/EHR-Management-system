import React from 'react';
import { Printer, X, FileText, Stethoscope, User, Calendar, Pill, ShieldCheck, HeartPulse } from 'lucide-react';

export default function RecordDetailModal({ record, onClose }) {
  if (!record) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: '750px' }} onClick={(e) => e.stopPropagation()}>
        {/* Header - shown on screen and printable */}
        <div className="modal-header print-header-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{ padding: '0.6rem', background: 'rgba(99, 102, 241, 0.15)', borderRadius: 'var(--radius-md)', color: 'var(--primary)' }}>
              <ShieldCheck size={28} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: '800', letterSpacing: '-0.02em' }}>
                Electronic Health Record & Medical Summary
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Official Clinical Encounter Document • Encounter ID #{record.RecordID}
              </p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose} aria-label="Close modal"><X size={18} /></button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Patient & Doctor Demographics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', background: 'var(--bg-input)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '800', marginBottom: '0.35rem', letterSpacing: '0.04em' }}>
                Patient Demographic Details
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-main)' }}>
                <User size={18} className="text-primary" /> {record.PatientName || 'Unknown Patient'}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'flex', gap: '0.75rem' }}>
                <span>Patient ID: #{record.PatientID || 'N/A'}</span>
                {record.PatientGender && <span>• Gender: {record.PatientGender}</span>}
                {record.PatientDOB && <span>• DOB: {record.PatientDOB}</span>}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '800', marginBottom: '0.35rem', letterSpacing: '0.04em' }}>
                Attending Physician & Specialty
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-main)' }}>
                <Stethoscope size={18} style={{ color: 'var(--accent-emerald)' }} /> {record.DoctorName || 'Unassigned Doctor'}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--accent-purple)', fontWeight: '700', marginTop: '0.25rem' }}>
                Specialty: {record.DoctorSpecialty || 'General Practice'}
              </div>
            </div>
          </div>

          {/* Consultation Date & Verified Status */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.04em' }}>
                Date of Consultation
              </span>
              <div style={{ fontSize: '1.05rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                <Calendar size={16} className="text-primary" /> {record.VisitDate}
              </div>
            </div>
            <div>
              <span className="badge badge-emerald" style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}>
                <HeartPulse size={14} /> EHR Certified Record
              </span>
            </div>
          </div>

          {/* Diagnosis Block */}
          <div>
            <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '800', marginBottom: '0.5rem', letterSpacing: '0.04em' }}>
              Primary Clinical Diagnosis
            </h3>
            <div style={{ background: 'rgba(20, 184, 166, 0.12)', border: '1px solid rgba(20, 184, 166, 0.35)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', color: 'var(--text-main)', fontWeight: '700', fontSize: '1.05rem' }}>
              {record.Diagnosis}
            </div>
          </div>

          {/* Prescription Rx Block */}
          <div>
            <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '800', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem', letterSpacing: '0.04em' }}>
              <Pill size={16} style={{ color: 'var(--accent-amber)' }} /> Prescribed Medications (Rx)
            </h3>
            <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', fontFamily: 'var(--font-mono)', fontSize: '0.9rem', whiteSpace: 'pre-line', color: '#38bdf8', lineHeight: '1.6' }}>
              {record.Prescription || 'No prescription medication recorded for this encounter.'}
            </div>
          </div>

          {/* Clinical Notes & Observations */}
          <div>
            <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '800', marginBottom: '0.5rem', letterSpacing: '0.04em' }}>
              Physician Consultation Notes & Observations
            </h3>
            <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', color: 'var(--text-main)', whiteSpace: 'pre-line', lineHeight: '1.6' }}>
              {record.Notes || 'No additional clinical observations logged.'}
            </div>
          </div>

          {/* Printable Signature Footnote (visible in print) */}
          <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px dashed var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <div>
              Generated via EHR Management System • System Certified
            </div>
            <div style={{ textAlign: 'right' }}>
              <div>Physician Signature: _______________________</div>
              <div style={{ marginTop: '0.25rem' }}>{record.DoctorName || 'Attending Specialist'}</div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Close</button>
          <button className="btn-primary" onClick={handlePrint}>
            <Printer size={16} /> Print Official Summary
          </button>
        </div>
      </div>
    </div>
  );
}
