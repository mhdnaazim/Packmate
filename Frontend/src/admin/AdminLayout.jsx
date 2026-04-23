import React, { useState, useEffect } from 'react';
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
  Menu,
  MenuItem,
  Badge,
  Tooltip,
  useMediaQuery,
} from '@mui/material';
import {
  Dashboard,
  People,
  Business,
  LocalShipping,
  Payments,
  Analytics,
  RateReview,
  Menu as MenuIcon,
  Notifications,
  AccountCircle,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { clearStoredAdmin } from '../api/axios';
import api from '../api/axios';
import { adminTheme } from './adminTheme';

const NOTIFICATION_POLL_INTERVAL_MS = 60000;

const drawerWidth = 280;

const menuItems = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/admin/dashboard' },
  { text: 'Users Management', icon: <People />, path: '/admin/users' },
  { text: 'Companies', icon: <Business />, path: '/admin/companies' },
  { text: 'Bookings', icon: <LocalShipping />, path: '/admin/bookings' },
  { text: 'Reports', icon: <Payments />, path: '/admin/payments' },
  { text: 'Analytics', icon: <Analytics />, path: '/admin/analytics' },
  { text: 'Reviews', icon: <RateReview />, path: '/admin/reviews' },
];

const defaultNotifications = { newUsers: 0, newCompanies: 0, newBookings: 0, newPayments: 0, newReviews: 0 };

