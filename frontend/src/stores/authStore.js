import { create } from 'zustand';
import axios from 'axios';
import toast from 'react-hot-toast';

export const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (credentials) => {
    try {
      const response = await axios.post('/api/auth/login', credentials);
      if (response.data.success) {
        set({
          user: response.data.user,
          isAuthenticated: true
        });
        toast.success(`Welcome back, ${response.data.user.name}!`);
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      return { success: false, message };
    }
  },

  register: async (userData) => {
    try {
      const response = await axios.post('/api/auth/register', userData);
      if (response.data.success) {
        toast.success('Registration successful! Check your email for OTP.');
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
      return { success: false, message };
    }
  },

  logout: () => {
    set({
      user: null,
      isAuthenticated: false
    });
    toast.success('Logged out successfully');
  },

  initializeAuth: () => {
    // Skip auth check for now - just set loading to false
    set({ isLoading: false });
  },

  isAdmin: () => {
    const { user } = get();
    return user && ['admin', 'super_admin'].includes(user.role);
  }
}));