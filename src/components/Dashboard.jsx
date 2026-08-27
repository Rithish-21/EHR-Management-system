import React from 'react';
import { Users, Stethoscope, FileText, Activity, Calendar, ArrowRight, UserPlus, FilePlus, HeartPulse, Sparkles } from 'lucide-react';

export default function Dashboard({ stats, onNavigate, onViewRecord }) {
  if (!stats) return <div className="empty-state">Loading dashboard analytics...</div>;

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">
            <Activity className="text-primary" size={28} />
            Clinical Overview & Operations
          </h1>
          <p className="section-subtitle">Real-time statistics & relational encounter analytics from the EHR database</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn-secondary" onClick={() => onNavigate('patients')}>
            <UserPlus size={16} /> Manage Patients
          </button>
          <button className="btn-primary" onClick={() => onNavigate('records')}>
            <FilePlus size={16} /> New Visit Record
          </button>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card" onClick={() => onNavigate('patients')} style={{ cursor: 'pointer' }}>
          <div className="stat-icon primary">
            <Users size={28} />
          </div>
          <div className="stat-info">
            <div className="value">{stats.patients}</div>
            <div className="label">Registered Patients</div>
          </div>
        </div>

        <div className="stat-card" onClick={() => onNavigate('doctors')} style={{ cursor: 'pointer' }}>
          <div className="stat-icon emerald">
            <Stethoscope size={28} />
          </div>
          <div className="stat-info">
            <div className="value">{stats.doctors}</div>
            <div className="label">Active Medical Specialists</div>
          </div>
        </div>

        <div className="stat-card" onClick={() => onNavigate('records')} style={{ cursor: 'pointer' }}>
          <div className="stat-icon purple">
            <FileText size={28} />
          </div>
          <div className="stat-info">
            <div className="value">{stats.records}</div>
            <div className="label">Documented Clinical Encounters</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Recent Medical Visits Timeline */}
        <div className="table-container" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={18} style={{ color: 'var(--primary)' }} />
              Recent Patient Visits
            </h2>
            <button className="nav-button" onClick={() => onNavigate('records')} style={{ fontSize: '0.8rem' }}>
              View All Encounters <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {stats.recentRecords && stats.recentRecords.length > 0 ? (
              stats.recentRecords.map(rec => (
                <div 
                  key={rec.RecordID} 
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onClick={() => onViewRecord(rec)}
                  title="Click to view & print official summary"
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', alignItems: 'center' }}>
                    <span style={{ fontWeight: '800', color: 'var(--text-main)', fontSize: '0.95rem' }}>
                      {rec.PatientName || 'Unknown Patient'}
                    </span>
                    <span className="badge badge-blue">{rec.VisitDate}</span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                    <strong>Attending:</strong> {rec.DoctorName ? `${rec.DoctorName} (${rec.DoctorSpecialty || 'General'})` : 'Unassigned'}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--accent-teal)', fontWeight: '600' }}>
                    Dx: {rec.Diagnosis}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '2rem' }}>
                No recent clinical records found.
              </div>
            )}
          </div>
        </div>

        {/* Specialty & Demographics Breakdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Doctor Specialty Breakdown */}
          <div className="table-container" style={{ padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '800', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Stethoscope size={18} style={{ color: 'var(--accent-purple)' }} />
              Physician Specialties Distribution
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {stats.specialtyDistribution && stats.specialtyDistribution.map(item => (
                <div key={item.Specialty} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-main)', fontWeight: '600' }}>{item.Specialty}</span>
                  <span className="badge badge-purple">{item.count} Physicians</span>
                </div>
              ))}
            </div>
          </div>

          {/* Patient Gender Breakdown */}
          <div className="table-container" style={{ padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '800', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Users size={18} style={{ color: 'var(--accent-teal)' }} />
              Patient Demographics (Gender)
            </h2>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {stats.genderDistribution && stats.genderDistribution.map(item => {
                const badgeClass = item.Gender === 'Male' ? 'badge-blue' : item.Gender === 'Female' ? 'badge-pink' : 'badge-amber';
                return (
                  <div key={item.Gender} style={{ flex: 1, background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '1.35rem', fontWeight: '800', letterSpacing: '-0.02em' }}>{item.count}</div>
                    <span className={`badge ${badgeClass}`} style={{ marginTop: '0.35rem' }}>{item.Gender}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
