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
} from '@mui/material';
import { Payment, Star, Chat, ArrowBack, CheckCircle, Cancel, Download } from '@mui/icons-material';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { getStoredUser } from '../api/axios';
import PaymentGatewayDialog from '../components/PaymentGatewayDialog';
import { theme } from './theme';
import { pageVariants, pageTransition, staggerContainer, staggerItem, primaryButtonSx, outlineButtonSx } from './animations';

const steps = ['Pending', 'Packing', 'Transit', 'Delivered'];

const BookingDetail = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paySuccess, setPaySuccess] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);
  const [codConfirmed, setCodConfirmed] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [reviewSent, setReviewSent] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState(null);
  const user = getStoredUser();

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

  const fetchPaymentStatus = async () => {
    if (!id) return;
    try {
      const res = await api.get('/api/packmate/payments', { params: { booking_id: id } });
      const list = res.data.data || [];
      const successfulPayment = list.find(p => p.status === 'success' || p.status === 'completed' || p.status === 'cod');
      setPaymentDone(!!successfulPayment);
      if (successfulPayment) setPaymentDetails(successfulPayment);
      if (list.some(p => p.status === 'cod')) setCodConfirmed(true);
    } catch (_) {}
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
    if (id && !loading && booking) fetchPaymentStatus();
  }, [id, loading, booking]);

  useEffect(() => {
    if (id) {
      fetchMessages();
      const t = setInterval(fetchMessages, 5000);
      return () => clearInterval(t);
    }
  }, [id]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !user) return;
    try {
      await api.post('/api/packmate/chat', {
        booking_id: parseInt(id, 10),
        sender_type: 'user',
        sender_id: user.id,
        message: newMessage.trim(),
      });
      setNewMessage('');
      fetchMessages();
    } catch (err) {
      setError(err.response?.data?.error || 'Send failed');
    }
  };

  const handlePaymentSubmit = async ({ booking_id, amount, payment_method, txn_id }) => {
    try {
      await api.post('/api/packmate/payments', {
        booking_id,
        amount,
        payment_method: payment_method || 'card',
        txn_id,
      });
      await fetchPaymentStatus();
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.error || 'Payment failed. Please try again.';
      setError(msg);
      return { success: false, error: msg };
    }
  };

  const handlePaymentDialogClose = (success, method) => {
    setPaymentDialogOpen(false);
    if (success) {
      fetchPaymentStatus();
      if (method === 'cod') {
        setCodConfirmed(true);
      } else {
        setPaySuccess(true);
        setPaymentDone(true);
      }
    }
  };

  const handleReview = async () => {
    if (!user || !booking) return;
    try {
      await api.post('/api/packmate/reviews', {
        user_id: user.id,
        company_id: booking.company_id,
        booking_id: booking.id,
        rating: reviewRating,
        review_text: reviewText,
      });
      setReviewSent(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Review failed');
    }
  };

  const downloadReceipt = () => {
    try {
      if (!booking || !paymentDetails) {
        console.error("Missing booking or payment details", { booking, paymentDetails });
        return;
      }

      const doc = new jsPDF();
      const pColor = [16, 185, 129];
      
      // Header
      doc.setFillColor(30, 41, 59);
      doc.rect(0, 0, 210, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.text('PackMate', 20, 25);
      doc.setFontSize(10);
      doc.text('Your Trusted Packing & Moving Partner', 20, 32);
      
      // Receipt Info
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(18);
      doc.text('PAYMENT RECEIPT', 140, 60);
      
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`Receipt Date: ${new Date().toLocaleDateString()}`, 140, 68);
      doc.text(`Booking Number: #${booking.id}`, 140, 73);
      if (paymentDetails.transaction_id) {
        doc.text(`Transaction ID: ${paymentDetails.transaction_id}`, 140, 78);
      }

      // Customer & Company Details
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(12);
      doc.text('CUSTOMER DETAILS:', 20, 60);
      doc.setFontSize(10);
      doc.text(`Name: ${user?.name || 'Customer'}`, 20, 68);
      doc.text(`Email: ${user?.email || '-'}`, 20, 73);

      doc.setFontSize(12);
      doc.text('SERVICE PROVIDER:', 20, 95);
      doc.setFontSize(10);
      doc.text(`Company: ${booking.company_name}`, 20, 103);
      doc.text(`From: ${booking.from_location}`, 20, 108);
      doc.text(`To: ${booking.to_location}`, 20, 113);

      // Table
      const tableData = [
        ['Service Description', 'Details', 'Cost'],
        ['Packing & Moving Service', `${booking.truck_type} Truck · ${booking.distance_km} KM`, `INR ${booking.estimated_cost}`],
        ['Booking Status', booking.status, '-'],
        ['Payment Method', (paymentDetails.payment_method || 'Card').toUpperCase(), '-'],
      ];

      autoTable(doc, {
        startY: 125,
        head: [tableData[0]],
        body: tableData.slice(1),
        theme: 'striped',
        headStyles: { fillColor: pColor, textColor: 255 },
      });

      // Total
      const finalY = (doc).lastAutoTable.finalY + 10;
      doc.setFontSize(14);
      doc.setTextColor(16, 185, 129);
      doc.text(`TOTAL PAID: INR ${booking.estimated_cost}`, 140, finalY);

      // Footer
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text('This is a computer-generated receipt and does not require a signature.', 105, 280, { align: 'center' });
      doc.text('Thank you for choosing PackMate!', 105, 285, { align: 'center' });

      doc.save(`PackMate_Receipt_${booking.id}.pdf`);
    } catch (err) {
      console.error("PDF Export Error:", err);
      alert("Could not generate PDF. Please check console for details.");
    }
  };

  const handleCancelBooking = async () => {
    if (!user || !booking || booking.status !== 'Pending') return;
    if (!window.confirm('Are you sure you want to cancel this booking? This cannot be undone.')) return;
    setCancelling(true);
    setError('');
    try {
      await api.put(`/api/packmate/bookings/${booking.id}/cancel`, { user_id: user.id });
      setBooking((prev) => (prev ? { ...prev, status: 'Cancelled' } : null));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to cancel booking');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
        <CircularProgress sx={{ color: theme.primary }} />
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
  const isDelivered = booking.status === 'Delivered';
  const isCancelled = booking.status === 'Cancelled';
  const canCancel = booking.status === 'Pending';

  const sectionSx = {
    p: { xs: 2.5, sm: 3 },
    mb: 2,
    borderRadius: 3,
    border: `1px solid ${theme.border}`,
    bgcolor: theme.background,
  };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
      <Box sx={{ maxWidth: 720, mx: 'auto' }}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <Button
            component={Link}
            to="/user/bookings"
            startIcon={<ArrowBack />}
            size="small"
            sx={{ mb: 2, color: theme.textSecondary, ...outlineButtonSx, border: 'none', '&:hover': { border: '1px solid' } }}
          >
            My bookings
          </Button>
          <Typography variant="h4" fontWeight="bold" sx={{ color: theme.text, letterSpacing: '-0.02em', mb: 0.5 }}>
            Booking #{booking.id}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Company: {booking.company_name}
          </Typography>
        </motion.div>

        {error && (
          <Alert severity="error" onClose={() => setError('')} sx={{ mt: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <Box component={motion.div} variants={staggerContainer} initial="initial" animate="animate">
          <motion.div variants={staggerItem}>
            <Paper elevation={0} sx={sectionSx}>
              <Typography variant="h6" fontWeight="600" color={theme.text} gutterBottom>
                Live status
              </Typography>
              {isCancelled ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>This booking has been cancelled.</Alert>
              ) : (
                <>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Packing → Transit → Delivered
                  </Typography>
                  <Stepper activeStep={activeStep >= 0 ? activeStep : 0} alternativeLabel>
                    {steps.map((label) => (
                      <Step key={label}>
                        <StepLabel>{label}</StepLabel>
                      </Step>
                    ))}
                  </Stepper>
                </>
              )}
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2">From: {booking.from_address} ({booking.from_location})</Typography>
                <Typography variant="body2">To: {booking.to_address} ({booking.to_location})</Typography>
                <Typography variant="body2">Distance: {booking.distance_km} km · Truck: {booking.truck_type} · Est. cost: ₹{booking.estimated_cost}</Typography>
              </Box>
            </Paper>
          </motion.div>

          <motion.div variants={staggerItem}>
            <Paper elevation={0} sx={sectionSx}>
              <Typography variant="h6" fontWeight="600" color={theme.text} gutterBottom>
                <Chat fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5 }} /> Chat
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                Message the company about this booking.
              </Typography>
              <List dense sx={{ maxHeight: 220, overflow: 'auto', borderRadius: 1, bgcolor: theme.backgroundAlt, mb: 1.5 }}>
                {messages.map((m) => (
                  <ListItem key={m.id}>
                    <ListItemText primary={m.message} secondary={`${m.sender_type} · ${new Date(m.created_at).toLocaleString()}`} />
                  </ListItem>
                ))}
              </List>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField size="small" fullWidth value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type message…" onKeyDown={(e) => e.key === 'Enter' && sendMessage()} />
                <Button variant="contained" onClick={sendMessage} sx={primaryButtonSx}>Send</Button>
              </Box>
            </Paper>
          </motion.div>

          <motion.div variants={staggerItem}>
            <Paper elevation={0} sx={sectionSx}>
              <Typography variant="h6" fontWeight="600" color={theme.text} gutterBottom>
                <Payment fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5 }} /> Payment
              </Typography>
              {isCancelled ? (
                <Typography variant="body2" color="text.secondary">
                  This booking was cancelled. No payment is required.
                </Typography>
              ) : codConfirmed ? (
                <Box sx={{ textAlign: 'center', py: 2 }}>
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  >
                    <CheckCircle sx={{ fontSize: 64, color: '#0ea5e9', mb: 1 }} />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <Typography variant="h6" fontWeight="700" color={theme.text} gutterBottom>Order Confirmed</Typography>
                    <Typography variant="body2" color="text.secondary">Pay ₹{booking.estimated_cost} when your order is delivered.</Typography>
                  </motion.div>
                  {canCancel && (
                    <Button variant="outlined" color="error" startIcon={<Cancel />} onClick={handleCancelBooking} disabled={cancelling} sx={{ mt: 2 }}>
                      {cancelling ? 'Cancelling…' : 'Cancel booking'}
                    </Button>
                  )}
                </Box>
              ) : paySuccess || paymentDone ? (
                <Box sx={{ textAlign: 'center', py: 2, position: 'relative' }}>
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  >
                    <CheckCircle sx={{ fontSize: 64, color: '#059669', mb: 1 }} />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <Typography variant="h6" fontWeight="700" color={theme.text} gutterBottom>Payment Successful</Typography>
                    <Typography variant="body2" color="text.secondary">Your payment of ₹{booking.estimated_cost} was completed successfully.</Typography>
                  </motion.div>
                  <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', mt: 2 }}>
                    <Button variant="contained" startIcon={<Download />} onClick={downloadReceipt} sx={{ ...primaryButtonSx, bgcolor: '#059669', '&:hover': { bgcolor: '#047857' } }}>
                      Receipt
                    </Button>
                    {canCancel && (
                      <Button variant="outlined" color="error" startIcon={<Cancel />} onClick={handleCancelBooking} disabled={cancelling}>
                        Cancel
                      </Button>
                    )}
                  </Box>
                  {paySuccess && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: [0, 1.2, 1], opacity: [0, 1, 1] }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      style={{
                        position: 'absolute',
                        top: -20,
                        left: 0,
                        right: 0,
                        textAlign: 'center',
                        pointerEvents: 'none',
                        zIndex: 10
                      }}
                    >
                      <Typography 
                        variant="h1" 
                        sx={{ 
                          fontSize: '5rem', 
                          fontWeight: 900, 
                          color: 'rgba(16, 185, 129, 0.1)',
                          textTransform: 'uppercase',
                          letterSpacing: 20
                        }}
                      >
                        PAID
                      </Typography>
                    </motion.div>
                  )}
                </Box>
              ) : (
                <>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Pay securely using UPI or Card, or choose Cash on Delivery.
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
                    {booking.estimated_cost > 0 ? (
                      <Button variant="contained" onClick={() => setPaymentDialogOpen(true)} sx={primaryButtonSx}>
                        Pay ₹{booking.estimated_cost} or COD
                      </Button>
                    ) : (
                      <Typography variant="body2" color="error.main" fontWeight="600">
                        Awaiting final cost estimation from the company.
                      </Typography>
                    )}
                    {canCancel && (
                      <Button
                        variant="outlined"
                        color="error"
                        size="medium"
                        startIcon={<Cancel />}
                        onClick={handleCancelBooking}
                        disabled={cancelling}
                      >
                        {cancelling ? 'Cancelling…' : 'Cancel booking'}
                      </Button>
                    )}
                  </Box>
                </>
              )}
            </Paper>
          </motion.div>

          <PaymentGatewayDialog
            open={paymentDialogOpen}
            onClose={handlePaymentDialogClose}
            amount={booking.estimated_cost || 0}
            merchantName="PackMate"
            bookingId={booking.id}
            onPay={handlePaymentSubmit}
          />

          {isDelivered && (
            <motion.div variants={staggerItem}>
              <Paper elevation={0} sx={sectionSx}>
                <Typography variant="h6" fontWeight="600" color={theme.text} gutterBottom>
                  <Star fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5 }} /> Feedback
                </Typography>
                {reviewSent ? (
                  <Alert severity="success">Thank you! Your review has been submitted.</Alert>
                ) : (
                  <>
                    <Typography variant="body2" sx={{ mb: 1 }}>Rating:</Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, mb: 2 }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Button key={n} size="small" variant={reviewRating === n ? 'contained' : 'outlined'} onClick={() => setReviewRating(n)} sx={reviewRating === n ? primaryButtonSx : outlineButtonSx}>{n}</Button>
                      ))}
                    </Box>
                    <TextField fullWidth multiline rows={2} label="Review" value={reviewText} onChange={(e) => setReviewText(e.target.value)} sx={{ mb: 2 }} />
                    <Button variant="contained" onClick={handleReview} sx={primaryButtonSx}>Submit review</Button>
                  </>
                )}
              </Paper>
            </motion.div>
          )}
        </Box>
      </Box>
    </motion.div>
  );
};

export default BookingDetail;
