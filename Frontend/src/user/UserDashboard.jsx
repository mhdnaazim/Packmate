import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Alert,
  CircularProgress,
  Chip,
} from '@mui/material';
import { Calculate, Business, LocalShipping, Schedule, CheckCircle, ArrowForward } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { getStoredUser } from '../api/axios';
import { theme } from './theme';
import { pageVariants, pageTransition, staggerContainer, staggerItem } from './animations';

const UserDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = getStoredUser();

  useEffect(() => {
    if (!user?.id) return;
    const fetchBookings = async () => {
      try {
        const res = await api.get('/api/packmate/bookings/user', { params: { user_id: user.id } });
        setBookings(res.data.data || []);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load bookings');
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [user?.id]);

  if (!user) return null;

  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const activeCount = bookings.filter((b) => ['Packing', 'Transit'].includes(b.status)).length;
  const deliveredCount = bookings.filter((b) => b.status === 'Delivered').length;
  const recentBookings = bookings.slice(0, 3);

  const quickActions = [
    {
      title: 'Get Free Estimate',
      desc: 'Upload photos or enter distance & items to get cost, truck size and box count.',
      icon: <Calculate />,
      to: '/user/estimate',
      accent: theme.primary,
    },
    {
      title: 'Find Companies',
      desc: 'Browse packing & moving companies by location.',
      icon: <Business />,
      to: '/user/companies',
      accent: theme.secondary,
    },
    {
      title: 'My Bookings',
      desc: `${bookings.length} booking(s) – view details, chat, pay and track status.`,
      icon: <LocalShipping />,
      to: '/user/bookings',
      accent: theme.primary,
    },
  ];

  const stats = [
    { label: 'Pending', value: pendingCount, icon: <Schedule />, bg: theme.cream, color: theme.warning },
    { label: 'Active', sub: 'Packing / Transit', value: activeCount, icon: <LocalShipping />, bg: theme.primaryMuted, color: theme.primary },
    { label: 'Delivered', value: deliveredCount, icon: <CheckCircle />, bg: theme.primaryMuted, color: theme.success },
  ];

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={pageTransition}
    >
      <Box sx={{ mb: 0 }}>
        {/* Hero – taller, modern welcome section */}
        <Box
          component={motion.div}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          sx={{
            minHeight: { xs: 280, sm: 320, md: 360 },
            display: 'flex',
            alignItems: 'center',
            background: `linear-gradient(160deg, ${theme.cream} 0%, ${theme.backgroundSubtle} 45%, ${theme.creamDark} 100%)`,
            borderRadius: { xs: 0, md: 4 },
            border: `1px solid ${theme.creamBorder}`,
            px: { xs: 2, sm: 4, md: 5 },
            py: { xs: 5, sm: 6, md: 7 },
            mb: 5,
            mx: { xs: -2, sm: -3 },
            mt: { xs: -2, sm: -2 },
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Decorative elements */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: 320,
              height: 320,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${theme.primaryMuted} 0%, transparent 65%)`,
              opacity: 0.7,
              transform: 'translate(35%, -35%)',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: 200,
              height: 200,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${theme.primaryMuted} 0%, transparent 70%)`,
              opacity: 0.4,
              transform: 'translate(-30%, 30%)',
            }}
          />
          <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 600 }}>
            <Chip
              label="Your space"
              size="small"
              sx={{
                bgcolor: theme.primary,
                color: '#fff',
                fontWeight: 600,
                mb: 2,
                px: 0.5,
                '& .MuiChip-label': { px: 1.5 },
              }}
            />
            <Typography
              variant="h1"
              fontWeight="bold"
              sx={{
                color: theme.text,
                letterSpacing: '-0.04em',
                fontSize: { xs: '2rem', sm: '2.5rem', md: '2.75rem' },
                lineHeight: 1.15,
                mb: 1,
              }}
            >
              Welcome back, {user.name || 'User'}
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: theme.textSecondary,
                maxWidth: 480,
                fontSize: { xs: '0.9375rem', md: '1.0625rem' },
                lineHeight: 1.6,
              }}
            >
              Manage your moves and bookings. Get an estimate, find companies, or jump into a booking below.
            </Typography>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" onClose={() => setError('')} sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
            <CircularProgress sx={{ color: theme.primary }} size={40} />
          </Box>
        ) : (
          <>
            {/* Stats – modern cards with soft shadow */}
            <Box
              component={motion.div}
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              sx={{ mb: 5 }}
            >
              <Typography
                variant="overline"
                sx={{
                  color: theme.textSecondary,
                  fontWeight: 700,
                  letterSpacing: 1.2,
                  display: 'block',
                  mb: 2,
                }}
              >
                Booking overview
              </Typography>
              <Grid container spacing={3}>
                {stats.map((stat) => (
                  <Grid item xs={12} sm={4} key={stat.label}>
                    <motion.div variants={staggerItem}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 3.5,
                          minHeight: 140,
                          borderRadius: 3,
                          border: `1px solid ${theme.borderMuted}`,
                          bgcolor: theme.background,
                          boxShadow: `0 2px 8px rgba(0,0,0,0.04)`,
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 2.5,
                          transition: 'all 0.25s ease',
                          '&:hover': {
                            borderColor: theme.primary,
                            boxShadow: `0 12px 32px rgba(16, 185, 129, 0.12)`,
                            transform: 'translateY(-2px)',
                          },
                        }}
                      >
                        <Box
                          sx={{
                            width: 64,
                            height: 64,
                            borderRadius: 2,
                            bgcolor: stat.bg,
                            border: `1px solid ${theme.borderMuted}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: stat.color,
                            '& .MuiSvgIcon-root': { fontSize: 32 },
                          }}
                        >
                          {stat.icon}
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography
                            variant="h3"
                            fontWeight="bold"
                            sx={{ color: stat.color, lineHeight: 1.2, fontSize: { xs: '2rem', md: '2.25rem' } }}
                          >
                            {stat.value}
                          </Typography>
                          <Typography variant="body1" fontWeight="600" sx={{ color: theme.text }}>
                            {stat.label}
                          </Typography>
                          {stat.sub && (
                            <Typography variant="caption" sx={{ color: theme.textSecondary, mt: 0.25, display: 'block' }}>
                              {stat.sub}
                            </Typography>
                          )}
                        </Box>
                      </Paper>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            </Box>

            {/* Quick actions – modern cards */}
            <Box component={motion.div} variants={staggerContainer} initial="initial" animate="animate">
              <Typography
                variant="overline"
                sx={{
                  color: theme.textSecondary,
                  fontWeight: 700,
                  letterSpacing: 1.2,
                  display: 'block',
                  mb: 2,
                }}
              >
                Quick actions
              </Typography>
              <Grid container spacing={2}>
                {quickActions.map((action, i) => (
                  <Grid item xs={12} md={i === 2 ? 12 : 6} key={action.to}>
                    <motion.div variants={staggerItem}>
                      <Card
                        component={Link}
                        to={action.to}
                        elevation={0}
                        sx={{
                          position: 'relative',
                          height: '100%',
                          borderRadius: 3,
                          border: `1px solid ${theme.borderMuted}`,
                          textDecoration: 'none',
                          color: 'inherit',
                          bgcolor: theme.background,
                          boxShadow: `0 2px 8px rgba(0,0,0,0.04)`,
                          overflow: 'hidden',
                          transition: 'all 0.25s ease',
                          '&:hover': {
                            borderColor: theme.primary,
                            boxShadow: `0 12px 36px rgba(16, 185, 129, 0.14)`,
                            transform: 'translateY(-2px)',
                            '& .action-accent': { width: 5 },
                          },
                        }}
                      >
                        <CardActionArea sx={{ p: 0, height: '100%' }}>
                          <Box
                            className="action-accent"
                            sx={{
                              position: 'absolute',
                              left: 0,
                              top: 0,
                              bottom: 0,
                              width: 4,
                              bgcolor: action.accent,
                              transition: 'width 0.2s ease',
                            }}
                          />
                          <CardContent
                            sx={{
                              p: 3,
                              pl: 3.5,
                              '&:last-child': { pb: 3 },
                              display: 'flex',
                              alignItems: 'center',
                              gap: 2.5,
                              flexWrap: 'wrap',
                            }}
                          >
                            <Box
                              sx={{
                                width: 56,
                                height: 56,
                                borderRadius: 2,
                                bgcolor: theme.cream,
                                border: `1px solid ${theme.creamBorder}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: action.accent,
                                '& .MuiSvgIcon-root': { fontSize: 28 },
                              }}
                            >
                              {action.icon}
                            </Box>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography variant="h6" fontWeight="600" color={theme.text} gutterBottom>
                                {action.title}
                              </Typography>
                              <Typography variant="body2" sx={{ color: theme.textSecondary, lineHeight: 1.5 }}>
                                {action.desc}
                              </Typography>
                            </Box>
                            <Box sx={{ color: theme.primary }}>
                              <ArrowForward fontSize="small" />
                            </Box>
                          </CardContent>
                        </CardActionArea>
                      </Card>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            </Box>

            {/* Recent bookings */}
            {recentBookings.length > 0 && (
              <Box
                component={motion.div}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                sx={{ mt: 6 }}
              >
                <Typography
                  variant="overline"
                  sx={{
                    color: theme.textSecondary,
                    fontWeight: 700,
                    letterSpacing: 1.2,
                    display: 'block',
                    mb: 2,
                  }}
                >
                  Recent bookings
                </Typography>
                <Paper
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: `1px solid ${theme.borderMuted}`,
                    overflow: 'hidden',
                    bgcolor: theme.background,
                    boxShadow: `0 2px 8px rgba(0,0,0,0.04)`,
                  }}
                >
                  {recentBookings.map((b, i) => (
                    <Box
                      key={b.id}
                      component={Link}
                      to={`/user/booking/${b.id}`}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        px: 3,
                        py: 2.5,
                        borderBottom: i < recentBookings.length - 1 ? `1px solid ${theme.borderMuted}` : 'none',
                        textDecoration: 'none',
                        color: 'inherit',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          bgcolor: theme.cream,
                        },
                      }}
                    >
                      <Box
                        sx={{
                          width: 48,
                          height: 48,
                          borderRadius: 2,
                          bgcolor: theme.primaryMuted,
                          border: `1px solid ${theme.border}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: theme.primary,
                        }}
                      >
                        <LocalShipping fontSize="small" />
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body1" fontWeight="600" color={theme.text}>
                          #{b.id} · {b.company_name}
                        </Typography>
                        <Typography variant="body2" sx={{ color: theme.textSecondary }} noWrap>
                          {b.from_location || b.from_address} → {b.to_location || b.to_address}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ color: theme.textSecondary }} fontWeight="500">
                        {b.status} · ₹{b.estimated_cost ?? '—'}
                      </Typography>
                      <ArrowForward sx={{ color: theme.primary, fontSize: 20 }} />
                    </Box>
                  ))}
                </Paper>
              </Box>
            )}
          </>
        )}
      </Box>
    </motion.div>
  );
};

export default UserDashboard;
