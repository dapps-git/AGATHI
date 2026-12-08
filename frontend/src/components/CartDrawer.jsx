import React, { useContext, useState, useEffect, Suspense, lazy } from 'react';
import { X, Trash2, ShoppingBag, Minus, Plus, ChevronRight, Check } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { UpiAppBadges } from './PaymentIcons';
import API from '../utils/api';
const OrderModal = lazy(() => import('./OrderModal'));

const CartDrawer = () => {
  const {
    cartItems,
    cartCount,
    cartTotal,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState(() => {
    try {
      const cached = localStorage.getItem('agadi_products_cache');
      const parsed = cached ? JSON.parse(cached) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!isCartOpen || catalogProducts.length > 0) return;
    let mounted = true;
    API.get('/products?card=1')
      .then(({ data }) => {
        if (mounted && Array.isArray(data) && data.length > 0) {
          setCatalogProducts(data);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [isCartOpen, catalogProducts.length]);

  if (!isCartOpen && !showCheckoutModal) return null;

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    setIsCartOpen(false);
    setShowCheckoutModal(true);
  };

  const cartIds = new Set(cartItems.map((i) => i._id));
  const recommendedProducts = catalogProducts.filter((p) => !cartIds.has(p._id)).slice(0, 6);

  const mrpTotal = cartItems.reduce((sum, item) => {
    const unitMrp = item.mrp && Number(item.mrp) > Number(item.price) ? Number(item.mrp) : Number(item.price);
    return sum + unitMrp * (item.quantity || 1);
  }, 0);
  const totalSavings = Math.max(0, mrpTotal - cartTotal);

  return (
    <>
      {isCartOpen && (
        <div className="cart-drawer-overlay" onClick={() => setIsCartOpen(false)}>
          <aside
            className="cart-drawer"
            onClick={(e) => e.stopPropagation()}
            aria-label="Your Cart"
          >
            {/* Header */}
            <div className="cart-drawer-header">
              <div className="cart-drawer-title-wrap">
                <h2 className="cart-drawer-title">Your Cart</h2>
                <span className="cart-drawer-count-pill">{cartCount}</span>
              </div>
              <button
                type="button"
                className="cart-drawer-close"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close Cart"
              >
                <X size={20} />
              </button>
            </div>

            {/* Green Trust Highlight Bar */}
            <div className="cart-trust-ribbon">
              <span><Check size={13} /> Free Shipping</span>
              <span><Check size={13} /> Ready to Dispatch</span>
              <span><Check size={13} /> COD via WhatsApp</span>
            </div>

            {/* Scrollable Body */}
            <div className="cart-drawer-body">
              {cartItems.length === 0 ? (
                <div className="cart-drawer-empty">
                  <ShoppingBag size={44} strokeWidth={1.4} />
                  <p>Your cart is empty</p>
                  <span>Add products to get started with your Ayurvedic wellness journey.</span>
                </div>
              ) : (
                <div className="cart-items-list">
                  {cartItems.map((item) => {
                    const hasMrp = item.mrp && Number(item.mrp) > Number(item.price);
                    return (
                      <div key={item._id} className="cart-item-row">
                        <div className="cart-item-thumb-wrap">
                          <img
                            src={item.image || '/images/product-pouch.webp'}
                            alt={item.name}
                            className="cart-item-thumb"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = '/images/product-pouch.webp';
                            }}
                          />
                          <span className="cart-item-qty-badge">{item.quantity}</span>
                        </div>

                        <div className="cart-item-info">
                          <div className="cart-item-top">
                            <h4 className="cart-item-name">{item.name}</h4>
                            <button
                              type="button"
                              className="cart-item-remove"
                              onClick={() => removeFromCart(item._id)}
                              aria-label={`Remove ${item.name}`}
                              title="Remove item"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>

                          <div className="cart-item-bottom-row">
                            <div className="cart-item-price-col">
                              <span className="cart-item-selling">₹{Number(item.price) * item.quantity}</span>
                              {hasMrp && (
                                <span className="cart-item-mrp">₹{Number(item.mrp) * item.quantity}</span>
                              )}
                            </div>

                            <div className="qty-stepper-box">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item._id, item.quantity - 1)}
                                aria-label="Decrease quantity"
                              >
                                <Minus size={14} />
                              </button>
                              <span>{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item._id, item.quantity + 1)}
                                aria-label="Increase quantity"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Recommended for You Horizontal Strip */}
              {recommendedProducts.length > 0 && (
                <div className="cart-rec-section">
                  <div className="cart-rec-heading">Recommended for You</div>
                  <div className="cart-rec-strip">
                    {recommendedProducts.map((rec) => {
                      const hasMrp = rec.mrp && Number(rec.mrp) > Number(rec.price);
                      const discountPct = hasMrp
                        ? Math.round(((Number(rec.mrp) - Number(rec.price)) / Number(rec.mrp)) * 100)
                        : 0;
                      return (
                        <div key={rec._id} className="cart-rec-card">
                          {discountPct > 0 && (
                            <span className="cart-rec-off-badge">{discountPct}% OFF</span>
                          )}
                          <img
                            src={(rec.images && rec.images[0]) || '/images/product-pouch.webp'}
                            alt={rec.name}
                            className="cart-rec-img"
                          />
                          <div className="cart-rec-name" title={rec.name}>
                            {rec.name}
                          </div>
                          <div className="cart-rec-price-row">
                            <span className="cart-rec-price">₹{rec.price}</span>
                            {hasMrp && <span className="cart-rec-mrp">₹{rec.mrp}</span>}
                          </div>
                          <button
                            type="button"
                            className="cart-rec-add-btn"
                            onClick={() => addToCart(rec, 1, true)}
                          >
                            + Add
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Breakdown + Checkout */}
            {cartItems.length > 0 && (
              <div className="cart-drawer-footer">
                <div className="cart-breakdown-row">
                  <span>Subtotal</span>
                  <span>₹{mrpTotal.toFixed(2)}</span>
                </div>
                {totalSavings > 0 && (
                  <div className="cart-breakdown-row cart-discount-row">
                    <span>Discount Savings</span>
                    <span>-₹{totalSavings.toFixed(2)}</span>
                  </div>
                )}
                <div className="cart-breakdown-row">
                  <span>Shipping</span>
                  <span style={{ color: '#15803d', fontWeight: 600 }}>FREE</span>
                </div>
                <div className="cart-total-row cart-total-row--bold">
                  <span className="cart-total-label">Total</span>
                  <span className="cart-total-amount">₹{cartTotal.toFixed(2)}</span>
                </div>
                <button
                  type="button"
                  className="cart-checkout-btn"
                  onClick={handleCheckout}
                >
                  <UpiAppBadges />
                  <span className="cart-checkout-label">CHECKOUT</span>
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {showCheckoutModal && (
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
            cartItems={cartItems}
            user={user}
            onOrderSuccess={() => {
              clearCart();
            }}
            onClose={() => setShowCheckoutModal(false)}
          />
        </Suspense>
      )}
    </>
  );
};

export default CartDrawer;
