import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, setToken, getStoredToken } from '../services/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [cart, setCart] = useState({ items: [], subtotal: 0, count: 0 });
  const [wishlist, setWishlist] = useState([]);
  const [notifications, setNotifications] = useState({ notifications: [], unread_count: 0 });
  const [toast, setToast] = useState(null);
  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tt_recent') || '[]'); } catch { return []; }
  });

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast((t) => (t && t.message === message ? null : t)), 3200);
  }, []);

  const refreshCart = useCallback(async () => {
    if (!getStoredToken()) { setCart({ items: [], subtotal: 0, count: 0 }); return; }
    try {
      const data = await api.get('/cart/');
      setCart(data);
    } catch { /* ignore */ }
  }, []);

  const refreshWishlist = useCallback(async () => {
    if (!getStoredToken()) { setWishlist([]); return; }
    try {
      const data = await api.get('/wishlist/');
      setWishlist(data);
    } catch { /* ignore */ }
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!getStoredToken()) { setNotifications({ notifications: [], unread_count: 0 }); return; }
    try {
      const data = await api.get('/notifications/');
      setNotifications(data);
    } catch { /* ignore */ }
  }, []);

  const refreshAll = useCallback(() => {
    refreshCart();
    refreshWishlist();
    refreshNotifications();
  }, [refreshCart, refreshWishlist, refreshNotifications]);

  useEffect(() => {
    (async () => {
      const token = getStoredToken();
      if (token) {
        try {
          const me = await api.get('/me/');
          setUser(me);
          refreshAll();
        } catch {
          setToken(null);
          setUser(null);
        }
      }
      setAuthReady(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (username, password) => {
    const data = await api.post('/login/', { username, password }, { auth: false });
    setToken(data.token);
    setUser(data.user);
    refreshAll();
    return data.user;
  };

  const register = async (payload) => {
    const data = await api.post('/register/', payload, { auth: false });
    setToken(data.token);
    setUser(data.user);
    refreshAll();
    return data.user;
  };

  const logout = async () => {
    try { await api.post('/logout/', {}); } catch { /* ignore */ }
    setToken(null);
    setUser(null);
    setCart({ items: [], subtotal: 0, count: 0 });
    setWishlist([]);
    setNotifications({ notifications: [], unread_count: 0 });
  };

  const addToCart = async (productId, quantity = 1) => {
    await api.post('/cart/', { product_id: productId, quantity });
    await refreshCart();
    showToast('Added to cart', 'success');
  };

  const updateCartItem = async (itemId, quantity) => {
    await api.patch('/cart/', { item_id: itemId, quantity });
    await refreshCart();
  };

  const removeCartItem = async (itemId) => {
    await api.del('/cart/', { item_id: itemId });
    await refreshCart();
  };

  const toggleWishlist = async (productId) => {
    const exists = wishlist.some((w) => w.product === productId);
    if (exists) {
      await api.del('/wishlist/', { product_id: productId });
      showToast('Removed from wishlist', 'info');
    } else {
      await api.post('/wishlist/', { product_id: productId });
      showToast('Added to wishlist', 'success');
    }
    await refreshWishlist();
  };

  const trackRecentlyViewed = useCallback((product) => {
    setRecentlyViewed((prev) => {
      const next = [product, ...prev.filter((p) => p.id !== product.id)].slice(0, 8);
      localStorage.setItem('tt_recent', JSON.stringify(next));
      return next;
    });
  }, []);

  const value = {
    user, authReady, login, register, logout,
    cart, wishlist, notifications,
    refreshCart, refreshWishlist, refreshNotifications, refreshAll,
    addToCart, updateCartItem, removeCartItem, toggleWishlist,
    recentlyViewed, trackRecentlyViewed,
    toast, showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
