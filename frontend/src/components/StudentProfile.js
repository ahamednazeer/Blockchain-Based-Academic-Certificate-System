import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  AccountBalanceWallet as WalletIcon,
  School as SchoolIcon,
  CalendarToday as CalendarIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { authUtils } from '../utils/auth';

function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProfile();
    fetchCertificates();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = authUtils.getToken();
      const response = await axios.get('http://localhost:8000/students/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Failed to load profile');
    }
  };

  const fetchCertificates = async () => {
    try {
      const token = authUtils.getToken();
      const response = await axios.get('http://localhost:8000/students/certificates', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCertificates(response.data);
    } catch (error) {
      console.error('Error fetching certificates:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'issued':
        return 'success';
      case 'revoked':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'issued':
        return <CheckCircleIcon color="success" />;
      case 'revoked':
        return <CancelIcon color="error" />;
      default:
        return <SchoolIcon color="primary" />;
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
        My Profile
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Profile Information */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: 'fit-content' }}>
            <CardContent sx={{ textAlign: 'center', p: 4 }}>
              <Avatar
                sx={{
                  width: 120,
                  height: 120,
                  bgcolor: 'primary.main',
                  fontSize: '3rem',
                  mx: 'auto',
                  mb: 2
                }}
              >
                {profile?.full_name?.charAt(0) || 'S'}
              </Avatar>
              
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
                {profile?.full_name || 'Student Name'}
              </Typography>
              
              <Typography variant="body1" color="text.secondary" gutterBottom>
                Student ID: {profile?.username || 'N/A'}
              </Typography>
              
              <Chip
                label="Active Student"
                color="success"
                variant="outlined"
                sx={{ mt: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Contact Information */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PersonIcon color="primary" />
                Contact Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <List>
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon>
                    <EmailIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Email Address"
                    secondary={profile?.email || 'Not provided'}
                  />
                </ListItem>
                
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon>
                    <WalletIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Wallet Address"
                    secondary={
                      <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                        {profile?.wallet_address || 'Not set'}
                      </Typography>
                    }
                  />
                </ListItem>
                
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon>
                    <CalendarIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Member Since"
                    secondary={profile?.created_at ? formatDate(profile.created_at) : 'N/A'}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>

          {/* Certificate Summary */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <SchoolIcon color="primary" />
                Certificate Summary
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={4}>
                  <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.50' }}>
                    <Typography variant="h4" color="primary" sx={{ fontWeight: 'bold' }}>
                      {certificates.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={4}>
                  <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'success.50' }}>
                    <Typography variant="h4" color="success.main" sx={{ fontWeight: 'bold' }}>
                      {certificates.filter(cert => cert.status === 'issued').length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Active
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={4}>
                  <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'error.50' }}>
                    <Typography variant="h4" color="error.main" sx={{ fontWeight: 'bold' }}>
                      {certificates.filter(cert => cert.status === 'revoked').length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Revoked
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>

              {certificates.length > 0 ? (
                <List>
                  {certificates.slice(0, 5).map((cert, index) => (
                    <React.Fragment key={cert.id}>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemIcon>
                          {getStatusIcon(cert.status)}
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box display="flex" alignItems="center" gap={1}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                                {cert.degree}
                              </Typography>
                              <Chip
                                label={cert.status}
                                size="small"
                                color={getStatusColor(cert.status)}
                                variant="outlined"
                              />
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                Year: {cert.year} • Issued: {formatDate(cert.created_at)}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < Math.min(certificates.length, 5) - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                  {certificates.length > 5 && (
                    <ListItem sx={{ px: 0, justifyContent: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        ... and {certificates.length - 5} more certificates
                      </Typography>
                    </ListItem>
                  )}
                </List>
              ) : (
                <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'grey.50' }}>
                  <SchoolIcon sx={{ fontSize: 48, color: 'grey.400', mb: 1 }} />
                  <Typography variant="body1" color="text.secondary">
                    No certificates found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Your certificates will appear here once they are issued
                  </Typography>
                </Paper>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default StudentProfile;