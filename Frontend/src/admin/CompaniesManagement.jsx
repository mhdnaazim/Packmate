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
  Tabs,
  Tab,
  Badge,
  Tooltip,
  Rating,
  Divider,
  Alert,
} from '@mui/material';
import {
  Search,
  Add,
  Edit,
  Delete,
  Visibility,
  FilterList,
  Business,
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
  Description,
  Assessment,
} from '@mui/icons-material';
import { format } from 'date-fns';
import api from '../api/axios';

const defaultAddForm = {
  name: '',
  email: '',
  password: 'company123',
  phone: '',
  location: '',
  address: '',
  description: '',
  truck_types: 'small,medium,large',
  price_per_km: '',
  approved: 1,
};

const mapCompanyFromApi = (c) => {
  return {
    ...c,
    joinDate: c.created_at || new Date().toISOString(),
    status: c.approved === 1 ? 'approved' : c.approved === 2 ? 'rejected' : 'pending',
    rating: Number(c.rating) || 0,
    employees: Number(c.employees) || 0,
    bookings: Number(c.bookings) || 0,
    revenue: Number(c.revenue) || 0,
    services: c.truck_types ? c.truck_types.split(',').map(s => s.trim() + ' Truck') : ['Standard Service'],
  };
};

const CompaniesManagement = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState(defaultAddForm);
  const [isEdit, setIsEdit] = useState(false);
  const [editId, setEditId] = useState(null);
  const [addSubmitting, setAddSubmitting] = useState(false);
  const [addError, setAddError] = useState('');

  const fetchCompanies = () => {
    setLoading(true);
    api.get('/api/admin/companies')
      .then((res) => {
        const data = res.data.data || [];
        setCompanies(data.map(mapCompanyFromApi));
      })
      .catch(() => setCompanies([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleApproval = (id, approved) => {
    api.put(`/api/admin/companies/${id}/approval`, { approved })
      .then(() => fetchCompanies())
      .catch((err) => alert(err.response?.data?.error || 'Failed'));
  };

  const filteredCompanies = companies.filter(company => {
    const matchesSearch = (company.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (company.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    const statusMatch = filterStatus === 'all' ||
      (filterStatus === 'approved' && company.approved === 1) ||
      (filterStatus === 'pending' && company.approved === 0) ||
      (filterStatus === 'rejected' && company.approved === 2);
    return matchesSearch && statusMatch;
  });

  const approvedLabel = (approved) => (approved === 1 ? 'Approved' : approved === 2 ? 'Rejected' : 'Pending');

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleCompanyDetails = (e, company) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setSelectedCompany(company);
    setDetailsOpen(true);
  };

  const handleEditOpen = (company) => {
    setAddForm({
      name: company.name || '',
      email: company.email || '',
      password: '', // Don't pre-fill password for security
      phone: company.phone || '',
      location: company.location || '',
      address: company.address || '',
      description: company.description || '',
      truck_types: company.truck_types || 'small,medium,large',
      price_per_km: company.price_per_km || 0,
      approved: company.approved,
    });
    setEditId(company.id);
    setIsEdit(true);
    setAddError('');
    setDetailsOpen(false); // Close details if open
    setAddOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this company?')) {
      api.delete(`/api/admin/companies/${id}`)
        .then(() => fetchCompanies())
        .catch((err) => alert(err.response?.data?.error || 'Failed to delete'));
    }
  };

  const handleAddOpen = () => {
    setAddForm(defaultAddForm);
    setIsEdit(false);
    setEditId(null);
    setAddError('');
    setAddOpen(true);
  };

  const handleAddClose = () => {
    setAddOpen(false);
    setAddError('');
  };

  const handleAddChange = (field, value) => {
    setAddForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddSubmit = () => {
    if (!addForm.name?.trim() || !addForm.email?.trim() || !addForm.phone?.trim() || !addForm.location?.trim()) {
      setAddError('Name, email, phone and location are required.');
      return;
    }
    setAddSubmitting(true);
    setAddError('');
    
    const payload = {
      name: addForm.name.trim(),
      email: addForm.email.trim(),
      phone: addForm.phone.trim(),
      location: addForm.location.trim(),
      address: addForm.address?.trim() || '',
      description: addForm.description?.trim() || '',
      truck_types: addForm.truck_types || 'small,medium,large',
      price_per_km: addForm.price_per_km !== '' ? parseFloat(addForm.price_per_km) : 0,
      approved: addForm.approved,
    };

    if (!isEdit) {
      payload.password = addForm.password || 'company123';
    } else if (addForm.password && addForm.password.trim()) {
      payload.password = addForm.password.trim();
    }

    const request = isEdit 
      ? api.put(`/api/admin/companies/${editId}`, payload)
      : api.post('/api/admin/companies', payload);

    request
      .then(() => {
        fetchCompanies();
        handleAddClose();
      })
      .catch((err) => {
        setAddError(err.response?.data?.error || `Failed to ${isEdit ? 'update' : 'add'} company`);
      })
      .finally(() => setAddSubmitting(false));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return '#4caf50';
      case 'pending': return '#ff9800';
      case 'suspended': return '#f44336';
      default: return '#64748b';
    }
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
        Companies Management
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h6" sx={{ color: '#0f172a', fontSize: '0.875rem' }}>
                    Total Companies
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 700 }}>
                    {companies.length}
                  </Typography>
                </Box>
                <Avatar sx={{ backgroundColor: '#10b981', width: 48, height: 48 }}>
                  <Business />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h6" sx={{ color: '#0f172a', fontSize: '0.875rem' }}>
                    Active Companies
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 700 }}>
                    {companies.filter(c => c.status === 'approved').length}
                  </Typography>
                </Box>
                <Avatar sx={{ backgroundColor: '#4caf50', width: 48, height: 48 }}>
                  <TrendingUp />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h6" sx={{ color: '#0f172a', fontSize: '0.875rem' }}>
                    Pending Approval
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 700 }}>
                    {companies.filter(c => c.status === 'pending').length}
                  </Typography>
                </Box>
                <Avatar sx={{ backgroundColor: '#ff9800', width: 48, height: 48 }}>
                  <Pending />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters and Search */}
      <Paper sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search companies..."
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
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel sx={{ color: '#64748b' }}>Status Filter</InputLabel>
              <Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                sx={{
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
                }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={5}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                startIcon={<FilterList />}
                sx={{
                  borderColor: '#555',
                  color: '#0f172a',
                  '&:hover': {
                    borderColor: '#10b981',
                    backgroundColor: '#ffffff',
                  },
                }}
              >
                Advanced Filter
              </Button>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleAddOpen}
                sx={{ backgroundColor: '#10b981', '&:hover': { backgroundColor: '#059669' } }}
              >
                Add Company
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Companies Table */}
      <Paper sx={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', flexGrow: 1 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Company</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Contact</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Location</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Status</TableCell>
                <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCompanies.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((company) => (
                <TableRow key={company.id} sx={{ '&:hover': { backgroundColor: '#f8fafc' } }}>
                  <TableCell sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>{company.name}</TableCell>
                  <TableCell sx={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>{company.email}</TableCell>
                  <TableCell sx={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>{company.phone}</TableCell>
                  <TableCell sx={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>{company.location}</TableCell>
                  <TableCell sx={{ borderBottom: '1px solid #e2e8f0' }}>
                    <Chip
                      label={approvedLabel(company.approved)}
                      size="small"
                      sx={{
                        backgroundColor: company.approved === 1 ? '#4caf50' : company.approved === 2 ? '#f44336' : '#ff9800',
                        color: '#0f172a',
                        fontSize: '0.7rem',
                        height: 20,
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ borderBottom: '1px solid #e2e8f0' }}>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {company.approved !== 1 && (
                        <Button type="button" size="small" variant="contained" color="success" onClick={() => handleApproval(company.id, 1)}>Approve</Button>
                      )}
                      {company.approved !== 2 && (
                        <Button type="button" size="small" variant="outlined" color="error" onClick={() => handleApproval(company.id, 2)}>Reject</Button>
                      )}
                      <Tooltip title="View Details">
                        <IconButton 
                          type="button" 
                          size="small" 
                          onClick={(e) => handleCompanyDetails(e, company)}
                        >
                          <Visibility sx={{ fontSize: 18, color: '#10b981' }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit Company">
                        <IconButton 
                          type="button" 
                          size="small" 
                          onClick={() => handleEditOpen(company)}
                        >
                          <Edit sx={{ fontSize: 18, color: '#3b82f6' }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Company">
                        <IconButton 
                          type="button" 
                          size="small" 
                          onClick={() => handleDelete(company.id)}
                        >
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
          count={filteredCompanies.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{
            color: '#0f172a',
            '& .MuiTablePagination-selectRoot': {
              color: '#0f172a',
            },
            '& .MuiTablePagination-select': {
              color: '#0f172a',
            },
            '& .MuiTablePagination-displayedRows': {
              color: '#64748b',
            },
          }}
        />
      </Paper>

      {/* Company Details Dialog */}
      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: '#ffffff',
            color: '#0f172a',
            border: '1px solid #e2e8f0',
          },
        }}
      >
        <DialogTitle sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>
          Company Details
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          {selectedCompany && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
                <Avatar sx={{ bgcolor: '#10b981', width: 64, height: 64 }}>
                  <Business />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ color: '#0f172a' }}>
                    {selectedCompany.name}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                    <Rating value={selectedCompany.rating} precision={0.1} size="small" readOnly />
                    <Chip
                      label={selectedCompany.status}
                      sx={{
                        backgroundColor: getStatusColor(selectedCompany.status),
                        color: '#0f172a',
                      }}
                    />
                  </Box>
                </Box>
              </Box>

              <Divider sx={{ mb: 3 }} />
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" sx={{ color: '#64748b' }}>Email</Typography>
                    <Typography variant="body1" sx={{ color: '#0f172a' }}>
                      {selectedCompany.email}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" sx={{ color: '#64748b' }}>Phone</Typography>
                    <Typography variant="body1" sx={{ color: '#0f172a' }}>
                      {selectedCompany.phone}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" sx={{ color: '#64748b' }}>Location</Typography>
                    <Typography variant="body1" sx={{ color: '#0f172a' }}>
                      {selectedCompany.location}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" sx={{ color: '#64748b' }}>Join Date</Typography>
                    <Typography variant="body1" sx={{ color: '#0f172a' }}>
                      {format(new Date(selectedCompany.joinDate), 'PPP')}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" sx={{ color: '#64748b' }}>Employees</Typography>
                    <Typography variant="body1" sx={{ color: '#0f172a' }}>
                      {selectedCompany.employees}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" sx={{ color: '#64748b' }}>Total Bookings</Typography>
                    <Typography variant="body1" sx={{ color: '#0f172a' }}>
                      {selectedCompany.bookings}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" sx={{ color: '#64748b' }}>Revenue</Typography>
                    <Typography variant="body1" sx={{ color: '#0f172a' }}>
                      ₹{selectedCompany.revenue.toLocaleString()}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" sx={{ color: '#64748b' }}>Services</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                      {selectedCompany.services.map((service, index) => (
                        <Chip
                          key={index}
                          label={service}
                          size="small"
                          sx={{
                            backgroundColor: '#10b981',
                            color: '#0f172a',
                          }}
                        />
                      ))}
                    </Box>
                  </Grid>
                </Grid>

            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid #e2e8f0' }}>
          <Button onClick={() => setDetailsOpen(false)} sx={{ color: '#64748b' }}>
            Close
          </Button>
          <Button 
            variant="contained" 
            onClick={() => handleEditOpen(selectedCompany)}
            sx={{ backgroundColor: '#10b981', '&:hover': { backgroundColor: '#059669' } }}
          >
            Edit Company
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Company Dialog */}
      <Dialog
        open={addOpen}
        onClose={handleAddClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: '#ffffff',
            color: '#0f172a',
            border: '1px solid #e2e8f0',
          },
        }}
      >
        <DialogTitle sx={{ color: '#0f172a', borderBottom: '1px solid #e2e8f0' }}>
          {isEdit ? 'Edit Company' : 'Add Company'}
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          {addError && (
            <Alert severity="error" onClose={() => setAddError('')} sx={{ mb: 2 }}>
              {addError}
            </Alert>
          )}
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Company name"
                required
                value={addForm.name}
                onChange={(e) => handleAddChange('name', e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#0f172a',
                    '& fieldset': { borderColor: '#e2e8f0' },
                    '&:hover fieldset': { borderColor: '#555' },
                    '&.Mui-focused fieldset': { borderColor: '#10b981' },
                  },
                  '& .MuiInputLabel-root': { color: '#64748b' },
                  '& .MuiInputLabel-root.Mui-focused': { color: '#10b981' },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                required
                value={addForm.email}
                onChange={(e) => handleAddChange('email', e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#0f172a',
                    '& fieldset': { borderColor: '#e2e8f0' },
                    '&:hover fieldset': { borderColor: '#555' },
                    '&.Mui-focused fieldset': { borderColor: '#10b981' },
                  },
                  '& .MuiInputLabel-root': { color: '#64748b' },
                  '& .MuiInputLabel-root.Mui-focused': { color: '#10b981' },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Login password"
                type="password"
                value={addForm.password}
                onChange={(e) => handleAddChange('password', e.target.value)}
                placeholder="company123"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#0f172a',
                    '& fieldset': { borderColor: '#e2e8f0' },
                    '&:hover fieldset': { borderColor: '#555' },
                    '&.Mui-focused fieldset': { borderColor: '#10b981' },
                  },
                  '& .MuiInputLabel-root': { color: '#64748b' },
                  '& .MuiInputLabel-root.Mui-focused': { color: '#10b981' },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone"
                required
                value={addForm.phone}
                onChange={(e) => handleAddChange('phone', e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#0f172a',
                    '& fieldset': { borderColor: '#e2e8f0' },
                    '&:hover fieldset': { borderColor: '#555' },
                    '&.Mui-focused fieldset': { borderColor: '#10b981' },
                  },
                  '& .MuiInputLabel-root': { color: '#64748b' },
                  '& .MuiInputLabel-root.Mui-focused': { color: '#10b981' },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Location"
                required
                value={addForm.location}
                onChange={(e) => handleAddChange('location', e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#0f172a',
                    '& fieldset': { borderColor: '#e2e8f0' },
                    '&:hover fieldset': { borderColor: '#555' },
                    '&.Mui-focused fieldset': { borderColor: '#10b981' },
                  },
                  '& .MuiInputLabel-root': { color: '#64748b' },
                  '& .MuiInputLabel-root.Mui-focused': { color: '#10b981' },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Address"
                multiline
                rows={2}
                value={addForm.address}
                onChange={(e) => handleAddChange('address', e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#0f172a',
                    '& fieldset': { borderColor: '#e2e8f0' },
                    '&:hover fieldset': { borderColor: '#555' },
                    '&.Mui-focused fieldset': { borderColor: '#10b981' },
                  },
                  '& .MuiInputLabel-root': { color: '#64748b' },
                  '& .MuiInputLabel-root.Mui-focused': { color: '#10b981' },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={2}
                value={addForm.description}
                onChange={(e) => handleAddChange('description', e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#0f172a',
                    '& fieldset': { borderColor: '#e2e8f0' },
                    '&:hover fieldset': { borderColor: '#555' },
                    '&.Mui-focused fieldset': { borderColor: '#10b981' },
                  },
                  '& .MuiInputLabel-root': { color: '#64748b' },
                  '& .MuiInputLabel-root.Mui-focused': { color: '#10b981' },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Truck types"
                value={addForm.truck_types}
                onChange={(e) => handleAddChange('truck_types', e.target.value)}
                placeholder="small,medium,large"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#0f172a',
                    '& fieldset': { borderColor: '#e2e8f0' },
                    '&:hover fieldset': { borderColor: '#555' },
                    '&.Mui-focused fieldset': { borderColor: '#10b981' },
                  },
                  '& .MuiInputLabel-root': { color: '#64748b' },
                  '& .MuiInputLabel-root.Mui-focused': { color: '#10b981' },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Price per km (₹)"
                type="number"
                inputProps={{ min: 0, step: 0.01 }}
                value={addForm.price_per_km}
                onChange={(e) => handleAddChange('price_per_km', e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#0f172a',
                    '& fieldset': { borderColor: '#e2e8f0' },
                    '&:hover fieldset': { borderColor: '#555' },
                    '&.Mui-focused fieldset': { borderColor: '#10b981' },
                  },
                  '& .MuiInputLabel-root': { color: '#64748b' },
                  '& .MuiInputLabel-root.Mui-focused': { color: '#10b981' },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel sx={{ color: '#64748b' }}>Status</InputLabel>
                <Select
                  value={addForm.approved}
                  onChange={(e) => handleAddChange('approved', Number(e.target.value))}
                  sx={{
                    color: '#0f172a',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#555' },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#10b981' },
                  }}
                >
                  <MenuItem value={0}>Pending</MenuItem>
                  <MenuItem value={1}>Approved</MenuItem>
                  <MenuItem value={2}>Rejected</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid #e2e8f0' }}>
          <Button onClick={handleAddClose} sx={{ color: '#64748b' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleAddSubmit}
            disabled={addSubmitting}
            sx={{ backgroundColor: '#10b981', '&:hover': { backgroundColor: '#059669' } }}
          >
            {addSubmitting ? (isEdit ? 'Updating…' : 'Adding…') : (isEdit ? 'Update Company' : 'Add Company')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CompaniesManagement;
