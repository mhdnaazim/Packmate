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
import { SmartToy, Assessment, Download, Refresh } from '@mui/icons-material';
import api from '../api/axios';

const AIReports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/admin/analytics')
      .then((res) => setStats(res.data.data || {}))
      .catch(() => setStats({}))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress sx={{ backgroundColor: '#1a1a1a' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Typography variant="h4" sx={{ color: '#ffffff', fontWeight: 700, mb: 3 }}>
        AI Reports
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Card sx={{ backgroundColor: '#1a1a1a', border: '1px solid #333', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <SmartToy sx={{ color: '#2196f3', fontSize: 40 }} />
                <Typography variant="h6" sx={{ color: '#fff' }}>Summary report</Typography>
              </Box>
              <Typography variant="body2" sx={{ color: '#999', mb: 2 }}>
                Platform overview based on current data.
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant="body2" sx={{ color: '#ccc' }}>• Users: {(stats?.totalUsers || 0).toLocaleString()}</Typography>
                <Typography variant="body2" sx={{ color: '#ccc' }}>• Companies: {(stats?.totalCompanies || 0).toLocaleString()}</Typography>
                <Typography variant="body2" sx={{ color: '#ccc' }}>• Bookings: {(stats?.totalBookings || 0).toLocaleString()}</Typography>
                <Typography variant="body2" sx={{ color: '#ccc' }}>• Revenue: ₹{(stats?.totalRevenue || 0).toLocaleString()}</Typography>
                <Typography variant="body2" sx={{ color: '#ccc' }}>• Reviews: {(stats?.totalReviews || 0).toLocaleString()}</Typography>
              </Box>
              <Button
                variant="contained"
                startIcon={<Download />}
                sx={{ mt: 2, bgcolor: '#2196f3', '&:hover': { bgcolor: '#1976d2' } }}
              >
                Download report
              </Button>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card sx={{ backgroundColor: '#1a1a1a', border: '1px solid #333', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Assessment sx={{ color: '#4caf50', fontSize: 40 }} />
                <Typography variant="h6" sx={{ color: '#fff' }}>Generated reports</Typography>
              </Box>
              <Typography variant="body2" sx={{ color: '#999', mb: 2 }}>
                AI-generated insights and trend reports will appear here. Generate a new report to get recommendations.
              </Typography>
              <Button
                variant="outlined"
                startIcon={<SmartToy />}
                sx={{ borderColor: '#555', color: '#fff', '&:hover': { borderColor: '#2196f3' } }}
              >
                Generate AI report
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ backgroundColor: '#1a1a1a', border: '1px solid #333', p: 3, mt: 3 }}>
        <Typography variant="body2" sx={{ color: '#999' }}>
          Reports use platform analytics. Download and Generate are available for future integration with report generation and export.
        </Typography>
      </Paper>
    </Box>
  );
};

export default AIReports;
