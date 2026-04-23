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
import {
  Search,
  Add,
  Edit,
  Delete,
  Visibility,
  FilterList,
  AttachMoney,
  Email,
  Phone,
  CalendarToday,
  TrendingUp,
  TrendingDown,
  MoreVert,
  Receipt,
  CreditCard,
  AccountBalance,
  Payment,
  CheckCircle,
  Pending,
  Error,
  Refresh,
  Download,
} from '@mui/icons-material';
import { format } from 'date-fns';
import api from '../api/axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const mapPaymentFromApi = (p) => {
  const amount = Number(p.amount) || 0;
  const status = (p.status === 'success' ? 'completed' : p.status) || 'pending';
  const method = (p.payment_method === 'card' || p.payment_method === 'upi' || p.payment_method === 'netbanking' || p.payment_method === 'wallet') ? 'online' : 'cod';
  const paymentDate = p.created_at || null;
  return {
    id: p.id,
    paymentId: `PAY${String(p.id).padStart(6, '0')}`,
    bookingId: `BK${String(p.booking_id).padStart(6, '0')}`,
    customerName: p.user_name || '—',
    customerEmail: p.user_email || '—',
    customerPhone: '—',
    companyName: p.company_name || '—',
    amount,
    commission: 0,
    status,
    method,
    paymentDate,
    dueDate: p.created_at || new Date().toISOString().slice(0, 10),
    gst: 0,
    netAmount: amount,
    transactionId: null,
  };
};

