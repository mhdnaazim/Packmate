import React from "react";
import { BrowserRouter, Route, Routes, useLocation, Navigate, useParams } from "react-router-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Nav from "./components/Nav";
import Home from "./components/Home";
import Footer from "./components/Footer";
import About from "./components/About";
import Contact from "./components/Contact";
import Signup from "./user/Signup";
import Login from "./user/Login";
import Estimate from "./user/Estimate";
import Book from "./user/Book";
import MyBookings from "./user/MyBookings";
import BookingDetail from "./user/BookingDetail";
import Companies from "./companies/Companies";
import AdminRoutes from "./admin/AdminRoutes";
import CompanyRoutes from "./company/CompanyRoutes";
import CompanySignup from "./company/CompanySignup";
import UserRoutes from "./user/UserRoutes";
import UserLayout from "./user/UserLayout";
import { getStoredUser } from "./api/axios";

// Logged-in users hitting /booking/:id go to user area; guests see Layout + BookingDetail
const BookingRoute = () => {
  const { id } = useParams();
  const user = getStoredUser();
  if (user) return <Navigate to={`/user/booking/${id}`} replace />;
  return <Layout><BookingDetail /></Layout>;
};

// Layout component that conditionally renders Nav and Footer
const Layout = ({ children }) => {
  const location = useLocation();
  const hideNavAndFooter = location.pathname === '/login' || location.pathname === '/signup' || location.pathname === '/company-signup' || location.pathname.startsWith('/admin') || location.pathname.startsWith('/company') || location.pathname.startsWith('/user');
  const hideFooter = hideNavAndFooter || location.pathname === '/contact' || location.pathname === '/';

  return (
    <>
      {!hideNavAndFooter && <Nav />}
      {children}
      {!hideFooter && <Footer />}
    </>
  );
};

const appTheme = createTheme({
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Roboto", "Helvetica", "Arial", sans-serif',
  },
});

const App = () => {
  return (
    <ThemeProvider theme={appTheme}>
      <BrowserRouter>
        <Routes>
        <Route path="/" element={getStoredUser() ? <Navigate to="/user/dashboard" replace /> : <Layout><Home /></Layout>} />
        <Route path="/estimate" element={getStoredUser() ? <Navigate to="/user/estimate" replace /> : <Layout><Estimate /></Layout>} />
        <Route path="/companies" element={getStoredUser() ? <Navigate to="/user/companies" replace /> : <Layout><Companies /></Layout>} />
        <Route path="/book" element={getStoredUser() ? <UserLayout><Book /></UserLayout> : <Layout><Box sx={{ paddingTop: { xs: '70px', sm: '80px' } }}><Book /></Box></Layout>} />
        <Route path="/my-bookings" element={getStoredUser() ? <UserLayout><MyBookings /></UserLayout> : <Layout><MyBookings /></Layout>} />
        <Route path="/user/*" element={<UserRoutes />} />
        <Route path="/booking/:id" element={<BookingRoute />} />
        <Route path="/signup" element={<Layout><Signup /></Layout>} />
        <Route path="/company-signup" element={<Layout><CompanySignup /></Layout>} />
        <Route path="/about" element={<Layout><About /></Layout>} />
        <Route path="/contact" element={<Layout><Contact /></Layout>} />
        <Route path="/admin/*" element={<AdminRoutes />} />
        <Route path="/company/*" element={<CompanyRoutes />} />
        <Route path="/login" element={<Layout><Login /></Layout>} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;