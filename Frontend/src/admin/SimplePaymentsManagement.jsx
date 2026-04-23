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
  Tooltip,
} from '@mui/material';
import {
  Search,
  Visibility,
  FilterList,
  AccountBalance,
  TrendingUp,
  Download,
  LocalShipping,
  Assignment,
} from '@mui/icons-material';
import { format } from 'date-fns';
import api from '../api/axios';
import { adminTheme } from './adminTheme';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const SimplePaymentsManagement = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = () => {
    setLoading(true);
    api.get('/api/admin/payments')
      .then((res) => setPayments(res.data.data || []))
      .catch(() => setPayments([]))
      .finally(() => setLoading(false));
  };

  const filteredPayments = payments.filter(payment => {
    const searchStr = searchTerm.toLowerCase();
    const matchesSearch = 
      String(payment.id).toLowerCase().includes(searchStr) ||
      String(payment.booking_id).toLowerCase().includes(searchStr) ||
      (payment.user_name || '').toLowerCase().includes(searchStr) ||
      (payment.company_name || '').toLowerCase().includes(searchStr) ||
      (payment.transaction_id || '').toLowerCase().includes(searchStr);
    
    const matchesFilter = filterStatus === 'all' || payment.status === filterStatus || payment.booking_status?.toLowerCase() === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handlePaymentDetails = (payment) => {
    setSelectedPayment(payment);
    setDetailsOpen(true);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'success':
      case 'completed':
      case 'delivered': return adminTheme.primary;
      case 'pending':
      case 'transit':
      case 'packing': return '#f59e0b';
      case 'failed':
      case 'cancelled': return '#ef4444';
      default: return '#64748b';
    }
  };

  const totalRevenue = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const totalCompleted = payments.filter(p => p.booking_status === 'Delivered').length;

  const handleExportPDF = () => {
    const doc = new jsPDF('landscape');
    doc.setFontSize(20);
    doc.setTextColor(15, 23, 42);
    doc.text('PackMate - Master Business Report', 14, 22);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    doc.text(`Total Records: ${filteredPayments.length}`, 14, 35);
    doc.text(`Total Revenue: INR ${totalRevenue.toLocaleString()}`, 14, 40);

    const tableData = filteredPayments.map(p => [
      new Date(p.created_at).toLocaleDateString(),
      `#${p.booking_id}`,
      p.user_name || 'N/A',
      p.company_name || 'N/A',
      `${p.from_location} -> ${p.to_location}`,
      `INR ${Number(p.amount).toLocaleString()}`,
      p.status.toUpperCase(),
      p.booking_status.toUpperCase()
    ]);

    autoTable(doc, {
      startY: 45,
      head: [['Date', 'Booking', 'Customer', 'Company', 'Route', 'Amount', 'Payment', 'Delivery']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42] },
      styles: { fontSize: 8 }
    });

    doc.save(`PackMate_Admin_Report_${Date.now()}.pdf`);
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress sx={{ backgroundColor: '#ffffff', '& .MuiLinearProgress-bar': { backgroundColor: adminTheme.primary } }} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 800, letterSpacing: '-0.02em' }}>
            System Reports
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Comprehensive audit of all transactions and logistics operations
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Download />}
          onClick={handleExportPDF}
          sx={{
            bgcolor: '#0f172a',
            '&:hover': { bgcolor: '#1e293b' },
            borderRadius: 2,
            px: 3,
            textTransform: 'none',
            fontWeight: 600
          }}
        >
          Export Master Report
        </Button>
      </Box>

      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={4}>
          <Card elevation={0} sx={{ border: `1px solid ${adminTheme.border}`, borderRadius: 4 }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 3 }}>
               <Avatar sx={{ bgcolor: adminTheme.primaryLight, color: adminTheme.primary, width: 56, height: 56 }}>
                 <AccountBalance />
               </Avatar>
               <Box>
                 <Typography variant="caption" color="text.secondary" fontWeight="600">TOTAL VOLUME</Typography>
                 <Typography variant="h5" fontWeight="800">₹{totalRevenue.toLocaleString()}</Typography>
               </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Card elevation={0} sx={{ border: `1px solid ${adminTheme.border}`, borderRadius: 4 }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 3 }}>
               <Avatar sx={{ bgcolor: '#eff6ff', color: '#1d4ed8', width: 56, height: 56 }}>
                 <LocalShipping />
               </Avatar>
               <Box>
                 <Typography variant="caption" color="text.secondary" fontWeight="600">DELIVERED ORDERS</Typography>
                 <Typography variant="h5" fontWeight="800">{totalCompleted}</Typography>
               </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Card elevation={0} sx={{ border: `1px solid ${adminTheme.border}`, borderRadius: 4 }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 3 }}>
               <Avatar sx={{ bgcolor: '#fef2f2', color: '#dc2626', width: 56, height: 56 }}>
                 <Assignment />
               </Avatar>
               <Box>
                 <Typography variant="caption" color="text.secondary" fontWeight="600">TOTAL RECORDS</Typography>
                 <Typography variant="h5" fontWeight="800">{payments.length}</Typography>
               </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper elevation={0} sx={{ border: `1px solid ${adminTheme.border}`, borderRadius: 4, overflow: 'hidden' }}>
        <Box sx={{ p: 2.5, borderBottom: `1px solid ${adminTheme.border}`, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            size="small"
            placeholder="Search customer, company, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ flexGrow: 1, maxWidth: 400 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Status</InputLabel>
            <Select value={filterStatus} label="Status" onChange={(e) => setFilterStatus(e.target.value)}>
              <MenuItem value="all">All Statuses</MenuItem>
              <MenuItem value="success">Payment: Success</MenuItem>
              <MenuItem value="delivered">Delivery: Done</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="transit">In Transit</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <TableContainer>
          <Table sx={{ minWidth: 1000 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Customer</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Company</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Route</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Amount</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Payment</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Delivery</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPayments.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((payment) => (
                <TableRow key={payment.id} hover>
                  <TableCell>{new Date(payment.created_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="600">{payment.user_name}</Typography>
                    <Typography variant="caption" color="text.secondary">{payment.user_email}</Typography>
                  </TableCell>
                  <TableCell>{payment.company_name}</TableCell>
                  <TableCell>
                    <Typography variant="caption" display="block">{payment.from_location}</Typography>
                    <Typography variant="caption" display="block" color="text.secondary">to {payment.to_location}</Typography>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>₹{Number(payment.amount).toLocaleString()}</TableCell>
                  <TableCell>
                    <Chip label={payment.status} size="small" sx={{ bgcolor: payment.status === 'success' ? '#ecfdf5' : '#fef2f2', color: payment.status === 'success' ? '#059669' : '#dc2626', fontWeight: 700, fontSize: '0.65rem' }} />
                  </TableCell>
                  <TableCell>
                    <Chip label={payment.booking_status} size="small" sx={{ bgcolor: getStatusColor(payment.booking_status) + '15', color: getStatusColor(payment.booking_status), fontWeight: 700, fontSize: '0.65rem' }} />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="View Details">
                      <IconButton onClick={() => handlePaymentDetails(payment)} size="small">
                        <Visibility fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50]}
          component="div"
          count={filteredPayments.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>

      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, borderBottom: `1px solid ${adminTheme.border}` }}>Transaction Deep-Dive</DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {selectedPayment && (
            <Grid container spacing={2}>
              <Grid item xs={6}>
                 <Typography variant="caption" color="text.secondary">BOOKING REFERENCE</Typography>
                 <Typography variant="body1" fontWeight="700">#{selectedPayment.booking_id}</Typography>
              </Grid>
              <Grid item xs={6}>
                 <Typography variant="caption" color="text.secondary">TRANSACTION ID</Typography>
                 <Typography variant="body1" fontWeight="700">{selectedPayment.transaction_id || 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12}>
                 <Typography variant="caption" color="text.secondary">SERVICE ROUTE</Typography>
                 <Typography variant="body1">{selectedPayment.from_location} to {selectedPayment.to_location}</Typography>
              </Grid>
              <Grid item xs={6}>
                 <Typography variant="caption" color="text.secondary">PAYMENT METHOD</Typography>
                 <Typography variant="body1" sx={{ textTransform: 'uppercase' }}>{selectedPayment.payment_method}</Typography>
              </Grid>
              <Grid item xs={6}>
                 <Typography variant="caption" color="text.secondary">TOTAL AMOUNT</Typography>
                 <Typography variant="h6" color="primary" fontWeight="800">₹{Number(selectedPayment.amount).toLocaleString()}</Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5, borderTop: `1px solid ${adminTheme.border}` }}>
          <Button onClick={() => setDetailsOpen(false)} sx={{ color: 'text.secondary', fontWeight: 600 }}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SimplePaymentsManagement;
