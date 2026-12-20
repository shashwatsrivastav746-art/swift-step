import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useCart } from "../context/CartContext.jsx";
import ShoeImage from "../components/ShoeImage.jsx";

export default function ProductDetails() {
  const { productId } = useParams();
  const { addToCart, status: cartStatus } = useCart();
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [cartError, setCartError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setError("");

    api(`/products/${productId}`)
      .then((data) => {
        if (cancelled) return;
        setProduct(data.product);
        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setStatus(err.status === 404 ? "notFound" : "error");
      });

    return () => {
      cancelled = true;
    };
  }, [productId]);

  const handleAddToCart = async () => {
    setCartError("");
    setAdding(true);
    try {
      await addToCart(product);
    } catch (err) {
      setCartError(err.message);
    } finally {
      setAdding(false);
    }
  };

  if (status === "loading")
    return <section className="product-detail container"><p className="muted">Loading shoe…</p></section>;

  if (status === "notFound")
    return (
      <section className="product-detail container">
        <p className="alert" role="alert">{error}</p>
        <Link to="/shop" className="btn btn-primary">Back to shop</Link>
      </section>
    );

  if (status === "error")
    return (
      <section className="product-detail container">
        <p className="alert" role="alert">{error}</p>
        <Link to="/shop" className="btn btn-outline">Back to shop</Link>
      </section>
    );

  const [main, accent] = product.colors || [];

  return (
    <section className="product-detail container">
      <Link to="/shop" className="product-detail-back">← Back to shop</Link>
      <article className="product-detail-card">
        <div className="product-detail-art" style={{ background: `${main || "#ff5a36"}1f` }}>
          <ShoeImage product={product} main={main} accent={accent} />
        </div>
        <div className="product-detail-info">
          {product.badge && <span className="badge">{product.badge}</span>}
          <p className="card-brand">{product.brand || "SwiftStep"}</p>
          <p className="card-cat">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="lead">{product.tagline || "Lightweight comfort for every step."}</p>
          <div className="product-detail-price">
            <strong>₹{product.price.toLocaleString("en-IN")}</strong>
            <span className="weight">{product.weight} g</span>
          </div>
          <div className="product-detail-meta">
            <span>Category: {product.category}</span>
            <span>Weight: {product.weight} g</span>
          </div>
          {product.colors?.length > 0 && (
            <div className="product-detail-colors" aria-label="Available colors">
              {product.colors.map((color) => (
                <span key={color} title={color} style={{ backgroundColor: color }} />
              ))}
            </div>
          )}
          <button
            className="btn btn-primary btn-lg"
            type="button"
            onClick={handleAddToCart}
            disabled={adding || cartStatus !== "ready"}
          >
            {adding ? "Adding…" : "Add to cart"}
          </button>
          {(cartError || cartStatus === "error") && (
            <p className="alert product-detail-error" role="alert">{cartError || "Cart load nahi ho paya."}</p>
          )}
        </div>
      </article>
    </section>
  );
}
