import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import LoadingSpinner from '../components/LoadingSpinner';
import api from '../utils/api';
import '../styles/Dashboard.css';

const NGODashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [availableItems, setAvailableItems] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [stats, setStats] = useState({
    totalRequests: 0,
    approved: 0,
    completed: 0,
    totalBeneficiaries: 0
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (user?.verified) {
      fetchDashboardData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [itemsRes, requestsRes, statsRes] = await Promise.all([
        api.get('/items?limit=8&available=true'),
        api.get('/requests/ngo/made'),
        api.get('/requests/stats/overview')
      ]);

      setAvailableItems(itemsRes.data.items || []);
      setMyRequests(requestsRes.data.requests || []);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestItem = async (itemId) => {
    try {
      setActionLoading(true);
      
      const message = prompt('Add a message explaining why you need this item:');
      if (message === null) return; // User cancelled
      
      const urgencyLevel = prompt('Urgency level (low/medium/high):', 'medium');
      const beneficiaryCount = prompt('How many people will this help?', '1');

      const requestData = {
        itemID: itemId,
        message: message || '',
        urgencyLevel: urgencyLevel || 'medium',
        beneficiaryCount: parseInt(beneficiaryCount) || 1
      };

      await api.post('/requests', requestData);
      
      // Update available items to show request sent
      setAvailableItems(prev => prev.map(item => {
        if (item._id === itemId) {
          return {
            ...item,
            requestedBy: [...(item.requestedBy || []), {
              ngoID: user.id,
              requestDate: new Date(),
              status: 'pending'
            }]
          };
        }
        return item;
      }));

      // Refresh requests
      fetchDashboardData();
      alert('Request sent successfully!');
    } catch (error) {
      console.error('Error requesting item:', error);
      const message = error.response?.data?.message || 'Failed to send request';
      alert(message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteRequest = async (requestId) => {
    try {
      setActionLoading(true);
      
      const beneficiaryCount = prompt('How many people were helped by this donation?', '1');
      const rating = prompt('Rate this donation experience (1-5):', '5');
      const comment = prompt('Add feedback about the donation (optional):');

      const completeData = {
        beneficiaryCount: parseInt(beneficiaryCount) || 1,
        feedback: {
          rating: parseInt(rating) || 5,
          comment: comment || ''
        }
      };

      await api.put(`/requests/${requestId}/complete`, completeData);
      
      // Update request in state
      setMyRequests(prev => prev.map(req => 
        req._id === requestId 
          ? { ...req, status: 'completed', ...completeData }
          : req
      ));

      alert('Request marked as completed successfully!');
    } catch (error) {
      console.error('Error completing request:', error);
      alert('Failed to complete request');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelRequest = async (requestId) => {
    if (!window.confirm('Are you sure you want to cancel this request?')) {
      return;
    }

    try {
      setActionLoading(true);
      await api.delete(`/requests/${requestId}`);
      
      setMyRequests(prev => prev.filter(req => req._id !== requestId));
      alert('Request cancelled successfully!');
      
      // Refresh available items
      fetchDashboardData();
    } catch (error) {
      console.error('Error cancelling request:', error);
      alert('Failed to cancel request');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ed8936',
      approved: '#48bb78',
      rejected: '#f56565',
      completed: '#667eea'
    };
    return colors[status] || '#718096';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Show verification notice if NGO is not verified
  if (!user?.verified) {
    return (
      <div className="dashboard-page">
        <div className="container">
          <div className="verification-notice-full">
            <div className="notice-icon">
              <i className="fas fa-clock"></i>
            </div>
            <h2>Account Verification Pending</h2>
            <p>
              Your NGO account is currently under review by our admin team. 
              This process typically takes 24-48 hours.
            </p>
            <div className="verification-steps">
              <div className="step completed">
                <i className="fas fa-check"></i>
                <span>Account Created</span>
              </div>
              <div className="step pending">
                <i className="fas fa-clock"></i>
                <span>Admin Review</span>
              </div>
              <div className="step">
                <i className="fas fa-user-check"></i>
                <span>Account Verified</span>
              </div>
            </div>
            <p>
              Once verified, you'll be able to browse items and send requests to donors.
              You'll receive an email notification when your account is approved.
            </p>
            <div className="contact-support">
              <p>Questions about verification?</p>
              <a href="mailto:admin@ecodonate.com" className="btn btn-outline">
                <i className="fas fa-envelope"></i>
                Contact Support
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner text="Loading your dashboard..." />;
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Dashboard Header */}
        <div className="dashboard-header">
          <div className="header-content">
            <div className="welcome-section">
              <h1>Welcome back, {user?.name}!</h1>
              <p>Find items your organization needs and track your requests</p>
            </div>
            <Link to="/browse" className="btn btn-primary">
              <i className="fas fa-search"></i>
              Browse Items
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon requests">
              <i className="fas fa-hand-paper"></i>
            </div>
            <div className="stat-content">
              <div className="stat-number">{myRequests.length}</div>
              <div className="stat-label">Total Requests</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon approved">
              <i className="fas fa-check-circle"></i>
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.approved || 0}</div>
              <div className="stat-label">Approved</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon completed">
              <i className="fas fa-heart"></i>
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.completed || 0}</div>
              <div className="stat-label">Completed</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon impact">
              <i className="fas fa-users"></i>
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalBeneficiaries || 0}</div>
              <div className="stat-label">People Helped</div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="tab-navigation">
          <button
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <i className="fas fa-tachometer-alt"></i>
            Overview
          </button>
          <button
            className={`tab-btn ${activeTab === 'available' ? 'active' : ''}`}
            onClick={() => setActiveTab('available')}
          >
            <i className="fas fa-search"></i>
            Available Items
          </button>
          <button
            className={`tab-btn ${activeTab === 'requests' ? 'active' : ''}`}
            onClick={() => setActiveTab('requests')}
          >
            <i className="fas fa-hand-paper"></i>
            My Requests ({myRequests.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'overview' && (
            <div className="overview-tab">
              {/* Recent Activity */}
              <div className="overview-section">
                <h3>Recent Requests</h3>
                {myRequests.length === 0 ? (
                  <div className="empty-state">
                    <i className="fas fa-hand-paper"></i>
                    <h4>No requests yet</h4>
                    <p>Start by browsing available items and sending requests</p>
                    <Link to="/browse" className="btn btn-primary">
                      <i className="fas fa-search"></i>
                      Browse Items
                    </Link>
                  </div>
                ) : (
                  <div className="activity-list">
                    {myRequests.slice(0, 5).map(request => (
                      <div key={request._id} className="activity-item">
                        <div className="activity-icon">
                          <i className="fas fa-box"></i>
                        </div>
                        <div className="activity-content">
                          <div className="activity-title">
                            {request.itemID?.title || 'Item'}
                          </div>
                          <div className="activity-subtitle">
                            From {request.donorID?.name || 'Donor'}
                          </div>
                          <div className="activity-time">
                            {formatDate(request.createdAt)}
                          </div>
                        </div>
                        <div 
                          className="activity-status"
                          style={{ backgroundColor: getStatusColor(request.status) }}
                        >
                          {request.status}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Available Items Preview */}
              <div className="overview-section">
                <div className="section-header">
                  <h3>Recently Added Items</h3>
                  <Link to="/browse" className="view-all-link">
                    View All <i className="fas fa-arrow-right"></i>
                  </Link>
                </div>
                {availableItems.length === 0 ? (
                  <div className="empty-state">
                    <i className="fas fa-search"></i>
                    <h4>No items available</h4>
                    <p>Check back later for new donations</p>
                  </div>
                ) : (
                  <div className="items-preview-grid">
                    {availableItems.slice(0, 4).map(item => (
                      <ItemCard
                        key={item._id}
                        item={item}
                        onRequest={handleRequestItem}
                        loading={actionLoading}
                        showActions={true}
                        showDonor={true}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'available' && (
            <div className="available-tab">
              <div className="tab-header">
                <h3>Available Items</h3>
                <Link to="/browse" className="btn btn-outline btn-sm">
                  <i className="fas fa-search"></i>
                  Advanced Search
                </Link>
              </div>
              
              {availableItems.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-box-open"></i>
                  <h4>No items available</h4>
                  <p>Check back later for new donations</p>
                  <Link to="/browse" className="btn btn-primary">
                    <i className="fas fa-search"></i>
                    Browse All Items
                  </Link>
                </div>
              ) : (
                <div className="items-grid">
                  {availableItems.map(item => (
                    <ItemCard
                      key={item._id}
                      item={item}
                      onRequest={handleRequestItem}
                      loading={actionLoading}
                      showActions={true}
                      showDonor={true}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="requests-tab">
              <div className="tab-header">
                <h3>My Requests</h3>
                <div className="request-filters">
                  <button className="filter-btn active">All</button>
                  <button className="filter-btn">Pending</button>
                  <button className="filter-btn">Approved</button>
                  <button className="filter-btn">Completed</button>
                </div>
              </div>

              {myRequests.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-hand-paper"></i>
                  <h4>No requests yet</h4>
                  <p>Start by browsing available items and sending requests</p>
                  <Link to="/browse" className="btn btn-primary">
                    <i className="fas fa-search"></i>
                    Browse Items
                  </Link>
                </div>
              ) : (
                <div className="requests-list">
                  {myRequests.map(request => (
                    <div key={request._id} className="request-card">
                      <div className="request-header">
                        <div className="request-info">
                          <h4>{request.itemID?.title || 'Item'}</h4>
                          <p>From {request.donorID?.name || 'Donor'}</p>
                          <span className="request-time">
                            Requested {formatDate(request.createdAt)}
                          </span>
                        </div>
                        <div 
                          className="request-status"
                          style={{ backgroundColor: getStatusColor(request.status) }}
                        >
                          {request.status}
                        </div>
                      </div>

                      {request.message && (
                        <div className="request-message">
                          <strong>Your message:</strong>
                          <p>"{request.message}"</p>
                        </div>
                      )}

                      <div className="request-details">
                        <div className="detail-item">
                          <span>Urgency:</span>
                          <span className={`urgency ${request.urgencyLevel}`}>
                            {request.urgencyLevel}
                          </span>
                        </div>
                        <div className="detail-item">
                          <span>Quantity:</span>
                          <span>{request.requestedQuantity || 1}</span>
                        </div>
                        {request.beneficiaryCount > 0 && (
                          <div className="detail-item">
                            <span>Will help:</span>
                            <span>{request.beneficiaryCount} people</span>
                          </div>
                        )}
                      </div>

                      {request.donorResponse && (
                        <div className="donor-response">
                          <strong>Donor response:</strong>
                          <p>{request.donorResponse}</p>
                        </div>
                      )}

                      {request.status === 'pending' && (
                        <div className="request-actions">
                          <button
                            onClick={() => handleCancelRequest(request._id)}
                            className="btn btn-outline btn-sm"
                            disabled={actionLoading}
                          >
                            <i className="fas fa-times"></i>
                            Cancel Request
                          </button>
                        </div>
                      )}

                      {request.status === 'approved' && (
                        <div className="approved-actions">
                          <div className="pickup-info">
                            <div className="pickup-notice">
                              <i className="fas fa-truck"></i>
                              <span>Ready for pickup - Contact donor to arrange</span>
                            </div>
                            <div className="donor-contact">
                              <strong>Donor Contact:</strong>
                              <p>
                                {request.donorID?.email && (
                                  <a href={`mailto:${request.donorID.email}`}>
                                    {request.donorID.email}
                                  </a>
                                )}
                                {request.donorID?.phone && (
                                  <span> • {request.donorID.phone}</span>
                                )}
                              </p>
                            </div>
                          </div>
                          <div className="request-actions">
                            <button
                              onClick={() => handleCompleteRequest(request._id)}
                              className="btn btn-success btn-sm"
                              disabled={actionLoading}
                            >
                              <i className="fas fa-check"></i>
                              Mark as Completed
                            </button>
                          </div>
                        </div>
                      )}
                      {request.status === 'completed' && request.feedback && (
                        <div className="completion-info">
                          <div className="completion-stats">
                            <div className="stat">
                              <i className="fas fa-users"></i>
                              <span>{request.beneficiaryCount || 0} people helped</span>
                            </div>
                            <div className="stat">
                              <i className="fas fa-star"></i>
                              <span>Rated {request.feedback.rating}/5</span>
                            </div>
                          </div>
                          {request.feedback.comment && (
                            <div className="feedback-comment">
                              <strong>Your feedback:</strong>
                              <p>{request.feedback.comment}</p>
                            </div>
                          )}
                        </div>
                      )}
                      {request.status === 'rejected' && (
                        <div className="rejection-info">
                          <div className="rejection-notice">
                            <i className="fas fa-info-circle"></i>
                            <span>This request was not approved</span>
                          </div>
                          {request.donorResponse && (
                            <div className="rejection-reason">
                              <strong>Reason:</strong>
                              <p>{request.donorResponse}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NGODashboard;