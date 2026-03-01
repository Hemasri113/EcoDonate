import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Auth.css';

const Register = () => {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'donor',
    phone: '',
    address: '',
    description: '',
    registrationNumber: '',
    website: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated()) {
      const dashboardRoute = user?.role === 'donor' ? '/donor/dashboard' : '/ngo/dashboard';
      navigate(dashboardRoute, { replace: true });
    }
  }, [isAuthenticated, navigate, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear messages when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  const validateForm = () => {
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    if (formData.role === 'ngo' && !formData.description) {
      setError('Description is required for NGO registration');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      const { confirmPassword, ...registrationData } = formData;
      const result = await register(registrationData);
      
      if (result.success) {
        if (formData.role === 'ngo') {
          setSuccess('Registration successful! Your NGO account is pending verification. You will receive an email once approved.');
          setTimeout(() => {
            navigate('/login');
          }, 3000);
        } else {
          setSuccess('Registration successful! Redirecting to dashboard...');
          setTimeout(() => {
            navigate('/donor/dashboard');
          }, 2000);
        }
      } else {
        setError(result.message || 'Registration failed');
      }
    } catch (error) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-content register-content">
          {/* Left Side - Form */}
          <div className="auth-form-section">
            <div className="auth-form-container">
              <div className="auth-header">
                <Link to="/" className="auth-logo">
                  <i className="fas fa-leaf"></i>
                  <span>EcoDonate</span>
                </Link>
                <h1>Create Account</h1>
                <p>Join our community and start making a difference today</p>
              </div>

              <form onSubmit={handleSubmit} className="auth-form">
                {error && (
                  <div className="alert alert-error">
                    <i className="fas fa-exclamation-circle"></i>
                    {error}
                  </div>
                )}

                {success && (
                  <div className="alert alert-success">
                    <i className="fas fa-check-circle"></i>
                    {success}
                  </div>
                )}

                {/* Role Selection */}
                <div className="form-group">
                  <label className="form-label">
                    <i className="fas fa-user-tag"></i>
                    I am a
                  </label>
                  <div className="role-selection">
                    <label className="role-option">
                      <input
                        type="radio"
                        name="role"
                        value="donor"
                        checked={formData.role === 'donor'}
                        onChange={handleChange}
                      />
                      <div className="role-card">
                        <i className="fas fa-heart"></i>
                        <h4>Donor</h4>
                        <p>I want to donate items to help communities</p>
                      </div>
                    </label>
                    <label className="role-option">
                      <input
                        type="radio"
                        name="role"
                        value="ngo"
                        checked={formData.role === 'ngo'}
                        onChange={handleChange}
                      />
                      <div className="role-card">
                        <i className="fas fa-hands-helping"></i>
                        <h4>NGO</h4>
                        <p>I represent an NGO looking for donations</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Basic Information */}
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name" className="form-label">
                      <i className="fas fa-user"></i>
                      {formData.role === 'ngo' ? 'Organization Name' : 'Full Name'}
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="form-control"
                      placeholder={formData.role === 'ngo' ? 'Enter organization name' : 'Enter your full name'}
                      required
                    />
                  </div> 
                  <div className="form-group">
                    <label htmlFor="email" className="form-label">
                      <i className="fas fa-envelope"></i>
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="Enter email address"
                      required
                    />
                  </div>
                </div>
                    
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="password" className="form-label">
                      <i className="fas fa-lock"></i>
                      Password
                    </label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="Create a password (min 6 characters)"
                      required
                    />
                  </div>
        
                  
                  <div className="form-group">
                    <label htmlFor="confirmPassword" className="form-label">
                      <i className="fas fa-lock"></i>
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="Confirm your password"
                      required
                    />
                  </div>
                </div>

                {/* Contact Information */}
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="phone" className="form-label">
                      <i className="fas fa-phone"></i>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="address" className="form-label">
                      <i className="fas fa-map-marker-alt"></i>
                      Address
                    </label>
                    <input
                      type="text"
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="Enter your address"
                    />
                  </div>
                </div>
                
                {/* NGO Specific Fields */}
                {formData.role === 'ngo' && (
                  <>
                    <div className="form-group">
                      <label htmlFor="description" className="form-label">
                        <i className="fas fa-info-circle"></i>
                        Organization Description *
                      </label>
                      <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="Describe your organization's mission and activities"
                        rows="3"
                        required
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="registrationNumber" className="form-label">
                          <i className="fas fa-certificate"></i>
                          Registration Number
                        </label>
                        <input
                          type="text"
                          id="registrationNumber"
                          name="registrationNumber"
                          value={formData.registrationNumber}
                          onChange={handleChange}
                          className="form-control"
                          placeholder="Enter registration number"
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="website" className="form-label">
                          <i className="fas fa-globe"></i>
                          Website
                        </label>
                        <input
                          type="url"
                          id="website"
                          name="website"
                          value={formData.website}
                          onChange={handleChange}
                          className="form-control"
                          placeholder="https://your-website.com"
                        />
                      </div>
                    </div>
                  </>
                )}
                
                <div className="form-terms">
                  <label className="checkbox-container">
                    <input type="checkbox" required />
                    <span className="checkmark"></span>
                    I agree to the{' '}
                    <Link to="/terms" target="_blank">Terms of Service</Link>
                    {' '}and{' '}
                    <Link to="/privacy" target="_blank">Privacy Policy</Link>
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i>
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-user-plus"></i>
                      Create Account
                    </>
                  )}
                </button>

                <div className="auth-footer">
                  <p>
                    Already have an account?{' '}
                    <Link to="/login" className="auth-link">
                      Sign in here
                    </Link>
                  </p>
                </div>
              </form>
            </div>
          </div>

          {/* Right Side - Info */}
          <div className="auth-info-section">
            <div className="auth-info-content">
              <div className="info-hero">
                <i className="fas fa-rocket"></i>
                <h2>Start Your Journey</h2>
                <p>
                  Join thousands of changemakers creating positive impact 
                  in communities around the world.
                </p>
              </div>

              <div className="info-stats">
                <div className="info-stat">
                  <div className="stat-number">10K+</div>
                  <div className="stat-label">Items Donated</div>
                </div>
                <div className="info-stat">
                  <div className="stat-number">500+</div>
                  <div className="stat-label">Families Helped</div>
                </div>
                <div className="info-stat">
                  <div className="stat-number">25+</div>
                  <div className="stat-label">Cities Reached</div>
                </div>
              </div>

              <div className="info-process">
                <h3>Getting Started is Easy</h3>
                <div className="process-steps">
                  <div className="process-step">
                    <i className="fas fa-user-plus"></i>
                    <span>Create your account</span>
                  </div>
                  <div className="process-step">
                    <i className="fas fa-check-circle"></i>
                    <span>{formData.role === 'ngo' ? 'Get verified by our team' : 'Start donating immediately'}</span>
                  </div>
                  <div className="process-step">
                    <i className="fas fa-heart"></i>
                    <span>Make a positive impact</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;