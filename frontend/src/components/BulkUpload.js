import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  CloudUpload as CloudUploadIcon,
  Download as DownloadIcon,
  Visibility as VisibilityIcon,
  Send as SendIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import Papa from 'papaparse';
import api from '../utils/auth';

const steps = ['Upload CSV', 'Preview Data', 'Process Certificates'];

const sampleData = [
  ['student_name', 'student_id', 'degree', 'year', 'student_wallet', 'ipfs_hash'],
  ['John Doe', 'CS001', 'Computer Science', '2023', '0x1234567890123456789012345678901234567890', 'QmSampleHash1'],
  ['Jane Smith', 'DS002', 'Data Science', '2023', '0x0987654321098765432109876543210987654321', 'QmSampleHash2'],
];

export default function BulkUpload() {
  const [activeStep, setActiveStep] = useState(0);
  const [csvData, setCsvData] = useState([]);
  const [validData, setValidData] = useState([]);
  const [errors, setErrors] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState([]);
  const [showPreview, setShowPreview] = useState(false);
  const [showSample, setShowSample] = useState(false);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv'],
    },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      const file = acceptedFiles[0];
      Papa.parse(file, {
        complete: (result) => {
          setCsvData(result.data);
          validateData(result.data);
          setActiveStep(1);
        },
        header: false,
        skipEmptyLines: true,
      });
    }
  });

  const validateData = (data) => {
    const headers = data[0];
    const requiredFields = ['student_name', 'degree', 'year', 'student_wallet', 'ipfs_hash'];
    const validRows = [];
    const errorRows = [];

    // Check headers
    const missingHeaders = requiredFields.filter(field => !headers.includes(field));
    if (missingHeaders.length > 0) {
      setErrors([`Missing required columns: ${missingHeaders.join(', ')}`]);
      return;
    }

    // Validate each row
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const rowData = {};
      const rowErrors = [];

      headers.forEach((header, index) => {
        rowData[header] = row[index];
      });

      // Validate required fields
      requiredFields.forEach(field => {
        if (!rowData[field] || rowData[field].trim() === '') {
          rowErrors.push(`${field} is required`);
        }
      });

      // Validate wallet address format
      if (rowData.student_wallet && !rowData.student_wallet.match(/^0x[a-fA-F0-9]{40}$/)) {
        rowErrors.push('Invalid wallet address format');
      }

      // Validate year
      if (rowData.year && (isNaN(rowData.year) || rowData.year < 1900 || rowData.year > new Date().getFullYear() + 10)) {
        rowErrors.push('Invalid year');
      }

      if (rowErrors.length === 0) {
        validRows.push({ ...rowData, rowIndex: i });
      } else {
        errorRows.push({ ...rowData, rowIndex: i, errors: rowErrors });
      }
    }

    setValidData(validRows);
    setErrors(errorRows);
  };

  const downloadSampleCSV = () => {
    const csv = Papa.unparse(sampleData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'certificate_template.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const processBulkUpload = async () => {
    setProcessing(true);
    setActiveStep(2);
    const processResults = [];

    for (let i = 0; i < validData.length; i++) {
      const certificate = validData[i];
      setProgress(((i + 1) / validData.length) * 100);

      try {
        const response = await api.post('/certificates/issue', {
          student_name: certificate.student_name,
          degree: certificate.degree,
          year: certificate.year,
          student_wallet: certificate.student_wallet,
          ipfs_hash: certificate.ipfs_hash,
        });

        processResults.push({
          ...certificate,
          status: 'success',
          transactionHash: response.data.blockchain_tx,
        });
      } catch (error) {
        processResults.push({
          ...certificate,
          status: 'error',
          error: error.response?.data?.detail || 'Failed to issue certificate',
        });
      }

      // Add small delay to prevent overwhelming the server
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    setResults(processResults);
    setProcessing(false);
  };

  const handleReset = () => {
    setActiveStep(0);
    setCsvData([]);
    setValidData([]);
    setErrors([]);
    setProgress(0);
    setResults([]);
    setProcessing(false);
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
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
                    {isDragActive ? 'Drop the CSV file here' : 'Drag & drop CSV file here'}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    or click to select file
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    Supported format: CSV (Max 5MB)
                  </Typography>
                </Paper>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      CSV Format Requirements
                    </Typography>
                    <Typography variant="body2" paragraph>
                      Your CSV file must include these columns:
                    </Typography>
                    <Box component="ul" sx={{ pl: 2, m: 0 }}>
                      <li>student_name</li>
                      <li>student_id (optional)</li>
                      <li>degree</li>
                      <li>year</li>
                      <li>student_wallet</li>
                      <li>ipfs_hash</li>
                    </Box>
                    <Box sx={{ mt: 2 }}>
                      <Button
                        variant="outlined"
                        startIcon={<DownloadIcon />}
                        onClick={downloadSampleCSV}
                        size="small"
                        fullWidth
                      >
                        Download Template
                      </Button>
                      <Button
                        variant="text"
                        startIcon={<VisibilityIcon />}
                        onClick={() => setShowSample(true)}
                        size="small"
                        fullWidth
                        sx={{ mt: 1 }}
                      >
                        View Sample
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        );

      case 1:
        return (
          <Box>
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <Typography variant="h6" gutterBottom>
                  Data Preview ({validData.length} valid records)
                </Typography>
                {validData.length > 0 && (
                  <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
                    <Table stickyHeader size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Student Name</TableCell>
                          <TableCell>Degree</TableCell>
                          <TableCell>Year</TableCell>
                          <TableCell>Wallet Address</TableCell>
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {validData.slice(0, 10).map((row, index) => (
                          <TableRow key={index}>
                            <TableCell>{row.student_name}</TableCell>
                            <TableCell>{row.degree}</TableCell>
                            <TableCell>{row.year}</TableCell>
                            <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                              {row.student_wallet.substring(0, 10)}...
                            </TableCell>
                            <TableCell>
                              <Chip label="Valid" color="success" size="small" />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
                {validData.length > 10 && (
                  <Typography variant="body2" sx={{ mt: 1, textAlign: 'center' }}>
                    ... and {validData.length - 10} more records
                  </Typography>
                )}
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Validation Summary
                    </Typography>
                    <Box sx={{ mb: 2 }}>
                      <Chip 
                        label={`${validData.length} Valid`} 
                        color="success" 
                        sx={{ mr: 1, mb: 1 }} 
                      />
                      <Chip 
                        label={`${errors.length} Errors`} 
                        color="error" 
                        sx={{ mb: 1 }} 
                      />
                    </Box>
                    
                    {errors.length > 0 && (
                      <Box>
                        <Typography variant="subtitle2" color="error" gutterBottom>
                          Errors Found:
                        </Typography>
                        <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                          {errors.slice(0, 5).map((error, index) => (
                            <Alert severity="error" sx={{ mb: 1, fontSize: '0.8rem' }} key={index}>
                              Row {error.rowIndex}: {error.errors?.join(', ') || error}
                            </Alert>
                          ))}
                          {errors.length > 5 && (
                            <Typography variant="caption" color="error">
                              ... and {errors.length - 5} more errors
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        );

      case 2:
        return (
          <Box>
            {processing ? (
              <Box textAlign="center" py={4}>
                <Typography variant="h6" gutterBottom>
                  Processing Certificates...
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={progress} 
                  sx={{ width: '100%', mb: 2 }} 
                />
                <Typography variant="body2" color="textSecondary">
                  {Math.round(progress)}% Complete ({Math.round(progress * validData.length / 100)} of {validData.length})
                </Typography>
              </Box>
            ) : (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Processing Complete
                </Typography>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item>
                    <Chip 
                      icon={<CheckCircleIcon />}
                      label={`${results.filter(r => r.status === 'success').length} Successful`} 
                      color="success" 
                    />
                  </Grid>
                  <Grid item>
                    <Chip 
                      icon={<ErrorIcon />}
                      label={`${results.filter(r => r.status === 'error').length} Failed`} 
                      color="error" 
                    />
                  </Grid>
                </Grid>
                
                <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Student Name</TableCell>
                        <TableCell>Degree</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Transaction Hash / Error</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {results.map((result, index) => (
                        <TableRow key={index}>
                          <TableCell>{result.student_name}</TableCell>
                          <TableCell>{result.degree}</TableCell>
                          <TableCell>
                            <Chip 
                              label={result.status} 
                              color={result.status === 'success' ? 'success' : 'error'} 
                              size="small" 
                            />
                          </TableCell>
                          <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                            {result.status === 'success' 
                              ? result.transactionHash?.substring(0, 20) + '...'
                              : result.error
                            }
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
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
        Bulk Certificate Upload
      </Typography>

      <Paper sx={{ p: 4, mt: 3 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {renderStepContent(activeStep)}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            disabled={activeStep === 0 || processing}
            onClick={() => setActiveStep(activeStep - 1)}
          >
            Back
          </Button>
          
          <Box>
            {activeStep === 1 && validData.length > 0 && (
              <Button
                variant="contained"
                onClick={processBulkUpload}
                endIcon={<SendIcon />}
                disabled={processing}
              >
                Process {validData.length} Certificates
              </Button>
            )}
            
            {activeStep === 2 && !processing && (
              <Button
                variant="outlined"
                onClick={handleReset}
              >
                Upload Another File
              </Button>
            )}
          </Box>
        </Box>
      </Paper>

      {/* Sample Data Dialog */}
      <Dialog open={showSample} onClose={() => setShowSample(false)} maxWidth="md" fullWidth>
        <DialogTitle>Sample CSV Format</DialogTitle>
        <DialogContent>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {sampleData[0].map((header, index) => (
                    <TableCell key={index} sx={{ fontWeight: 'bold' }}>
                      {header}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {sampleData.slice(1).map((row, index) => (
                  <TableRow key={index}>
                    {row.map((cell, cellIndex) => (
                      <TableCell key={cellIndex} sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                        {cell}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSample(false)}>Close</Button>
          <Button onClick={downloadSampleCSV} variant="contained">
            Download Template
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}