import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  CircularProgress,
} from '@mui/material';
import { Chat } from '@mui/icons-material';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { getStoredCompany } from '../api/axios';
import { companyTheme } from './companyTheme';

const statusColor = (s) => {
  if (s === 'Delivered') return 'success';
  if (s === 'Transit') return 'info';
  if (s === 'Packing') return 'warning';
  return 'default';
};

const CompanyDashboard = () => {
  const company = getStoredCompany();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!company?.id) return;
    setLoading(true);
    Promise.all([
      api.get('/api/packmate/bookings/company', { params: { company_id: company.id } }),
      api.get('/api/packmate/payments', { params: { company_id: company.id } }),
    ])
      .then(([bRes, pRes]) => {
        setBookings(bRes.data.data || []);
        setPayments(pRes.data.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [company?.id]);

  const pending = bookings.filter((b) => b.status === 'Pending').length;
  const inProgress = bookings.filter((b) => ['Packing', 'Transit'].includes(b.status)).length;
  const delivered = bookings.filter((b) => b.status === 'Delivered').length;
  const totalRevenue = payments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
  const recentBookings = bookings.slice(0, 5);

  if (!company) return null;

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
        <CircularProgress sx={{ color: companyTheme.primary }} />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" color="#0f172a" gutterBottom>
        Welcome back, {company.name}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Here’s what’s happening with your bookings and earnings.
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">Total Bookings</Typography>
              <Typography variant="h4" fontWeight="bold" color="#0f172a">{bookings.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">Pending</Typography>
              <Typography variant="h4" fontWeight="bold" color="#0f172a">{pending}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">In progress</Typography>
              <Typography variant="h4" fontWeight="bold" color="#0f172a">{inProgress}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">Total earnings</Typography>
              <Typography variant="h4" fontWeight="bold" color="#0f172a">₹{totalRevenue.toLocaleString()}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <Box sx={{ p: 2, borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight="600" color="#0f172a">Recent bookings</Typography>
          <Button variant="outlined" size="small" onClick={() => navigate('/company/bookings')} sx={{ borderColor: '#0d9488', color: '#0d9488' }}>
            View all
          </Button>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Route</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="right">Chat</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {recentBookings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>No bookings yet</TableCell>
                </TableRow>
              ) : (
                recentBookings.map((b) => (
                  <TableRow key={b.id} hover sx={{ '&:last-child td': { border: 0 }, '&:hover': { bgcolor: companyTheme.primaryHover } }}>
                    <TableCell sx={{ color: companyTheme.text }}>#{b.id}</TableCell>
                    <TableCell>{b.user_name || '—'} <Typography component="span" variant="caption" sx={{ color: companyTheme.textSecondary }}>({b.user_email})</Typography></TableCell>
                    <TableCell sx={{ color: companyTheme.text }}>{b.from_location || b.from_address} → {b.to_location || b.to_address}</TableCell>
                    <TableCell><Chip label={b.status} color={statusColor(b.status)} size="small" /></TableCell>
                    <TableCell sx={{ color: companyTheme.text }}>₹{b.estimated_cost ?? '—'}</TableCell>
                    <TableCell align="right">
                      <Button component={Link} to={`/company/booking/${b.id}`} size="small" startIcon={<Chat />} sx={{ color: companyTheme.primary, '&:hover': { bgcolor: companyTheme.primaryHover } }}>Chat</Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default CompanyDashboard;