const AdminLayout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [notifications, setNotifications] = useState(defaultNotifications);
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery('(max-width:768px)');

  const fetchNotifications = () => {
    api.get('/api/admin/notifications')
      .then((res) => setNotifications(res.data.data || defaultNotifications))
      .catch(() => setNotifications(defaultNotifications));
  };

  useEffect(() => {
    fetchNotifications();
    const t = setInterval(fetchNotifications, NOTIFICATION_POLL_INTERVAL_MS);
    return () => clearInterval(t);
  }, []);

  const totalNotificationCount =
    (notifications.newUsers || 0) +
    (notifications.newCompanies || 0) +
    (notifications.newBookings || 0) +
    (notifications.newPayments || 0) +
    (notifications.newReviews || 0);

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const handleProfileMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleProfileMenuClose = () => setAnchorEl(null);

  const handleNotificationOpen = (event) => setNotificationAnchor(event.currentTarget);
  const handleNotificationClose = () => setNotificationAnchor(null);
  const handleNotificationNav = (path) => {
    handleNotificationClose();
    navigate(path);
  };

  const handleNavigation = (path) => {
    navigate(path);
    if (isMobile) setMobileOpen(false);
  };

  const handleLogout = () => {
    handleProfileMenuClose();
    clearStoredAdmin();
    navigate('/');
  };

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: adminTheme.bgCard }}>
      <Box sx={{ p: 2.5, borderBottom: `1px solid ${adminTheme.border}`, flexShrink: 0 }}>
        <Typography variant="h6" noWrap component="div" sx={{ color: adminTheme.primary, fontWeight: 700 }}>
          PackMate Admin
        </Typography>
        <Typography variant="caption" sx={{ color: adminTheme.textSecondary }}>
          Admin Panel
        </Typography>
      </Box>
      <Divider sx={{ borderColor: adminTheme.border }} />
      <Box sx={{ flexGrow: 1, py: 1, overflow: 'auto' }}>
        <List sx={{ px: 1 }}>
          {menuItems.map((item) => {
            const selected = location.pathname === item.path;
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => handleNavigation(item.path)}
                  selected={selected}
                  sx={{
                    borderRadius: 1.5,
                    minHeight: 48,
                    px: 2,
                    '&.Mui-selected': {
                      backgroundColor: adminTheme.primaryLight,
                      color: adminTheme.primary,
                      '&:hover': { backgroundColor: adminTheme.primaryHover },
                      '& .MuiListItemIcon-root': { color: adminTheme.primary },
                    },
                    '&:hover': {
                      backgroundColor: adminTheme.primaryHover,
                    },
                  }}
                >
                  <ListItemIcon sx={{ color: selected ? adminTheme.primary : adminTheme.textSecondary, minWidth: 40 }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    sx={{
                      '& .MuiListItemText-primary': { fontSize: '0.875rem', fontWeight: 500 },
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: adminTheme.bgMain,
        overflow: 'hidden',
      }}
    >
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 }, ...(isMobile && { width: 0 }) }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              height: '100vh',
              backgroundColor: adminTheme.bgCard,
              borderRight: `1px solid ${adminTheme.border}`,
              boxShadow: '2px 0 12px rgba(0,0,0,0.06)',
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              height: '100vh',
              backgroundColor: adminTheme.bgCard,
              borderRight: `1px solid ${adminTheme.border}`,
              position: 'relative',
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          backgroundColor: adminTheme.bgMain,
          minHeight: '100vh',
          width: { md: `calc(100% - ${drawerWidth}px)` },
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            width: '100%',
            backgroundColor: adminTheme.bgCard,
            color: adminTheme.text,
            zIndex: 1200,
            borderBottom: `1px solid ${adminTheme.border}`,
            flexShrink: 0,
          }}
        >
          <Toolbar>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, color: adminTheme.text, fontWeight: 600 }}>
              {menuItems.find((item) => item.path === location.pathname)?.text || 'Admin Dashboard'}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Tooltip title="Notifications">
                <IconButton color="inherit" onClick={handleNotificationOpen} sx={{ color: adminTheme.textSecondary }}>
                  <Badge badgeContent={totalNotificationCount || 0} color="error">
                    <Notifications />
                  </Badge>
                </IconButton>
              </Tooltip>
              <Menu
                anchorEl={notificationAnchor}
                open={Boolean(notificationAnchor)}
                onClose={handleNotificationClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                PaperProps={{
                  sx: {
                    minWidth: 280,
                    mt: 1.5,
                    backgroundColor: adminTheme.bgCard,
                    border: `1px solid ${adminTheme.border}`,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                  },
                }}
              >
                <Box sx={{ px: 2, py: 1.5, borderBottom: `1px solid ${adminTheme.border}` }}>
                  <Typography variant="subtitle2" sx={{ color: adminTheme.text, fontWeight: 600 }}>
                    New in last 24 hours
                  </Typography>
                </Box>
                {totalNotificationCount === 0 ? (
                  <MenuItem disabled sx={{ color: adminTheme.textSecondary }}>
                    No new activity
                  </MenuItem>
                ) : (
                  [
                    (notifications.newUsers || 0) > 0 && (
                      <MenuItem key="users" onClick={() => handleNotificationNav('/admin/users')} sx={{ py: 1.5 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}><People fontSize="small" sx={{ color: adminTheme.primary }} /></ListItemIcon>
                        <ListItemText primary={`${notifications.newUsers} new user${notifications.newUsers > 1 ? 's' : ''}`} primaryTypographyProps={{ fontSize: '0.875rem' }} />
                      </MenuItem>
                    ),
                    (notifications.newCompanies || 0) > 0 && (
                      <MenuItem key="companies" onClick={() => handleNotificationNav('/admin/companies')} sx={{ py: 1.5 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}><Business fontSize="small" sx={{ color: adminTheme.primary }} /></ListItemIcon>
                        <ListItemText primary={`${notifications.newCompanies} new compan${notifications.newCompanies > 1 ? 'ies' : 'y'}`} primaryTypographyProps={{ fontSize: '0.875rem' }} />
                      </MenuItem>
                    ),
                    (notifications.newBookings || 0) > 0 && (
                      <MenuItem key="bookings" onClick={() => handleNotificationNav('/admin/bookings')} sx={{ py: 1.5 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}><LocalShipping fontSize="small" sx={{ color: adminTheme.primary }} /></ListItemIcon>
                        <ListItemText primary={`${notifications.newBookings} new booking${notifications.newBookings > 1 ? 's' : ''}`} primaryTypographyProps={{ fontSize: '0.875rem' }} />
                      </MenuItem>
                    ),
                    (notifications.newPayments || 0) > 0 && (
                      <MenuItem key="payments" onClick={() => handleNotificationNav('/admin/payments')} sx={{ py: 1.5 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}><Payments fontSize="small" sx={{ color: adminTheme.primary }} /></ListItemIcon>
                        <ListItemText primary={`${notifications.newPayments} new payment${notifications.newPayments > 1 ? 's' : ''}`} primaryTypographyProps={{ fontSize: '0.875rem' }} />
                      </MenuItem>
                    ),
                    (notifications.newReviews || 0) > 0 && (
                      <MenuItem key="reviews" onClick={() => handleNotificationNav('/admin/reviews')} sx={{ py: 1.5 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}><RateReview fontSize="small" sx={{ color: adminTheme.primary }} /></ListItemIcon>
                        <ListItemText primary={`${notifications.newReviews} new review${notifications.newReviews > 1 ? 's' : ''}`} primaryTypographyProps={{ fontSize: '0.875rem' }} />
                      </MenuItem>
                    ),
                  ].filter(Boolean)
                )}
              </Menu>
              <Tooltip title="Account">
                <IconButton color="inherit" onClick={handleProfileMenuOpen} aria-label="account" sx={{ color: adminTheme.textSecondary }}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: adminTheme.primary }}>
                    <AccountCircle />
                  </Avatar>
                </IconButton>
              </Tooltip>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleProfileMenuClose}
                PaperProps={{
                  sx: {
                    backgroundColor: adminTheme.bgCard,
                    border: `1px solid ${adminTheme.border}`,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                  },
                }}
              >
                <MenuItem onClick={handleProfileMenuClose}>Profile</MenuItem>
                <Divider sx={{ borderColor: adminTheme.border }} />
                <MenuItem onClick={handleLogout} sx={{ color: '#dc2626' }}>
                  Logout
                </MenuItem>
              </Menu>
            </Box>
          </Toolbar>
        </AppBar>

        <Box sx={{ flexGrow: 1, p: 3, overflow: 'auto' }}>{children}</Box>
      </Box>
    </Box>
  );
};

export default AdminLayout;
