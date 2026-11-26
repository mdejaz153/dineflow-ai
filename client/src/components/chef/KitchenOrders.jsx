import {
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../../services/api";

function KitchenOrders() {
  const [orders, setOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [filter, setFilter] =
    useState("ALL");

  const [updatingId, setUpdatingId] =
    useState(null);

  // ========================================
  // FETCH ACTIVE ORDERS
  // ========================================

  const fetchKitchenOrders = async () => {
    try {
      setError("");

      const response = await api.get(
        "/kitchen/orders"
      );

      setOrders(response.data.orders);
    } catch (error) {
      console.error(
        "Kitchen orders fetch error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load kitchen orders"
      );
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // LIVE SYNC
  // ========================================

  useEffect(() => {
    fetchKitchenOrders();

    const interval = setInterval(
      fetchKitchenOrders,
      5000
    );

    return () =>
      clearInterval(interval);
  }, []);

  // ========================================
  // STATUS UPDATE
  // ========================================

  const handleStatusUpdate = async (
    orderId,
    newStatus
  ) => {
    try {
      setUpdatingId(orderId);

      const response = await api.patch(
        `/kitchen/orders/${orderId}/status`,
        {
          status: newStatus,
        }
      );

      const updatedOrder =
        response.data.order;

      /*
        READY stays visible until waiter
        handles it. CANCELLED no longer
        needs kitchen attention.
      */

      if (
        updatedOrder.status ===
        "CANCELLED"
      ) {
        setOrders((prev) =>
          prev.filter(
            (order) =>
              order.id !== orderId
          )
        );
      } else {
        setOrders((prev) =>
          prev.map((order) =>
            order.id === orderId
              ? updatedOrder
              : order
          )
        );
      }

      alert(response.data.message);
    } catch (error) {
      console.error(
        "Order status update error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to update order status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ========================================
  // DERIVED
  // ========================================

  const counts = {
    pending: orders.filter(
      (order) =>
        order.status === "PENDING"
    ).length,

    accepted: orders.filter(
      (order) =>
        order.status === "ACCEPTED"
    ).length,

    preparing: orders.filter(
      (order) =>
        order.status === "PREPARING"
    ).length,

    ready: orders.filter(
      (order) =>
        order.status === "READY"
    ).length,
  };

  const filteredOrders =
    useMemo(() => {
      if (filter === "ALL") {
        return orders;
      }

      return orders.filter(
        (order) =>
          order.status === filter
      );
    }, [orders, filter]);

  const getTotalItems = (order) =>
    order.items.reduce(
      (total, item) =>
        total +
        Number(item.quantity),
      0
    );

  const getMaxPrepTime = (order) => {
    const times = order.items
      .map((item) =>
        Number(
          item.menuItem.prepTime || 0
        )
      )
      .filter(
        (time) => time > 0
      );

    if (times.length === 0) {
      return null;
    }

    return Math.max(...times);
  };

  // ========================================
  // UI
  // ========================================

  return (
    <section className="kitchen-orders">
      <div className="kitchen-section-heading">
        <div>
          <span>LIVE KITCHEN</span>

          <h2>
            Active orders
          </h2>

          <p>
            Move each order through the
            kitchen workflow from acceptance
            to waiter pickup.
          </p>
        </div>

        <div className="kitchen-live">
          <i />
          Auto-sync
        </div>
      </div>

      {/* SUMMARY */}

      <div className="kitchen-kpi-grid">
        <article>
          <span>NEW ORDERS</span>
          <strong>
            {counts.pending}
          </strong>
        </article>

        <article>
          <span>ACCEPTED</span>
          <strong>
            {counts.accepted}
          </strong>
        </article>

        <article className="preparing">
          <span>PREPARING</span>
          <strong>
            {counts.preparing}
          </strong>
        </article>

        <article className="ready">
          <span>READY</span>
          <strong>
            {counts.ready}
          </strong>
        </article>
      </div>

      {/* FILTER */}

      <div className="kitchen-toolbar">
        <div className="kitchen-filters">
          {[
            ["ALL", "All"],
            ["PENDING", "New"],
            ["ACCEPTED", "Accepted"],
            ["PREPARING", "Preparing"],
            ["READY", "Ready"],
          ].map(
            ([value, label]) => (
              <button
                type="button"
                key={value}
                className={
                  filter === value
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setFilter(value)
                }
              >
                {label}

                {value !== "ALL" && (
                  <span>
                    {
                      counts[
                        value.toLowerCase()
                      ]
                    }
                  </span>
                )}
              </button>
            )
          )}
        </div>

        <small>
          {filteredOrders.length} active
        </small>
      </div>

      {/* STATES */}

      {loading && (
        <div className="kitchen-state">
          <span>KITCHEN</span>

          <h3>
            Loading active orders...
          </h3>
        </div>
      )}

      {error && (
        <div className="kitchen-state error">
          <span>KITCHEN</span>

          <h3>
            Orders unavailable.
          </h3>

          <p>{error}</p>

          <button
            type="button"
            onClick={
              fetchKitchenOrders
            }
          >
            Try again
          </button>
        </div>
      )}

      {!loading &&
        !error &&
        filteredOrders.length ===
          0 && (
          <div className="kitchen-empty">
            <div>✓</div>

            <span>
              KITCHEN CLEAR
            </span>

            <h3>
              No active orders.
            </h3>

            <p>
              New customer orders will
              appear here automatically.
            </p>
          </div>
        )}

      {/* ORDER BOARD */}

      {!loading &&
        !error &&
        filteredOrders.length >
          0 && (
          <div className="kitchen-order-grid">
            {filteredOrders.map(
              (order) => {
                const maxPrep =
                  getMaxPrepTime(
                    order
                  );

                return (
                  <article
                    key={order.id}
                    className={`kitchen-order-card kitchen-${order.status.toLowerCase()}`}
                  >
                    {/* HEADER */}

                    <div className="kitchen-order-head">
                      <div>
                        <span>
                          ORDER
                        </span>

                        <h3>
                          #{order.id}
                        </h3>
                      </div>

                      <span
                        className={`kitchen-status status-${order.status.toLowerCase()}`}
                      >
                        {order.status}
                      </span>
                    </div>

                    {/* META */}

                    <div className="kitchen-order-meta">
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
                          {getTotalItems(
                            order
                          )}
                        </strong>
                      </div>

                      <div>
                        <span>
                          EST. PREP
                        </span>

                        <strong>
                          {maxPrep
                            ? `${maxPrep} min`
                            : "—"}
                        </strong>
                      </div>
                    </div>

                    {/* ITEMS */}

                    <div className="kitchen-items">
                      <span className="kitchen-items-label">
                        KITCHEN TICKET
                      </span>

                      {order.items.map(
                        (item) => (
                          <div
                            className="kitchen-item"
                            key={item.id}
                          >
                            <strong>
                              {
                                item.quantity
                              }
                              ×
                            </strong>

                            <span>
                              {
                                item.menuItem
                                  .name
                              }
                            </span>

                            <small>
                              {item.menuItem
                                .prepTime
                                ? `${item.menuItem.prepTime} min`
                                : "—"}
                            </small>
                          </div>
                        )
                      )}
                    </div>

                    {/* FOOTER */}

                    <div className="kitchen-order-footer">
                      <div>
                        <span>
                          ORDER TOTAL
                        </span>

                        <strong>
                          ₹
                          {Number(
                            order.total
                          ).toFixed(2)}
                        </strong>
                      </div>

                      <div className="kitchen-actions">
                        {order.status ===
                          "PENDING" && (
                          <>
                            <button
                              type="button"
                              className="kitchen-primary-action"
                              disabled={
                                updatingId ===
                                order.id
                              }
                              onClick={() =>
                                handleStatusUpdate(
                                  order.id,
                                  "ACCEPTED"
                                )
                              }
                            >
                              {updatingId ===
                              order.id
                                ? "Updating..."
                                : "Accept order"}
                            </button>

                            <button
                              type="button"
                              className="kitchen-cancel-action"
                              disabled={
                                updatingId ===
                                order.id
                              }
                              onClick={() =>
                                handleStatusUpdate(
                                  order.id,
                                  "CANCELLED"
                                )
                              }
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {order.status ===
                          "ACCEPTED" && (
                          <button
                            type="button"
                            className="kitchen-primary-action"
                            disabled={
                              updatingId ===
                              order.id
                            }
                            onClick={() =>
                              handleStatusUpdate(
                                order.id,
                                "PREPARING"
                              )
                            }
                          >
                            {updatingId ===
                            order.id
                              ? "Updating..."
                              : "Start preparing"}
                          </button>
                        )}

                        {order.status ===
                          "PREPARING" && (
                          <button
                            type="button"
                            className="kitchen-ready-action"
                            disabled={
                              updatingId ===
                              order.id
                            }
                            onClick={() =>
                              handleStatusUpdate(
                                order.id,
                                "READY"
                              )
                            }
                          >
                            {updatingId ===
                            order.id
                              ? "Updating..."
                              : "Mark ready"}
                          </button>
                        )}

                        {order.status ===
                          "READY" && (
                          <div className="kitchen-pickup">
                            <i>✓</i>

                            <span>
                              Ready for
                              waiter pickup
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              }
            )}
          </div>
        )}
    </section>
  );
}

export default KitchenOrders;