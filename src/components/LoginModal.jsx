import React, { useState } from 'react';
import { ShieldCheck, UserCheck, Lock, UserPlus, AlertCircle, CheckCircle } from 'lucide-react';

export default function LoginModal({ onLoginSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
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

    const loginEmail = customEmail || email;
    const loginPass = customPass || password;

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPass })
      });
      const data = await res.json();

      if (res.ok) {
        onLoginSuccess(data.user);
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch (err) {
      setError('Failed to connect to authentication server');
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
      fullName,
      email,
      password,
      role,
      dateOfBirth,
      gender,
      phoneNumber,
      address
    };

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.ok) {
        setSuccessMsg('Account created successfully! Logging you in...');
        setTimeout(() => {
          onLoginSuccess(data.user);
        }, 1000);
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (err) {
      setError('Failed to reach registration server');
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
    <div className="modal-overlay" style={{ background: 'rgba(5, 8, 16, 0.85)' }}>
      <div className="modal-card" style={{ maxWidth: '480px' }}>
        <div style={{ padding: '1.75rem 2rem 1rem 2rem', textAlign: 'center' }}>
          <div style={{ width: '56px', height: '56px', background: 'linear-gradient(135deg, var(--primary), var(--accent-teal))', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', color: '#fff', margin: '0 auto 0.75rem auto', boxShadow: 'var(--shadow-glow)' }}>
            <ShieldCheck size={32} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', letterSpacing: '-0.02em' }}>
            {isSignUp ? 'Create EHR Account' : 'EHR Portal Login'}
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            {isSignUp ? 'Register as a new patient or clinical administrator' : 'Select a quick demo role or sign in with your credentials'}
          </p>
        </div>

        {/* Tab Toggle: Sign In vs Sign Up */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', margin: '0 2rem' }}>
          <button 
            type="button"
            style={{ flex: 1, padding: '0.75rem', background: 'none', border: 'none', borderBottom: !isSignUp ? '2px solid var(--primary)' : '2px solid transparent', color: !isSignUp ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: '700', cursor: 'pointer' }}
            onClick={() => { setIsSignUp(false); setError(null); }}
          >
            Sign In
          </button>
          <button 
            type="button"
            style={{ flex: 1, padding: '0.75rem', background: 'none', border: 'none', borderBottom: isSignUp ? '2px solid var(--primary)' : '2px solid transparent', color: isSignUp ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: '700', cursor: 'pointer' }}
            onClick={() => { setIsSignUp(true); setError(null); }}
          >
            Sign Up
          </button>
        </div>

        <div className="modal-body" style={{ padding: '1.25rem 2rem 2rem 2rem' }}>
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
                <span style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
                  ⚡ Quick Demo Logins:
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    style={{ width: '100%', justifyContent: 'space-between', padding: '0.6rem 0.85rem' }}
                    onClick={() => handleQuickLogin('admin@ehr.com', 'admin123')}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700' }}>
                      <UserCheck size={16} className="text-primary" /> Admin / Physician
                    </span>
                    <span className="badge badge-purple">Full Access</span>
                  </button>

                  <button 
                    type="button" 
                    className="btn-secondary" 
                    style={{ width: '100%', justifyContent: 'space-between', padding: '0.6rem 0.85rem' }}
                    onClick={() => handleQuickLogin('john.doe@example.com', 'patient123')}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700' }}>
                      <UserCheck size={16} style={{ color: 'var(--accent-emerald)' }} /> Patient (John Doe)
                    </span>
                    <span className="badge badge-blue">Personal View</span>
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', margin: '1rem 0', color: 'var(--text-dim)', fontSize: '0.75rem' }}>
                <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
                <span style={{ padding: '0 0.5rem', textTransform: 'uppercase' }}>or sign in below</span>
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
                  <input 
                    type="password" 
                    className="form-control" 
                    required 
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>

                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.85rem' }} disabled={loading}>
                  <Lock size={16} /> {loading ? 'Signing in...' : 'Sign In to EHR System'}
                </button>
              </form>
            </div>
          ) : (
            /* --- SIGN UP FORM --- */
            <form onSubmit={handleSignUp}>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Full Name *</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    required 
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="e.g. Michael Scott"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Role / Account Type *</label>
                  <select 
                    className="form-control" 
                    value={role} 
                    onChange={e => setRole(e.target.value)}
                  >
                    <option value="Patient">Patient Account</option>
                    <option value="Admin">Physician / Clinical Administrator</option>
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
                    placeholder="e.g. michael.scott@example.com"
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
                    placeholder="Choose a strong password"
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
                      <label>Address</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={address}
                        onChange={e => setAddress(e.target.value)}
                        placeholder="City, State / Residential address"
                      />
                    </div>
                  </>
                )}
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.85rem', marginTop: '1.25rem' }} disabled={loading}>
                <UserPlus size={16} /> {loading ? 'Registering Account...' : 'Complete Sign Up'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
