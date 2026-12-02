import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, CalendarClock, Send, ShoppingBag } from 'lucide-react';

const formatShortDate = (date) =>
  date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const OrderItemView = ({ order, showHeader = true, onContinueShopping }) => {
  const orderDate = order.createdAt ? new Date(order.createdAt) : new Date();
  const estStart = new Date(orderDate);
  estStart.setDate(estStart.getDate() + 5);
  const estEnd = new Date(orderDate);
  estEnd.setDate(estEnd.getDate() + 14);
  const items = Array.isArray(order.items) && order.items.length > 0 ? order.items : [];

  return (
    <div className="oc-flat-block">
      {showHeader ? (
        <div className="oc-flat-header">
          <CheckCircle2 size={32} className="oc-flat-check" />
          <h1 className="oc-flat-title">Order Confirmed</h1>
          <p className="oc-flat-sub">
            Thank you, {order.customer?.name || 'Customer'}. Your payment is verified.
          </p>
        </div>
      ) : (
        <div className="oc-flat-order-top">
          <span className="oc-flat-status">Confirmed &amp; Paid</span>
          <span className="oc-flat-date">{formatShortDate(orderDate)}</span>
        </div>
      )}

      {/* Simple Estimated Delivery Row */}
      <div className="oc-flat-delivery">
        <CalendarClock size={18} />
        <div>
          <strong>Estimated Delivery:</strong> {formatShortDate(estStart)} – {formatShortDate(estEnd)} (within 2 weeks)
        </div>
      </div>

      {/* Above-the-fold Action Buttons (visible without scrolling) */}
      <div className="oc-flat-actions" style={{ marginBottom: '16px' }}>
        {order.waUrl && (
          <a
            href={order.waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="oc-flat-btn oc-flat-btn--primary"
          >
            <Send size={14} />
            <span>Send on WhatsApp</span>
          </a>
        )}
        {onContinueShopping && (
          <button
            type="button"
            onClick={onContinueShopping}
            className="oc-flat-btn oc-flat-btn--outline"
          >
            <ShoppingBag size={14} />
            <span>Continue Shopping</span>
          </button>
        )}
      </div>

      {/* Simple Order & Payment IDs */}
      <div className="oc-flat-meta">
        <div><span>Order ID:</span> {order.orderId || '—'}</div>
        <div><span>Payment ID:</span> {order.paymentId || '—'}</div>
      </div>

      {/* Ordered Items */}
      <div className="oc-flat-section">
        <div className="oc-flat-label">Items Ordered</div>
        {items.map((item, idx) => (
          <div key={idx} className="oc-flat-item">
            <div className="oc-flat-item-left">
              {item.image && <img src={item.image} alt={item.name} className="oc-flat-thumb" />}
              <div>
                <div className="oc-flat-item-name">{item.name}</div>
                <div className="oc-flat-item-qty">Qty: {item.quantity || 1}</div>
              </div>
            </div>
            <div className="oc-flat-item-price">
              Rs. {(Number(item.price || 0) * (item.quantity || 1)).toFixed(2)}
            </div>
          </div>
        ))}
        <div className="oc-flat-total">
          <span>Total Paid (Free Shipping)</span>
          <strong>Rs. {Number(order.amount || 0).toFixed(2)}</strong>
        </div>
      </div>

      {/* Delivery Address */}
      {order.customer && (
        <div className="oc-flat-section" style={{ marginBottom: 0 }}>
          <div className="oc-flat-label">Delivery Address</div>
          <p className="oc-flat-address">
            <strong>{order.customer.name}</strong> • {order.customer.phone}
            <br />
            {order.customer.address}
            {order.customer.landmark ? ` (${order.customer.landmark})` : ''}, {order.customer.district},{' '}
            {order.customer.state} – {order.customer.pinCode}
          </p>
        </div>
      )}
    </div>
  );
};

const OrderConfirmed = ({ showAllOrders = false }) => {
  const location = useLocation();
  const navigate = useNavigate();

  if (showAllOrders) {
    let orders = [];
    try {
      const savedList = JSON.parse(localStorage.getItem('agadi_my_orders') || '[]');
      if (Array.isArray(savedList) && savedList.length > 0) {
        orders = savedList;
      } else {
        const last = localStorage.getItem('agadi_last_order');
        if (last) orders = [JSON.parse(last)];
      }
    } catch {}

    return (
      <div className="oc-flat-page">
        <div className="oc-flat-inner">
          <div className="oc-flat-page-bar">
            <h1 className="oc-flat-page-title">My Orders</h1>
            <button onClick={() => navigate('/')} className="oc-flat-btn oc-flat-btn--outline">
              <ShoppingBag size={14} />
              <span>Shop</span>
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="oc-flat-empty">
              <ShoppingBag size={36} />
              <p>No orders placed yet.</p>
              <button onClick={() => navigate('/')} className="oc-flat-btn oc-flat-btn--primary">
                <span>Browse Products</span>
              </button>
            </div>
          ) : (
            orders.map((ord, i) => <OrderItemView key={ord.orderId || i} order={ord} showHeader={false} />)
          )}
        </div>
      </div>
    );
  }

  let order = location.state?.order || null;
  if (!order) {
    try {
      const saved = localStorage.getItem('agadi_last_order');
      if (saved) order = JSON.parse(saved);
    } catch {}
  }

  if (!order) {
    return (
      <div className="oc-flat-page">
        <div className="oc-flat-inner oc-flat-empty">
          <ShoppingBag size={36} />
          <p>No recent order found.</p>
          <button onClick={() => navigate('/')} className="oc-flat-btn oc-flat-btn--primary">
            <span>Continue Shopping</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="oc-flat-page">
      <div className="oc-flat-inner">
        <OrderItemView
          order={order}
          showHeader={true}
          onContinueShopping={() => navigate('/')}
        />
      </div>
    </div>
  );
};

export default OrderConfirmed;
