import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="logo">
          SWIFT<span>STEP</span>
        </Link>
        <nav className="nav-links">
          <a href="/#shoes">Shoes</a>
          <a href="/#why">Why Lightweight</a>
        </nav>
        <div className="nav-actions">
          <NavLink to="/shop" className="btn btn-shop">Shop</NavLink>
          <NavLink to="/cart" className="cart-button" aria-label={`Cart with ${count} items`}>
            Cart <span className="cart-count">{count}</span>
          </NavLink>
          {user ? (
            <>
              <NavLink to="/add-shoe" className="btn btn-ghost">Add shoe</NavLink>
              <NavLink to="/profile" className="btn btn-ghost">My profile</NavLink>
              <span className="hello">Hi, {user.name.split(" ")[0]}</span>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="btn btn-ghost">Login</NavLink>
              <NavLink to="/signup" className="btn btn-primary">Sign up</NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
