import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  PackageCheck,
  Truck,
  CalendarClock,
  MapPin,
  Phone,
  Send,
  ShoppingBag,
  ShieldCheck,
} from 'lucide-react';

const formatShortDate = (date) =>
  date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const OrderCard = ({ order, showHeader = true }) => {
  const orderDate = order.createdAt ? new Date(order.createdAt) : new Date();
  const estStart = new Date(orderDate);
  estStart.setDate(estStart.getDate() + 5);
  const estEnd = new Date(orderDate);
  estEnd.setDate(estEnd.getDate() + 14);
  const items = Array.isArray(order.items) && order.items.length > 0 ? order.items : [];

  return (
    <div className="oc-card" style={{ marginBottom: '20px' }}>
      {showHeader ? (
        <div className="oc-header">
          <div className="oc-check-badge">
            <CheckCircle2 size={42} />
          </div>
          <span className="oc-paid-pill">
            <ShieldCheck size={14} /> Payment Verified &amp; Confirmed
          </span>
          <h1 className="oc-title">Thank you, {order.customer?.name || 'Customer'}!</h1>
          <p className="oc-subtitle">
            Your order has been confirmed and received by our Kerala Ayurveda team.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
          <span className="oc-paid-pill" style={{ marginBottom: 0 }}>
            <ShieldCheck size={14} /> Paid &amp; Confirmed
          </span>
          <span style={{ fontSize: '0.82rem', color: '#6b7280' }}>
            Ordered on {formatShortDate(orderDate)}
          </span>
        </div>
      )}

      {/* Estimated Delivery Highlight Banner */}
      <div className="oc-delivery-banner">
        <div className="oc-delivery-icon">
          <CalendarClock size={24} />
        </div>
        <div>
          <div className="oc-delivery-label">Estimated Delivery (Within 2 Weeks)</div>
          <div className="oc-delivery-dates">
            {formatShortDate(estStart)} – {formatShortDate(estEnd)}
          </div>
          <div className="oc-delivery-note">Dispatched within 1–2 business days from Kerala</div>
        </div>
      </div>

      {/* Real Order Progress Tracker */}
      <div className="oc-timeline">
        <div className="oc-step oc-step--done">
          <div className="oc-step-dot"><CheckCircle2 size={15} /></div>
          <div className="oc-step-text">
            <strong>Order Confirmed</strong>
            <span>{formatShortDate(orderDate)}</span>
          </div>
        </div>
        <div className="oc-step">
          <div className="oc-step-dot"><PackageCheck size={15} /></div>
          <div className="oc-step-text">
            <strong>Freshly Packed</strong>
            <span>Quality checked</span>
          </div>
        </div>
        <div className="oc-step">
          <div className="oc-step-dot"><Truck size={15} /></div>
          <div className="oc-step-text">
            <strong>Dispatched &amp; Delivered</strong>
            <span>Within 2 weeks</span>
          </div>
        </div>
      </div>

      {/* Order & Payment IDs */}
      <div className="oc-meta-grid">
        <div className="oc-meta-box">
          <span className="oc-meta-label">Order ID</span>
          <span className="oc-meta-value">{order.orderId || '—'}</span>
        </div>
        <div className="oc-meta-box">
          <span className="oc-meta-label">Payment ID</span>
          <span className="oc-meta-value">{order.paymentId || '—'}</span>
        </div>
      </div>

      {/* Items Ordered */}
      <div className="oc-section">
        <h3 className="oc-section-title">Ordered Items</h3>
        <div className="oc-items-list">
          {items.map((item, idx) => (
            <div key={idx} className="oc-item-row">
              <div className="oc-item-left">
                {item.image && (
                  <img src={item.image} alt={item.name} className="oc-item-thumb" />
                )}
                <div>
                  <div className="oc-item-name">{item.name}</div>
                  <div className="oc-item-qty">Qty: {item.quantity || 1}</div>
                </div>
              </div>
              <div className="oc-item-price">
                Rs. {(Number(item.price || 0) * (item.quantity || 1)).toFixed(2)}
              </div>
            </div>
          ))}
        </div>
        <div className="oc-total-row">
          <span>Total Paid (Free Shipping)</span>
          <strong>Rs. {Number(order.amount || 0).toFixed(2)}</strong>
        </div>
      </div>

      {/* Delivery Address */}
      {order.customer && (
        <div className="oc-section">
          <h3 className="oc-section-title">Delivery Details</h3>
          <div className="oc-address-card">
            <div className="oc-addr-line">
              <MapPin size={16} />
              <span>
                <strong>{order.customer.name}</strong>
                <br />
                {order.customer.address}
                {order.customer.landmark ? ` (${order.customer.landmark})` : ''}
                <br />
                {order.customer.district}, {order.customer.state} – {order.customer.pinCode}
              </span>
            </div>
            <div className="oc-addr-line">
              <Phone size={15} />
              <span>
                {order.customer.phone}
                {order.customer.alternatePhone ? ` / ${order.customer.alternatePhone}` : ''}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Action */}
      {order.waUrl && (
        <div className="oc-actions" style={{ marginTop: '14px' }}>
          <a
            href={order.waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary oc-wa-btn"
          >
            <Send size={17} />
            <span>Send Confirmation on WhatsApp</span>
          </a>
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
      <div className="order-confirmed-page">
        <div className="container" style={{ maxWidth: '720px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
            <h1 style={{ fontSize: '1.45rem', fontWeight: '700', color: '#111827', margin: 0 }}>
              My Orders
            </h1>
            <button onClick={() => navigate('/')} className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '0.86rem' }}>
              <ShoppingBag size={15} />
              <span>Continue Shopping</span>
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="oc-card text-center" style={{ padding: '40px 20px' }}>
              <ShoppingBag size={42} style={{ color: '#94a3b8', marginBottom: '12px' }} />
              <h3 style={{ color: '#1e293b', margin: '0 0 8px' }}>No Orders Yet</h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>
                Once you place an order, your confirmed items and delivery tracking will appear here.
              </p>
              <button onClick={() => navigate('/')} className="btn btn-primary">
                <span>Browse Products</span>
              </button>
            </div>
          ) : (
            orders.map((ord, i) => <OrderCard key={ord.orderId || i} order={ord} showHeader={false} />)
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
      <div className="container section-padding text-center" style={{ minHeight: '70vh', paddingTop: '110px' }}>
        <h2 style={{ color: 'var(--primary-green)', marginBottom: '12px' }}>No Recent Order Found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
          Explore our authentic Ayurvedic formulations and place an order anytime.
        </p>
        <button onClick={() => navigate('/')} className="btn btn-primary">
          <ShoppingBag size={16} />
          <span>Continue Shopping</span>
        </button>
      </div>
    );
  }

  return (
    <div className="order-confirmed-page">
      <div className="container" style={{ maxWidth: '720px' }}>
        <OrderCard order={order} showHeader={true} />
        <div style={{ textAlign: 'center', marginTop: '8px' }}>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn btn-outline oc-home-btn"
          >
            <ShoppingBag size={17} />
            <span>Continue Shopping</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmed;
