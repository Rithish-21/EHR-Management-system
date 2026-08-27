import React, { useState, useEffect } from 'react';
import { FileText, Search, FilePlus, Edit3, Trash2, Calendar, User, Stethoscope, Printer, X, AlertTriangle, Pill } from 'lucide-react';
import { apiUrl } from '../api';

export default function MedicalRecordsManager({ onViewRecord, selectedPatientFilter = null, showToast }) {
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [deleteConfirmRec, setDeleteConfirmRec] = useState(null);

  const [formData, setFormData] = useState({
    PatientID: '',
    DoctorID: '',
    VisitDate: new Date().toISOString().split('T')[0],
    Diagnosis: '',
    Prescription: '',
    Notes: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      let url = `/api/medical-records?search=${encodeURIComponent(search)}`;
      if (selectedPatientFilter) {
        url += `&patientId=${selectedPatientFilter.PatientID}`;
      }
      const [recRes, patRes, docRes] = await Promise.all([
        fetch(apiUrl(url)),
        fetch(apiUrl('/api/patients')),
        fetch(apiUrl('/api/doctors'))
      ]);

      const [recs, pats, docs] = await Promise.all([
        recRes.json(),
        patRes.json(),
        docRes.json()
      ]);

      setRecords(recs);
      setPatients(pats);
      setDoctors(docs);
    } catch (err) {
      if (showToast) showToast('error', 'Failed to load medical visit encounters', 'Fetch Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, selectedPatientFilter]);

  const handleOpenModal = (record = null) => {
    if (record) {
      setEditingRecord(record);
      setFormData({
        PatientID: record.PatientID || '',
        DoctorID: record.DoctorID || '',
        VisitDate: record.VisitDate,
        Diagnosis: record.Diagnosis,
        Prescription: record.Prescription || '',
        Notes: record.Notes || ''
      });
    } else {
      setEditingRecord(null);
      setFormData({
        PatientID: selectedPatientFilter ? selectedPatientFilter.PatientID : (patients[0]?.PatientID || ''),
        DoctorID: doctors[0]?.DoctorID || '',
        VisitDate: new Date().toISOString().split('T')[0],
        Diagnosis: '',
        Prescription: '',
        Notes: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingRecord(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.Diagnosis.trim()) {
      if (showToast) showToast('warning', 'Please enter a primary diagnosis', 'Validation');
      return;
    }

    try {
      const endpoint = editingRecord ? `/api/medical-records/${editingRecord.RecordID}` : '/api/medical-records';
      const method = editingRecord ? 'PUT' : 'POST';

      const payload = {
        PatientID: formData.PatientID ? parseInt(formData.PatientID) : null,
        DoctorID: formData.DoctorID ? parseInt(formData.DoctorID) : null,
        VisitDate: formData.VisitDate,
        Diagnosis: formData.Diagnosis,
        Prescription: formData.Prescription,
        Notes: formData.Notes
      };

      const res = await fetch(apiUrl(endpoint), {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        if (showToast) {
          showToast(
            'success', 
            editingRecord ? `Medical Record #${editingRecord.RecordID} updated` : 'New clinical visit record logged',
            'Record Saved'
          );
        }
        handleCloseModal();
        fetchData();
      } else {
        const err = await res.json();
        if (showToast) showToast('error', err.error || 'Failed to save record', 'Save Error');
      }
    } catch (err) {
      if (showToast) showToast('error', 'Failed to save medical record', 'Network Error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirmRec) return;
    try {
      const res = await fetch(apiUrl(`/api/medical-records/${deleteConfirmRec.RecordID}`), { method: 'DELETE' });
      if (res.ok) {
        if (showToast) {
          showToast('success', `Medical Record #${deleteConfirmRec.RecordID} deleted.`, 'Deleted');
        }
        setDeleteConfirmRec(null);
        fetchData();
      } else {
        const err = await res.json();
        if (showToast) showToast('error', err.error || 'Failed to delete record', 'Delete Error');
      }
    } catch (err) {
      if (showToast) showToast('error', 'Failed to delete medical record', 'Network Error');
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">
            <FileText className="text-primary" size={28} />
            Medical Records & Clinical Visits
          </h1>
          <p className="section-subtitle">
            {selectedPatientFilter 
              ? `Filtered history for patient: ${selectedPatientFilter.FullName}` 
              : 'Link patients and physicians with diagnoses, prescriptions, and clinical notes'}
          </p>
        </div>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          <FilePlus size={18} /> New Visit Record
        </button>
      </div>

      <div className="controls-bar">
        <div className="search-box">
          <Search size={18} />
          <input 
            type="text" 
            placeholder="Search by diagnosis, prescription, patient name, doctor..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Record ID</th>
              <th>Visit Date</th>
              <th>Patient</th>
              <th>Attending Physician</th>
              <th>Diagnosis</th>
              <th>Prescription Rx</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem' }}>Loading clinical records...</td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                  No medical records found. Click "New Visit Record" to record a clinical consultation.
                </td>
              </tr>
            ) : (
              records.map(r => (
                <tr key={r.RecordID}>
                  <td>
                    <span className="badge badge-purple">Rec #{r.RecordID}</span>
                  </td>
                  <td style={{ fontWeight: '600', whiteSpace: 'nowrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Calendar size={14} className="text-primary" /> {r.VisitDate}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: '700' }}>{r.PatientName || 'Unknown Patient'}</span>
                      {r.PatientID && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: #{r.PatientID}</span>}
                    </div>
                  </td>
                  <td>
                    {r.DoctorName ? (
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: '600' }}>{r.DoctorName}</span>
                        <span className="badge badge-emerald" style={{ width: 'fit-content', marginTop: '0.15rem' }}>{r.DoctorSpecialty}</span>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-dim)', fontStyle: 'italic' }}>Unassigned / Former</span>
                    )}
                  </td>
                  <td style={{ maxWidth: '240px' }}>
                    <div style={{ fontWeight: '600', color: 'var(--accent-teal)' }}>{r.Diagnosis}</div>
                  </td>
                  <td style={{ maxWidth: '220px', fontSize: '0.85rem' }}>
                    {r.Prescription ? (
                      <div style={{ color: '#38bdf8', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', whiteSpace: 'pre-line' }}>
                        {r.Prescription.length > 50 ? r.Prescription.substring(0, 50) + '...' : r.Prescription}
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-dim)' }}>-</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="btn-icon" title="View & Print Official Medical Summary" onClick={() => onViewRecord(r)}>
                        <Printer size={16} className="text-primary" />
                      </button>
                      <button className="btn-icon" title="Edit Record" onClick={() => handleOpenModal(r)}>
                        <Edit3 size={16} />
                      </button>
                      <button className="btn-danger" title="Delete Record" onClick={() => setDeleteConfirmRec(r)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Medical Record Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800' }}>
                {editingRecord ? `Edit Medical Record (#${editingRecord.RecordID})` : 'New Clinical Visit Record'}
              </h2>
              <button className="btn-icon" onClick={handleCloseModal}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Patient (Foreign Key) *</label>
                    <select 
                      className="form-control" 
                      required 
                      value={formData.PatientID}
                      onChange={e => setFormData({ ...formData, PatientID: e.target.value })}
                    >
                      <option value="">-- Select Patient --</option>
                      {patients.map(p => (
                        <option key={p.PatientID} value={p.PatientID}>
                          #{p.PatientID} - {p.FullName} (DOB: {p.DateOfBirth})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Attending Doctor (Foreign Key) *</label>
                    <select 
                      className="form-control" 
                      value={formData.DoctorID}
                      onChange={e => setFormData({ ...formData, DoctorID: e.target.value })}
                    >
                      <option value="">-- Unassigned / Select Doctor --</option>
                      {doctors.map(d => (
                        <option key={d.DoctorID} value={d.DoctorID}>
                          #{d.DoctorID} - {d.FullName} ({d.Specialty})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group full-width">
                    <label>Visit Date *</label>
                    <input 
                      type="date" 
                      className="form-control" 
                      required 
                      value={formData.VisitDate}
                      onChange={e => setFormData({ ...formData, VisitDate: e.target.value })}
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Primary Diagnosis *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      required 
                      value={formData.Diagnosis}
                      onChange={e => setFormData({ ...formData, Diagnosis: e.target.value })}
                      placeholder="e.g. Acute Bronchitis, Type 2 Diabetes Follow-up"
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Prescription Details (Rx)</label>
                    <textarea 
                      className="form-control" 
                      value={formData.Prescription}
                      onChange={e => setFormData({ ...formData, Prescription: e.target.value })}
                      placeholder="Medication name, dosage, frequency, duration (e.g. Amoxicillin 500mg TID for 7 days)..."
                      style={{ height: '90px' }}
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Clinical & Consultation Notes</label>
                    <textarea 
                      className="form-control" 
                      value={formData.Notes}
                      onChange={e => setFormData({ ...formData, Notes: e.target.value })}
                      placeholder="Physician observations, vital signs, recommendations..."
                      style={{ height: '90px' }}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={handleCloseModal}>Cancel</button>
                <button type="submit" className="btn-primary">
                  {editingRecord ? 'Update Medical Record' : 'Save Visit Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmRec && (
        <div className="modal-overlay" onClick={() => setDeleteConfirmRec(null)}>
          <div className="modal-card" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-rose)' }}>
                <AlertTriangle size={22} />
                <h3 style={{ fontSize: '1.15rem', fontWeight: '800' }}>Confirm Deletion</h3>
              </div>
              <button className="btn-icon" onClick={() => setDeleteConfirmRec(null)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                Are you sure you want to delete <strong>Medical Record #{deleteConfirmRec.RecordID}</strong>?
              </p>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Patient: {deleteConfirmRec.PatientName} • Date: {deleteConfirmRec.VisitDate}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setDeleteConfirmRec(null)}>Cancel</button>
              <button className="btn-danger" onClick={confirmDelete} style={{ padding: '0.65rem 1.1rem' }}>
                <Trash2 size={16} /> Yes, Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
