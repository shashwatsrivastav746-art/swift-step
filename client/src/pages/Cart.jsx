import { Link } from "react-router-dom";
import { useState } from "react";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import ShoeImage from "../components/ShoeImage.jsx";

export default function Cart() {
  const { user } = useAuth();
  const { items, count, removeFromCart, checkout, status, error, notice } = useCart();
  const [actionError, setActionError] = useState("");
  const [orderMessage, setOrderMessage] = useState("");
  const [busyProduct, setBusyProduct] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleRemove = async (productId) => {
    setActionError("");
    setBusyProduct(productId);
    try {
      await removeFromCart(productId);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyProduct("");
    }
  };

  const handleCheckout = async () => {
    setActionError("");
    setOrderMessage("");
    setCheckingOut(true);
    try {
      const order = await checkout();
      const pairs = order.items.reduce((sum, item) => sum + item.quantity, 0);
      setOrderMessage(`Order saved: ${pairs} ${pairs === 1 ? "pair" : "pairs"}. No payment was charged.`);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <section className="section">
      <div className="container">
        <p className="eyebrow">Your selection</p>
        <h1 className="section-title">Shopping cart</h1>
        {status === "loading" && <p className="muted">Loading your cart…</p>}
        {status === "error" && <p className="alert" role="alert">{error}</p>}
        {notice && <p className="alert" role="status">{notice}</p>}
        {orderMessage && <p className="order-success" role="status">{orderMessage} <Link to="/profile">View profile</Link></p>}
        {actionError && <p className="alert" role="alert">{actionError}</p>}
        {status === "ready" && items.length === 0 ? (
          <div className="empty-cart">
            <p className="section-sub">Your cart is empty. Find your next favorite pair.</p>
            <Link to="/shop" className="btn btn-primary">Shop shoes</Link>
          </div>
        ) : status === "ready" && (
          <>
            <p className="section-sub">{count} {count === 1 ? "item" : "items"} in your cart</p>
            <div className="cart-list">
              {items.map((item) => {
                const [main, accent] = item.colors || [];
                return (
                  <article className="cart-item" key={item._id}>
                    <div className="cart-item-art" style={{ background: `${main || "#ff5a36"}1f` }}>
                      <ShoeImage product={item} main={main} accent={accent} />
                    </div>
                    <div className="cart-item-info">
                      <p className="card-cat">{item.brand || item.category}</p>
                      <h2>{item.name}</h2>
                      <p className="card-tag">{item.tagline}</p>
                      <p className="cart-quantity">Quantity: {item.quantity}</p>
                    </div>
                    <div className="cart-item-actions">
                      <strong className="cart-item-price">₹{(item.price * item.quantity).toLocaleString("en-IN")}</strong>
                      <button className="btn btn-remove" type="button" disabled={busyProduct === item._id} onClick={() => handleRemove(item._id)}>
                        {busyProduct === item._id ? "Removing…" : "Remove"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="cart-summary">
              <span>Subtotal</span>
              <strong>₹{total.toLocaleString("en-IN")}</strong>
            </div>
            <div className="checkout-actions">
              <p className="muted">Demo checkout — this records an order but does not charge you.</p>
              {user ? (
                <button className="btn btn-primary" type="button" onClick={handleCheckout} disabled={checkingOut}>
                  {checkingOut ? "Saving order…" : "Place demo order"}
                </button>
              ) : (
                <Link to="/login" className="btn btn-primary">Log in to place order</Link>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
