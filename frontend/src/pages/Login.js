import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Auth.css';

const Login = () => {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getDashboardRoute = () => {
    if (user?.role === 'donor') return '/donor/dashboard';
    if (user?.role === 'ngo') return '/ngo/dashboard';
    if (user?.role === 'admin') return '/admin/dashboard';
    return '/';
  };

  // Redirect if already authenticated
  useEffect(() => {
    // Only check after auth is initialized
    if (isAuthenticated() && user) {
      const from = location.state?.from?.pathname || getDashboardRoute();
      navigate(from, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.role, user?.id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);
      
      if (result.success) {
        const from = location.state?.from?.pathname || getDashboardRoute();
        navigate(from, { replace: true });
      } else {
        setError(result.message || 'Login failed');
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
        <div className="auth-content">
          {/* Left Side - Form */}
          <div className="auth-form-section">
            <div className="auth-form-container">
              <div className="auth-header">
                <Link to="/" className="auth-logo">
                  <i className="fas fa-leaf"></i>
                  <span>EcoDonate</span>
                </Link>
                <h1>Welcome Back</h1>
                <p>Sign in to your account to continue your journey of giving</p>
              </div>

              <form onSubmit={handleSubmit} className="auth-form">
                {error && (
                  <div className="alert alert-error">
                    <i className="fas fa-exclamation-circle"></i>
                    {error}
                  </div>
                )}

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
                    placeholder="Enter your email address"
                    required
                  />
                </div>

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
                    placeholder="Enter your password"
                    required
                  />
                </div>

                <div className="form-options">
                  <label className="checkbox-container">
                    <input type="checkbox" />
                    <span className="checkmark"></span>
                    Remember me
                  </label>
                  <Link to="/forgot-password" className="forgot-link">
                    Forgot password?
                  </Link>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i>
                      Signing In...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-sign-in-alt"></i>
                      Sign In
                    </>
                  )}
                </button>

                <div className="auth-divider">
                  <span>or</span>
                </div>

                <div className="social-login">
                  <button type="button" className="btn btn-outline social-btn" disabled>
                    <i className="fab fa-google"></i>
                    Continue with Google
                  </button>
                </div>

                <div className="auth-footer">
                  <p>
                    Don't have an account?{' '}
                    <Link to="/register" className="auth-link">
                      Create one now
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
                <i className="fas fa-hands-helping"></i>
                <h2>Join Our Community</h2>
                <p>
                  Connect with thousands of donors and NGOs making a real difference 
                  in communities worldwide.
                </p>
              </div>

              <div className="info-features">
                <div className="info-feature">
                  <i className="fas fa-shield-alt"></i>
                  <div>
                    <h4>Secure & Trusted</h4>
                    <p>Your data is protected with enterprise-grade security</p>
                  </div>
                </div>
                <div className="info-feature">
                  <i className="fas fa-users"></i>
                  <div>
                    <h4>Verified Network</h4>
                    <p>All NGOs are thoroughly vetted and verified</p>
                  </div>
                </div>
                <div className="info-feature">
                  <i className="fas fa-chart-bar"></i>
                  <div>
                    <h4>Track Impact</h4>
                    <p>See the real difference your donations make</p>
                  </div>
                </div>
              </div>

              <div className="info-testimonial">
                <blockquote>
                  "EcoDonate has revolutionized how we connect with donors. 
                  The platform is intuitive and the impact is real."
                </blockquote>
                <cite>— Sarah Johnson, Hope Foundation</cite>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;