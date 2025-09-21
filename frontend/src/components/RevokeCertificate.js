import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  InputAdornment,
  IconButton,
  Tooltip,
  Avatar,
  Divider,
  CircularProgress,
} from '@mui/material';
import {
  Search as SearchIcon,
  Block as BlockIcon,
  Visibility as VisibilityIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import api from '../utils/auth';

export default function RevokeCertificate() {
  const [certificates, setCertificates] = useState([]);
  const [filteredCertificates, setFilteredCertificates] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [showRevokeDialog, setShowRevokeDialog] = useState(false);
  const [revoking, setRevoking] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  useEffect(() => {
    fetchCertificates();
  }, []);

  useEffect(() => {
    filterCertificates();
  }, [searchTerm, certificates]);

  const fetchCertificates = async () => {
    try {
      const response = await api.get('/certificates/');
      
      // Filter only issued certificates (can't revoke pending or already revoked)
      const issuedCertificates = response.data.filter(cert => cert.status === 'issued');
      setCertificates(issuedCertificates);
    } catch (error) {
      console.error('Error fetching certificates:', error);
      setCertificates([]);
    } finally {
      setLoading(false);
    }
  };

  const filterCertificates = () => {
    if (!searchTerm) {
      setFilteredCertificates(certificates);
      return;
    }

    const filtered = certificates.filter(cert =>
      cert.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cert.degree?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cert.wallet_address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cert.id?.toString().includes(searchTerm)
    );
    setFilteredCertificates(filtered);
  };

  const handleRevokeClick = (certificate) => {
    setSelectedCertificate(certificate);
    setShowRevokeDialog(true);
  };

  const handleRevoke = async () => {
    if (!selectedCertificate) return;

    setRevoking(true);
    try {
      await api.put(`/certificates/revoke/${selectedCertificate.id}`, {});

      // Update local state
      setCertificates(prev => 
        prev.filter(cert => cert.id !== selectedCertificate.id)
      );

      setAlert({
        show: true,
        type: 'success',
        message: `Certificate for ${selectedCertificate.student_name} has been successfully revoked.`
      });
    } catch (error) {
      console.error('Error revoking certificate:', error);
      setAlert({
        show: true,
        type: 'error',
        message: 'Failed to revoke certificate. Please try again.'
      });
    } finally {
      setRevoking(false);
      setShowRevokeDialog(false);
      setSelectedCertificate(null);
    }
  };

  const columns = [
    { 
      field: 'id', 
      headerName: 'Certificate ID', 
      width: 120,
      renderCell: (params) => (
        <Chip label={`#${params.value}`} variant="outlined" size="small" />
      )
    },
    { 
      field: 'student_name', 
      headerName: 'Student Name', 
      width: 200,
      renderCell: (params) => (
        <Box display="flex" alignItems="center">
          <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: 'primary.main' }}>
            {params.value?.charAt(0)}
          </Avatar>
          <Typography variant="body2">{params.value}</Typography>
        </Box>
      )
    },
    { field: 'degree', headerName: 'Degree', width: 180 },
    { field: 'year', headerName: 'Year', width: 100 },
    {
      field: 'wallet_address',
      headerName: 'Wallet Address',
      width: 150,
      renderCell: (params) => (
        <Tooltip title={params.value}>
          <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
            {params.value?.substring(0, 10)}...
          </Typography>
        </Tooltip>
      ),
    },
    {
      field: 'blockchain_tx',
      headerName: 'Transaction',
      width: 150,
      renderCell: (params) => (
        <Tooltip title={params.value}>
          <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
            {params.value?.substring(0, 10)}...
          </Typography>
        </Tooltip>
      ),
    },
    {
      field: 'issued_at',
      headerName: 'Issued Date',
      width: 130,
      renderCell: (params) => (
        <Typography variant="body2">
          {new Date(params.value).toLocaleDateString()}
        </Typography>
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <Box>
          <Tooltip title="View Certificate">
            <IconButton size="small" sx={{ mr: 1 }}>
              <VisibilityIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Revoke Certificate">
            <IconButton 
              size="small" 
              color="error"
              onClick={() => handleRevokeClick(params.row)}
            >
              <BlockIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
        Revoke Certificates
      </Typography>

      {alert.show && (
        <Alert 
          severity={alert.type} 
          sx={{ mb: 3 }} 
          onClose={() => setAlert({ show: false, type: '', message: '' })}
        >
          {alert.message}
        </Alert>
      )}

      <Paper sx={{ p: 3, mt: 3 }}>
        {/* Search and Stats */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              placeholder="Search by student name, degree, wallet address, or certificate ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ bgcolor: 'warning.light', color: 'warning.contrastText' }}>
              <CardContent sx={{ py: 2 }}>
                <Box display="flex" alignItems="center">
                  <WarningIcon sx={{ mr: 1 }} />
                  <Box>
                    <Typography variant="h6" component="div">
                      {filteredCertificates.length}
                    </Typography>
                    <Typography variant="body2">
                      Revocable Certificates
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Warning Alert */}
        <Alert severity="warning" sx={{ mb: 3 }}>
          <Typography variant="body2">
            <strong>Warning:</strong> Revoking a certificate is a permanent action that cannot be undone. 
            The certificate will be marked as revoked on the blockchain and will no longer be valid.
          </Typography>
        </Alert>

        {/* Certificates Table */}
        <DataGrid
          rows={filteredCertificates}
          columns={columns}
          pageSize={10}
          rowsPerPageOptions={[10, 25, 50]}
          autoHeight
          loading={loading}
          disableSelectionOnClick
          sx={{
            '& .MuiDataGrid-cell:hover': {
              color: 'primary.main',
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor: 'action.hover',
            },
          }}
        />
      </Paper>

      {/* Revoke Confirmation Dialog */}
      <Dialog 
        open={showRevokeDialog} 
        onClose={() => !revoking && setShowRevokeDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center' }}>
          <ErrorIcon color="error" sx={{ mr: 1 }} />
          Confirm Certificate Revocation
        </DialogTitle>
        <DialogContent>
          {selectedCertificate && (
            <Box>
              <Alert severity="error" sx={{ mb: 3 }}>
                This action cannot be undone. The certificate will be permanently revoked on the blockchain.
              </Alert>
              
              <Typography variant="h6" gutterBottom>
                Certificate Details:
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">
                    Certificate ID:
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    #{selectedCertificate.id}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">
                    Student Name:
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {selectedCertificate.student_name}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">
                    Degree:
                  </Typography>
                  <Typography variant="body1">
                    {selectedCertificate.degree}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">
                    Year:
                  </Typography>
                  <Typography variant="body1">
                    {selectedCertificate.year}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="textSecondary">
                    Wallet Address:
                  </Typography>
                  <Typography variant="body1" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                    {selectedCertificate.wallet_address}
                  </Typography>
                </Grid>
              </Grid>

              <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
                <Typography variant="body2" color="textSecondary">
                  <strong>Reason for revocation:</strong> Please ensure you have a valid reason for revoking this certificate, 
                  such as academic misconduct, fraudulent submission, or administrative error.
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setShowRevokeDialog(false)}
            disabled={revoking}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleRevoke}
            color="error"
            variant="contained"
            disabled={revoking}
            startIcon={revoking ? <CircularProgress size={16} /> : <BlockIcon />}
          >
            {revoking ? 'Revoking...' : 'Revoke Certificate'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}