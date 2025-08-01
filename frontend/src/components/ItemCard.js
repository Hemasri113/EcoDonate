import React from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/ItemCard.css';

const ItemCard = ({ 
  item, 
  onRequest, 
  onEdit, 
  onDelete, 
  showActions = true, 
  showDonor = true,
  loading = false 
}) => {
  const { user, hasRole } = useAuth();

  const getConditionColor = (condition) => {
    const colors = {
      'New': '#48bb78',
      'Excellent': '#4299e1',
      'Good': '#ed8936',
      'Fair': '#f56565'
    };
    return colors[condition] || '#718096';
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'Clothing': 'fas fa-tshirt',
      'Books': 'fas fa-book',
      'Toys': 'fas fa-gamepad',
      'Electronics': 'fas fa-laptop',
      'Furniture': 'fas fa-couch',
      'Food': 'fas fa-utensils',
      'Medical': 'fas fa-heartbeat',
      'Other': 'fas fa-box'
    };
    return icons[category] || 'fas fa-box';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleRequest = () => {
    if (onRequest && !loading) {
      onRequest(item._id);
    }
  };

  const handleEdit = () => {
    if (onEdit && !loading) {
      onEdit(item._id);
    }
  };

  const handleDelete = () => {
    if (onDelete && !loading && window.confirm('Are you sure you want to delete this item?')) {
      onDelete(item._id);
    }
  };

  const isOwner = user && item.donorID && (item.donorID._id === user.id || item.donorID === user.id);
  const canRequest = hasRole('ngo') && user?.verified && !isOwner && item.isAvailable;
  const alreadyRequested = item.requestedBy?.some(req => 
    req.ngoID === user?.id || req.ngoID?._id === user?.id
  );

  return (
    <div className="item-card">
      {/* Image Section */}
      <div className="item-image">
        {item.imageURL ? (
          <img 
            src={`${process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000'}${item.imageURL}`}
            alt={item.title}
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div 
          className="item-image-placeholder" 
          style={{ display: item.imageURL ? 'none' : 'flex' }}
        >
          <i className={getCategoryIcon(item.category)}></i>
        </div>
        
        {/* Status Badge */}
        <div className="item-badges">
          {!item.isAvailable && (
            <span className="status-badge unavailable">
              <i className="fas fa-times"></i>
              Not Available
            </span>
          )}
          {item.urgency === 'high' && (
            <span className="status-badge urgent">
              <i className="fas fa-exclamation"></i>
              Urgent
            </span>
          )}
        </div>

        {/* Category Badge */}
        <div className="category-badge">
          <i className={getCategoryIcon(item.category)}></i>
          {item.category}
        </div>
      </div>

      {/* Content Section */}
      <div className="item-content">
        <div className="item-header">
          <h3 className="item-title">{item.title}</h3>
          <div 
            className="condition-badge"
            style={{ backgroundColor: getConditionColor(item.condition) }}
          >
            {item.condition}
          </div>
        </div>

        <p className="item-description">
          {item.description.length > 100 
            ? `${item.description.substring(0, 100)}...` 
            : item.description
          }
        </p>

        <div className="item-details">
          <div className="detail-item">
            <i className="fas fa-map-marker-alt"></i>
            <span>{item.location}</span>
          </div>
          
          {item.quantity > 1 && (
            <div className="detail-item">
              <i className="fas fa-layer-group"></i>
              <span>Qty: {item.quantity}</span>
            </div>
          )}
          
          <div className="detail-item">
            <i className="fas fa-calendar-alt"></i>
            <span>{formatDate(item.createdAt)}</span>
          </div>
        </div>

        {/* Tags */}
        {item.tags && item.tags.length > 0 && (
          <div className="item-tags">
            {item.tags.slice(0, 3).map((tag, index) => (
              <span key={index} className="tag">
                {tag}
              </span>
            ))}
            {item.tags.length > 3 && (
              <span className="tag-more">+{item.tags.length - 3} more</span>
            )}
          </div>
        )}

        {/* Donor Info */}
        {showDonor && item.donorID && (
          <div className="donor-info">
            <div className="donor-avatar">
              <i className="fas fa-user"></i>
            </div>
            <div className="donor-details">
              <span className="donor-name">
                {typeof item.donorID === 'object' ? item.donorID.name : 'Anonymous Donor'}
              </span>
              <span className="donor-label">Donor</span>
            </div>
          </div>
        )}

        {/* Request Info */}
        {item.requestedBy && item.requestedBy.length > 0 && isOwner && (
          <div className="request-info">
            <i className="fas fa-hand-paper"></i>
            <span>{item.requestedBy.length} request{item.requestedBy.length !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      {/* Actions */}
      {showActions && (
        <div className="item-actions">
          {isOwner ? (
            // Owner actions (Donor)
            <div className="owner-actions">
              <button 
                onClick={handleEdit}
                className="btn btn-outline btn-sm"
                disabled={loading}
              >
                <i className="fas fa-edit"></i>
                Edit
              </button>
              <button 
                onClick={handleDelete}
                className="btn btn-danger btn-sm"
                disabled={loading}
              >
                <i className="fas fa-trash"></i>
                Delete
              </button>
            </div>
          ) : canRequest ? (
            // NGO actions
            <div className="ngo-actions">
              {alreadyRequested ? (
                <button className="btn btn-outline btn-sm" disabled>
                  <i className="fas fa-clock"></i>
                  Request Sent
                </button>
              ) : (
                <button 
                  onClick={handleRequest}
                  className="btn btn-primary btn-sm"
                  disabled={loading || !item.isAvailable}
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i>
                      Requesting...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-hand-paper"></i>
                      Request Item
                    </>
                  )}
                </button>
              )}
            </div>
          ) : (
            // Public view actions
            <div className="public-actions">
              {!item.isAvailable && (
                <span className="unavailable-text">
                  <i className="fas fa-info-circle"></i>
                  This item is no longer available
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="item-loading-overlay">
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemCard;