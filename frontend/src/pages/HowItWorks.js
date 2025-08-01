import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/HowItWorks.css';

const HowItWorks = () => {
  const { isAuthenticated, hasRole } = useAuth();

  const donorSteps = [
    {
      number: '1',
      title: 'Create Your Account',
      description: 'Sign up as a donor in just a few minutes. No verification needed - start donating immediately!',
      icon: 'fas fa-user-plus',
      details: ['Quick registration process', 'Instant account activation', 'Start donating right away']
    },
    {
      number: '2',
      title: 'List Your Items',
      description: 'Add photos and descriptions of items you want to donate. Be detailed to help NGOs understand what you\'re offering.',
      icon: 'fas fa-plus-circle',
      details: ['Upload clear photos', 'Write detailed descriptions', 'Categorize your items', 'Set pickup location']
    },
    {
      number: '3',
      title: 'Receive Requests',
      description: 'Verified NGOs will request items they need. Review their profiles and choose who to help.',
      icon: 'fas fa-hand-paper',
      details: ['Get requests from verified NGOs', 'Review NGO profiles', 'Choose your preferred recipient', 'Communicate directly']
    },
    {
      number: '4',
      title: 'Coordinate Pickup',
      description: 'Arrange pickup details with the NGO. Track your donation\'s journey and see its impact.',
      icon: 'fas fa-handshake',
      details: ['Schedule convenient pickup', 'Meet the NGO representative', 'Track donation progress', 'See impact reports']
    }
  ];

  const ngoSteps = [
    {
      number: '1',
      title: 'Register & Get Verified',
      description: 'Apply as an NGO with your organization details. Our team will verify your legitimacy to build donor trust.',
      icon: 'fas fa-certificate',
      details: ['Submit organization documents', 'Provide registration details', 'Wait for admin verification', 'Usually takes 24-48 hours']
    },
    {
      number: '2',
      title: 'Browse Available Items',
      description: 'Explore donations that match your community\'s needs. Use filters to find exactly what you\'re looking for.',
      icon: 'fas fa-search',
      details: ['Search by category', 'Filter by location', 'Check item conditions', 'View donor profiles']
    },
    {
      number: '3',
      title: 'Request Items',
      description: 'Send requests for items your organization needs. Include a message explaining how you\'ll use the donation.',
      icon: 'fas fa-envelope',
      details: ['Send personalized requests', 'Explain your need', 'Specify urgency level', 'Wait for donor approval']
    },
    {
      number: '4',
      title: 'Collect & Distribute',
      description: 'Pick up approved donations and distribute them to your beneficiaries. Report back on the impact created.',
      icon: 'fas fa-hands-helping',
      details: ['Coordinate pickup times', 'Collect donations safely', 'Distribute to beneficiaries', 'Share impact stories']
    }
  ];

  const features = [
    {
      icon: 'fas fa-shield-check',
      title: 'Verified Network',
      description: 'All NGOs are thoroughly vetted to ensure donations reach legitimate organizations.',
      color: '#48bb78'
    },
    {
      icon: 'fas fa-eye',
      title: 'Complete Transparency',
      description: 'Track your donations from listing to distribution with full visibility into their impact.',
      color: '#4299e1'
    },
    {
      icon: 'fas fa-mobile-alt',
      title: 'Easy to Use',
      description: 'Intuitive platform that works seamlessly on all devices - desktop, tablet, or mobile.',
      color: '#ed8936'
    },
    {
      icon: 'fas fa-chart-line',
      title: 'Impact Tracking',
      description: 'See real-time statistics on your contributions and their effect on communities.',
      color: '#667eea'
    },
    {
      icon: 'fas fa-comments',
      title: 'Direct Communication',
      description: 'Connect directly with donors or NGOs to coordinate donations effectively.',
      color: '#f56565'
    },
    {
      icon: 'fas fa-globe',
      title: 'Wide Reach',
      description: 'Access a network spanning multiple cities and communities for maximum impact.',
      color: '#38b2ac'
    }
  ];

  const faqs = [
    {
      question: 'Is EcoDonate free to use?',
      answer: 'Yes! EcoDonate is completely free for both donors and NGOs. We believe in making generosity accessible to everyone.'
    },
    {
      question: 'How do you verify NGOs?',
      answer: 'We verify NGOs by checking their registration documents, conducting background checks, and sometimes site visits. Only verified NGOs can request donations.'
    },
    {
      question: 'What types of items can I donate?',
      answer: 'You can donate clothing, books, toys, electronics, furniture, non-perishable food, medical supplies, and other useful items in good condition.'
    },
    {
      question: 'Can I choose which NGO gets my donation?',
      answer: 'Absolutely! You receive requests from NGOs and can choose which organization you\'d like to support based on their profile and mission.'
    },
    {
      question: 'How do I arrange pickup?',
      answer: 'Once you approve a request, you\'ll coordinate directly with the NGO to arrange a convenient pickup time and location.'
    },
    {
      question: 'Can I track what happens to my donation?',
      answer: 'Yes! NGOs provide updates on how donations are distributed and the impact they create in their communities.'
    }
  ];

  return (
    <div className="how-it-works-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <h1>How EcoDonate Works</h1>
            <p>
              Connecting generous hearts with meaningful causes. Learn how our platform 
              makes donating simple, transparent, and impactful.
            </p>
            <div className="hero-stats">
              <div className="hero-stat">
                <span className="stat-number">10K+</span>
                <span className="stat-label">Items Donated</span>
              </div>
              <div className="hero-stat">
                <span className="stat-number">500+</span>
                <span className="stat-label">Families Helped</span>
              </div>
              <div className="hero-stat">
                <span className="stat-number">100+</span>
                <span className="stat-label">NGO Partners</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process Sections */}
      <section className="process-section">
        <div className="container">
          {/* Donor Process */}
          <div className="process-content">
            <div className="process-header">
              <div className="process-icon donor">
                <i className="fas fa-heart"></i>
              </div>
              <h2>For Donors</h2>
              <p>Share your items and make a difference in just 4 simple steps</p>
            </div>
            
            <div className="steps-container">
              {donorSteps.map((step, index) => (
                <div key={index} className="step-card donor-step">
                  <div className="step-header">
                    <div className="step-number">{step.number}</div>
                    <div className="step-icon">
                      <i className={step.icon}></i>
                    </div>
                  </div>
                  <div className="step-content">
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                    <ul className="step-details">
                      {step.details.map((detail, idx) => (
                        <li key={idx}>
                          <i className="fas fa-check"></i>
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {index < donorSteps.length - 1 && (
                    <div className="step-connector">
                      <div className="connector-line"></div>
                      <i className="fas fa-arrow-down"></i>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {!isAuthenticated() && (
              <div className="process-cta">
                <Link to="/register" className="btn btn-primary btn-lg">
                  <i className="fas fa-user-plus"></i>
                  Start Donating
                </Link>
              </div>
            )}
          </div>

          {/* NGO Process */}
          <div className="process-content">
            <div className="process-header">
              <div className="process-icon ngo">
                <i className="fas fa-hands-helping"></i>
              </div>
              <h2>For NGOs</h2>
              <p>Get verified and start receiving donations to help your community</p>
            </div>
            
            <div className="steps-container">
              {ngoSteps.map((step, index) => (
                <div key={index} className="step-card ngo-step">
                  <div className="step-header">
                    <div className="step-number">{step.number}</div>
                    <div className="step-icon">
                      <i className={step.icon}></i>
                    </div>
                  </div>
                  <div className="step-content">
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                    <ul className="step-details">
                      {step.details.map((detail, idx) => (
                        <li key={idx}>
                          <i className="fas fa-check"></i>
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {index < ngoSteps.length - 1 && (
                    <div className="step-connector">
                      <div className="connector-line"></div>
                      <i className="fas fa-arrow-down"></i>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {!isAuthenticated() && (
              <div className="process-cta">
                <Link to="/register" className="btn btn-success btn-lg">
                  <i className="fas fa-building"></i>
                  Register Your NGO
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>Why Choose EcoDonate?</h2>
            <p>Features that make donating safe, easy, and impactful</p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon" style={{ color: feature.color }}>
                  <i className={feature.icon}></i>
                </div>
                <h4>{feature.title}</h4>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="timeline-section">
        <div className="container">
          <div className="section-header">
            <h2>Donation Journey</h2>
            <p>Follow a typical donation from start to finish</p>
          </div>
          <div className="timeline">
            <div className="timeline-item">
              <div className="timeline-marker donor">
                <i className="fas fa-plus"></i>
              </div>
              <div className="timeline-content">
                <h4>Item Listed</h4>
                <p>Donor adds item with photos and description</p>
                <span className="timeline-time">Day 1</span>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-marker ngo">
                <i className="fas fa-search"></i>
              </div>
              <div className="timeline-content">
                <h4>NGO Discovers</h4>
                <p>NGO finds item through search or browsing</p>
                <span className="timeline-time">Day 1-2</span>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-marker ngo">
                <i className="fas fa-envelope"></i>
              </div>
              <div className="timeline-content">
                <h4>Request Sent</h4>
                <p>NGO sends request with message about their need</p>
                <span className="timeline-time">Day 2</span>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-marker donor">
                <i className="fas fa-check"></i>
              </div>
              <div className="timeline-content">
                <h4>Request Approved</h4>
                <p>Donor reviews NGO profile and approves request</p>
                <span className="timeline-time">Day 2-3</span>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-marker neutral">
                <i className="fas fa-handshake"></i>
              </div>
              <div className="timeline-content">
                <h4>Pickup Arranged</h4>
                <p>Both parties coordinate convenient pickup time</p>
                <span className="timeline-time">Day 3-4</span>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-marker success">
                <i className="fas fa-heart"></i>
              </div>
              <div className="timeline-content">
                <h4>Impact Created</h4>
                <p>Item distributed to beneficiaries, impact reported</p>
                <span className="timeline-time">Day 5+</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="faq-section">
        <div className="container">
          <div className="section-header">
            <h2>Frequently Asked Questions</h2>
            <p>Everything you need to know about using EcoDonate</p>
          </div>
          <div className="faq-container">
            {faqs.map((faq, index) => (
              <details key={index} className="faq-item">
                <summary className="faq-question">
                  <span>{faq.question}</span>
                  <i className="fas fa-chevron-down"></i>
                </summary>
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Make a Difference?</h2>
            <p>
              Join thousands of donors and NGOs creating positive change in communities worldwide. 
              Start your journey of giving today.
            </p>
            <div className="cta-buttons">
              {!isAuthenticated() ? (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">
                    <i className="fas fa-rocket"></i>
                    Get Started Now
                  </Link>
                  <Link to="/browse" className="btn btn-outline btn-lg">
                    <i className="fas fa-eye"></i>
                    Browse Donations
                  </Link>
                </>
              ) : hasRole('donor') ? (
                <>
                  <Link to="/add-item" className="btn btn-primary btn-lg">
                    <i className="fas fa-plus"></i>
                    Donate an Item
                  </Link>
                  <Link to="/donor/dashboard" className="btn btn-outline btn-lg">
                    <i className="fas fa-tachometer-alt"></i>
                    Go to Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/browse" className="btn btn-primary btn-lg">
                    <i className="fas fa-search"></i>
                    Browse Items
                  </Link>
                  <Link to="/ngo/dashboard" className="btn btn-outline btn-lg">
                    <i className="fas fa-tachometer-alt"></i>
                    Go to Dashboard
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact-section">
        <div className="container">
          <div className="contact-content">
            <div className="contact-text">
              <h3>Still Have Questions?</h3>
              <p>
                Our team is here to help you get started. Reach out if you need 
                assistance or have questions about the donation process.
              </p>
            </div>
            <div className="contact-info">
              <a href="mailto:help@ecodonate.com" className="contact-link">
                <i className="fas fa-envelope"></i>
                help@ecodonate.com
              </a>
              <a href="tel:+1555123456" className="contact-link">
                <i className="fas fa-phone"></i>
                +1 (555) 123-4567
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HowItWorks;