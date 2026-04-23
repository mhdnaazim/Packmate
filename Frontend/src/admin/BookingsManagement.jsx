import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Avatar,
  IconButton,
  Chip,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Badge,
  Tooltip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
} from '@mui/material';
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineConnector from '@mui/lab/TimelineConnector';
import {
  Search,
  Add,
  Edit,
  Delete,
  Visibility,
  FilterList,
  LocalShipping,
  Email,
  Phone,
  LocationOn,
  CalendarToday,
  TrendingUp,
  TrendingDown,
  MoreVert,
  Person,
  Business,
  AttachMoney,
  CheckCircle,
  Pending,
  Cancel,
  Schedule,
  LocalMall,
  AccessTime,
} from '@mui/icons-material';
import { format } from 'date-fns';
import api from '../api/axios';

const BookingsManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    api.get('/api/admin/bookings')
      .then((res) => setBookings(res.data.data || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = (String(booking.id)).includes(searchTerm) ||
                         (booking.user_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (booking.company_name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || (booking.status === filterStatus);
    return matchesSearch && matchesFilter;
  });

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleBookingDetails = (booking) => {
    setSelectedBooking(booking);
    setDetailsOpen(true);
  };

  const formatCurrency = (val) => {
    const num = Number(val) || 0;
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
    if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`;
    return `₹${num.toLocaleString()}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return '#4caf50';
      case 'Transit': return '#ff9800';
      case 'Packing': return '#10b981';
      case 'Pending': return '#9c27b0';
      default: return '#64748b';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'paid': return '#4caf50';
      case 'pending': return '#ff9800';
      case 'refunded': return '#f44336';
      default: return '#64748b';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'created': return <Schedule sx={{ fontSize: 16 }} />;
      case 'confirmed': return <CheckCircle sx={{ fontSize: 16 }} />;
      case 'pickup': return <LocalShipping sx={{ fontSize: 16 }} />;
      case 'in_transit': return <LocalMall sx={{ fontSize: 16 }} />;
      case 'delivered': return <CheckCircle sx={{ fontSize: 16 }} />;
      case 'completed': return <CheckCircle sx={{ fontSize: 16 }} />;
      case 'cancelled': return <Cancel sx={{ fontSize: 16 }} />;
      default: return <Schedule sx={{ fontSize: 16 }} />;
    }
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress sx={{ color: '#10b981' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 700, mb: 3 }}>
        Bookings Management
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h6" sx={{ color: '#0f172a', fontSize: '0.875rem' }}>
                    Total Bookings
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 700 }}>
                    {bookings.length}
                  </Typography>
                </Box>
                <Avatar sx={{ backgroundColor: '#10b981', width: 48, height: 48 }}>
                  <LocalShipping />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h6" sx={{ color: '#0f172a', fontSize: '0.875rem' }}>
                    Active Bookings
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 700 }}>
                    {bookings.filter(b => ['confirmed', 'in_transit'].includes(b.status)).length}
                  </Typography>
                </Box>
                <Avatar sx={{ backgroundColor: '#4caf50', width: 48, height: 48 }}>
                  <TrendingUp />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h6" sx={{ color: '#0f172a', fontSize: '0.875rem' }}>
                    Completed Today
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 700 }}>
                    {bookings.filter(b => b.status === 'completed').length}
                  </Typography>
                </Box>
                <Avatar sx={{ backgroundColor: '#9c27b0', width: 48, height: 48 }}>
                  <CheckCircle />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h6" sx={{ color: '#0f172a', fontSize: '0.875rem' }}>
                    Total Revenue
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 700 }}>
                    {formatCurrency(bookings.reduce((sum, b) => sum + (Number(b.estimated_cost) || 0), 0))}
                  </Typography>
                </Box>
                <Avatar sx={{ backgroundColor: '#ff9800', width: 48, height: 48 }}>
                  <AttachMoney />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters and Search */}
      <Paper sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search bookings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: '#64748b' }} />
                  </InputAdornment>
                ),
                sx: {
                  backgroundColor: '#f8fafc',
                  color: '#0f172a',
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: '#e2e8f0',
                    },
                    '&:hover fieldset': {
                      borderColor: '#555',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#10b981',
                    },
                  },
                },
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel sx={{ color: '#64748b' }}>Status Filter</InputLabel>
              <Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                sx={{
                  backgroundColor: '#f8fafc',
                  color: '#0f172a',
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: '#e2e8f0',
                    },
                    '&:hover fieldset': {
                      borderColor: '#555',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#10b981',
                    },
                  },
                }}
              >
                <MenuItem value="all">All Bookings</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Packing">Packing</MenuItem>
                <MenuItem value="Transit">Transit</MenuItem>
                <MenuItem value="Delivered">Delivered</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={5}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                startIcon={<FilterList />}
                sx={{
                  borderColor: '#555',
                  color: '#0f172a',
                  '&:hover': {
                    borderColor: '#10b981',
                    backgroundColor: '#ffffff',
                  },
                }}
              >
                Advanced Filter
              </Button>
              <Button
                variant="contained"
                startIcon={<Add />}
                sx={{ backgroundColor: '#10b981', '&:hover': { backgroundColor: '#059669' } }}
              >
                Create Booking
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Bookings Table */}
      <Paper sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', flexGrow: 1 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>ID</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Customer</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Company</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Route</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Status</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>Total</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredBookings.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((booking) => (
                <TableRow key={booking.id} sx={{ '&:hover': { backgroundColor: '#f8fafc' } }}>
                  <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>{booking.id}</TableCell>
                  <TableCell sx={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                    <Typography variant="body2" sx={{ color: '#0f172a' }}>{booking.user_name}</Typography>
                    <Typography variant="caption" sx={{ color: '#64748b' }}>{booking.user_email}</Typography>
                  </TableCell>
                  <TableCell sx={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>{booking.company_name}</TableCell>
                  <TableCell sx={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                    {booking.from_location || booking.from_address} → {booking.to_location || booking.to_address}
                  </TableCell>
                  <TableCell sx={{ borderBottom: '1px solid #e2e8f0' }}>
                    <Chip label={booking.status} size="small" sx={{ backgroundColor: getStatusColor(booking.status), color: '#0f172a', fontSize: '0.7rem', height: 20 }} />
                  </TableCell>
                  <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0', fontWeight: 600, textAlign: 'center' }}>₹{(Number(booking.estimated_cost) || 0).toLocaleString()}</TableCell>
                  <TableCell sx={{ borderBottom: '1px solid #e2e8f0' }}>
                    <Tooltip title="View Details">
                      <IconButton size="small" onClick={() => handleBookingDetails(booking)}>
                        <Visibility sx={{ fontSize: 18, color: '#10b981' }} />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredBookings.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{ color: '#0f172a' }}
        />
      </Paper>

      {/* Booking Details Dialog */}
      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Booking Information</DialogTitle>
        <DialogContent>
          {selectedBooking && (
            <Box sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 4 }}>
                <Avatar sx={{ bgcolor: '#10b981', width: 64, height: 64 }}>
                  <LocalShipping />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>Booking #{selectedBooking.id}</Typography>
                  <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                    <Chip
                      label={selectedBooking.status}
                      sx={{ backgroundColor: getStatusColor(selectedBooking.status), color: '#0f172a', fontWeight: 600 }}
                    />
                  </Box>
                </Box>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="textSecondary">Customer Details</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>{selectedBooking.user_name}</Typography>
                  <Typography variant="body2">{selectedBooking.user_email}</Typography>
                  <Typography variant="body2">{selectedBooking.user_mobile}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="textSecondary">Logistics Provider</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>{selectedBooking.company_name}</Typography>
                  <Typography variant="body2">Service: {selectedBooking.truck_type}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="textSecondary">Pickup Address</Typography>
                  <Typography variant="body1">{selectedBooking.from_location || selectedBooking.from_address}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="textSecondary">Delivery Address</Typography>
                  <Typography variant="body1">{selectedBooking.to_location || selectedBooking.to_address}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="textSecondary">Booking Economics</Typography>
                  <Typography variant="h6" sx={{ color: '#10b981', fontWeight: 800 }}>₹{(Number(selectedBooking.estimated_cost) || 0).toLocaleString()}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="textSecondary">Booking Logistics</Typography>
                  <Typography variant="body1">Distance: {selectedBooking.distance_km} km</Typography>
                  <Typography variant="body2">House: {selectedBooking.house_type}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="textSecondary">Timeline</Typography>
                  <Typography variant="body2">Created At: {selectedBooking.created_at ? format(new Date(selectedBooking.created_at), 'PPP') : '-'}</Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setDetailsOpen(false)} variant="outlined">Close</Button>
          <Button variant="contained" sx={{ bgcolor: '#10b981' }}>Generate Invoice</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BookingsManagement;
