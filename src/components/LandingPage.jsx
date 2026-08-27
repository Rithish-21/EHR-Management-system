import React, { useState, useEffect } from 'react';
import { 
  Activity, Users, Stethoscope, FileText, Database, ShieldCheck, 
  Lock, ArrowRight, CheckCircle2, ChevronDown, ChevronUp, UserCheck, 
  Sparkles, FileSpreadsheet, Printer, HeartPulse, Zap, Pill, Clock,
  Calendar, Phone, Mail, Award, Check, Server, Shield, Key
} from 'lucide-react';
import { apiUrl } from '../api';

export default function LandingPage({ onOpenLogin, onQuickDemoLogin }) {
  const [stats, setStats] = useState({
    patients: 4,
    doctors: 4,
    records: 3,
    specialties: 4,
    specialtyDistribution: [],
    featuredDoctors: []
  });
  const [activeFaq, setActiveFaq] = useState(0); // Open first FAQ by default
  const [selectedRoleTab, setSelectedRoleTab] = useState('admin');

  useEffect(() => {
    fetch(apiUrl('/api/public-stats'))
      .then(res => res.json())
      .then(data => {
        if (data && data.patients !== undefined) {
          setStats(data);
        }
      })
      .catch(err => {
        console.log('Using default mock stats for landing page:', err);
      });
  }, []);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const defaultDoctors = [
    { DoctorID: 1, FullName: 'Dr. Sarah Jenkins', Specialty: 'Cardiology', PhoneNumber: '555-0198', Email: 's.jenkins@ehr.com' },
    { DoctorID: 2, FullName: 'Dr. Robert Chen', Specialty: 'Neurology', PhoneNumber: '555-0245', Email: 'r.chen@ehr.com' },
    { DoctorID: 3, FullName: 'Dr. Elena Rostova', Specialty: 'Pediatrics', PhoneNumber: '555-0312', Email: 'e.rostova@ehr.com' },
    { DoctorID: 4, FullName: 'Dr. Marcus Vance', Specialty: 'Orthopedics', PhoneNumber: '555-0489', Email: 'm.vance@ehr.com' }
  ];

  const doctorsList = stats.featuredDoctors && stats.featuredDoctors.length > 0 
    ? stats.featuredDoctors 
    : defaultDoctors;

  const faqs = [
    {
      q: 'What is the Electronic Health Record (EHR) Management System?',
      a: 'It is a full-stack, enterprise-grade healthcare management portal designed to streamline patient registration, physician scheduling, clinical consultation records, diagnoses, prescription tracking, and relational SQL analytics.'
    },
    {
      q: 'How does Role-Based Access Control (RBAC) work?',
      a: 'The system distinguishes between Administrator/Physicians (who have complete oversight over patient records, doctor allocations, visit logging, and database management) and Patients (who have secure, private access to their personal medical history, prescriptions, and physician roster).'
    },
    {
      q: 'Can I export or print official medical visit summaries?',
      a: 'Yes. Every consultation record comes with a dedicated Print Summary modal optimized for formal paper output with doctor credentials, patient demographic markers, diagnosis codes, prescription instructions, and clinical notes.'
    },
    {
      q: 'Is there direct database querying for medical researchers and admins?',
      a: 'Yes. The platform includes an interactive SQL Query Console allowing clinical administrators to execute live queries, filter by medical specialty, inspect relational tables, and reset sample data at any time.'
    }
  ];

  return (
    <div className="landing-container">
      {/* ── HERO SECTION ── */}
      <section className="hero-section">
        <div className="hero-glow hero-glow-1"></div>
        <div className="hero-glow hero-glow-2"></div>

        <div className="hero-badge">
          <Sparkles size={14} className="hero-badge-icon" />
          <span>Next-Generation Healthcare Intelligence Platform</span>
        </div>

        <h1 className="hero-title">
          Modern Electronic Health Records <br />
          <span className="hero-gradient-text">Built for Speed, Security & Care</span>
        </h1>

        <p className="hero-description">
          Seamlessly manage patient demographics, physician consultations, clinical diagnoses, 
          and prescription histories in a unified, high-performance relational healthcare system.
        </p>

        {/* Hero CTA Buttons */}
        <div className="hero-actions">
          <button 
            className="btn-hero-primary" 
            onClick={() => onQuickDemoLogin('admin@ehr.com', 'admin123')}
          >
            <UserCheck size={18} />
            <span>Launch Physician / Admin Demo</span>
          </button>

          <button 
            className="btn-hero-secondary" 
            onClick={() => onQuickDemoLogin('john.doe@example.com', 'patient123')}
          >
            <Users size={18} />
            <span>Explore Patient Portal</span>
          </button>

          <button 
            className="btn-hero-outline" 
            onClick={onOpenLogin}
          >
            <Lock size={18} />
            <span>Sign In / Register</span>
          </button>
        </div>

        {/* Hero Interactive App Preview Mockup */}
        <div className="hero-mockup-container">
          <div className="mockup-header-bar">
            <div className="mockup-dots">
              <span className="dot dot-red"></span>
              <span className="dot dot-yellow"></span>
              <span className="dot dot-green"></span>
            </div>
            <div className="mockup-title">
              <ShieldCheck size={14} className="text-primary" /> EHR System • Clinical Operations Dashboard
            </div>
            <div className="mockup-badge">Live System v1.0.0</div>
          </div>

          <div className="mockup-content">
            <div className="mockup-kpis">
              <div className="mockup-kpi-card">
                <div className="mockup-kpi-icon blue"><Users size={18} /></div>
                <div>
                  <div className="mockup-kpi-val">{stats.patients || 4}+</div>
                  <div className="mockup-kpi-lbl">Active Patients</div>
                </div>
              </div>

              <div className="mockup-kpi-card">
                <div className="mockup-kpi-icon emerald"><Stethoscope size={18} /></div>
                <div>
                  <div className="mockup-kpi-val">{stats.doctors || 4}</div>
                  <div className="mockup-kpi-lbl">Attending Specialists</div>
                </div>
              </div>

              <div className="mockup-kpi-card">
                <div className="mockup-kpi-icon purple"><FileText size={18} /></div>
                <div>
                  <div className="mockup-kpi-val">{stats.records || 3}</div>
                  <div className="mockup-kpi-lbl">Clinical Encounters</div>
                </div>
              </div>

              <div className="mockup-kpi-card">
                <div className="mockup-kpi-icon teal"><HeartPulse size={18} /></div>
                <div>
                  <div className="mockup-kpi-val">100%</div>
                  <div className="mockup-kpi-lbl">Data Integrity</div>
                </div>
              </div>
            </div>

            <div className="mockup-recent-preview">
              <div className="mockup-section-heading">
                <span>Recent Clinical Consultations</span>
                <span className="badge badge-emerald">Real-time SQLite Storage</span>
              </div>
              <div className="mockup-records-list">
                <div className="mockup-record-row">
                  <div className="mockup-rec-patient">
                    <strong>John Doe</strong>
                    <span>DOB: 1985-04-12</span>
                  </div>
                  <div className="mockup-rec-doc">
                    <span>Dr. Sarah Jenkins</span>
                    <span className="badge badge-purple" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>Cardiology</span>
                  </div>
                  <div>
                    <span className="text-teal">Hypertension Stage 1</span>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Rx: Lisinopril 10mg daily</div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    2026-07-10
                  </div>
                </div>

                <div className="mockup-record-row">
                  <div className="mockup-rec-patient">
                    <strong>Jane Smith</strong>
                    <span>DOB: 1992-08-23</span>
                  </div>
                  <div className="mockup-rec-doc">
                    <span>Dr. Robert Chen</span>
                    <span className="badge badge-purple" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>Neurology</span>
                  </div>
                  <div>
                    <span className="text-teal">Migraine with Aura</span>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Rx: Sumatriptan 50mg PRN</div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    2026-07-14
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS METRIC RIBBON ── */}
      <section className="stats-ribbon-section">
        <div className="stats-ribbon-grid">
          <div className="stats-ribbon-item">
            <div className="ribbon-number">{stats.patients || 4}</div>
            <div className="ribbon-label">Registered Patients</div>
          </div>
          <div className="stats-ribbon-divider"></div>

          <div className="stats-ribbon-item">
            <div className="ribbon-number">{stats.doctors || 4}</div>
            <div className="ribbon-label">Specialist Physicians</div>
          </div>
          <div className="stats-ribbon-divider"></div>

          <div className="stats-ribbon-item">
            <div className="ribbon-number">{stats.records || 3}</div>
            <div className="ribbon-label">Documented Visits</div>
          </div>
          <div className="stats-ribbon-divider"></div>

          <div className="stats-ribbon-item">
            <div className="ribbon-number">100%</div>
            <div className="ribbon-label">Relational ACID Uptime</div>
          </div>
        </div>
      </section>

      {/* ── CORE CAPABILITIES GRID ── */}
      <section id="features" className="features-section">
        <div className="section-intro">
          <div className="section-tag">Enterprise Capabilities</div>
          <h2 className="section-main-title">Full Clinical & Operational Lifecycle</h2>
          <p className="section-desc">
            Engineered with a robust relational data model to ensure complete auditability, 
            rapid medical lookups, and seamless clinical coordination.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon-wrapper blue"><Users size={24} /></div>
            <h3 className="feature-title">Patient Demographics Directory</h3>
            <p className="feature-text">
              Comprehensive patient master records including DOB, gender, verified contact information, 
              residential addresses, and automated cascade deletion protections.
            </p>
            <ul className="feature-list">
              <li><CheckCircle2 size={14} /> Full CRUD with instant search & filter</li>
              <li><CheckCircle2 size={14} /> Unique email validation & cascade security</li>
              <li><CheckCircle2 size={14} /> Quick demographic summary drawer</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper emerald"><Stethoscope size={24} /></div>
            <h3 className="feature-title">Physician & Specialist Roster</h3>
            <p className="feature-text">
              Manage attending doctors across Cardiology, Neurology, Pediatrics, and Orthopedics. 
              Track department allocations and historical consultations.
            </p>
            <ul className="feature-list">
              <li><CheckCircle2 size={14} /> Specialty grouping and doctor profiles</li>
              <li><CheckCircle2 size={14} /> SET NULL foreign key safety on deletion</li>
              <li><CheckCircle2 size={14} /> Direct consultation lookup per specialist</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper purple"><FileText size={24} /></div>
            <h3 className="feature-title">Clinical Encounters & Rx Engine</h3>
            <p className="feature-text">
              Log clinical visits linking patients to attending doctors. Record comprehensive diagnoses, 
              medication dosages (Rx), frequency, duration, and clinical notes.
            </p>
            <ul className="feature-list">
              <li><CheckCircle2 size={14} /> Detailed medication and dosage formatting</li>
              <li><CheckCircle2 size={14} /> Formatted consultation summaries for print</li>
              <li><CheckCircle2 size={14} /> Filterable history by patient or specialty</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper teal"><FileSpreadsheet size={24} /></div>
            <h3 className="feature-title">SQL Analytics & Data Inspector</h3>
            <p className="feature-text">
              Built-in SQL editor empowering administrators to run real-time queries, analyze patient distributions, 
              and inspect the relational database schema with 1-click query presets.
            </p>
            <ul className="feature-list">
              <li><CheckCircle2 size={14} /> Support for JOINs, aggregations & subqueries</li>
              <li><CheckCircle2 size={14} /> One-click database reset and seed reload</li>
              <li><CheckCircle2 size={14} /> Downloadable MySQL schema script</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper amber"><Printer size={24} /></div>
            <h3 className="feature-title">Print-Ready Clinical Summaries</h3>
            <p className="feature-text">
              Generate standardized, pristine paper documents with medical clinic headers, doctor signatures, 
              patient identifiers, and verified diagnosis badges for pharmacies and insurance.
            </p>
            <ul className="feature-list">
              <li><CheckCircle2 size={14} /> Clean @media print layout optimization</li>
              <li><CheckCircle2 size={14} /> Patient verification identifiers & timestamping</li>
              <li><CheckCircle2 size={14} /> Formatted prescription medication block</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper rose"><Lock size={24} /></div>
            <h3 className="feature-title">Role-Based Security & Privacy</h3>
            <p className="feature-text">
              Granular isolation between clinical administration and individual patient accounts. 
              Patients only view their own encounters, while staff manage healthcare operations.
            </p>
            <ul className="feature-list">
              <li><CheckCircle2 size={14} /> Secure session token management</li>
              <li><CheckCircle2 size={14} /> Password encryption & update controls</li>
              <li><CheckCircle2 size={14} /> Foreign key constraints with ACID guarantees</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── LIVE CLINICAL TELEMETRY & ICU VITALS PANEL ── */}
      <section className="telemetry-section" style={{ maxWidth: '1150px', margin: '0 auto', padding: '0.75rem 1rem 1.5rem 1rem' }}>
        <div className="telemetry-card" style={{ 
          background: 'rgba(8, 14, 30, 0.94)', 
          border: '1px solid rgba(0, 240, 255, 0.35)', 
          borderRadius: 'var(--radius-xl)', 
          padding: '1.25rem',
          boxShadow: '0 15px 45px rgba(0, 0, 0, 0.8), 0 0 25px rgba(0, 240, 255, 0.15)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.65rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div className="telemetry-pulse-dot" style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#00f0ff', boxShadow: '0 0 10px #00f0ff' }}></div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '800', letterSpacing: '-0.01em', margin: 0 }}>
                Live Clinical Telemetry & Patient Vitals Stream
              </h3>
              <span className="badge badge-teal" style={{ fontSize: '0.68rem' }}>ICU Bed #04 Active</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.775rem', color: 'var(--text-muted)' }}>
              <Clock size={13} className="text-primary" />
              <span>Real-time Waveform Sync (Lead II • 25 mm/s)</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem', marginBottom: '1rem' }}>
            <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: 'var(--radius-sm)', background: 'rgba(244, 63, 94, 0.15)', color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <HeartPulse size={20} />
              </div>
              <div>
                <div style={{ fontSize: '1.35rem', fontWeight: '800', color: '#fff', lineHeight: 1.1 }}>72 <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>BPM</span></div>
                <div style={{ fontSize: '0.725rem', color: '#34d399', fontWeight: '700' }}>Normal Sinus Rhythm</div>
              </div>
            </div>

            <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: 'var(--radius-sm)', background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Activity size={20} />
              </div>
              <div>
                <div style={{ fontSize: '1.35rem', fontWeight: '800', color: '#fff', lineHeight: 1.1 }}>99% <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>SpO2</span></div>
                <div style={{ fontSize: '0.725rem', color: '#38bdf8', fontWeight: '700' }}>Arterial Oxygenation</div>
              </div>
            </div>

            <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: 'var(--radius-sm)', background: 'rgba(139, 92, 246, 0.15)', color: 'var(--accent-purple)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap size={20} />
              </div>
              <div>
                <div style={{ fontSize: '1.35rem', fontWeight: '800', color: '#fff', lineHeight: 1.1 }}>120/80 <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>mmHg</span></div>
                <div style={{ fontSize: '0.725rem', color: '#c084fc', fontWeight: '700' }}>Normotensive NIBP</div>
              </div>
            </div>

            <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: 'var(--radius-sm)', background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Pill size={20} />
              </div>
              <div>
                <div style={{ fontSize: '1.35rem', fontWeight: '800', color: '#fff', lineHeight: 1.1 }}>98.6°F <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>37°C</span></div>
                <div style={{ fontSize: '0.725rem', color: '#34d399', fontWeight: '700' }}>Afebrile / Stable</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem', background: 'rgba(0, 240, 255, 0.05)', border: '1px solid rgba(0, 240, 255, 0.2)', borderRadius: 'var(--radius-md)', padding: '0.65rem 0.85rem' }}>
            <div style={{ fontSize: '0.775rem', color: '#e2e8f0' }}>
              <strong>Telemetry Diagnostics:</strong> ST segment normal • PR interval 0.16s • QRS duration 0.08s • Arrhythmia Alarms: Clear
            </div>
            <button 
              className="btn-primary" 
              style={{ fontSize: '0.775rem', padding: '0.4rem 0.85rem' }}
              onClick={() => onQuickDemoLogin('admin@ehr.com', 'admin123')}
            >
              <UserCheck size={14} /> Access Live Patient Encounters
            </button>
          </div>
        </div>
      </section>

      {/* ── ATTENDING SPECIALISTS ROSTER SHOWCASE ── */}
      <section className="doctors-showcase-section" style={{ maxWidth: '1150px', margin: '0 auto', padding: '0.75rem 1rem 1.5rem 1rem' }}>
        <div className="section-intro" style={{ marginBottom: '1.25rem' }}>
          <div className="section-tag">Hospital Physicians</div>
          <h2 className="section-main-title" style={{ fontSize: '1.65rem' }}>Multi-Disciplinary Specialist Directory</h2>
          <p className="section-desc" style={{ fontSize: '0.875rem' }}>
            Board-certified practitioners across key hospital departments ready for clinical consults.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1rem' }}>
          {doctorsList.map((doc) => (
            <div 
              key={doc.DoctorID} 
              className="doctor-showcase-card"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.15rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
                transition: 'all 0.25s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.3), rgba(139, 92, 246, 0.3))',
                  border: '1px solid rgba(99, 102, 241, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff'
                }}>
                  <Stethoscope size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '800', margin: 0 }}>{doc.FullName}</h4>
                  <span className="badge badge-purple" style={{ fontSize: '0.65rem', marginTop: '0.15rem' }}>
                    {doc.Specialty}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.775rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-light)', paddingTop: '0.55rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Phone size={12} className="text-teal" />
                  <span>{doc.PhoneNumber}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Mail size={12} className="text-teal" />
                  <span>{doc.Email}</span>
                </div>
              </div>

              <button 
                className="btn-secondary" 
                style={{ width: '100%', justifyContent: 'center', fontSize: '0.775rem', padding: '0.4rem', marginTop: 'auto' }}
                onClick={() => onQuickDemoLogin('admin@ehr.com', 'admin123')}
              >
                <Calendar size={13} /> View Doctor's Schedule
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ── INTERACTIVE ROLE WALKTHROUGH ── */}
      <section className="role-preview-section">
        <div className="section-intro" style={{ marginBottom: '1.25rem' }}>
          <div className="section-tag">Role-Based Workflows</div>
          <h2 className="section-main-title" style={{ fontSize: '1.65rem' }}>Tailored Experiences for Every Stakeholder</h2>
          <p className="section-desc" style={{ fontSize: '0.875rem' }}>
            Switch between persona views to see how the system adapts its UI for clinical staff versus patients.
          </p>
        </div>

        <div className="role-tab-selector" style={{ marginBottom: '1.25rem' }}>
          <button 
            className={`role-tab-btn ${selectedRoleTab === 'admin' ? 'active' : ''}`}
            onClick={() => setSelectedRoleTab('admin')}
          >
            <UserCheck size={16} />
            <span>Administrator & Physician Portal</span>
          </button>

          <button 
            className={`role-tab-btn ${selectedRoleTab === 'patient' ? 'active' : ''}`}
            onClick={() => setSelectedRoleTab('patient')}
          >
            <Users size={16} />
            <span>Patient Self-Service Portal</span>
          </button>
        </div>

        <div className="role-preview-card">
          {selectedRoleTab === 'admin' ? (
            <div className="role-preview-content">
              <div className="role-preview-info">
                <div className="badge badge-purple" style={{ width: 'fit-content', marginBottom: '0.65rem' }}>
                  Physician / Staff Access
                </div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.45rem' }}>Complete Clinical Operations Oversight</h3>
                <p style={{ fontSize: '0.825rem', marginBottom: '0.85rem' }}>
                  Physicians and administrative staff enjoy unrestricted access to register new patients, 
                  schedule and log medical visits, maintain the doctor roster, edit prescriptions, 
                  and run advanced SQL analytical reports.
                </p>
                <div className="role-highlights-grid">
                  <div className="role-highlight-item">
                    <Zap size={14} className="text-primary" />
                    <span>Real-time Clinical Dashboard Analytics</span>
                  </div>
                  <div className="role-highlight-item">
                    <Zap size={14} className="text-primary" />
                    <span>Full Patient CRUD & Cascade Management</span>
                  </div>
                  <div className="role-highlight-item">
                    <Zap size={14} className="text-primary" />
                    <span>Clinical Encounter & Rx Authoring</span>
                  </div>
                  <div className="role-highlight-item">
                    <Zap size={14} className="text-primary" />
                    <span>SQL Query Engine & Seed Database Controls</span>
                  </div>
                </div>

                <div style={{ marginTop: '1rem' }}>
                  <button 
                    className="btn-primary" 
                    onClick={() => onQuickDemoLogin('admin@ehr.com', 'admin123')}
                  >
                    <UserCheck size={16} /> Login as Admin Demo
                  </button>
                </div>
              </div>

              <div className="role-preview-visual">
                <div className="preview-stat-pill">
                  <Activity size={15} className="text-primary" />
                  <span>Clinical Analytics Mode</span>
                </div>
                <div className="preview-mini-table">
                  <div className="preview-table-header">
                    <span>Patient</span>
                    <span>Physician</span>
                    <span>Specialty</span>
                  </div>
                  <div className="preview-table-row">
                    <span>John Doe</span>
                    <span>Dr. Sarah Jenkins</span>
                    <span className="badge badge-purple">Cardiology</span>
                  </div>
                  <div className="preview-table-row">
                    <span>Jane Smith</span>
                    <span>Dr. Robert Chen</span>
                    <span className="badge badge-purple">Neurology</span>
                  </div>
                  <div className="preview-table-row">
                    <span>Alex Taylor</span>
                    <span>Dr. Marcus Vance</span>
                    <span className="badge badge-purple">Orthopedics</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="role-preview-content">
              <div className="role-preview-info">
                <div className="badge badge-blue" style={{ width: 'fit-content', marginBottom: '0.65rem' }}>
                  Patient Access
                </div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.45rem' }}>Patient Health Record & Rx Portal</h3>
                <p style={{ fontSize: '0.825rem', marginBottom: '0.85rem' }}>
                  Patients have direct access to their personal medical profile, past encounter dates, 
                  attending doctor details, diagnosis summaries, and printable prescription sheets 
                  with complete privacy.
                </p>
                <div className="role-highlights-grid">
                  <div className="role-highlight-item">
                    <Zap size={14} className="text-emerald" />
                    <span>Private Consultation & Diagnosis History</span>
                  </div>
                  <div className="role-highlight-item">
                    <Zap size={14} className="text-emerald" />
                    <span>Digital Prescription (Rx) Access</span>
                  </div>
                  <div className="role-highlight-item">
                    <Zap size={14} className="text-emerald" />
                    <span>Attending Specialist Roster & Contact Info</span>
                  </div>
                  <div className="role-highlight-item">
                    <Zap size={14} className="text-emerald" />
                    <span>Personal Profile & Password Management</span>
                  </div>
                </div>

                <div style={{ marginTop: '1rem' }}>
                  <button 
                    className="btn-primary" 
                    style={{ background: 'linear-gradient(135deg, var(--accent-emerald), var(--accent-teal))' }}
                    onClick={() => onQuickDemoLogin('john.doe@example.com', 'patient123')}
                  >
                    <Users size={16} /> Login as John Doe (Patient)
                  </button>
                </div>
              </div>

              <div className="role-preview-visual">
                <div className="preview-stat-pill">
                  <Pill size={15} style={{ color: 'var(--accent-teal)' }} />
                  <span>Prescription & Visit Ledger</span>
                </div>
                <div className="preview-rx-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                    <span className="badge badge-emerald">Verified Rx</span>
                    <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>2026-07-10</span>
                  </div>
                  <div style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '0.15rem' }}>
                    Lisinopril 10mg & Aspirin 81mg
                  </div>
                  <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                    Prescribed by Dr. Sarah Jenkins (Cardiology)
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── RELATIONAL DATABASE ARCHITECTURE ── */}
      <section className="schema-section" style={{ paddingBottom: '1rem' }}>
        <div className="section-intro" style={{ marginBottom: '1.25rem' }}>
          <div className="section-tag">Database Schema</div>
          <h2 className="section-main-title" style={{ fontSize: '1.65rem' }}>Engineered on a Normalized Relational Core</h2>
          <p className="section-desc" style={{ fontSize: '0.875rem' }}>
            The EHR System implements foreign key constraints, cascade rules, and indexes for data integrity.
          </p>
        </div>

        <div className="schema-cards-grid">
          <div className="schema-card">
            <div className="schema-header">
              <div className="schema-tag blue">TABLE</div>
              <h4>Patients</h4>
            </div>
            <div className="schema-fields">
              <div className="schema-field pk"><span>PatientID</span> <code>INTEGER PRIMARY KEY</code></div>
              <div className="schema-field"><span>FullName</span> <code>TEXT NOT NULL</code></div>
              <div className="schema-field"><span>DateOfBirth</span> <code>TEXT NOT NULL</code></div>
              <div className="schema-field"><span>Gender</span> <code>TEXT CHECK(...)</code></div>
              <div className="schema-field"><span>PhoneNumber</span> <code>TEXT</code></div>
              <div className="schema-field"><span>Email</span> <code>TEXT UNIQUE</code></div>
              <div className="schema-field"><span>Address</span> <code>TEXT</code></div>
              <div className="schema-field"><span>RegistrationDate</span> <code>DATETIME</code></div>
            </div>
          </div>

          <div className="schema-card">
            <div className="schema-header">
              <div className="schema-tag emerald">TABLE</div>
              <h4>Doctors</h4>
            </div>
            <div className="schema-fields">
              <div className="schema-field pk"><span>DoctorID</span> <code>INTEGER PRIMARY KEY</code></div>
              <div className="schema-field"><span>FullName</span> <code>TEXT NOT NULL</code></div>
              <div className="schema-field"><span>Specialty</span> <code>TEXT NOT NULL</code></div>
              <div className="schema-field"><span>PhoneNumber</span> <code>TEXT</code></div>
              <div className="schema-field"><span>Email</span> <code>TEXT UNIQUE</code></div>
            </div>
          </div>

          <div className="schema-card highlight">
            <div className="schema-header">
              <div className="schema-tag purple">JUNCTION TABLE</div>
              <h4>MedicalRecords</h4>
            </div>
            <div className="schema-fields">
              <div className="schema-field pk"><span>RecordID</span> <code>INTEGER PRIMARY KEY</code></div>
              <div className="schema-field fk"><span>PatientID</span> <code>FK ➔ Patients (CASCADE)</code></div>
              <div className="schema-field fk"><span>DoctorID</span> <code>FK ➔ Doctors (SET NULL)</code></div>
              <div className="schema-field"><span>VisitDate</span> <code>TEXT NOT NULL</code></div>
              <div className="schema-field"><span>Diagnosis</span> <code>TEXT NOT NULL</code></div>
              <div className="schema-field"><span>Prescription</span> <code>TEXT</code></div>
              <div className="schema-field"><span>Notes</span> <code>TEXT</code></div>
            </div>
          </div>

          <div className="schema-card">
            <div className="schema-header">
              <div className="schema-tag amber">TABLE</div>
              <h4>Users (Auth)</h4>
            </div>
            <div className="schema-fields">
              <div className="schema-field pk"><span>UserID</span> <code>INTEGER PRIMARY KEY</code></div>
              <div className="schema-field"><span>Email</span> <code>TEXT UNIQUE NOT NULL</code></div>
              <div className="schema-field"><span>Password</span> <code>TEXT NOT NULL</code></div>
              <div className="schema-field"><span>Role</span> <code>Admin | Patient</code></div>
              <div className="schema-field fk"><span>PatientID</span> <code>FK ➔ Patients (NULL)</code></div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECURITY TRUST & COMPLIANCE BADGES (CONNECTS SCHEMA TO FAQ/BOTTOM) ── */}
      <section className="trust-strip-section" style={{ maxWidth: '1150px', margin: '0 auto', padding: '0.5rem 1rem 1rem 1rem' }}>
        <div style={{
          background: 'rgba(10, 15, 30, 0.85)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-lg)',
          padding: '0.85rem 1.25rem',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-main)' }}>
            <ShieldCheck size={18} className="text-teal" />
            <span>256-Bit SSL/TLS Encryption</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-main)' }}>
            <Shield size={18} className="text-primary" />
            <span>HIPAA-Compliant Isolation</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-main)' }}>
            <Server size={18} className="text-emerald" />
            <span>Zero-Latency SQLite Storage</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-main)' }}>
            <Key size={18} className="text-purple" />
            <span>Role-Based Access Control</span>
          </div>
        </div>
      </section>

      {/* ── FAQ SECTION (COMPACT 2-COLUMN GRID) ── */}
      <section className="faq-section" style={{ maxWidth: '1150px', margin: '0 auto', padding: '0.5rem 1rem 1.25rem 1rem' }}>
        <div className="section-intro" style={{ marginBottom: '1rem' }}>
          <div className="section-tag">Knowledge Base</div>
          <h2 className="section-main-title" style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Frequently Asked Questions</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))', gap: '0.75rem' }}>
          {faqs.map((faq, idx) => (
            <div 
              key={idx} 
              className={`faq-item ${activeFaq === idx ? 'open' : ''}`}
              onClick={() => toggleFaq(idx)}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '0.85rem 1rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div className="faq-question" style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)' }}>
                <span>{faq.q}</span>
                {activeFaq === idx ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
              {activeFaq === idx && (
                <div className="faq-answer" style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.45', borderTop: '1px solid var(--border-light)', paddingTop: '0.5rem' }}>
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA BOTTOM BANNER ── */}
      <section className="cta-banner-section" style={{ maxWidth: '1150px', margin: '0 auto', padding: '0.5rem 1rem 1.25rem 1rem' }}>
        <div className="cta-banner-card" style={{
          position: 'relative',
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(30, 27, 75, 0.95))',
          border: '1px solid rgba(0, 240, 255, 0.4)',
          borderRadius: 'var(--radius-xl)',
          padding: '1.75rem 1.25rem',
          textAlign: 'center',
          overflow: 'hidden',
          boxShadow: '0 0 30px rgba(0, 240, 255, 0.25)'
        }}>
          <div className="cta-glow"></div>
          <h2 className="cta-title" style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '0.4rem' }}>
            Ready to Experience the EHR Management System?
          </h2>
          <p className="cta-subtitle" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '520px', margin: '0 auto 1rem auto' }}>
            Explore live patient workflows, record clinical consultations, and run SQL queries in real time.
          </p>
          <div className="cta-buttons">
            <button 
              className="btn-hero-primary" 
              onClick={() => onQuickDemoLogin('admin@ehr.com', 'admin123')}
            >
              <UserCheck size={16} />
              <span>Launch Admin Portal</span>
            </button>
            <button 
              className="btn-hero-secondary" 
              onClick={onOpenLogin}
            >
              <Lock size={16} />
              <span>Custom Account Sign In</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── LANDING FOOTER ── */}
      <footer className="landing-footer" style={{ borderTop: '1px solid var(--border-color)', background: 'rgba(3, 7, 18, 0.95)', padding: '1.25rem 1rem 1rem 1rem' }}>
        <div className="footer-content" style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.85rem' }}>
          <div className="footer-brand" style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <div className="brand-logo" style={{ width: '34px', height: '34px' }}>
              <ShieldCheck size={18} />
            </div>
            <div>
              <div className="brand-title" style={{ fontSize: '1.05rem' }}>EHR System</div>
              <div className="brand-subtitle" style={{ fontSize: '0.675rem' }}>Electronic Health Record Management</div>
            </div>
          </div>

          <div className="footer-links" style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <button className="footer-link-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              Home
            </button>
            <button className="footer-link-btn" onClick={() => onQuickDemoLogin('admin@ehr.com', 'admin123')}>
              Physician Portal
            </button>
            <button className="footer-link-btn" onClick={() => onQuickDemoLogin('john.doe@example.com', 'patient123')}>
              Patient View
            </button>
            <button className="footer-link-btn" onClick={onOpenLogin}>
              Sign In
            </button>
            <a className="footer-link-btn" href="/schema.sql" download="EHR_System.sql">
              SQL Schema
            </a>
          </div>

          <div className="footer-compliance" style={{ textAlign: 'right' }}>
            <div className="badge badge-emerald" style={{ fontSize: '0.675rem' }}>
              <ShieldCheck size={12} /> HIPAA-Compliant Architecture
            </div>
            <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>
              © 2026 Electronic Health Record Management System. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
