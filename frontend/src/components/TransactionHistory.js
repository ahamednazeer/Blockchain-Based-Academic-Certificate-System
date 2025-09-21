import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Grid,
  Card,
  CardContent,
  Chip,
  InputAdornment,
  IconButton,
  Tooltip,
  Avatar,
  Link,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Search as SearchIcon,
  Launch as LaunchIcon,
  TrendingUp,
  Send as SendIcon,
  Block as BlockIcon,
  HourglassEmpty as PendingIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker as MuiDatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import api from '../utils/auth';

const StatCard = ({ title, value, icon, color, subtitle }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent>
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography color="textSecondary" gutterBottom variant="body2">
            {title}
          </Typography>
          <Typography variant="h4" component="div" fontWeight="bold">
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="textSecondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        <Avatar sx={{ bgcolor: color, width: 48, height: 48 }}>
          {icon}
        </Avatar>
      </Box>
    </CardContent>
  </Card>
);

export default function TransactionHistory() {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState(null);
  const [dateTo, setDateTo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    successful: 0,
    pending: 0,
    failed: 0,
  });

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    filterTransactions();
    calculateStats();
  }, [searchTerm, statusFilter, typeFilter, dateFrom, dateTo, transactions]);

  const fetchTransactions = async () => {
    try {
      const response = await api.get('/transactions/');
      setTransactions(response.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const filterTransactions = () => {
    let filtered = [...transactions];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(tx =>
        tx.tx_hash?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.degree?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.certificate_id?.toString().includes(searchTerm)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(tx => tx.status === statusFilter);
    }

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(tx => tx.type === typeFilter);
    }

    // Date filters
    if (dateFrom) {
      filtered = filtered.filter(tx => 
        dayjs(tx.created_at).isAfter(dayjs(dateFrom).startOf('day'))
      );
    }
    if (dateTo) {
      filtered = filtered.filter(tx => 
        dayjs(tx.created_at).isBefore(dayjs(dateTo).endOf('day'))
      );
    }

    setFilteredTransactions(filtered);
  };

  const calculateStats = () => {
    const total = filteredTransactions.length;
    const successful = filteredTransactions.filter(tx => tx.status === 'success').length;
    const pending = filteredTransactions.filter(tx => tx.status === 'pending').length;
    const failed = filteredTransactions.filter(tx => tx.status === 'failed').length;

    setStats({ total, successful, pending, failed });
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircleIcon fontSize="small" />;
      case 'pending':
        return <PendingIcon fontSize="small" />;
      case 'failed':
        return <ErrorIcon fontSize="small" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success':
        return 'success';
      case 'pending':
        return 'warning';
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'issue':
        return <SendIcon fontSize="small" />;
      case 'revoke':
        return <BlockIcon fontSize="small" />;
      default:
        return null;
    }
  };

  const openEtherscan = (txHash) => {
    // For mainnet: https://etherscan.io/tx/${txHash}
    // For testnet: https://goerli.etherscan.io/tx/${txHash}
    // For local: just show the hash
    window.open(`https://etherscan.io/tx/${txHash}`, '_blank');
  };

  const columns = [
    {
      field: 'tx_hash',
      headerName: 'Transaction Hash',
      width: 200,
      renderCell: (params) => (
        <Box display="flex" alignItems="center">
          <Typography 
            variant="body2" 
            sx={{ fontFamily: 'monospace', mr: 1 }}
          >
            {params.value?.substring(0, 16)}...
          </Typography>
          <Tooltip title="View on Etherscan">
            <IconButton 
              size="small" 
              onClick={() => openEtherscan(params.value)}
            >
              <LaunchIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
    {
      field: 'type',
      headerName: 'Type',
      width: 120,
      renderCell: (params) => (
        <Chip
          icon={getTypeIcon(params.value)}
          label={params.value?.toUpperCase()}
          variant="outlined"
          size="small"
          color={params.value === 'issue' ? 'primary' : 'secondary'}
        />
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip
          icon={getStatusIcon(params.value)}
          label={params.value?.toUpperCase()}
          color={getStatusColor(params.value)}
          size="small"
        />
      ),
    },
    {
      field: 'certificate_id',
      headerName: 'Cert ID',
      width: 100,
      renderCell: (params) => (
        <Chip label={`#${params.value}`} variant="outlined" size="small" />
      ),
    },
    {
      field: 'student_name',
      headerName: 'Student',
      width: 150,
      renderCell: (params) => (
        <Box display="flex" alignItems="center">
          <Avatar sx={{ width: 24, height: 24, mr: 1, fontSize: '0.8rem' }}>
            {params.value?.charAt(0)}
          </Avatar>
          <Typography variant="body2">{params.value}</Typography>
        </Box>
      ),
    },
    { field: 'degree', headerName: 'Degree', width: 150 },
    {
      field: 'block_number',
      headerName: 'Block',
      width: 100,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
          {params.value || '-'}
        </Typography>
      ),
    },
    {
      field: 'gas_used',
      headerName: 'Gas Used',
      width: 100,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
          {params.value ? `${parseInt(params.value).toLocaleString()}` : '-'}
        </Typography>
      ),
    },
    {
      field: 'created_at',
      headerName: 'Date',
      width: 130,
      renderCell: (params) => (
        <Typography variant="body2">
          {dayjs(params.value).format('MMM DD, YYYY HH:mm')}
        </Typography>
      ),
    },
  ];

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold" color="primary">
          Transaction History
        </Typography>
        <Tooltip title="Refresh">
          <IconButton onClick={fetchTransactions} disabled={loading}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Transactions"
            value={stats.total}
            icon={<TrendingUp />}
            color="primary.main"
            subtitle="All time"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Successful"
            value={stats.successful}
            icon={<CheckCircleIcon />}
            color="success.main"
            subtitle={`${stats.total > 0 ? Math.round((stats.successful / stats.total) * 100) : 0}% success rate`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pending"
            value={stats.pending}
            icon={<PendingIcon />}
            color="warning.main"
            subtitle="Awaiting confirmation"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Failed"
            value={stats.failed}
            icon={<ErrorIcon />}
            color="error.main"
            subtitle="Requires attention"
          />
        </Grid>
      </Grid>

      <Paper sx={{ p: 3 }}>
        {/* Filters */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search transactions..."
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
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="success">Success</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="failed">Failed</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Type</InputLabel>
              <Select
                value={typeFilter}
                label="Type"
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <MenuItem value="all">All Types</MenuItem>
                <MenuItem value="issue">Issue</MenuItem>
                <MenuItem value="revoke">Revoke</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <MuiDatePicker
                label="From Date"
                value={dateFrom}
                onChange={setDateFrom}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} md={2}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <MuiDatePicker
                label="To Date"
                value={dateTo}
                onChange={setDateTo}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </LocalizationProvider>
          </Grid>
        </Grid>

        {/* Transactions Table */}
        <DataGrid
          rows={filteredTransactions}
          columns={columns}
          pageSize={25}
          rowsPerPageOptions={[25, 50, 100]}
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
    </Box>
  );
}