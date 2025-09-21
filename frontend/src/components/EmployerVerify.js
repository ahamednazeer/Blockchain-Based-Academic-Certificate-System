import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Card,
  CardContent,
  Grid,
  Alert,
  Chip,
  Divider,
  Tab,
  Tabs,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  VerifiedUser,
  QrCodeScanner,
  Search,
  Person,
  School,
  DateRange,
  Link,
  CheckCircle,
  Error
} from '@mui/icons-material';
import axios from 'axios';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`verification-tabpanel-${index}`}
      aria-labelledby={`verification-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function EmployerVerify() {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Certificate verification states
  const [certId, setCertId] = useState('');
  const [tokenId, setTokenId] = useState('');
  const [certificateData, setCertificateData] = useState(null);
  
  // Student lookup states
  const [walletAddress, setWalletAddress] = useState('');
  const [studentData, setStudentData] = useState(null);
  
  // QR Scanner dialog
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [qrInput, setQrInput] = useState('');

  const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    clearResults();
  };

  const clearResults = () => {
    setCertificateData(null);
    setStudentData(null);
    setError('');
    setSuccess('');
  };

  const verifyCertificateById = async () => {
    if (!certId.trim()) {
      setError('Please enter a certificate ID');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await axios.get(`${apiBaseUrl}/verify/${certId}`);
      setCertificateData(response.data.certificate);
      setSuccess('Certificate verification completed');
    } catch (err) {
      setError(err.response?.data?.detail || 'Certificate not found');
      setCertificateData(null);
    } finally {
      setLoading(false);
    }
  };

  const verifyCertificateByToken = async () => {
    if (!tokenId.trim()) {
      setError('Please enter a token ID');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post(`${apiBaseUrl}/verify/token`, {
        token_id: parseInt(tokenId)
      });
      setCertificateData(response.data.certificate);
      setSuccess('Certificate verification completed');
    } catch (err) {
      setError(err.response?.data?.detail || 'Certificate not found');
      setCertificateData(null);
    } finally {
      setLoading(false);
    }
  };

  const lookupStudentCertificates = async () => {
    if (!walletAddress.trim()) {
      setError('Please enter a wallet address');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await axios.get(`${apiBaseUrl}/verify/student/${walletAddress}`);
      setStudentData(response.data);
      setSuccess(`Found ${response.data.certificates.length} certificates for this student`);
    } catch (err) {
      setError(err.response?.data?.detail || 'No certificates found for this wallet address');
      setStudentData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleQrScan = () => {
    if (!qrInput.trim()) {
      setError('Please enter the QR code content');
      return;
    }

    // Extract certificate ID from QR code URL
    const match = qrInput.match(/\/verify\/(\d+)/);
    if (match) {
      setCertId(match[1]);
      setQrDialogOpen(false);
      setQrInput('');
      // Auto-verify after extracting ID
      setTimeout(() => verifyCertificateById(), 100);
    } else {
      setError('Invalid QR code format');
    }
  };

  const CertificateCard = ({ certificate, showActions = true }) => (
    <Card sx={{ mb: 2, border: certificate.is_valid ? '2px solid #4caf50' : '2px solid #f44336' }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Typography variant="h6" component="div">
            Certificate #{certificate.id}
          </Typography>
          <Chip
            icon={certificate.is_valid ? <CheckCircle /> : <Error />}
            label={certificate.is_valid ? 'VALID' : 'INVALID/REVOKED'}
            color={certificate.is_valid ? 'success' : 'error'}
            variant="filled"
          />
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Box display="flex" alignItems="center" mb={1}>
              <Person sx={{ mr: 1, color: 'text.secondary' }} />
              <Typography variant="body2">
                <strong>Student:</strong> {certificate.student_name}
              </Typography>
            </Box>
            <Box display="flex" alignItems="center" mb={1}>
              <School sx={{ mr: 1, color: 'text.secondary' }} />
              <Typography variant="body2">
                <strong>Degree:</strong> {certificate.degree}
              </Typography>
            </Box>
            <Box display="flex" alignItems="center" mb={1}>
              <DateRange sx={{ mr: 1, color: 'text.secondary' }} />
              <Typography variant="body2">
                <strong>Year:</strong> {certificate.year}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              <strong>Status:</strong> {certificate.status.toUpperCase()}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              <strong>Token ID:</strong> {certificate.token_id || 'N/A'}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              <strong>Wallet:</strong> {certificate.wallet_address}
            </Typography>
            {certificate.revoked_at && (
              <Typography variant="body2" color="error" sx={{ mb: 1 }}>
                <strong>Revoked:</strong> {new Date(certificate.revoked_at).toLocaleDateString()}
              </Typography>
            )}
          </Grid>
        </Grid>

        {certificate.blockchain_tx && (
          <Box mt={2}>
            <Typography variant="body2">
              <strong>Blockchain TX:</strong>{' '}
              <Link
                href={`https://sepolia.etherscan.io/tx/${certificate.blockchain_tx}`}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ wordBreak: 'break-all' }}
              >
                {certificate.blockchain_tx}
              </Link>
            </Typography>
          </Box>
        )}

        {showActions && certificate.qr_code && (
          <Box mt={2} textAlign="center">
            <Typography variant="body2" sx={{ mb: 1 }}>
              <strong>Verification QR Code:</strong>
            </Typography>
            <img
              src={`data:image/png;base64,${certificate.qr_code}`}
              alt="Certificate QR Code"
              style={{ maxWidth: '150px', height: 'auto' }}
            />
          </Box>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          Certificate Verification Portal
        </Typography>
        <Typography variant="subtitle1" align="center" color="text.secondary" sx={{ mb: 3 }}>
          Verify academic certificates and lookup student records
        </Typography>

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange} centered>
            <Tab label="Certificate ID" icon={<VerifiedUser />} />
            <Tab label="Token ID" icon={<QrCodeScanner />} />
            <Tab label="Student Lookup" icon={<Search />} />
          </Tabs>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        {/* Certificate ID Verification */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ maxWidth: 600, mx: 'auto' }}>
            <Typography variant="h6" gutterBottom>
              Verify by Certificate ID
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Enter the certificate ID or scan a QR code to verify authenticity
            </Typography>

            <Box display="flex" gap={2} mb={2}>
              <TextField
                fullWidth
                label="Certificate ID"
                value={certId}
                onChange={(e) => setCertId(e.target.value)}
                placeholder="Enter certificate ID (e.g., 123)"
                type="number"
              />
              <Button
                variant="outlined"
                onClick={() => setQrDialogOpen(true)}
                startIcon={<QrCodeScanner />}
                sx={{ minWidth: 120 }}
              >
                Scan QR
              </Button>
            </Box>

            <Button
              variant="contained"
              onClick={verifyCertificateById}
              disabled={loading || !certId.trim()}
              fullWidth
              size="large"
              startIcon={loading ? <CircularProgress size={20} /> : <VerifiedUser />}
            >
              {loading ? 'Verifying...' : 'Verify Certificate'}
            </Button>
          </Box>
        </TabPanel>

        {/* Token ID Verification */}
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ maxWidth: 600, mx: 'auto' }}>
            <Typography variant="h6" gutterBottom>
              Verify by Blockchain Token ID
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Enter the blockchain token ID to verify certificate on the blockchain
            </Typography>

            <TextField
              fullWidth
              label="Token ID"
              value={tokenId}
              onChange={(e) => setTokenId(e.target.value)}
              placeholder="Enter blockchain token ID (e.g., 456)"
              type="number"
              sx={{ mb: 2 }}
            />

            <Button
              variant="contained"
              onClick={verifyCertificateByToken}
              disabled={loading || !tokenId.trim()}
              fullWidth
              size="large"
              startIcon={loading ? <CircularProgress size={20} /> : <VerifiedUser />}
            >
              {loading ? 'Verifying...' : 'Verify by Token ID'}
            </Button>
          </Box>
        </TabPanel>

        {/* Student Lookup */}
        <TabPanel value={tabValue} index={2}>
          <Box sx={{ maxWidth: 600, mx: 'auto' }}>
            <Typography variant="h6" gutterBottom>
              Student Certificate Lookup
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Enter a student's wallet address to view all their certificates
            </Typography>

            <TextField
              fullWidth
              label="Wallet Address"
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)}
              placeholder="Enter student wallet address (0x...)"
              sx={{ mb: 2 }}
            />

            <Button
              variant="contained"
              onClick={lookupStudentCertificates}
              disabled={loading || !walletAddress.trim()}
              fullWidth
              size="large"
              startIcon={loading ? <CircularProgress size={20} /> : <Search />}
            >
              {loading ? 'Searching...' : 'Lookup Student'}
            </Button>
          </Box>
        </TabPanel>

        {/* Results Section */}
        {certificateData && (
          <Box sx={{ mt: 4 }}>
            <Divider sx={{ mb: 3 }} />
            <Typography variant="h5" gutterBottom>
              Verification Result
            </Typography>
            <CertificateCard certificate={certificateData} />
          </Box>
        )}

        {studentData && (
          <Box sx={{ mt: 4 }}>
            <Divider sx={{ mb: 3 }} />
            <Typography variant="h5" gutterBottom>
              Student Information
            </Typography>
            
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {studentData.student_info.full_name}
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2">
                      <strong>Email:</strong> {studentData.student_info.email}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Wallet:</strong> {studentData.student_info.wallet_address}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2">
                      <strong>Total Certificates:</strong> {studentData.student_info.total_certificates}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Valid Certificates:</strong> {studentData.student_info.valid_certificates}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            <Typography variant="h6" gutterBottom>
              Certificates ({studentData.certificates.length})
            </Typography>
            {studentData.certificates.map((cert) => (
              <CertificateCard key={cert.id} certificate={cert} showActions={false} />
            ))}
          </Box>
        )}

        {/* QR Scanner Dialog */}
        <Dialog open={qrDialogOpen} onClose={() => setQrDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Scan QR Code</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Paste the QR code content or URL here:
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="QR Code Content"
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              placeholder="Paste QR code content here..."
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setQrDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleQrScan} variant="contained">
              Process QR Code
            </Button>
          </DialogActions>
        </Dialog>
      </Paper>
    </Container>
  );
}

export default EmployerVerify;