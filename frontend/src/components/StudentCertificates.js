import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Paper,
  IconButton,
  Tooltip,
  Divider,
} from '@mui/material';
import {
  School as SchoolIcon,
  QrCode as QrCodeIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  Visibility as VisibilityIcon,
  Close as CloseIcon,
  Link as LinkIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { authUtils } from '../utils/auth';

function StudentCertificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qrDialog, setQrDialog] = useState({ open: false, qrCode: '', verificationUrl: '', certificate: null });

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      const token = authUtils.getToken();
      const response = await axios.get('http://localhost:8000/students/certificates', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCertificates(response.data);
    } catch (error) {
      console.error('Error fetching certificates:', error);
      setError('Failed to load certificates');
    } finally {
      setLoading(false);
    }
  };

  const generateQRCode = async (certId) => {
    try {
      const token = authUtils.getToken();
      const response = await axios.get(`http://localhost:8000/students/certificates/${certId}/qr`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const certificate = certificates.find(cert => cert.id === certId);
      setQrDialog({
        open: true,
        qrCode: response.data.qr_code,
        verificationUrl: response.data.verification_url,
        certificate: certificate
      });
    } catch (error) {
      console.error('Error generating QR code:', error);
      setError('Failed to generate QR code');
    }
  };

  const handleCloseQrDialog = () => {
    setQrDialog({ open: false, qrCode: '', verificationUrl: '', certificate: null });
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // You could add a snackbar notification here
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

  const viewOnBlockchain = (txHash) => {
    // This would typically open a blockchain explorer
    // For now, we'll just copy the transaction hash
    copyToClipboard(txHash);
    alert('Transaction hash copied to clipboard!');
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
        My Certificates
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {certificates.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center', bgcolor: 'grey.50' }}>
          <SchoolIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No Certificates Found
          </Typography>
          <Typography variant="body1" color="text.secondary">
            You don't have any certificates yet. They will appear here once issued by your institution.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {certificates.map((certificate) => (
            <Grid item xs={12} md={6} lg={4} key={certificate.id}>
              <Card 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                  }
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                    <SchoolIcon color="primary" sx={{ fontSize: 32 }} />
                    <Chip
                      label={certificate.status.toUpperCase()}
                      color={getStatusColor(certificate.status)}
                      size="small"
                      variant="outlined"
                    />
                  </Box>
                  
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                    {certificate.degree}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Student: {certificate.student_name}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Graduation Year: {certificate.year}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Issued: {formatDate(certificate.created_at)}
                  </Typography>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Typography variant="caption" color="text.secondary" sx={{ wordBreak: 'break-all' }}>
                    Transaction: {certificate.blockchain_tx}
                  </Typography>
                </CardContent>
                
                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Grid container spacing={1}>
                    <Grid item xs={6}>
                      <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<QrCodeIcon />}
                        onClick={() => generateQRCode(certificate.id)}
                        size="small"
                      >
                        QR Code
                      </Button>
                    </Grid>
                    <Grid item xs={6}>
                      <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<VisibilityIcon />}
                        onClick={() => viewOnBlockchain(certificate.blockchain_tx)}
                        size="small"
                      >
                        View
                      </Button>
                    </Grid>
                  </Grid>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* QR Code Dialog */}
      <Dialog 
        open={qrDialog.open} 
        onClose={handleCloseQrDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6">Certificate QR Code</Typography>
          <IconButton onClick={handleCloseQrDialog}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        
        <DialogContent sx={{ textAlign: 'center', pb: 2 }}>
          {qrDialog.certificate && (
            <Box mb={3}>
              <Typography variant="h6" gutterBottom>
                {qrDialog.certificate.degree}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {qrDialog.certificate.student_name} • {qrDialog.certificate.year}
              </Typography>
            </Box>
          )}
          
          {qrDialog.qrCode && (
            <Box mb={3}>
              <img 
                src={qrDialog.qrCode} 
                alt="Certificate QR Code" 
                style={{ maxWidth: '100%', height: 'auto' }}
              />
            </Box>
          )}
          
          <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Verification URL:
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <Typography variant="body2" sx={{ wordBreak: 'break-all', flex: 1 }}>
                {qrDialog.verificationUrl}
              </Typography>
              <Tooltip title="Copy URL">
                <IconButton 
                  size="small" 
                  onClick={() => copyToClipboard(qrDialog.verificationUrl)}
                >
                  <LinkIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Paper>
          
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Share this QR code with employers or institutions to verify your certificate
          </Typography>
        </DialogContent>
        
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            variant="outlined"
            startIcon={<ShareIcon />}
            onClick={() => copyToClipboard(qrDialog.verificationUrl)}
          >
            Copy Link
          </Button>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={() => {
              // Create a download link for the QR code
              const link = document.createElement('a');
              link.href = qrDialog.qrCode;
              link.download = `certificate-${qrDialog.certificate?.id}-qr.png`;
              link.click();
            }}
          >
            Download QR
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default StudentCertificates;