import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/About.css';

const About = () => {
  const teamMembers = [
    {
      name: 'Sarah Johnson',
      role: 'Founder & CEO',
      image: '/api/placeholder/150/150',
      bio: 'Passionate about creating sustainable solutions for community development.',
      social: {
        linkedin: '#',
        twitter: '#'
      }
    },
    {
      name: 'Michael Chen',
      role: 'Technology Director',
      image: '/api/placeholder/150/150',
      bio: 'Full-stack developer with 8+ years experience in building scalable platforms.',
      social: {
        linkedin: '#',
        github: '#'
      }
    },
    {
      name: 'Dr. Amara Okafor',
      role: 'Community Outreach',
      image: '/api/placeholder/150/150',
      bio: 'PhD in Social Work, dedicated to bridging communities and creating lasting impact.',
      social: {
        linkedin: '#',
        twitter: '#'
      }
    }
  ];

  const values = [
    {
      icon: 'fas fa-heart',
      title: 'Compassion',
      description: 'We believe in the power of human kindness and the importance of caring for one another.'
    },
    {
      icon: 'fas fa-handshake',
      title: 'Trust',
      description: 'Building transparent relationships between donors and NGOs through verified partnerships.'
    },
    {
      icon: 'fas fa-leaf',
      title: 'Sustainability',
      description: 'Creating lasting solutions that benefit communities while protecting our environment.'
    },
    {
      icon: 'fas fa-users',
      title: 'Community',
      description: 'Fostering connections that strengthen communities and create positive change.'
    },
    {
      icon: 'fas fa-lightbulb',
      title: 'Innovation',
      description: 'Using technology to make giving more accessible, efficient, and impactful.'
    },
    {
      icon: 'fas fa-shield-alt',
      title: 'Integrity',
      description: 'Maintaining the highest standards of ethics and accountability in all our operations.'
    }
  ];

  const milestones = [
    {
      year: '2020',
      title: 'The Beginning',
      description: 'EcoDonate was founded with a simple mission: make donating easier and more impactful.'
    },
    {
      year: '2021',
      title: 'First 1000 Items',
      description: 'Reached our first milestone of 1000 items donated, helping 200+ families.'
    },
    {
      year: '2022',
      title: 'NGO Verification',
      description: 'Launched our NGO verification system to ensure donations reach legitimate organizations.'
    },
    {
      year: '2023',
      title: 'Multi-City Expansion',
      description: 'Expanded to 15+ cities across the country, partnering with 100+ verified NGOs.'
    },
    {
      year: '2024',
      title: 'Global Impact',
      description: 'Reached 10,000+ donated items and helped 5,000+ families worldwide.'
    }
  ];

  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="about-hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <h1>About EcoDonate</h1>
              <p className="hero-subtitle">
                Connecting hearts, sharing hope, and creating lasting change in communities worldwide.
              </p>
              <p className="hero-description">
                Founded in 2020, EcoDonate has become a trusted platform that bridges the gap 
                between generous donors and organizations making a real difference. We believe 
                that everyone deserves access to basic necessities, and every donation—no matter 
                how small—can create ripples of positive change.
              </p>
            </div>
            <div className="hero-image">
              <div className="hero-stats">
                <div className="stat-item">
                  <div className="stat-number">10K+</div>
                  <div className="stat-label">Items Donated</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">500+</div>
                  <div className="stat-label">Families Helped</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">25+</div>
                  <div className="stat-label">Cities Reached</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">100+</div>
                  <div className="stat-label">NGO Partners</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="mission-section">
        <div className="container">
          <div className="section-header">
            <h2>Our Mission</h2>
            <p>Making generosity accessible, transparent, and impactful</p>
          </div>
          <div className="mission-content">
            <div className="mission-card primary">
              <div className="mission-icon">
                <i className="fas fa-bullseye"></i>
              </div>
              <h3>Our Mission</h3>
              <p>
                To create a world where generosity flows freely and reaches those who need 
                it most, through technology that connects hearts and communities.
              </p>
            </div>
            <div className="mission-card secondary">
              <div className="mission-icon">
                <i className="fas fa-eye"></i>
              </div>
              <h3>Our Vision</h3>
              <p>
                A future where no one lacks basic necessities, and every act of kindness 
                is amplified through meaningful connections and verified impact.
              </p>
            </div>
            <div className="mission-card tertiary">
              <div className="mission-icon">
                <i className="fas fa-compass"></i>
              </div>
              <h3>Our Values</h3>
              <p>
                Guided by compassion, trust, and transparency, we build bridges between 
                those who can give and those who need support.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="values-section">
        <div className="container">
          <div className="section-header">
            <h2>What We Stand For</h2>
            <p>The principles that guide everything we do</p>
          </div>
          <div className="values-grid">
            {values.map((value, index) => (
              <div key={index} className="value-card">
                <div className="value-icon">
                  <i className={value.icon}></i>
                </div>
                <h4>{value.title}</h4>
                <p>{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="timeline-section">
        <div className="container">
          <div className="section-header">
            <h2>Our Journey</h2>
            <p>Milestones that shaped our mission</p>
          </div>
          <div className="timeline">
            {milestones.map((milestone, index) => (
              <div key={index} className="timeline-item">
                <div className="timeline-marker">
                  <div className="timeline-year">{milestone.year}</div>
                </div>
                <div className="timeline-content">
                  <h4>{milestone.title}</h4>
                  <p>{milestone.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="team-section">
        <div className="container">
          <div className="section-header">
            <h2>Meet Our Team</h2>
            <p>The passionate people behind EcoDonate</p>
          </div>
          <div className="team-grid">
            {teamMembers.map((member, index) => (
              <div key={index} className="team-card">
                <div className="team-image">
                  <img 
                    src={member.image} 
                    alt={member.name}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className="team-image-placeholder" style={{ display: 'none' }}>
                    <i className="fas fa-user"></i>
                  </div>
                </div>
                <div className="team-info">
                  <h4>{member.name}</h4>
                  <p className="team-role">{member.role}</p>
                  <p className="team-bio">{member.bio}</p>
                  <div className="team-social">
                    {member.social.linkedin && (
                      <a href={member.social.linkedin} target="_blank" rel="noopener noreferrer">
                        <i className="fab fa-linkedin"></i>
                      </a>
                    )}
                    {member.social.twitter && (
                      <a href={member.social.twitter} target="_blank" rel="noopener noreferrer">
                        <i className="fab fa-twitter"></i>
                      </a>
                    )}
                    {member.social.github && (
                      <a href={member.social.github} target="_blank" rel="noopener noreferrer">
                        <i className="fab fa-github"></i>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section className="impact-section">
        <div className="container">
          <div className="impact-content">
            <div className="impact-text">
              <h2>Creating Real Impact</h2>
              <p>
                Every donation on our platform creates a ripple effect of positive change. 
                From providing warm clothes to children in winter to supplying educational 
                materials to underserved schools, your generosity transforms lives.
              </p>
              <ul className="impact-points">
                <li>
                  <i className="fas fa-check"></i>
                  100% of donations go directly to verified NGOs
                </li>
                <li>
                  <i className="fas fa-check"></i>
                  Real-time tracking of your donation's impact
                </li>
                <li>
                  <i className="fas fa-check"></i>
                  Transparent reporting on all distribution activities
                </li>
                <li>
                  <i className="fas fa-check"></i>
                  Direct feedback from beneficiaries and communities
                </li>
              </ul>
            </div>
            <div className="impact-visual">
              <div className="impact-circle">
                <div className="impact-center">
                  <i className="fas fa-heart"></i>
                  <span>Your Donation</span>
                </div>
                <div className="impact-ring">
                  <div className="impact-point" style={{ transform: 'rotate(0deg) translateY(-120px)' }}>
                    <i className="fas fa-home"></i>
                    <span>Families</span>
                  </div>
                  <div className="impact-point" style={{ transform: 'rotate(72deg) translateY(-120px)' }}>
                    <i className="fas fa-school"></i>
                    <span>Schools</span>
                  </div>
                  <div className="impact-point" style={{ transform: 'rotate(144deg) translateY(-120px)' }}>
                    <i className="fas fa-hospital"></i>
                    <span>Hospitals</span>
                  </div>
                  <div className="impact-point" style={{ transform: 'rotate(216deg) translateY(-120px)' }}>
                    <i className="fas fa-users"></i>
                    <span>Communities</span>
                  </div>
                  <div className="impact-point" style={{ transform: 'rotate(288deg) translateY(-120px)' }}>
                    <i className="fas fa-seedling"></i>
                    <span>Environment</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="about-cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Make a Difference?</h2>
            <p>
              Join our community of changemakers and start creating positive impact today. 
              Whether you're looking to donate items or represent an NGO, we're here to help 
              you make a meaningful difference.
            </p>
            <div className="cta-buttons">
              <Link to="/register" className="btn btn-primary btn-lg">
                <i className="fas fa-rocket"></i>
                Get Started
              </Link>
              <Link to="/browse" className="btn btn-outline btn-lg">
                <i className="fas fa-search"></i>
                Browse Items
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact-section">
        <div className="container">
          <div className="contact-content">
            <div className="contact-info">
              <h3>Get in Touch</h3>
              <p>Have questions or want to learn more about our mission?</p>
              <div className="contact-methods">
                <div className="contact-method">
                  <i className="fas fa-envelope"></i>
                  <div>
                    <span>Email Us</span>
                    <a href="mailto:hello@ecodonate.com">hello@ecodonate.com</a>
                  </div>
                </div>
                <div className="contact-method">
                  <i className="fas fa-phone"></i>
                  <div>
                    <span>Call Us</span>
                    <a href="tel:+1555123456">+1 (555) 123-4567</a>
                  </div>
                </div>
                <div className="contact-method">
                  <i className="fas fa-map-marker-alt"></i>
                  <div>
                    <span>Visit Us</span>
                    <span>123 Charity Street, Hope City, HC 12345</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="contact-form">
              <h4>Send us a Message</h4>
              <form>
                <div className="form-row">
                  <input type="text" placeholder="Your Name" className="form-control" />
                  <input type="email" placeholder="Your Email" className="form-control" />
                </div>
                <input type="text" placeholder="Subject" className="form-control" />
                <textarea placeholder="Your Message" className="form-control" rows="4"></textarea>
                <button type="submit" className="btn btn-primary">
                  <i className="fas fa-paper-plane"></i>
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;