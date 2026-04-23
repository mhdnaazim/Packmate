import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Phone, Lock, Eye, EyeOff, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import "./Signup.css";
import axios from 'axios';
import { validateEmail, validatePhone, validatePassword, normalizePhone, PHONE_MAX_DIGITS } from "../utils/validation";

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'mobile') {
      const digits = normalizePhone(value);
      setFormData(prev => ({ ...prev, mobile: digits }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    if (name === 'password' && errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: '' }));
    if (name === 'confirmPassword' && errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: '' }));
    setServerError('');
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Full name is required';
    const emailTrimmed = (formData.email || '').trim();
    const emailResult = validateEmail(emailTrimmed);
    if (!emailResult.valid) newErrors.email = emailResult.message;
    const phoneResult = validatePhone(formData.mobile);
    if (!phoneResult.valid) newErrors.mobile = phoneResult.message;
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
      await axios.post("http://localhost:8081/api/add/addUser", {
        name: formData.name.trim(),
        email: (formData.email || '').trim(),
        mobile: formData.mobile,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });
      navigate("/login");
    } catch (error) {
      setServerError(error.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <Link to="/" className="home-link">← Home</Link>
          <h1>Create Account</h1>
        </div>

        {serverError && (
          <div className="server-error" role="alert">
            <AlertCircle size={18} className="server-error-icon" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label>Full Name</label>
            <div className={`input-field ${errors.name ? 'err' : ''}`}>
              <User size={20} className="icon" />
              <input
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter Full Name"
              />
            </div>
            {errors.name && <span className="err-txt" role="alert"><AlertCircle size={14} /> {errors.name}</span>}
          </div>

          <div className="input-group">
            <label>Email</label>
            <div className={`input-field ${errors.email ? 'err' : ''}`}>
              <Mail size={20} className="icon" />
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter Email Address"
              />
            </div>
            {errors.email && <span className="err-txt" role="alert"><AlertCircle size={14} /> {errors.email}</span>}
          </div>

          <div className="input-group">
            <label>Mobile Number</label>
            <div className={`input-field phone-with-prefix ${errors.mobile ? 'err' : ''}`}>
              <span className="phone-prefix" aria-hidden="true">🇮🇳 +91</span>
              <input
                name="mobile"
                type="tel"
                inputMode="numeric"
                maxLength={PHONE_MAX_DIGITS}
                value={formData.mobile}
                onChange={handleChange}
                placeholder="Mobile Number"
              />
            </div>
            {errors.mobile && <span className="err-txt" role="alert"><AlertCircle size={14} /> {errors.mobile}</span>}
          </div>

          <div className="input-group">
            <label>Password</label>
            <div className={`input-field ${errors.password ? 'err' : ''}`}>
              <Lock size={20} className="icon" />
              <input
                name="password"
                type={showPass ? "text" : "password"}
                value={formData.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="toggle-pass"
                onClick={() => setShowPass(!showPass)}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <span className="err-txt" role="alert"><AlertCircle size={14} /> {errors.password}</span>}
          </div>

          <div className="input-group">
            <label>Confirm Password</label>
            <div className={`input-field ${errors.confirmPassword ? 'err' : ''}`}>
              <Lock size={20} className="icon" />
              <input
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
              />
            </div>
            {errors.confirmPassword && <span className="err-txt" role="alert"><AlertCircle size={14} /> {errors.confirmPassword}</span>}
          </div>

          <button onClick={handleSubmit} type="submit" className="submit-btn" disabled={isLoading}>
            {isLoading ? <Loader2 className="spinner" /> : <>Sign Up <ArrowRight size={18} /></>}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Log In</Link></p>
          <p style={{ marginTop: 12 }}>Are you a pack & move company? <Link to="/company-signup">Register your company</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
