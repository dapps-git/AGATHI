import React, { useContext, useState } from 'react';
import { X, Trash2, ShoppingBag, Minus, Plus } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import OrderModal from './OrderModal';

const CartDrawer = () => {
  const {
    cartItems,
    cartCount,
    cartTotal,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  if (!isCartOpen && !showCheckoutModal) return null;

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    setIsCartOpen(false);
    setShowCheckoutModal(true);
  };

  return (
    <>
      {isCartOpen && (
        <div className="cart-drawer-overlay" onClick={() => setIsCartOpen(false)}>
          <aside
            className="cart-drawer"
            onClick={(e) => e.stopPropagation()}
            aria-label="Shopping Cart"
          >
            <div className="cart-drawer-header">
              <div className="cart-drawer-title-wrap">
                <h2 className="cart-drawer-title">Cart</h2>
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

            <div className="cart-drawer-body">
              {cartItems.length === 0 ? (
                <div className="cart-drawer-empty">
                  <ShoppingBag size={44} strokeWidth={1.4} />
                  <p>Your cart is empty</p>
                  <span>Add products to get started with your Ayurvedic wellness journey.</span>
                </div>
              ) : (
                <div className="cart-items-list">
                  {cartItems.map((item) => (
                    <div key={item._id} className="cart-item-row">
                      <img
                        src={item.image || '/images/product-pouch.webp'}
                        alt={item.name}
                        className="cart-item-thumb"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = '/images/product-pouch.webp';
                        }}
                      />
                      <div className="cart-item-info">
                        <div className="cart-item-top">
                          <h4 className="cart-item-name">{item.name}</h4>
                          <span className="cart-item-line-price">
                            Rs. {(Number(item.price) * item.quantity).toFixed(2)}
                          </span>
                        </div>
                        <div className="cart-item-unit-price">
                          Rs. {Number(item.price).toFixed(2)}
                        </div>
                        <div className="cart-item-controls">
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
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="cart-drawer-footer">
                <div className="cart-total-row">
                  <span className="cart-total-label">Estimated total</span>
                  <span className="cart-total-amount">Rs. {cartTotal.toFixed(2)} INR</span>
                </div>
                <p className="cart-tax-note">
                  Free shipping included. Pay securely via UPI, Cards &amp; Netbanking.
                </p>
                <button
                  type="button"
                  className="cart-checkout-btn"
                  onClick={handleCheckout}
                >
                  <span className="cart-checkout-label">Checkout</span>
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {showCheckoutModal && (
        <OrderModal
          cartItems={cartItems}
          user={user}
          onOrderSuccess={() => {
            clearCart();
          }}
          onClose={() => setShowCheckoutModal(false)}
        />
      )}
    </>
  );
};

export default CartDrawer;

