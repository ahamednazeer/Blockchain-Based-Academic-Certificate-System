import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000',
  timeout: 60000, // Increased timeout to 60 seconds for blockchain transactions
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    console.log('📡 Request interceptor triggered:');
    console.log('- URL:', config.url);
    console.log('- Method:', config.method?.toUpperCase());
    console.log('- Base URL:', config.baseURL);
    console.log('- Full URL:', `${config.baseURL}${config.url}`);
    console.log('- Token exists:', !!token);
    
    if (token && token !== 'demo-token') {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('- Authorization header added');
    } else {
      console.log('- No authorization header (no valid token)');
    }
    
    console.log('🚀 Sending request...');
    return config;
  },
  (error) => {
    console.log('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.log('🚨 API Response Error:', error.response?.status, error.message);
    
    if (error.response?.status === 401) {
      console.log('❌ 401 Unauthorized - Token expired or invalid');
      // Token is invalid or expired
      const currentUser = localStorage.getItem('currentUser');
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
      
      console.log('🔄 Redirecting to appropriate login page...');
      // Redirect to appropriate login page based on user type
      try {
        const userInfo = currentUser ? JSON.parse(currentUser) : null;
        if (userInfo && userInfo.user_type === 'student') {
          window.location.href = '/student/login';
        } else {
          window.location.href = '/login';
        }
      } catch (error) {
        // Default to admin login if parsing fails
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth utility functions
export const authUtils = {
  // Check if user is authenticated
  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    if (!token || token === 'demo-token') {
      return false;
    }
    
    // Basic JWT format validation
    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      return false;
    }
    
    // Check if token is expired
    try {
      const payload = JSON.parse(atob(tokenParts[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      console.log('🕐 Token expiration check:');
      console.log('- Current time:', currentTime, new Date(currentTime * 1000));
      console.log('- Token expires:', payload.exp, new Date(payload.exp * 1000));
      console.log('- Is expired:', payload.exp < currentTime);
      
      if (payload.exp && payload.exp < currentTime) {
        console.log('❌ Token is expired, removing from localStorage');
        localStorage.removeItem('token');
        return false;
      }
      return true;
    } catch (error) {
      console.log('❌ Token parsing error:', error);
      return false;
    }
  },
  
  // Get current user info from token
  getCurrentUser: () => {
    const token = localStorage.getItem('token');
    const userInfo = localStorage.getItem('currentUser');
    
    if (!authUtils.isAuthenticated()) {
      return null;
    }
    
    // If we have stored user info, return it
    if (userInfo) {
      try {
        return JSON.parse(userInfo);
      } catch (error) {
        console.error('Error parsing stored user info:', error);
      }
    }
    
    // Fallback to token payload
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        username: payload.sub,
        user_type: payload.user_type,
        exp: payload.exp,
      };
    } catch (error) {
      return null;
    }
  },
  
  // Set current user info
  setCurrentUser: (userInfo) => {
    localStorage.setItem('currentUser', JSON.stringify(userInfo));
  },
  
  // Set token
  setToken: (token) => {
    localStorage.setItem('token', token);
  },
  
  // Get token
  getToken: () => {
    return localStorage.getItem('token');
  },
  
  // Logout user
  logout: () => {
    const currentUser = localStorage.getItem('currentUser');
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    
    // Redirect to appropriate login page based on user type
    try {
      const userInfo = currentUser ? JSON.parse(currentUser) : null;
      if (userInfo && userInfo.user_type === 'student') {
        window.location.href = '/student/login';
      } else {
        window.location.href = '/login';
      }
    } catch (error) {
      // Default to admin login if parsing fails
      window.location.href = '/login';
    }
  },
  
  // Login user
  login: async (username, password) => {
    try {
      const response = await api.post('/admins/login', {
        username,
        password,
      });
      
      const { access_token } = response.data;
      localStorage.setItem('token', access_token);
      return { success: true, token: access_token };
    } catch (error) {
      let message = 'Login failed. Please try again.';
      
      if (error.response?.status === 401) {
        message = 'Invalid username or password';
      } else if (error.response?.status === 500) {
        message = 'Server error. Please try again later.';
      } else if (error.code === 'ECONNREFUSED' || !error.response) {
        message = 'Cannot connect to server. Please ensure the backend is running.';
      }
      
      return { success: false, error: message };
    }
  },
};

export default api;