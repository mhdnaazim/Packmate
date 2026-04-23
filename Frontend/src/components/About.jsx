import React from "react";
import "./About.css";
import Nav from "./Nav";

const About = () => {
  return (
    <>
      <Nav />

      {/* PAGE CONTENT */}
      <div className="about-container">
        {/* HERO */}
        <section className="about-hero">
          <h1>
            About <span>PackMate</span>
          </h1>
          <p>
            Smart, secure, and AI-powered relocation solutions designed to make
            your moving experience stress-free.
          </p>
        </section>

        {/* CONTENT */}
        <section className="about-content">
          <div className="about-card">
            <h2>Who We Are</h2>
            <p>
              PackMate is a modern web platform that connects customers with
              trusted packers and movers. We simplify relocation by bringing
              technology, transparency, and convenience into one powerful
              solution.
            </p>
          </div>

          <div className="about-card">
            <h2>What We Do</h2>
            <p>
              Using AI-based estimation, PackMate calculates moving costs,
              suggests optimal truck sizes, and improves packing efficiency
              through image-based analysis. Customers can compare prices, book
              services, track moves in real time, and make secure payments.
            </p>
          </div>

          <div className="about-card">
            <h2>Why Choose PackMate</h2>
            <ul>
              <li>✔ Verified packers and movers</li>
              <li>✔ AI-based cost estimation</li>
              <li>✔ Real-time booking & tracking</li>
              <li>✔ Secure online payments</li>
              <li>✔ Transparent pricing</li>
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="about-cta">
          <h2>Move Smarter with PackMate</h2>
          <p>Your trusted partner for a smooth and stress-free relocation.</p>
          <button>Get Started</button>
        </section>
      </div>
    </>
  );
};

export default About;
