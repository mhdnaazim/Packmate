import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Divider,
  Alert,
  LinearProgress,
  Tabs,
  Tab,
} from '@mui/material';
import { Person, Lock, Settings as SettingsIcon } from '@mui/icons-material';
import api from '../api/axios';
import { getStoredAdmin, setStoredAdmin } from '../api/axios';

const textFieldSx = {
  '& .MuiOutlinedInput-root': {
    color: '#fff',
    '& fieldset': { borderColor: '#333' },
    '&:hover fieldset': { borderColor: '#555' },
    '&.Mui-focused fieldset': { borderColor: '#2196f3' },
  },
  '& .MuiInputLabel-root': { color: '#999' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#2196f3' },
};

const Settings = () => {
  const admin = getStoredAdmin();
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [profile, setProfile] = useState({ name: '', email: '' });
  const [password, setPassword] = useState({ current: '', new: '', confirm: '' });
  const [appSettings, setAppSettings] = useState({
    siteName: 'PackMate',
    supportEmail: 'support@packmate.com',
  });

  useEffect(() => {
    if (!admin?.id) return;
    setLoading(true);
    api.get('/api/admin/profile', { params: { id: admin.id } })
      .then((res) => {
        const d = res.data.data || {};
        setProfile({ name: d.name || admin.name || '', email: d.email || admin.email || '' });
      })
      .catch(() => setProfile({ name: admin.name || '', email: admin.email || '' }))
      .finally(() => setLoading(false));
  }, [admin?.id, admin?.name, admin?.email]);

  const handleProfileSave = () => {
    if (!admin?.id) return;
    setSaving(true);
    setMessage({ type: '', text: '' });
    api.put('/api/admin/profile', { id: admin.id, name: profile.name })
      .then((res) => {
        const updated = res.data.data;
        if (updated) setStoredAdmin({ ...admin, name: updated.name, email: updated.email });
        setMessage({ type: 'success', text: 'Profile updated.' });
      })
      .catch((err) => setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to update profile' }))
      .finally(() => setSaving(false));
  };

  const handlePasswordSave = () => {
    if (password.new !== password.confirm) {
      setMessage({ type: 'error', text: 'New password and confirm do not match.' });
      return;
    }
    if (password.new.length < 4) {
      setMessage({ type: 'error', text: 'Password must be at least 4 characters.' });
      return;
    }
    setSaving(true);
    setMessage({ type: '', text: '' });
    api.put('/api/admin/profile', { id: admin.id, password: password.new })
      .then(() => {
        setMessage({ type: 'success', text: 'Password updated.' });
        setPassword({ current: '', new: '', confirm: '' });
      })
      .catch((err) => setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to update password' }))
      .finally(() => setSaving(false));
  };

  const handleAppSettingsSave = () => {
    setMessage({ type: 'success', text: 'App settings saved (demo).' });
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress sx={{ backgroundColor: '#1a1a1a' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Typography variant="h4" sx={{ color: '#ffffff', fontWeight: 700, mb: 3 }}>
        Settings
      </Typography>

      {message.text && (
        <Alert
          severity={message.type === 'success' ? 'success' : 'error'}
          onClose={() => setMessage({ type: '', text: '' })}
          sx={{ mb: 2 }}
        >
          {message.text}
        </Alert>
      )}

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: '#333', mb: 3 }}>
        <Tab label="Profile" icon={<Person />} iconPosition="start" sx={{ color: '#fff' }} />
        <Tab label="Password" icon={<Lock />} iconPosition="start" sx={{ color: '#fff' }} />
        <Tab label="App settings" icon={<SettingsIcon />} iconPosition="start" sx={{ color: '#fff' }} />
      </Tabs>

      {tab === 0 && (
        <Paper sx={{ backgroundColor: '#1a1a1a', border: '1px solid #333', p: 3, maxWidth: 480 }}>
          <Typography variant="h6" sx={{ color: '#fff', mb: 2 }}>Profile</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Name"
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                sx={textFieldSx}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Email" value={profile.email} disabled sx={textFieldSx} />
              <Typography variant="caption" sx={{ color: '#999', mt: 0.5 }}>Email cannot be changed.</Typography>
            </Grid>
            <Grid item xs={12}>
              <Button variant="contained" onClick={handleProfileSave} disabled={saving} sx={{ bgcolor: '#2196f3', '&:hover': { bgcolor: '#1976d2' } }}>
                {saving ? 'Saving…' : 'Save profile'}
              </Button>
            </Grid>
          </Grid>
        </Paper>
      )}

      {tab === 1 && (
        <Paper sx={{ backgroundColor: '#1a1a1a', border: '1px solid #333', p: 3, maxWidth: 480 }}>
          <Typography variant="h6" sx={{ color: '#fff', mb: 2 }}>Change password</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="password"
                label="New password"
                value={password.new}
                onChange={(e) => setPassword((p) => ({ ...p, new: e.target.value }))}
                sx={textFieldSx}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="password"
                label="Confirm new password"
                value={password.confirm}
                onChange={(e) => setPassword((p) => ({ ...p, confirm: e.target.value }))}
                sx={textFieldSx}
              />
            </Grid>
            <Grid item xs={12}>
              <Button variant="contained" onClick={handlePasswordSave} disabled={saving} sx={{ bgcolor: '#2196f3', '&:hover': { bgcolor: '#1976d2' } }}>
                {saving ? 'Updating…' : 'Update password'}
              </Button>
            </Grid>
          </Grid>
        </Paper>
      )}

      {tab === 2 && (
        <Paper sx={{ backgroundColor: '#1a1a1a', border: '1px solid #333', p: 3, maxWidth: 480 }}>
          <Typography variant="h6" sx={{ color: '#fff', mb: 2 }}>App settings</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Site name"
                value={appSettings.siteName}
                onChange={(e) => setAppSettings((s) => ({ ...s, siteName: e.target.value }))}
                sx={textFieldSx}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Support email"
                type="email"
                value={appSettings.supportEmail}
                onChange={(e) => setAppSettings((s) => ({ ...s, supportEmail: e.target.value }))}
                sx={textFieldSx}
              />
            </Grid>
            <Grid item xs={12}>
              <Button variant="contained" onClick={handleAppSettingsSave} sx={{ bgcolor: '#2196f3', '&:hover': { bgcolor: '#1976d2' } }}>
                Save app settings
              </Button>
            </Grid>
          </Grid>
        </Paper>
      )}
    </Box>
  );
};

export default Settings;
