import axios from 'axios';

const API_BASE = window.location.hostname === 'localhost' 
  ? 'http://localhost:8081' 
  : 'https://packmate-backend-krwh.onrender.com';

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// User from localStorage (plain - no JWT)
export const getStoredUser = () => {
  try {
    const u = localStorage.getItem('packmate_user');
    return u ? JSON.parse(u) : null;
  } catch {
    return null;
  }
};

export const setStoredUser = (user) => {
  localStorage.setItem('packmate_user', JSON.stringify(user));
};

export const clearStoredUser = () => {
  localStorage.removeItem('packmate_user');
};

export const getStoredAdmin = () => {
  try {
    const a = localStorage.getItem('packmate_admin');
    return a ? JSON.parse(a) : null;
  } catch {
    return null;
  }
};

export const setStoredAdmin = (admin) => {
  localStorage.setItem('packmate_admin', JSON.stringify(admin));
};

export const clearStoredAdmin = () => {
  localStorage.removeItem('packmate_admin');
};

// Company from localStorage (plain - no JWT)
export const getStoredCompany = () => {
  try {
    const c = localStorage.getItem('packmate_company');
    return c ? JSON.parse(c) : null;
  } catch {
    return null;
  }
};

export const setStoredCompany = (company) => {
  localStorage.setItem('packmate_company', JSON.stringify(company));
};

export const clearStoredCompany = () => {
  localStorage.removeItem('packmate_company');
};

// Last estimate (for auto-fill on booking)
export const getStoredEstimate = () => {
  try {
    const e = localStorage.getItem('packmate_estimate');
    return e ? JSON.parse(e) : null;
  } catch {
    return null;
  }
};

export const setStoredEstimate = (estimate) => {
  if (estimate) {
    localStorage.setItem('packmate_estimate', JSON.stringify(estimate));
  } else {
    localStorage.removeItem('packmate_estimate');
  }
};

export default api;
