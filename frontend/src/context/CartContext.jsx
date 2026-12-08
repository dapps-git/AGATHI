import React, { createContext, useState, useEffect, useCallback } from 'react';

export const CartContext = createContext();

const CART_STORAGE_KEY = 'agadi_cart_items';

const readInitialCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
};

const flyToCart = (sourceEl, imageSrc) => {
  if (typeof document === 'undefined') return;
  const cartBtn = document.querySelector('.nav-cart-btn');
  if (!cartBtn) return;

  const cartRect = cartBtn.getBoundingClientRect();
  const srcRect = sourceEl
    ? sourceEl.getBoundingClientRect()
    : { left: window.innerWidth / 2 - 24, top: window.innerHeight / 2 - 24, width: 48, height: 48 };

  const startSize = Math.min(Math.max(srcRect.width * 0.65, 44), 90);
  const startX = srcRect.left + srcRect.width / 2 - startSize / 2;
  const startY = srcRect.top + srcRect.height / 2 - startSize / 2;

  const targetX = cartRect.left + cartRect.width / 2 - 12;
  const targetY = cartRect.top + cartRect.height / 2 - 12;

  const flyer = document.createElement('img');
  flyer.src = imageSrc || '/images/product-pouch.webp';
  flyer.alt = '';
  flyer.style.position = 'fixed';
  flyer.style.left = `${startX}px`;
  flyer.style.top = `${startY}px`;
  flyer.style.width = `${startSize}px`;
  flyer.style.height = `${startSize}px`;
  flyer.style.objectFit = 'contain';
  flyer.style.borderRadius = '12px';
  flyer.style.background = '#ffffff';
  flyer.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.18)';
  flyer.style.zIndex = '9999';
  flyer.style.pointerEvents = 'none';
  flyer.style.transition = 'transform 0.58s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.58s ease';
  flyer.style.transform = 'translate3d(0, 0, 0) scale(1)';
  flyer.style.opacity = '1';
  document.body.appendChild(flyer);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const dx = targetX - startX;
      const dy = targetY - startY;
      flyer.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.24)`;
      flyer.style.opacity = '0.25';
    });
  });

  setTimeout(() => {
    flyer.remove();
    cartBtn.classList.remove('cart-bump');
    void cartBtn.offsetWidth;
    cartBtn.classList.add('cart-bump');
    setTimeout(() => cartBtn.classList.remove('cart-bump'), 360);
  }, 590);
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(readInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {}
  }, [cartItems]);

  const addToCart = useCallback((product, quantity = 1, openDrawer = false, sourceEl = null) => {
    if (!product || !product._id) return;
    const qty = Math.max(1, Number(quantity) || 1);
    const imgSrc = (product.images && product.images[0]) || '/images/product-pouch.webp';
    setCartItems((prev) => {
      const existingIdx = prev.findIndex((item) => item._id === product._id);
      if (existingIdx !== -1) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: updated[existingIdx].quantity + qty,
        };
        return updated;
      }
      return [
        ...prev,
        {
          _id: product._id,
          name: product.name,
          price: Number(product.price),
          mrp: product.mrp ? Number(product.mrp) : undefined,
          image: imgSrc,
          quantity: qty,
        },
      ];
    });
    if (openDrawer) {
      setIsCartOpen(true);
    } else {
      flyToCart(sourceEl, imgSrc);
    }
  }, []);

  const updateQuantity = useCallback((productId, newQuantity) => {
    const qty = Number(newQuantity);
    if (qty <= 0) {
      setCartItems((prev) => prev.filter((item) => item._id !== productId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item._id === productId ? { ...item, quantity: qty } : item))
    );
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCartItems((prev) => prev.filter((item) => item._id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * (item.quantity || 1),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

