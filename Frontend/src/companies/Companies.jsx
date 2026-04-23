import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  List,
  ListItem,
  ListItemText,
  Rating,
} from '@mui/material';
import { Search, Book } from '@mui/icons-material';
import api from '../api/axios';

const Companies = () => {
  const [location, setLocation] = useState('');
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [reviewsDialog, setReviewsDialog] = useState({ open: false, companyId: null, companyName: '', reviews: [] });
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [hasEstimate, setHasEstimate] = useState(false);

  const fetchCompanies = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/packmate/companies', {
        params: location ? { location } : {},
      });
      setCompanies(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
    // Check for estimate on mount
    const est = localStorage.getItem('packmate_estimate');
    if (est) {
      try {
        const parsed = JSON.parse(est);
        if (parsed && (parsed.estimated_cost != null || parsed.distance_km != null)) {
          setHasEstimate(true);
        }
      } catch (e) {
        setHasEstimate(false);
      }
    }
  }, []);

  // Refresh if location is cleared
  useEffect(() => {
    if (location === '') {
      fetchCompanies();
    }
  }, [location]);

  const openReviews = (c) => {
    setReviewsDialog({ open: true, companyId: c.id, companyName: c.name, reviews: [] });
    setReviewsLoading(true);
    api.get('/api/packmate/reviews', { params: { company_id: c.id } })
      .then((res) => setReviewsDialog((prev) => ({ ...prev, reviews: res.data.data || [] })))
      .catch(() => setReviewsDialog((prev) => ({ ...prev, reviews: [] })))
      .finally(() => setReviewsLoading(false));
  };

  const sortedCompanies = useMemo(() => {
    const list = [...companies];
    if (sortBy === 'name') return list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    if (sortBy === 'price_asc') return list.sort((a, b) => (Number(a.price_per_km) || 0) - (Number(b.price_per_km) || 0));
    if (sortBy === 'price_desc') return list.sort((a, b) => (Number(b.price_per_km) || 0) - (Number(a.price_per_km) || 0));
    if (sortBy === 'rating_desc') return list.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
    return list;
  }, [companies, sortBy]);

  const paperSx = {
    borderRadius: 2,
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" color="#0f172a" sx={{ letterSpacing: '-0.02em' }}>
          Pack & Move Companies
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {hasEstimate 
            ? "Choose a mover to book your relocation using your recent estimate." 
            : "Select a professional mover to start your booking or get an estimate for accurate pricing."}
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 2.5, mb: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', ...paperSx }}>
        <TextField
          size="small"
          label="Location (filter)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              fetchCompanies();
            }
          }}
          placeholder="e.g. Mumbai"
          sx={{ minWidth: 220 }}
        />
        <Button
          variant="contained"
          startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Search />}
          onClick={fetchCompanies}
          disabled={loading}
          sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}
        >
          Search
        </Button>
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Sort by</InputLabel>
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} label="Sort by">
            <MenuItem value="name">Name</MenuItem>
            <MenuItem value="price_asc">Price (low to high)</MenuItem>
            <MenuItem value="price_desc">Price (high to low)</MenuItem>
            <MenuItem value="rating_desc">Rating (highest first)</MenuItem>
          </Select>
        </FormControl>
      </Paper>

      {loading && companies.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
          <CircularProgress sx={{ color: '#10b981' }} />
        </Box>
      ) : companies.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center', ...paperSx }}>
          <Typography color="text.secondary">
            No companies found. Try a different location or add companies from admin.
          </Typography>
        </Paper>
      ) : (
        <>
          <TableContainer component={Paper} sx={{ mb: 3, ...paperSx }}>
            <Table size="medium">
              <TableHead>
                <TableRow sx={{ bgcolor: '#f8fafc' }}>
                  <TableCell sx={{ fontWeight: 600, color: '#475569' }}>Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#475569' }}>Location</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#475569' }}>Rating</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#475569' }}>Services</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#475569' }}>Price/km</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: '#475569' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedCompanies.map((c) => (
                  <TableRow key={c.id} sx={{ '&:hover': { bgcolor: '#f8fafc' } }}>
                    <TableCell sx={{ fontWeight: 500 }}>{c.name}</TableCell>
                    <TableCell>{c.location}</TableCell>
                    <TableCell>
                      <Rating value={Number(c.rating) || 0} size="small" readOnly precision={0.1} /> ({c.rating ?? 0})
                    </TableCell>
                    <TableCell>{c.truck_types || c.description || '—'}</TableCell>
                    <TableCell>₹{c.price_per_km ?? '-'}</TableCell>
                    <TableCell align="right">
                      <Button size="small" onClick={() => openReviews(c)} sx={{ mr: 1, color: '#64748b' }}>
                        FEEDBACK
                      </Button>
                      <Button
                        component={Link}
                        to={`/book?companyId=${c.id}&companyName=${encodeURIComponent(c.name)}${hasEstimate ? '&useEstimate=true' : ''}`}
                        size="small"
                        variant="contained"
                        startIcon={<Book />}
                        sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}
                      >
                        BOOK
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Dialog open={reviewsDialog.open} onClose={() => setReviewsDialog((p) => ({ ...p, open: false }))} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 2 } }}>
            <DialogTitle>Feedback – {reviewsDialog.companyName}</DialogTitle>
            <DialogContent>
              {reviewsLoading ? (
                <Box sx={{ textAlign: 'center', py: 3 }}><CircularProgress sx={{ color: '#10b981' }} /></Box>
              ) : reviewsDialog.reviews.length === 0 ? (
                <Typography color="text.secondary">No reviews yet.</Typography>
              ) : (
                <List dense>
                  {reviewsDialog.reviews.map((r) => (
                    <ListItem key={r.id}>
                      <ListItemText
                        primary={<><Rating value={Number(r.rating) || 0} size="small" readOnly /> {r.review_text || '—'}</>}
                        secondary={r.user_name ? `— ${r.user_name}` : ''}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </DialogContent>
          </Dialog>

        </>
      )}
    </Box>
  );
};

export default Companies;
