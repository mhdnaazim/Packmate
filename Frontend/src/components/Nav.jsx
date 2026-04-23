import React, { useState, useEffect } from "react";
import './Nav.css'
import { Link, useNavigate, useLocation } from "react-router-dom";
import { getStoredUser, clearStoredUser, getStoredCompany, clearStoredCompany } from "../api/axios";
import PackMateLogo from "./PackMateLogo";

const Nav = () => {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [user, setUser] = useState(getStoredUser());
    const [company, setCompany] = useState(getStoredCompany());
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        setUser(getStoredUser());
        setCompany(getStoredCompany());
    }, [location.pathname]);

    const handleUserLogout = () => {
        clearStoredUser();
        setUser(null);
        navigate("/");
    };

    const handleCompanyLogout = () => {
        clearStoredCompany();
        setCompany(null);
        navigate("/");
    };

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
            <div className="nav-container">
                <div className="nav-left">
                    <Link to="/" className="logo-container">
                        <span className="logo-image">
                            <PackMateLogo className="logo-svg" />
                        </span>
                        <div className="logo-text">
                            <h1>PackMate</h1>
                        </div>
                    </Link>
                </div>

                <div className={`nav-right ${mobileMenuOpen ? 'mobile-open' : ''}`}>
                    <ul className="nav-links">
                        <li><Link to="/" className="nav-link">Home</Link></li>
                        <li><Link to="/contact" className="nav-link">Contact</Link></li>
                        {company ? (
                            <>
                                <li><Link to="/company/dashboard" className="nav-link">Company Dashboard</Link></li>
                                <li><button type="button" onClick={handleCompanyLogout} className="nav-link signup-link">Logout</button></li>
                            </>
                        ) : user ? (
                            <>
                                <li><Link to="/user/dashboard" className="nav-link">Dashboard</Link></li>
                                <li><Link to="/user/bookings" className="nav-link">My Bookings</Link></li>
                                <li><button type="button" onClick={handleUserLogout} className="nav-link signup-link">Logout</button></li>
                            </>
                        ) : (
                            <>
                                <li><Link to="/login" className="nav-link">Login</Link></li>
                            </>
                        )}
                    </ul>
                </div>

                <button 
                    className="mobile-menu-toggle"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    aria-label="Toggle mobile menu"
                >
                    <span className={`hamburger ${mobileMenuOpen ? 'active' : ''}`}>
                        <span></span>
                        <span></span>
                        <span></span>
                    </span>
                </button>
            </div>
        </nav>
    )
}

export default Nav;