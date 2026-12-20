import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function Profile() {
  const { user } = useAuth();
  const { count, purchasedCount, orders, status, error, notice } = useCart();

  return (
    <section className="profile container">
      <div className="profile-card">
        <p className="eyebrow">Your account</p>
        <h1>Account details</h1>
        <p className="muted">Your account, cart, and demo order history.</p>
        <dl className="profile-details">
          <div>
            <dt>Full name</dt>
            <dd>{user.name}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
        </dl>

        {status === "loading" && <p className="muted">Loading your cart and orders…</p>}
        {status === "error" && <p className="alert" role="alert">{error}</p>}
        {notice && <p className="alert" role="status">{notice}</p>}
        {status === "ready" && (
          <>
            <div className="profile-stats">
              <div>
                <strong>{purchasedCount}</strong>
                <span>Pairs bought</span>
              </div>
              <div>
                <strong>{count}</strong>
                <span>Pairs in cart</span>
              </div>
              <div>
                <strong>{orders.length}</strong>
                <span>Demo orders</span>
              </div>
            </div>

            <section className="profile-orders" aria-labelledby="orders-heading">
              <h2 id="orders-heading">Order history</h2>
              {orders.length === 0 ? (
                <p className="muted">No orders yet. Orders placed through demo checkout will appear here.</p>
              ) : (
                orders.slice().reverse().map((order) => (
                  <article className="profile-order" key={order.id}>
                    <div className="profile-order-heading">
                      <strong>{new Date(order.createdAt).toLocaleString()}</strong>
                      <strong>₹{order.total.toLocaleString("en-IN")}</strong>
                    </div>
                    <ul>
                      {order.items.map((item) => (
                        <li key={`${order.id}-${item.productId}`}>
                          {item.name} × {item.quantity}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))
              )}
            </section>
          </>
        )}
      </div>
    </section>
  );
}
