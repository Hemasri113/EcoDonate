import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import '../styles/AddItem.css';

const AddItem = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Clothing',
    condition: 'Good',
    location: '',
    tags: '',
    quantity: 1,
    urgency: 'medium'
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const categoryOptions = [
    { value: 'Clothing', icon: 'fas fa-tshirt', description: 'Clothes, shoes, accessories' },
    { value: 'Books', icon: 'fas fa-book', description: 'Educational books, novels, magazines' },
    { value: 'Toys', icon: 'fas fa-gamepad', description: 'Toys, games, sports equipment' },
    { value: 'Electronics', icon: 'fas fa-laptop', description: 'Phones, computers, gadgets' },
    { value: 'Furniture', icon: 'fas fa-couch', description: 'Chairs, tables, home items' },
    { value: 'Food', icon: 'fas fa-utensils', description: 'Non-perishable food items' },
    { value: 'Medical', icon: 'fas fa-heartbeat', description: 'Medical supplies, equipment' },
    { value: 'Other', icon: 'fas fa-box', description: 'Other useful items' }
  ];

  const conditionOptions = [
    { value: 'New', description: 'Brand new, never used', color: '#48bb78' },
    { value: 'Excellent', description: 'Like new, minimal wear', color: '#4299e1' },
    { value: 'Good', description: 'Well maintained, some wear', color: '#ed8936' },
    { value: 'Fair', description: 'Functional, shows wear', color: '#f56565' }
  ];

  const urgencyOptions = [
    { value: 'low', label: 'Low', description: 'Can wait, no rush' },
    { value: 'medium', label: 'Medium', description: 'Moderate priority' },
    { value: 'high', label: 'High', description: 'Urgent, needed soon' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!allowedTypes.includes(file.type)) {
        setError('Please select a valid image file (JPEG, PNG, GIF)');
        return;
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }

      setImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    document.getElementById('image').value = '';
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError('Title is required');
      return false;
    }
    if (!formData.description.trim()) {
      setError('Description is required');
      return false;
    }
    if (!formData.location.trim()) {
      setError('Location is required');
      return false;
    }
    if (formData.quantity < 1) {
      setError('Quantity must be at least 1');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const submitFormData = new FormData();
      
      // Append form fields
      Object.keys(formData).forEach(key => {
        submitFormData.append(key, formData[key]);
      });
      
      // Append image if selected
      if (image) {
        submitFormData.append('image', image);
      }

      const response = await api.post('/items', submitFormData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess('Item added successfully! Redirecting to your dashboard...');
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        category: 'Clothing',
        condition: 'Good',
        location: '',
        tags: '',
        quantity: 1,
        urgency: 'medium'
      });
      setImage(null);
      setImagePreview(null);

      // Redirect after success
      setTimeout(() => {
        navigate('/donor/dashboard');
      }, 2000);

    } catch (error) {
      console.error('Error adding item:', error);
      const message = error.response?.data?.message || 'Failed to add item';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-item-page">
      <div className="container">
        <div className="add-item-header">
          <h1>Add New Item</h1>
          <p>Share your items with NGOs and help make a difference in your community</p>
        </div>

        <div className="add-item-content">
          <form onSubmit={handleSubmit} className="add-item-form">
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

            {/* Basic Information */}
            <div className="form-section">
              <h3>Basic Information</h3>
              
              <div className="form-group">
                <label htmlFor="title" className="form-label required">
                  <i className="fas fa-tag"></i>
                  Item Title
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="e.g., Winter Jacket, Educational Books, Laptop"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description" className="form-label required">
                  <i className="fas fa-align-left"></i>
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Describe the item, its condition, and any special details..."
                  rows="4"
                  required
                />
                <div className="character-count">
                  {formData.description.length}/500 characters
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="quantity" className="form-label">
                    <i className="fas fa-layer-group"></i>
                    Quantity
                  </label>
                  <input
                    type="number"
                    id="quantity"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    className="form-control"
                    min="1"
                    max="100"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="location" className="form-label required">
                    <i className="fas fa-map-marker-alt"></i>
                    Location
                  </label>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    className="form-control"
                    placeholder="City, State or Area"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Category Selection */}
            <div className="form-section">
              <h3>Category</h3>
              <div className="category-grid">
                {categoryOptions.map(category => (
                  <label key={category.value} className="category-option">
                    <input
                      type="radio"
                      name="category"
                      value={category.value}
                      checked={formData.category === category.value}
                      onChange={handleChange}
                    />
                    <div className="category-card">
                      <i className={category.icon}></i>
                      <h4>{category.value}</h4>
                      <p>{category.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Condition Selection */}
            <div className="form-section">
              <h3>Condition</h3>
              <div className="condition-options">
                {conditionOptions.map(condition => (
                  <label key={condition.value} className="condition-option">
                    <input
                      type="radio"
                      name="condition"
                      value={condition.value}
                      checked={formData.condition === condition.value}
                      onChange={handleChange}
                    />
                    <div className="condition-card">
                      <div 
                        className="condition-indicator"
                        style={{ backgroundColor: condition.color }}
                      ></div>
                      <div className="condition-info">
                        <h4>{condition.value}</h4>
                        <p>{condition.description}</p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Additional Details */}
            <div className="form-section">
              <h3>Additional Details</h3>
              
              <div className="form-group">
                <label htmlFor="urgency" className="form-label">
                  <i className="fas fa-exclamation-triangle"></i>
                  Urgency Level
                </label>
                <select
                  id="urgency"
                  name="urgency"
                  value={formData.urgency}
                  onChange={handleChange}
                  className="form-control"
                >
                  {urgencyOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label} - {option.description}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="tags" className="form-label">
                  <i className="fas fa-tags"></i>
                  Tags (optional)
                </label>
                <input
                  type="text"
                  id="tags"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="e.g., winter, children, large, brand-new (separate with commas)"
                />
                <div className="form-help">
                  Add tags to help NGOs find your item more easily
                </div>
              </div>
            </div>

            {/* Image Upload */}
            <div className="form-section">
              <h3>Add Photo (Optional)</h3>
              <div className="image-upload-section">
                {!imagePreview ? (
                  <div className="image-upload-area">
                    <input
                      type="file"
                      id="image"
                      accept="image/jpeg,image/jpg,image/png,image/gif"
                      onChange={handleImageChange}
                      className="image-input"
                    />
                    <label htmlFor="image" className="image-upload-label">
                      <i className="fas fa-cloud-upload-alt"></i>
                      <span>Click to upload image</span>
                      <small>JPEG, PNG, GIF up to 5MB</small>
                    </label>
                  </div>
                ) : (
                  <div className="image-preview">
                    <img src={imagePreview} alt="Preview" />
                    <div className="image-preview-overlay">
                      <button
                        type="button"
                        onClick={removeImage}
                        className="remove-image-btn"
                      >
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Form Actions */}
            <div className="form-actions">
              <button
                type="button"
                onClick={() => navigate('/donor/dashboard')}
                className="btn btn-outline btn-lg"
                disabled={loading}
              >
                <i className="fas fa-arrow-left"></i>
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Adding Item...
                  </>
                ) : (
                  <>
                    <i className="fas fa-plus"></i>
                    Add Item
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Tips Sidebar */}
          <div className="tips-sidebar">
            <div className="tips-card">
              <h4>
                <i className="fas fa-lightbulb"></i>
                Tips for Better Donations
              </h4>
              <ul>
                <li>Use clear, descriptive titles</li>
                <li>Add detailed descriptions</li>
                <li>Include high-quality photos</li>
                <li>Be honest about item condition</li>
                <li>Add relevant tags for visibility</li>
                <li>Specify pickup location clearly</li>
              </ul>
            </div>

            <div className="impact-card">
              <h4>
                <i className="fas fa-heart"></i>
                Your Impact
              </h4>
              <p>
                Every item you donate can make a significant difference in someone's life. 
                Your generosity helps build stronger, more caring communities.
              </p>
              <div className="impact-stats">
                <div className="impact-stat">
                  <span className="impact-number">1</span>
                  <span className="impact-label">Item Donated</span>
                </div>
                <div className="impact-stat">
                  <span className="impact-number">3+</span>
                  <span className="impact-label">Lives Touched</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddItem;