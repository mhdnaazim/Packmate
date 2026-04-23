import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Divider,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
} from '@mui/material';
import { Business, Email, Phone, LocationOn, Description, Edit } from '@mui/icons-material';
import { getStoredCompany, setStoredCompany } from '../api/axios';
import api from '../api/axios';
import { companyTheme } from './companyTheme';

const CompanyProfile = () => {
  const company = getStoredCompany();
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    location: '',
    address: '',
    description: '',
    truck_types: 'small,medium,large',
    price_per_km: '',
  });

  const openEdit = () => {
    setForm({
      name: company?.name || '',
      phone: company?.phone || '',
      location: company?.location || '',
      address: company?.address || '',
      description: company?.description || '',
      truck_types: company?.truck_types || 'small,medium,large',
      price_per_km: company?.price_per_km != null ? String(company.price_per_km) : '',
    });
    setError('');
    setEditOpen(true);
  };

  const handleSave = () => {
    if (!company?.id) return;
    setSaving(true);
    setError('');
    api.put(`/api/packmate/companies/${company.id}`, {
      name: form.name.trim(),
      phone: form.phone.trim(),
      location: form.location.trim(),
      address: form.address.trim() || '',
      description: form.description.trim() || '',
      truck_types: form.truck_types || 'small,medium,large',
      price_per_km: form.price_per_km !== '' ? parseFloat(form.price_per_km) : 0,
    })
      .then((res) => {
        if (res.data.data) setStoredCompany({ ...company, ...res.data.data });
        setEditOpen(false);
      })
      .catch((err) => setError(err.response?.data?.error || 'Failed to update profile'))
      .finally(() => setSaving(false));
  };

  if (!company) return null;

  const info = [
    { label: 'Company name', value: company.name, icon: <Business /> },
    { label: 'Email', value: company.email, icon: <Email /> },
    { label: 'Phone', value: company.phone, icon: <Phone /> },
    { label: 'Location', value: company.location, icon: <LocationOn /> },
  ];

  return (
    <Box>
      <Typography variant="h4" fontWeight="700" sx={{ color: companyTheme.text, letterSpacing: '-0.02em' }} gutterBottom>
        Profile
      </Typography>
      <Typography sx={{ color: companyTheme.textSecondary, mb: 3 }}>
        Your company information as shown to customers.
      </Typography>

      <Paper sx={{ borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: `1px solid ${companyTheme.border}`, overflow: 'hidden' }}>
        <Box sx={{ p: 3, bgcolor: companyTheme.primaryLight, borderBottom: `1px solid ${companyTheme.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Box sx={{ width: 56, height: 56, borderRadius: 2, bgcolor: companyTheme.primary, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Business sx={{ color: '#fff', fontSize: 28 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight="700" sx={{ color: companyTheme.text }}>{company.name}</Typography>
              <Chip label={company.approved === 1 ? 'Approved' : company.approved === 2 ? 'Rejected' : 'Pending approval'} size="small" color={company.approved === 1 ? 'success' : company.approved === 2 ? 'error' : 'warning'} sx={{ mt: 0.5 }} />
            </Box>
          </Box>
          <Button variant="contained" startIcon={<Edit />} onClick={openEdit} sx={{ bgcolor: companyTheme.primary, borderRadius: 1.5, '&:hover': { bgcolor: companyTheme.primaryDark } }}>
            Edit profile
          </Button>
        </Box>
        <Box sx={{ p: 3 }}>
          <Grid container spacing={3}>
            {info.map(({ label, value, icon }) => (
              <Grid item xs={12} sm={6} key={label}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                  <Box sx={{ color: companyTheme.primary, mt: 0.3 }}>{icon}</Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: companyTheme.textSecondary }}>{label}</Typography>
                    <Typography variant="body1" fontWeight={500} sx={{ color: companyTheme.text }}>{value || '—'}</Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
            {company.address && (
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                  <Box sx={{ color: companyTheme.primary, mt: 0.3 }}><LocationOn /></Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: companyTheme.textSecondary }}>Address</Typography>
                    <Typography variant="body1" sx={{ color: companyTheme.text }}>{company.address}</Typography>
                  </Box>
                </Box>
              </Grid>
            )}
            {company.description && (
              <Grid item xs={12}>
                <Divider sx={{ my: 1, borderColor: companyTheme.border }} />
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                  <Box sx={{ color: companyTheme.primary, mt: 0.3 }}><Description /></Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: companyTheme.textSecondary }}>Description</Typography>
                    <Typography variant="body1" sx={{ color: companyTheme.text }}>{company.description}</Typography>
                  </Box>
                </Box>
              </Grid>
            )}
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" sx={{ color: companyTheme.textSecondary }}>Truck types</Typography>
              <Typography variant="body1" sx={{ color: companyTheme.text }}>{company.truck_types || '—'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" sx={{ color: companyTheme.textSecondary }}>Price per km (₹)</Typography>
              <Typography variant="body1" sx={{ color: companyTheme.text }}>{company.price_per_km != null ? `₹${company.price_per_km}` : '—'}</Typography>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      <Dialog open={editOpen} onClose={() => !saving && setEditOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 2, border: `1px solid ${companyTheme.border}` } }}>
        <DialogTitle sx={{ color: companyTheme.text, fontWeight: 600 }}>Edit profile</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField fullWidth label="Company name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Email" value={company.email} disabled helperText="Email cannot be changed" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Phone" required value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Location / city" required value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Address" multiline rows={2} value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Description" multiline rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Truck types" value={form.truck_types} onChange={(e) => setForm((f) => ({ ...f, truck_types: e.target.value }))} placeholder="small,medium,large" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Price per km (₹)" type="number" inputProps={{ min: 0, step: 0.01 }} value={form.price_per_km} onChange={(e) => setForm((f) => ({ ...f, price_per_km: e.target.value }))} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setEditOpen(false)} disabled={saving} sx={{ color: companyTheme.textSecondary }}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving || !form.name.trim() || !form.phone.trim() || !form.location.trim()} sx={{ bgcolor: companyTheme.primary, borderRadius: 1.5, '&:hover': { bgcolor: companyTheme.primaryDark } }}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CompanyProfile;
