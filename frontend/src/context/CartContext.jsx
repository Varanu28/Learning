import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { cartApi, extractErrorMessage } from '../api/endpoints';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'ordni_guest_cart';

const readGuestCart = () => {
  try {
    return JSON.parse(localStorage.getItem(GUEST_CART_KEY)) || [];
  } catch {
    return [];
  }
};

const writeGuestCart = (items) => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

const guestItemId = (productId, size, color) => `${productId}::${size}::${color || ''}`;

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadServerCart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await cartApi.get();
      setItems(res.data.cart.items);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const mergeGuestCartIntoServer = useCallback(async () => {
    const guestItems = readGuestCart();
    if (guestItems.length === 0) return;
    for (const item of guestItems) {
      try {
        await cartApi.addItem({
          productId: item.product,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
        });
      } catch {
        // skip items that fail (e.g. out of stock) and continue merging the rest
      }
    }
    writeGuestCart([]);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      mergeGuestCartIntoServer().then(loadServerCart);
    } else {
      setItems(readGuestCart());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const addItem = useCallback(
    async (product, { size, color = '', quantity = 1 }) => {
      setError('');
      if (isAuthenticated) {
        try {
          const res = await cartApi.addItem({ productId: product._id, size, color, quantity });
          setItems(res.data.cart.items);
          return { success: true };
        } catch (err) {
          const message = extractErrorMessage(err);
          setError(message);
          return { success: false, message };
        }
      }

      const variant = product.variants.find((v) => v.size === size);
      if (!variant || variant.stock < quantity) {
        const message = 'Selected size is out of stock';
        setError(message);
        return { success: false, message };
      }

      const id = guestItemId(product._id, size, color);
      const current = readGuestCart();
      const existing = current.find((i) => i._id === id);
      let next;
      if (existing) {
        next = current.map((i) => (i._id === id ? { ...i, quantity: i.quantity + quantity } : i));
      } else {
        next = [
          ...current,
          {
            _id: id,
            product: product._id,
            slug: product.slug,
            name: product.name,
            image: product.images?.[0] || '',
            price: product.price,
            size,
            color,
            quantity,
          },
        ];
      }
      writeGuestCart(next);
      setItems(next);
      return { success: true };
    },
    [isAuthenticated]
  );

  const updateQuantity = useCallback(
    async (itemId, quantity) => {
      if (isAuthenticated) {
        const res = await cartApi.updateItem(itemId, { quantity });
        setItems(res.data.cart.items);
        return;
      }
      const next = readGuestCart().map((i) => (i._id === itemId ? { ...i, quantity } : i));
      writeGuestCart(next);
      setItems(next);
    },
    [isAuthenticated]
  );

  const removeItem = useCallback(
    async (itemId) => {
      if (isAuthenticated) {
        const res = await cartApi.removeItem(itemId);
        setItems(res.data.cart.items);
        return;
      }
      const next = readGuestCart().filter((i) => i._id !== itemId);
      writeGuestCart(next);
      setItems(next);
    },
    [isAuthenticated]
  );

  const clearCart = useCallback(async () => {
    if (isAuthenticated) {
      const res = await cartApi.clear();
      setItems(res.data.cart.items);
      return;
    }
    writeGuestCart([]);
    setItems([]);
  }, [isAuthenticated]);

  const totals = useMemo(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return { itemCount, subtotal };
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      loading,
      error,
      ...totals,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      refresh: isAuthenticated ? loadServerCart : () => setItems(readGuestCart()),
    }),
    [items, loading, error, totals, addItem, updateQuantity, removeItem, clearCart, isAuthenticated, loadServerCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
