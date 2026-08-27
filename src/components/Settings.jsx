import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, Phone, MapPin, Lock, Mail, User, Calendar, Shield, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { apiUrl } from '../api';

export default function Settings({ user, onProfileUpdate, showToast }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Editable fields
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');

  // Password change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);

  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await fetch(apiUrl(`/api/auth/profile/${user.UserID}`));
        const data = await res.json();
        setProfile(data);
        setFullName(data.FullName || user.Name || '');
        setPhoneNumber(data.PhoneNumber || '');
        setAddress(data.Address || '');
      } catch (err) {
        if (showToast) showToast('error', 'Failed to load profile settings', 'Error');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleSaveProfile = async () => {
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch(apiUrl(`/api/auth/profile/${user.UserID}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phoneNumber,
          address
        })
      });
      const data = await res.json();

      if (res.ok) {
        setSuccessMsg('Profile details updated successfully!');
        if (showToast) showToast('success', 'Profile details updated', 'Saved');
        setProfile(data.profile);
        if (onProfileUpdate && data.profile?.FullName) {
          onProfileUpdate({ ...user, Name: data.profile.FullName });
        }
      } else {
        setErrorMsg(data.error || 'Failed to update profile');
        if (showToast) showToast('error', data.error || 'Failed to update profile', 'Save Error');
      }
    } catch (err) {
      setErrorMsg('Failed to save profile changes');
      if (showToast) showToast('error', 'Network error saving profile', 'Network Error');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match');
      if (showToast) showToast('warning', 'Passwords do not match', 'Validation');
      return;
    }
    if (newPassword.length < 4) {
      setErrorMsg('New password must be at least 4 characters long');
      if (showToast) showToast('warning', 'Password must be at least 4 characters', 'Validation');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(apiUrl(`/api/auth/profile/${user.UserID}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });
      const data = await res.json();

      if (res.ok) {
        setSuccessMsg('Password changed successfully!');
        if (showToast) showToast('success', 'Password updated successfully', 'Security');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setErrorMsg(data.error || 'Failed to change password');
        if (showToast) showToast('error', data.error || 'Failed to change password', 'Error');
      }
    } catch (err) {
      setErrorMsg('Failed to change password');
      if (showToast) showToast('error', 'Network error changing password', 'Network Error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="empty-state">Loading your profile settings...</div>;

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">
            <SettingsIcon className="text-primary" size={28} />
            Account & Security Settings
          </h1>
          <p className="section-subtitle">Update personal demographic information, contact details, and account security</p>
        </div>
      </div>

      {/* Status Messages */}
      {successMsg && (
        <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid var(--accent-emerald)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem' }}>
          <CheckCircle size={18} /> {successMsg}
        </div>
      )}
      {errorMsg && (
        <div style={{ background: 'rgba(244, 63, 94, 0.15)', border: '1px solid var(--accent-rose)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem' }}>
          <AlertCircle size={18} /> {errorMsg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>

        {/* Account Information Card (Read Only) */}
        <div className="table-container" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: '800', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={18} className="text-primary" />
            Account Overview
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <Mail size={18} style={{ color: 'var(--primary)' }} />
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '800' }}>Email Address</div>
                <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>{profile?.Email || user.Email}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <User size={18} style={{ color: 'var(--accent-emerald)' }} />
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '800' }}>Role / Access Level</div>
                <span className={user.Role === 'Admin' ? 'badge badge-purple' : 'badge badge-blue'} style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', marginTop: '0.2rem' }}>
                  {user.Role === 'Admin' ? 'Administrator / Physician' : 'Patient Self-Service'}
                </span>
              </div>
            </div>

            {profile?.DateOfBirth && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <Calendar size={18} style={{ color: 'var(--accent-amber)' }} />
                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '800' }}>Date of Birth</div>
                  <div style={{ fontWeight: '700' }}>{profile.DateOfBirth}</div>
                </div>
              </div>
            )}

            {profile?.Gender && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <User size={18} style={{ color: 'var(--accent-purple)' }} />
                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '800' }}>Gender</div>
                  <div style={{ fontWeight: '700' }}>{profile.Gender}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Editable Profile Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Contact Info Section */}
          <div className="table-container" style={{ padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '800', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Phone size={18} style={{ color: 'var(--accent-teal)' }} />
              Update Contact Details
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {user.Role === 'Patient' && (
                <div className="form-group">
                  <label>Full Legal Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Your full legal name"
                  />
                </div>
              )}

              <div className="form-group">
                <label>Phone Number</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={phoneNumber}
                  onChange={e => setPhoneNumber(e.target.value)}
                  placeholder="e.g. 555-0123"
                />
              </div>

              <div className="form-group">
                <label>Residential Address</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="e.g. 123 Maple St, Springfield"
                />
              </div>

              <button className="btn-primary" onClick={handleSaveProfile} disabled={saving} style={{ alignSelf: 'flex-start' }}>
                <Save size={16} /> {saving ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </div>

          {/* Change Password Section */}
          <div className="table-container" style={{ padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '800', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Lock size={18} style={{ color: 'var(--accent-rose)' }} />
              Change Password
            </h2>

            <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label>Current Password</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showCurrentPw ? 'text' : 'password'}
                    className="form-control" 
                    required 
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    placeholder="Enter your current password"
                    style={{ paddingRight: '2.5rem' }}
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowCurrentPw(!showCurrentPw)} 
                    style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                    aria-label="Toggle password"
                  >
                    {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>New Password</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showNewPw ? 'text' : 'password'}
                    className="form-control" 
                    required 
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="Choose a new secure password"
                    style={{ paddingRight: '2.5rem' }}
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowNewPw(!showNewPw)} 
                    style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                    aria-label="Toggle password"
                  >
                    {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Confirm New Password</label>
                <input 
                  type="password" 
                  className="form-control" 
                  required 
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                />
              </div>

              <button type="submit" className="btn-primary" disabled={saving} style={{ alignSelf: 'flex-start', background: 'linear-gradient(135deg, var(--accent-rose), var(--accent-purple))' }}>
                <Lock size={16} /> {saving ? 'Changing...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
