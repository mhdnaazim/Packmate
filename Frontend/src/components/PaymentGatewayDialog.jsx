import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  TextField,
  Button,
  Tabs,
  Tab,
  InputAdornment,
  Divider,
  CircularProgress,
} from '@mui/material';
import { CreditCard, QrCode2, Lock, CheckCircle, LocalShipping } from '@mui/icons-material';
import { formatCreditCardNumber, formatCVC, formatExpirationDate, validateCardExpiry } from '../user/utils';

const PaymentGatewayDialog = ({ open, onClose, amount, merchantName = 'PackMate', onPay, bookingId }) => {
  const [tab, setTab] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [successType, setSuccessType] = useState('payment'); // 'payment' | 'cod'
  const [error, setError] = useState('');

  // UPI
  const [upiId, setUpiId] = useState('');

  // Card
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [nameOnCard, setNameOnCard] = useState('');
  const [cardFocused, setCardFocused] = useState('');
  const [expiryError, setExpiryError] = useState('');

  const CardPreview = () => (
    <Box sx={{ 
      mt: 1, mb: 3, p: 2, 
      borderRadius: 2, 
      background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
      color: 'white',
      minHeight: 160,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <Box sx={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box sx={{ width: 45, height: 30, borderRadius: 0.5, bgcolor: '#94a3b8', opacity: 0.8 }} />
        <Typography variant="h6" sx={{ fontStyle: 'italic', fontWeight: 'bold', opacity: 0.8 }}>VISA</Typography>
      </Box>
      <Typography variant="h6" sx={{ letterSpacing: 4, textAlign: 'center', my: 1, fontFamily: 'monospace' }}>
        {cardNumber || '•••• •••• •••• ••••'}
      </Typography>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Box>
          <Typography variant="caption" sx={{ display: 'block', opacity: 0.6, fontSize: '0.65rem', textTransform: 'uppercase' }}>Card Holder</Typography>
          <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>{nameOnCard || 'YOUR NAME'}</Typography>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Typography variant="caption" sx={{ display: 'block', opacity: 0.6, fontSize: '0.65rem', textTransform: 'uppercase' }}>Expires</Typography>
          <Typography variant="subtitle2">{expiry || 'MM/YY'}</Typography>
        </Box>
      </Box>
    </Box>
  );

  const getPaymentMethod = () => {
    if (tab === 0) return 'upi';
    if (tab === 1) return 'card';
    return 'cod';
  };

  const isCOD = tab === 2;

  const canPay = () => {
    if (isCOD) return true;
    if (tab === 0) return upiId.trim().length >= 5 && upiId.includes('@');
    if (tab === 1) {
      const expiryValid = validateCardExpiry(expiry).valid;
      return cardNumber.replace(/\s/g, '').length === 16 && expiryValid && cvv.length >= 3 && nameOnCard.trim();
    }
    return false;
  };

  const handleCardInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'number') setCardNumber(formatCreditCardNumber(value));
    else if (name === 'expiry') {
      setExpiry(formatExpirationDate(value));
      if (expiryError) setExpiryError('');
    }
    else if (name === 'cvc') setCvv(formatCVC(value));
    else if (name === 'name') setNameOnCard(value);
  };

  const handleCardInputFocus = (e) => {
    setCardFocused(e.target.name || '');
  };

  const [txnId] = useState(() => 'PM' + Math.random().toString(36).substr(2, 9).toUpperCase());

  const handlePay = async () => {
    if (!onPay) return;
    
    if (Number(amount) <= 0) {
      alert("Payment amount must be greater than 0.");
      return;
    }

    if (tab === 1) {
      const expiryResult = validateCardExpiry(expiry);
      if (!expiryResult.valid) {
        setExpiryError(expiryResult.message);
        return;
      }
      setExpiryError('');
    }
    
    if (!canPay()) return;
    setProcessing(true);
    try {
      const result = await onPay({
        payment_method: getPaymentMethod(),
        booking_id: bookingId,
        amount,
        txn_id: txnId, // Include txn_id in the payload
      });
      
      if (result && result.success) {
        setSuccessType(isCOD ? 'cod' : 'payment');
        setSuccess(true);
      } else {
        setError(result?.error || 'Payment failed');
        setProcessing(false);
      }
    } catch (err) {
      setError('An unexpected error occurred');
      setProcessing(false);
    }
  };

  const handleClose = () => {
    if (success) onClose(true, successType);
    else onClose(false);
    setSuccess(false);
    setSuccessType('payment');
    setProcessing(false);
    setTab(0);
    setUpiId('');
    setCardNumber('');
    setExpiry('');
    setCvv('');
    setNameOnCard('');
    setCardFocused('');
    setExpiryError('');
  };

  if (success) {
    const isCOD = successType === 'cod';
    return (
      <Dialog open={open} onClose={() => handleClose()} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 4, overflow: 'hidden' } }}>
        <DialogContent sx={{ textAlign: 'center', py: 5, px: 4 }}>
          <Box sx={{ 
            width: 80, 
            height: 80, 
            borderRadius: '50%', 
            bgcolor: isCOD ? '#e0f2fe' : '#ecfdf5', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            mx: 'auto',
            mb: 3,
            color: isCOD ? '#0ea5e9' : '#10b981'
          }}>
            <CheckCircle sx={{ fontSize: 48 }} />
          </Box>
          <Typography variant="h5" fontWeight="800" color="#0f172a" gutterBottom>
            {isCOD ? 'Order Confirmed' : 'Payment Successful'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            {isCOD
              ? 'Your booking is confirmed. Please pay the driver on delivery.'
              : 'Your transaction was successful. A confirmation email has been sent.'}
          </Typography>
          
          <Box sx={{ bgcolor: '#f8fafc', p: 2, borderRadius: 2, mb: 4, border: '1px dashed #e2e8f0' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="caption" color="text.secondary">Amount Paid</Typography>
              <Typography variant="subtitle2" fontWeight="700">₹{Number(amount).toLocaleString()}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="caption" color="text.secondary">Payment Method</Typography>
              <Typography variant="subtitle2" fontWeight="700" sx={{ textTransform: 'uppercase' }}>{getPaymentMethod()}</Typography>
            </Box>
            {!isCOD && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption" color="text.secondary">Transaction ID</Typography>
                <Typography variant="subtitle2" fontWeight="700" sx={{ fontFamily: 'monospace' }}>{txnId}</Typography>
              </Box>
            )}
          </Box>

          <Button 
            variant="contained" 
            onClick={handleClose} 
            fullWidth 
            sx={{ 
              py: 1.5,
              borderRadius: 2, 
              bgcolor: isCOD ? '#0ea5e9' : '#10b981', 
              '&:hover': { bgcolor: isCOD ? '#0284c7' : '#059669' },
              boxShadow: `0 4px 12px ${isCOD ? 'rgba(14, 165, 233, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`
            }}
          >
            Done
          </Button>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3, overflow: 'hidden' } }}>
      <Box sx={{ bgcolor: '#1e293b', color: '#fff', px: 3, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h6" fontWeight="bold">{merchantName}</Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>Secure payment</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Lock sx={{ fontSize: 18 }} />
          <Typography variant="caption">Secured by SSL</Typography>
        </Box>
      </Box>
      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ px: 3, pt: 2, pb: 1, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
          <Typography variant="body2" color="text.secondary">Amount to pay</Typography>
          <Typography variant="h4" fontWeight="bold" color="#0f172a">₹{Number(amount).toLocaleString()}</Typography>
        </Box>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="fullWidth" sx={{ borderBottom: '1px solid #e2e8f0', '& .MuiTab-root': { textTransform: 'none', fontWeight: 600 } }}>
          <Tab icon={<QrCode2 fontSize="small" />} iconPosition="start" label="UPI" />
          <Tab icon={<CreditCard fontSize="small" />} iconPosition="start" label="Card" />
          <Tab icon={<LocalShipping fontSize="small" />} iconPosition="start" label="Cash on Delivery" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {tab === 0 && (
            <Box>
              <TextField
                fullWidth
                label="UPI ID"
                placeholder="yourname@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                size="small"
                sx={{ mb: 2 }}
                InputProps={{ startAdornment: <InputAdornment position="start"><QrCode2 fontSize="small" color="action" /></InputAdornment> }}
              />
              <Typography variant="caption" color="text.secondary">You will be redirected to your UPI app to complete the payment.</Typography>
            </Box>
          )}

          {tab === 1 && (
            <Box>
              <CardPreview />
              <Typography variant="subtitle2" fontWeight="700" color="#0f172a" sx={{ mb: 2 }}>
                Enter your card details
              </Typography>
              <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  fullWidth
                  name="number"
                  label="Card number"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={handleCardInputChange}
                  onFocus={handleCardInputFocus}
                  size="small"
                  inputProps={{ maxLength: 19 }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }}
                />
                <TextField
                  fullWidth
                  name="name"
                  label="Name on card"
                  placeholder="John Doe"
                  value={nameOnCard}
                  onChange={handleCardInputChange}
                  onFocus={handleCardInputFocus}
                  size="small"
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }}
                />
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField
                    name="expiry"
                    label="Valid thru (MM/YY)"
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={handleCardInputChange}
                    onFocus={handleCardInputFocus}
                    onBlur={() => expiry.length === 5 && setExpiryError(validateCardExpiry(expiry).valid ? '' : validateCardExpiry(expiry).message)}
                    size="small"
                    inputProps={{ maxLength: 5 }}
                    sx={{ flex: 1, minWidth: 120, '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }}
                    error={!!expiryError}
                    helperText={expiryError}
                  />
                  <TextField
                    name="cvc"
                    label="CVC"
                    placeholder="123"
                    value={cvv}
                    onChange={handleCardInputChange}
                    onFocus={handleCardInputFocus}
                    size="small"
                    type="password"
                    inputProps={{ maxLength: 4 }}
                    sx={{ width: 100, '& .MuiOutlinedInput-root': { borderRadius: 1.5 } }}
                  />
                </Box>
              </Box>

              {error && (
                <Typography variant="body2" color="error" sx={{ mt: 2, textAlign: 'center', fontWeight: 'bold' }}>
                  {error}
                </Typography>
              )}

              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
                Your card details are encrypted securely using 256-bit SSL.
              </Typography>
            </Box>
          )}

          {tab === 2 && (
            <Box sx={{ py: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, p: 2, bgcolor: '#f0f9ff', borderRadius: 2, border: '1px solid #bae6fd' }}>
                <LocalShipping sx={{ color: '#0ea5e9', fontSize: 28 }} />
                <Box>
                  <Typography variant="subtitle2" fontWeight="700" color="#0369a1">Cash on Delivery</Typography>
                  <Typography variant="caption" color="#0369a1">Pay ₹{Number(amount).toLocaleString()} on arrival</Typography>
                </Box>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Choose this option if you prefer to pay when your items are safely packed or delivered.
              </Typography>
              <Typography variant="caption" color="text.secondary">
                * Note: A valid phone number is required for COD orders.
              </Typography>
            </Box>
          )}

          <Divider sx={{ my: 3 }} />
          <Button
            variant="contained"
            fullWidth
            size="large"
            onClick={handlePay}
            disabled={!canPay() || processing}
            sx={{ py: 1.5, bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}
          >
            {processing ? <CircularProgress size={24} color="inherit" /> : isCOD ? `Confirm order (Pay ₹${Number(amount).toLocaleString()} on delivery)` : `Pay ₹${Number(amount).toLocaleString()}`}
          </Button>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 2 }}>
            This is a demo payment. No real charge will be made.
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentGatewayDialog;
