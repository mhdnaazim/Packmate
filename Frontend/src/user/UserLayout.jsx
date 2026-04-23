import React, { useState, useEffect } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  useMediaQuery,
  useTheme,
  Container,
  Link as MuiLink,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Badge,
  Tooltip,
} from '@mui/material';
import { Menu as MenuIcon, Logout, Calculate, Business, LocalShipping, Person, Notifications } from '@mui/icons-material';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { clearStoredUser, getStoredUser } from '../api/axios';
import api from '../api/axios';
import { theme as appTheme } from './theme';
import { containerMaxWidth } from './theme';

const navItems = [
  { label: 'Home', path: '/user/dashboard' },
  { label: 'Get Estimate', path: '/user/estimate', icon: <Calculate sx={{ fontSize: 18 }} /> },
  { label: 'Find Companies', path: '/user/companies', icon: <Business sx={{ fontSize: 18 }} /> },
  { label: 'My Bookings', path: '/user/bookings', icon: <LocalShipping sx={{ fontSize: 18 }} /> },
  { label: 'Profile', path: '/user/profile', icon: <Person sx={{ fontSize: 18 }} /> },
];

const UserLayout = ({ children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const user = getStoredUser();

  const fetchNotifications = () => {
    const uid = user?.id ?? user?.userId;
    if (!uid) return;
    const numId = Number(uid);
    if (!Number.isInteger(numId) || numId < 1) return;
    api.get('/api/packmate/user/notifications', { params: { user_id: numId } })
      .then((res) => {
        const raw = res?.data;
        const list = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : [];
        setNotifications(list);
      })
      .catch(() => setNotifications([]));
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [user?.id]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const handleNotificationOpen = (e) => {
    setNotificationAnchor(e.currentTarget);
    fetchNotifications();
  };
  const handleNotificationClose = () => setNotificationAnchor(null);
  const markAsRead = (notificationId) => {
    const uid = user?.id ?? user?.userId;
    if (!uid || !notificationId) return;
    // Optimistic update: mark as read in UI immediately so badge count drops
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notificationId || n.id === Number(notificationId) ? { ...n, is_read: 1 } : n
      )
    );
    api.put(`/api/packmate/user/notifications/${notificationId}/read`, { user_id: Number(uid) }).catch(() => {});
  };
  const handleNotificationClick = (notificationId, bookingId) => {
    markAsRead(notificationId);
    handleNotificationClose();
    if (bookingId != null && bookingId !== '') navigate(`/user/booking/${bookingId}`);
  };

  const handleClearAll = () => {
    const uid = user?.id ?? user?.userId;
    if (!uid) return;
    setNotifications([]);
    api.delete('/api/packmate/user/notifications', { params: { user_id: Number(uid) } }).catch(() => {});
  };

  const handleLogout = () => {
    clearStoredUser();
    navigate('/');
  };

  const NavLink = ({ item }) => {
    const isActive = location.pathname === item.path || (item.path !== '/user/dashboard' && location.pathname.startsWith(item.path));
    return (
      <Button
        component={Link}
        to={item.path}
        startIcon={item.icon}
        onClick={() => isMobile && setMobileMenuOpen(false)}
        sx={{
          color: isActive ? appTheme.primary : appTheme.textSecondary,
          fontWeight: isActive ? 600 : 500,
          textTransform: 'none',
          fontSize: '0.9375rem',
          '&:hover': { color: appTheme.primary, bgcolor: appTheme.primaryLight },
        }}
      >
        {item.label}
      </Button>
    );
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: appTheme.backgroundAlt }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: appTheme.background,
          color: appTheme.text,
          borderBottom: `1px solid ${appTheme.border}`,
        }}
      >
        <Container maxWidth="lg" disableGutters sx={{ px: { xs: 2, sm: 3 } }}>
          <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 72 }, justifyContent: 'space-between' }}>
            <MuiLink
              component={Link}
              to="/user/dashboard"
              underline="none"
              sx={{
                display: 'flex',
                alignItems: 'center',
                color: appTheme.text,
                fontWeight: 700,
                fontSize: '1.25rem',
                letterSpacing: '-0.02em',
                '&:hover': { color: appTheme.primary },
              }}
            >
              PackMate
            </MuiLink>

            {!isMobile ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                {navItems.map((item) => (
                  <NavLink key={item.path} item={item} />
                ))}
                <Tooltip title="Notifications">
                  <IconButton
                    color="inherit"
                    onClick={handleNotificationOpen}
                    aria-label="notifications"
                    sx={{ color: appTheme.textSecondary, '&:hover': { color: appTheme.primary } }}
                  >
                    <Badge badgeContent={unreadCount} color="primary" showZero={false}>
                      <Notifications />
                    </Badge>
                  </IconButton>
                </Tooltip>
                <Button
                  startIcon={<Logout />}
                  onClick={handleLogout}
                  sx={{
                    color: appTheme.error,
                    textTransform: 'none',
                    ml: 1,
                    '&:hover': { bgcolor: 'rgba(220, 38, 38, 0.08)' },
                  }}
                >
                  Logout
                </Button>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Tooltip title="Notifications">
                  <IconButton
                    color="inherit"
                    onClick={handleNotificationOpen}
                    aria-label="notifications"
                    sx={{ color: appTheme.textSecondary }}
                  >
                    <Badge badgeContent={unreadCount} color="primary" showZero={false}>
                      <Notifications />
                    </Badge>
                  </IconButton>
                </Tooltip>
                <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
                  {user?.name || 'User'}
                </Typography>
                <IconButton
                  color="inherit"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  aria-label="menu"
                >
                  <MenuIcon />
                </IconButton>
              </Box>
            )}

            {/* Notification Menu (Shared for both desktop/mobile bells) */}
            <Menu
              anchorEl={notificationAnchor}
              open={Boolean(notificationAnchor)}
              onClose={handleNotificationClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              PaperProps={{
                sx: {
                  minWidth: 320,
                  maxHeight: 400,
                  mt: 1.5,
                  bgcolor: appTheme.background,
                  border: `1px solid ${appTheme.border}`,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                  borderRadius: 2,
                },
              }}
            >
              <Box sx={{ px: 2, py: 1.5, borderBottom: `1px solid ${appTheme.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle2" sx={{ color: appTheme.text, fontWeight: 600 }}>
                  Notifications
                </Typography>
                {notifications.length > 0 && (
                  <Button size="small" onClick={handleClearAll} sx={{ fontSize: '0.7rem', textTransform: 'none', color: appTheme.primary }}>
                    Clear All
                  </Button>
                )}
              </Box>
              {notifications.length === 0 ? (
                <MenuItem disabled sx={{ color: appTheme.textSecondary, py: 2 }}>
                  No notifications yet
                </MenuItem>
              ) : (
                notifications.map((n, idx) => (
                  <MenuItem
                    key={n.id != null ? n.id : `notif-${idx}`}
                    onClick={() => handleNotificationClick(n.id, n.booking_id)}
                    sx={{
                      py: 1.5,
                      bgcolor: n.is_read ? 'transparent' : appTheme.primaryLight,
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      <LocalShipping fontSize="small" sx={{ color: appTheme.primary }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={n.message}
                      secondary={n.created_at ? new Date(n.created_at).toLocaleString() : ''}
                      primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: n.is_read ? 400 : 600 }}
                      secondaryTypographyProps={{ fontSize: '0.75rem' }}
                    />
                  </MenuItem>
                ))
              )}
            </Menu>
          </Toolbar>
        </Container>

        {isMobile && mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: 'hidden' }}
          >
            <Box
              sx={{
                py: 2,
                px: 2,
                borderTop: `1px solid ${appTheme.border}`,
                bgcolor: appTheme.backgroundAlt,
                display: 'flex',
                flexDirection: 'column',
                gap: 0.5,
              }}
            >
              {navItems.map((item) => (
                <NavLink key={item.path} item={item} />
              ))}
              <Button
                startIcon={<Logout />}
                onClick={handleLogout}
                fullWidth
                sx={{ justifyContent: 'flex-start', color: appTheme.error, textTransform: 'none' }}
              >
                Logout
              </Button>
            </Box>
          </motion.div>
        )}
      </AppBar>

      <Box component="main" sx={{ flex: 1, py: { xs: 3, md: 5 }, px: { xs: 2, sm: 3 } }}>
        <Container maxWidth="lg" sx={{ maxWidth: containerMaxWidth, mx: 'auto' }}>
          {children}
        </Container>
      </Box>

      <Box
        component="footer"
        sx={{
          mt: 'auto',
          py: 2,
          px: 2,
          borderTop: `1px solid ${appTheme.border}`,
          bgcolor: appTheme.background,
        }}
      >
        <Container maxWidth="lg" sx={{ maxWidth: containerMaxWidth, mx: 'auto' }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} PackMate. Packing & moving made simple.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <MuiLink component={Link} to="/user/estimate" underline="hover" color="text.secondary" variant="body2">
                Get Estimate
              </MuiLink>
              <MuiLink component={Link} to="/user/companies" underline="hover" color="text.secondary" variant="body2">
                Find Companies
              </MuiLink>
              <MuiLink component={Link} to="/user/bookings" underline="hover" color="text.secondary" variant="body2">
                My Bookings
              </MuiLink>
            </Box>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default UserLayout;
