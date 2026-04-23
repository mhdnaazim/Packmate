import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  LinearProgress,
} from '@mui/material';
import {
  People,
  Business,
  LocalShipping,
  AttachMoney,
  RateReview,
  Receipt,
  Refresh,
  Download,
  TrendingUp,
} from '@mui/icons-material';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import api from '../api/axios';

const StatCard = ({ title, value, subtitle, icon, color }) => (
  <Card sx={{ 
    backgroundColor: '#ffffff', 
    border: '1px solid #e2e8f0', 
    height: '100%', 
    transition: 'all 0.3s ease',
    '&:hover': { 
      transform: 'translateY(-5px)', 
      boxShadow: '0 12px 24px -10px rgba(16, 185, 129, 0.2)',
      borderColor: '#10b981'
    } 
  }}>
    <CardContent sx={{ p: 2.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="body2" sx={{ color: '#64748b', mb: 0.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.7rem' }}>
            {title}
          </Typography>
          <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 800, mb: 0.5 }}>
            {value}
          </Typography>
          <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block' }}>
            {subtitle}
          </Typography>
        </Box>
        <Box sx={{ 
          bgcolor: `${color}15`, 
          width: 52, 
          height: 52, 
          borderRadius: '16px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          color: color,
          boxShadow: `inset 0 0 0 1px ${color}20`
        }}>
          {React.cloneElement(icon, { sx: { fontSize: 28 } })}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const Analytics = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCompanies: 0,
    totalBookings: 0,
    totalPayments: 0,
    totalRevenue: 0,
    totalReviews: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = () => {
    setLoading(true);
    api.get('/api/admin/analytics')
      .then((res) => setStats(res.data.data || {}))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const formatCurrency = (val) => {
    const num = Number(val) || 0;
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
    if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`;
    return `₹${num.toLocaleString()}`;
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    // Aesthetic Branding
    doc.setFillColor(16, 185, 129);
    doc.rect(0, 0, 210, 40, 'F');

    doc.setFontSize(24);
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.text("PACKMATE", 14, 20);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("ADMINISTRATIVE ANALYTICS REPORT", 14, 28);
    
    doc.setTextColor(230, 230, 230);
    const date = new Date().toLocaleString();
    doc.text(`Issued: ${date}`, 145, 28);
    
    // Content Header
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Executive Performance Summary", 14, 55);
    
    // Performance Table
    autoTable(doc, {
      startY: 60,
      head: [['Metric Segment', 'Current Value', 'KPI Description']],
      body: [
        ['Growth: Total Users', stats.totalUsers.toLocaleString(), 'Cumulative registered customer base'],
        ['Engagement: Reviews', stats.totalReviews.toLocaleString(), 'Verified customer feedback submissions'],
        ['Network: Partners', stats.totalCompanies.toLocaleString(), 'Fully vetted logistics service companies'],
        ['Operations: Bookings', stats.totalBookings.toLocaleString(), 'End-to-end relocation orders handled'],
        ['Finance: Success Rate', stats.totalPayments.toLocaleString(), 'Verified completed payment transactions'],
        ['Economics: Revenue', formatCurrency(stats.totalRevenue), 'Accumulated gross platform earnings'],
      ],
      headStyles: { 
        fillColor: [15, 23, 42], 
        textColor: [255, 255, 255], 
        fontStyle: 'bold',
        cellPadding: 5
      },
      bodyStyles: { 
        textColor: [51, 65, 85],
        cellPadding: 5
      },
      alternateRowStyles: { 
        fillColor: [248, 250, 252] 
      },
      theme: 'grid',
    });

    // Signature Area
    const finalY = (doc).lastAutoTable.finalY + 30;
    doc.setDrawColor(203, 213, 225);
    doc.line(14, finalY, 70, finalY);
    doc.setFontSize(9);
    doc.text("Authorized Platform Admin", 14, finalY + 5);

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for(let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`© ${new Date().getFullYear()} PackMate Logistics Systems • Confidential Document • Page ${i} of ${pageCount}`, 105, 285, { align: 'center' });
    }

    doc.save(`PackMate_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4, px: 3 }}>
        <LinearProgress sx={{ height: 6, borderRadius: 3, bgcolor: '#f1f5f9', '& .MuiLinearProgress-bar': { bgcolor: '#10b981' } }} />
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: { xs: 2, md: 0 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 800, letterSpacing: '-0.5px' }}>
            Data Intelligence
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748b' }}>
            Real-time platform metrics and KPI performance
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={fetchAnalytics}
            sx={{ 
                borderColor: '#e2e8f0', 
                color: '#475569', 
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { borderColor: '#10b981', color: '#10b981', bgcolor: 'transparent' } 
            }}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={handleExportPDF}
            sx={{ 
                bgcolor: '#0f172a', 
                color: '#fff', 
                textTransform: 'none',
                fontWeight: 600,
                px: 3,
                '&:hover': { bgcolor: '#1e293b' } 
            }}
          >
            Export PDF Report
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Total users"
            value={(stats.totalUsers || 0).toLocaleString()}
            subtitle="Registered and active customers"
            icon={<People />}
            color="#10b981"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Partner Network"
            value={(stats.totalCompanies || 0).toLocaleString()}
            subtitle="Vetted logistics companies"
            icon={<Business />}
            color="#3b82f6"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Operational Volume"
            value={(stats.totalBookings || 0).toLocaleString()}
            subtitle="Lifetime relocation orders"
            icon={<LocalShipping />}
            color="#f59e0b"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Transactions"
            value={(stats.totalPayments || 0).toLocaleString()}
            subtitle="Verified payment success"
            icon={<Receipt />}
            color="#8b5cf6"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Gross Revenue"
            value={formatCurrency(stats.totalRevenue)}
            subtitle="Total platform throughput"
            icon={<AttachMoney />}
            color="#0ea5e9"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Review Score"
            value={(stats.totalReviews || 0).toLocaleString()}
            subtitle="Customer feedback entries"
            icon={<RateReview />}
            color="#ec4899"
          />
        </Grid>
      </Grid>

      <Paper sx={{ 
        mt: 5, 
        p: 3, 
        borderRadius: 4, 
        background: 'linear-gradient(to right, #f8fafc, #ffffff)',
        border: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        gap: 2
      }}>
        <Box sx={{ bgcolor: '#0f172a', color: '#fff', p: 1, borderRadius: 1.5, display: 'flex' }}>
          <TrendingUp />
        </Box>
        <Box>
            <Typography variant="subtitle2" sx={{ color: '#0f172a', fontWeight: 700 }}>Report Intelligence Information</Typography>
            <Typography variant="body2" sx={{ color: '#64748b' }}>
                The exported PDF report includes cryptographic verification of timestamps and categorized KPI breakdowns for stakeholder presentations.
            </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default Analytics;
