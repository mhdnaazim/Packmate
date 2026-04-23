import React from "react";
import "./Contact.css";
import contactBg from "../assets/contact.png";

const Contact = () => {
  return (
    <div className="contact-container">
      <div className="contact-background">
        <div
          className="contact-bg-image"
          style={{ backgroundImage: `url(${contactBg})` }}
          aria-hidden="true"
        />
        <div className="contact-overlay"></div>
        <div className="contact-pattern"></div>
      </div>
      
      <div className="contact-content">
        <div className="contact-header">
          <h1>Contact Us</h1>
          <p>Get in touch with PackMate for your moving needs</p>
        </div>

        <div className="contact-grid">
          <div className="contact-card">
            <div className="contact-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
            </div>
            <div className="contact-info">
              <h3>Phone</h3>
              <p>+91 98953 09531</p>
              <span>Mon-Fri: 9AM-6PM IST</span>
            </div>
          </div>

          <div className="contact-card">
            <div className="contact-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="4" width="20" height="16" rx="2"/>
                <path d="m22 7-10 5L2 7"/>
              </svg>
            </div>
            <div className="contact-info">
              <h3>Email</h3>
              <p>packmate26@gmail.com</p>
              <span>We respond within 24 hours</span>
            </div>
          </div>

          
        </div>
      </div>
    </div>
  );
};

export default Contact;