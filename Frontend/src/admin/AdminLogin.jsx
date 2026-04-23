import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Paper, TextField, Button, Alert } from '@mui/material';
import axios from 'axios';
import { setStoredAdmin } from '../api/axios';
import { adminTheme } from './adminTheme';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:8081/api/auth/adminLogin', { email, password });
      if (res.data.admin) {
        setStoredAdmin(res.data.admin);
        navigate('/admin/dashboard');
      } else {
        setError('Invalid credentials');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: adminTheme.bgMain,
        p: 2,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 4,
          maxWidth: 400,
          borderRadius: 3,
          border: `1px solid ${adminTheme.border}`,
          boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
        }}
      >
        <Typography variant="h5" gutterBottom fontWeight="bold" color={adminTheme.text}>
          PackMate Admin
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Sign in to access the admin panel.
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            sx={{ mb: 2 }}
          />
          <Button
            fullWidth
            type="submit"
            variant="contained"
            disabled={loading}
            sx={{
              bgcolor: adminTheme.primary,
              '&:hover': { bgcolor: adminTheme.primaryDark },
            }}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Default: admin@packmate.com / admin123
        </Typography>
      </Paper>
    </Box>
  );
};

export default AdminLogin;
