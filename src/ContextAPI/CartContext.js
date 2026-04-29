import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    const sanitizedProduct = {
      ...product,
      gstRate: product.gstRate ?? 18,
      taxcode: product.taxcode ?? '',
    };
    setCart((prevCart) => [...prevCart, sanitizedProduct]);
  };

  const removeFromCart = (uniqueNumber) => {
    setCart((prevCart) =>
        prevCart.filter((item) => item.uniqueNumber !== uniqueNumber)
    );
};

const clearCart = () => {
  setCart([]);
};

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};
