import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, setAuthToken, getUserData, setUserData, clearAuthData } from '../services/api';
import { toast } from 'react-toastify';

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
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check if user is authenticated on app load
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const userData = getUserData();

        if (token && userData) {
          try {
            // Verify token is still valid
            await authAPI.verifyToken();
            setUser(userData);
            setIsAuthenticated(true);
          } catch (verifyError) {
            // Token is invalid, clear auth data
            console.log('Token verification failed:', verifyError);
            clearAuthData();
            setUser(null);
            setIsAuthenticated(false);
          }
        } else {
          // No token or user data
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (error) {
        // Clear auth data on error
        console.log('Auth initialization error:', error);
        clearAuthData();
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    try {
      setLoading(true);
      const response = await authAPI.login(email, password);
      
      const { access_token, admin: userData } = response;
      
      // Store tokens and user data
      localStorage.setItem('access_token', access_token);
      if (response.refresh_token) {
        localStorage.setItem('refresh_token', response.refresh_token);
      }
      setUserData(userData);
      
      // Update state
      setUser(userData);
      setIsAuthenticated(true);
      
      toast.success('Login successful!');
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Login failed';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await authAPI.logout();
    } catch (error) {
      // Ignore logout errors
    } finally {
      // Clear local state regardless of API call result
      clearAuthData();
      setUser(null);
      setIsAuthenticated(false);
      setLoading(false);
      toast.success('Logged out successfully');
    }
  };

  const updateProfile = async () => {
    try {
      const response = await authAPI.getProfile();
      const userData = response.admin;
      setUserData(userData);
      setUser(userData);
      return userData;
    } catch (error) {
      toast.error('Failed to update profile');
      throw error;
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      await authAPI.changePassword(currentPassword, newPassword);
      toast.success('Password changed successfully');
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to change password';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
    updateProfile,
    changePassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;