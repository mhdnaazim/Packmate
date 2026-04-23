import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import Dashboard from './Dashboard';
import UsersManagement from './UsersManagement';
import CompaniesManagement from './CompaniesManagement';
import BookingsManagement from './BookingsManagement';
import PaymentsManagement from './PaymentsManagement';
import Analytics from './Analytics';
import ReviewsManagement from './ReviewsManagement';
import { getStoredAdmin } from '../api/axios';

const AdminRoutes = () => {
  const admin = getStoredAdmin();

  if (!admin) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AdminLayout>
      <Routes>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="users" element={<UsersManagement />} />
        <Route path="companies" element={<CompaniesManagement />} />
        <Route path="bookings" element={<BookingsManagement />} />
        <Route path="payments" element={<PaymentsManagement />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="reviews" element={<ReviewsManagement />} />
      </Routes>
    </AdminLayout>
  );
};

export default AdminRoutes;
