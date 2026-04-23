import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  LinearProgress,
} from '@mui/material';
import { Person, Email, Phone, Edit } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { getStoredUser, setStoredUser } from '../api/axios';
import api from '../api/axios';
import { theme } from './theme';
import { pageVariants, pageTransition, primaryButtonSx } from './animations';

const UserProfile = () => {
  const user = getStoredUser();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', mobile: '', newPassword: '' });

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    api.get('/api/packmate/user/profile', { params: { id: user.id } })
      .then((res) => setProfile(res.data.data || user))
      .catch(() => setProfile(user))
      .finally(() => setLoading(false));
  }, [user?.id]);

  const openEdit = () => {
    setForm({
      name: (profile || user)?.name || '',
      mobile: (profile || user)?.mobile || '',
      newPassword: '',
    });
    setError('');
    setEditOpen(true);
  };

  const handleSave = () => {
    if (!user?.id) return;
    setSaving(true);
    setError('');
    const payload = {
      id: user.id,
      name: form.name.trim(),
      mobile: form.mobile.trim(),
    };
    if (form.newPassword.trim()) payload.password = form.newPassword.trim();
    api.put('/api/packmate/user/profile', payload)
      .then((res) => {
        const data = res.data.data;
        if (data) setStoredUser({ ...user, ...data });
        if (profile) setProfile({ ...profile, ...data });
        setEditOpen(false);
      })
      .catch((err) => setError(err.response?.data?.error || 'Failed to update profile'))
      .finally(() => setSaving(false));
  };

  if (!user) return null;
  const display = profile || user;

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 2 }}>
        <LinearProgress sx={{ borderRadius: 1, color: theme.primary }} />
      </Box>
    );
  }

  const info = [
    { label: 'Name', value: display.name, icon: <Person /> },
    { label: 'Email', value: display.email, icon: <Email /> },
    { label: 'Mobile', value: display.mobile, icon: <Phone /> },
  ];

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
      <Box sx={{ maxWidth: 640, mx: 'auto' }}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <Typography variant="h4" fontWeight="bold" sx={{ color: theme.text, letterSpacing: '-0.02em', mb: 0.5 }}>
            Profile
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Your account details. You can edit your name, mobile and password.
          </Typography>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.35 }}
        >
          <Paper
            elevation={0}
            sx={{
              mt: 3,
              borderRadius: 3,
              border: `1px solid ${theme.border}`,
              overflow: 'hidden',
              bgcolor: theme.background,
            }}
          >
            <Box
              sx={{
                p: 3,
                bgcolor: theme.primaryLight,
                borderBottom: `1px solid ${theme.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                flexWrap: 'wrap',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: 2,
                    bgcolor: theme.primary,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Person sx={{ color: '#fff', fontSize: 32 }} />
                </Box>
                <Box>
                  <Typography variant="h5" fontWeight="bold" color={theme.text}>
                    {display.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {display.email}
                  </Typography>
                </Box>
              </Box>
              <Button variant="contained" startIcon={<Edit />} onClick={openEdit} sx={primaryButtonSx}>
                Edit profile
              </Button>
            </Box>
            <Box sx={{ p: 3 }}>
              <Grid container spacing={3}>
                {info.map(({ label, value, icon }) => (
                  <Grid item xs={12} sm={6} key={label}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                      <Box sx={{ color: theme.primary, mt: 0.3 }}>{icon}</Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          {label}
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                          {value || '—'}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Paper>
        </motion.div>

        <Dialog open={editOpen} onClose={() => !saving && setEditOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogContent>
            {error && (
              <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            <Grid container spacing={2} sx={{ mt: 0.5 }}>
              <Grid item xs={12}>
                <TextField fullWidth label="Name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Email" value={display.email} disabled helperText="Email cannot be changed" />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Mobile" required value={form.mobile} onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value }))} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth type="password" label="New password (leave blank to keep current)" value={form.newPassword} onChange={(e) => setForm((f) => ({ ...f, newPassword: e.target.value }))} />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setEditOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSave} disabled={saving || !form.name.trim() || !form.mobile.trim()} sx={primaryButtonSx}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </motion.div>
  );
};

export default UserProfile;
