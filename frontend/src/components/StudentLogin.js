import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Link,
  Divider,
  Tab,
  Tabs,
  CircularProgress,
} from '@mui/material';
import {
  School as SchoolIcon,
  Person as PersonIcon,
  AdminPanelSettings as AdminIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { authUtils } from '../utils/auth';
import MetaMaskConnect from './MetaMaskConnect';

function StudentLogin() {
  const [tab, setTab] = useState(0); // 0 for student, 1 for admin
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [registerData, setRegisterData] = useState({
    username: '',
    password: '',
    email: '',
    full_name: '',
    wallet_address: '',
  });
  const [showRegister, setShowRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleTabChange = (event, newValue) => {
    setTab(newValue);
    setError('');
    setFormData({ username: '', password: '' });
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegisterInputChange = (e) => {
    setRegisterData({
      ...registerData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = tab === 0 ? '/students/login' : '/admins/login';
      const response = await axios.post(`http://localhost:8000${endpoint}`, formData);
      
      const { access_token, student } = response.data;
      
      // Store token and user info
      authUtils.setToken(access_token);
      if (student) {
        // Add user_type to student object for proper routing
        const studentWithType = { ...student, user_type: 'student' };
        authUtils.setCurrentUser(studentWithType);
      }
      
      // Navigate based on user type
      if (tab === 0) {
        navigate('/student/dashboard');
      } else {
        navigate('/admin/dashboard');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await axios.post('http://localhost:8000/students/register', registerData);
      setShowRegister(false);
      setError('');
      // Show success message or automatically log in
      alert('Registration successful! You can now log in.');
    } catch (error) {
      console.error('Registration error:', error);
      setError(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  // Handle MetaMask wallet connection
  const handleWalletConnected = (walletAddress) => {
    console.log('🦊 Wallet connected:', walletAddress);
    setRegisterData(prevData => ({
      ...prevData,
      wallet_address: walletAddress,
    }));
  };

  const handleWalletDisconnected = () => {
    console.log('🦊 Wallet disconnected');
    setRegisterData(prevData => ({
      ...prevData,
      wallet_address: '',
    }));
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        p: 2,
      }}
    >
      <Card sx={{ maxWidth: 500, width: '100%', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}>
        <CardContent sx={{ p: 4 }}>
          <Box textAlign="center" mb={3}>
            <SchoolIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
              Certificate System
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Secure blockchain-based academic certificates
            </Typography>
          </Box>

          <Tabs
            value={tab}
            onChange={handleTabChange}
            variant="fullWidth"
            sx={{ mb: 3 }}
          >
            <Tab
              icon={<PersonIcon />}
              label="Student"
              iconPosition="start"
            />
            <Tab
              icon={<AdminIcon />}
              label="Admin"
              iconPosition="start"
            />
          </Tabs>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {tab === 0 && !showRegister && (
            <Box component="form" onSubmit={handleLogin}>
              <TextField
                fullWidth
                label="Username"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                margin="normal"
                required
                autoFocus
              />
              <TextField
                fullWidth
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleInputChange}
                margin="normal"
                required
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2, py: 1.5 }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Sign In as Student'}
              </Button>
              
              <Box textAlign="center">
                <Typography variant="body2" color="text.secondary">
                  Don't have an account?{' '}
                  <Link
                    component="button"
                    type="button"
                    onClick={() => setShowRegister(true)}
                    sx={{ textDecoration: 'none' }}
                  >
                    Register here
                  </Link>
                </Typography>
              </Box>
            </Box>
          )}

          {tab === 0 && showRegister && (
            <Box component="form" onSubmit={handleRegister}>
              <Typography variant="h6" gutterBottom sx={{ textAlign: 'center', mb: 2 }}>
                Student Registration
              </Typography>
              
              <TextField
                fullWidth
                label="Username"
                name="username"
                value={registerData.username}
                onChange={handleRegisterInputChange}
                margin="normal"
                required
                autoFocus
              />
              <TextField
                fullWidth
                label="Full Name"
                name="full_name"
                value={registerData.full_name}
                onChange={handleRegisterInputChange}
                margin="normal"
                required
              />
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={registerData.email}
                onChange={handleRegisterInputChange}
                margin="normal"
                required
              />
              
              {/* MetaMask Integration */}
              <Box sx={{ my: 2 }} onClick={(e) => e.stopPropagation()}>
                <MetaMaskConnect
                  onWalletConnected={handleWalletConnected}
                  onWalletDisconnected={handleWalletDisconnected}
                  autoFill={true}
                  targetField="wallet_address"
                  buttonText="Connect MetaMask to Auto-Fill"
                />
              </Box>
              
              <TextField
                fullWidth
                label="Wallet Address"
                name="wallet_address"
                value={registerData.wallet_address}
                onChange={handleRegisterInputChange}
                margin="normal"
                required
                helperText="Connect MetaMask above to auto-fill, or enter manually"
              />
              <TextField
                fullWidth
                label="Password"
                name="password"
                type="password"
                value={registerData.password}
                onChange={handleRegisterInputChange}
                margin="normal"
                required
              />
              
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2, py: 1.5 }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Register'}
              </Button>
              
              <Box textAlign="center">
                <Typography variant="body2" color="text.secondary">
                  Already have an account?{' '}
                  <Link
                    component="button"
                    type="button"
                    onClick={() => setShowRegister(false)}
                    sx={{ textDecoration: 'none' }}
                  >
                    Sign in here
                  </Link>
                </Typography>
              </Box>
            </Box>
          )}

          {tab === 1 && (
            <Box component="form" onSubmit={handleLogin}>
              <TextField
                fullWidth
                label="Admin Username"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                margin="normal"
                required
                autoFocus
              />
              <TextField
                fullWidth
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleInputChange}
                margin="normal"
                required
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2, py: 1.5 }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Sign In as Admin'}
              </Button>
            </Box>
          )}

          <Divider sx={{ my: 3 }} />
          
          <Box textAlign="center">
            <Typography variant="body2" color="text.secondary">
              Need help? Contact your institution's IT support
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default StudentLogin;