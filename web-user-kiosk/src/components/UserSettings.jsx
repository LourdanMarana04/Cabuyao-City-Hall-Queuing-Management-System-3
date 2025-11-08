import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function UserSettings({ onBack }) {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('account');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Account tab states
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [accountChanged, setAccountChanged] = useState(false);

  // Password tab states
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    hasLetters: false,
    hasNumbers: false,
    hasSymbols: false,
    length: false,
  });

  // Sync form data with user data when user changes
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
  }, [user]);

  // Calculate password strength
  const calculatePasswordStrength = (password) => {
    const hasLetters = /[a-zA-Z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSymbols = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
    const length = password.length >= 8;

    let score = 0;
    if (hasLetters) score++;
    if (hasNumbers) score++;
    if (hasSymbols) score++;
    if (length) score++;

    setPasswordStrength({
      score,
      hasLetters,
      hasNumbers,
      hasSymbols,
      length,
    });
  };

  const handlePasswordChange = (field, value) => {
    setPasswordData(prev => ({
      ...prev,
      [field]: value,
    }));
    if (field === 'newPassword') {
      calculatePasswordStrength(value);
    }
  };

  const handleAccountChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    setAccountChanged(true);
  };

  const handleSaveAccount = async () => {
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const response = await fetch('http://localhost:8000/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update profile');
      }

      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setAccountChanged(false);
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'All password fields are required' });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    if (passwordStrength.score < 3) {
      setMessage({ type: 'error', text: 'Password must contain letters, numbers, and symbols' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const response = await fetch('http://localhost:8000/api/user/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          current_password: passwordData.currentPassword,
          new_password: passwordData.newPassword,
          new_password_confirmation: passwordData.confirmPassword,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to change password');
      }

      setMessage({ type: 'success', text: 'Password changed successfully!' });
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength.score === 0) return 'bg-gray-300';
    if (passwordStrength.score === 1) return 'bg-red-500';
    if (passwordStrength.score === 2) return 'bg-yellow-500';
    if (passwordStrength.score === 3) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength.score === 0) return 'No password';
    if (passwordStrength.score === 1) return 'Weak';
    if (passwordStrength.score === 2) return 'Fair';
    if (passwordStrength.score === 3) return 'Good';
    return 'Strong';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[85vh] overflow-hidden flex flex-col border-2 border-gray-300">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700">
          <h2 className="text-lg font-bold text-white">Account Settings</h2>
          <button
            onClick={onBack}
            className="text-white hover:bg-white/20 p-1 rounded-lg transition duration-200"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b-2 border-gray-200 bg-gray-50">
          <button
            onClick={() => setActiveTab('account')}
            className={`flex-1 py-3 px-4 text-sm font-semibold text-center transition-all duration-200 ${
              activeTab === 'account'
                ? 'border-b-4 border-blue-600 text-blue-600 bg-white'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Account Info
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={`flex-1 py-3 px-4 text-sm font-semibold text-center transition-all duration-200 ${
              activeTab === 'password'
                ? 'border-b-4 border-blue-600 text-blue-600 bg-white'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Change Password
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Message Alert */}
          {message.text && (
            <div
              className={`mb-4 p-3 rounded-lg text-sm font-medium ${
                message.type === 'success'
                  ? 'bg-green-50 text-green-700 border-l-4 border-green-500'
                  : 'bg-red-50 text-red-700 border-l-4 border-red-500'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Account Tab */}
          {activeTab === 'account' && (
            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleAccountChange('name', e.target.value)}
                  className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg bg-white text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition"
                />
              </div>

              {/* Email (Read-only) */}
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={formData.email}
                  disabled
                  className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg bg-gray-100 cursor-not-allowed text-gray-600"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleAccountChange('phone', e.target.value)}
                  className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg bg-white text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition"
                />
              </div>

              {/* Address */}
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1">
                  Address
                </label>
                <textarea
                  value={formData.address}
                  onChange={(e) => handleAccountChange('address', e.target.value)}
                  rows="3"
                  className="w-full px-3 py-2 text-sm border-2 border-gray-200 dark:border-gray-200 rounded-lg bg-white dark:bg-gray-100 text-gray-900 dark:text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition resize-none"
                />
              </div>

              {/* Save Button */}
              <button
                onClick={handleSaveAccount}
                disabled={!accountChanged || loading}
                className={`w-full py-2 rounded-lg text-sm font-semibold text-white transition duration-200 mt-4 ${
                  accountChanged && !loading
                    ? 'bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-lg hover:shadow-xl'
                    : 'bg-gray-400 cursor-not-allowed'
                }`}
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}

          {/* Password Tab */}
          {activeTab === 'password' && (
            <div className="space-y-4">
              {/* Current Password */}
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
                  className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg bg-white text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition"
                />
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                  className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg bg-white text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition"
                />

                {/* Password Strength Indicator */}
                {passwordData.newPassword && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg space-y-2">
                    {/* Strength Bar */}
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-semibold text-gray-600">Strength</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          passwordStrength.score <= 1 ? 'text-red-600 bg-red-50' :
                          passwordStrength.score === 2 ? 'text-yellow-600 bg-yellow-50' :
                          passwordStrength.score === 3 ? 'text-blue-600 bg-blue-50' :
                          'text-green-600 bg-green-50'
                        }`}>
                          {getPasswordStrengthText()}
                        </span>
                      </div>
                      <div className="w-full bg-gray-300 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${getPasswordStrengthColor()}`}
                          style={{ width: `${(passwordStrength.score / 4) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Requirements Checklist */}
                    <div className="space-y-1">
                      <div className={`flex items-center gap-2 text-xs font-medium ${
                        passwordStrength.hasLetters ? 'text-green-700' : 'text-gray-500'
                      }`}>
                        <div className={`flex items-center justify-center w-4 h-4 rounded-full ${
                          passwordStrength.hasLetters ? 'bg-green-100' : 'bg-gray-200'
                        }`}>
                          {passwordStrength.hasLetters && <Check className="w-2.5 h-2.5 text-green-600" />}
                        </div>
                        <span>Letters</span>
                      </div>
                      <div className={`flex items-center gap-2 text-xs font-medium ${
                        passwordStrength.hasNumbers ? 'text-green-700' : 'text-gray-500'
                      }`}>
                        <div className={`flex items-center justify-center w-4 h-4 rounded-full ${
                          passwordStrength.hasNumbers ? 'bg-green-100' : 'bg-gray-200'
                        }`}>
                          {passwordStrength.hasNumbers && <Check className="w-2.5 h-2.5 text-green-600" />}
                        </div>
                        <span>Numbers</span>
                      </div>
                      <div className={`flex items-center gap-2 text-xs font-medium ${
                        passwordStrength.hasSymbols ? 'text-green-700' : 'text-gray-500'
                      }`}>
                        <div className={`flex items-center justify-center w-4 h-4 rounded-full ${
                          passwordStrength.hasSymbols ? 'bg-green-100' : 'bg-gray-200'
                        }`}>
                          {passwordStrength.hasSymbols && <Check className="w-2.5 h-2.5 text-green-600" />}
                        </div>
                        <span>Symbols</span>
                      </div>
                      <div className={`flex items-center gap-2 text-xs font-medium ${
                        passwordStrength.length ? 'text-green-700' : 'text-gray-500'
                      }`}>
                        <div className={`flex items-center justify-center w-4 h-4 rounded-full ${
                          passwordStrength.length ? 'bg-green-100' : 'bg-gray-200'
                        }`}>
                          {passwordStrength.length && <Check className="w-2.5 h-2.5 text-green-600" />}
                        </div>
                        <span>8+ chars</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                  className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg bg-white text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition"
                />
                {passwordData.confirmPassword && passwordData.newPassword && (
                  <div className="mt-1 text-xs">
                    {passwordData.newPassword === passwordData.confirmPassword ? (
                      <div className="text-green-600 font-medium">✓ Passwords match</div>
                    ) : (
                      <div className="text-red-600 font-medium">✗ Passwords don't match</div>
                    )}
                  </div>
                )}
              </div>

              {/* Change Password Button */}
              <button
                onClick={handleChangePassword}
                disabled={loading || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword || passwordStrength.score < 3}
                className={`w-full py-2 rounded-lg text-sm font-semibold text-white transition duration-200 mt-4 ${
                  !loading && passwordData.currentPassword && passwordData.newPassword && passwordData.confirmPassword && passwordStrength.score >= 3
                    ? 'bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-lg hover:shadow-xl'
                    : 'bg-gray-400 cursor-not-allowed'
                }`}
              >
                {loading ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}