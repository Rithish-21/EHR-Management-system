import React, { useState, useEffect } from 'react';
import { FileText, Search, FilePlus, Edit3, Trash2, Calendar, User, Stethoscope, Printer, X } from 'lucide-react';

export default function MedicalRecordsManager({ onViewRecord, selectedPatientFilter = null }) {
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);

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
        fetch(url),
        fetch('/api/patients'),
        fetch('/api/doctors')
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
      console.error('Failed to fetch medical records data', err);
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
    try {
      const url = editingRecord ? `/api/medical-records/${editingRecord.RecordID}` : '/api/medical-records';
      const method = editingRecord ? 'PUT' : 'POST';

      const payload = {
        PatientID: formData.PatientID ? parseInt(formData.PatientID) : null,
        DoctorID: formData.DoctorID ? parseInt(formData.DoctorID) : null,
        VisitDate: formData.VisitDate,
        Diagnosis: formData.Diagnosis,
        Prescription: formData.Prescription,
        Notes: formData.Notes
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        handleCloseModal();
        fetchData();
      } else {
        const err = await res.json();
        alert('Error: ' + err.error);
      }
    } catch (err) {
      alert('Failed to save medical record');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(`Are you sure you want to delete Medical Record #${id}?`)) {
      try {
        const res = await fetch(`/api/medical-records/${id}`, { method: 'DELETE' });
        if (res.ok) {
          fetchData();
        } else {
          const err = await res.json();
          alert('Error: ' + err.error);
        }
      } catch (err) {
        alert('Failed to delete medical record');
      }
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
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>Loading clinical records...</td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No medical records found. Click "New Visit Record" to record a clinical visit.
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
                      <span style={{ color: 'var(--text-dim)', italic: 'true' }}>Unassigned / Former</span>
                    )}
                  </td>
                  <td style={{ maxWidth: '240px' }}>
                    <div style={{ fontWeight: '600', color: 'var(--accent-teal)' }}>{r.Diagnosis}</div>
                  </td>
                  <td style={{ maxWidth: '220px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {r.Prescription ? (
                      <div style={{ whiteSpace: 'pre-line', fontFamily: 'var(--font-mono)' }}>
                        {r.Prescription.length > 50 ? r.Prescription.substring(0, 50) + '...' : r.Prescription}
                      </div>
                    ) : '-'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="btn-icon" title="View & Print Medical Summary" onClick={() => onViewRecord(r)}>
                        <Printer size={16} className="text-primary" />
                      </button>
                      <button className="btn-icon" title="Edit Record" onClick={() => handleOpenModal(r)}>
                        <Edit3 size={16} />
                      </button>
                      <button className="btn-danger" title="Delete Record" onClick={() => handleDelete(r.RecordID)}>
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
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>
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
                      placeholder="Medication name, dosage, frequency, duration..."
                      style={{ height: '90px' }}
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Clinical & Consultation Notes</label>
                    <textarea 
                      className="form-control" 
                      value={formData.Notes}
                      onChange={e => setFormData({ ...formData, Notes: e.target.value })}
                      placeholder="Physician observations, vital signs, lab recommendations..."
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
    </div>
  );
}
