import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Users, 
  Stethoscope, 
  FileText, 
  FileSpreadsheet, 
  ShieldCheck, 
  LogOut, 
  Lock, 
  Settings as SettingsIcon,
  Home,
  UserCheck
} from 'lucide-react';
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
import LandingPage from './components/LandingPage';
import ToastNotification from './components/ToastNotification';
import { apiUrl } from './api';

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('landing');
  const [stats, setStats] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [patientHistoryFilter, setPatientHistoryFilter] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Toast notification helper
  const showToast = (type, message, title = null) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, type, message, title }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(apiUrl('/api/stats'));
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
    showToast('success', `Welcome back, ${loggedInUser.Name}!`, 'Authenticated');
    if (loggedInUser.Role === 'Patient') {
      setActiveTab('portal');
    } else {
      setActiveTab('dashboard');
    }
  };

  const handleQuickDemoLogin = async (demoEmail, demoPass) => {
    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: demoPass })
      });
      let data = {};
      try {
        data = await res.json();
      } catch (jsonErr) {
        data = { error: `Server returned status ${res.status}` };
      }
      if (res.ok && data.user) {
        handleLoginSuccess(data.user);
      } else {
        showToast('error', data.error || 'Quick demo login failed', 'Login Error');
      }
    } catch (err) {
      showToast('error', 'Could not reach backend server. Please verify the server is running on port 3000.', 'Connection Error');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab('landing');
    showToast('info', 'You have been signed out safely.', 'Signed Out');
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-container">
      {/* 3D Animated Background Canvas */}
      <Background3D />

      {/* Global Toast Notifications */}
      <ToastNotification toasts={toasts} onDismiss={dismissToast} />

      {/* Top Navbar */}
      <header className="top-navbar">
        <div 
          className="brand-container" 
          onClick={() => handleNavigate(user ? (user.Role === 'Patient' ? 'portal' : 'dashboard') : 'landing')} 
        >
          <div className="brand-logo">
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="brand-title">EHR System</div>
            <div className="brand-subtitle">Electronic Health Record Management</div>
          </div>
        </div>

        {/* Navigation Tabs based on Role */}
        <nav className="nav-links">
          {!user ? (
            <>
              <button 
                className={`nav-button ${activeTab === 'landing' ? 'active' : ''}`}
                onClick={() => handleNavigate('landing')}
              >
                <Home size={16} /> Home
              </button>

              <button 
                className="nav-button"
                onClick={() => {
                  handleNavigate('landing');
                  setTimeout(() => {
                    const el = document.getElementById('features');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
              >
                <Activity size={16} /> Clinical Features
              </button>

              <button 
                className="nav-button"
                onClick={() => handleQuickDemoLogin('admin@ehr.com', 'admin123')}
              >
                <UserCheck size={16} /> Admin Demo
              </button>
            </>
          ) : user.Role === 'Admin' ? (
            <>
              <button 
                className={`nav-button ${activeTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => handleNavigate('dashboard')}
              >
                <Activity size={16} /> Dashboard
              </button>

              <button 
                className={`nav-button ${activeTab === 'patients' ? 'active' : ''}`}
                onClick={() => handleNavigate('patients')}
              >
                <Users size={16} /> Patients
              </button>

              <button 
                className={`nav-button ${activeTab === 'doctors' ? 'active' : ''}`}
                onClick={() => handleNavigate('doctors')}
              >
                <Stethoscope size={16} /> Doctors
              </button>

              <button 
                className={`nav-button ${activeTab === 'records' ? 'active' : ''}`}
                onClick={() => handleNavigate('records')}
              >
                <FileText size={16} /> Medical Visits
              </button>

              <button 
                className={`nav-button ${activeTab === 'all-records' ? 'active' : ''}`}
                onClick={() => handleNavigate('all-records')}
              >
                <FileSpreadsheet size={16} /> SQL Console
              </button>

              <button 
                className={`nav-button ${activeTab === 'settings' ? 'active' : ''}`}
                onClick={() => handleNavigate('settings')}
              >
                <SettingsIcon size={16} /> Settings
              </button>

              <button 
                className={`nav-button ${activeTab === 'landing' ? 'active' : ''}`}
                onClick={() => handleNavigate('landing')}
                title="View Public Landing Page"
              >
                <Home size={16} /> Landing
              </button>
            </>
          ) : user.Role === 'Patient' ? (
            <>
              <button 
                className={`nav-button ${activeTab === 'portal' ? 'active' : ''}`}
                onClick={() => handleNavigate('portal')}
              >
                <FileText size={16} /> My Health Records
              </button>

              <button 
                className={`nav-button ${activeTab === 'doctors' ? 'active' : ''}`}
                onClick={() => handleNavigate('doctors')}
              >
                <Stethoscope size={16} /> Hospital Doctors
              </button>

              <button 
                className={`nav-button ${activeTab === 'settings' ? 'active' : ''}`}
                onClick={() => handleNavigate('settings')}
              >
                <SettingsIcon size={16} /> Settings
              </button>

              <button 
                className={`nav-button ${activeTab === 'landing' ? 'active' : ''}`}
                onClick={() => handleNavigate('landing')}
                title="View Public Landing Page"
              >
                <Home size={16} /> Landing
              </button>
            </>
          ) : null}
        </nav>

        {/* User Role Badge & Auth Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--bg-input)', padding: '0.35rem 0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '700' }}>{user.Name}</span>
                <span className={user.Role === 'Admin' ? 'badge badge-purple' : 'badge badge-blue'} style={{ fontSize: '0.7rem', padding: '0.05rem 0.35rem', width: 'fit-content' }}>
                  {user.Role} Mode
                </span>
              </div>
              <button className="btn-icon" title="Sign Out / Switch Account" onClick={handleLogout}>
                <LogOut size={16} className="text-primary" />
              </button>
            </div>
          ) : (
            <button className="btn-primary" onClick={() => setShowLoginModal(true)}>
              <Lock size={15} /> Sign In / Register
            </button>
          )}
        </div>
      </header>

      {/* Main Content Body */}
      <main className={activeTab === 'landing' ? '' : 'main-content'}>
        {activeTab === 'landing' && (
          <LandingPage 
            onOpenLogin={() => setShowLoginModal(true)}
            onQuickDemoLogin={handleQuickDemoLogin}
            onNavigateApp={handleNavigate}
          />
        )}

        {user && activeTab !== 'landing' && (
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
                showToast={showToast}
              />
            )}

            {activeTab === 'doctors' && (
              <DoctorsManager 
                currentUser={user}
                showToast={showToast}
              />
            )}

            {user.Role === 'Admin' && activeTab === 'records' && (
              <MedicalRecordsManager 
                onViewRecord={(rec) => setSelectedRecord(rec)}
                selectedPatientFilter={patientHistoryFilter}
                showToast={showToast}
              />
            )}

            {user.Role === 'Patient' && activeTab === 'portal' && (
              <PatientPortal 
                user={user}
                onViewRecord={(rec) => setSelectedRecord(rec)}
                showToast={showToast}
              />
            )}

            {user.Role === 'Admin' && activeTab === 'all-records' && (
              <PatientRecords 
                currentUser={user} 
                showToast={showToast}
              />
            )}

            {activeTab === 'settings' && (
              <Settings 
                user={user} 
                onProfileUpdate={(updatedUser) => setUser(updatedUser)} 
                showToast={showToast}
              />
            )}
          </>
        )}
      </main>

      {/* Login & Registration Modal */}
      {showLoginModal && (
        <LoginModal 
          onLoginSuccess={handleLoginSuccess} 
          onClose={() => setShowLoginModal(false)}
        />
      )}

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
