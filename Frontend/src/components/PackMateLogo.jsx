import React from "react";

/**
 * PackMate logo – package box with tape + move arrow.
 * Use className to control size (e.g. logo-svg in Nav, footer-logo-svg in Footer).
 */
const PackMateLogo = ({ className = "", ariaHidden = true }) => (
  <svg
    className={className}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden={ariaHidden}
  >
    {/* Cardboard box */}
    <rect x="7" y="11" width="16" height="18" rx="2" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinejoin="round" />
    {/* Top flap */}
    <path d="M7 11h16l-2-3H9l-2 3z" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinejoin="round" />
    {/* Tape strip */}
    <path d="M13 10l5 5-5 5-5-5 5-5z" fill="currentColor" fillOpacity="0.85" />
    {/* Move arrow */}
    <path d="M25 20h7m-2-2l2 2-2 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default PackMateLogo;
