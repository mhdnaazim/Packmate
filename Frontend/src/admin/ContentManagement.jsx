import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Tabs,
  Tab,
  Alert,
} from '@mui/material';
import { ContentCopy, Save, Info } from '@mui/icons-material';

const textFieldSx = {
  '& .MuiOutlinedInput-root': {
    color: '#fff',
    '& fieldset': { borderColor: '#e2e8f0' },
    '&:hover fieldset': { borderColor: '#555' },
    '&.Mui-focused fieldset': { borderColor: '#10b981' },
  },
  '& .MuiInputLabel-root': { color: '#64748b' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#10b981' },
};

const ContentManagement = () => {
  const [tab, setTab] = useState(0);
  const [message, setMessage] = useState('');
  const [content, setContent] = useState({
    heroTitle: 'Your Smart Move Starts Here',
    heroSubtitle: 'Experience seamless relocation with AI-powered cost estimation and verified movers.',
    supportEmail: 'support@packmate.com',
    footerText: '© PackMate. All rights reserved.',
  });

  const handleSave = () => {
    setMessage('Content saved (demo). In production this would update the database.');
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Typography variant="h4" sx={{ color: '#ffffff', fontWeight: 700, mb: 3 }}>
        Content
      </Typography>

      {message && (
        <Alert severity="info" onClose={() => setMessage('')} sx={{ mb: 2 }}>
          {message}
        </Alert>
      )}

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: '#e2e8f0', mb: 3 }}>
        <Tab label="Home / Hero" icon={<ContentCopy />} iconPosition="start" sx={{ color: '#fff' }} />
        <Tab label="General" icon={<Info />} iconPosition="start" sx={{ color: '#fff' }} />
      </Tabs>

      {tab === 0 && (
        <Paper sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', p: 3, maxWidth: 640 }}>
          <Typography variant="h6" sx={{ color: '#fff', mb: 2 }}>Hero section (landing page)</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Hero title"
                value={content.heroTitle}
                onChange={(e) => setContent((c) => ({ ...c, heroTitle: e.target.value }))}
                sx={textFieldSx}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Hero subtitle"
                multiline
                rows={2}
                value={content.heroSubtitle}
                onChange={(e) => setContent((c) => ({ ...c, heroSubtitle: e.target.value }))}
                sx={textFieldSx}
              />
            </Grid>
            <Grid item xs={12}>
              <Button variant="contained" startIcon={<Save />} onClick={handleSave} sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}>
                Save
              </Button>
            </Grid>
          </Grid>
        </Paper>
      )}

      {tab === 1 && (
        <Paper sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', p: 3, maxWidth: 640 }}>
          <Typography variant="h6" sx={{ color: '#fff', mb: 2 }}>General content</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Support email"
                type="email"
                value={content.supportEmail}
                onChange={(e) => setContent((c) => ({ ...c, supportEmail: e.target.value }))}
                sx={textFieldSx}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Footer text"
                value={content.footerText}
                onChange={(e) => setContent((c) => ({ ...c, footerText: e.target.value }))}
                sx={textFieldSx}
              />
            </Grid>
            <Grid item xs={12}>
              <Button variant="contained" startIcon={<Save />} onClick={handleSave} sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}>
                Save
              </Button>
            </Grid>
          </Grid>
        </Paper>
      )}
    </Box>
  );
};

export default ContentManagement;
