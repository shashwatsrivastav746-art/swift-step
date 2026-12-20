import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "./AuthContext.jsx";

const CartContext = createContext(null);
const CART_KEY = "swiftstep_cart";
const PRODUCT_ID_RE = /^[a-f\d]{24}$/i;

function readCart() {
  try {
    const value = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(value)
      ? value.filter((item) => item && typeof item._id === "string" && Number.isInteger(item.quantity) && item.quantity > 0)
      : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState(readCart);
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (authLoading) {
      setStatus("loading");
      return () => {
        cancelled = true;
      };
    }

    if (!user) {
      setItems(readCart());
      setOrders([]);
      setError("");
      setNotice("");
      setStatus("ready");
      return () => {
        cancelled = true;
      };
    }

    setItems([]);
    setOrders([]);
    setError("");
    setNotice("");
    setStatus("loading");

    (async () => {
      let data = await api("/cart");
      if (cancelled) return;
      setItems(data.items);
      setOrders(data.orders);

      const guestItems = readCart();
      if (guestItems.length > 0) {
        const validItems = guestItems.filter((item) => PRODUCT_ID_RE.test(item._id));
        const invalidCount = guestItems.length - validItems.length;

        try {
          if (validItems.length > 0) {
            data = await api("/cart/merge", {
              method: "PUT",
              body: {
                items: validItems.map((item) => ({ productId: item._id, quantity: item.quantity })),
              },
            });
            if (cancelled) return;
            setItems(data.items);
            setOrders(data.orders);
          }
          localStorage.removeItem(CART_KEY);
          if (invalidCount > 0)
            setNotice(`${invalidCount} purane cart item(s) current catalog se match nahi hue, isliye transfer nahi hue.`);
        } catch (mergeError) {
          if (!cancelled) setNotice(`Purana guest cart merge nahi ho paya: ${mergeError.message}`);
        }
      }

      if (!cancelled) setStatus("ready");
    })().catch((loadError) => {
      if (cancelled) return;
      setError(loadError.message);
      setStatus("error");
    });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.id]);

  useEffect(() => {
    if (authLoading || user) return;
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [authLoading, items, user]);

  const addToCart = async (product) => {
    if (user) {
      const data = await api("/cart/items", {
        method: "POST",
        body: { productId: product._id },
      });
      setItems(data.items);
      setOrders(data.orders);
      return;
    }

    setItems((current) => {
      const existing = current.find((item) => item._id === product._id);
      if (existing) {
        return current.map((item) =>
          item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...current, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = async (productId) => {
    if (user) {
      const data = await api(`/cart/items/${productId}`, { method: "DELETE" });
      setItems(data.items);
      setOrders(data.orders);
      return;
    }

    setItems((current) => current.filter((item) => item._id !== productId));
  };

  const checkout = async () => {
    const data = await api("/cart/checkout", { method: "POST" });
    setItems(data.items);
    setOrders(data.orders);
    return data.order;
  };

  const count = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items]
  );
  const purchasedCount = useMemo(
    () => orders.reduce(
      (total, order) => total + order.items.reduce((orderTotal, item) => orderTotal + item.quantity, 0),
      0
    ),
    [orders]
  );

  return (
    <CartContext.Provider value={{
      items,
      orders,
      count,
      purchasedCount,
      status,
      error,
      notice,
      addToCart,
      removeFromCart,
      checkout,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
