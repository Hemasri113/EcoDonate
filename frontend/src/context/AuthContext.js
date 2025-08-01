import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize authentication state
  useEffect(() => {
    const initializeAuth = async () => {
      const savedToken = localStorage.getItem('token');
      
      if (savedToken) {
        try {
          // Set the token for API requests
          api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
          
          // Verify token and get user data
          const response = await api.get('/auth/me');
          setUser(response.data);
          setToken(savedToken);
        } catch (error) {
          console.error('Token verification failed:', error);
          // Remove invalid token
          localStorage.removeItem('token');
          delete api.defaults.headers.common['Authorization'];
          setToken(null);
          setUser(null);
        }
      }
      
      setIsInitialized(true);
      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Auto-refresh token before expiration
  useEffect(() => {
    if (!token || !user) return;

    const refreshToken = async () => {
      try {
        const response = await api.post('/auth/refresh-token');
        const newToken = response.data.token;
        
        localStorage.setItem('token', newToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        setToken(newToken);
        
        // Update user data if provided
        if (response.data.user) {
          setUser(response.data.user);
        }
      } catch (error) {
        console.error('Token refresh failed:', error);
        logout();
      }
    };

    // Refresh token every 6 days (token expires in 7 days)
    const refreshInterval = setInterval(refreshToken, 6 * 24 * 60 * 60 * 1000);
    
    return () => clearInterval(refreshInterval);
  }, [token, user]);

  const login = async (email, password) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password
      });

      const { token: newToken, user: userData } = response.data;
      
      // Save token to localStorage
      localStorage.setItem('token', newToken);
      
      // Set authorization header for future requests
      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      
      // Update state
      setToken(newToken);
      setUser(userData);
      
      return { success: true, user: userData };
    } catch (error) {
      console.error('Login error:', error);
      
      let message = 'Login failed. Please try again.';
      
      if (error.response?.status === 400) {
        message = error.response.data.message || 'Invalid email or password';
      } else if (error.response?.status === 429) {
        message = 'Too many login attempts. Please try again later.';
      } else if (error.response?.status >= 500) {
        message = 'Server error. Please try again later.';
      }
      
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      
      // Validate required fields
      const requiredFields = ['name', 'email', 'password', 'role'];
      const missingFields = requiredFields.filter(field => !userData[field]);
      
      if (missingFields.length > 0) {
        return { 
          success: false, 
          message: `Missing required fields: ${missingFields.join(', ')}` 
        };
      }

      // Additional validation for NGOs
      if (userData.role === 'ngo' && (!userData.description || userData.description.trim().length < 10)) {
        return { 
          success: false, 
          message: 'NGO description must be at least 10 characters long' 
        };
      }

      const response = await api.post('/auth/register', {
        ...userData,
        email: userData.email.trim().toLowerCase(),
        name: userData.name.trim()
      });
      
      const { token: newToken, user: newUser } = response.data;
      
      // Save token to localStorage
      localStorage.setItem('token', newToken);
      
      // Set authorization header for future requests
      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      
      // Update state
      setToken(newToken);
      setUser(newUser);
      
      return { success: true, user: newUser, message: response.data.message };
    } catch (error) {
      console.error('Registration error:', error);
      
      let message = 'Registration failed. Please try again.';
      
      if (error.response?.status === 400) {
        if (error.response.data.errors) {
          // Handle validation errors
          const errorMessages = error.response.data.errors.map(err => err.msg || err.message);
          message = errorMessages.join('. ');
        } else {
          message = error.response.data.message || 'Invalid registration data';
        }
      } else if (error.response?.status === 409) {
        message = 'An account with this email already exists';
      } else if (error.response?.status >= 500) {
        message = 'Server error. Please try again later.';
      }
      
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(async () => {
    try {
      // Notify server about logout (optional)
      if (token) {
        await api.post('/auth/logout').catch(() => {
          // Ignore errors on logout
        });
      }
    } catch (error) {
      // Ignore logout errors
      console.warn('Logout API call failed:', error);
    }
    
    // Remove token from localStorage
    localStorage.removeItem('token');
    
    // Remove authorization header
    delete api.defaults.headers.common['Authorization'];
    
    // Clear state
    setToken(null);
    setUser(null);
  }, [token]);

  const updateUser = useCallback((updatedUser) => {
    setUser(prevUser => ({
      ...prevUser,
      ...updatedUser
    }));
  }, []);

  const updateProfile = async (profileData) => {
    try {
      setLoading(true);
      const response = await api.put('/users/profile', profileData);
      
      const updatedUser = response.data.user;
      setUser(updatedUser);
      
      return { 
        success: true, 
        user: updatedUser, 
        message: response.data.message,
        requiresVerification: response.data.requiresVerification 
      };
    } catch (error) {
      console.error('Update profile error:', error);
      
      let message = 'Failed to update profile. Please try again.';
      
      if (error.response?.status === 400) {
        if (error.response.data.errors) {
          const errorMessages = error.response.data.errors.map(err => err.message);
          message = errorMessages.join('. ');
        } else {
          message = error.response.data.message || 'Invalid profile data';
        }
      } else if (error.response?.status >= 500) {
        message = 'Server error. Please try again later.';
      }
      
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (currentPassword, newPassword, confirmPassword) => {
    try {
      setLoading(true);
      
      if (newPassword !== confirmPassword) {
        return { success: false, message: 'Passwords do not match' };
      }
      
      if (newPassword.length < 6) {
        return { success: false, message: 'New password must be at least 6 characters long' };
      }
      
      const response = await api.put('/users/change-password', {
        currentPassword,
        newPassword,
        confirmPassword
      });
      
      return { success: true, message: response.data.message };
    } catch (error) {
      console.error('Change password error:', error);
      
      let message = 'Failed to change password. Please try again.';
      
      if (error.response?.status === 400) {
        message = error.response.data.message || 'Invalid password data';
      } else if (error.response?.status >= 500) {
        message = 'Server error. Please try again later.';
      }
      
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const checkEmailExists = async (email) => {
    try {
      const response = await api.post('/auth/check-email', {
        email: email.trim().toLowerCase()
      });
      
      return response.data;
    } catch (error) {
      console.error('Check email error:', error);
      return { exists: false, message: 'Unable to check email availability' };
    }
  };

  const requestPasswordReset = async (email) => {
    try {
      const response = await api.post('/auth/forgot-password', {
        email: email.trim().toLowerCase()
      });
      
      return { success: true, message: response.data.message };
    } catch (error) {
      console.error('Password reset request error:', error);
      
      let message = 'Failed to send password reset email. Please try again.';
      
      if (error.response?.status === 400) {
        message = error.response.data.message || 'Invalid email address';
      } else if (error.response?.status >= 500) {
        message = 'Server error. Please try again later.';
      }
      
      return { success: false, message };
    }
  };

  const deleteAccount = async (password, confirmation) => {
    try {
      setLoading(true);
      
      if (confirmation !== 'DELETE') {
        return { success: false, message: 'Please type DELETE to confirm account deletion' };
      }
      
      const response = await api.delete('/users/account', {
        data: { password, confirmation }
      });
      
      // After successful deletion, logout
      await logout();
      
      return { success: true, message: response.data.message };
    } catch (error) {
      console.error('Delete account error:', error);
      
      let message = 'Failed to delete account. Please try again.';
      
      if (error.response?.status === 400) {
        message = error.response.data.message || 'Invalid confirmation';
      } else if (error.response?.status >= 500) {
        message = 'Server error. Please try again later.';
      }
      
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Helper functions
  const isAuthenticated = useCallback(() => {
    return !!(token && user && isInitialized);
  }, [token, user, isInitialized]);

  const hasRole = useCallback((role) => {
    return user && user.role === role;
  }, [user]);

  const isVerified = useCallback(() => {
    return user && user.verified === true;
  }, [user]);

  const canAccessRoute = useCallback((requiredRole, requiresVerification = true) => {
    if (!isAuthenticated()) return false;
    
    if (requiredRole && !hasRole(requiredRole)) return false;
    
    if (requiresVerification && user?.role === 'ngo' && !isVerified()) {
      return false;
    }
    
    return true;
  }, [isAuthenticated, hasRole, user, isVerified]);

  const getUserDisplayName = useCallback(() => {
    if (!user) return 'Guest';
    return user.name || user.email || 'User';
  }, [user]);

  const getUserInitials = useCallback(() => {
    if (!user || !user.name) return 'U';
    return user.name
      .split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }, [user]);

  // Token expiration check
  const isTokenExpired = useCallback(() => {
    if (!token) return true;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch (error) {
      return true;
    }
  }, [token]);

  // Auto-logout on token expiration
  useEffect(() => {
    if (token && isTokenExpired()) {
      console.warn('Token expired, logging out...');
      logout();
    }
  }, [token, isTokenExpired, logout]);

  // Handle API errors globally
  useEffect(() => {
    const responseInterceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        // Handle 401 errors (unauthorized)
        if (error.response?.status === 401 && isAuthenticated()) {
          console.warn('Authentication failed, logging out...');
          logout();
        }
        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(responseInterceptor);
    };
  }, [isAuthenticated, logout]);

  // Context value
  const value = {
    // State
    user,
    token,
    loading,
    isInitialized,

    // Authentication methods
    login,
    register,
    logout,
    updateUser,
    updateProfile,
    changePassword,
    checkEmailExists,
    requestPasswordReset,
    deleteAccount,

    // Helper methods
    isAuthenticated,
    hasRole,
    isVerified,
    canAccessRoute,
    getUserDisplayName,
    getUserInitials,
    isTokenExpired,

    // User type checks
    isDonor: () => hasRole('donor'),
    isNGO: () => hasRole('ngo'),
    isAdmin: () => hasRole('admin'),

    // Permission checks
    canDonate: () => hasRole('donor'),
    canRequest: () => hasRole('ngo') && isVerified(),
    canManageItems: () => hasRole('donor'),
    canAccessDashboard: () => isAuthenticated(),
    canVerifyNGOs: () => hasRole('admin'),

    // User status checks
    needsVerification: () => hasRole('ngo') && !isVerified(),
    isActive: () => isAuthenticated() && (!hasRole('ngo') || isVerified()),

    // Profile completeness
    isProfileComplete: () => {
      if (!user) return false;
      
      const requiredFields = ['name', 'email'];
      const hasRequiredFields = requiredFields.every(field => user[field]);
      
      if (hasRole('ngo')) {
        return hasRequiredFields && user.description && user.description.trim().length >= 10;
      }
      
      return hasRequiredFields;
    },

    // Get user stats (cached)
    getUserStats: async () => {
      try {
        const response = await api.get('/users/dashboard/stats');
        return response.data;
      } catch (error) {
        console.error('Failed to fetch user stats:', error);
        return null;
      }
    },

    // Get user activity history
    getUserActivity: async (page = 1, limit = 20, type = null) => {
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString()
        });
        
        if (type) {
          params.append('type', type);
        }
        
        const response = await api.get(`/users/activity/history?${params}`);
        return { success: true, data: response.data };
      } catch (error) {
        console.error('Failed to fetch user activity:', error);
        return { success: false, message: 'Failed to fetch activity history' };
      }
    },

    // Refresh user data
    refreshUser: async () => {
      if (!token) return;
      
      try {
        const response = await api.get('/auth/me');
        setUser(response.data);
        return response.data;
      } catch (error) {
        console.error('Failed to refresh user data:', error);
        if (error.response?.status === 401) {
          logout();
        }
        return null;
      }
    },

    // Check if user can perform specific actions
    canPerformAction: (action) => {
      if (!isAuthenticated()) return false;
      
      const permissions = {
        'create_item': hasRole('donor'),
        'request_item': hasRole('ngo') && isVerified(),
        'approve_request': hasRole('donor'),
        'complete_request': hasRole('ngo') && isVerified(),
        'verify_ngo': hasRole('admin'),
        'view_analytics': hasRole('admin'),
        'manage_users': hasRole('admin'),
        'delete_account': isAuthenticated(),
        'update_profile': isAuthenticated()
      };
      
      return permissions[action] || false;
    },

    // Get user role display name
    getRoleDisplayName: () => {
      if (!user) return 'Guest';
      
      const roleNames = {
        'donor': 'Donor',
        'ngo': 'NGO',
        'admin': 'Administrator'
      };
      
      return roleNames[user.role] || 'User';
    },

    // Get user status for display
    getUserStatus: () => {
      if (!user) return 'Not logged in';
      
      if (hasRole('ngo')) {
        return isVerified() ? 'Verified NGO' : 'Pending Verification';
      }
      
      if (hasRole('donor')) {
        return 'Active Donor';
      }
      
      if (hasRole('admin')) {
        return 'Administrator';
      }
      
      return 'Active User';
    },

    // Format user joining date
    getJoinDate: () => {
      if (!user || !user.createdAt) return null;
      
      return new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    },

    // Get time since joining
    getTimeSinceJoining: () => {
      if (!user || !user.createdAt) return null;
      
      const joinDate = new Date(user.createdAt);
      const now = new Date();
      const diffTime = Math.abs(now - joinDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 30) {
        return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
      } else if (diffDays < 365) {
        const months = Math.floor(diffDays / 30);
        return `${months} month${months !== 1 ? 's' : ''} ago`;
      } else {
        const years = Math.floor(diffDays / 365);
        return `${years} year${years !== 1 ? 's' : ''} ago`;
      }
    }
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};