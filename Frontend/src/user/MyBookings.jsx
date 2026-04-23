import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  CardActionArea,
  Grid,
} from '@mui/material';
import { Visibility, LocalShipping, ArrowForward, Cancel } from '@mui/icons-material';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { getStoredUser } from '../api/axios';
import { theme } from './theme';
import { pageVariants, pageTransition, staggerContainer, staggerItem, primaryButtonSx } from './animations';

const statusColor = (s) => {
  if (s === 'Delivered') return 'success';
  if (s === 'Transit') return 'info';
  if (s === 'Packing') return 'warning';
  if (s === 'Cancelled') return 'default';
  return 'default';
};

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  const user = getStoredUser();
  const navigate = useNavigate();

  const fetchBookings = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/api/packmate/bookings/user', { params: { user_id: user.id } });
      const list = res?.data?.data;
      setBookings(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load bookings');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    setLoading(true);
    setError('');
    fetchBookings();
  }, [user?.id, navigate]);

  const handleCancel = async (e, bookingId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user || !window.confirm('Cancel this booking? This cannot be undone.')) return;
    setCancellingId(bookingId);
    setError('');
    try {
      await api.put(`/api/packmate/bookings/${bookingId}/cancel`, { user_id: user.id });
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b)));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  if (!user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
        <CircularProgress sx={{ color: theme.primary }} />
      </Box>
    );
  }

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
      <Box>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <Typography variant="h4" fontWeight="bold" sx={{ color: theme.text, letterSpacing: '-0.02em', mb: 0.5 }}>
            My bookings
          </Typography>
          <Typography variant="body1" color="text.secondary">
            View and track your bookings. Open a booking to see details, chat, pay or leave feedback.
          </Typography>
        </motion.div>

        {error && (
          <Alert severity="error" onClose={() => setError('')} sx={{ mt: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress sx={{ color: theme.primary }} />
          </Box>
        ) : bookings.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <Paper
              elevation={0}
              sx={{
                p: 6,
                mt: 4,
                textAlign: 'center',
                borderRadius: 3,
                border: `1px solid ${theme.border}`,
                bgcolor: theme.background,
              }}
            >
              <Box sx={{ color: theme.textSecondary, mb: 2 }}>
                <LocalShipping sx={{ fontSize: 64 }} />
              </Box>
              <Typography variant="h5" fontWeight="600" color={theme.text} gutterBottom>
                No bookings yet
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 360, mx: 'auto' }}>
                Get an estimate and book a company to get started.
              </Typography>
              <Button component={Link} to="/user/companies" variant="contained" endIcon={<ArrowForward />} sx={primaryButtonSx}>
                Find companies
              </Button>
            </Paper>
          </motion.div>
        ) : (
          <Grid container spacing={2} sx={{ mt: 3 }} component={motion.div} variants={staggerContainer} initial="initial" animate="animate">
            {bookings.map((b) => (
              <Grid item xs={12} md={6} key={b.id}>
                <motion.div variants={staggerItem}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      borderRadius: 3,
                      border: `1px solid ${theme.border}`,
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        borderColor: theme.primary,
                        boxShadow: `0 12px 28px rgba(79, 70, 229, 0.12)`,
                      },
                    }}
                  >
                    <CardActionArea
                      component={Link}
                      to={`/user/booking/${b.id}`}
                      sx={{ p: 0, height: '100%', textDecoration: 'none', color: 'inherit' }}
                    >
                      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                          <Typography variant="h6" fontWeight="600" color={theme.text}>
                            #{b.id} · {b.company_name}
                          </Typography>
                          <Chip label={b.status} color={statusColor(b.status)} size="small" sx={{ fontWeight: 500 }} />
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }} noWrap title={`${b.from_location || b.from_address} → ${b.to_location || b.to_address}`}>
                          {b.from_location || b.from_address} → {b.to_location || b.to_address}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                          <Typography variant="body1" fontWeight="600" color={theme.primary}>
                            ₹{b.estimated_cost ?? '—'}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }} onClick={(e) => e.stopPropagation()}>
                            {b.status === 'Pending' && (
                              <Button
                                size="small"
                                color="error"
                                component="span"
                                startIcon={<Cancel />}
                                onClick={(e) => handleCancel(e, b.id)}
                                disabled={cancellingId === b.id}
                                sx={{ textTransform: 'none', fontWeight: 600 }}
                              >
                                {cancellingId === b.id ? 'Cancelling…' : 'Cancel'}
                              </Button>
                            )}
                            <Button
                              size="small"
                              component="span"
                              endIcon={<Visibility />}
                              sx={{ color: theme.primary, textTransform: 'none', fontWeight: 600 }}
                            >
                              View details
                            </Button>
                          </Box>
                        </Box>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </motion.div>
  );
};

export default MyBookings;
