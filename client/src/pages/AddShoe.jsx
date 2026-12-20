import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

const categories = ["Running", "Training", "Walking", "Lifestyle", "Court", "Outdoor"];

export default function AddShoe() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    brand: "",
    name: "",
    tagline: "",
    price: "",
    weight: "",
    category: "Running",
    badge: "",
    image: "",
    mainColor: "#ff5a36",
    accentColor: "#1b1b1f",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      await api("/products", {
        method: "POST",
        body: {
          ...form,
          price: Number(form.price),
          weight: Number(form.weight),
          colors: [form.mainColor, form.accentColor],
        },
      });
      navigate("/shop");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="add-shoe container">
      <form className="product-form" onSubmit={onSubmit}>
        <p className="eyebrow">Shared catalog</p>
        <h1>Add a shoe</h1>
        <p className="muted">Shoe MongoDB catalog me save hoga aur sab users ko dikhega.</p>
        {error && <div className="alert" role="alert">{error}</div>}

        <div className="product-form-grid">
          <label>
            Brand
            <input name="brand" value={form.brand} onChange={onChange} maxLength="60" required />
          </label>
          <label>
            Shoe name
            <input name="name" value={form.name} onChange={onChange} maxLength="100" required />
          </label>
          <label className="full-width">
            Tagline
            <input name="tagline" value={form.tagline} onChange={onChange} maxLength="160" />
          </label>
          <label>
            Price (₹)
            <input name="price" type="number" min="0.01" step="0.01" value={form.price} onChange={onChange} required />
          </label>
          <label>
            Weight (g)
            <input name="weight" type="number" min="1" step="1" value={form.weight} onChange={onChange} required />
          </label>
          <label>
            Category
            <select name="category" value={form.category} onChange={onChange}>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label>
            Badge
            <input name="badge" value={form.badge} onChange={onChange} maxLength="40" />
          </label>
          <label className="full-width">
            Image URL (optional)
            <input name="image" type="url" value={form.image} onChange={onChange} maxLength="2048" placeholder="https://example.com/shoe.jpg" />
          </label>
          <label>
            Main color
            <input name="mainColor" type="color" value={form.mainColor} onChange={onChange} />
          </label>
          <label>
            Accent color
            <input name="accentColor" type="color" value={form.accentColor} onChange={onChange} />
          </label>
        </div>

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? "Saving…" : "Save shoe"}
        </button>
      </form>
    </section>
  );
}
