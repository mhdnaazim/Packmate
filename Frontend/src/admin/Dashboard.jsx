import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Alert,
  IconButton,
  Avatar,
  Tooltip,
  Divider,
} from '@mui/material';
import {
  People,
  Business,
  LocalShipping,
  AttachMoney,
  Refresh,
  Star,
  TrendingUp,
  Notifications,
  Explore,
  AccountBalanceWallet,
  MoreVert,
} from '@mui/icons-material';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { adminTheme } from './adminTheme';

// --- Innovative Design Tokens ---
const colors = {
  primary: '#10b981',
  secondary: '#6366f1',
  accent: '#f59e0b',
  danger: '#ef4444',
  text: '#0f172a',
  textSecondary: '#64748b',
  glassBg: 'rgba(255, 255, 255, 0.7)',
  glassBorder: 'rgba(255, 255, 255, 0.3)',
  cardBg: 'rgba(255, 255, 255, 0.95)',
  gradient1: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
  gradient2: 'linear-gradient(135deg, #6366f1 0%, #818cf8 100%)',
  gradient3: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
  gradient4: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
};

const GlassPaper = ({ children, sx = {}, ...props }) => (
  <Paper
    elevation={0}
    sx={{
      p: 3,
      borderRadius: 4,
      background: colors.glassBg,
      backdropFilter: 'blur(12px)',
      border: `1px solid ${colors.glassBorder}`,
      boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
      transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: '0 12px 40px 0 rgba(31, 38, 135, 0.12)',
      },
      ...sx,
    }}
    {...props}
  >
    {children}
  </Paper>
);

