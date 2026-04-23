import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { getStoredCompany } from '../api/axios';
import CompanyLayout from './CompanyLayout';
import CompanyDashboard from './CompanyDashboard';
import CompanyBookings from './CompanyBookings';
import CompanyBookingDetail from './CompanyBookingDetail';
import CompanyReviews from './CompanyReviews';
import CompanyEarnings from './CompanyEarnings';
import CompanyProfile from './CompanyProfile';

const CompanyRoutes = () => {
  const company = getStoredCompany();

  if (!company) {
    return <Navigate to="/login" replace />;
  }

  return (
    <CompanyLayout>
      <Routes>
        <Route index element={<Navigate to="/company/dashboard" replace />} />
        <Route path="dashboard" element={<CompanyDashboard />} />
        <Route path="bookings" element={<CompanyBookings />} />
        <Route path="booking/:id" element={<CompanyBookingDetail />} />
        <Route path="reviews" element={<CompanyReviews />} />
        <Route path="earnings" element={<CompanyEarnings />} />
        <Route path="profile" element={<CompanyProfile />} />
      </Routes>
    </CompanyLayout>
  );
};

export default CompanyRoutes;
