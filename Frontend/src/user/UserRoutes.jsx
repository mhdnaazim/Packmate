import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { getStoredUser } from '../api/axios';
import UserLayout from './UserLayout';
import UserDashboard from './UserDashboard';
import MyBookings from './MyBookings';
import Estimate from './Estimate';
import Companies from '../companies/Companies';
import UserProfile from './UserProfile';
import BookingDetail from './BookingDetail';

const UserRoutes = () => {
  const user = getStoredUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <UserLayout>
      <Routes>
        <Route index element={<Navigate to="/user/dashboard" replace />} />
        <Route path="dashboard" element={<UserDashboard />} />
        <Route path="bookings" element={<MyBookings />} />
        <Route path="booking/:id" element={<BookingDetail />} />
        <Route path="estimate" element={<Estimate />} />
        <Route path="companies" element={<Companies />} />
        <Route path="profile" element={<UserProfile />} />
      </Routes>
    </UserLayout>
  );
};

export default UserRoutes;
