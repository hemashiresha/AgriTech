import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartService } from '../services/agriService';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  totalDiscount: 0,
  totalAmount: 0,
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const toast = useToast();
  const [cart, setCart] = useState(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setCart(EMPTY_CART);
      return;
    }
    try {
      setCartLoading(true);
      const res = await cartService.get();
      setCart(res.data.data || EMPTY_CART);
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setCartLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    if (!user) {
      toast.info('Please sign in to add products to your cart');
      return false;
    }
    try {
      const res = await cartService.add(productId, quantity);
      setCart(res.data.data);
      toast.success(res.data.message || 'Added to cart');
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add item to cart');
      return false;
    }
  };

  const updateQuantity = async (productId, quantity) => {
    try {
      const res = await cartService.update(productId, quantity);
      setCart(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update cart');
    }
  };

  const removeItem = async (productId) => {
    try {
      const res = await cartService.remove(productId);
      setCart(res.data.data);
      toast.info('Removed item from cart');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove item');
    }
  };

  const clearCart = async () => {
    try {
      const res = await cartService.clear();
      setCart(res.data.data || EMPTY_CART);
    } catch {
      setCart(EMPTY_CART);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartLoading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
