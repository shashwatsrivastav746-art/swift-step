import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import ShoeImage from "./ShoeImage.jsx";

export default function ProductCard({ product }) {
  const [main, accent] = product.colors || [];
  const { addToCart, items, status: cartStatus, error: cartError } = useCart();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const cartItem = items.find((item) => item._id === product._id);

  const handleAdd = async () => {
    setError("");
    setAdding(true);
    try {
      await addToCart(product);
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="card">
      {product.badge && <span className="badge">{product.badge}</span>}
      <Link to={`/shop/${product._id}`} className="product-card-link" aria-label={`View ${product.name} details`}>
        <div className="card-art" style={{ background: `${main || "#ff5a36"}1f` }}>
          <ShoeImage product={product} main={main} accent={accent} />
        </div>
        <div className="card-body">
          <p className="card-brand">{product.brand || "SwiftStep"}</p>
          <p className="card-cat">{product.category}</p>
          <h3>{product.name}</h3>
          <p className="card-tag">{product.tagline}</p>
          <div className="card-foot">
            <strong>₹{product.price.toLocaleString("en-IN")}</strong>
            <span className="weight">{product.weight} g</span>
          </div>
        </div>
      </Link>
      <div className="card-actions">
        <button
          className={`btn btn-primary btn-block card-add ${cartItem ? "added" : ""}`}
          onClick={handleAdd}
          disabled={adding || cartStatus !== "ready"}
        >
          {adding ? "Adding…" : cartItem ? `Added to cart ✓ (${cartItem.quantity})` : "Add to cart"}
        </button>
        {(error || cartStatus === "error") && (
          <p className="alert cart-action-error" role="alert">{error || cartError}</p>
        )}
      </div>
    </article>
  );
}
