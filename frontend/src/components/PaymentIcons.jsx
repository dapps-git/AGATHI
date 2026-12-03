import React from 'react';
import { Truck, Leaf, Headphones, ShieldCheck, PackageCheck, Banknote, Lock } from 'lucide-react';

/** Compact overlapping UPI app badges (Paytm, PhonePe, GPay) */
export const UpiAppBadges = () => (
  <span className="upi-badges-group" aria-hidden="true">
    <span className="upi-badge-circle upi-badge-paytm">Paytm</span>
    <span className="upi-badge-circle upi-badge-phonepe">पे</span>
    <span className="upi-badge-circle upi-badge-gpay">
      <svg viewBox="0 0 24 24" width="12" height="12" aria-label="Google Pay">
        <path d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.5c-.2 1.3-1 2.4-2.1 3.1v2.6h3.4c2-1.8 3-4.5 3-7.6z" fill="#4285F4" />
        <path d="M12 22c2.8 0 5.1-.9 6.8-2.5l-3.4-2.6c-.9.6-2.1 1-3.4 1-2.6 0-4.8-1.8-5.6-4.2H2.9v2.7C4.6 19.8 8 22 12 22z" fill="#34A853" />
        <path d="M6.4 13.7c-.2-.6-.3-1.1-.3-1.7s.1-1.2.3-1.7V7.6H2.9C2.3 8.9 2 10.4 2 12s.3 3.1.9 4.4l3.5-2.7z" fill="#FBBC05" />
        <path d="M12 6.1c1.5 0 2.9.5 3.9 1.5l2.9-2.9C17.1 3 14.8 2 12 2 8 2 4.6 4.2 2.9 7.6l3.5 2.7c.8-2.4 3-4.2 5.6-4.2z" fill="#EA4335" />
      </svg>
    </span>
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

/** Trust & Certification logos (GMP Certified, AYUSH Standard, Made in India) */
export const TrustCertificationBadges = () => (
  <div className="trust-cert-row" aria-label="Product Certifications">
    <div className="trust-cert-badge-wrap">
      <img
        src="/images/badges/gmp-certified.jpg"
        alt="GMP Certified"
        className="trust-cert-logo-img"
      />
    </div>
    <div className="trust-cert-badge-wrap">
      <img
        src="/images/badges/ayush-standard.png"
        alt="AYUSH Standard Quality"
        className="trust-cert-logo-img"
      />
    </div>
    <div className="trust-cert-badge-wrap trust-cert-badge-wrap--india">
      <img
        src="/images/badges/made-in-india.jpg"
        alt="Made in India"
        className="trust-cert-logo-img trust-cert-logo-img--india"
      />
    </div>
  </div>
);

/** Storefront Trust & Security Highlights Strip (Fast Shipping, Herbal, 24x7 Support + Secure Payments, Quality Packaging) */
export const TrustHighlightsStrip = () => (
  <div className="trust-highlights-wrap">
    <div className="trust-highlights-grid">
      <div className="trust-hl-item">
        <div className="trust-hl-icon-box">
          <Truck size={22} strokeWidth={1.8} />
        </div>
        <div className="trust-hl-title">Fast Shipping</div>
        <div className="trust-hl-sub">Ready to Dispatch</div>
      </div>

      <div className="trust-hl-item">
        <div className="trust-hl-icon-box">
          <Leaf size={22} strokeWidth={1.8} />
        </div>
        <div className="trust-hl-title">Herbal</div>
        <div className="trust-hl-sub">Handmade in Kerala</div>
      </div>

      <a
        href="https://wa.me/919539416003"
        target="_blank"
        rel="noopener noreferrer"
        className="trust-hl-item trust-hl-link"
      >
        <div className="trust-hl-icon-box">
          <Headphones size={22} strokeWidth={1.8} />
        </div>
        <div className="trust-hl-title">24×7</div>
        <div className="trust-hl-sub">Help on WhatsApp</div>
      </a>
    </div>

    <div className="trust-security-strip">
      <a
        href="https://wa.me/919539416003?text=Hello,%20I%20would%20like%20to%20place%20a%20COD%20order."
        target="_blank"
        rel="noopener noreferrer"
        className="trust-sec-item trust-hl-link"
      >
        <Banknote size={20} strokeWidth={1.9} />
        <span>COD via WhatsApp</span>
      </a>
      <div className="trust-sec-item">
        <ShieldCheck size={20} strokeWidth={1.9} />
        <span>Secure Payments</span>
      </div>
      <div className="trust-sec-item">
        <PackageCheck size={20} strokeWidth={1.9} />
        <span>Quality Packaging</span>
      </div>
    </div>
  </div>
);


/** Crisp brand payment logos strip (GPay, PhonePe, Paytm, UPI, Visa, Mastercard, RuPay) */
export const AcceptedPaymentsStrip = () => (
  <div className="accepted-payments-wrap" aria-label="Accepted Payment Methods">
    <div className="accepted-payments-caption">
      <Lock size={12} />
      <span>100% Secured Payments via Razorpay</span>
    </div>
    <div className="accepted-payments-logos">
      {/* Google Pay */}
      <span className="ap-logo-pill" title="Google Pay">
        <svg viewBox="0 0 46 20" width="38" height="16" aria-label="GPay">
          <path d="M9.6 10.2c0-.5 0-1-.1-1.4H5v2.7h2.6c-.1.6-.5 1.2-1 1.5v1.3h1.6c1-.9 1.4-2.2 1.4-4.1z" fill="#4285F4" />
          <path d="M5 14.9c1.3 0 2.4-.4 3.2-1.2l-1.6-1.3c-.4.3-1 .5-1.6.5-1.3 0-2.3-.9-2.7-2H.7v1.3C1.5 13.8 3.1 14.9 5 14.9z" fill="#34A853" />
          <path d="M2.3 10.9c-.1-.3-.2-.6-.2-.9s.1-.6.2-.9V7.8H.7C.3 8.5.1 9.2.1 10s.2 1.5.6 2.2l1.6-1.3z" fill="#FBBC05" />
          <path d="M5 7.1c.7 0 1.4.2 1.9.7l1.4-1.4C7.4 5.6 6.3 5.1 5 5.1c-1.9 0-3.5 1.1-4.3 2.7l1.6 1.3C2.7 8 3.7 7.1 5 7.1z" fill="#EA4335" />
          <text x="13" y="13.5" fill="#5F6368" fontSize="9.5" fontWeight="700" fontFamily="Arial, sans-serif">Pay</text>
        </svg>
      </span>

      {/* PhonePe */}
      <span className="ap-logo-pill" title="PhonePe">
        <svg viewBox="0 0 64 20" width="54" height="16" aria-label="PhonePe">
          <circle cx="9" cy="10" r="8" fill="#5F259F" />
          <text x="9" y="13.5" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700" fontFamily="Arial, sans-serif">पे</text>
          <text x="20" y="13.5" fill="#5F259F" fontSize="8.5" fontWeight="700" fontFamily="Arial, sans-serif">PhonePe</text>
        </svg>
      </span>

      {/* Paytm */}
      <span className="ap-logo-pill" title="Paytm">
        <svg viewBox="0 0 48 20" width="40" height="16" aria-label="Paytm">
          <text x="2" y="13.8" fill="#002E6E" fontSize="10" fontWeight="800" fontFamily="Arial, sans-serif">Pay</text>
          <text x="21" y="13.8" fill="#00BAF2" fontSize="10" fontWeight="800" fontFamily="Arial, sans-serif">tm</text>
        </svg>
      </span>

      {/* UPI */}
      <span className="ap-logo-pill" title="UPI">
        <svg viewBox="0 0 42 20" width="34" height="16" aria-label="UPI">
          <text x="2" y="13.5" fill="#4B5563" fontSize="10" fontWeight="800" fontStyle="italic" fontFamily="Arial, sans-serif">UPI</text>
          <polygon points="27,5 32,10 27,15" fill="#FF7900" />
          <polygon points="31,5 36,10 31,15" fill="#097969" />
        </svg>
      </span>

      {/* VISA */}
      <span className="ap-logo-pill" title="Visa">
        <svg viewBox="0 0 40 20" width="34" height="16" aria-label="VISA">
          <text x="20" y="14" textAnchor="middle" fill="#1A1F71" fontSize="11" fontWeight="900" fontStyle="italic" fontFamily="Arial, sans-serif">VISA</text>
        </svg>
      </span>

      {/* Mastercard */}
      <span className="ap-logo-pill" title="Mastercard">
        <svg viewBox="0 0 32 20" width="28" height="16" aria-label="Mastercard">
          <circle cx="12" cy="10" r="6.5" fill="#EB001B" />
          <circle cx="20" cy="10" r="6.5" fill="#F79E1B" fillOpacity="0.88" />
        </svg>
      </span>

      {/* RuPay */}
      <span className="ap-logo-pill" title="RuPay">
        <svg viewBox="0 0 50 20" width="42" height="16" aria-label="RuPay">
          <text x="2" y="13.5" fill="#1D428A" fontSize="9.5" fontWeight="800" fontStyle="italic" fontFamily="Arial, sans-serif">RuPay</text>
          <polygon points="39,6 44,10 39,14" fill="#FF6B00" />
          <polygon points="42,6 47,10 42,14" fill="#138808" />
        </svg>
      </span>
    </div>
  </div>
);
