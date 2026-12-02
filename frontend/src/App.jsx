import React, { useContext, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { AdminAuthProvider, AdminAuthContext } from './context/AdminAuthContext';

// Public Components & Pages
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';
import Home from './pages/Home';

const Results = lazy(() => import('./pages/Results'));
const Policies = lazy(() => import('./pages/Policies'));
const Enquiry = lazy(() => import('./pages/Enquiry'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const OrderConfirmed = lazy(() => import('./pages/OrderConfirmed'));

// Admin Components & Pages (lazy-loaded so storefront stays lightweight)
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

// ─── Admin Route Guard (uses AdminAuthContext, NOT AuthContext) ───────────────
const AdminRoute = ({ children }) => {
  const { admin, loading } = useContext(AdminAuthContext);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '1.2rem', color: '#2F4F1E' }}>
        Loading Admin Panel...
      </div>
    );
  }

  if (!admin || !admin.isAdmin) {
    return <Navigate to="/admin-login" replace />;
  }

  return children;
};

// ─── Public App Layout (uses AuthContext for customers only) ──────────────────
function PublicAppContent() {
  const location = useLocation();
  const hideLayout = false;

  // Scroll to top on every route change across all pages
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Set --vh CSS variable without triggering zoom on vertical iOS scroll
  useEffect(() => {
    let lastWidth = typeof window !== 'undefined' ? window.innerWidth : 0;
    const setVh = () => {
      // On iOS Safari, scrolling collapses the address bar which fires resize.
      // Only recalculate when window width changes (e.g. device rotation).
      if (typeof window !== 'undefined' && window.innerWidth !== lastWidth) {
        lastWidth = window.innerWidth;
        document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
      }
    };
    if (typeof window !== 'undefined') {
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
      window.addEventListener('resize', setVh);
      window.addEventListener('orientationchange', () => {
        setTimeout(() => {
          document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
        }, 200);
      });
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', setVh);
      }
    };
  }, []);

  return (
    <div className="app-layout" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {!hideLayout && <Navbar />}
      {!hideLayout && <CartDrawer />}
      <main style={{ flexGrow: 1 }}>
        <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/enquiry" element={<Enquiry />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/order-confirmed" element={<OrderConfirmed />} />
            <Route path="/orders" element={<OrderConfirmed showAllOrders={true} />} />
            <Route path="/results" element={<Results />} />
            <Route path="/policies" element={<Policies />} />
            <Route path="/privacy-policy" element={<Policies />} />
            <Route path="/terms-and-conditions" element={<Policies />} />
            <Route path="/refund-policy" element={<Policies />} />
            <Route path="/shipping-policy" element={<Policies />} />
            {/* Catch-all → home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      {!hideLayout && <Footer />}
    </div>
  );
}

// ─── Admin App Layout (uses AdminAuthContext, no public navbar/footer) ────────
function AdminAppContent() {
  return (
    <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#2F4F1E' }}>Loading...</div>}>
      <Routes>
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        {/* Redirect unknown admin paths back to admin login */}
        <Route path="*" element={<Navigate to="/admin-login" replace />} />
      </Routes>
    </Suspense>
  );
}

// ─── Root App: decides public vs admin based on path ─────────────────────────
function AppRouter() {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');

  if (isAdminPath) {
    return (
      <AdminAuthProvider>
        <AdminAppContent />
      </AdminAuthProvider>
    );
  }

  return (
    <AuthProvider>
      <CartProvider>
        <PublicAppContent />
      </CartProvider>
    </AuthProvider>
  );
}

function App() {
  return (
    <Router>
      <AppRouter />
    </Router>
  );
}

export default App;
