import {
  useEffect,
  useState,
} from "react";

import api from "../../services/api";
import ReviewModal from "./ReviewModal";

// ========================================
// ORDER TRACKING
//
// Compact customer order history.
// Latest orders are shown first.
//
// Reviews are matched using:
// orderId + menuItemId
// ========================================

function OrderTracking({
  orders,
  loading,
  error,
}) {
  const [
    expandedOrderId,
    setExpandedOrderId,
  ] = useState(null);

  const [
    visibleCount,
    setVisibleCount,
  ] = useState(5);

  const [
    reviewTarget,
    setReviewTarget,
  ] = useState(null);

  // ========================================
  // CUSTOMER REVIEWS
  // ========================================

  const [
    myReviews,
    setMyReviews,
  ] = useState([]);

  const [
    reviewsLoading,
    setReviewsLoading,
  ] = useState(true);

  // ========================================
  // LOAD EXISTING REVIEWS
  // ========================================

  useEffect(() => {
    const fetchMyReviews =
      async () => {
        try {
          setReviewsLoading(
            true
          );

          const response =
            await api.get(
              "/reviews/my"
            );

          setMyReviews(
            response.data
              .reviews || []
          );
        } catch (error) {
          console.error(
            "My reviews fetch error:",
            error
          );

          // Orders should still work even
          // if review history fails.
          setMyReviews([]);
        } finally {
          setReviewsLoading(
            false
          );
        }
      };

    fetchMyReviews();
  }, []);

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
    PENDING:
      "Order placed",

    ACCEPTED:
      "Accepted",

    PREPARING:
      "Preparing",

    READY:
      "Ready",

    SERVED:
      "Served",

    CANCELLED:
      "Cancelled",
  };

  // ========================================
  // STATUS HELPERS
  // ========================================

  const hasReachedStatus = (
    currentStatus,
    targetStatus
  ) => {
    const currentIndex =
      statusOrder.indexOf(
        currentStatus
      );

    const targetIndex =
      statusOrder.indexOf(
        targetStatus
      );

    if (
      currentIndex === -1 ||
      targetIndex === -1
    ) {
      return false;
    }

    return (
      currentIndex >=
      targetIndex
    );
  };

  const isActiveOrder = (
    status
  ) =>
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
    orders.slice(
      0,
      visibleCount
    );

  const hasMoreOrders =
    visibleCount <
    orders.length;

  const toggleOrder = (
    orderId
  ) => {
    setExpandedOrderId(
      (current) =>
        current === orderId
          ? null
          : orderId
    );
  };

  // ========================================
  // REVIEW HELPERS
  // ========================================

  const findReview = (
    orderId,
    menuItemId
  ) => {
    return myReviews.find(
      (review) =>
        Number(
          review.orderId
        ) ===
          Number(orderId) &&
        Number(
          review.menuItemId
        ) ===
          Number(menuItemId)
    );
  };

  const openReview = (
    order,
    item
  ) => {
    if (
      order.status !==
      "SERVED"
    ) {
      return;
    }

    const existingReview =
      findReview(
        order.id,
        item.menuItem.id
      );

    // Approved / pending review
    // cannot be submitted again.
    if (
      existingReview &&
      [
        "PENDING",
        "APPROVED",
      ].includes(
        existingReview.status
      )
    ) {
      return;
    }

    setReviewTarget({
      orderId:
        order.id,

      menuItemId:
        item.menuItem.id,

      name:
        item.menuItem.name,

      existingReview:
        existingReview ||
        null,
    });
  };

  const closeReview = () => {
    setReviewTarget(null);
  };

  const handleReviewSubmitted = (
    review
  ) => {
    setMyReviews(
      (current) => {
        // Remove any old/rejected
        // version for this exact
        // order + dish.
        const filtered =
          current.filter(
            (item) =>
              !(
                Number(
                  item.orderId
                ) ===
                  Number(
                    review.orderId
                  ) &&
                Number(
                  item.menuItemId
                ) ===
                  Number(
                    review.menuItemId
                  )
              )
          );

        return [
          review,
          ...filtered,
        ];
      }
    );
  };

  // ========================================
  // REVIEW BUTTON
  // ========================================

  const getReviewButtonInfo = (
    order,
    item
  ) => {
    if (
      order.status !==
      "SERVED"
    ) {
      return null;
    }

    if (reviewsLoading) {
      return {
        label:
          "Checking...",

        disabled:
          true,

        className:
          "",
      };
    }

    const review =
      findReview(
        order.id,
        item.menuItem.id
      );

    if (!review) {
      return {
        label:
          "Write review",

        disabled:
          false,

        className:
          "",
      };
    }

    if (
      review.status ===
      "PENDING"
    ) {
      return {
        label:
          "Review pending",

        disabled:
          true,

        className:
          "review-pending",
      };
    }

    if (
      review.status ===
      "APPROVED"
    ) {
      return {
        label:
          "Reviewed ✓",

        disabled:
          true,

        className:
          "review-approved",
      };
    }

    if (
      review.status ===
      "REJECTED"
    ) {
      return {
        label:
          "Review again",

        disabled:
          false,

        className:
          "review-rejected",
      };
    }

    return {
      label:
        "Write review",

      disabled:
        false,

      className:
        "",
    };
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

  if (
    orders.length === 0
  ) {
    return (
      <div className="orders-empty">
        <span>
          NO ORDERS YET
        </span>

        <h3>
          Your dining history
          will appear here.
        </h3>

        <p>
          Place your first order
          from the menu and track
          its progress in real time.
        </p>
      </div>
    );
  }

  // ========================================
  // UI
  // ========================================

  return (
    <>
      <section className="orders-component">
        {/* =====================================
            SUMMARY
        ====================================== */}

        <div className="orders-summary">
          <span>
            {orders.length}{" "}
            {orders.length === 1
              ? "order"
              : "orders"}
          </span>

          <span>
            {
              orders.filter(
                (order) =>
                  isActiveOrder(
                    order.status
                  )
              ).length
            }{" "}
            active
          </span>
        </div>

        {/* =====================================
            ORDER LIST
        ====================================== */}

        <div className="orders-list">
          {visibleOrders.map(
            (order) => {
              const expanded =
                expandedOrderId ===
                order.id;

              const active =
                isActiveOrder(
                  order.status
                );

              return (
                <article
                  className={`order-card ${
                    active
                      ? "order-card-active"
                      : ""
                  }`}
                  key={order.id}
                >
                  {/* ==========================
                      COMPACT HEADER
                  =========================== */}

                  <div className="order-card-head">
                    <div className="order-identity">
                      <span className="order-number">
                        ORDER #
                        {order.id}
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
                        ).toFixed(
                          2
                        )}
                      </div>

                      <span
                        className={`order-status order-status-${order.status.toLowerCase()}`}
                      >
                        {
                          order.status
                        }
                      </span>

                      <button
                        type="button"
                        className="order-details-button"
                        onClick={() =>
                          toggleOrder(
                            order.id
                          )
                        }
                      >
                        {expanded
                          ? "Hide details"
                          : "View details"}
                      </button>
                    </div>
                  </div>

                  {/* ==========================
                      ACTIVE ORDER PROGRESS
                  =========================== */}

                  {active && (
                    <div className="compact-progress">
                      {statusOrder.map(
                        (
                          status
                        ) => {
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
                              key={
                                status
                              }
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

                  {/* ==========================
                      EXPANDED DETAILS
                  =========================== */}

                  {expanded && (
                    <div className="order-details">
                      {/* ======================
                          ITEMS
                      ======================= */}

                      <div className="order-items">
                        <div className="order-subheading">
                          Items
                        </div>

                        {order.items.map(
                          (
                            item
                          ) => {
                            const buttonInfo =
                              getReviewButtonInfo(
                                order,
                                item
                              );

                            return (
                              <div
                                className="order-item-row"
                                key={
                                  item.id
                                }
                              >
                                <span>
                                  {
                                    item
                                      .menuItem
                                      .name
                                  }

                                  <small>
                                    ×{" "}
                                    {
                                      item.quantity
                                    }
                                  </small>
                                </span>

                                <div className="order-item-actions">
                                  <strong>
                                    ₹
                                    {(
                                      Number(
                                        item.unitPrice
                                      ) *
                                      item.quantity
                                    ).toFixed(
                                      2
                                    )}
                                  </strong>

                                  {buttonInfo && (
                                    <button
                                      type="button"
                                      className={`write-review-button ${buttonInfo.className}`}
                                      disabled={
                                        buttonInfo.disabled
                                      }
                                      onClick={() =>
                                        openReview(
                                          order,
                                          item
                                        )
                                      }
                                    >
                                      {
                                        buttonInfo.label
                                      }
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          }
                        )}
                      </div>

                      {/* ======================
                          CANCELLED / JOURNEY
                      ======================= */}

                      {order.status ===
                      "CANCELLED" ? (
                        <div className="cancelled-note">
                          This order
                          was cancelled.
                        </div>
                      ) : (
                        <div className="full-order-timeline">
                          <div className="order-subheading">
                            Order journey
                          </div>

                          {statusOrder.map(
                            (
                              status
                            ) => {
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
                                  key={
                                    status
                                  }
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
            }
          )}
        </div>

        {/* =====================================
            PAGINATION
        ====================================== */}

        {orders.length >
          5 && (
          <div className="orders-pagination">
            {hasMoreOrders ? (
              <button
                type="button"
                className="pill"
                onClick={() =>
                  setVisibleCount(
                    (
                      current
                    ) =>
                      current +
                      5
                  )
                }
              >
                Show older
                orders
              </button>
            ) : (
              <button
                type="button"
                className="pill"
                onClick={() => {
                  setVisibleCount(
                    5
                  );

                  setExpandedOrderId(
                    null
                  );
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
              of{" "}
              {orders.length}
            </small>
          </div>
        )}
      </section>

      {/* =====================================
          REVIEW MODAL
      ====================================== */}

      <ReviewModal
        reviewTarget={
          reviewTarget
        }
        onClose={
          closeReview
        }
        onSubmitted={
          handleReviewSubmitted
        }
      />
    </>
  );
}

export default OrderTracking;