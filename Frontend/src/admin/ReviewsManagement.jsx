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
  TablePagination,
  TextField,
  InputAdornment,
  LinearProgress,
  Rating,
  Chip,
} from '@mui/material';
import { Search } from '@mui/icons-material';
import { format } from 'date-fns';
import api from '../api/axios';

const ReviewsManagement = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchReviews = () => {
    setLoading(true);
    api.get('/api/admin/reviews')
      .then((res) => setReviews(res.data.data || []))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const filtered = reviews.filter(
    (r) =>
      (r.user_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.company_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.review_text || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress sx={{ color: '#10b981' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Typography variant="h4" sx={{ color: '#ffffff', fontWeight: 700, mb: 3 }}>
        Reviews
      </Typography>

      <Paper sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', p: 2, mb: 2 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search by user, company or review text..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: '#64748b' }} />
              </InputAdornment>
            ),
            sx: {
              backgroundColor: '#f8fafc',
              color: '#0f172a',
              '& fieldset': { borderColor: '#e2e8f0' },
            },
          }}
        />
      </Paper>

      <Paper sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', flexGrow: 1 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: '#0f172a', borderColor: '#e2e8f0' }}>User</TableCell>
                <TableCell sx={{ color: '#0f172a', borderColor: '#e2e8f0' }}>Company</TableCell>
                <TableCell sx={{ color: '#0f172a', borderColor: '#e2e8f0' }}>Rating</TableCell>
                <TableCell sx={{ color: '#0f172a', borderColor: '#e2e8f0' }}>Review</TableCell>
                <TableCell sx={{ color: '#0f172a', borderColor: '#e2e8f0' }}>Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} sx={{ color: '#64748b', borderColor: '#e2e8f0', py: 4, textAlign: 'center' }}>
                    No reviews found.
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((r) => (
                  <TableRow key={r.id} sx={{ '&:hover': { backgroundColor: '#f8fafc' } }}>
                    <TableCell sx={{ color: '#0f172a', borderColor: '#e2e8f0' }}>{r.user_name || '—'}</TableCell>
                    <TableCell sx={{ color: '#64748b', borderColor: '#e2e8f0' }}>{r.company_name || '—'}</TableCell>
                    <TableCell sx={{ borderColor: '#e2e8f0' }}>
                      <Rating value={Number(r.rating) || 0} size="small" readOnly />
                    </TableCell>
                    <TableCell sx={{ color: '#64748b', borderColor: '#e2e8f0', maxWidth: 280 }}>
                      {(r.review_text || '—').slice(0, 80)}
                      {(r.review_text || '').length > 80 ? '…' : ''}
                    </TableCell>
                    <TableCell sx={{ color: '#64748b', borderColor: '#e2e8f0' }}>
                      {r.created_at ? format(new Date(r.created_at), 'PP') : '—'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={filtered.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25]}
          sx={{ color: '#64748b', borderTop: '1px solid #e2e8f0', '& .MuiTablePagination-selectIcon': { color: '#64748b' } }}
        />
      </Paper>
    </Box>
  );
};

export default ReviewsManagement;
