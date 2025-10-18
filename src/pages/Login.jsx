import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CommercialRoofersLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    try {
      setLoading(true);
      const response = await axios.post('https://roofingadminbackend.onrender.com/auth/adminlogin', { email, password },{withCredentials:true});
      if (response.status === 200) {
        const authData = {
          userId: response.data.userId,
          role: response.data.role,
          token: response.data.token
        };
        localStorage.setItem('auth', JSON.stringify(authData));
        setToastType('success');
        setToastMessage('Login successful');
        setShowToast(true);
        setTimeout(() => {
          setShowToast(false);
          navigate('/dashboard');
        }, 2000);
      }
    } catch (error) {
      console.error('Login failed:', error);
      let errorMsg = 'Login failed';
      if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      } else if (error.message) {
        errorMsg = error.message;
      }
      setToastType('error');
      setToastMessage(errorMsg);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="login-container">
        <div className="login-card">
          {/* Header with Logo */}
          <div className="login-header">
            <div className="company-logo">
              <div className="logo-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 9L12 2L21 9V22H3V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h1 className="company-name">Commercial Roofers</h1>
            </div>
            <h2 className="login-title">Partner Portal</h2>
            <p className="login-subtitle">Access your contractor dashboard</p>
          </div>

          {/* Login Form */}
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <div className="input-wrapper">
                <label htmlFor="email" className="input-label">Work Email</label>
                <div className="input-container">
                  <svg className="input-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M22 6L12 13L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="input-field"
                    placeholder="your.email@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="input-wrapper">
                <label htmlFor="password" className="input-label">Password</label>
                <div className="input-container">
                  <svg className="input-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 11H5C3.89543 11 3 11.8954 3 13V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V13C21 11.8954 20.1046 11 19 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    className="input-field password-input"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                  />
                  <div className="password-toggle" onClick={() => !loading && setShowPassword(!showPassword)}>
                    <svg className="input-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      {showPassword && <line x1="2" y1="22" x2="22" y2="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>}
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="form-options">
              <div className="remember-me">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => !loading && setRememberMe(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-custom"></span>
                  <span className="checkbox-label">Remember this device</span>
                </label>
              </div>

             
            </div>

            <div className="button-group">
              <button type="submit" className="login-button" disabled={loading}>
                {loading ? (
                  <>
                    <div className="spinner"></div>
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Dashboard</span>
                    <svg className="button-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M12 5L19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </>
                )}
              </button>
            </div>

            <div className="signup-section">
              <p className="signup-text">
                Not a partner yet?{' '}
                <a href="#" className="signup-link">Request contractor access</a>
              </p>
            </div>
          </form>
        </div>
      </div>

      {showToast && (
        <div className={`toast ${toastType === 'error' ? 'toast-error' : ''}`}>
          {toastMessage}
        </div>
      )}

      <style jsx>{`
        .login-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #000000 0%, #111111 100%);
          padding: 2rem 1rem;
          position: relative;
          overflow: hidden;
        }

        .login-container::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: 
            radial-gradient(circle at 20% 80%, rgba(255, 255, 255, 0.05) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.05) 0%, transparent 50%);
        }

        .login-card {
          width: 100%;
          max-width: 440px;
          background: rgba(18, 18, 18, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          padding: 3rem 2.5rem;
          box-shadow: 
            0 25px 50px -12px rgba(0, 0, 0, 0.5),
            0 0 0 1px rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.1);
          position: relative;
          z-index: 1;
        }

        .login-header {
          text-align: center;
          margin-bottom: 2.5rem;
        }

        .company-logo {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }

        .logo-icon {
          width: 48px;
          height: 48px;
          color: #000000;
          background: linear-gradient(135deg, #ffffff, #f0f0f0);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.5rem;
        }

        .logo-icon svg {
          width: 24px;
          height: 24px;
          color: currentColor;
        }

        .company-name {
          font-size: 1.5rem;
          font-weight: 700;
          color: #fff;
          margin: 0;
        }

        .login-title {
          font-size: 1.875rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 0.5rem 0;
        }

        .login-subtitle {
          color: #cccccc;
          font-size: 1rem;
          margin: 0;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .input-wrapper {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .input-label {
          display: block;
          font-size: 0.875rem;
          font-weight: 600;
          color: #ffffff;
          margin-bottom: 0.5rem;
        }

        .input-container {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 1rem;
          width: 1.25rem;
          height: 1.25rem;
          color: #999999;
          z-index: 10;
        }

        .password-toggle {
          position: absolute;
          right: 1rem;
          width: 1.25rem;
          height: 1.25rem;
          color: #999999;
          cursor: pointer;
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s ease-in-out;
        }

        .password-toggle:hover {
          color: #ffffff;
        }

        .input-field {
          width: 100%;
          padding: 1rem 1rem 1rem 3rem;
          border: 2px solid #333333;
          border-radius: 12px;
          background: #1a1a1a;
          color: #ffffff;
          font-size: 1rem;
          transition: all 0.2s ease-in-out;
          outline: none;
        }

        .input-field.password-input {
          padding-right: 3rem;
        }

        .input-field:focus {
          border-color: #ffffff;
          box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.1);
          transform: translateY(-1px);
        }

        .input-field:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .input-field::placeholder {
          color: #999999;
        }

        .form-options {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin: 1.5rem 0;
        }

        .checkbox-container {
          display: flex;
          align-items: center;
          cursor: pointer;
          gap: 0.75rem;
        }

        .checkbox-input {
          position: absolute;
          opacity: 0;
          width: 0;
          height: 0;
        }

        .checkbox-custom {
          width: 1.25rem;
          height: 1.25rem;
          border: 2px solid #666666;
          border-radius: 6px;
          background: #1a1a1a;
          transition: all 0.2s ease-in-out;
          position: relative;
        }

        .checkbox-input:checked + .checkbox-custom {
          background: #ffffff;
          border-color: #ffffff;
        }

        .checkbox-input:checked + .checkbox-custom::after {
          content: '';
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          width: 0.75rem;
          height: 0.75rem;
          background: #000000;
          border-radius: 2px;
        }

        .checkbox-label {
          font-size: 0.875rem;
          color: #ffffff;
          font-weight: 500;
        }

        .forgot-link {
          font-size: 0.875rem;
          color: #ffffff;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s ease-in-out;
        }

        .forgot-link:hover {
          color: #cccccc;
        }

        .button-group {
          margin: 2rem 0 1.5rem 0;
        }

        .login-button {
          width: 100%;
          padding: 1rem 1.5rem;
          background: #ffffff;
          color: #000000;
          border: none;
          border-radius: 12px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          transition: all 0.2s ease-in-out;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);
        }

        .login-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          transform: none;
        }

        .login-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 15px -3px rgba(0, 0, 0, 0.3);
        }

        .login-button:active:not(:disabled) {
          transform: translateY(0);
        }

        .button-icon {
          width: 1.25rem;
          height: 1.25rem;
        }

        .spinner {
          width: 1rem;
          height: 1rem;
          border: 2px solid #000000;
          border-top: 2px solid transparent;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .signup-section {
          text-align: center;
          padding-top: 1.5rem;
          border-top: 1px solid #333333;
        }

        .signup-text {
          color: #cccccc;
          font-size: 0.875rem;
          margin: 0;
        }

        .signup-link {
          color: #ffffff;
          text-decoration: none;
          font-weight: 600;
          transition: color 0.2s ease-in-out;
        }

        .signup-link:hover {
          color: #cccccc;
        }

        .toast {
          position: fixed;
          top: 20px;
          right: 20px;
          background: #4CAF50;
          color: white;
          padding: 16px 20px;
          border-radius: 8px;
          z-index: 1000;
          font-size: 1rem;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          animation: slideIn 0.3s ease-out;
        }

        .toast-error {
          background: #f44336;
        }

        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        @media (max-width: 640px) {
          .login-card {
            padding: 2rem 1.5rem;
            margin: 1rem;
          }

          .company-logo {
            flex-direction: column;
            gap: 0.5rem;
          }

          .form-options {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }

          .toast {
            top: 10px;
            right: 10px;
            left: 10px;
          }
        }
      `}</style>
    </>
  );
};

export default CommercialRoofersLogin;