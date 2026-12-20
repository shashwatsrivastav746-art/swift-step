import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 6) return setError("Password kam se kam 6 characters ka ho");
    if (form.password !== form.confirm) return setError("Dono passwords match nahi karte");

    setBusy(true);
    try {
      await signup(form.name, form.email, form.password);
      navigate("/profile");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth">
      <form className="auth-card" onSubmit={onSubmit} noValidate>
        <h1>Create account</h1>
        <p className="muted">Free account banao, 1 minute lagta hai.</p>

        {error && <div className="alert" role="alert">{error}</div>}

        <label>
          Full name
          <input name="name" value={form.name} onChange={onChange} autoComplete="name" required />
        </label>
        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={onChange} autoComplete="email" required />
        </label>
        <label>
          Password
          <input type="password" name="password" value={form.password} onChange={onChange} autoComplete="new-password" required />
        </label>
        <label>
          Confirm password
          <input type="password" name="confirm" value={form.confirm} onChange={onChange} autoComplete="new-password" required />
        </label>

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? "Creating…" : "Sign up"}
        </button>
        <p className="switch">Already account hai? <Link to="/login">Login</Link></p>
      </form>
    </section>
  );
}
