import React, { useState, useEffect, useCallback, useContext, useRef, Suspense, lazy } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Phone, MessageSquare, MessageCircle, MapPin, Mail, ArrowRight, ShieldCheck, Dumbbell, Apple, UtensilsCrossed, Star, X, Leaf, Users2, Users, Video, Stethoscope, Mic, Play, Pause, TrendingUp, Sun, Moon, Volume2, ShoppingCart } from 'lucide-react';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';
import { TrustHighlightsStrip } from '../components/PaymentIcons';
const OrderModal = lazy(() => import('../components/OrderModal'));
import { AuthContext } from '../context/AuthContext';
import reviewImages from '../utils/reviewImages';
import CUSTOMER_VOICE_REVIEWS from '../utils/defaultVoiceReviews';
import { getDynamicReviews, isBrokenReviewUrl } from '../utils/reviewStorage';

const getReviewImgSrc = (img) => {
  if (!img) return '/images/product-pouch.webp';
  const url = typeof img === 'object' && img.url ? img.url : img;
  if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('/')) return url;
  return `/review/${url}`;
};

const REVIEWS = [
  {
    name: 'Suresh Kumar',
    location: 'Wayanad, Kerala',
    text: 'I was struggling with low weight and weak appetite for years. After using Agadi Choorna for 2 months, I gained 6 kgs naturally. My digestion is much better now!',
    rating: 5,
  },
  {
    name: 'Anjali Menon',
    location: 'Ernakulam, Kerala',
    text: 'Highly recommended! Unlike other weight gain powders, this did not cause any bloating or side-effects. It is 100% natural, and the taste is very earthy and herbal.',
    rating: 5,
  },
];

const getInitialProducts = () => {
  try {
    const cached = localStorage.getItem('agadi_products_cache');
    if (cached) {
      const parsed = JSON.parse(cached);
      const isStaleFallback =
        Array.isArray(parsed) &&
        parsed.length === 1 &&
        parsed[0]?._id === '6a63821d848b68b7cd25b23d';
      if (Array.isArray(parsed) && parsed.length > 0 && !isStaleFallback) {
        return parsed;
      }
    }
  } catch (e) {}
  return [];
};

let memoryProducts = getInitialProducts();

