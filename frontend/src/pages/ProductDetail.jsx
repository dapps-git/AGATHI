import React, { useState, useEffect, useContext, Suspense, lazy } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, ShoppingCart, Check, ShieldCheck, Minus, Plus } from 'lucide-react';
import API from '../utils/api';
import AgadiChoornamShowcase from '../components/AgadiChoornamShowcase';
import { TrustCertificationBadges, TrustHighlightsStrip, UpiAppBadges } from '../components/PaymentIcons';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
const OrderModal = lazy(() => import('../components/OrderModal'));

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);

  const [product, setProduct] = useState(() => {
    if (location.state?.product) return location.state.product;
    try {
      const cached = localStorage.getItem('agadi_products_cache');
      if (cached) {
        const list = JSON.parse(cached);
        if (Array.isArray(list)) {
          const found = list.find(p => p._id === id);
          if (found) return found;
        }
      }
    } catch (e) {}
    return null;
  });
  const [loading, setLoading] = useState(!product);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    // Always start at the top of the product detail page, never scrolled down or near the footer
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    setTimeout(() => {
      window.scrollTo(0, 0);
    }, 50);

    const fetchProduct = async () => {
      try {
        const { data } = await API.get(`/products/${id}`);
        if (data) {
          setProduct(data);
          try {
            const cached = localStorage.getItem('agadi_products_cache');
            if (cached) {
              const list = JSON.parse(cached);
              if (Array.isArray(list)) {
                const idx = list.findIndex(p => p._id === id);
                if (idx !== -1) {
                  list[idx] = data;
                } else {
                  list.push(data);
                }
                localStorage.setItem('agadi_products_cache', JSON.stringify(list));
              }
            }
          } catch (storageErr) {}
        }
      } catch (err) {
        console.error('Failed to fetch product details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    const preloadTimer = setTimeout(() => {
      import('../components/OrderModal').catch(() => {});
    }, 1200);
    return () => clearTimeout(preloadTimer);
  }, [id]);

  const handleBuyNow = () => {
    if (user && user.isAdmin) {
      alert('Admin accounts cannot place orders. Please sign in with a customer account.');
      return;
    }
    setShowOrderModal(true);
  };

  // Full-layout skeleton if loading on direct link without cache
  if (loading && !product) {
    return (
      <div className="product-detail-page section-padding" style={{ paddingTop: '90px', minHeight: '80vh' }}>
        <div className="container">
          <div className="skeleton-box" style={{ width: '130px', height: '22px', marginBottom: '24px', borderRadius: '6px' }} />
          <div className="product-detail-layout" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px' }}>
            <div className="skeleton-box" style={{ width: '100%', aspectRatio: '1/1', borderRadius: '16px', minHeight: '320px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="skeleton-box" style={{ width: '75%', height: '32px', borderRadius: '8px' }} />
              <div className="skeleton-box" style={{ width: '35%', height: '28px', borderRadius: '8px' }} />
              <div className="skeleton-box" style={{ width: '100%', height: '70px', borderRadius: '8px' }} />
              <div className="skeleton-box" style={{ width: '100%', height: '48px', borderRadius: '10px', marginTop: '16px' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container section-padding text-center" style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <h2 style={{ color: 'var(--primary-green)', marginBottom: '12px' }}>Product Not Found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>The product you are looking for might have been removed or is unavailable.</p>
        <button onClick={() => navigate('/')} className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <ArrowLeft size={16} />
          <span>Back to Home</span>
        </button>
      </div>
    );
  }

  // Only show the inner page image directly
  const innerImage = (product.images && (product.images[1] || product.images[0])) || '/images/product-pouch.webp';

  const waMessage = `Hello, I'd like to ask a question about *${product.name}* (₹${product.price}).`;
  const waUrl = `https://wa.me/919539416003?text=${encodeURIComponent(waMessage)}`;

  return (
    <div className="product-detail-page section-padding" style={{ backgroundColor: 'var(--bg-color)', minHeight: '85vh', paddingTop: '86px' }}>
      <div className="container" style={{ maxWidth: '980px', padding: '0 16px' }}>
        {/* Back Link / Breadcrumb */}
        <div style={{ marginBottom: '18px', paddingTop: '4px' }}>
          <button
            onClick={() => navigate('/', { state: { scrollTo: 'products' } })}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              border: 'none',
              background: 'none',
              color: 'var(--primary-green)',
              fontWeight: '600',
              fontSize: '0.88rem',
              cursor: 'pointer',
              padding: '6px 0'
            }}
          >
            <ArrowLeft size={18} />
            <span>Back to Products</span>
          </button>
        </div>

        {/* Product Inner Card */}
        <div style={{
          background: '#ffffff',
          borderRadius: '10px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-sm)',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: 'minmax(300px, 1fr) 1.2fr',
          gap: '32px',
          padding: '24px'
        }} className="product-detail-grid">

          {/* Left: Inner Page Image Directly (border box removed) */}
          <div style={{
            width: '100%',
            aspectRatio: '1 / 1',
            borderRadius: '0',
            border: 'none',
            background: 'transparent',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0'
          }}>
            <img
              src={innerImage}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/images/product-pouch.webp';
              }}
            />
          </div>

          {/* Right: Product Info & Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Title */}
            <h1 style={{
              fontSize: '1.45rem',
              fontWeight: '700',
              color: '#1e293b',
              margin: 0,
              lineHeight: 1.28
            }}>
              {product.name}
            </h1>

            {/* Price */}
            <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              <div className="pd-price-row">
                {product.mrp && Number(product.mrp) > Number(product.price) && (
                  <span className="price-mrp-strike">₹{Number(product.mrp)}</span>
                )}
                <span className="price-selling">₹{Number(product.price)}</span>
              </div>
            </div>

            {/* Quantity + Add to Cart Row */}
            <div className="pd-qty-cart-row">
              <div className="pd-qty-stepper">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  const imgEl = document.querySelector('.product-detail-grid img') || e.currentTarget;
                  addToCart(product, quantity, false, imgEl);
                }}
                className="pd-add-to-cart-btn"
              >
                <ShoppingCart size={17} />
                <span>Add to cart</span>
              </button>
            </div>

            {/* Full-Width Buy It Now */}
            <button
              type="button"
              onClick={handleBuyNow}
              className="pd-buy-now-btn"
            >
              <UpiAppBadges />
              <span className="pd-buy-now-label">Buy it now</span>
            </button>

            {/* Full-Width Order on WhatsApp */}
            <a
              href={`https://wa.me/919539416003?text=${encodeURIComponent(
                `Hello, I'd like to order *${product.name}* (Qty: ${quantity}, Total: ₹${Number(product.price) * quantity}).`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="pd-whatsapp-btn"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#25D366" style={{ flexShrink: 0 }}>
                <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.978-.275-.1-.476-.15-.676.15-.2.301-.776.978-.952 1.179-.175.2-.351.226-.652.075-.301-.15-1.27-.468-2.42-1.493-.895-.798-1.5-1.784-1.676-2.085-.175-.301-.019-.464.132-.614.135-.135.301-.351.451-.527.151-.175.2-.301.301-.501.1-.2.05-.376-.025-.526-.075-.15-.676-1.63-.927-2.233-.244-.588-.492-.508-.676-.517l-.577-.01c-.2 0-.526.075-.802.376-.275.301-1.052 1.028-1.052 2.508 0 1.48 1.077 2.909 1.227 3.109.151.2 2.12 3.238 5.137 4.542.718.311 1.278.497 1.715.636.721.23 1.378.197 1.897.12.578-.087 1.78-.727 2.03-1.43.25-.702.25-1.304.175-1.43-.075-.125-.275-.2-.576-.351m-5.467 7.424h-.008a9.88 9.88 0 0 1-5.033-1.378l-.361-.214-3.741.982.999-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.885-9.886 9.885m8.413-18.297A11.815 11.815 0 0 0 12.005 0C5.495 0 .16 5.335.157 11.847c0 2.08.542 4.11 1.571 5.903L0 24l6.417-1.684a11.8 11.8 0 0 0 5.584 1.411h.005c6.514 0 11.847-5.336 11.85-11.849 0-3.167-1.233-6.146-3.477-8.39" />
              </svg>
              <span>Order on WhatsApp</span>
            </a>

            {/* GMP / AYUSH / Made in India Certifications */}
            <TrustCertificationBadges />

            {/* Description */}
            <div>
              <h4 style={{ fontSize: '0.82rem', fontWeight: '600', color: '#475569', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                About This Product
              </h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: '1.65', margin: 0 }}>
                {product.description}
              </p>
            </div>

            {/* Key Benefits */}
            {product.benefits && product.benefits.length > 0 && (
              <div style={{ background: '#fbfcfb', padding: '14px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--primary-green)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={15} /> Key Benefits & Features
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '6px' }}>
                  {product.benefits.map((benefit, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.82rem', color: '#334155' }}>
                      <Check size={14} style={{ color: 'var(--primary-green)', flexShrink: 0, marginTop: '2px' }} />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Agadi Choornam Detailed Showcase (moved from Home page) */}
      {product.name && product.name.toLowerCase().includes('choornam') && (
        <div style={{ marginTop: '32px' }}>
          <AgadiChoornamShowcase />
        </div>
      )}

      {/* Fast Shipping, Handmade in Kerala, Help on WhatsApp + Secure Payments (Last Section) */}
      <div className="container" style={{ maxWidth: '980px', padding: '0 16px 32px' }}>
        <TrustHighlightsStrip />
      </div>

      {/* Order Modal on Buy Now */}
      {showOrderModal && (
        <Suspense
          fallback={
            <div className="modal-overlay order-page-overlay">
              <div className="modal-container order-page-container" style={{ maxWidth: '540px', padding: '40px 24px', textAlign: 'center', color: '#5b6e31', fontWeight: 600 }}>
                Opening checkout...
              </div>
            </div>
          }
        >
          <OrderModal
            product={product}
            initialQuantity={quantity}
            onClose={() => setShowOrderModal(false)}
          />
        </Suspense>
      )}

      {/* Responsive Grid CSS for Product Detail */}
      <style>{`
        @media (max-width: 768px) {
          .product-detail-grid {
            grid-template-columns: 1fr !important;
            padding: 16px !important;
            gap: 20px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ProductDetail;
