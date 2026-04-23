import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  Stepper,
  Step,
  StepLabel,
  TextField,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { Chat, ArrowBack } from '@mui/icons-material';
import api from '../api/axios';
import { getStoredCompany } from '../api/axios';
import { companyTheme } from './companyTheme';

const steps = ['Pending', 'Packing', 'Transit', 'Delivered'];

const CompanyBookingDetail = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusUpdating, setStatusUpdating] = useState(false);
  const company = getStoredCompany();

  const fetchBooking = async () => {
    try {
      const res = await api.get(`/api/packmate/bookings/${id}`);
      setBooking(res.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Booking not found');
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await api.get('/api/packmate/chat', { params: { booking_id: id } });
      setMessages(res.data.data || []);
    } catch (_) {}
  };

  useEffect(() => {
    fetchBooking();
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchMessages();
      const t = setInterval(fetchMessages, 5000);
      return () => clearInterval(t);
    }
  }, [id]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !company) return;
    try {
      await api.post('/api/packmate/chat', {
        booking_id: parseInt(id, 10),
        sender_type: 'company',
        sender_id: company.id,
        message: newMessage.trim(),
      });
      setNewMessage('');
      fetchMessages();
    } catch (err) {
      setError(err.response?.data?.error || 'Send failed');
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!booking) return;
    setStatusUpdating(true);
    try {
      await api.put(`/api/packmate/bookings/${id}/status`, { status: newStatus });
      setBooking((prev) => (prev ? { ...prev, status: newStatus } : null));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update status');
    } finally {
      setStatusUpdating(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
        <CircularProgress sx={{ color: companyTheme.primary }} />
      </Box>
    );
  }
  if (error && !booking) {
    return (
      <Box>
        <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert>
      </Box>
    );
  }
  if (!booking) return null;

  const activeStep = steps.indexOf(booking.status);
  const paperSx = {
    p: 3,
    mb: 3,
    borderRadius: 2,
    border: `1px solid ${companyTheme.border}`,
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Button
          component={Link}
          to="/company/bookings"
          startIcon={<ArrowBack />}
          size="small"
          sx={{ color: companyTheme.textSecondary, mb: 1.5, '&:hover': { color: companyTheme.primary, bgcolor: companyTheme.primaryHover } }}
        >
          Bookings
        </Button>
        <Typography variant="h4" fontWeight="700" sx={{ color: companyTheme.text, letterSpacing: '-0.02em' }}>
          Booking #{booking.id}
        </Typography>
        <Typography variant="body2" sx={{ color: companyTheme.textSecondary, mt: 0.5 }}>
          Customer: {booking.user_name || '—'} {booking.user_email ? `(${booking.user_email})` : ''}
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={paperSx}>
        <Typography variant="h6" fontWeight="600" sx={{ color: companyTheme.text }} gutterBottom>Status</Typography>
        <FormControl size="small" sx={{ minWidth: 160 }} disabled={statusUpdating}>
          <InputLabel>Update status</InputLabel>
          <Select value={booking.status} label="Update status" onChange={(e) => handleStatusChange(e.target.value)} sx={{ borderRadius: 1.5 }}>
            {steps.map((s) => (
              <MenuItem key={s} value={s}>{s}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Stepper
          activeStep={activeStep >= 0 ? activeStep : 0}
          alternativeLabel
          sx={{
            mt: 2,
            '& .MuiStepIcon-root.Mui-completed': { color: companyTheme.primary },
            '& .MuiStepIcon-root.Mui-active': { color: companyTheme.primary },
            '& .MuiStepLabel-label.Mui-completed': { color: companyTheme.text },
            '& .MuiStepLabel-label.Mui-active': { color: companyTheme.primary, fontWeight: 600 },
          }}
        >
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        <Box sx={{ mt: 2 }}>
          <Typography variant="body2" sx={{ color: companyTheme.text }}>From: {booking.from_address} ({booking.from_location})</Typography>
          <Typography variant="body2" sx={{ color: companyTheme.text }}>To: {booking.to_address} ({booking.to_location})</Typography>
          <Typography variant="body2" sx={{ color: companyTheme.textSecondary }}>Distance: {booking.distance_km} km · Truck: {booking.truck_type} · Est. cost: ₹{booking.estimated_cost}</Typography>
        </Box>
      </Paper>



      <Paper sx={paperSx}>
        <Typography variant="h6" fontWeight="600" sx={{ color: companyTheme.text }} gutterBottom>
          <Chat fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5, color: companyTheme.primary }} /> Chat with customer
        </Typography>
        <Typography variant="body2" sx={{ color: companyTheme.textSecondary, mb: 1 }}>
          Reply to the customer about this booking.
        </Typography>
        <List dense sx={{ maxHeight: 280, overflow: 'auto', bgcolor: companyTheme.bgMain, borderRadius: 1.5, py: 0, border: `1px solid ${companyTheme.border}` }}>
          {messages.length === 0 ? (
            <ListItem>
              <ListItemText primary="No messages yet. Send one to start the conversation." primaryTypographyProps={{ variant: 'body2', sx: { color: companyTheme.textSecondary } }} />
            </ListItem>
          ) : (
            messages.map((m) => (
              <ListItem key={m.id} sx={{ flexDirection: 'column', alignItems: 'flex-start', borderBottom: `1px solid ${companyTheme.border}` }}>
                <ListItemText
                  primary={m.message}
                  secondary={`${m.sender_type} · ${new Date(m.created_at).toLocaleString()}`}
                  primaryTypographyProps={{ variant: 'body2', sx: { color: companyTheme.text } }}
                  secondaryTypographyProps={{ variant: 'caption', sx: { color: companyTheme.textSecondary } }}
                />
              </ListItem>
            ))
          )}
        </List>
        <Box sx={{ display: 'flex', gap: 1.5, mt: 1.5 }}>
          <TextField
            size="small"
            fullWidth
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5, bgcolor: companyTheme.bgCard } }}
          />
          <Button variant="contained" onClick={sendMessage} sx={{ bgcolor: companyTheme.primary, borderRadius: 1.5, '&:hover': { bgcolor: companyTheme.primaryDark } }}>
            Send
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default CompanyBookingDetail;
