import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingBag, Search, Package, Truck, ShieldCheck, Zap, MessageCircle } from 'lucide-react';
import { CartContext } from '../context/CartContext';

const Navbar = () => {
  const { cartCount, setIsCartOpen } = useContext(CartContext);
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (sectionId) => {
    setIsOpen(false);
    if (sectionId === 'results') {
      navigate('/results');
      return;
    }
    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: sectionId } });
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        const offset = 68; // height of fixed navbar
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = element.getBoundingClientRect().top;
        const elementPosition = elementRect - bodyRect;
        const offsetPosition = elementPosition - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth',
        });
      }
    }
  };

  const handleLogoClick = () => {
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  };

  const isTransparent = location.pathname === '/' && !isScrolled;

  return (
    <>
      <div className="top-announcement-bar" aria-label="Store highlights">
        <div className="top-announcement-track">
          <span className="top-ann-item"><Truck size={13} /> All India Delivery</span>
          <span className="top-ann-dot">•</span>
          <span className="top-ann-item"><MessageCircle size={13} /> COD Through WhatsApp</span>
          <span className="top-ann-dot">•</span>
          <span className="top-ann-item"><ShieldCheck size={13} /> 100% Secured Payment</span>
          <span className="top-ann-dot">•</span>
          <span className="top-ann-item"><Zap size={13} /> Dispatched in 2 Days</span>
          <span className="top-ann-dot">•</span>
          <span className="top-ann-item"><Truck size={13} /> All India Delivery</span>
          <span className="top-ann-dot">•</span>
          <span className="top-ann-item"><MessageCircle size={13} /> COD Through WhatsApp</span>
          <span className="top-ann-dot">•</span>
          <span className="top-ann-item"><ShieldCheck size={13} /> 100% Secured Payment</span>
          <span className="top-ann-dot">•</span>
          <span className="top-ann-item"><Zap size={13} /> Dispatched in 2 Days</span>
        </div>
      </div>

      <nav className={`navbar ${isTransparent ? 'navbar--transparent' : 'navbar--solid'}`}>
      <div className="container nav-container">
        {/* Mobile Left Controls: Hamburger + Search/Shop */}
        <div className="nav-mobile-left">
          <button
            className={`hamburger ${isOpen ? 'open' : ''}`}
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <button
            type="button"
            className="nav-icon-btn nav-mobile-search"
            onClick={() => handleNavClick('products')}
            aria-label="Browse Products"
          >
            <Search size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }} className="logo-link">
          <img
            src="/images/logo.webp"
            alt="Agadi Naturals Logo"
            className="logo-img"
            onClick={handleLogoClick}
            style={{ cursor: 'pointer' }}
          />
        </div>

        {/* Mobile Right Controls: Orders + Cart */}
        <div className="nav-mobile-right">
          <button
            type="button"
            className="nav-icon-btn"
            onClick={() => {
              setIsOpen(false);
              navigate('/orders');
            }}
            aria-label="My Orders"
            title="My Orders"
          >
            <Package size={20} />
          </button>
          <button
            type="button"
            className="nav-icon-btn nav-cart-btn"
            onClick={() => setIsCartOpen(true)}
            aria-label="Open Cart"
          >
            <ShoppingBag size={21} />
            {cartCount > 0 && <span className="nav-cart-badge">{cartCount}</span>}
          </button>
        </div>

        <ul className={`nav-menu ${isOpen ? 'open' : ''}`}>
          <li>
            <button onClick={() => handleNavClick('hero')} className="nav-link">
              Home
            </button>
          </li>
          <li>
            <button onClick={() => handleNavClick('products')} className="nav-link">
              Products
            </button>
          </li>
          <li>
            <button onClick={() => handleNavClick('results')} className="nav-link">
              Results
            </button>
          </li>
          <li>
            <button
              onClick={() => {
                setIsOpen(false);
                navigate('/enquiry');
              }}
              className="nav-link nav-link--enquiry"
            >
              Enquiry
            </button>
          </li>
          <li>
            <button
              onClick={() => {
                setIsOpen(false);
                navigate('/orders');
              }}
              className="nav-link"
            >
              Orders
            </button>
          </li>
          <li>
            <button onClick={() => handleNavClick('contact')} className="nav-link">
              Contact
            </button>
          </li>
          <li className="nav-desktop-cart-item">
            <button
              type="button"
              className="nav-icon-btn nav-cart-btn"
              onClick={() => {
                setIsOpen(false);
                setIsCartOpen(true);
              }}
              aria-label="Open Cart"
              title="Cart"
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && <span className="nav-cart-badge">{cartCount}</span>}
            </button>
          </li>
        </ul>
      </div>
    </nav>
    </>
  );
};

export default Navbar;
