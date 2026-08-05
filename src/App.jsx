import React, { useState, useEffect } from 'react';
import { Activity, Users, Stethoscope, FileText, FileSpreadsheet, ShieldCheck, LogOut, Lock, Settings as SettingsIcon } from 'lucide-react';
import Dashboard from './components/Dashboard';
import PatientsManager from './components/PatientsManager';
import DoctorsManager from './components/DoctorsManager';
import MedicalRecordsManager from './components/MedicalRecordsManager';
import PatientRecords from './components/PatientRecords';
import PatientPortal from './components/PatientPortal';
import RecordDetailModal from './components/RecordDetailModal';
import LoginModal from './components/LoginModal';
import Background3D from './components/Background3D';
import Settings from './components/Settings';

export default function App() {
  const [user, setUser] = useState(null);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [patientHistoryFilter, setPatientHistoryFilter] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [activeTab, user]);

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    setShowLoginModal(false);
    if (loggedInUser.Role === 'Patient') {
      setActiveTab('portal');
    } else {
      setActiveTab('dashboard');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setShowLoginModal(true);
  };

  const handleViewPatientHistory = (patient) => {
    setPatientHistoryFilter(patient);
    setActiveTab('records');
  };

  const handleNavigate = (tab) => {
    if (tab !== 'records') {
      setPatientHistoryFilter(null);
    }
    setActiveTab(tab);
  };

  return (
    <div className="app-container">
      {/* 3D Animated Background Canvas */}
      <Background3D />

      {/* Top Navbar */}
      <header className="top-navbar">
        <div className="brand-container" onClick={() => handleNavigate(user?.Role === 'Patient' ? 'portal' : 'dashboard')} style={{ cursor: 'pointer' }}>
          <div className="brand-logo">
            <ShieldCheck size={26} />
          </div>
          <div>
            <div className="brand-title">EHR System</div>
            <div className="brand-subtitle">Electronic Health Record Management</div>
          </div>
        </div>

        {/* Navigation Tabs based on Role */}
        {user && (
          <nav className="nav-links">
            {user.Role === 'Admin' ? (
              <>
                <button 
                  className={`nav-button ${activeTab === 'dashboard' ? 'active' : ''}`}
                  onClick={() => handleNavigate('dashboard')}
                >
                  <Activity size={18} /> Dashboard
                </button>

                <button 
                  className={`nav-button ${activeTab === 'patients' ? 'active' : ''}`}
                  onClick={() => handleNavigate('patients')}
                >
                  <Users size={18} /> Patients
                </button>

                <button 
                  className={`nav-button ${activeTab === 'doctors' ? 'active' : ''}`}
                  onClick={() => handleNavigate('doctors')}
                >
                  <Stethoscope size={18} /> Doctors
                </button>

                <button 
                  className={`nav-button ${activeTab === 'records' ? 'active' : ''}`}
                  onClick={() => handleNavigate('records')}
                >
                  <FileText size={18} /> Medical Visits
                </button>

                <button 
                  className={`nav-button ${activeTab === 'all-records' ? 'active' : ''}`}
                  onClick={() => handleNavigate('all-records')}
                >
                  <FileSpreadsheet size={18} /> Records
                </button>

                <button 
                  className={`nav-button ${activeTab === 'settings' ? 'active' : ''}`}
                  onClick={() => handleNavigate('settings')}
                >
                  <SettingsIcon size={18} /> Settings
                </button>
              </>
            ) : user.Role === 'Patient' ? (
              <>
                <button 
                  className={`nav-button ${activeTab === 'portal' ? 'active' : ''}`}
                  onClick={() => handleNavigate('portal')}
                >
                  <FileText size={18} /> My Records
                </button>

                <button 
                  className={`nav-button ${activeTab === 'doctors' ? 'active' : ''}`}
                  onClick={() => handleNavigate('doctors')}
                >
                  <Stethoscope size={18} /> Attending Doctors
                </button>

                <button 
                  className={`nav-button ${activeTab === 'settings' ? 'active' : ''}`}
                  onClick={() => handleNavigate('settings')}
                >
                  <SettingsIcon size={18} /> Settings
                </button>
              </>
            ) : null}
          </nav>
        )}

        {/* User Role Badge & Auth Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--bg-input)', padding: '0.4rem 0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: '700', fontFamily: "'Times New Roman', Times, serif" }}>{user.Name}</span>
                <span className={user.Role === 'Admin' ? 'badge badge-purple' : 'badge badge-blue'} style={{ fontSize: '0.75rem', padding: '0.1rem 0.4rem', width: 'fit-content' }}>
                  {user.Role} Mode
                </span>
              </div>
              <button className="btn-icon" title="Switch Account / Sign Out" onClick={handleLogout}>
                <LogOut size={16} className="text-primary" />
              </button>
            </div>
          ) : (
            <button className="btn-primary" onClick={() => setShowLoginModal(true)}>
              <Lock size={16} /> Sign In / Register
            </button>
          )}
        </div>
      </header>

      {/* Main Content Body */}
      <main className="main-content">
        {!user || showLoginModal ? (
          <LoginModal onLoginSuccess={handleLoginSuccess} />
        ) : (
          <>
            {user.Role === 'Admin' && activeTab === 'dashboard' && (
              <Dashboard 
                stats={stats} 
                onNavigate={handleNavigate} 
                onViewRecord={(rec) => setSelectedRecord(rec)} 
              />
            )}

            {user.Role === 'Admin' && activeTab === 'patients' && (
              <PatientsManager 
                onViewHistory={handleViewPatientHistory} 
              />
            )}

            {activeTab === 'doctors' && (
              <DoctorsManager />
            )}

            {user.Role === 'Admin' && activeTab === 'records' && (
              <MedicalRecordsManager 
                onViewRecord={(rec) => setSelectedRecord(rec)}
                selectedPatientFilter={patientHistoryFilter}
              />
            )}

            {user.Role === 'Patient' && activeTab === 'portal' && (
              <PatientPortal 
                user={user}
                onViewRecord={(rec) => setSelectedRecord(rec)}
              />
            )}

            {user.Role === 'Admin' && activeTab === 'all-records' && (
              <PatientRecords currentUser={user} />
            )}

            {activeTab === 'settings' && (
              <Settings 
                user={user} 
                onProfileUpdate={(updatedUser) => setUser(updatedUser)} 
              />
            )}
          </>
        )}
      </main>

      {/* Prescription / Medical Record Summary Modal */}
      {selectedRecord && (
        <RecordDetailModal 
          record={selectedRecord} 
          onClose={() => setSelectedRecord(null)} 
        />
      )}
    </div>
  );
}
