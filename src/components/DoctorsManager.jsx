import React, { useState, useEffect } from 'react';
import { Stethoscope, Search, UserPlus, Edit3, Trash2, Phone, Mail, FileText, X, AlertTriangle } from 'lucide-react';
import { apiUrl } from '../api';

export default function DoctorsManager({ currentUser, showToast }) {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [viewDoctorDetails, setViewDoctorDetails] = useState(null);
  const [deleteConfirmDoc, setDeleteConfirmDoc] = useState(null);

  const [formData, setFormData] = useState({
    FullName: '',
    Specialty: 'Cardiology',
    PhoneNumber: '',
    Email: ''
  });

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await fetch(apiUrl(`/api/doctors?search=${encodeURIComponent(search)}`));
      const data = await res.json();
      setDoctors(data);
    } catch (err) {
      if (showToast) showToast('error', 'Failed to fetch doctors list', 'Fetch Error');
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
      const res = await fetch(apiUrl(`/api/doctors/${doctor.DoctorID}`));
      const data = await res.json();
      setViewDoctorDetails(data);
    } catch (err) {
      if (showToast) showToast('error', 'Failed to load physician consultation history', 'Fetch Error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = editingDoctor ? `/api/doctors/${editingDoctor.DoctorID}` : '/api/doctors';
      const method = editingDoctor ? 'PUT' : 'POST';

      const res = await fetch(apiUrl(endpoint), {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        if (showToast) {
          showToast(
            'success', 
            editingDoctor ? `Doctor ${formData.FullName} updated successfully` : `Physician ${formData.FullName} added to roster`,
            'Physician Saved'
          );
        }
        handleCloseModal();
        fetchDoctors();
      } else {
        const err = await res.json();
        if (showToast) showToast('error', err.error || 'Failed to save doctor', 'Save Error');
      }
    } catch (err) {
      if (showToast) showToast('error', 'Failed to save doctor record', 'Network Error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirmDoc) return;
    try {
      const res = await fetch(apiUrl(`/api/doctors/${deleteConfirmDoc.DoctorID}`), { method: 'DELETE' });
      if (res.ok) {
        if (showToast) {
          showToast('success', `Physician "${deleteConfirmDoc.FullName}" removed from active roster.`, 'Doctor Removed');
        }
        setDeleteConfirmDoc(null);
        fetchDoctors();
      } else {
        const err = await res.json();
        if (showToast) showToast('error', err.error || 'Failed to delete doctor', 'Delete Error');
      }
    } catch (err) {
      if (showToast) showToast('error', 'Failed to delete doctor', 'Network Error');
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
        {currentUser?.Role === 'Admin' && (
          <button className="btn-primary" onClick={() => handleOpenModal()}>
            <UserPlus size={18} /> Add New Doctor
          </button>
        )}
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
                <td colSpan="6" style={{ textAlign: 'center', padding: '2.5rem' }}>Loading doctors roster...</td>
              </tr>
            ) : doctors.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                  No doctors found matching your search. Click "Add New Doctor" to register a physician.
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
                      <button className="btn-icon" title="View Assigned Patients & Consultations" onClick={() => handleViewDetails(d)}>
                        <FileText size={16} className="text-primary" />
                      </button>
                      {currentUser?.Role === 'Admin' && (
                        <>
                          <button className="btn-icon" title="Edit Doctor" onClick={() => handleOpenModal(d)}>
                            <Edit3 size={16} />
                          </button>
                          <button className="btn-danger" title="Delete Doctor" onClick={() => setDeleteConfirmDoc(d)}>
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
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
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800' }}>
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
                  {editingDoctor ? 'Update Doctor Record' : 'Save Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Doctor Details & Consultations Modal */}
      {viewDoctorDetails && (
        <div className="modal-overlay" onClick={() => setViewDoctorDetails(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '800' }}>{viewDoctorDetails.FullName}</h2>
                <span className="badge badge-purple" style={{ marginTop: '0.25rem' }}>{viewDoctorDetails.Specialty}</span>
              </div>
              <button className="btn-icon" onClick={() => setViewDoctorDetails(null)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem', background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                <div><strong>Phone:</strong> <span style={{ color: 'var(--text-muted)' }}>{viewDoctorDetails.PhoneNumber || 'N/A'}</span></div>
                <div><strong>Email:</strong> <span style={{ color: 'var(--text-muted)' }}>{viewDoctorDetails.Email || 'N/A'}</span></div>
              </div>

              <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <FileText size={16} className="text-primary" />
                Assigned Clinical Consultations ({viewDoctorDetails.medicalRecords?.length || 0})
              </h3>
              {viewDoctorDetails.medicalRecords && viewDoctorDetails.medicalRecords.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '300px', overflowY: 'auto' }}>
                  {viewDoctorDetails.medicalRecords.map(rec => (
                    <div key={rec.RecordID} style={{ background: 'var(--bg-input)', padding: '0.875rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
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
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '1.5rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)' }}>
                  No medical records currently assigned to this physician.
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setViewDoctorDetails(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmDoc && (
        <div className="modal-overlay" onClick={() => setDeleteConfirmDoc(null)}>
          <div className="modal-card" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-rose)' }}>
                <AlertTriangle size={22} />
                <h3 style={{ fontSize: '1.15rem', fontWeight: '800' }}>Confirm Deletion</h3>
              </div>
              <button className="btn-icon" onClick={() => setDeleteConfirmDoc(null)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-main)', marginBottom: '0.75rem' }}>
                Are you sure you want to remove <strong>"{deleteConfirmDoc.FullName}"</strong> from the doctors roster?
              </p>
              <div style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.3)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                ℹ️ Note: Existing medical visit records will retain historical notes with DoctorID set to NULL.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setDeleteConfirmDoc(null)}>Cancel</button>
              <button className="btn-danger" onClick={confirmDelete} style={{ padding: '0.65rem 1.1rem' }}>
                <Trash2 size={16} /> Yes, Delete Doctor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
