import React, { useState } from 'react';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  useMediaQuery,
} from '@mui/material';
import {
  Dashboard,
  LocalShipping,
  RateReview,
  AttachMoney,
  Business,
  Logout,
  Menu as MenuIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { clearStoredCompany, getStoredCompany } from '../api/axios';
import { companyTheme } from './companyTheme';

const drawerWidth = 280;

const menuItems = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/company/dashboard' },
  { text: 'Bookings', icon: <LocalShipping />, path: '/company/bookings' },
  { text: 'Reviews', icon: <RateReview />, path: '/company/reviews' },
  { text: 'Earnings', icon: <AttachMoney />, path: '/company/earnings' },
  { text: 'Profile', icon: <Business />, path: '/company/profile' },
];

const CompanyLayout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery('(max-width:768px)');
  const company = getStoredCompany();

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const handleNavigation = (path) => {
    navigate(path);
    if (isMobile) setMobileOpen(false);
  };

  const handleLogout = () => {
    clearStoredCompany();
    navigate('/');
  };

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: companyTheme.bgCard }}>
      <Box sx={{ p: 2.5, borderBottom: `1px solid ${companyTheme.border}`, flexShrink: 0 }}>
        <Typography variant="h6" fontWeight="700" sx={{ color: companyTheme.primary, letterSpacing: '-0.02em' }}>
          PackMate
        </Typography>
        <Typography variant="caption" sx={{ color: companyTheme.textSecondary, display: 'block', mt: 0.25 }}>
          Company Portal
        </Typography>
        <Typography variant="body2" sx={{ color: companyTheme.text, fontWeight: 600, mt: 1 }}>
          {company?.name || 'Company'}
        </Typography>
      </Box>
      <Divider sx={{ borderColor: companyTheme.border }} />
      <Box sx={{ flexGrow: 1, py: 1, overflow: 'auto' }}>
        <List sx={{ px: 1 }}>
          {menuItems.map((item) => {
            const selected = location.pathname === item.path;
            return (
              <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  selected={selected}
                  onClick={() => handleNavigation(item.path)}
                  sx={{
                    borderRadius: 1.5,
                    minHeight: 48,
                    px: 2,
                    '&.Mui-selected': {
                      bgcolor: companyTheme.primaryLight,
                      color: companyTheme.primary,
                      '&:hover': { bgcolor: companyTheme.primaryHover },
                      '& .MuiListItemIcon-root': { color: companyTheme.primary },
                    },
                    '&:hover': { bgcolor: companyTheme.primaryHover },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40, color: selected ? companyTheme.primary : companyTheme.textSecondary }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText primary={item.text} primaryTypographyProps={{ fontSize: '0.9375rem', fontWeight: 500 }} />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>
      <Divider sx={{ borderColor: companyTheme.border }} />
      <List sx={{ px: 1, py: 1 }}>
        <ListItem disablePadding>
          <ListItemButton
            onClick={handleLogout}
            sx={{ borderRadius: 1.5, color: '#dc2626', '&:hover': { bgcolor: 'rgba(220, 38, 38, 0.08)' } }}
          >
            <ListItemIcon sx={{ minWidth: 40, color: '#dc2626' }}><Logout /></ListItemIcon>
            <ListItemText primary="Logout" primaryTypographyProps={{ fontWeight: 500 }} />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: companyTheme.bgMain }}>
      {/* Sidebar: 100vh on desktop; mobile uses temporary drawer */}
      <Box
        component="nav"
        sx={{
          width: { xs: 0, sm: drawerWidth },
          flexShrink: 0,
          position: { xs: 'fixed', sm: 'relative' },
          top: { xs: 56, sm: 0 },
          left: 0,
          height: { xs: 'calc(100vh - 56px)', sm: '100vh' },
          zIndex: 1100,
        }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              top: 56,
              height: 'calc(100vh - 56px)',
              borderRight: `1px solid ${companyTheme.border}`,
              bgcolor: companyTheme.bgCard,
              borderRadius: 0,
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              height: '100vh',
              top: 0,
              borderRight: `1px solid ${companyTheme.border}`,
              bgcolor: companyTheme.bgCard,
              borderRadius: 0,
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      {/* AppBar + main content */}
      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: companyTheme.bgCard,
            color: companyTheme.text,
            zIndex: (theme) => theme.zIndex.drawer + 1,
            borderBottom: `1px solid ${companyTheme.border}`,
          }}
        >
          <Toolbar sx={{ minHeight: { xs: 56, sm: 64 } }}>
            <IconButton color="inherit" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2, display: { sm: 'none' }, color: companyTheme.text }} aria-label="menu">
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontWeight: 600, color: companyTheme.text, fontSize: '1.125rem' }}>
              {menuItems.find((m) => m.path === location.pathname)?.text || 'Dashboard'}
            </Typography>
            <IconButton color="inherit" onClick={handleLogout} title="Logout" sx={{ color: companyTheme.textSecondary, mr: 0.5 }}>
              <Logout />
            </IconButton>
            <Avatar sx={{ width: 36, height: 36, bgcolor: companyTheme.primaryLight, color: companyTheme.primary }}>
              <Business sx={{ fontSize: 20 }} />
            </Avatar>
          </Toolbar>
        </AppBar>
        <Box
          component="main"
          sx={{
            flex: 1,
            p: { xs: 2, sm: 3 },
            overflow: 'auto',
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default CompanyLayout;
