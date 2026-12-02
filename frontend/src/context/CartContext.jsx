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

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(readInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {}
  }, [cartItems]);

  const addToCart = useCallback((product, quantity = 1, openDrawer = true) => {
    if (!product || !product._id) return;
    const qty = Math.max(1, Number(quantity) || 1);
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
          image: (product.images && product.images[0]) || '/images/product-pouch.webp',
          quantity: qty,
        },
      ];
    });
    if (openDrawer) setIsCartOpen(true);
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

