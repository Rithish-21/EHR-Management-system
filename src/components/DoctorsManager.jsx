import React, { useState, useEffect } from 'react';
import { Stethoscope, Search, UserPlus, Edit3, Trash2, Phone, Mail, FileText, X } from 'lucide-react';

export default function DoctorsManager() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [viewDoctorDetails, setViewDoctorDetails] = useState(null);

  const [formData, setFormData] = useState({
    FullName: '',
    Specialty: 'Cardiology',
    PhoneNumber: '',
    Email: ''
  });

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/doctors?search=${encodeURIComponent(search)}`);
      const data = await res.json();
      setDoctors(data);
    } catch (err) {
      console.error('Failed to fetch doctors', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [search]);

  const handleOpenModal = (doctor = null) => {
    if (doctor) {
      setEditingDoctor(doctor);
      setFormData({
        FullName: doctor.FullName,
        Specialty: doctor.Specialty,
        PhoneNumber: doctor.PhoneNumber || '',
        Email: doctor.Email || ''
      });
    } else {
      setEditingDoctor(null);
      setFormData({
        FullName: '',
        Specialty: 'Cardiology',
        PhoneNumber: '',
        Email: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingDoctor(null);
  };

  const handleViewDetails = async (doctor) => {
    try {
      const res = await fetch(`/api/doctors/${doctor.DoctorID}`);
      const data = await res.json();
      setViewDoctorDetails(data);
    } catch (err) {
      alert('Failed to load doctor details');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingDoctor ? `/api/doctors/${editingDoctor.DoctorID}` : '/api/doctors';
      const method = editingDoctor ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        handleCloseModal();
        fetchDoctors();
      } else {
        const err = await res.json();
        alert('Error: ' + err.error);
      }
    } catch (err) {
      alert('Failed to save doctor details');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete doctor "${name}"? Existing medical records will retain historical data with DoctorID set to NULL.`)) {
      try {
        const res = await fetch(`/api/doctors/${id}`, { method: 'DELETE' });
        if (res.ok) {
          fetchDoctors();
        } else {
          const err = await res.json();
          alert('Error: ' + err.error);
        }
      } catch (err) {
        alert('Failed to delete doctor');
      }
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">
            <Stethoscope className="text-primary" size={28} />
            Physician & Specialist Roster
          </h1>
          <p className="section-subtitle">Manage attending doctors and view associated medical consultations</p>
        </div>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          <UserPlus size={18} /> Add New Doctor
        </button>
      </div>

      <div className="controls-bar">
        <div className="search-box">
          <Search size={18} />
          <input 
            type="text" 
            placeholder="Search doctors by name, specialty, email..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Doctor Name</th>
              <th>Specialty</th>
              <th>Phone Number</th>
              <th>Email Address</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>Loading doctors roster...</td>
              </tr>
            ) : doctors.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No doctors found. Click "Add New Doctor" to register a physician.
                </td>
              </tr>
            ) : (
              doctors.map(d => (
                <tr key={d.DoctorID}>
                  <td>
                    <span className="badge badge-emerald">#{d.DoctorID}</span>
                  </td>
                  <td style={{ fontWeight: '700' }}>{d.FullName}</td>
                  <td>
                    <span className="badge badge-purple">{d.Specialty}</span>
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>
                    {d.PhoneNumber ? <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Phone size={12} /> {d.PhoneNumber}</span> : '-'}
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>
                    {d.Email ? <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Mail size={12} /> {d.Email}</span> : '-'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="btn-icon" title="View Assigned Patients & Records" onClick={() => handleViewDetails(d)}>
                        <FileText size={16} className="text-primary" />
                      </button>
                      <button className="btn-icon" title="Edit Doctor" onClick={() => handleOpenModal(d)}>
                        <Edit3 size={16} />
                      </button>
                      <button className="btn-danger" title="Delete Doctor" onClick={() => handleDelete(d.DoctorID, d.FullName)}>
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

      {/* Add / Edit Doctor Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>
                {editingDoctor ? `Edit Doctor Info (#${editingDoctor.DoctorID})` : 'Register New Doctor'}
              </h2>
              <button className="btn-icon" onClick={handleCloseModal}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group full-width">
                    <label>Full Name *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      required 
                      value={formData.FullName}
                      onChange={e => setFormData({ ...formData, FullName: e.target.value })}
                      placeholder="e.g. Dr. Sarah Jenkins"
                    />
                  </div>

                  <div className="form-group">
                    <label>Specialty *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      required 
                      value={formData.Specialty}
                      onChange={e => setFormData({ ...formData, Specialty: e.target.value })}
                      placeholder="e.g. Cardiology, Neurology, Pediatrics"
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone Number</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={formData.PhoneNumber}
                      onChange={e => setFormData({ ...formData, PhoneNumber: e.target.value })}
                      placeholder="e.g. 555-0198"
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Email Address</label>
                    <input 
                      type="email" 
                      className="form-control" 
                      value={formData.Email}
                      onChange={e => setFormData({ ...formData, Email: e.target.value })}
                      placeholder="e.g. s.jenkins@ehr.com"
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={handleCloseModal}>Cancel</button>
                <button type="submit" className="btn-primary">
                  {editingDoctor ? 'Update Doctor' : 'Save Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Doctor Details & Consultations Modal */}
      {viewDoctorDetails && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{viewDoctorDetails.FullName}</h2>
                <span className="badge badge-purple" style={{ marginTop: '0.2rem' }}>{viewDoctorDetails.Specialty}</span>
              </div>
              <button className="btn-icon" onClick={() => setViewDoctorDetails(null)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem', background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <div><strong>Phone:</strong> {viewDoctorDetails.PhoneNumber || 'N/A'}</div>
                <div><strong>Email:</strong> {viewDoctorDetails.Email || 'N/A'}</div>
              </div>

              <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.75rem' }}>Assigned Consultations & Records</h3>
              {viewDoctorDetails.medicalRecords && viewDoctorDetails.medicalRecords.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {viewDoctorDetails.medicalRecords.map(rec => (
                    <div key={rec.RecordID} style={{ background: 'var(--bg-dark)', padding: '0.875rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                        <span style={{ fontWeight: '700', color: 'var(--text-main)' }}>Patient: {rec.PatientName || 'Unknown'}</span>
                        <span className="badge badge-blue">{rec.VisitDate}</span>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--accent-teal)' }}>
                        <strong>Diagnosis:</strong> {rec.Diagnosis}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center' }}>No medical records assigned to this physician.</div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setViewDoctorDetails(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
