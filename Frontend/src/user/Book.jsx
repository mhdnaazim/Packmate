import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Alert,
  MenuItem,
  Grid,
  Divider,
  CircularProgress,
} from '@mui/material';
import { Save, Add, ArrowBack, CloudUpload } from '@mui/icons-material';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { getStoredUser, getStoredEstimate } from '../api/axios';
import { theme } from './theme';
import { pageVariants, pageTransition, primaryButtonSx, outlineButtonSx } from './animations';

const Book = () => {
  const [searchParams] = useSearchParams();
  const companyId = searchParams.get('companyId');
  const companyName = searchParams.get('companyName') || '';
  const navigate = useNavigate();
  const user = getStoredUser();

  const [form, setForm] = useState({
    from_address: '',
    to_address: '',
    from_location: '',
    to_location: '',
    house_type: '',
    distance_km: '',
    truck_type: 'medium',
    estimated_boxes: '',
    estimated_cost: '',
    booking_date: '',
    inventory_images: [],
  });
  const [items, setItems] = useState([{ item_type: 'furniture', quantity: 1, notes: '' }]);
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [error, setError] = useState('');

  const [hasEstimate, setHasEstimate] = useState(false);

  useEffect(() => {
    if (!user) {
      const currentPath = encodeURIComponent(window.location.pathname + window.location.search);
      navigate(`/login?redirect=${currentPath}`);
      return;
    }
    if (!companyId) {
      setError('Please select a mover from the Companies page.');
      return;
    }

    const est = getStoredEstimate();
    const useEstimateParam = searchParams.get('useEstimate') === 'true';

    const isValid = est && (est.estimated_cost != null || est.distance_km != null || (est.image_files && est.image_files.length > 0));

    if (isValid) {
      if (useEstimateParam) {
        applyEstimateData(est);
      } else {
        setHasEstimate(true);
      }
    }
  }, [user, companyId, searchParams]);

  const applyEstimateData = async (est) => {
    if (!est) return;
    
    // Helper to update form state
    const update = (cost) => {
      setForm((prev) => ({
        ...prev,
        distance_km: est.distance_km != null ? String(est.distance_km) : prev.distance_km,
        truck_type: est.truck_type || prev.truck_type,
        estimated_boxes: est.estimated_boxes != null ? String(est.estimated_boxes) : prev.estimated_boxes,
        estimated_cost: cost != null ? String(cost) : (est.estimated_cost != null ? String(est.estimated_cost) : prev.estimated_cost),
        inventory_images: est.image_files ? [...new Set([...prev.inventory_images, ...est.image_files])] : prev.inventory_images,
      }));
      setHasEstimate(false);
    };

    const hasCost = est.estimated_cost != null && est.estimated_cost !== '';
    const hasParams = (est.distance_km != null || est.estimated_boxes != null);

    if (hasCost) {
      update(est.estimated_cost);
    } else if (hasParams) {
      try {
        const dist = parseFloat(est.distance_km) || 0;
        const boxes = parseInt(est.estimated_boxes, 10) || 1;
        const itemCount = Math.max(1, Math.ceil(boxes / 1.5));
        const res = await api.post('/api/packmate/estimate/cost', {
          distance_km: dist,
          item_count: itemCount,
          truck_type: est.truck_type || undefined,
        });
        update(res.data.estimated_cost);
      } catch {
        update(null);
      }
    } else {
      update(null);
    }
  };

  const handleApplyEstimate = () => {
    const est = getStoredEstimate();
    applyEstimateData(est);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const addItem = () => {
    setItems((prev) => [...prev, { item_type: 'furniture', quantity: 1, notes: '' }]);
  };

  const updateItem = (index, field, value) => {
    setItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    setError('');
    setImageLoading(true);
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('images', files[i]);
    }
    try {
      const res = await api.post('/api/packmate/estimate/images', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({
        ...prev,
        inventory_images: [...prev.inventory_images, ...(res.data.image_files || [])],
        estimated_boxes: prev.estimated_boxes || String(res.data.estimated_boxes || ''),
        truck_type: prev.truck_type === 'medium' ? (res.data.truck_type || 'medium') : prev.truck_type,
      }));
    } catch (err) {
      setError(err.response?.data?.error || 'Image upload failed');
    } finally {
      setImageLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || !companyId) return;
    setError('');
    setLoading(true);
    try {
      const payload = {
        user_id: user.id,
        company_id: parseInt(companyId, 10),
        from_address: form.from_address,
        to_address: form.to_address,
        from_location: form.from_location,
        to_location: form.to_location,
        house_type: form.house_type || null,
        distance_km: parseFloat(form.distance_km) || 0,
        truck_type: form.truck_type,
        estimated_boxes: parseInt(form.estimated_boxes, 10) || 0,
        estimated_cost: parseFloat(form.estimated_cost) || 0,
        booking_date: form.booking_date || null,
        inventory_images: form.inventory_images,
      };
      const res = await api.post('/api/packmate/bookings', payload);
      const bookingId = res.data.id;
      if (items.length > 0 && items.some((i) => i.item_type)) {
        await api.post('/api/packmate/bookings/items', { booking_id: bookingId, items });
      }

      // Clear estimate from storage after successful booking
      localStorage.removeItem('packmate_estimate');

      navigate(getStoredUser() ? `/user/booking/${bookingId}` : `/booking/${bookingId}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
      <Box sx={{ maxWidth: 720, mx: 'auto' }}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <Link to={user ? '/user/companies' : '/companies'} style={{ textDecoration: 'none' }}>
            <Button
              startIcon={<ArrowBack />}
              size="small"
              sx={{ color: theme.textSecondary, mb: 2, ...outlineButtonSx, border: 'none', '&:hover': { border: '1px solid' } }}
            >
              Back to companies
            </Button>
          </Link>
          <Typography variant="h4" fontWeight="bold" sx={{ color: theme.text, letterSpacing: '-0.02em', mb: 0.5 }}>
            Create booking
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Company: {decodeURIComponent(companyName) || `ID ${companyId}`}
          </Typography>
        </motion.div>

        {error && (
          <Alert severity="error" onClose={() => setError('')} sx={{ mt: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {hasEstimate && (
          <Alert
            severity="info"
            sx={{ mt: 3, borderRadius: 3, border: `1px solid ${theme.border}`, '& .MuiAlert-message': { width: '100%' } }}
            action={
              <Button 
                variant="contained" 
                size="small" 
                onClick={handleApplyEstimate} 
                disabled={loading}
                sx={{ 
                  bgcolor: theme.primary, 
                  '&:hover': { bgcolor: theme.primaryDark },
                  boxShadow: 'none'
                }}
              >
                Apply
              </Button>
            }
          >
            <Typography variant="body2" fontWeight="600">Apply your recent estimate</Typography>
            <Typography variant="caption" color="text.secondary">We found a saved estimate. Click apply to pre-fill the form.</Typography>
          </Alert>
        )}

        <Paper
          elevation={0}
          component={motion.div}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.35 }}
          sx={{
            p: { xs: 2.5, sm: 4 },
            mt: 3,
            borderRadius: 3,
            border: `1px solid ${theme.border}`,
            bgcolor: theme.background,
          }}
        >
          <Box component="form" onSubmit={handleSubmit}>
            <Typography variant="subtitle1" fontWeight="600" color={theme.text} sx={{ mb: 2 }}>
              Addresses
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12}>
                <TextField fullWidth label="From address" name="from_address" value={form.from_address} onChange={handleChange} required />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="To address" name="to_address" value={form.to_address} onChange={handleChange} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="From city/area" name="from_location" value={form.from_location} onChange={handleChange} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="To city/area" name="to_location" value={form.to_location} onChange={handleChange} />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Typography variant="subtitle1" fontWeight="600" color={theme.text} sx={{ mb: 2 }}>
              Property & move details
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="House / property type"
                  name="house_type"
                  value={form.house_type}
                  onChange={handleChange}
                >
                  <MenuItem value="">Select</MenuItem>
                  <MenuItem value="1BHK">1 BHK</MenuItem>
                  <MenuItem value="2BHK">2 BHK</MenuItem>
                  <MenuItem value="3BHK">3 BHK</MenuItem>
                  <MenuItem value="4BHK">4 BHK+</MenuItem>
                  <MenuItem value="Villa">Villa</MenuItem>
                  <MenuItem value="Office">Office</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField type="date" fullWidth label="Booking date" name="booking_date" value={form.booking_date} onChange={handleChange} InputLabelProps={{ shrink: true }} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField type="number" fullWidth label="Distance (km)" name="distance_km" value={form.distance_km} onChange={handleChange} inputProps={{ min: 0, step: 0.1 }} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField select fullWidth label="Truck type" name="truck_type" value={form.truck_type} onChange={handleChange}>
                  <MenuItem value="small">Small</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="large">Large</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField type="number" fullWidth label="Est. boxes" name="estimated_boxes" value={form.estimated_boxes} onChange={handleChange} inputProps={{ min: 0 }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField type="number" fullWidth label="Est. cost (₹)" name="estimated_cost" value={form.estimated_cost} onChange={handleChange} inputProps={{ min: 0 }} />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Typography variant="subtitle1" fontWeight="600" color={theme.text} sx={{ mb: 1 }}>
              Items (optional)
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Add furniture or items to help the mover plan.
            </Typography>
            {items.map((item, i) => (
              <Box key={i} sx={{ display: 'flex', gap: 1.5, mb: 1.5, flexWrap: 'wrap' }}>
                <TextField size="small" label="Type" value={item.item_type} onChange={(e) => updateItem(i, 'item_type', e.target.value)} sx={{ flex: '1 1 140px', minWidth: 120 }} />
                <TextField size="small" type="number" label="Qty" value={item.quantity} onChange={(e) => updateItem(i, 'quantity', parseInt(e.target.value, 10) || 1)} sx={{ width: 80 }} />
                <TextField size="small" label="Notes" value={item.notes} onChange={(e) => updateItem(i, 'notes', e.target.value)} sx={{ flex: '1 1 120px', minWidth: 100 }} />
              </Box>
            ))}
            <Box sx={{ mt: 2, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <Button type="button" variant="outlined" size="small" startIcon={<Add />} onClick={addItem} sx={outlineButtonSx}>
                Add item
              </Button>
              <Button
                variant="outlined"
                component="label"
                size="small"
                startIcon={imageLoading ? <CircularProgress size={18} color="inherit" /> : <CloudUpload />}
                disabled={imageLoading}
                sx={{ ...outlineButtonSx, borderStyle: 'dashed' }}
              >
                Upload images
                <input type="file" accept="image/*" multiple hidden onChange={handleImageUpload} />
              </Button>
              {form.inventory_images.length > 0 && (
                <Typography variant="body2" sx={{ fontWeight: '600', color: theme.primary }}>
                  ✓ {form.inventory_images.length} photos attached
                </Typography>
              )}
            </Box>

            <Box sx={{ display: 'flex', gap: 2, mt: 4, flexWrap: 'wrap' }}>
              <Button type="submit" variant="contained" startIcon={<Save />} disabled={loading} sx={primaryButtonSx}>
                {loading ? 'Creating…' : 'Create booking'}
              </Button>
              <Link to={user ? '/user/companies' : '/companies'} style={{ textDecoration: 'none' }}>
                <Button sx={{ color: theme.textSecondary }}>
                  Cancel
                </Button>
              </Link>
            </Box>
          </Box>
        </Paper>
      </Box>
    </motion.div>
  );
};

export default Book;
