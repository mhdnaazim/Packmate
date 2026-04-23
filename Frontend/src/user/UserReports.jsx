import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Chip,
  IconButton,
  Tooltip as MuiTooltip,
} from '@mui/material';
import { Download, TrendingUp, ShoppingBag, CreditCard, Visibility, ReceiptLong } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import api, { getStoredUser } from '../api/axios';
import { theme } from './theme';
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from './animations';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const UserReports = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = getStoredUser();

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const id = user?.id || user?.userId;
        if (!id) {
          setLoading(false);
          return;
        }
        const res = await api.get('/api/packmate/payments', { params: { user_id: id } });
        setPayments(res.data.data || []);
      } catch (err) {
        console.error('Failed to fetch reports:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, [user?.id, user?.userId]);

  const totalSpent = payments.reduce((acc, p) => acc + Number(p.amount), 0);
  const completedBookings = payments.filter(p => p.booking_status === 'Delivered').length;

  const downloadFullReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(30, 41, 59);
    doc.text('PackMate Transaction Report', 14, 25);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`User: ${user.name} (${user.email})`, 14, 33);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 38);
    doc.text(`Total Spending: INR ${totalSpent.toLocaleString()}`, 14, 43);

    const tableData = payments.map(p => [
      new Date(p.created_at).toLocaleDateString(),
      `#${p.booking_id}`,
      p.transaction_id || '-',
      p.company_name,
      `${p.from_location} to ${p.to_location}`,
      `INR ${Number(p.amount).toLocaleString()}`,
      p.booking_status.toUpperCase()
    ]);

    autoTable(doc, {
      startY: 50,
      head: [['Date', 'Booking ID', 'TXN ID', 'Company', 'Route', 'Amount', 'Status']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129], textColor: 255 },
      alternateRowStyles: { fillColor: [248, 250, 252] }
    });

    doc.save(`PackMate_Report_${user.name.replace(/\s/g, '_')}.pdf`);
  };

  const downloadSingleReceipt = (p) => {
    const doc = new jsPDF();
    const primaryColor = [16, 185, 129];
    
    doc.setFillColor(30, 41, 59);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('PackMate', 20, 25);
    doc.setFontSize(10);
    doc.text('Payment Receipt', 20, 32);
    
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(18);
    doc.text('RECEIPT', 140, 60);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Date: ${new Date(p.created_at).toLocaleDateString()}`, 140, 68);
    doc.text(`Booking: #${p.booking_id}`, 140, 73);
    if (p.transaction_id) doc.text(`TXN: ${p.transaction_id}`, 140, 78);

    doc.setTextColor(30, 41, 59);
    doc.text('BILL TO:', 20, 60);
    doc.text(`Name: ${user.name}`, 20, 68);
    doc.text(`Email: ${user.email}`, 20, 73);

    autoTable(doc, {
      startY: 90,
      head: [['Description', 'Amount']],
      body: [
        [`Relocation Service - Booking #${p.booking_id}\n(${p.company_name})`, `INR ${Number(p.amount).toLocaleString()}`],
        [`Status: ${p.booking_status.toUpperCase()}`, ''],
        [`Payment Method: ${p.payment_method.toUpperCase()}`, '']
      ],
      headStyles: { fillColor: primaryColor }
    });

    doc.save(`PackMate_Receipt_${p.booking_id}.pdf`);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
        <CircularProgress sx={{ color: theme.primary }} />
      </Box>
    );
  }

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
      <Box sx={{ maxWidth: 1200, mx: 'auto', p: { xs: 2, sm: 3 } }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, gap: 2 }}>
          <Box>
            <Typography variant="h4" fontWeight="800" sx={{ color: theme.text, letterSpacing: '-0.025em', display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <ReceiptLong sx={{ fontSize: 36, color: theme.primary }} /> Reports & Analytics
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Review your entire transaction history and delivery details
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={downloadFullReport}
            sx={{
              bgcolor: theme.primary,
              '&:hover': { bgcolor: theme.primaryDark },
              borderRadius: 2.5,
              px: 3,
              py: 1.2,
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)',
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            Download Full Report
          </Button>
        </Box>

        <Grid container spacing={3} sx={{ mb: 5 }}>
          <Grid item xs={12} sm={4}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: `1px solid ${theme.border}`, display: 'flex', alignItems: 'center', gap: 2.5, bgcolor: theme.background }}>
              <Box sx={{ p: 1.8, borderRadius: 3, bgcolor: '#ecfdf5', color: '#10b981' }}>
                <TrendingUp sx={{ fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="caption" fontWeight="600" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>Total Spending</Typography>
                <Typography variant="h4" fontWeight="800" sx={{ color: theme.text }}>₹{totalSpent.toLocaleString()}</Typography>
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: `1px solid ${theme.border}`, display: 'flex', alignItems: 'center', gap: 2.5, bgcolor: theme.background }}>
              <Box sx={{ p: 1.8, borderRadius: 3, bgcolor: '#eff6ff', color: '#3b82f6' }}>
                <ShoppingBag sx={{ fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="caption" fontWeight="600" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>Completed Shifts</Typography>
                <Typography variant="h4" fontWeight="800" sx={{ color: theme.text }}>{completedBookings}</Typography>
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: `1px solid ${theme.border}`, display: 'flex', alignItems: 'center', gap: 2.5, bgcolor: theme.background }}>
              <Box sx={{ p: 1.8, borderRadius: 3, bgcolor: '#fff7ed', color: '#f59e0b' }}>
                <CreditCard sx={{ fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="caption" fontWeight="600" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>Transactions</Typography>
                <Typography variant="h4" fontWeight="800" sx={{ color: theme.text }}>{payments.length}</Typography>
              </Box>
            </Paper>
          </Grid>
        </Grid>

        <Paper elevation={0} sx={{ borderRadius: 4, border: `1px solid ${theme.border}`, overflow: 'hidden', bgcolor: theme.background }}>
          <Box sx={{ px: 3, py: 2.5, borderBottom: `1px solid ${theme.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight="700">Detailed Transaction Log</Typography>
            <Typography variant="caption" color="text.secondary">{payments.length} items found</Typography>
          </Box>
          <TableContainer>
            <Table sx={{ minWidth: 800 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f8fafc' }}>
                  <TableCell sx={{ fontWeight: 700, color: '#475569', py: 2 }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#475569' }}>Booking ID</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#475569' }}>Company</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#475569' }}>Route</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#475569' }}>Amount</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#475569' }}>Method</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#475569' }} align="center">Delivery Status</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#475569' }} align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell sx={{ py: 2 }}>{new Date(p.created_at).toLocaleDateString()}</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: theme.primary }}>#{p.booking_id}</TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{p.company_name}</TableCell>
                    <TableCell>
                       <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>{p.from_location} →</Typography>
                       <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>{p.to_location}</Typography>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>₹{Number(p.amount).toLocaleString()}</TableCell>
                    <TableCell sx={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600, color: 'text.secondary' }}>{p.payment_method}</TableCell>
                    <TableCell align="center">
                      <Chip
                        label={p.booking_status}
                        size="small"
                        sx={{
                          fontSize: '0.7rem',
                          height: 24,
                          px: 1,
                          fontWeight: 700,
                          bgcolor: p.booking_status === 'Delivered' ? '#ecfdf5' : '#fff7ed',
                          color: p.booking_status === 'Delivered' ? '#059669' : '#c2410c',
                          borderRadius: 1.5,
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                        <MuiTooltip title="Download Receipt">
                          <IconButton onClick={() => downloadSingleReceipt(p)} size="small" sx={{ color: theme.primary }}>
                            <Download fontSize="small" />
                          </IconButton>
                        </MuiTooltip>
                        <MuiTooltip title="View Booking Details">
                          <IconButton component={Link} to={`/user/booking/${p.booking_id}`} size="small" sx={{ color: theme.textSecondary }}>
                            <Visibility fontSize="small" />
                          </IconButton>
                        </MuiTooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
                {!payments.length && (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 10 }}>
                      <Box sx={{ opacity: 0.5 }}>
                        <ReceiptLong sx={{ fontSize: 48, mb: 1, color: 'text.disabled' }} />
                        <Typography variant="body1" color="text.secondary">No transactions recorded yet.</Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>
    </motion.div>
  );
};

export default UserReports;
