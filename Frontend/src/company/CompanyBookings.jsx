import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Alert,
  CircularProgress,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
  InputAdornment,
  TablePagination,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Search, Refresh, Chat, Collections, Close } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { getStoredCompany } from '../api/axios';
import { companyTheme } from './companyTheme';

const statusColor = (s) => {
  if (s === 'Delivered') return 'success';
  if (s === 'Transit') return 'info';
  if (s === 'Packing') return 'warning';
  if (s === 'Cancelled') return 'default';
  return 'default';
};

const paymentStatusColor = (s) => {
  if (s === 'success') return 'success';
  if (s === 'cod') return 'info';
  if (s === 'pending') return 'warning';
  if (s === 'failed') return 'error';
  return 'default';
};

const paymentStatusLabel = (s) => {
  if (!s) return 'Unpaid';
  if (s === 'success') return 'Paid';
  if (s === 'cod') return 'COD';
  if (s === 'pending') return 'Pending';
  if (s === 'failed') return 'Failed';
  return s;
};

const STATUS_OPTIONS = ['Pending', 'Packing', 'Transit', 'Delivered'];

const CompanyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPayment, setFilterPayment] = useState('all'); // 'all' | 'paid' | 'unpaid'
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const company = getStoredCompany();

  const fetchBookings = async () => {
    if (!company?.id) return;
    setLoading(true);
    try {
      const res = await api.get('/api/packmate/bookings/company', { params: { company_id: company.id } });
      setBookings(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [company?.id]);

  const canPickOrder = (b) => {
    return b.payment_status === 'success' || b.payment_status === 'cod';
  };

  const handleStatusChange = async (bookingId, newStatus) => {
    setUpdatingId(bookingId);
    try {
      await api.put(`/api/packmate/bookings/${bookingId}/status`, { status: newStatus });
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b)));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = bookings.filter((b) => {
    const matchSearch = (b.user_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.user_email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(b.id).includes(searchTerm);
    const matchStatus = filterStatus === 'all' || b.status === filterStatus;
    const isPaidOrCod = b.payment_status === 'success' || b.payment_status === 'cod';
    const matchPayment =
      filterPayment === 'all' ||
      (filterPayment === 'paid' && isPaidOrCod) ||
      (filterPayment === 'unpaid' && !isPaidOrCod);
    return matchSearch && matchStatus && matchPayment;
  });

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  if (!company) return null;

  return (
    <Box>
      <Typography variant="h4" fontWeight="700" sx={{ color: companyTheme.text, letterSpacing: '-0.02em' }} gutterBottom>
        Bookings
      </Typography>
      <Typography sx={{ color: companyTheme.textSecondary, mb: 3 }}>
        All bookings (paid and unpaid). Manage status and chat.
      </Typography>

      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: `1px solid ${companyTheme.border}`, p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
          <TextField
            size="small"
            placeholder="Search by customer or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" sx={{ color: companyTheme.textSecondary }} />
                </InputAdornment>
              ),
              sx: { bgcolor: companyTheme.bgCard, minWidth: 220, borderRadius: 1.5, '& fieldset': { borderColor: companyTheme.border } },
            }}
          />
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Status</InputLabel>
            <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} label="Status" sx={{ borderRadius: 1.5 }}>
              <MenuItem value="all">All</MenuItem>
              {STATUS_OPTIONS.map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Payment</InputLabel>
            <Select value={filterPayment} onChange={(e) => { setFilterPayment(e.target.value); setPage(0); }} label="Payment" sx={{ borderRadius: 1.5 }}>
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="paid">Paid / COD</MenuItem>
              <MenuItem value="unpaid">Unpaid</MenuItem>
            </Select>
          </FormControl>
          <Button startIcon={<Refresh />} onClick={fetchBookings} disabled={loading} variant="outlined" size="small" sx={{ borderColor: companyTheme.primary, color: companyTheme.primary, '&:hover': { borderColor: companyTheme.primaryDark, bgcolor: companyTheme.primaryHover } }}>
            Refresh
          </Button>
        </Box>
      </Paper>

      <Paper sx={{ borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: `1px solid ${companyTheme.border}`, overflow: 'hidden' }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress sx={{ color: companyTheme.primary }} />
          </Box>
        ) : filtered.length === 0 ? (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <Typography sx={{ color: companyTheme.textSecondary }}>No bookings match your filters.</Typography>
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: companyTheme.bgMain }}>
                    <TableCell sx={{ fontWeight: 600, color: companyTheme.text }}>ID</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: companyTheme.text }}>Customer</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: companyTheme.text }}>From → To</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: companyTheme.text }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: companyTheme.text }}>Payment</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: companyTheme.text }}>Est. cost</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: companyTheme.text }}>Update status</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: companyTheme.text }} align="right">Chat</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginated.map((b) => (
                    <TableRow key={b.id} hover sx={{ '&:hover': { bgcolor: companyTheme.primaryHover } }}>
                      <TableCell sx={{ color: companyTheme.text }}>#{b.id}</TableCell>
                      <TableCell>
                        <Typography fontWeight={500} sx={{ color: companyTheme.text }}>{b.user_name || '—'}</Typography>
                        <Typography variant="caption" sx={{ color: companyTheme.textSecondary }}>{b.user_email || '—'}</Typography>
                      </TableCell>
                      <TableCell sx={{ color: companyTheme.text }}>{b.from_location || b.from_address} → {b.to_location || b.to_address}</TableCell>
                      <TableCell><Chip label={b.status} color={statusColor(b.status)} size="small" /></TableCell>
                      <TableCell><Chip label={paymentStatusLabel(b.payment_status)} color={paymentStatusColor(b.payment_status)} size="small" /></TableCell>
                      <TableCell sx={{ color: companyTheme.text }}>₹{b.estimated_cost ?? '—'}</TableCell>
                      <TableCell>
                        <FormControl size="small" sx={{ minWidth: 130 }} disabled={updatingId === b.id || b.status === 'Cancelled'}>
                          <Select
                            value={b.status}
                            onChange={(e) => handleStatusChange(b.id, e.target.value)}
                            displayEmpty
                            sx={{ fontSize: '0.875rem', borderRadius: 1.5 }}
                            error={b.status === 'Pending' && !canPickOrder(b)}
                          >
                            <MenuItem value="Pending">Pending</MenuItem>
                            <MenuItem value="Packing" disabled={!canPickOrder(b)}>Packing</MenuItem>
                            <MenuItem value="Transit" disabled={!canPickOrder(b)}>Transit</MenuItem>
                            <MenuItem value="Delivered" disabled={!canPickOrder(b)}>Delivered</MenuItem>
                            <MenuItem value="Cancelled" disabled>Cancelled</MenuItem>
                          </Select>
                        </FormControl>
                        {b.status === 'Pending' && !canPickOrder(b) && (
                          <Typography variant="caption" display="block" sx={{ color: companyTheme.textSecondary, mt: 0.5 }}>
                            Awaiting payment or COD
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <Button
                          component={Link}
                          to={`/company/booking/${b.id}`}
                          size="small"
                          variant="outlined"
                          startIcon={<Chat />}
                          sx={{ borderColor: companyTheme.primary, color: companyTheme.primary, '&:hover': { borderColor: companyTheme.primaryDark, bgcolor: companyTheme.primaryHover } }}
                        >
                          Chat
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={filtered.length}
              page={page}
              onPageChange={(_, p) => setPage(p)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
              rowsPerPageOptions={[5, 10, 25]}
              sx={{ borderTop: `1px solid ${companyTheme.border}`, '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': { color: companyTheme.textSecondary } }}
            />
          </>
        )}
      </Paper>


    </Box>
  );
};

export default CompanyBookings;
