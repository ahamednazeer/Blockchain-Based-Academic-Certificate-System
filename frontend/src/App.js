import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { authUtils } from './utils/auth';
import AdminLayout from './components/AdminLayout';
import Dashboard from './components/Dashboard';
import IssueCertificate from './components/IssueCertificate';
import BulkUpload from './components/BulkUpload';
import RevokeCertificate from './components/RevokeCertificate';
import TransactionHistory from './components/TransactionHistory';
import UserManagement from './components/UserManagement';
import StudentLayout from './components/StudentLayout';
import StudentDashboard from './components/StudentDashboard';
import StudentCertificates from './components/StudentCertificates';
import StudentProfile from './components/StudentProfile';
import Login from './components/Login';
import StudentLogin from './components/StudentLogin';
import EmployerVerify from './components/EmployerVerify';
import LandingPage from './components/LandingPage';
import Verify from './Verify';
import './App.css';

// Create a professional theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#667eea',
      dark: '#5a67d8',
      light: '#7c8aed',
    },
    secondary: {
      main: '#764ba2',
    },
    background: {
      default: '#f8fafc',
      paper: '#ffffff',
    },
    text: {
      primary: '#2d3748',
      secondary: '#718096',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 700,
    },
    h6: {
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          borderRadius: 12,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        },
      },
    },
  },
});

// Protected Route Component for Admin
function ProtectedAdminRoute({ children }) {
  if (!authUtils.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  const user = authUtils.getCurrentUser();
  if (user && user.user_type !== 'admin') {
    return <Navigate to="/student/dashboard" replace />;
  }
  return children;
}

// Protected Route Component for Student
function ProtectedStudentRoute({ children }) {
  if (!authUtils.isAuthenticated()) {
    return <Navigate to="/student/login" replace />;
  }
  const user = authUtils.getCurrentUser();
  if (user && user.user_type !== 'student') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return children;
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/student/login" element={<StudentLogin />} />
          <Route path="/verify/:certId" element={<Verify />} />
          <Route path="/employer/verify" element={<EmployerVerify />} />
          
          {/* Protected Admin Routes */}
          <Route path="/admin/*" element={
            <ProtectedAdminRoute>
              <AdminLayout>
                <Routes>
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="issue" element={<IssueCertificate />} />
                  <Route path="bulk-upload" element={<BulkUpload />} />
                  <Route path="revoke" element={<RevokeCertificate />} />
                  <Route path="transactions" element={<TransactionHistory />} />
                  <Route path="users" element={<UserManagement />} />
                  <Route path="" element={<Navigate to="dashboard" replace />} />
                </Routes>
              </AdminLayout>
            </ProtectedAdminRoute>
          } />
          
          {/* Protected Student Routes */}
          <Route path="/student/*" element={
            <ProtectedStudentRoute>
              <StudentLayout>
                <Routes>
                  <Route path="dashboard" element={<StudentDashboard />} />
                  <Route path="certificates" element={<StudentCertificates />} />
                  <Route path="profile" element={<StudentProfile />} />
                  <Route path="" element={<Navigate to="dashboard" replace />} />
                </Routes>
              </StudentLayout>
            </ProtectedStudentRoute>
          } />
          
          {/* Default route */}
          <Route path="/" element={<LandingPage />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;