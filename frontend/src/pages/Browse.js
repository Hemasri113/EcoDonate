import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import LoadingSpinner from '../components/LoadingSpinner';
import api from '../utils/api';
import '../styles/Browse.css';

const Browse = () => {
  const { user, hasRole } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requestingItems, setRequestingItems] = useState(new Set());
  const [filters, setFilters] = useState({
    search: '',
    category: 'All',
    condition: 'All',
    location: '',
    available: true
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    hasMore: false
  });
  const [categories, setCategories] = useState([]);

  const categoryOptions = [
    'All', 'Clothing', 'Books', 'Toys', 'Electronics', 'Furniture', 'Food', 'Medical', 'Other'
  ];

  const conditionOptions = [
    'All', 'New', 'Excellent', 'Good', 'Fair'
  ];

  useEffect(() => {
    fetchItems();
    fetchCategories();
  }, [filters, pagination.currentPage]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        page: pagination.currentPage,
        limit: 12,
        available: filters.available
      });

      if (filters.search) queryParams.append('search', filters.search);
      if (filters.category !== 'All') queryParams.append('category', filters.category);
      if (filters.condition !== 'All') queryParams.append('condition', filters.condition);
      if (filters.location) queryParams.append('location', filters.location);

      const response = await api.get(`/items?${queryParams}`);
      const data = response.data;

      setItems(data.items || []);
      setPagination({
        currentPage: data.currentPage,
        totalPages: data.totalPages,
        totalItems: data.totalItems,
        hasMore: data.hasMore
      });
    } catch (error) {
      console.error('Error fetching items:', error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/items/stats/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchItems();
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      category: 'All',
      condition: 'All',
      location: '',
      available: true
    });
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handleRequestItem = async (itemId) => {
    if (!hasRole('ngo') || !user?.verified) {
      alert('Only verified NGOs can request items.');
      return;
    }

    try {
      setRequestingItems(prev => new Set([...prev, itemId]));
      
      const message = prompt('Add a message with your request (optional):');
      
      const requestData = {
        itemID: itemId,
        message: message || '',
        urgencyLevel: 'medium'
      };

      await api.post('/requests', requestData);
      
      // Update the item in the local state
      setItems(prev => prev.map(item => {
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

      alert('Request sent successfully! The donor will be notified.');
    } catch (error) {
      console.error('Error requesting item:', error);
      const message = error.response?.data?.message || 'Failed to send request';
      alert(message);
    } finally {
      setRequestingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, currentPage: newPage }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="browse-page">
      <div className="container">
        {/* Header */}
        <div className="browse-header">
          <div className="header-content">
            <h1>Browse Donations</h1>
            <p>Discover items available for donation from generous community members</p>
          </div>
          <div className="header-stats">
            <div className="stat-item">
              <span className="stat-number">{pagination.totalItems}</span>
              <span className="stat-label">Available Items</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="filters-header">
            <h3>Filter Items</h3>
            <button 
              onClick={handleClearFilters}
              className="btn btn-outline btn-sm"
            >
              <i className="fas fa-undo"></i>
              Clear Filters
            </button>
          </div>

          <div className="filters-container">
            {/* Search */}
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-input-group">
                <input
  Ό                  type="text"
                  placeholder="Search items by title, description, or tags..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="form-control search-input"
                />
                <button type="submit" className="search-btn">
                  <i className="fas fa-search"></i>
                </button>
              </div>
            </form>

            {/* Filter Options */}
            <div className="filter-options">
              <div className="filter-group">
                <label className="filter-label">Category</label>
                <select
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  className="form-control filter-select"
                >
                  {categoryOptions.map(category => (
                    <option key={category} value={category}>
                      {category}
                      {categories.find(c => c._id === category) && 
                        ` (${categories.find(c => c._id === category).count})`
                      }
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Condition</label>
                <select
                  value={filters.condition}
                  onChange={(e) => handleFilterChange('condition', e.target.value)}
                  className="form-control filter-select"
                >
                  {conditionOptions.map(condition => (
                    <option key={condition} value={condition}>{condition}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Location</label>
                <input
                  type="text"
                  placeholder="Enter city or area"
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  className="form-control"
                />
              </div>

              <div className="filter-group">
                <label className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={filters.available}
                    onChange={(e) => handleFilterChange('available', e.target.checked)}
                  />
                  <span className="checkmark"></span>
                  Available only
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="results-section">
          {loading ? (
            <LoadingSpinner text="Loading items..." />
          ) : items.length === 0 ? (
            <div className="no-results">
              <div className="no-results-icon">
                <i className="fas fa-search"></i>
              </div>
              <h3>No items found</h3>
              <p>
                {Object.values(filters).some(filter => filter && filter !== 'All' && filter !== true) 
                  ? 'Try adjusting your filters to see more results.'
                  : 'No items are currently available for donation.'
                }
              </p>
              {Object.values(filters).some(filter => filter && filter !== 'All' && filter !== true) && (
                <button onClick={handleClearFilters} className="btn btn-primary">
                  <i className="fas fa-undo"></i>
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Results Header */}
              <div className="results-header">
                <h3>
                  {pagination.totalItems} item{pagination.totalItems !== 1 ? 's' : ''} found
                  {filters.search && ` for "${filters.search}"`}
                </h3>
                <div className="results-info">
                  Showing {((pagination.currentPage - 1) * 12) + 1}-{Math.min(pagination.currentPage * 12, pagination.totalItems)} of {pagination.totalItems}
                </div>
              </div>

              {/* Items Grid */}
              <div className="items-grid">
                {items.map(item => (
                  <ItemCard
                    key={item._id}
                    item={item}
                    onRequest={handleRequestItem}
                    loading={requestingItems.has(item._id)}
                    showActions={true}
                    showDonor={true}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="pagination-btn"
                  >
                    <i className="fas fa-chevron-left"></i>
                    Previous
                  </button>
                  
                  <div className="pagination-numbers">
                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                      let pageNum;
                      if (pagination.totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (pagination.currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (pagination.currentPage >= pagination.totalPages - 2) {
                        pageNum = pagination.totalPages - 4 + i;
                      } else {
                        pageNum = pagination.currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`pagination-number ${pagination.currentPage === pageNum ? 'active' : ''}`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="pagination-btn"
                  >
                    Next
                    <i className="fas fa-chevron-right"></i>
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Quick Actions for NGOs */}
        {hasRole('ngo') && !user?.verified && (
          <div className="verification-notice">
            <div className="notice-content">
              <i className="fas fa-info-circle"></i>
              <div>
                <h4>Account Verification Required</h4>
                <p>Your NGO account needs to be verified before you can request items. Please wait for admin approval.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Browse;