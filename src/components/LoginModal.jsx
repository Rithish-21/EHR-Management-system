import React, { useState } from 'react';
import { ShieldCheck, UserCheck, Lock, UserPlus, AlertCircle, CheckCircle, X, Eye, EyeOff } from 'lucide-react';
import { apiUrl } from '../api';

export default function LoginModal({ onLoginSuccess, onClose }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Sign up specific fields
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('Patient');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('Male');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');

  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e, customEmail = null, customPass = null) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    const loginEmail = (customEmail !== null ? customEmail : email).trim();
    const loginPass = customPass !== null ? customPass : password;

    if (!loginEmail || !loginPass) {
      setError('Please provide both email address and password');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPass })
      });
      
      let data = {};
      try {
        data = await res.json();
      } catch (jsonErr) {
        data = { error: `Server error (${res.status} ${res.statusText})` };
      }

      if (res.ok && data.user) {
        onLoginSuccess(data.user);
      } else {
        setError(data.error || 'Invalid credentials. Please verify your email and password.');
      }
    } catch (err) {
      setError('Unable to connect to backend server. Please verify the server is running on http://localhost:3000');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    const payload = {
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      role,
      dateOfBirth,
      gender,
      phoneNumber: phoneNumber.trim(),
      address: address.trim()
    };

    try {
      const res = await fetch(apiUrl('/api/auth/signup'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      let data = {};
      try {
        data = await res.json();
      } catch (jsonErr) {
        data = { error: `Server error (${res.status} ${res.statusText})` };
      }

      if (res.ok && data.user) {
        setSuccessMsg('Account created successfully! Logging you in...');
        setTimeout(() => {
          onLoginSuccess(data.user);
        }, 800);
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (err) {
      setError('Failed to reach registration server. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (roleEmail, rolePass) => {
    setEmail(roleEmail);
    setPassword(rolePass);
    handleLogin(null, roleEmail, rolePass);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
        {/* Modal Top Header with Close Button */}
        <div style={{ padding: '1.5rem 1.75rem 0.75rem 1.75rem', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '44px', height: '44px', background: 'linear-gradient(135deg, var(--primary), var(--accent-teal))', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: 'var(--shadow-glow)' }}>
              <ShieldCheck size={26} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: '800', letterSpacing: '-0.02em', color: 'var(--text-main)' }}>
                {isSignUp ? 'Create Account' : 'Portal Sign In'}
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {isSignUp ? 'New patient or clinical registration' : 'Access clinical records & portal features'}
              </p>
            </div>
          </div>
          {onClose && (
            <button 
              className="btn-icon" 
              onClick={onClose}
              title="Close modal and view landing page"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Tab Toggle: Sign In vs Sign Up */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', margin: '0.5rem 1.75rem 0 1.75rem' }}>
          <button 
            type="button"
            style={{ 
              flex: 1, 
              padding: '0.65rem', 
              background: 'none', 
              border: 'none', 
              borderBottom: !isSignUp ? '2px solid var(--primary)' : '2px solid transparent', 
              color: !isSignUp ? 'var(--text-main)' : 'var(--text-muted)', 
              fontWeight: '700', 
              fontSize: '0.9rem',
              cursor: 'pointer' 
            }}
            onClick={() => { setIsSignUp(false); setError(null); }}
          >
            Sign In
          </button>
          <button 
            type="button"
            style={{ 
              flex: 1, 
              padding: '0.65rem', 
              background: 'none', 
              border: 'none', 
              borderBottom: isSignUp ? '2px solid var(--primary)' : '2px solid transparent', 
              color: isSignUp ? 'var(--text-main)' : 'var(--text-muted)', 
              fontWeight: '700', 
              fontSize: '0.9rem',
              cursor: 'pointer' 
            }}
            onClick={() => { setIsSignUp(true); setError(null); }}
          >
            Register / Sign Up
          </button>
        </div>

        <div className="modal-body" style={{ padding: '1.25rem 1.75rem 1.75rem 1.75rem' }}>
          {error && (
            <div style={{ background: 'rgba(244, 63, 94, 0.15)', border: '1px solid var(--accent-rose)', color: 'var(--accent-rose)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={16} /> {error}
            </div>
          )}

          {successMsg && (
            <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid var(--accent-emerald)', color: 'var(--accent-emerald)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle size={16} /> {successMsg}
            </div>
          )}

          {!isSignUp ? (
            /* --- SIGN IN FORM --- */
            <div>
              {/* Quick Demo Preset Accounts */}
              <div style={{ marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem', letterSpacing: '0.04em' }}>
                  ⚡ Quick 1-Click Demo Accounts:
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    style={{ width: '100%', justifyContent: 'space-between', padding: '0.65rem 0.85rem' }}
                    onClick={() => handleQuickLogin('admin@ehr.com', 'admin123')}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700' }}>
                      <UserCheck size={16} className="text-primary" /> Admin / Physician
                    </span>
                    <span className="badge badge-purple">Full Clinical Access</span>
                  </button>

                  <button 
                    type="button" 
                    className="btn-secondary" 
                    style={{ width: '100%', justifyContent: 'space-between', padding: '0.65rem 0.85rem' }}
                    onClick={() => handleQuickLogin('john.doe@example.com', 'patient123')}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700' }}>
                      <UserCheck size={16} style={{ color: 'var(--accent-emerald)' }} /> Patient (John Doe)
                    </span>
                    <span className="badge badge-blue">Patient Records</span>
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', margin: '1.15rem 0', color: 'var(--text-dim)', fontSize: '0.75rem' }}>
                <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
                <span style={{ padding: '0 0.65rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>or sign in below</span>
                <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
              </div>

              <form onSubmit={handleLogin}>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    className="form-control" 
                    required 
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="e.g. admin@ehr.com"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                  <label>Password</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      className="form-control" 
                      required 
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      style={{ paddingRight: '2.5rem' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.85rem' }} disabled={loading}>
                  <Lock size={16} /> {loading ? 'Authenticating...' : 'Sign In to Portal'}
                </button>
              </form>
            </div>
          ) : (
            /* --- SIGN UP FORM --- */
            <form onSubmit={handleSignUp}>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Full Legal Name *</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    required 
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="e.g. Robert Jackson"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Account Role *</label>
                  <select 
                    className="form-control" 
                    value={role} 
                    onChange={e => setRole(e.target.value)}
                  >
                    <option value="Patient">Patient Account (Personal Health Records)</option>
                    <option value="Admin">Physician / Clinical Administrator (Full Access)</option>
                  </select>
                </div>

                <div className="form-group full-width">
                  <label>Email Address *</label>
                  <input 
                    type="email" 
                    className="form-control" 
                    required 
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="e.g. r.jackson@example.com"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Password *</label>
                  <input 
                    type="password" 
                    className="form-control" 
                    required 
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Choose a secure password"
                  />
                </div>

                {role === 'Patient' && (
                  <>
                    <div className="form-group">
                      <label>Date of Birth *</label>
                      <input 
                        type="date" 
                        className="form-control" 
                        required={role === 'Patient'} 
                        value={dateOfBirth}
                        onChange={e => setDateOfBirth(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label>Gender *</label>
                      <select 
                        className="form-control" 
                        value={gender} 
                        onChange={e => setGender(e.target.value)}
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="form-group full-width">
                      <label>Phone Number</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={phoneNumber}
                        onChange={e => setPhoneNumber(e.target.value)}
                        placeholder="e.g. 555-0199"
                      />
                    </div>

                    <div className="form-group full-width">
                      <label>Residential Address</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={address}
                        onChange={e => setAddress(e.target.value)}
                        placeholder="Street Address, City, State"
                      />
                    </div>
                  </>
                )}
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.85rem', marginTop: '1.25rem' }} disabled={loading}>
                <UserPlus size={16} /> {loading ? 'Registering Account...' : 'Complete Registration'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
