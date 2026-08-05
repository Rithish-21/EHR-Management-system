import React from 'react';
import { Printer, X, FileText, Stethoscope, User, Calendar, Pill } from 'lucide-react';

export default function RecordDetailModal({ record, onClose }) {
  if (!record) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card" style={{ maxWidth: '720px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ padding: '0.5rem', background: 'rgba(14, 165, 233, 0.15)', borderRadius: 'var(--radius-md)', color: 'var(--primary)' }}>
              <FileText size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Medical Consultation Summary</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Official Electronic Health Record • Record ID #{record.RecordID}</p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Header patient & doctor details */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'var(--bg-input)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700', marginBottom: '0.25rem' }}>
                Patient Details
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <User size={16} className="text-primary" /> {record.PatientName || 'Unknown Patient'}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                Patient ID: #{record.PatientID || 'N/A'} {record.PatientGender ? `• Gender: ${record.PatientGender}` : ''}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700', marginBottom: '0.25rem' }}>
                Attending Physician
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Stethoscope size={16} style={{ color: 'var(--accent-emerald)' }} /> {record.DoctorName || 'Unassigned Doctor'}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--accent-purple)', fontWeight: '600', marginTop: '0.2rem' }}>
                Specialty: {record.DoctorSpecialty || 'General'}
              </div>
            </div>
          </div>

          {/* Visit Date & Primary Diagnosis */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '600' }}>Date of Consultation</span>
              <div style={{ fontSize: '1rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                <Calendar size={16} className="text-primary" /> {record.VisitDate}
              </div>
            </div>
            <div>
              <span className="badge badge-emerald" style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}>
                EHR Verified Record
              </span>
            </div>
          </div>

          {/* Diagnosis Block */}
          <div>
            <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700', marginBottom: '0.5rem' }}>
              Primary Diagnosis
            </h3>
            <div style={{ background: 'rgba(20, 184, 166, 0.1)', border: '1px solid rgba(20, 184, 166, 0.3)', padding: '1rem', borderRadius: 'var(--radius-md)', color: 'var(--text-main)', fontWeight: '600', fontSize: '1rem' }}>
              {record.Diagnosis}
            </div>
          </div>

          {/* Prescription Rx */}
          <div>
            <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Pill size={16} style={{ color: 'var(--accent-amber)' }} /> Prescribed Medication (Rx)
            </h3>
            <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', padding: '1rem', borderRadius: 'var(--radius-md)', fontFamily: 'var(--font-mono)', fontSize: '0.9rem', whiteSpace: 'pre-line', color: '#38bdf8' }}>
              {record.Prescription || 'No prescription specified for this visit.'}
            </div>
          </div>

          {/* Clinical & Doctor Notes */}
          <div>
            <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700', marginBottom: '0.5rem' }}>
              Physician Notes & Clinical Observations
            </h3>
            <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', padding: '1rem', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', color: 'var(--text-main)', whiteSpace: 'pre-line' }}>
              {record.Notes || 'No additional notes provided.'}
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
