import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Divider
} from '@mui/material';
import {
  CheckCircle,
  Error,
  Person,
  School,
  DateRange,
  Link,
  ArrowBack,
  VerifiedUser,
  QrCode
} from '@mui/icons-material';
import axios from 'axios';

function Verify() {
  const { certId } = useParams();
  const navigate = useNavigate();
  const [certData, setCertData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCert = async () => {
      try {
        const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';
        const response = await axios.get(`${apiBaseUrl}/verify/${certId}`);
        setCertData(response.data?.certificate ?? null);
      } catch (error) {
        console.error(error);
        setError(error.response?.data?.detail || 'Certificate not found');
      } finally {
        setLoading(false);
      }
    };
    fetchCert();
  }, [certId]);

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Verifying Certificate...
        </Typography>
      </Container>
    );
  }

  if (error || !certData) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
          <Error sx={{ fontSize: 80, color: 'error.main', mb: 2 }} />
          <Typography variant="h4" gutterBottom>
            Certificate Not Found
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            {error || 'The requested certificate could not be found.'}
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/employer/verify')}
            startIcon={<ArrowBack />}
          >
            Back to Verification
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        {/* Header */}
        <Box textAlign="center" sx={{ mb: 4 }}>
          <VerifiedUser sx={{ fontSize: 60, color: certData.is_valid ? 'success.main' : 'error.main', mb: 2 }} />
          <Typography variant="h4" component="h1" gutterBottom>
            Certificate Verification
          </Typography>
          <Chip
            icon={certData.is_valid ? <CheckCircle /> : <Error />}
            label={certData.is_valid ? 'CERTIFICATE VALID' : 'CERTIFICATE INVALID/REVOKED'}
            color={certData.is_valid ? 'success' : 'error'}
            size="large"
            sx={{ fontSize: '1.1rem', py: 2, px: 3 }}
          />
        </Box>

        <Divider sx={{ mb: 4 }} />

        {/* Certificate Details */}
        <Card sx={{ mb: 3, border: certData.is_valid ? '2px solid #4caf50' : '2px solid #f44336' }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
              Certificate Details
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Person sx={{ mr: 2, color: 'text.secondary' }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Student Name
                    </Typography>
                    <Typography variant="h6">
                      {certData.student_name}
                    </Typography>
                  </Box>
                </Box>

                <Box display="flex" alignItems="center" mb={2}>
                  <School sx={{ mr: 2, color: 'text.secondary' }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Degree
                    </Typography>
                    <Typography variant="h6">
                      {certData.degree}
                    </Typography>
                  </Box>
                </Box>

                <Box display="flex" alignItems="center" mb={2}>
                  <DateRange sx={{ mr: 2, color: 'text.secondary' }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Year
                    </Typography>
                    <Typography variant="h6">
                      {certData.year}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box mb={2}>
                  <Typography variant="body2" color="text.secondary">
                    Certificate ID
                  </Typography>
                  <Typography variant="h6">
                    #{certData.id}
                  </Typography>
                </Box>

                <Box mb={2}>
                  <Typography variant="body2" color="text.secondary">
                    Token ID
                  </Typography>
                  <Typography variant="h6">
                    {certData.token_id || 'N/A'}
                  </Typography>
                </Box>

                <Box mb={2}>
                  <Typography variant="body2" color="text.secondary">
                    Status
                  </Typography>
                  <Chip
                    label={certData.status.toUpperCase()}
                    color={certData.status === 'issued' ? 'success' : 'error'}
                    size="small"
                  />
                </Box>

                {certData.revoked_at && (
                  <Box mb={2}>
                    <Typography variant="body2" color="text.secondary">
                      Revoked Date
                    </Typography>
                    <Typography variant="body1" color="error">
                      {new Date(certData.revoked_at).toLocaleDateString()}
                    </Typography>
                  </Box>
                )}
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            {/* Technical Details */}
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Technical Information
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Wallet Address
                </Typography>
                <Typography variant="body1" sx={{ wordBreak: 'break-all', fontFamily: 'monospace' }}>
                  {certData.wallet_address}
                </Typography>
              </Grid>

              {certData.blockchain_tx && (
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Blockchain Transaction
                  </Typography>
                  <Link
                    href={`https://sepolia.etherscan.io/tx/${certData.blockchain_tx}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ wordBreak: 'break-all', fontFamily: 'monospace' }}
                  >
                    {certData.blockchain_tx}
                  </Link>
                </Grid>
              )}

              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  IPFS Hash
                </Typography>
                <Typography variant="body1" sx={{ wordBreak: 'break-all', fontFamily: 'monospace' }}>
                  {certData.ipfs_hash}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* QR Code */}
        {certData.qr_code && (
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ textAlign: 'center', p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                <QrCode sx={{ mr: 1, verticalAlign: 'middle' }} />
                Verification QR Code
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Share this QR code for quick verification
              </Typography>
              <img
                src={`data:image/png;base64,${certData.qr_code}`}
                alt="Certificate QR Code"
                style={{ maxWidth: '200px', height: 'auto' }}
              />
            </CardContent>
          </Card>
        )}

        {/* Verification Status Alert */}
        {certData.is_valid ? (
          <Alert severity="success" sx={{ mb: 3 }}>
            <Typography variant="body1">
              <strong>✅ This certificate is valid and authentic.</strong>
            </Typography>
            <Typography variant="body2">
              The certificate has been verified against the blockchain and is currently active.
            </Typography>
          </Alert>
        ) : (
          <Alert severity="error" sx={{ mb: 3 }}>
            <Typography variant="body1">
              <strong>❌ This certificate is invalid or has been revoked.</strong>
            </Typography>
            <Typography variant="body2">
              The certificate may have been revoked or there may be an issue with its authenticity.
            </Typography>
          </Alert>
        )}

        {/* Action Buttons */}
        <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
          <Button
            variant="outlined"
            onClick={() => navigate('/employer/verify')}
            startIcon={<ArrowBack />}
          >
            Verify Another Certificate
          </Button>
          <Button
            variant="contained"
            onClick={() => window.print()}
          >
            Print Verification
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}

export default Verify;