const PaymentsManagement = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterMethod, setFilterMethod] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const fetchPayments = () => {
    setLoading(true);
    api.get('/api/admin/payments')
      .then((res) => {
        const data = res.data.data || [];
        setPayments(data.map(mapPaymentFromApi));
      })
      .catch(() => setPayments([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.paymentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.bookingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.companyName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || payment.status === filterStatus;
    const matchesMethod = filterMethod === 'all' || payment.method === filterMethod;
    
    let matchesDate = true;
    if (payment.paymentDate) {
      const pDate = new Date(payment.paymentDate);
      pDate.setHours(0, 0, 0, 0);
      
      if (startDate) {
        const sDate = new Date(startDate);
        sDate.setHours(0, 0, 0, 0);
        if (pDate < sDate) matchesDate = false;
      }
      if (endDate) {
        const eDate = new Date(endDate);
        eDate.setHours(0, 0, 0, 0);
        if (pDate > eDate) matchesDate = false;
      }
    } else if (startDate || endDate) {
      matchesDate = false;
    }

    return matchesSearch && matchesStatus && matchesMethod && matchesDate;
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
    switch (status) {
      case 'completed': return '#4caf50';
      case 'pending': return '#ff9800';
      case 'failed': return '#f44336';
      case 'refunded': return '#9c27b0';
      default: return '#64748b';
    }
  };

  const getMethodColor = (method) => {
    switch (method) {
      case 'online': return '#10b981';
      case 'cod': return '#4caf50';
      default: return '#64748b';
    }
  };

  const handleExportPDF = () => {
    const doc = new jsPDF('landscape');
    doc.setFontSize(20);
    doc.text('PackMate System Payments Report', 14, 22);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
    
    let filterText = 'Filters: All Data';
    if (startDate || endDate) {
      filterText = `Period: ${startDate || 'Any'} to ${endDate || 'Any'}`;
    }
    doc.text(filterText, 14, 36);

    const tableData = filteredPayments.map(p => [
      p.paymentId,
      p.customerName,
      p.companyName,
      `INR ${p.amount.toLocaleString()}`,
      `INR ${p.commission.toLocaleString()}`,
      p.status.toUpperCase(),
      p.method.toUpperCase(),
      p.paymentDate ? new Date(p.paymentDate).toLocaleDateString() : 'N/A'
    ]);

    autoTable(doc, {
      startY: 40,
      head: [['ID', 'Customer', 'Company', 'Amount', 'Commission', 'Status', 'Method', 'Date']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129] }
    });

    doc.save('PackMate_Payments_Report.pdf');
  };

  const totalRevenue = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const thisMonthRevenue = payments
    .filter(p => p.paymentDate && new Date(p.paymentDate).getMonth() === new Date().getMonth() && new Date(p.paymentDate).getFullYear() === new Date().getFullYear())
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const totalCommission = payments.reduce((sum, p) => sum + (Number(p.commission) || 0), 0);
  const pendingAmount = payments
    .filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const formatLakhs = (num) => {
    const n = Number(num);
    if (n !== n) return '0.0';
    return (n / 100000).toFixed(1);
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress sx={{ backgroundColor: '#ffffff' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 700 }}>
          Payments Management
        </Typography>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={fetchPayments}
          disabled={loading}
          sx={{ borderColor: '#10b981', color: '#10b981', '&:hover': { borderColor: '#059669', bgcolor: 'rgba(16, 185, 129, 0.08)' } }}
        >
          Refresh
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h6" sx={{ color: '#0f172a', fontSize: '0.875rem' }}>
                    Total Revenue
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 700 }}>
                    ₹{formatLakhs(totalRevenue)}L
                  </Typography>
                </Box>
                <Avatar sx={{ backgroundColor: '#10b981', width: 48, height: 48 }}>
                  <AccountBalance />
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
                    This Month
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 700 }}>
                    ₹{formatLakhs(thisMonthRevenue)}L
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
                    Commission Earned
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 700 }}>
                    ₹{formatLakhs(totalCommission)}L
                  </Typography>
                </Box>
                <Avatar sx={{ backgroundColor: '#9c27b0', width: 48, height: 48 }}>
                  <Receipt />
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
                    Pending Payments
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 700 }}>
                    ₹{pendingAmount.toLocaleString()}
                  </Typography>
                </Box>
                <Avatar sx={{ backgroundColor: '#ff9800', width: 48, height: 48 }}>
                  <Pending />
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
              placeholder="Search payments..."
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
                <MenuItem value="all">All Payments</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="failed">Failed</MenuItem>
                <MenuItem value="refunded">Refunded</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel sx={{ color: '#64748b' }}>Payment Method</InputLabel>
              <Select
                value={filterMethod}
                onChange={(e) => setFilterMethod(e.target.value)}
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
                <MenuItem value="all">All Methods</MenuItem>
                <MenuItem value="online">Online</MenuItem>
                <MenuItem value="cod">Cash on Delivery</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6} md={1.5}>
            <TextField
              fullWidth
              label="From Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>
          <Grid item xs={6} md={1.5}>
            <TextField
              fullWidth
              label="To Date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={1}>
            <Button
              fullWidth
              variant="text"
              onClick={() => {
                setSearchTerm('');
                setFilterStatus('all');
                setFilterMethod('all');
                setStartDate('');
                setEndDate('');
              }}
              sx={{ color: '#64748b', fontSize: '0.75rem', '&:hover': { color: '#ef4444' } }}
            >
              Clear
            </Button>
          </Grid>
          <Grid item xs={12} md={2}>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                startIcon={<Download />}
                onClick={handleExportPDF}
                sx={{ backgroundColor: '#10b981', '&:hover': { backgroundColor: '#059669' }, whiteSpace: 'nowrap' }}
              >
                Export
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Payments Table */}
      <Paper sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', flexGrow: 1 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Payment ID</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Customer</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Company</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Amount</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Commission</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Status</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Method</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPayments.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((payment) => (
                <TableRow key={payment.id} sx={{ '&:hover': { backgroundColor: '#f8fafc' } }}>
                  <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>
                    <Typography variant="body2" sx={{ color: '#10b981', fontWeight: 500 }}>
                      {payment.paymentId}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748b' }}>
                      {payment.transactionId}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                    <Box>
                      <Typography variant="body2" sx={{ color: '#0f172a' }}>
                        {payment.customerName}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#64748b' }}>
                        {payment.customerEmail}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                    <Typography variant="body2" sx={{ color: '#0f172a' }}>
                      {payment.companyName}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>
                    <Typography variant="body2" sx={{ color: '#0f172a' }}>
                      ₹{payment.amount.toLocaleString()}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748b' }}>
                      GST: ₹{payment.gst.toLocaleString()}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>
                    <Typography variant="body2" sx={{ color: '#0f172a' }}>
                      ₹{payment.commission.toLocaleString()}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ borderBottom: '1px solid #e2e8f0' }}>
                    <Chip
                      label={payment.status}
                      size="small"
                      sx={{
                        backgroundColor: getStatusColor(payment.status),
                        color: '#0f172a',
                        fontSize: '0.7rem',
                        height: 20,
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ borderBottom: '1px solid #e2e8f0' }}>
                    <Chip
                      label={payment.method === 'online' ? 'Online' : 'COD'}
                      size="small"
                      sx={{
                        backgroundColor: getMethodColor(payment.method),
                        color: '#0f172a',
                        fontSize: '0.7rem',
                        height: 20,
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                    <Box>
                      <Typography variant="body2" sx={{ color: '#0f172a' }}>
                        {payment.paymentDate ? format(new Date(payment.paymentDate), 'PPP') : 'Not Paid'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#64748b' }}>
                        Due: {format(new Date(payment.dueDate), 'PPP')}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredPayments.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{
              color: '#0f172a',
              '& .MuiTablePagination-selectRoot': {
                color: '#0f172a',
              },
              '& .MuiTablePagination-select': {
                color: '#0f172a',
              },
              '& .MuiTablePagination-displayedRows': {
                color: '#64748b',
              },
            }}
          />
        </Paper>

      {/* Payment Details Dialog */}
      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: '#ffffff',
            color: '#0f172a',
            border: '1px solid #e2e8f0',
          },
        }}
      >
        <DialogTitle sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>
          Payment Details
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          {selectedPayment && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
                <Avatar sx={{ bgcolor: '#10b981', width: 64, height: 64 }}>
                  <Payment />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ color: '#0f172a' }}>
                    {selectedPayment.paymentId}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                    <Chip
                      label={selectedPayment.status}
                      sx={{
                        backgroundColor: getStatusColor(selectedPayment.status),
                        color: '#0f172a',
                      }}
                    />
                    <Chip
                      label={selectedPayment.method === 'online' ? 'Online' : 'Cash on Delivery'}
                      sx={{
                        backgroundColor: getMethodColor(selectedPayment.method),
                        color: '#0f172a',
                      }}
                    />
                  </Box>
                </Box>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" sx={{ color: '#64748b' }}>Customer Information</Typography>
                  <Typography variant="body1" sx={{ color: '#0f172a' }}>
                    {selectedPayment.customerName}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                    {selectedPayment.customerEmail}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                    {selectedPayment.customerPhone}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" sx={{ color: '#64748b' }}>Booking Information</Typography>
                  <Typography variant="body1" sx={{ color: '#0f172a' }}>
                    {selectedPayment.bookingId}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                    Company: {selectedPayment.companyName}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" sx={{ color: '#64748b' }}>Payment Details</Typography>
                  <Typography variant="body1" sx={{ color: '#0f172a' }}>
                    Total Amount: ₹{(Number(selectedPayment.amount) || 0).toLocaleString()}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                    GST: ₹{(Number(selectedPayment.gst) || 0).toLocaleString()}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                    Net Amount: ₹{(Number(selectedPayment.netAmount) || selectedPayment.amount || 0).toLocaleString()}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                    Commission: ₹{(Number(selectedPayment.commission) || 0).toLocaleString()}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" sx={{ color: '#64748b' }}>Transaction Details</Typography>
                  <Typography variant="body1" sx={{ color: '#0f172a' }}>
                    Transaction ID: {selectedPayment.transactionId || 'Not Available'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                    Payment Date: {selectedPayment.paymentDate ? format(new Date(selectedPayment.paymentDate), 'PPP') : 'Not Paid'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                    Due Date: {selectedPayment.dueDate ? format(new Date(selectedPayment.dueDate), 'PPP') : '—'}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid #e2e8f0' }}>
          <Button onClick={() => setDetailsOpen(false)} sx={{ color: '#64748b' }}>
            Close
          </Button>
          <Button variant="contained" sx={{ backgroundColor: '#10b981', '&:hover': { backgroundColor: '#059669' } }}>
            View Receipt
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PaymentsManagement;
