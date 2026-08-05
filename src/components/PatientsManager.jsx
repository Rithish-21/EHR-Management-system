import React, { useState, useEffect } from 'react';
import { Users, Search, UserPlus, Edit3, Trash2, FileText, Phone, Mail, MapPin, Calendar, X } from 'lucide-react';

export default function PatientsManager({ onViewHistory }) {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  
  const [formData, setFormData] = useState({
    FullName: '',
    DateOfBirth: '',
    Gender: 'Male',
    PhoneNumber: '',
    Email: '',
    Address: ''
  });

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/patients?search=${encodeURIComponent(search)}`);
      const data = await res.json();
      setPatients(data);
    } catch (err) {
      console.error('Failed to fetch patients', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [search]);

  const handleOpenModal = (patient = null) => {
    if (patient) {
      setEditingPatient(patient);
      setFormData({
        FullName: patient.FullName,
        DateOfBirth: patient.DateOfBirth,
        Gender: patient.Gender,
        PhoneNumber: patient.PhoneNumber || '',
        Email: patient.Email || '',
        Address: patient.Address || ''
      });
    } else {
      setEditingPatient(null);
      setFormData({
        FullName: '',
        DateOfBirth: '',
        Gender: 'Male',
        PhoneNumber: '',
        Email: '',
        Address: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingPatient(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingPatient ? `/api/patients/${editingPatient.PatientID}` : '/api/patients';
      const method = editingPatient ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        handleCloseModal();
        fetchPatients();
      } else {
        const err = await res.json();
        alert('Error: ' + err.error);
      }
    } catch (err) {
      alert('Failed to save patient record');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete patient "${name}"? Warning: All associated medical records will be deleted automatically (CASCADE).`)) {
      try {
        const res = await fetch(`/api/patients/${id}`, { method: 'DELETE' });
        if (res.ok) {
          fetchPatients();
        } else {
          const err = await res.json();
          alert('Error: ' + err.error);
        }
      } catch (err) {
        alert('Failed to delete patient');
      }
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">
            <Users className="text-primary" size={28} />
            Patient Directory
          </h1>
          <p className="section-subtitle">Manage patient demographic records and view medical histories</p>
        </div>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          <UserPlus size={18} /> Register New Patient
        </button>
      </div>

      <div className="controls-bar">
        <div className="search-box">
          <Search size={18} />
          <input 
            type="text" 
            placeholder="Search patients by name, email, phone, address..." 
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
              <th>Full Name</th>
              <th>DOB & Gender</th>
              <th>Contact Details</th>
              <th>Address</th>
              <th>Registration Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>Loading patient database...</td>
              </tr>
            ) : patients.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No patients found. Click "Register New Patient" to add one.
                </td>
              </tr>
            ) : (
              patients.map(p => {
                const genderBadge = p.Gender === 'Male' ? 'badge-blue' : p.Gender === 'Female' ? 'badge-pink' : 'badge-amber';
                return (
                  <tr key={p.PatientID}>
                    <td>
                      <span className="badge badge-blue">#{p.PatientID}</span>
                    </td>
                    <td style={{ fontWeight: '700' }}>{p.FullName}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        <span style={{ fontSize: '0.85rem' }}>{p.DateOfBirth}</span>
                        <span className={`badge ${genderBadge}`} style={{ width: 'fit-content' }}>{p.Gender}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {p.PhoneNumber && <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Phone size={12} /> {p.PhoneNumber}</span>}
                        {p.Email && <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Mail size={12} /> {p.Email}</span>}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {p.Address ? <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><MapPin size={12} /> {p.Address}</span> : '-'}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                      {p.RegistrationDate ? p.RegistrationDate.split(' ')[0] : '-'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button className="btn-icon" title="View Patient History" onClick={() => onViewHistory(p)}>
                          <FileText size={16} className="text-primary" />
                        </button>
                        <button className="btn-icon" title="Edit Patient" onClick={() => handleOpenModal(p)}>
                          <Edit3 size={16} />
                        </button>
                        <button className="btn-danger" title="Delete Patient" onClick={() => handleDelete(p.PatientID, p.FullName)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Patient Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>
                {editingPatient ? `Edit Patient Record (#${editingPatient.PatientID})` : 'Register New Patient'}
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
                      placeholder="e.g. John Doe"
                    />
                  </div>

                  <div className="form-group">
                    <label>Date of Birth *</label>
                    <input 
                      type="date" 
                      className="form-control" 
                      required 
                      value={formData.DateOfBirth}
                      onChange={e => setFormData({ ...formData, DateOfBirth: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Gender *</label>
                    <select 
                      className="form-control" 
                      value={formData.Gender}
                      onChange={e => setFormData({ ...formData, Gender: e.target.value })}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Phone Number</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={formData.PhoneNumber}
                      onChange={e => setFormData({ ...formData, PhoneNumber: e.target.value })}
                      placeholder="e.g. 555-0123"
                    />
                  </div>

                  <div className="form-group">
                    <label>Email Address</label>
                    <input 
                      type="email" 
                      className="form-control" 
                      value={formData.Email}
                      onChange={e => setFormData({ ...formData, Email: e.target.value })}
                      placeholder="e.g. john.doe@example.com"
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Residential Address</label>
                    <textarea 
                      className="form-control" 
                      value={formData.Address}
                      onChange={e => setFormData({ ...formData, Address: e.target.value })}
                      placeholder="Full residential address..."
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={handleCloseModal}>Cancel</button>
                <button type="submit" className="btn-primary">
                  {editingPatient ? 'Update Patient' : 'Save Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
