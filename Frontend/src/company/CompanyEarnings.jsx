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
  CircularProgress,
  Chip,
  Button,
} from '@mui/material';
import { AttachMoney, TrendingUp, Download } from '@mui/icons-material';
import { format } from 'date-fns';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import api from '../api/axios';
import { getStoredCompany } from '../api/axios';
import { companyTheme } from './companyTheme';

const CompanyEarnings = () => {
  const company = getStoredCompany();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!company?.id) return;
    setLoading(true);
    api.get('/api/packmate/payments', { params: { company_id: company.id } })
      .then((res) => setPayments(res.data.data || []))
      .catch(() => setPayments([]))
      .finally(() => setLoading(false));
  }, [company?.id]);

  const totalEarnings = payments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(companyTheme.primary || '#10b981');
    doc.text('PackMate Earnings Report', 14, 25);
    
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text(`Company: ${company.name}`, 14, 33);
    doc.text(`Email: ${company.email}`, 14, 38);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 43);
    doc.text(`Total Earnings: INR ${totalEarnings.toLocaleString()}`, 14, 48);

    const tableData = payments.map(p => [
      `#${p.id}`,
      `#${p.booking_id}`,
      p.transaction_id || '-',
      `INR ${Number(p.amount).toLocaleString()}`,
      (p.status || 'success').toUpperCase(),
      p.created_at ? format(new Date(p.created_at), 'PPp') : '—'
    ]);

    autoTable(doc, {
      startY: 55,
      head: [['ID', 'Booking ID', 'TXN ID', 'Amount', 'Status', 'Date']],
      body: tableData,
      headStyles: { fillColor: [16, 185, 129] }
    });

    doc.save(`Earnings_Report_${company.name.replace(/\s/g, '_')}.pdf`);
  };

  if (!company) return null;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h4" fontWeight="700" sx={{ color: companyTheme.text, letterSpacing: '-0.02em' }}>
          Earnings
        </Typography>
        <Button
          variant="contained"
          startIcon={<Download />}
          onClick={handleExportPDF}
          sx={{
            bgcolor: companyTheme.primary,
            '&:hover': { bgcolor: companyTheme.primaryDark || companyTheme.primary },
            textTransform: 'none',
            borderRadius: 2,
            px: 3
          }}
        >
          Export PDF
        </Button>
      </Box>
      <Typography sx={{ color: companyTheme.textSecondary, mb: 3 }}>
        Payment history from your completed bookings.
      </Typography>

      <Paper sx={{ borderRadius: 2, p: 3, mb: 3, boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: `1px solid ${companyTheme.border}` }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ bgcolor: companyTheme.primaryLight, p: 2, borderRadius: 2 }}>
            <AttachMoney sx={{ color: companyTheme.primary, fontSize: 36 }} />
          </Box>
          <Box>
            <Typography variant="body2" sx={{ color: companyTheme.textSecondary }}>Total earnings</Typography>
            <Typography variant="h4" fontWeight="700" sx={{ color: companyTheme.primary }}>₹{totalEarnings.toLocaleString()}</Typography>
          </Box>
          <Chip icon={<TrendingUp sx={{ color: companyTheme.primary }} />} label={`${payments.length} payment(s)`} sx={{ bgcolor: companyTheme.bgMain, color: companyTheme.text }} />
        </Box>
      </Paper>

      <Paper sx={{ borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: `1px solid ${companyTheme.border}`, overflow: 'hidden' }}>
        <Box sx={{ p: 2, borderBottom: `1px solid ${companyTheme.border}` }}>
          <Typography variant="h6" fontWeight="600" sx={{ color: companyTheme.text }}>Payment history</Typography>
        </Box>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress sx={{ color: companyTheme.primary }} />
          </Box>
        ) : payments.length === 0 ? (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <Typography sx={{ color: companyTheme.textSecondary }}>No payments yet. Payments will appear here when customers pay for bookings.</Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: companyTheme.bgMain }}>
                  <TableCell sx={{ fontWeight: 600, color: companyTheme.text }}>ID</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: companyTheme.text }}>Booking</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: companyTheme.text }}>Amount</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: companyTheme.text }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: companyTheme.text }}>Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id} hover sx={{ '&:hover': { bgcolor: companyTheme.primaryHover } }}>
                    <TableCell sx={{ color: companyTheme.text }}>#{p.id}</TableCell>
                    <TableCell sx={{ color: companyTheme.text }}>Booking #{p.booking_id}</TableCell>
                    <TableCell sx={{ color: companyTheme.primary, fontWeight: 600 }}>₹{(parseFloat(p.amount) || 0).toLocaleString()}</TableCell>
                    <TableCell><Chip label={p.status || 'success'} color="success" size="small" /></TableCell>
                    <TableCell sx={{ color: companyTheme.textSecondary }}>{p.created_at ? format(new Date(p.created_at), 'PPp') : '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
};

export default CompanyEarnings;
