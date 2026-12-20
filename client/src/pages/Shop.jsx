import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ProductCard from "../components/ProductCard.jsx";

export default function Shop() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    api("/products")
      .then((data) => {
        setProducts(data.products);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  return (
    <section className="section shop-page">
      <div className="container">
        <p className="eyebrow">Explore more brands</p>
        <h1 className="section-title">Shop shoes</h1>
        <p className="section-sub">Shoes from the shared MongoDB catalog.</p>
        {user && <Link to="/add-shoe" className="btn btn-primary">Add a shoe</Link>}
        {status === "loading" && <p className="muted">Loading shoes…</p>}
        {status === "error" && <p className="alert" role="alert">Shoes load nahi ho paye. Server se connect karke dobara try karo.</p>}
        {status === "ready" && products.length === 0 && <p className="muted">Abhi catalog me koi shoe nahi hai.</p>}
        {status === "ready" && products.length > 0 && (
          <div className="grid">
            {products.map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
        )}
      </div>
    </section>
  );
}
