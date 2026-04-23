import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Mail, Phone, Lock, MapPin, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import '../user/Login.css';
import api from '../api/axios';
import { validateEmail, validatePhone, validatePassword, normalizePhone, PHONE_MAX_DIGITS } from '../utils/validation';

const CompanySignup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    location: '',
    address: '',
    description: '',
    truck_types: 'small,medium,large',
    price_per_km: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phone') {
      const digits = normalizePhone(value);
      setFormData((prev) => ({ ...prev, phone: digits }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    setServerError('');
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Company name is required';
    const emailTrimmed = (formData.email || '').trim();
    const emailResult = validateEmail(emailTrimmed);
    if (!emailResult.valid) newErrors.email = emailResult.message;
    const phoneResult = validatePhone(formData.phone);
    if (!phoneResult.valid) newErrors.phone = phoneResult.message;
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    const passwordResult = validatePassword(formData.password);
    if (!passwordResult.valid) newErrors.password = passwordResult.message;
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      await api.post('/api/packmate/companies', {
        name: formData.name.trim(),
        email: (formData.email || '').trim(),
        password: formData.password,
        phone: formData.phone.trim(),
        location: formData.location.trim(),
        address: formData.address.trim() || undefined,
        description: formData.description.trim() || undefined,
        truck_types: formData.truck_types,
        price_per_km: formData.price_per_km ? parseFloat(formData.price_per_km) : 0,
      });
      alert('Registration successful! Your account is pending admin approval. You will be able to login once approved.');
      navigate('/login');
    } catch (err) {
      setServerError(err.response?.data?.error || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 480 }}>
        <div className="auth-header">
          <Link to="/" className="home-link">← Home</Link>
          <h1>Company Registration</h1>
        </div>
        {serverError && (
          <div className="server-error" role="alert">
            <AlertCircle size={18} className="server-error-icon" />
            <span>{serverError}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label>Company name *</label>
            <div className={`input-field ${errors.name ? 'err' : ''}`}>
              <Building2 size={20} className="icon" />
              <input name="name" type="text" value={formData.name} onChange={handleChange}  />
            </div>
            {errors.name && <span className="err-txt" role="alert"><AlertCircle size={14} /> {errors.name}</span>}
          </div>
          <div className="input-group">
            <label>Email *</label>
            <div className={`input-field ${errors.email ? 'err' : ''}`}>
              <Mail size={20} className="icon" />
              <input name="email" type="email" value={formData.email} onChange={handleChange}  />
            </div>
            {errors.email && <span className="err-txt" role="alert"><AlertCircle size={14} /> {errors.email}</span>}
          </div>
          <div className="input-group">
            <label>Password *</label>
            <div className={`input-field ${errors.password ? 'err' : ''}`}>
              <Lock size={20} className="icon" />
              <input name="password" type={showPass ? 'text' : 'password'} value={formData.password} onChange={handleChange} placeholder="Min. 6 characters" />
              <button type="button" className="toggle-pass" onClick={() => setShowPass(!showPass)}>{showPass ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            {errors.password && <span className="err-txt" role="alert"><AlertCircle size={14} /> {errors.password}</span>}
          </div>
          <div className="input-group">
            <label>Confirm password *</label>
            <div className={`input-field ${errors.confirmPassword ? 'err' : ''}`}>
              <Lock size={20} className="icon" />
              <input name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} placeholder="Re-enter password" />
            </div>
            {errors.confirmPassword && <span className="err-txt" role="alert"><AlertCircle size={14} /> {errors.confirmPassword}</span>}
          </div>
          <div className="input-group">
            <label>Phone *</label>
            <div className={`input-field phone-with-prefix ${errors.phone ? 'err' : ''}`}>
              <span className="phone-prefix" aria-hidden="true">🇮🇳 +91</span>
              <input
                name="phone"
                type="tel"
                inputMode="numeric"
                maxLength={PHONE_MAX_DIGITS}
                value={formData.phone}
                onChange={handleChange}
                placeholder="Mobile Number"
              />
            </div>
            {errors.phone && <span className="err-txt" role="alert"><AlertCircle size={14} /> {errors.phone}</span>}
          </div>
          <div className="input-group">
            <label>Location / City *</label>
            <div className={`input-field ${errors.location ? 'err' : ''}`}>
              <MapPin size={20} className="icon" />
              <input name="location" type="text" value={formData.location} onChange={handleChange} />
            </div>
            {errors.location && <span className="err-txt" role="alert"><AlertCircle size={14} /> {errors.location}</span>}
          </div>
          <div className="input-group">
            <label>Address (optional)</label>
            <div className="input-field">
              <input name="address" type="text" value={formData.address} onChange={handleChange} placeholder="Full address" />
            </div>
          </div>
          <div className="input-group">
            <label>Description (optional)</label>
            <div className="input-field">
              <input name="description" type="text" value={formData.description} onChange={handleChange} placeholder="Services offered" />
            </div>
          </div>
          <div className="input-group">
            <label>Price per km (₹, optional)</label>
            <div className="input-field">
              <input name="price_per_km" type="number" min="0" step="0.01" value={formData.price_per_km} onChange={handleChange}  />
            </div>
          </div>
          <button type="submit" className="submit-btn" disabled={isLoading}>
            {isLoading ? <Loader2 className="spinner" /> : 'Register company'}
          </button>
        </form>
        <div className="auth-footer">
          <p>Already registered? <Link to="/login">Log in</Link> (choose Company)</p>
        </div>
      </div>
    </div>
  );
};

export default CompanySignup;
