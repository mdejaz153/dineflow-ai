import { useState } from "react";

// ========================================
// ORDER TRACKING
//
// Compact customer order history.
// Latest orders are shown first.
// Details expand only when requested.
// ========================================

function OrderTracking({
  orders,
  loading,
  error,
}) {
  const [expandedOrderId, setExpandedOrderId] =
    useState(null);

  const [visibleCount, setVisibleCount] =
    useState(5);

  // ========================================
  // STATUS CONFIG
  // ========================================

  const statusOrder = [
    "PENDING",
    "ACCEPTED",
    "PREPARING",
    "READY",
    "SERVED",
  ];

  const statusLabels = {
    PENDING: "Order placed",
    ACCEPTED: "Accepted",
    PREPARING: "Preparing",
    READY: "Ready",
    SERVED: "Served",
    CANCELLED: "Cancelled",
  };

  const hasReachedStatus = (
    currentStatus,
    targetStatus
  ) => {
    const currentIndex =
      statusOrder.indexOf(currentStatus);

    const targetIndex =
      statusOrder.indexOf(targetStatus);

    if (
      currentIndex === -1 ||
      targetIndex === -1
    ) {
      return false;
    }

    return currentIndex >= targetIndex;
  };

  const isActiveOrder = (status) =>
    [
      "PENDING",
      "ACCEPTED",
      "PREPARING",
      "READY",
    ].includes(status);

  // ========================================
  // ORDER DISPLAY
  // ========================================

  const visibleOrders =
    orders.slice(0, visibleCount);

  const hasMoreOrders =
    visibleCount < orders.length;

  const toggleOrder = (orderId) => {
    setExpandedOrderId((current) =>
      current === orderId
        ? null
        : orderId
    );
  };

  // ========================================
  // STATES
  // ========================================

  if (loading) {
    return (
      <div className="orders-state">
        Loading your orders...
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-state orders-error">
        {error}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="orders-empty">
        <span>NO ORDERS YET</span>

        <h3>
          Your dining history will appear here.
        </h3>

        <p>
          Place your first order from the menu
          and track its progress in real time.
        </p>
      </div>
    );
  }

  // ========================================
  // UI
  // ========================================

  return (
    <section className="orders-component">
      <div className="orders-summary">
        <span>
          {orders.length}{" "}
          {orders.length === 1
            ? "order"
            : "orders"}
        </span>

        <span>
          {
            orders.filter((order) =>
              isActiveOrder(order.status)
            ).length
          }{" "}
          active
        </span>
      </div>

      <div className="orders-list">
        {visibleOrders.map((order) => {
          const expanded =
            expandedOrderId === order.id;

          const active =
            isActiveOrder(order.status);

          return (
            <article
              className={`order-card ${
                active
                  ? "order-card-active"
                  : ""
              }`}
              key={order.id}
            >
              {/* COMPACT HEADER */}

              <div className="order-card-head">
                <div className="order-identity">
                  <span className="order-number">
                    ORDER #{order.id}
                  </span>

                  <h3>
                    {active
                      ? statusLabels[
                          order.status
                        ]
                      : order.status ===
                          "CANCELLED"
                        ? "Cancelled"
                        : "Completed"}
                  </h3>
                </div>

                <div className="order-head-right">
                  <div className="order-price">
                    ₹
                    {Number(
                      order.total
                    ).toFixed(2)}
                  </div>

                  <span
                    className={`order-status order-status-${order.status.toLowerCase()}`}
                  >
                    {order.status}
                  </span>

                  <button
                    type="button"
                    className="order-details-button"
                    onClick={() =>
                      toggleOrder(order.id)
                    }
                  >
                    {expanded
                      ? "Hide details"
                      : "View details"}
                  </button>
                </div>
              </div>

              {/* ACTIVE ORDER PROGRESS */}

              {active && (
                <div className="compact-progress">
                  {statusOrder.map(
                    (status) => {
                      const reached =
                        hasReachedStatus(
                          order.status,
                          status
                        );

                      const current =
                        order.status ===
                        status;

                      return (
                        <div
                          key={status}
                          className={`progress-node ${
                            reached
                              ? "reached"
                              : ""
                          } ${
                            current
                              ? "current"
                              : ""
                          }`}
                        >
                          <i />

                          <span>
                            {
                              statusLabels[
                                status
                              ]
                            }
                          </span>
                        </div>
                      );
                    }
                  )}
                </div>
              )}

              {/* EXPANDED DETAILS */}

              {expanded && (
                <div className="order-details">
                  <div className="order-items">
                    <div className="order-subheading">
                      Items
                    </div>

                    {order.items.map(
                      (item) => (
                        <div
                          className="order-item-row"
                          key={item.id}
                        >
                          <span>
                            {
                              item.menuItem
                                .name
                            }

                            <small>
                              ×{" "}
                              {
                                item.quantity
                              }
                            </small>
                          </span>

                          <strong>
                            ₹
                            {(
                              Number(
                                item.unitPrice
                              ) *
                              item.quantity
                            ).toFixed(2)}
                          </strong>
                        </div>
                      )
                    )}
                  </div>

                  {order.status ===
                  "CANCELLED" ? (
                    <div className="cancelled-note">
                      This order was cancelled.
                    </div>
                  ) : (
                    <div className="full-order-timeline">
                      <div className="order-subheading">
                        Order journey
                      </div>

                      {statusOrder.map(
                        (status) => {
                          const reached =
                            hasReachedStatus(
                              order.status,
                              status
                            );

                          return (
                            <div
                              className={`timeline-row ${
                                reached
                                  ? "done"
                                  : ""
                              }`}
                              key={status}
                            >
                              <i>
                                {reached
                                  ? "✓"
                                  : ""}
                              </i>

                              <span>
                                {
                                  statusLabels[
                                    status
                                  ]
                                }
                              </span>
                            </div>
                          );
                        }
                      )}
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* PAGINATION */}

      {orders.length > 5 && (
        <div className="orders-pagination">
          {hasMoreOrders ? (
            <button
              type="button"
              className="pill"
              onClick={() =>
                setVisibleCount(
                  (current) =>
                    current + 5
                )
              }
            >
              Show older orders
            </button>
          ) : (
            <button
              type="button"
              className="pill"
              onClick={() => {
                setVisibleCount(5);
                setExpandedOrderId(null);
              }}
            >
              Show less
            </button>
          )}

          <small>
            Showing{" "}
            {Math.min(
              visibleCount,
              orders.length
            )}{" "}
            of {orders.length}
          </small>
        </div>
      )}
    </section>
  );
}

export default OrderTracking;