const formatCurrency = (val) => {
  const num = Number(val) || 0;
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`;
  return `₹${num.toLocaleString()}`;
};

const MetricCard = ({ title, value, subtitle, icon, gradient, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
  >
    <GlassPaper sx={{ p: 2.5, position: 'relative', overflow: 'hidden' }}>
      <Box
        sx={{
          position: 'absolute',
          top: -20,
          right: -20,
          width: 100,
          height: 100,
          background: gradient,
          opacity: 0.1,
          borderRadius: '50%',
        }}
      />
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 2,
            background: gradient,
            color: '#fff',
            display: 'flex',
            boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
          }}
        >
          {icon}
        </Box>
        <Box sx={{ ml: 2 }}>
          <Typography variant="caption" sx={{ color: colors.textSecondary, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
            {title}
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, color: colors.text, display: 'flex', alignItems: 'baseline' }}>
            {value}
            <Box component="span" sx={{ fontSize: '0.8rem', color: colors.primary, ml: 1, display: 'flex', alignItems: 'center' }}>
              <TrendingUp fontSize="small" /> +12%
            </Box>
          </Typography>
        </Box>
      </Box>
      <Typography variant="body2" sx={{ color: colors.textSecondary }}>
        {subtitle}
      </Typography>
    </GlassPaper>
  </motion.div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCompanies: 0,
    totalBookings: 0,
    totalRevenue: 0,
    totalPayments: 0,
    totalReviews: 0,
    todayBookings: 0,
    todayRevenue: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Sample data for charts
  const revenueData = [
    { name: 'Mon', amount: 4000 },
    { name: 'Tue', amount: 3000 },
    { name: 'Wed', amount: 5000 },
    { name: 'Thu', amount: 4500 },
    { name: 'Fri', amount: 6000 },
    { name: 'Sat', amount: 8000 },
    { name: 'Sun', amount: stats.todayRevenue || 7000 },
  ];

  const handleRefresh = () => {
    setError('');
    setLoading(true);
    const analyticsPromise = api.get('/api/admin/analytics');
    const activityPromise = api.get('/api/admin/recent-activity').catch(() => ({ data: { data: [] } }));
    
    Promise.all([analyticsPromise, activityPromise])
      .then(([analyticsRes, activityRes]) => {
        const d = analyticsRes.data?.data ?? analyticsRes.data ?? {};
        setStats({
          totalUsers: Number(d.totalUsers) || 0,
          totalCompanies: Number(d.totalCompanies) || 0,
          totalBookings: Number(d.totalBookings) || 0,
          totalRevenue: Number(d.totalRevenue) || 0,
          totalPayments: Number(d.totalPayments) || 0,
          totalReviews: Number(d.totalReviews) || 0,
          todayBookings: Number(d.todayBookings) || 0,
          todayRevenue: Number(d.todayRevenue) || 0,
        });
        const activityData = activityRes?.data?.data ?? activityRes?.data ?? [];
        setRecentActivity(Array.isArray(activityData) ? activityData : []);
      })
      .catch((err) => {
        setError(err.response?.data?.error || err.message || 'Connection failed.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    handleRefresh();
  }, []);

  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    const sec = Math.floor((Date.now() - d) / 1000);
    if (sec < 60) return 'Just now';
    if (sec < 3600) return `${Math.floor(sec / 60)}m ago`;
    if (sec < 86400) return `${Math.floor(sec / 3600)}h ago`;
    return d.toLocaleDateString();
  };

  const activityIcon = (type) => {
    switch (type) {
      case 'booking': return <LocalShipping fontSize="small" />;
      case 'payment': return <AttachMoney fontSize="small" />;
      case 'review': return <Star fontSize="small" />;
      case 'user': return <People fontSize="small" />;
      case 'company': return <Business fontSize="small" />;
      default: return <LocalShipping fontSize="small" />;
    }
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%', height: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <motion.div animate={{ scale: [1, 1.2, 1], rotate: [0, 360] }} transition={{ repeat: Infinity, duration: 2 }}>
          <Explore sx={{ fontSize: 60, color: colors.primary }} />
        </motion.div>
        <Typography variant="h6" sx={{ mt: 2, fontWeight: 600, color: colors.textSecondary }}>
          Synchronizing Hub...
        </Typography>
        <Box sx={{ width: '200px', mt: 2 }}>
          <LinearProgress sx={{ borderRadius: 5, height: 6, bgcolor: 'rgba(0,0,0,0.05)', '& .MuiLinearProgress-bar': { background: colors.gradient1 } }} />
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 2 }}>
      {/* Dynamic Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Typography variant="h3" sx={{ fontWeight: 900, color: colors.text, mb: 1, letterSpacing: '-0.03em' }}>
            PackMate <Box component="span" sx={{ color: colors.primary }}>Insights</Box>
          </Typography>
        </motion.div>
        
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Tooltip title="Real-time Notifications">
            <IconButton sx={{ bgcolor: colors.glassBg, backdropFilter: 'blur(10px)', border: `1px solid ${colors.glassBorder}` }}>
              <Notifications />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<Refresh />}
            onClick={handleRefresh}
            sx={{
              borderRadius: 3,
              px: 3,
              py: 1.2,
              background: colors.gradient1,
              boxShadow: '0 4px 14px 0 rgba(16, 185, 129, 0.39)',
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { background: colors.gradient1, boxShadow: '0 6px 20px rgba(16, 185, 129, 0.45)' },
            }}
          >
            Sync Data
          </Button>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 3 }}>{error}</Alert>}

      {/* Metrics Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard 
            title="Revenue" 
            value={formatCurrency(stats.totalRevenue)} 
            subtitle="Current Life Cycle" 
            icon={<AttachMoney />} 
            gradient={colors.gradient1} 
            delay={0.1}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard 
            title="Active Users" 
            value={stats.totalUsers.toLocaleString()} 
            subtitle="Platform Reach" 
            icon={<People />} 
            gradient={colors.gradient2} 
            delay={0.2}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard 
            title="Global Orders" 
            value={stats.totalBookings.toLocaleString()} 
            subtitle="Logistics Velocity" 
            icon={<LocalShipping />} 
            gradient={colors.gradient3} 
            delay={0.3}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard 
            title="Partners" 
            value={stats.totalCompanies.toLocaleString()} 
            subtitle="Strategic Network" 
            icon={<Business />} 
            gradient={colors.gradient4} 
            delay={0.4}
          />
        </Grid>
      </Grid>

      {/* Analytics Visualization Section */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <GlassPaper sx={{ height: 420, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>Revenue Velocity</Typography>
                <Typography variant="caption" sx={{ color: colors.textSecondary }}>7-Day performance analysis</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: colors.primary, mr: 1 }} />
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>Active</Typography>
                </Box>
              </Box>
            </Box>
            <Box sx={{ flexGrow: 1, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={colors.primary} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={colors.primary} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: colors.textSecondary }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: colors.textSecondary }} />
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="amount" 
                    stroke={colors.primary} 
                    strokeWidth={4}
                    fillOpacity={1} 
                    fill="url(#colorAmount)" 
                    animationDuration={2000}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </GlassPaper>
        </Grid>

        <Grid item xs={12} md={4}>
          <GlassPaper sx={{ height: 420, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>Live Transmission</Typography>
            <Typography variant="caption" sx={{ color: colors.textSecondary, mb: 3 }}>Real-time stream of platform events</Typography>
            
            <Box sx={{ flexGrow: 1, overflowY: 'auto', pr: 1, '&::-webkit-scrollbar': { width: '4px' }, '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(0,0,0,0.1)', borderRadius: '10px' } }}>
              <AnimatePresence>
                {recentActivity.length > 0 ? (
                  recentActivity.map((activity, index) => (
                    <motion.div
                      key={`${activity.id || index}`}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <ListItem
                        disablePadding
                        sx={{
                          mb: 2,
                          p: 1.5,
                          borderRadius: 3,
                          bgcolor: 'rgba(0,0,0,0.02)',
                          '&:hover': { bgcolor: 'rgba(0,0,0,0.04)' },
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 45 }}>
                          <Avatar sx={{ bgcolor: colors.primary, width: 32, height: 32 }}>
                            {activityIcon(activity.type)}
                          </Avatar>
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                              {activity.title}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="caption" sx={{ color: colors.textSecondary }}>
                              {formatTimeAgo(activity.created_at)}
                            </Typography>
                          }
                        />
                      </ListItem>
                    </motion.div>
                  ))
                ) : (
                  <Box sx={{ textAlign: 'center', py: 5 }}>
                    <Typography variant="body2" sx={{ color: colors.textSecondary }}>No incoming transmissions</Typography>
                  </Box>
                )}
              </AnimatePresence>
            </Box>
          </GlassPaper>
        </Grid>
      </Grid>

      {/* Quick Action Hub */}
      {/* <Box sx={{ mt: 4 }}>
        <Grid container spacing={3}>
           <Grid item xs={12} md={12}>
              <GlassPaper sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: colors.gradient2, color: '#fff', '&:hover': { transform: 'none' } }}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>Command Protocol</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.8 }}>Access advanced administrative tools and configuration modules.</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                   <Button variant="contained" sx={{ bgcolor: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(5px)', borderRadius: 2, fontWeight: 700, textTransform: 'none' }}>Generate Reports</Button>
                   <Button variant="contained" sx={{ bgcolor: '#fff', color: colors.secondary, borderRadius: 2, fontWeight: 700, textTransform: 'none', '&:hover': { bgcolor: '#f8f9fa' } }}>System Audit</Button>
                </Box>
              </GlassPaper>
           </Grid>
        </Grid>
      </Box> */}
    </Box>
  );
};

export default Dashboard;
