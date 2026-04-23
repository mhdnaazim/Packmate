import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

// Hero banner – place PackMate_Banner_1.png in src/assets (rename from "PackMate Banner 1.png" if needed)
import bannerImage from "../assets/PackMate_Banner_1.png";

const Home = () => {
  return (
    <div className="home-container">
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-background">
          <div
            className="hero-banner-image"
            style={{ backgroundImage: `url(${bannerImage})` }}
            aria-hidden="true"
          />
          <div className="hero-pattern"></div>
          <div className="hero-gradient-overlay"></div>
        </div>
        <div className="hero-content">
          <div className="hero-centered">
            
            <h1 className="hero-title">
              Your Smart Move <br />
              <span className="title-gradient">Starts Here</span>
            </h1>
            <p className="hero-description">
              Experience seamless relocation with AI-powered cost estimation, 
              verified movers, and real-time tracking. Join 50K+ happy customers 
              who trust PackMate for their moving journey.
            </p>
            
            <div className="hero-stats">
              <div className="stat-item">
                <div className="stat-number">50K+</div>
                <div className="stat-label">Happy Customers</div>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <div className="stat-number">200+</div>
                <div className="stat-label">Verified Movers</div>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <div className="stat-number">98%</div>
                <div className="stat-label">Success Rate</div>
              </div>
            </div>
            
            <div className="hero-buttons">
              <Link to="/signup" className="primary-btn">
                <span>Start Your Move</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </Link>
              <Link to="/estimate" className="secondary-btn">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 12h18m-9-9v18"/>
                </svg>
                <span>Get Free Estimate</span>
              </Link>
            </div>
          </div>
          
        </div>
      </section>

      {/* TRUST BADGES */}
      <section className="trust-section">
        <div className="trust-container">
          <div className="trust-text">
            <h3>Trusted by Leading Companies</h3>
          </div>
          <div className="trust-logos">
            <div className="trust-logo">TechCorp</div>
            <div className="trust-logo">MovePro</div>
            <div className="trust-logo">PackEasy</div>
            <div className="trust-logo">SwiftMove</div>
            <div className="trust-logo">SafeTrans</div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section">
        <div className="section-header">
          <div className="section-badge">Features</div>
          <h2>Why Choose PackMate?</h2>
          <p>Experience the future of moving with our cutting-edge technology and trusted service</p>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                <path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <h3>AI Cost Estimation</h3>
            <p>Get accurate price predictions using advanced AI analysis of your moving requirements.</p>
            <Link to="/features" className="feature-link">Learn more →</Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <h3>Verified Movers</h3>
            <p>Choose from thoroughly vetted and trusted pack & move service providers in your area.</p>
            <Link to="/features" className="feature-link">Learn more →</Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
            <h3>Live Tracking</h3>
            <p>Track your move in real-time with detailed updates and instant notifications.</p>
            <Link to="/features" className="feature-link">Learn more →</Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                <path d="M1 10h22"/>
              </svg>
            </div>
            <h3>Secure Payments</h3>
            <p>Safe and secure payment gateway with multiple options and fraud protection.</p>
            <Link to="/features" className="feature-link">Learn more →</Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-it-works">
        <div className="section-header">
          <div className="section-badge">Process</div>
          <h2>How PackMate Works</h2>
          <p>Get started with your move in just 4 simple steps</p>
        </div>
        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">1</div>
            <h3>Enter Details</h3>
            <p>Provide your moving requirements and get instant AI-powered estimates</p>
          </div>
          <div className="step-card">
            <div className="step-number">2</div>
            <h3>Choose Mover</h3>
            <p>Select from verified movers based on ratings, price, and availability</p>
          </div>
          <div className="step-card">
            <div className="step-number">3</div>
            <h3>Book & Pay</h3>
            <p>Secure your booking with our safe payment system</p>
          </div>
          <div className="step-card">
            <div className="step-number">4</div>
            <h3>Track Move</h3>
            <p>Monitor your move in real-time until completion</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-content">
          <div className="cta-text">
            <h2>Ready to Move Smart?</h2>
            <p>Join thousands of satisfied customers who chose PackMate for their relocation needs</p>
          </div>
          <div className="cta-buttons">
            <Link to="/signup" className="primary-btn large">
              Get Started Now
            </Link>
            <Link to="/contact" className="secondary-btn large">
              Talk to Expert
            </Link>
          </div>
        </div>
        <div className="cta-background">
          <div className="cta-pattern"></div>
        </div>
      </section>
    </div>
  );
};

export default Home;
