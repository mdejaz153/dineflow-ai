import {
  useEffect,
  useState,
} from "react";

import api from "../../services/api";

function ReadyOrders() {
  const [orders, setOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [servingId, setServingId] =
    useState(null);

  // ========================================
  // FETCH READY ORDERS
  // ========================================

  const fetchReadyOrders = async () => {
    try {
      setError("");

      const response = await api.get(
        "/waiter/orders"
      );

      setOrders(response.data.orders);
    } catch (error) {
      console.error(
        "Waiter orders fetch error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load ready orders"
      );
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // LIVE SYNC
  // ========================================

  useEffect(() => {
    fetchReadyOrders();

    const interval = setInterval(
      fetchReadyOrders,
      5000
    );

    return () =>
      clearInterval(interval);
  }, []);

  // ========================================
  // SERVE ORDER
  // READY -> SERVED
  // ========================================

  const handleServeOrder = async (
    orderId
  ) => {
    try {
      setServingId(orderId);

      const response = await api.patch(
        `/waiter/orders/${orderId}/status`,
        {
          status: "SERVED",
        }
      );

      setOrders((prev) =>
        prev.filter(
          (order) =>
            order.id !== orderId
        )
      );

      alert(response.data.message);
    } catch (error) {
      console.error(
        "Serve order error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to serve order"
      );
    } finally {
      setServingId(null);
    }
  };

  // ========================================
  // HELPERS
  // ========================================

  const totalItems = (order) =>
    order.items.reduce(
      (total, item) =>
        total +
        Number(item.quantity),
      0
    );

  // ========================================
  // UI
  // ========================================

  return (
    <section className="waiter-orders">
      <div className="waiter-section-heading">
        <div>
          <span>
            KITCHEN PICKUP
          </span>

          <h2>
            Ready to serve
          </h2>

          <p>
            Orders completed by the
            kitchen and waiting for
            dining-room service.
          </p>
        </div>

        <div className="waiter-live">
          <i />
          Auto-sync
        </div>
      </div>

      <div className="waiter-order-summary">
        <article>
          <span>
            READY ORDERS
          </span>

          <strong>
            {orders.length}
          </strong>

          <small>
            awaiting service
          </small>
        </article>
      </div>

      {loading && (
        <div className="waiter-state">
          Loading ready orders...
        </div>
      )}

      {error && (
        <div className="waiter-state error">
          <strong>
            Orders unavailable
          </strong>

          <p>{error}</p>

          <button
            type="button"
            onClick={
              fetchReadyOrders
            }
          >
            Try again
          </button>
        </div>
      )}

      {!loading &&
        !error &&
        orders.length === 0 && (
          <div className="waiter-clear">
            <div>✓</div>

            <span>
              SERVICE CLEAR
            </span>

            <h3>
              Nothing waiting at the
              pass.
            </h3>

            <p>
              Ready kitchen orders will
              appear automatically.
            </p>
          </div>
        )}

      {!loading &&
        !error &&
        orders.length > 0 && (
          <div className="waiter-order-grid">
            {orders.map((order) => (
              <article
                className="waiter-order-card"
                key={order.id}
              >
                <div className="waiter-order-head">
                  <div>
                    <span>
                      ORDER
                    </span>

                    <h3>
                      #{order.id}
                    </h3>
                  </div>

                  <span className="waiter-ready-status">
                    READY
                  </span>
                </div>

                <div className="waiter-order-meta">
                  <div>
                    <span>
                      CUSTOMER
                    </span>

                    <strong>
                      {
                        order.customer
                          .name
                      }
                    </strong>
                  </div>

                  <div>
                    <span>
                      ITEMS
                    </span>

                    <strong>
                      {totalItems(
                        order
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>
                      TOTAL
                    </span>

                    <strong>
                      ₹
                      {Number(
                        order.total
                      ).toFixed(2)}
                    </strong>
                  </div>
                </div>

                <div className="waiter-ticket">
                  <span>
                    SERVICE TICKET
                  </span>

                  {order.items.map(
                    (item) => (
                      <div
                        key={item.id}
                      >
                        <strong>
                          {
                            item.quantity
                          }
                          ×
                        </strong>

                        <p>
                          {
                            item.menuItem
                              .name
                          }
                        </p>
                      </div>
                    )
                  )}
                </div>

                <div className="waiter-order-action">
                  <div>
                    <i>✓</i>

                    <span>
                      Kitchen complete
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={
                      servingId ===
                      order.id
                    }
                    onClick={() =>
                      handleServeOrder(
                        order.id
                      )
                    }
                  >
                    {servingId ===
                    order.id
                      ? "Serving..."
                      : "Mark served"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
    </section>
  );
}

export default ReadyOrders;