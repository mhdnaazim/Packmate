import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Avatar,
  IconButton,
  Chip,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Badge,
  Tooltip,
} from '@mui/material';
import {
  Search,
  Add,
  Edit,
  Delete,
  Visibility,
  FilterList,
  Person,
  Email,
  Phone,
  LocationOn,
  CalendarToday,
  TrendingUp,
  TrendingDown,
  MoreVert,
  Star,
  CheckCircle,
  Pending,
  Error,
  Refresh,
  Download,
} from '@mui/icons-material';
import { format } from 'date-fns';
import api from '../api/axios';

const UsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState({ name: '', email: '', mobile: '' });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsers = () => {
    setLoading(true);
    api.get('/api/admin/users')
      .then((res) => setUsers(res.data.data || []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleEditOpen = (user) => {
    setSelectedUser(user);
    setEditData({
      name: user.name || '',
      email: user.email || '',
      mobile: user.mobile || ''
    });
    setEditOpen(true);
    setDetailsOpen(false);
  };

  const handleEditSubmit = () => {
    if (!selectedUser) return;
    setActionLoading(true);
    api.put(`/api/admin/users/${selectedUser.id}`, editData)
      .then(() => {
        fetchUsers();
        setEditOpen(false);
      })
      .catch((err) => {
        alert(err.response?.data?.error || 'Failed to update user');
      })
      .finally(() => setActionLoading(false));
  };

  const handleDeleteUser = (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      api.delete(`/api/admin/users/${id}`)
        .then(() => fetchUsers())
        .catch((err) => alert(err.response?.data?.error || 'Failed to delete user'));
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = (user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (user.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleUserDetails = (user) => {
    setSelectedUser(user);
    setDetailsOpen(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#4caf50';
      case 'inactive': return '#ff9800';
      case 'blocked': return '#f44336';
      default: return '#64748b';
    }
  };

  const getRoleColor = (role) => {
    return role === 'Premium Customer' ? '#10b981' : '#9c27b0';
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress sx={{ color: '#10b981' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 700, mb: 3 }}>
        Users Management
      </Typography>

      {/* Filters and Search */}
      <Paper sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: '#64748b' }} />
                  </InputAdornment>
                ),
                sx: {
                  backgroundColor: '#f8fafc',
                  color: '#0f172a',
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: '#e2e8f0',
                    },
                    '&:hover fieldset': {
                      borderColor: '#555',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#10b981',
                    },
                  },
                },
              }}
            />
          </Grid>
          <Grid item xs={12} md={8}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={fetchUsers}
                sx={{
                  borderColor: '#555',
                  color: '#0f172a',
                  '&:hover': {
                    borderColor: '#10b981',
                    backgroundColor: '#ffffff',
                  },
                }}
              >
                Refresh
              </Button>
              <Button
                variant="contained"
                startIcon={<Add />}
                sx={{ backgroundColor: '#10b981', '&:hover': { backgroundColor: '#059669' } }}
              >
                Add User
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Users Table */}
      <Paper sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', flexGrow: 1 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Name</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Email</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Mobile</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Joined</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((user) => (
                <TableRow key={user.id} sx={{ '&:hover': { backgroundColor: '#f8fafc' } }}>
                  <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>{user.name}</TableCell>
                  <TableCell sx={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>{user.email}</TableCell>
                  <TableCell sx={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>{user.mobile}</TableCell>
                  <TableCell sx={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                    {user.created_at ? format(new Date(user.created_at), 'PP') : '-'}
                  </TableCell>
                  <TableCell sx={{ borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                      <Tooltip title="View Details">
                        <IconButton size="small" onClick={() => handleUserDetails(user)}>
                          <Visibility sx={{ fontSize: 18, color: '#10b981' }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit User">
                        <IconButton size="small" onClick={() => handleEditOpen(user)}>
                          <Edit sx={{ fontSize: 18, color: '#6366f1' }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete User">
                        <IconButton size="small" onClick={() => handleDeleteUser(user.id)}>
                          <Delete sx={{ fontSize: 18, color: '#ef4444' }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredUsers.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{ color: '#0f172a' }}
        />
      </Paper>

      {/* User Details Dialog */}
      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>User Profile</DialogTitle>
        <DialogContent>
          {selectedUser && (
            <Box sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 4 }}>
                <Avatar sx={{ bgcolor: '#10b981', width: 80, height: 80, fontSize: 32 }}>
                  {(selectedUser.name || 'U').charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>{selectedUser.name}</Typography>
                  <Typography variant="body1" color="textSecondary">{selectedUser.email}</Typography>
                </Box>
              </Box>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="textSecondary">Mobile Number</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>{selectedUser.mobile || 'Not available'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="textSecondary">Joined Date</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {selectedUser.created_at ? format(new Date(selectedUser.created_at), 'PPP') : '-'}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setDetailsOpen(false)} variant="outlined">Close</Button>
          <Button onClick={() => handleEditOpen(selectedUser)} variant="contained" sx={{ bgcolor: '#10b981' }}>Edit Details</Button>
        </DialogActions>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Modify User Information</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 2 }}>
            <TextField
              label="Full Name"
              value={editData.name}
              onChange={(e) => setEditData({ ...editData, name: e.target.value })}
              fullWidth
            />
            <TextField
              label="Email Address"
              value={editData.email}
              onChange={(e) => setEditData({ ...editData, email: e.target.value })}
              fullWidth
            />
            <TextField
              label="Mobile Number"
              value={editData.mobile}
              onChange={(e) => setEditData({ ...editData, mobile: e.target.value })}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setEditOpen(false)} variant="outlined">Cancel</Button>
          <Button 
            onClick={handleEditSubmit} 
            variant="contained" 
            disabled={actionLoading}
            sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}
          >
            {actionLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UsersManagement;
