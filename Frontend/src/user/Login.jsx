import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, LogIn, Loader2, AlertCircle } from "lucide-react";
import "./Login.css";
import axios from "axios";
import { setStoredUser, setStoredAdmin, setStoredCompany } from "../api/axios";

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setIsLoading(true);

    try {
      const response = await axios.post("http://localhost:8081/api/auth/login", {
        email: (formData.email || '').trim(),
        password: formData.password || ''
      });
      if (response.status === 200) {
        const { user, company, admin } = response.data;
        if (admin) {
          setStoredAdmin(admin);
          navigate("/admin/dashboard");
        } else if (company) {
          setStoredCompany(company);
          navigate("/company/dashboard");
        } else if (user) {
          setStoredUser(user);
          const params = new URLSearchParams(window.location.search);
          const redirectTo = params.get('redirect');
          navigate(redirectTo ? decodeURIComponent(redirectTo) : "/user/dashboard");
        } else {
          setServerError("Login Failed");
        }
      } else {
        setServerError("Login Failed");
      }
    } catch (error) {
      const message = error.response?.data?.error || error.message || "Invalid email or password.";
      setServerError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <Link to="/" className="home-link">← Home</Link>
          <h1>Welcome Back</h1>
        </div>

        {serverError && (
          <div className="server-error" role="alert">
            <AlertCircle size={18} className="server-error-icon" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="input-group">
            <label>Email Address</label>
            <div className={serverError ? 'input-field err' : 'input-field'}>
              <Mail size={20} className="icon" />
              <input
                name="email"
                type="text"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="input-group">
            <div className="label-row">
              <label>Password</label>
              <Link to="/forgot-password" size="12" className="forgot-link">Forgot?</Link>
            </div>
            <div className={serverError ? 'input-field err' : 'input-field'}>
              <Lock size={20} className="icon" />
              <input
                name="password"
                type={showPass ? "text" : "password"}
                autoComplete="current-password"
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
          </div>

          <button onClick={handleSubmit} type="submit" className="submit-btn" disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="spinner" />
            ) : (
              <>Sign In <LogIn size={18} /></>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>Don't have an account? <Link to="/signup">Create one</Link></p>
          <p style={{ marginTop: 8 }}>Are you a company? <Link to="/company-signup">Register your company</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
