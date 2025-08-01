import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import LoadingSpinner from '../components/LoadingSpinner';
import api from '../utils/api';
import '../styles/Dashboard.css';

const DonorDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [myItems, setMyItems] = useState([]);
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({
    totalItems: 0,
    totalRequests: 0,
    completedDonations: 0,
    impactScore: 0
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [itemsRes, requestsRes, statsRes] = await Promise.all([
        api.get('/items/my/items'),
        api.get('/requests/donor/received'),
        api.get('/requests/stats/overview')
      ]);

      setMyItems(itemsRes.data.items || []);
      setRequests(requestsRes.data.requests || []);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAction = async (requestId, status, response = '') => {
    try {
      setActionLoading(true);
      await api.put(`/requests/${requestId}/status`, {
        status,
        donorResponse: response,
        pickupDate: status === 'approved' ? new Date().toISOString() : undefined
      });

      // Update requests in state
      setRequests(prev => prev.map(req => 
        req._id === requestId 
          ? { ...req, status, donorResponse: response }
          : req
      ));

      // Update items in state if approved
      if (status === 'approved') {
        setMyItems(prev => prev.map(item => {
          const request = requests.find(r => r._id === requestId);
          if (request && item._id === request.itemID._id) {
            return { ...item, isAvailable: false };
          }
          return item;
        }));
      }

      alert(`Request ${status} successfully!`);
    } catch (error) {
      console.error('Error updating request:', error);
      alert('Failed to update request');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    try {
      setActionLoading(true);
      await api.delete(`/items/${itemId}`);
      setMyItems(prev => prev.filter(item => item._id !== itemId));
      alert('Item deleted successfully!');
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Failed to delete item');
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
              <p>Manage your donations and track your impact</p>
            </div>
            <Link to="/add-item" className="btn btn-primary">
              <i className="fas fa-plus"></i>
              Add New Item
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon items">
              <i className="fas fa-box"></i>
            </div>
            <div className="stat-content">
              <div className="stat-number">{myItems.length}</div>
              <div className="stat-label">Items Listed</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon requests">
              <i className="fas fa-hand-paper"></i>
            </div>
            <div className="stat-content">
              <div className="stat-number">{requests.length}</div>
              <div className="stat-label">Total Requests</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon completed">
              <i className="fas fa-check-circle"></i>
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.completed || 0}</div>
              <div className="stat-label">Completed</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon impact">
              <i className="fas fa-heart"></i>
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
            className={`tab-btn ${activeTab === 'items' ? 'active' : ''}`}
            onClick={() => setActiveTab('items')}
          >
            <i className="fas fa-box"></i>
            My Items ({myItems.length})
          </button>
          <button
            className={`tab-btn ${activeTab === 'requests' ? 'active' : ''}`}
            onClick={() => setActiveTab('requests')}
          >
            <i className="fas fa-hand-paper"></i>
            Requests ({requests.filter(r => r.status === 'pending').length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'overview' && (
            <div className="overview-tab">
              {/* Recent Activity */}
              <div className="overview-section">
                <h3>Recent Activity</h3>
                {requests.length === 0 ? (
                  <div className="empty-state">
                    <i className="fas fa-clock"></i>
                    <h4>No recent activity</h4>
                    <p>Your donation requests will appear here</p>
                  </div>
                ) : (
                  <div className="activity-list">
                    {requests.slice(0, 5).map(request => (
                      <div key={request._id} className="activity-item">
                        <div className="activity-icon">
                          <i className="fas fa-hand-paper"></i>
                        </div>
                        <div className="activity-content">
                          <div className="activity-title">
                            Request from {request.ngoID?.name || 'NGO'}
                          </div>
                          <div className="activity-subtitle">
                            {request.itemID?.title || 'Item'}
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

              {/* Quick Actions */}
              <div className="overview-section">
                <h3>Quick Actions</h3>
                <div className="quick-actions">
                  <Link to="/add-item" className="quick-action-card">
                    <i className="fas fa-plus"></i>
                    <span>Add New Item</span>
                  </Link>
                  <Link to="/browse" className="quick-action-card">
                    <i className="fas fa-search"></i>
                    <span>Browse Platform</span>
                  </Link>
                  <button 
                    onClick={() => setActiveTab('requests')}
                    className="quick-action-card"
                  >
                    <i className="fas fa-bell"></i>
                    <span>Check Requests</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'items' && (
            <div className="items-tab">
              <div className="tab-header">
                <h3>My Items</h3>
                <Link to="/add-item" className="btn btn-primary btn-sm">
                  <i className="fas fa-plus"></i>
                  Add Item
                </Link>
              </div>
              
              {myItems.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-box-open"></i>
                  <h4>No items yet</h4>
                  <p>Start by adding your first donation item</p>
                  <Link to="/add-item" className="btn btn-primary">
                    <i className="fas fa-plus"></i>
                    Add Your First Item
                  </Link>
                </div>
              ) : (
                <div className="items-grid">
                  {myItems.map(item => (
                    <ItemCard
                      key={item._id}
                      item={item}
                      onDelete={handleDeleteItem}
                      loading={actionLoading}
                      showActions={true}
                      showDonor={false}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="requests-tab">
              <div className="tab-header">
                <h3>Donation Requests</h3>
                <div className="request-filters">
                  <button className="filter-btn active">All</button>
                  <button className="filter-btn">Pending</button>
                  <button className="filter-btn">Approved</button>
                  <button className="filter-btn">Completed</button>
                </div>
              </div>

              {requests.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-hand-paper"></i>
                  <h4>No requests yet</h4>
                  <p>Requests for your items will appear here</p>
                </div>
              ) : (
                <div className="requests-list">
                  {requests.map(request => (
                    <div key={request._id} className="request-card">
                      <div className="request-header">
                        <div className="request-info">
                          <h4>{request.itemID?.title || 'Item'}</h4>
                          <p>Requested by {request.ngoID?.name || 'NGO'}</p>
                          <span className="request-time">
                            {formatDate(request.createdAt)}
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

                      {request.status === 'pending' && (
                        <div className="request-actions">
                          <button
                            onClick={() => {
                              const response = prompt('Add a response message (optional):');
                              handleRequestAction(request._id, 'approved', response || '');
                            }}
                            className="btn btn-success btn-sm"
                            disabled={actionLoading}
                          >
                            <i className="fas fa-check"></i>
                            Approve
                          </button>
                          <button
                            onClick={() => {
                              const response = prompt('Reason for rejection (optional):');
                              handleRequestAction(request._id, 'rejected', response || '');
                            }}
                            className="btn btn-danger btn-sm"
                            disabled={actionLoading}
                          >
                            <i className="fas fa-times"></i>
                            Reject
                          </button>
                        </div>
                      )}

                      {request.donorResponse && (
                        <div className="donor-response">
                          <strong>Your response:</strong>
                          <p>{request.donorResponse}</p>
                        </div>
                      )}

                      {request.status === 'approved' && (
                        <div className="pickup-info">
                          <div className="pickup-notice">
                            <i className="fas fa-truck"></i>
                            <span>Pickup coordination in progress</span>
                          </div>
                          <div className="ngo-contact">
                            <strong>NGO Contact:</strong>
                            <p>
                              {request.ngoID?.email && (
                                <a href={`mailto:${request.ngoID.email}`}>
                                  {request.ngoID.email}
                                </a>
                              )}
                              {request.ngoID?.phone && (
                                <span> • {request.ngoID.phone}</span>
                              )}
                            </p>
                          </div>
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

export default DonorDashboard;