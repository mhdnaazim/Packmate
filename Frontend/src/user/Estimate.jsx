import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableRow,
  MenuItem,
  Grid,
} from '@mui/material';
import { CloudUpload, Calculate, ArrowForward } from '@mui/icons-material';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { setStoredEstimate } from '../api/axios';
import { theme } from './theme';
import { pageVariants, pageTransition, primaryButtonSx, outlineButtonSx } from './animations';
const Estimate = () => {
  const [searchParams] = useSearchParams();
  const [distance, setDistance] = useState('');
  const [itemCount, setItemCount] = useState('');
  const [itemSize, setItemSize] = useState('medium');
  const [truckType, setTruckType] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [imageCount, setImageCount] = useState(0);
  const [imageLoading, setImageLoading] = useState(false);
  const [error, setError] = useState('');
  
  const msg = searchParams.get('msg');

  const handleCostEstimate = async (e) => {
    e.preventDefault();
    if (!distance || !itemCount) {
      setError('Please enter both distance and number of items to get an accurate estimate.');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post('/api/packmate/estimate/cost', {
        distance_km: parseFloat(distance) || 0,
        item_count: parseInt(itemCount, 10) || 1,
        item_size: itemSize || 'medium',
        truck_type: truckType || undefined,
      });
      setResult((prev) => {
        const next = prev ? { ...prev, ...res.data } : res.data;
        setStoredEstimate(next);
        return next;
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Estimation failed');
    } finally {
      setLoading(false);
    }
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
      setImageCount(res.data.image_count);
      setResult((prev) => {
        const next = prev 
          ? { ...prev, ...res.data } 
          : { ...res.data };
        setStoredEstimate(next);
        return next;
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Image upload failed');
    } finally {
      setImageLoading(false);
    }
  };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
      <Box sx={{ maxWidth: 720, mx: 'auto' }}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <Typography variant="h4" fontWeight="bold" sx={{ color: theme.text, letterSpacing: '-0.02em', mb: 0.5 }}>
            Get a free estimate
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Enter distance and items, or upload images for a quick cost, truck size and box estimate.
          </Typography>
        </motion.div>

        {error && (
          <Alert severity="error" onClose={() => setError('')} sx={{ mt: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {msg && (
          <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
            {msg}
          </Alert>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.35 }}
        >
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3 },
              mt: 3,
              borderRadius: 3,
              border: `1px solid ${theme.border}`,
              bgcolor: theme.background,
            }}
          >
            <Typography variant="h6" fontWeight="600" color={theme.text} gutterBottom>
              Upload room or furniture images (optional)
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Photos help us suggest box count and truck size.
            </Typography>
            <Button
              variant="outlined"
              component="label"
              startIcon={imageLoading ? <CircularProgress size={20} color="inherit" /> : <CloudUpload />}
              disabled={imageLoading}
              sx={outlineButtonSx}
            >
              Choose images
              <input type="file" accept="image/*" multiple hidden onChange={handleImageUpload} />
            </Button>
            {imageCount > 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, display: 'block' }}>
                {imageCount} image(s) uploaded – estimated boxes used below.
              </Typography>
            )}
          </Paper>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.35 }}
        >
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3 },
              mt: 2,
              borderRadius: 3,
              border: `1px solid ${theme.border}`,
              bgcolor: theme.background,
            }}
          >
            <Typography variant="h6" fontWeight="600" color={theme.text} gutterBottom>
              Distance & items
            </Typography>
            <Box component="form" onSubmit={handleCostEstimate}>
              <Grid container spacing={2} alignItems="flex-end" sx={{ mb: 2 }}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Distance (km)"
                    type="number"
                    required
                    value={distance}
                    onChange={(e) => setDistance(e.target.value)}
                    inputProps={{ min: 0, step: 0.1 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Number of items"
                    type="number"
                    required
                    value={itemCount}
                    onChange={(e) => setItemCount(e.target.value)}
                    inputProps={{ min: 1 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Item size"
                    value={itemSize}
                    onChange={(e) => setItemSize(e.target.value)}
                  >
                    <MenuItem value="small">Small (clothes, books, kitchenware)</MenuItem>
                    <MenuItem value="medium">Medium (appliances, furniture parts)</MenuItem>
                    <MenuItem value="large">Large (beds, sofas, wardrobes)</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Truck type"
                    value={truckType}
                    onChange={(e) => setTruckType(e.target.value)}
                  >
                    <MenuItem value="">Auto</MenuItem>
                    <MenuItem value="small">Small</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="large">Large</MenuItem>
                  </TextField>
                </Grid>
              </Grid>
              <Button
                type="submit"
                variant="contained"
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Calculate />}
                disabled={loading}
                sx={primaryButtonSx}
              >
                {loading ? 'Calculating…' : 'Calculate'}
              </Button>
            </Box>
          </Paper>
        </motion.div>

        {result && result.estimated_cost != null && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, sm: 3 },
                mt: 2,
                borderRadius: 3,
                border: `1px solid ${theme.border}`,
                bgcolor: theme.background,
              }}
            >
              <Typography variant="h6" fontWeight="600" color={theme.text} gutterBottom>
                Estimate result
              </Typography>
              <Table size="small" sx={{ mb: 2 }}>
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, color: theme.textSecondary }}>Estimated cost</TableCell>
                    <TableCell>₹{result.estimated_cost}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, color: theme.textSecondary }}>Items</TableCell>
                    <TableCell>{result.item_count} ({result.item_size})</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, color: theme.textSecondary }}>Estimated boxes</TableCell>
                    <TableCell>{result.estimated_boxes}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, color: theme.textSecondary }}>Truck type</TableCell>
                    <TableCell sx={{ textTransform: 'capitalize' }}>{result.truck_type}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, color: theme.textSecondary }}>Distance</TableCell>
                    <TableCell>{result.distance_km} km</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              <Button component={Link} to="/user/companies?fromEstimate=true" variant="contained" endIcon={<ArrowForward />} sx={primaryButtonSx}>
                Find companies
              </Button>
            </Paper>
          </motion.div>
        )}

        <Typography variant="body2" color="text.secondary" sx={{ mt: 3, display: 'block' }}>
          Use “Find companies” to choose a mover and book. This estimate can be applied when you book.
        </Typography>
      </Box>
    </motion.div>
  );
};

export default Estimate;
