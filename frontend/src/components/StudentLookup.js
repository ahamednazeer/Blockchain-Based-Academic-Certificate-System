import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Card,
  CardContent,
  Typography,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Divider,
} from '@mui/material';
import {
  Search as SearchIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import api from '../utils/auth';

function StudentLookup({ onStudentSelected }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError('Please enter a search term');
      return;
    }

    setLoading(true);
    setError('');
    setSearched(true);

    try {
      // Search for students by name, ID, or email
      const response = await api.get(`/students/search?q=${encodeURIComponent(searchQuery)}`);
      setStudents(response.data.students || []);
      
      if (response.data.students?.length === 0) {
        setError('No students found matching your search');
      }
    } catch (error) {
      console.error('Student search error:', error);
      setError(error.response?.data?.detail || 'Failed to search students');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStudentSelect = (student) => {
    onStudentSelected({
      student_name: student.full_name,
      student_id: student.username,
      student_wallet: student.wallet_address,
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Student Lookup
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Search for registered students to auto-fill their information
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <TextField
            fullWidth
            label="Search by name, student ID, or email"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="e.g., John Doe, ST001, john@example.com"
            variant="outlined"
          />
          <Button
            variant="contained"
            startIcon={<SearchIcon />}
            onClick={handleSearch}
            disabled={loading}
            sx={{ minWidth: 120 }}
          >
            {loading ? <CircularProgress size={20} /> : 'Search'}
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {searched && students.length > 0 && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Found {students.length} student{students.length !== 1 ? 's' : ''}:
            </Typography>
            <List sx={{ maxHeight: 300, overflow: 'auto' }}>
              {students.map((student, index) => (
                <React.Fragment key={student.id}>
                  <ListItem disablePadding>
                    <ListItemButton onClick={() => handleStudentSelect(student)}>
                      <PersonIcon sx={{ mr: 2, color: 'primary.main' }} />
                      <ListItemText
                        primary={student.full_name}
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              ID: {student.username} | Email: {student.email}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Wallet: {student.wallet_address ? 
                                `${student.wallet_address.substring(0, 6)}...${student.wallet_address.substring(38)}` : 
                                'No wallet address'
                              }
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItemButton>
                  </ListItem>
                  {index < students.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Box>
        )}

        {searched && students.length === 0 && !loading && !error && (
          <Alert severity="info">
            No students found. Make sure the student is registered in the system.
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

export default StudentLookup;