const Home = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [products, setProducts] = useState(memoryProducts || []);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(!memoryProducts || memoryProducts.length === 0);

  // Hero image slider state
  const [slideIndex, setSlideIndex] = useState(0);
  const sliderImages = [
    '/images/product-pouch.webp',
    '/images/product-pouch-alt.webp'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prevIndex) => (prevIndex + 1) % sliderImages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);
  const [contactSuccess, setContactSuccess] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [visibleCount, setVisibleCount] = useState(12);
  const [selectedImage, setSelectedImage] = useState(null);
  const [customerReviewImages, setCustomerReviewImages] = useState(reviewImages);

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 12);
  };

  const location = useLocation();

  const onScrollTo = useCallback((sectionId) => {
    const doScroll = () => {
      const element = document.getElementById(sectionId);
      if (element) {
        const offset = 70;
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = element.getBoundingClientRect().top;
        const elementPosition = elementRect - bodyRect;
        const offsetPosition = Math.max(0, elementPosition - offset);

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth',
        });
      }
    };
    setTimeout(doScroll, 80);
    setTimeout(doScroll, 250);
  }, []);

  // Handle routing scroll state
  useEffect(() => {
    if (location.state && location.state.scrollTo) {
      onScrollTo(location.state.scrollTo);
    }
  }, [location, onScrollTo]);

  // Fetch products dynamically from backend API (with skeleton loading and memory cache)
  useEffect(() => {
    let isMounted = true;
    const fetchProducts = async () => {
      if (!memoryProducts || memoryProducts.length === 0) {
        setLoading(true);
      }
      try {
        let data = null;
        if (window.__AGADI_PRODUCTS_PREFETCH__) {
          const prefetchPromise = window.__AGADI_PRODUCTS_PREFETCH__;
          window.__AGADI_PRODUCTS_PREFETCH__ = null;
          data = await prefetchPromise;
        }
        if (!Array.isArray(data) || data.length === 0) {
          const res = await API.get('/products?card=1');
          data = res.data;
        }
        const isOldFallback =
          Array.isArray(data) &&
          data.length === 1 &&
          data[0]?._id === '6a63821d848b68b7cd25b23d';
        if (data && Array.isArray(data) && data.length > 0 && !isOldFallback && isMounted) {
          memoryProducts = data;
          setProducts(data);
          try {
            localStorage.setItem('agadi_products_cache', JSON.stringify(data));
          } catch (storageErr) {}
        }
      } catch (error) {
        console.error('Failed to load products from API:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchProducts();
    return () => { isMounted = false; };
  }, []);

  // Fetch dynamic review images (merges with static reviewImages)
  useEffect(() => {
    const fetchReviewImages = async () => {
      let localDynUrls = [];
      try {
        const stored = await getDynamicReviews();
        localDynUrls = stored.map(i => i.url).filter(u => u && !isBrokenReviewUrl(u));
      } catch (e) {}

      try {
        const { data } = await API.get('/review-images');
        const apiItems = (data && Array.isArray(data)) ? data : [];

        const isDyn = (item) => {
          if (!item) return false;
          const url = typeof item === 'object' ? item.url : item;
          if (isBrokenReviewUrl(url)) return false;
          if (typeof item === 'string') return item.startsWith('data:') || item.startsWith('http');
          if (item.isDefault === false) return true;
          if (item.url?.startsWith('data:') || item.url?.startsWith('http')) return true;
          return false;
        };

        const dynFromApi = apiItems.filter(isDyn).map(i => (typeof i === 'object' && i.url ? i.url : i)).filter(u => !isBrokenReviewUrl(u));
        const defaultFromApi = apiItems.filter(i => !isDyn(i)).map(i => (typeof i === 'object' && i.url ? i.url : i)).filter(u => !isBrokenReviewUrl(u));

        const seen = new Set();
        const combined = [];

        // 1. Dynamic review images FIRST
        for (const url of [...localDynUrls, ...dynFromApi]) {
          if (url && !seen.has(url) && !isBrokenReviewUrl(url)) {
            seen.add(url);
            combined.push(url);
          }
        }

        // 2. Default static reviews
        const staticList = defaultFromApi.length > 0 ? defaultFromApi : reviewImages;
        for (const item of staticList) {
          const url = typeof item === 'object' && item.url ? item.url : item;
          const cleanKey = url.replace(/^\/review\//, '');
          if (!seen.has(cleanKey) && !seen.has(url) && !isBrokenReviewUrl(url)) {
            seen.add(cleanKey);
            seen.add(url);
            combined.push(url);
          }
        }

        if (combined.length > 0) {
          setCustomerReviewImages(combined);
        }
      } catch (err) {
        if (localDynUrls.length > 0) {
          const seen = new Set();
          const combined = [];
          for (const url of localDynUrls) {
            if (url && !seen.has(url) && !isBrokenReviewUrl(url)) {
              seen.add(url);
              combined.push(url);
            }
          }
          for (const url of reviewImages) {
            const cleanKey = url.replace(/^\/review\//, '');
            if (!seen.has(cleanKey) && !seen.has(url) && !isBrokenReviewUrl(url)) {
              seen.add(cleanKey);
              seen.add(url);
              combined.push(url);
            }
          }
          if (combined.length > 0) {
            setCustomerReviewImages(combined);
          }
        }
      }
    };
    fetchReviewImages();
  }, []);

  // Auto-open order modal if user clicked Buy Now as a guest and has logged in
  useEffect(() => {
    const savedProductId = localStorage.getItem('selectedProductId');
    if (savedProductId && user && !user.isAdmin && products.length > 0) {
      const prod = products.find(p => p._id === savedProductId);
      if (prod) {
        setSelectedProduct(prod);
      }
      localStorage.removeItem('selectedProductId');
    }
  }, [user, products]);

  const handleBuyNow = (product) => {
    if (!user) {
      localStorage.setItem('selectedProductId', product._id);
      navigate('/login');
    } else if (user.isAdmin) {
      alert('Admin accounts cannot place orders. Please log out and sign in with a customer account.');
    } else {
      setSelectedProduct(product);
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSuccess(true);
    setContactForm({ name: '', email: '', message: '' });
    setTimeout(() => setContactSuccess(false), 5000);
  };

  const handleContactChange = (e) => {
    setContactForm({
      ...contactForm,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div>
      {/* Hero Section */}
      <section id="hero" className="hero">
        <div
          className="hero-banner-wrap"
          onClick={() => {
            const element = document.getElementById('products');
            if (element) window.scrollTo({ top: element.offsetTop - 80, behavior: 'smooth' });
          }}
          style={{ cursor: 'pointer' }}
          title="Click to view our products"
        >
          {/* Desktop hero image */}
          <img
            src="/images/hero-banner.webp"
            alt="Agadi Choornam - Natural Weight Gain The Ayurvedic Way"
            className="hero-banner-img"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          {/* Mobile hero image */}
          <img
            src="/images/mobilehero.jpg"
            alt="Agadi Naturals - Natural Care for Hair, Skin & Body"
            className="hero-banner-img-mobile"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          {/* Mobile-only: centered editorial hero text at top */}
          <div className="hero-mobile-text-overlay">
            <h1 className="hero-mobile-heading">
              Rooted in <span className="hero-mobile-heading-italic">Ayurveda</span>
            </h1>
            <div className="hero-mobile-divider" />
            <p className="hero-mobile-subtext">
              Simple care, naturally inspired
            </p>
          </div>

          {/* Mobile-only: buttons at bottom of hero section */}
          <div className="hero-mobile-cta">
            <a
              href="https://wa.me/919539416003?text=Hello,%20I'd%20like%20to%20get%20expert%20guidance%20on%20Agadi%20Naturals."
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="hero-mobile-btn"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#25D366" style={{ flexShrink: 0 }}>
                <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.978-.275-.1-.476-.15-.676.15-.2.301-.776.978-.952 1.179-.175.2-.351.226-.652.075-.301-.15-1.27-.468-2.42-1.493-.895-.798-1.5-1.784-1.676-2.085-.175-.301-.019-.464.132-.614.135-.135.301-.351.451-.527.151-.175.2-.301.301-.501.1-.2.05-.376-.025-.526-.075-.15-.676-1.63-.927-2.233-.244-.588-.492-.508-.676-.517l-.577-.01c-.2 0-.526.075-.802.376-.275.301-1.052 1.028-1.052 2.508 0 1.48 1.077 2.909 1.227 3.109.151.2 2.12 3.238 5.137 4.542.718.311 1.278.497 1.715.636.721.23 1.378.197 1.897.12.578-.087 1.78-.727 2.03-1.43.25-.702.25-1.304.175-1.43-.075-.125-.275-.2-.576-.351m-5.467 7.424h-.008a9.88 9.88 0 0 1-5.033-1.378l-.361-.214-3.741.982.999-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.885-9.886 9.885m8.413-18.297A11.815 11.815 0 0 0 12.005 0C5.495 0 .16 5.335.157 11.847c0 2.08.542 4.11 1.571 5.903L0 24l6.417-1.684a11.8 11.8 0 0 0 5.584 1.411h.005c6.514 0 11.847-5.336 11.85-11.849 0-3.167-1.233-6.146-3.477-8.39" />
              </svg>
              <span>WhatsApp Support</span>
            </a>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const element = document.getElementById('products');
                if (element) window.scrollTo({ top: element.offsetTop - 80, behavior: 'smooth' });
              }}
              className="hero-mobile-btn hero-mobile-btn--outline"
            >
              <ShoppingCart size={15} />
              <span>Shop Now</span>
            </button>
          </div>
        </div>

        {/* Desktop-only: green bar below image */}
        <div className="hero-banner-cta">
          <button
            onClick={() => {
              const element = document.getElementById('products');
              if (element) window.scrollTo({ top: element.offsetTop - 80, behavior: 'smooth' });
            }}
            className="btn btn-primary hero-banner-btn"
          >
            <ShoppingCart size={18} />
            <span>Order Now</span>
          </button>
          <a
            href="https://wa.me/919539416003?text=Hello,%20I'd%20like%20to%20get%20expert%20guidance%20on%20Agadi%20Choornam."
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline hero-banner-btn"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#25D366" style={{ flexShrink: 0 }}>
              <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.978-.275-.1-.476-.15-.676.15-.2.301-.776.978-.952 1.179-.175.2-.351.226-.652.075-.301-.15-1.27-.468-2.42-1.493-.895-.798-1.5-1.784-1.676-2.085-.175-.301-.019-.464.132-.614.135-.135.301-.351.451-.527.151-.175.2-.301.301-.501.1-.2.05-.376-.025-.526-.075-.15-.676-1.63-.927-2.233-.244-.588-.492-.508-.676-.517l-.577-.01c-.2 0-.526.075-.802.376-.275.301-1.052 1.028-1.052 2.508 0 1.48 1.077 2.909 1.227 3.109.151.2 2.12 3.238 5.137 4.542.718.311 1.278.497 1.715.636.721.23 1.378.197 1.897.12.578-.087 1.78-.727 2.03-1.43.25-.702.25-1.304.175-1.43-.075-.125-.275-.2-.576-.351m-5.467 7.424h-.008a9.88 9.88 0 0 1-5.033-1.378l-.361-.214-3.741.982.999-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.885-9.886 9.885m8.413-18.297A11.815 11.815 0 0 0 12.005 0C5.495 0 .16 5.335.157 11.847c0 2.08.542 4.11 1.571 5.903L0 24l6.417-1.684a11.8 11.8 0 0 0 5.584 1.411h.005c6.514 0 11.847-5.336 11.85-11.849 0-3.167-1.233-6.146-3.477-8.39" />
            </svg>
            <span>WhatsApp Support</span>
          </a>
        </div>
      </section>

      {/* Product Section */}
      <section id="products" className="products section-padding" style={{ backgroundColor: 'var(--card-bg)' }}>
        <div className="container" style={{ maxWidth: '100%', padding: '0 24px' }}>
          <div className="text-center">
            <h2 className="section-title">Our Premium Formulations</h2>
            <p className="section-subtitle">
              Choose the package that aligns with your goal. Freshly processed herbs sealed for freshness.
            </p>
          </div>

          {loading ? (
            <div className="products-grid">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                <div key={n} className="product-card" style={{ padding: '10px' }}>
                  <div className="skeleton-box" style={{ width: '100%', aspectRatio: '1 / 1', borderRadius: '6px' }} />
                  <div className="skeleton-box" style={{ width: '80%', height: '14px', borderRadius: '4px', marginTop: '10px' }} />
                  <div className="skeleton-box" style={{ width: '45%', height: '18px', borderRadius: '4px', marginTop: '6px' }} />
                  <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
                    <div className="skeleton-box" style={{ width: '34px', height: '32px', borderRadius: '6px' }} />
                    <div className="skeleton-box" style={{ flex: 1, height: '32px', borderRadius: '6px' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="products-grid">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} onBuyNow={handleBuyNow} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Reviews Section */}
      <section className="reviews section-padding">
        <div className="container" style={{ maxWidth: '100%', padding: '0' }}>
          <div className="text-center" style={{ padding: '0 24px' }}>
            <h2 className="section-title">What Our Customers Say</h2>
            <p className="section-subtitle">
              Real results reported by real people from across Kerala.
            </p>
          </div>

          {/* Animated sliding train (Marquee) */}
          <div className="reviews-marquee-container">
            <div className="reviews-marquee-track">
              {customerReviewImages.slice(0, 18).map((img, i) => (
                <img
                  key={i}
                  src={getReviewImgSrc(img)}
                  alt="Customer Review screenshot"
                  className="marquee-img"
                  onClick={() => setSelectedImage(img)}
                  onError={e => { e.currentTarget.style.display = 'none'; }}
                />
              ))}
              {/* Duplicate list for seamless infinite loop */}
              {customerReviewImages.slice(0, 18).map((img, i) => (
                <img
                  key={`dup-${i}`}
                  src={getReviewImgSrc(img)}
                  alt="Customer Review screenshot"
                  className="marquee-img"
                  onClick={() => setSelectedImage(img)}
                  onError={e => { e.currentTarget.style.display = 'none'; }}
                />
              ))}
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <button onClick={() => navigate('/results')} className="view-all-results-link">
              View All 10,000+ Customer Results &rarr;
            </button>
          </div>
        </div>
      </section>

      {/* Store Trust & Security Strip */}
      <section style={{ padding: '24px 16px', background: '#ffffff', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9' }}>
        <div className="container" style={{ maxWidth: '820px' }}>
          <TrustHighlightsStrip />
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="contact section-padding">
        <div className="container">
          <div className="text-center">
            <h2 className="section-title">Connect With Us</h2>
            <p className="section-subtitle">
              Have questions about dosage or duration? Reach out to our Ayurvedic practitioners.
            </p>
          </div>

          <div className="contact-grid">
            <div className="contact-info">
              <a href="https://wa.me/919539416003?text=Hello,%20I'd%20like%20to%20place%20an%20order%20for%20Agadi%20Choornam." target="_blank" rel="noopener noreferrer" className="contact-card">
                <div className="contact-icon-wrapper" style={{ color: '#25D366' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.978-.275-.1-.476-.15-.676.15-.2.301-.776.978-.952 1.179-.175.2-.351.226-.652.075-.301-.15-1.27-.468-2.42-1.493-.895-.798-1.5-1.784-1.676-2.085-.175-.301-.019-.464.132-.614.135-.135.301-.351.451-.527.151-.175.2-.301.301-.501.1-.2.05-.376-.025-.526-.075-.15-.676-1.63-.927-2.233-.244-.588-.492-.508-.676-.517l-.577-.01c-.2 0-.526.075-.802.376-.275.301-1.052 1.028-1.052 2.508 0 1.48 1.077 2.909 1.227 3.109.151.2 2.12 3.238 5.137 4.542.718.311 1.278.497 1.715.636.721.23 1.378.197 1.897.12.578-.087 1.78-.727 2.03-1.43.25-.702.25-1.304.175-1.43-.075-.125-.275-.2-.576-.351m-5.467 7.424h-.008a9.88 9.88 0 0 1-5.033-1.378l-.361-.214-3.741.982.999-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.885-9.886 9.885m8.413-18.297A11.815 11.815 0 0 0 12.005 0C5.495 0 .16 5.335.157 11.847c0 2.08.542 4.11 1.571 5.903L0 24l6.417-1.684a11.8 11.8 0 0 0 5.584 1.411h.005c6.514 0 11.847-5.336 11.85-11.849 0-3.167-1.233-6.146-3.477-8.39" />
                  </svg>
                </div>
                <div className="contact-details">
                  <h4>WhatsApp Order Support</h4>
                  <p>Chat directly with our support team to place orders or ask queries.</p>
                  <strong style={{ color: 'var(--primary-green)', fontSize: '0.9rem', display: 'block', marginTop: '6px' }}>Click to chat &rarr;</strong>
                </div>
              </a>

              <a href="tel:+919539416003" className="contact-card">
                <div className="contact-icon-wrapper">
                  <Phone size={24} />
                </div>
                <div className="contact-details">
                  <h4>Phone Hotline</h4>
                  <p>Call directly to consult with our healthcare advisors.</p>
                  <strong style={{ color: 'var(--primary-green)', fontSize: '0.9rem', display: 'block', marginTop: '6px' }}>+91 95394 16003 &rarr;</strong>
                </div>
              </a>

              <div className="contact-card">
                <div className="contact-icon-wrapper">
                  <MapPin size={24} />
                </div>
                <div className="contact-details">
                  <h4>Store Address</h4>
                  <p style={{ lineHeight: '1.45', margin: 0, color: 'var(--text-muted)' }}>
                    <strong style={{ color: 'var(--text-color)', display: 'block', marginBottom: '2px' }}>AGADI STORE</strong>
                    Flat No: 15/363<br />
                    Chembra, Pallipuram<br />
                    Muthuthala, Palakkad<br />
                    Kerala – 679304<br />
                    India
                  </p>
                </div>
              </div>
            </div>

            <div className="contact-form-container">
              <h3>Drop Us a Message</h3>
              {contactSuccess && (
                <div className="alert alert-success">Your message has been sent successfully. We will get back to you soon!</div>
              )}
              <form onSubmit={handleContactSubmit}>
                <div className="form-group">
                  <label htmlFor="contact-name">Your Name</label>
                  <input
                    type="text"
                    id="contact-name"
                    name="name"
                    value={contactForm.name}
                    onChange={handleContactChange}
                    placeholder="Enter your name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="contact-email">Email Address (Optional)</label>
                  <input
                    type="email"
                    id="contact-email"
                    name="email"
                    value={contactForm.email}
                    onChange={handleContactChange}
                    placeholder="name@example.com"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    value={contactForm.message}
                    onChange={handleContactChange}
                    placeholder="Tell us what you need..."
                    rows={4}
                    style={{ resize: 'none' }}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Call Button */}
      <a href="tel:+919539416003" className="floating-call" aria-label="Call Support Now">
        <Phone size={20} />
      </a>

      {/* Order Modal */}
      {selectedProduct && (
        <Suspense fallback={null}>
          <OrderModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
        </Suspense>
      )}

      {/* Lightbox Modal */}
      {selectedImage && (
        <div className="lightbox-overlay" onClick={() => setSelectedImage(null)}>
          <div className="lightbox-container" onClick={(e) => e.stopPropagation()}>
            <button className="lightbox-close" onClick={() => setSelectedImage(null)} aria-label="Close image zoom">
              <X size={28} />
            </button>
            <img src={getReviewImgSrc(selectedImage)} alt="Customer Result Zoomed" className="lightbox-img" />
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
