import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { api } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import '../styles/Dashboard.css';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [dashboardData, setDashboardData] = useState({
    pendingNGOs: [],
    allNGOs: [],
    stats: {}
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedNGO, setSelectedNGO] = useState(null);
  const [verificationModal, setVerificationModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminData();
    }
  }, [user]);

  const fetchAdminData = async () => {
    try {
      const [pendingRes, allNGOsRes, statsRes] = await Promise.all([
        api.get('/admin/pending-ngos'),
        api.get('/admin/all-ngos'),
        api.get('/admin/stats')
      ]);

      setDashboardData({
        pendingNGOs: pendingRes.data,
        allNGOs: allNGOsRes.data,
        stats: statsRes.data
      });
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyNGO = async (ngoId, action, reason = '') => {
    try {
      await api.put(`/admin/verify-ngo/${ngoId}`, { 
        action, 
        reason 
      });
      
      alert(`NGO ${action} successfully!`);
      setVerificationModal(false);
      setSelectedNGO(null);
      setRejectionReason('');
      fetchAdminData(); // Refresh data
    } catch (error) {
      alert('Error: ' + (error.response?.data?.message || 'Please try again'));
    }
  };

  const openVerificationModal = (ngo, action) => {
    setSelectedNGO({ ...ngo, action });
    setVerificationModal(true);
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

  if (user?.role !== 'admin') {
    return (
      <div className="access-denied">
        <h2>Access Denied</h2>
        <p>You don't have permission to access this page.</p>
      </div>
    );
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="dashboard-page admin-dashboard">
      <div className="container">
        <div className="dashboard-header">
          <div className="welcome-section">
            <h1>Admin Dashboard</h1>
            <p>Manage NGO verifications and platform oversight</p>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <h3>{dashboardData.stats.totalUsers}</h3>
              <p>Total Users</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">💝</div>
            <div className="stat-content">
              <h3>{dashboardData.stats.totalDonors}</h3>
              <p>Donors</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">🏢</div>
            <div className="stat-content">
              <h3>{dashboardData.stats.totalNGOs}</h3>
              <p>Total NGOs</p>
            </div>
          </div>
          
          <div className="stat-card pending">
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <h3>{dashboardData.stats.pendingNGOs}</h3>
              <p>Pending Verification</p>
            </div>
          </div>
        </div>

        <div className="dashboard-tabs">
          <button 
            className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button 
            className={`tab-button ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => setActiveTab('pending')}
          >
            Pending NGOs ({dashboardData.pendingNGOs.length})
          </button>
          <button 
            className={`tab-button ${activeTab === 'all-ngos' ? 'active' : ''}`}
            onClick={() => setActiveTab('all-ngos')}
          >
            All NGOs ({dashboardData.allNGOs.length})
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'overview' && (
            <div className="overview-content">
              <div className="admin-overview">
                <div className="overview-cards">
                  <div className="overview-card">
                    <h3>Verification Status</h3>
                    <div className="verification-stats">
                      <div className="stat-row">
                        <span>Verified NGOs:</span>
                        <span className="stat-number verified">{dashboardData.stats.verifiedNGOs}</span>
                      </div>
                      <div className="stat-row">
                        <span>Pending Verification:</span>
                        <span className="stat-number pending">{dashboardData.stats.pendingNGOs}</span>
                      </div>
                      <div className="stat-row">
                        <span>Rejected:</span>
                        <span className="stat-number rejected">{dashboardData.stats.rejectedNGOs}</span>
                      </div>
                    </div>
                  </div>

                  <div className="overview-card">
                    <h3>Recent Activity</h3>
                    <div className="recent-activity">
                      {dashboardData.pendingNGOs.slice(0, 3).map(ngo => (
                        <div key={ngo._id} className="activity-item">
                          <span className="activity-icon">🏢</span>
                          <div className="activity-text">
                            <strong>{ngo.organizationName}</strong> registered
                            <span className="activity-date">{formatDate(ngo.createdAt)}</span>
                          </div>
                        </div>
                      ))}
                      {dashboardData.pendingNGOs.length === 0 && (
                        <p className="no-activity">No recent registrations</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pending' && (
            <div className="pending-content">
              {dashboardData.pendingNGOs.length > 0 ? (
                <div className="ngo-list">
                  {dashboardData.pendingNGOs.map(ngo => (
                    <div key={ngo._id} className="ngo-card pending-card">
                      <div className="ngo-header">
                        <div className="ngo-info">
                          <h3>{ngo.organizationName}</h3>
                          <p><strong>Contact:</strong> {ngo.name}</p>
                          <p><strong>Email:</strong> {ngo.email}</p>
                          <p><strong>Phone:</strong> {ngo.phone}</p>
                          <p><strong>Location:</strong> {ngo.location}</p>
                        </div>
                        <div className="verification-status">
                          <span className="status-badge pending">Pending</span>
                          <span className="registration-date">
                            Registered: {formatDate(ngo.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div className="ngo-description">
                        <h4>Organization Description:</h4>
                        <p>{ngo.description}</p>
                      </div>

                      <div className="verification-actions">
                        <button 
                          className="btn-approve"
                          onClick={() => handleVerifyNGO(ngo._id, 'approve')}
                        >
                          ✅ Approve
                        </button>
                        <button 
                          className="btn-reject"
                          onClick={() => openVerificationModal(ngo, 'reject')}
                        >
                          ❌ Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">✅</div>
                  <h3>No pending verifications</h3>
                  <p>All NGO applications have been reviewed</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'all-ngos' && (
            <div className="all-ngos-content">
              <div className="ngo-list">
                {dashboardData.allNGOs.map(ngo => (
                  <div key={ngo._id} className={`ngo-card ${ngo.verified ? 'verified-card' : 'unverified-card'}`}>
                    <div className="ngo-header">
                      <div className="ngo-info">
                        <h3>{ngo.organizationName}</h3>
                        <p><strong>Contact:</strong> {ngo.name}</p>
                        <p><strong>Email:</strong> {ngo.email}</p>
                        <p><strong>Location:</strong> {ngo.location}</p>
                      </div>
                      <div className="verification-status">
                        <span className={`status-badge ${ngo.verified ? 'verified' : ngo.verificationStatus === 'rejected' ? 'rejected' : 'pending'}`}>
                          {ngo.verified ? 'Verified' : ngo.verificationStatus === 'rejected' ? 'Rejected' : 'Pending'}
                        </span>
                        <span className="registration-date">
                          Registered: {formatDate(ngo.createdAt)}
                        </span>
                        {ngo.verificationDate && (
                          <span className="verification-date">
                            Verified: {formatDate(ngo.verificationDate)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="ngo-description">
                      <p>{ngo.description}</p>
                    </div>

                    {ngo.verificationStatus === 'rejected' && ngo.rejectionReason && (
                      <div className="rejection-reason">
                        <h4>Rejection Reason:</h4>
                        <p>{ngo.rejectionReason}</p>
                      </div>
                    )}

                    {!ngo.verified && ngo.verificationStatus !== 'rejected' && (
                      <div className="verification-actions">
                        <button 
                          className="btn-approve"
                          onClick={() => handleVerifyNGO(ngo._id, 'approve')}
                        >
                          ✅ Approve
                        </button>
                        <button 
                          className="btn-reject"
                          onClick={() => openVerificationModal(ngo, 'reject')}
                        >
                          ❌ Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Verification Modal */}
        {verificationModal && selectedNGO && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3>
                  {selectedNGO.action === 'approve' ? 'Approve' : 'Reject'} NGO Verification
                </h3>
                <button 
                  className="modal-close"
                  onClick={() => setVerificationModal(false)}
                >
                  ×
                </button>
              </div>

              <div className="modal-body">
                <p>
                  <strong>Organization:</strong> {selectedNGO.organizationName}
                </p>
                <p>
                  <strong>Contact:</strong> {selectedNGO.name}
                </p>

                {selectedNGO.action === 'reject' && (
                  <div className="form-group">
                    <label>Reason for rejection:</label>
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Please provide a reason for rejection..."
                      className="form-textarea"
                      required
                    />
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button 
                  className="btn-cancel"
                  onClick={() => setVerificationModal(false)}
                >
                  Cancel
                </button>
                <button 
                  className={selectedNGO.action === 'approve' ? 'btn-approve' : 'btn-reject'}
                  onClick={() => handleVerifyNGO(
                    selectedNGO._id, 
                    selectedNGO.action, 
                    selectedNGO.action === 'reject' ? rejectionReason : ''
                  )}
                  disabled={selectedNGO.action === 'reject' && !rejectionReason.trim()}
                >
                  {selectedNGO.action === 'approve' ? 'Approve NGO' : 'Reject NGO'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;