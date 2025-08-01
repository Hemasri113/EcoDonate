import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import '../styles/Home.css';

const Home = () => {
  const { isAuthenticated, hasRole } = useAuth();
  const [impactStats, setImpactStats] = useState({
    totalItems: 0,
    totalFamilies: 0,
    totalCities: 0,
    totalDonors: 0,
    totalNGOs: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchImpactStats();
  }, []);

  const fetchImpactStats = async () => {
    try {
      const response = await api.get('/impact/stats');
      setImpactStats(response.data);
    } catch (error) {
      console.error('Error fetching impact stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: 'fas fa-heart',
      title: 'Easy Donations',
      description: 'List your items quickly and connect with NGOs who need them most.'
    },
    {
      icon: 'fas fa-search',
      title: 'Smart Matching',
      description: 'Our platform intelligently matches donations with NGO requirements.'
    },
    {
      icon: 'fas fa-shield-alt',
      title: 'Verified NGOs',
      description: 'All NGOs are thoroughly verified to ensure your donations reach the right hands.'
    },
    {
      icon: 'fas fa-chart-line',
      title: 'Track Impact',
      description: 'See the real difference your donations make in communities.'
    }
  ];

  const howItWorksSteps = [
    {
      number: '1',
      title: 'Create Account',
      description: 'Sign up as a donor or register your NGO',
      icon: 'fas fa-user-plus'
    },
    {
      number: '2',
      title: 'List or Browse',
      description: 'Donors list items, NGOs browse available donations',
      icon: 'fas fa-list'
    },
    {
      number: '3',
      title: 'Connect',
      description: 'NGOs request items, donors approve requests',
      icon: 'fas fa-handshake'
    },
    {
      number: '4',
      title: 'Make Impact',
      description: 'Coordinate pickup and help communities',
      icon: 'fas fa-heart'
    }
  ];

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-background">
          <div className="hero-overlay"></div>
        </div>
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <h1 className="hero-title">
                Share, Care, <span className="gradient-text">Make Impact</span>
              </h1>
              <p className="hero-description">
                Connect with verified NGOs and transform unused items into hope for communities in need. 
                Every donation creates ripples of positive change.
              </p>
              <div className="hero-buttons">
                {isAuthenticated() ? (
                  hasRole('donor') ? (
                    <Link to="/add-item" className="btn btn-primary btn-lg">
                      <i className="fas fa-plus"></i>
                      Donate Items
                    </Link>
                  ) : (
                    <Link to="/browse" className="btn btn-primary btn-lg">
                      <i className="fas fa-search"></i>
                      Browse Items
                    </Link>
                  )
                ) : (
                  <>
                    <Link to="/register" className="btn btn-primary btn-lg">
                      <i className="fas fa-rocket"></i>
                      Start Donating
                    </Link>
                    <Link to="/browse" className="btn btn-secondary btn-lg">
                      <i className="fas fa-eye"></i>
                      Browse Items
                    </Link>
                  </>
                )}
              </div>
            </div>
            <div className="hero-image">
              <div className="hero-card">
                <i className="fas fa-hands-helping"></i>
                <h3>Join Our Mission</h3>
                <p>Together, we can make a difference</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Stats Section */}
      <section className="impact-stats">
        <div className="container">
          <div className="stats-header">
            <h2>Our Impact So Far</h2>
            <p>Real numbers, real change, real impact in communities worldwide</p>
          </div>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-gift"></i>
              </div>
              <div className="stat-number">
                {loading ? '...' : impactStats.totalItems?.toLocaleString() || '0'}
              </div>
              <div className="stat-label">Items Donated</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-users"></i>
              </div>
              <div className="stat-number">
                {loading ? '...' : impactStats.totalFamilies?.toLocaleString() || '0'}
              </div>
              <div className="stat-label">Families Helped</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-map-marker-alt"></i>
              </div>
              <div className="stat-number">
                {loading ? '...' : impactStats.totalCities?.toLocaleString() || '0'}
              </div>
              <div className="stat-label">Cities Reached</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-hands"></i>
              </div>
              <div className="stat-number">
                {loading ? '...' : impactStats.totalDonors?.toLocaleString() || '0'}
              </div>
              <div className="stat-label">Active Donors</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <div className="section-header">
            <h2>Why Choose EcoDonate?</h2>
            <p>Built with care, designed for impact</p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">
                  <i className={feature.icon}></i>
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <div className="container">
          <div className="section-header">
            <h2>How It Works</h2>
            <p>Simple steps to make a big difference</p>
          </div>
          <div className="steps-container">
            {howItWorksSteps.map((step, index) => (
              <div key={index} className="step-card">
                <div className="step-number">{step.number}</div>
                <div className="step-icon">
                  <i className={step.icon}></i>
                </div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-description">{step.description}</p>
                {index < howItWorksSteps.length - 1 && (
                  <div className="step-connector">
                    <i className="fas fa-arrow-right"></i>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Make a Difference?</h2>
            <p>Join thousands of donors and NGOs creating positive change in communities worldwide.</p>
            <div className="cta-buttons">
              {!isAuthenticated() && (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">
                    Get Started Today
                  </Link>
                  <Link to="/how-it-works" className="btn btn-outline btn-lg">
                    Learn More
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;