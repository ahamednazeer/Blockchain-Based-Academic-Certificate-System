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
  Stepper,
  Step,
  StepLabel,
  CircularProgress,
  Backdrop,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Divider,
} from '@mui/material';
import {
  CloudUpload as CloudUploadIcon,
  Send as SendIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import api, { authUtils } from '../utils/auth';
import MetaMaskConnect from './MetaMaskConnect';
import StudentLookup from './StudentLookup';

const steps = ['Enter Details', 'Upload Certificate', 'Blockchain Transaction', 'Complete'];

export default function IssueCertificate() {
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    student_name: '',
    student_id: '',
    degree: '',
    year: '',
    student_wallet: '',
  });
  const [uploadedFile, setUploadedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [transactionHash, setTransactionHash] = useState('');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [authStatus, setAuthStatus] = useState(null);

  // Check authentication status on component mount
  useEffect(() => {
    const checkAuth = () => {
      const isAuth = authUtils.isAuthenticated();
      const currentUser = authUtils.getCurrentUser();
      const token = localStorage.getItem('token');
      
      console.log('🔐 Authentication Status Check:');
      console.log('- Is Authenticated:', isAuth);
      console.log('- Current User:', currentUser);
      console.log('- Token exists:', !!token);
      console.log('- Token value:', token ? token.substring(0, 50) + '...' : 'null');
      
      setAuthStatus({
        isAuthenticated: isAuth,
        user: currentUser,
        hasToken: !!token
      });

      if (!isAuth) {
        setError('⚠️ You are not logged in. Please log in first to issue certificates.');
        // Auto-redirect to login after 3 seconds if not authenticated
        setTimeout(() => {
          console.log('🔄 Auto-redirecting to login page due to authentication failure...');
          window.location.href = '/login';
        }, 3000);
      }
    };

    checkAuth();
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg']
    },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      console.log('📄 File dropped/selected:');
      console.log('- Files count:', acceptedFiles.length);
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        console.log('- File name:', file.name);
        console.log('- File size:', file.size, 'bytes');
        console.log('- File type:', file.type);
        console.log('- File last modified:', new Date(file.lastModified));
        setUploadedFile(file);
        // Stay on step 1 to show the "Issue Certificate" button
        console.log('📁 File uploaded successfully, staying on step 1 to show Issue Certificate button');
      } else {
        console.log('❌ No files accepted');
      }
    }
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleNext = () => {
    if (activeStep === 0) {
      // Validate form
      if (!formData.student_name || !formData.degree || !formData.year || !formData.student_wallet) {
        setError('Please fill in all required fields');
        return;
      }
      setError('');
      setActiveStep(1);
    }
  };

  const handleSubmit = async () => {
    console.log('🚀 handleSubmit function called');
    setShowConfirmDialog(false);
    setLoading(true);
    setActiveStep(2);
    console.log('📋 Dialog closed, loading started, step set to 2');

    try {
      // Check authentication before proceeding
      const isAuth = authUtils.isAuthenticated();
      const token = localStorage.getItem('token');
      
      console.log('🚀 Starting certificate issuance process...');
      console.log('🔐 Pre-request auth check:');
      console.log('- Is Authenticated:', isAuth);
      console.log('- Token exists:', !!token);
      console.log('- Token preview:', token ? token.substring(0, 50) + '...' : 'null');
      
      if (!isAuth) {
        console.log('🚫 Authentication failed - redirecting to login');
        localStorage.removeItem('token'); // Clean up expired token
        window.location.href = '/login';
        return; // Stop execution
      }

      // Log uploaded file details
      console.log('📄 Uploaded file details:');
      if (uploadedFile) {
        console.log('- File name:', uploadedFile.name);
        console.log('- File size:', uploadedFile.size, 'bytes');
        console.log('- File type:', uploadedFile.type);
      } else {
        console.log('- No file uploaded');
      }
      
      // Simulate IPFS upload (we don't actually upload the file)
      const ipfsHash = `Qm${Math.random().toString(36).substring(2, 15)}`;
      console.log('📦 Generated IPFS hash:', ipfsHash);
      
      const requestData = {
        ...formData,
        ipfs_hash: ipfsHash,
      };
      
      console.log('📤 Sending certificate request:', requestData);
      console.log('🌐 API endpoint: /certificates/issue');
      console.log('🔑 Authorization header will be added by interceptor');
      
      // Add a timeout promise to detect hanging requests
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout after 30 seconds')), 30000);
      });
      
      console.log('⏰ Starting API request with 30s timeout...');
      const startTime = Date.now();
      
      // Log the exact request being made
      console.log('🌐 Full request details:');
      console.log('- URL:', `${api.defaults.baseURL}/certificates/issue`);
      console.log('- Method: POST');
      console.log('- Headers will include Authorization token');
      console.log('- Request payload:', JSON.stringify(requestData, null, 2));
      
      // Log every second to show we're waiting
      const progressInterval = setInterval(() => {
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(`⏳ Still waiting for response... ${elapsed}s elapsed`);
      }, 1000);
      
      // Submit to backend with timeout
      console.log('🚀 Making API request now...');
      const apiRequest = api.post('/certificates/issue', requestData);
      
      // Add promise state logging
      apiRequest.then(
        (response) => {
          clearInterval(progressInterval);
          console.log('✅ API request resolved successfully');
        },
        (error) => {
          clearInterval(progressInterval);
          console.log('❌ API request rejected:', error.message);
        }
      );
      
      console.log('🏁 Waiting for Promise.race result...');
      const response = await Promise.race([
        apiRequest,
        timeoutPromise
      ]);
      
      clearInterval(progressInterval);
      
      const endTime = Date.now();
      console.log(`✅ Certificate response received in ${endTime - startTime}ms:`, response.data);
      console.log('📊 Response status:', response.status);

      setTransactionHash(response.data.blockchain_tx);
      setSuccess('Certificate issued successfully!');
      setActiveStep(3);
    } catch (error) {
      console.error('Error issuing certificate:', error);
      console.error('Error details:', error.response?.data);
      
      let errorMessage = 'Failed to issue certificate. Please try again.';
      
      if (error.response?.status === 401) {
        errorMessage = 'Authentication required. Please log in first.';
      } else if (error.response?.status === 403) {
        errorMessage = 'Access denied. You do not have permission to issue certificates.';
      } else if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.code === 'ECONNREFUSED' || !error.response) {
        errorMessage = 'Cannot connect to server. Please ensure the backend is running.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
      setActiveStep(1);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setActiveStep(0);
    setFormData({
      student_name: '',
      student_id: '',
      degree: '',
      year: '',
      student_wallet: '',
    });
    setUploadedFile(null);
    setError('');
    setSuccess('');
    setTransactionHash('');
  };

  // Handle Admin MetaMask wallet connection
  const handleAdminWalletConnected = (walletAddress) => {
    console.log('🦊 Admin wallet connected:', walletAddress);
    // Store admin wallet for transaction signing if needed
    // This could be used for signing transactions from the admin's wallet
  };

  const handleAdminWalletDisconnected = () => {
    console.log('🦊 Admin wallet disconnected');
    // Handle admin wallet disconnection
  };

  // Handle student selection from lookup
  const handleStudentSelected = (studentData) => {
    console.log('👤 Student selected:', studentData);
    setFormData({
      ...formData,
      ...studentData,
    });
    setError('');
    setSuccess('Student information auto-filled successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box>
            {/* Student Lookup Component */}
            <StudentLookup onStudentSelected={handleStudentSelected} />
            
            <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Student Name"
                name="student_name"
                value={formData.student_name}
                onChange={handleInputChange}
                required
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Student ID / Roll Number"
                name="student_id"
                value={formData.student_id}
                onChange={handleInputChange}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Degree / Course"
                name="degree"
                value={formData.degree}
                onChange={handleInputChange}
                required
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Graduation Year"
                name="year"
                value={formData.year}
                onChange={handleInputChange}
                required
                variant="outlined"
                type="number"
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ mt: 2, mb: 1 }}>
                Student Wallet Address
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Enter the student's wallet address where the certificate NFT will be sent.
                This should be the wallet address the student provided during registration.
              </Typography>
              
              <TextField
                fullWidth
                label="Student Wallet Address"
                name="student_wallet"
                value={formData.student_wallet}
                onChange={handleInputChange}
                required
                variant="outlined"
                placeholder="0x..."
                helperText="The Ethereum wallet address where the certificate NFT will be sent"
              />
            </Grid>
            
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Admin Wallet Connection (Optional)
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Connect your MetaMask wallet if you want to sign the blockchain transaction yourself.
                Otherwise, the system will use the default admin wallet.
              </Typography>
              
              {/* Admin MetaMask Integration */}
              <Box sx={{ mb: 2 }}>
                <MetaMaskConnect
                  onWalletConnected={handleAdminWalletConnected}
                  onWalletDisconnected={handleAdminWalletDisconnected}
                  autoFill={false}
                  buttonText="Connect Admin Wallet"
                />
              </Box>
            </Grid>
            </Grid>
          </Box>
        );

      case 1:
        return (
          <Box>
            <Paper
              {...getRootProps()}
              sx={{
                p: 4,
                textAlign: 'center',
                border: '2px dashed',
                borderColor: isDragActive ? 'primary.main' : 'grey.300',
                backgroundColor: isDragActive ? 'action.hover' : 'background.paper',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': {
                  borderColor: 'primary.main',
                  backgroundColor: 'action.hover',
                },
              }}
            >
              <input {...getInputProps()} />
              <CloudUploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                {isDragActive ? 'Drop the file here' : 'Drag & drop certificate file here'}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                or click to select file
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Supported formats: PDF, PNG, JPG, JPEG (Max 10MB)
              </Typography>
            </Paper>

            {uploadedFile && (
              <Card sx={{ mt: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Uploaded File
                  </Typography>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="body1">{uploadedFile.name}</Typography>
                      <Typography variant="body2" color="textSecondary">
                        {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                      </Typography>
                    </Box>
                    <Chip label="Ready" color="success" />
                  </Box>
                </CardContent>
              </Card>
            )}
          </Box>
        );

      case 2:
        return (
          <Box textAlign="center" py={4}>
            <CircularProgress size={60} sx={{ mb: 3 }} />
            <Typography variant="h6" gutterBottom>
              Processing Transaction...
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Uploading to IPFS and creating blockchain transaction
            </Typography>
          </Box>
        );

      case 3:
        return (
          <Box textAlign="center" py={4}>
            <CheckCircleIcon sx={{ fontSize: 80, color: 'success.main', mb: 3 }} />
            <Typography variant="h5" gutterBottom color="success.main">
              Certificate Issued Successfully!
            </Typography>
            <Typography variant="body1" gutterBottom>
              The certificate has been minted as an NFT and sent to the student's wallet.
            </Typography>
            {transactionHash && (
              <Card sx={{ mt: 3, textAlign: 'left' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Transaction Details
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Typography variant="body2" gutterBottom>
                    <strong>Student:</strong> {formData.student_name}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Degree:</strong> {formData.degree}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Year:</strong> {formData.year}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Wallet:</strong> {formData.student_wallet}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Transaction Hash:</strong>
                  </Typography>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontFamily: 'monospace', 
                      backgroundColor: 'grey.100', 
                      p: 1, 
                      borderRadius: 1,
                      wordBreak: 'break-all'
                    }}
                  >
                    {transactionHash}
                  </Typography>
                </CardContent>
              </Card>
            )}
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
        Issue New Certificate
      </Typography>

      {/* Authentication Status Display */}
      {authStatus && (
        <Alert 
          severity={authStatus.isAuthenticated ? "success" : "warning"} 
          sx={{ mb: 2 }}
        >
          {authStatus.isAuthenticated ? (
            `✅ Logged in as: ${authStatus.user?.username || 'Unknown'}`
          ) : (
            `⚠️ Not authenticated. Please log in first. Token exists: ${authStatus.hasToken ? 'Yes' : 'No'}`
          )}
        </Alert>
      )}

      <Paper sx={{ p: 4, mt: 3 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        {renderStepContent(activeStep)}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            disabled={activeStep === 0 || loading}
            onClick={() => setActiveStep(activeStep - 1)}
          >
            Back
          </Button>
          
          <Box>
            {activeStep === 0 && (
              <Button
                variant="contained"
                onClick={handleNext}
                endIcon={<SendIcon />}
              >
                Next
              </Button>
            )}
            
            {activeStep === 1 && uploadedFile && (
              <Button
                variant="contained"
                onClick={() => {
                  console.log('🎯 Issue Certificate button clicked - opening confirmation dialog');
                  setShowConfirmDialog(true);
                }}
                endIcon={<SendIcon />}
                disabled={loading}
              >
                Issue Certificate
              </Button>
            )}
            
            {activeStep === 3 && (
              <Button
                variant="outlined"
                onClick={handleReset}
              >
                Issue Another Certificate
              </Button>
            )}
          </Box>
        </Box>
      </Paper>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onClose={() => setShowConfirmDialog(false)}>
        <DialogTitle>Confirm Certificate Issuance</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            Please review the certificate details before issuing:
          </Typography>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2"><strong>Student:</strong> {formData.student_name}</Typography>
            <Typography variant="body2"><strong>Degree:</strong> {formData.degree}</Typography>
            <Typography variant="body2"><strong>Year:</strong> {formData.year}</Typography>
            <Typography variant="body2"><strong>Wallet:</strong> {formData.student_wallet}</Typography>
            <Typography variant="body2"><strong>File:</strong> {uploadedFile?.name}</Typography>
          </Box>
          <Alert severity="warning" sx={{ mt: 2 }}>
            This action cannot be undone. The certificate will be permanently recorded on the blockchain.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowConfirmDialog(false)}>Cancel</Button>
          <Button onClick={() => {
            console.log('✅ Confirm & Issue button clicked - starting handleSubmit');
            handleSubmit();
          }} variant="contained" autoFocus>
            Confirm & Issue
          </Button>
        </DialogActions>
      </Dialog>

      {/* Loading Backdrop */}
      <Backdrop open={loading} sx={{ zIndex: 9999 }}>
        <CircularProgress color="inherit" />
      </Backdrop>
    </Box>
  );
}