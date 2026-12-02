import React from 'react';

/** Compact overlapping UPI app badges (Paytm, PhonePe, GPay) used on Buy Now & Checkout buttons */
export const UpiAppBadges = () => (
  <span className="upi-badges-group" aria-hidden="true">
    <span className="upi-badge-circle upi-badge-paytm">Paytm</span>
    <span className="upi-badge-circle upi-badge-phonepe">पे</span>
    <span className="upi-badge-circle upi-badge-gpay">G</span>
  </span>
);

/** Card network badges (Visa, Mastercard, RuPay) */
export const CardNetworkBadges = () => (
  <span className="card-badges-group" aria-hidden="true">
    <span className="card-pill card-pill-visa">VISA</span>
    <span className="card-pill card-pill-mc">
      <span className="mc-dot mc-red" />
      <span className="mc-dot mc-orange" />
    </span>
    <span className="card-pill card-pill-rupay">RuPay</span>
  </span>
);

/** Trust & Certification badges (GMP Certified, AYUSH Approved, Make in India) */
export const TrustCertificationBadges = () => (
  <div className="trust-cert-row" aria-label="Product Certifications">
    {/* GMP Certified */}
    <div className="trust-cert-item">
      <svg viewBox="0 0 80 80" width="64" height="64" className="trust-cert-svg">
        <circle cx="40" cy="40" r="36" fill="none" stroke="#7c6334" strokeWidth="1.8" />
        <circle cx="40" cy="40" r="24" fill="none" stroke="#7c6334" strokeWidth="1.2" />
        <defs>
          <path id="gmpTopArc" d="M 13,40 A 27,27 0 1,1 67,40" />
          <path id="gmpBotArc" d="M 15,43 A 26,26 0 0,0 65,43" />
        </defs>
        <text fill="#5c4823" fontSize="6.3" fontWeight="700" letterSpacing="0.8">
          <textPath href="#gmpTopArc" startOffset="50%" textAnchor="middle">
            GOOD MANUFACTURING
          </textPath>
        </text>
        <text fill="#5c4823" fontSize="6.5" fontWeight="700" letterSpacing="1.2">
          <textPath href="#gmpBotArc" startOffset="50%" textAnchor="middle">
            PRACTICE
          </textPath>
        </text>
        <text x="40" y="42" textAnchor="middle" fill="#6b542b" fontSize="14" fontWeight="800">
          GMP
        </text>
        <text x="40" y="51" textAnchor="middle" fill="#6b542b" fontSize="6.2" fontWeight="700">
          CERTIFIED
        </text>
      </svg>
    </div>

    {/* AYUSH Approved Product */}
    <div className="trust-cert-item">
      <svg viewBox="0 0 80 80" width="64" height="64" className="trust-cert-svg">
        <circle cx="40" cy="40" r="36" fill="none" stroke="#7c6334" strokeWidth="1.8" />
        <circle cx="40" cy="40" r="24" fill="none" stroke="#7c6334" strokeWidth="1.2" />
        <defs>
          <path id="ayushTopArc" d="M 13,40 A 27,27 0 1,1 67,40" />
          <path id="ayushBotArc" d="M 15,43 A 26,26 0 0,0 65,43" />
        </defs>
        <text fill="#5c4823" fontSize="5.8" fontWeight="700" letterSpacing="0.6">
          <textPath href="#ayushTopArc" startOffset="50%" textAnchor="middle">
            AYUSH APPROVED PRODUCT
          </textPath>
        </text>
        <text fill="#5c4823" fontSize="6.5" fontWeight="700" letterSpacing="1.2">
          <textPath href="#ayushBotArc" startOffset="50%" textAnchor="middle">
            PRODUCT
          </textPath>
        </text>
        <text x="40" y="44" textAnchor="middle" fill="#6b542b" fontSize="11.5" fontWeight="800" letterSpacing="0.4">
          AYUSH
        </text>
      </svg>
    </div>

    {/* Make in India */}
    <div className="trust-cert-item trust-cert-makeinindia">
      <svg viewBox="0 0 120 68" width="94" height="54" className="trust-cert-svg">
        <path
          d="M22 46 L25 32 L18 26 L22 18 L34 15 L44 19 L62 18 L86 20 L102 25 L108 32 L102 39 L93 38 L95 49 L85 49 L82 39 L65 39 L63 49 L53 49 L52 38 L37 39 L34 49 L24 49 Z"
          fill="#6b542b"
          opacity="0.92"
        />
        <circle cx="63" cy="29" r="9.5" fill="none" stroke="#fdfaf5" strokeWidth="1.2" />
        <text x="63" y="32" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800" letterSpacing="0.6">
          MAKE IN INDIA
        </text>
      </svg>
    </div>
  </div>
);

