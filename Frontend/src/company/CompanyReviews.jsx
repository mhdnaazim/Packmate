import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Rating,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Chip,
} from '@mui/material';
import { RateReview, Star } from '@mui/icons-material';
import api from '../api/axios';
import { getStoredCompany } from '../api/axios';
import { companyTheme } from './companyTheme';
import { format } from 'date-fns';

const CompanyReviews = () => {
  const company = getStoredCompany();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!company?.id) return;
    setLoading(true);
    api.get('/api/packmate/reviews', { params: { company_id: company.id } })
      .then((res) => setReviews(res.data.data || []))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, [company?.id]);

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + Number(r.rating), 0) / reviews.length).toFixed(1)
    : 0;

  if (!company) return null;

  return (
    <Box>
      <Typography variant="h4" fontWeight="700" sx={{ color: companyTheme.text, letterSpacing: '-0.02em' }} gutterBottom>
        Reviews
      </Typography>
      <Typography sx={{ color: companyTheme.textSecondary, mb: 3 }}>
        Feedback from customers after delivery.
      </Typography>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress sx={{ color: companyTheme.primary }} />
        </Box>
      ) : (
        <>
          <Paper
            sx={{
              borderRadius: 2,
              p: 3,
              mb: 3,
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              border: `1px solid ${companyTheme.border}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Box sx={{ bgcolor: companyTheme.primaryLight, p: 1.5, borderRadius: 2 }}>
                <Star sx={{ color: companyTheme.primary, fontSize: 32 }} />
              </Box>
              <Box>
                <Typography variant="h4" fontWeight="700" sx={{ color: companyTheme.text }}>
                  {avgRating}
                </Typography>
                <Typography variant="body2" sx={{ color: companyTheme.textSecondary }}>
                  Average rating
                </Typography>
              </Box>
              <Chip
                label={reviews.length === 1 ? '1 review' : `${reviews.length} reviews`}
                sx={{ bgcolor: companyTheme.bgMain, color: companyTheme.text }}
              />
            </Box>
          </Paper>

          <Paper
            sx={{
              borderRadius: 2,
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              border: `1px solid ${companyTheme.border}`,
              overflow: 'hidden',
            }}
          >
            <Box sx={{ p: 2, borderBottom: `1px solid ${companyTheme.border}` }}>
              <Typography variant="h6" fontWeight="600" sx={{ color: companyTheme.text }}>
                All reviews
              </Typography>
            </Box>
            {reviews.length === 0 ? (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <RateReview sx={{ fontSize: 48, opacity: 0.5, mb: 1, color: companyTheme.textSecondary }} />
                <Typography sx={{ color: companyTheme.textSecondary }}>
                  No reviews yet. Reviews appear here after customers complete a delivery and submit feedback.
                </Typography>
              </Box>
            ) : (
              <List disablePadding>
                {reviews.map((r) => (
                  <ListItem
                    key={r.id}
                    divider
                    sx={{ py: 2, flexDirection: 'column', alignItems: 'flex-start', borderColor: companyTheme.border }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Rating value={Number(r.rating) || 0} size="small" readOnly sx={{ '& .MuiRating-iconFilled': { color: companyTheme.primary } }} />
                      <Typography variant="body2" sx={{ color: companyTheme.textSecondary }}>
                        {r.user_name || 'Customer'}
                        {r.created_at ? ` · ${format(new Date(r.created_at), 'PP')}` : ''}
                      </Typography>
                    </Box>
                    <ListItemText
                      primary={r.review_text || '—'}
                      primaryTypographyProps={{ variant: 'body1', sx: { color: companyTheme.text } }}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        </>
      )}
    </Box>
  );
};

export default CompanyReviews;
