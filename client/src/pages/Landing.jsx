import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ShoeArt from "../components/ShoeArt.jsx";
import ProductCard from "../components/ProductCard.jsx";

const features = [
  { title: "Under 250 g", text: "Har shoe ultra-light foam aur knit upper se bana hai, taaki pair feel hi na ho." },
  { title: "Breathable mesh", text: "Garmi me bhi pair thanda rahe, air flow ke liye engineered mesh." },
  { title: "Responsive cushioning", text: "Har step par energy return, lambi daud ke liye bhi comfortable." },
  { title: "30-day returns", text: "Fit pasand nahi aaya? 30 din me easy return." },
];

export default function Landing() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    api("/products")
      .then((d) => {
        setProducts(d.products);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">New season · 2026</p>
            <h1>
              LIGHTER SHOES.<br />
              <span>FASTER YOU.</span>
            </h1>
            <p className="lead">
              Sirf 170 g se shuru hone wali lightweight sport shoes, running, training aur roz ke chalne ke liye.
            </p>
            <div className="hero-cta">
              <a href="#shoes" className="btn btn-primary btn-lg">Shop shoes</a>
              {!user && <Link to="/signup" className="btn btn-outline btn-lg">Create account</Link>}
            </div>
            <ul className="stats">
              <li><strong>170 g</strong><span>lightest pair</span></li>
              <li><strong>4.8★</strong><span>runner rating</span></li>
              <li><strong>30 day</strong><span>free returns</span></li>
            </ul>
          </div>
          <div className="hero-art">
            <div className="blob" />
            <ShoeArt className="hero-shoe" main="#ff5a36" accent="#7a1d0c" />
          </div>
        </div>
      </section>

      <section id="shoes" className="section">
        <div className="container">
          <h2 className="section-title">Featured shoes</h2>
          <p className="section-sub">Har pair ka weight clearly likha hai, kyunki gram matter karta hai.</p>

          {status === "loading" && <p className="muted">Loading shoes…</p>}
          {status === "error" && (
            <p className="muted">
              Shoes load nahi ho paye. Check karo ki server chal raha hai aur <code>npm run seed</code> chala hai.
            </p>
          )}
          {status === "ready" && products.length === 0 && (
            <p className="muted">Abhi koi product nahi hai. <code>npm run seed</code> chalao.</p>
          )}
          <div className="grid">
            {products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      </section>

      <section id="why" className="section section-dark">
        <div className="container">
          <h2 className="section-title">Why lightweight?</h2>
          <div className="features">
            {features.map((f) => (
              <div className="feature" key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {!user && (
        <section className="section">
          <div className="container cta-band">
            <h2>Apni pehli light pair ke liye ready?</h2>
            <p>Account banao aur new drops ke sabse pehle khabar pao.</p>
            <Link to="/signup" className="btn btn-primary btn-lg">Sign up free</Link>
          </div>
        </section>
      )}
    </>
  );
}
