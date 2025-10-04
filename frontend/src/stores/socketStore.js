import { create } from 'zustand';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export const useSocketStore = create((set, get) => ({
  socket: null,
  isConnected: false,
  notifications: [],
  
  // Initialize socket connection
  initializeSocket: () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling']
    });
    
    socket.on('connect', () => {
      console.log('Socket connected');
      set({ socket, isConnected: true });
      
      // Join user room for personalized notifications
      const userId = JSON.parse(localStorage.getItem('auth-storage') || '{}')?.state?.user?.id;
      if (userId) {
        socket.emit('join-room', userId);
      }
    });
    
    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      set({ isConnected: false });
    });
    
    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      set({ isConnected: false });
    });
    
    // Listen for real-time notifications
    socket.on('notification', (notification) => {
      set(state => ({
        notifications: [notification, ...state.notifications.slice(0, 49)] // Keep last 50
      }));
      
      // Show toast notification
      toast.success(notification.title, {
        duration: 5000,
        icon: '🔔'
      });
    });
    
    // Listen for grievance updates
    socket.on('grievance_submitted', (data) => {
      toast.success(`Grievance ${data.grievance.trackingId} submitted successfully!`, {
        duration: 5000,
        icon: '✅'
      });
    });
    
    socket.on('status_updated', (data) => {
      toast.info(`Grievance ${data.trackingId} status updated to: ${data.newStatus}`, {
        duration: 5000,
        icon: '📋'
      });
    });
    
    socket.on('comment_added', (data) => {
      toast.info(`New comment on grievance ${data.trackingId}`, {
        duration: 4000,
        icon: '💬'
      });
    });
    
    socket.on('grievance_assigned', (data) => {
      toast.info(`New grievance assigned: ${data.trackingId}`, {
        duration: 5000,
        icon: '📝'
      });
    });
    
    set({ socket });
  },
  
  // Disconnect socket
  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, isConnected: false });
    }
  },
  
  // Emit event
  emit: (event, data) => {
    const { socket, isConnected } = get();
    if (socket && isConnected) {
      socket.emit(event, data);
    }
  },
  
  // Join room
  joinRoom: (roomId) => {
    const { socket, isConnected } = get();
    if (socket && isConnected) {
      socket.emit('join-room', roomId);
    }
  },
  
  // Leave room
  leaveRoom: (roomId) => {
    const { socket, isConnected } = get();
    if (socket && isConnected) {
      socket.emit('leave-room', roomId);
    }
  },
  
  // Clear notifications
  clearNotifications: () => {
    set({ notifications: [] });
  },
  
  // Remove specific notification
  removeNotification: (notificationId) => {
    set(state => ({
      notifications: state.notifications.filter(n => n.id !== notificationId)
    }));
  },
  
  // Get unread notification count
  getUnreadCount: () => {
    const { notifications } = get();
    return notifications.filter(n => !n.isRead).length;
  }
}));