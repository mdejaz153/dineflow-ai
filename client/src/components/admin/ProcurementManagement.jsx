import {
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../../services/api";

function ProcurementManagement() {
  // ========================================
  // STATE
  // ========================================

  const [
    reorderRequests,
    setReorderRequests,
  ] = useState([]);

  const [summary, setSummary] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [searchQuery, setSearchQuery] =
    useState("");

  const [historyLimit, setHistoryLimit] =
    useState(8);

  const [expandedId, setExpandedId] =
    useState(null);

  // ========================================
  // FETCH PROCUREMENT
  // ========================================

  const fetchReorders = async () => {
    try {
      setError("");

      const response =
        await api.get("/reorders");

      setReorderRequests(
        response.data.reorderRequests
      );

      setSummary(
        response.data.summary
      );
    } catch (error) {
      console.error(
        "Manager reorder fetch error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load procurement requests"
      );
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // AUTO SYNC
  // ========================================

  useEffect(() => {
    fetchReorders();

    const interval =
      setInterval(() => {
        fetchReorders();
      }, 5000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  // ========================================
  // SUMMARY
  // ========================================

  const recalculateSummary = (
    requests
  ) => {
    setSummary({
      total: requests.length,

      pending: requests.filter(
        (request) =>
          request.status === "PENDING"
      ).length,

      approved: requests.filter(
        (request) =>
          request.status === "APPROVED"
      ).length,

      rejected: requests.filter(
        (request) =>
          request.status === "REJECTED"
      ).length,

      received: requests.filter(
        (request) =>
          request.status === "RECEIVED"
      ).length,
    });
  };

  // ========================================
  // APPROVE / REJECT
  // ========================================

  const handleReview = async (
    requestId,
    newStatus
  ) => {
    try {
      const response =
        await api.patch(
          `/reorders/${requestId}/review`,
          {
            status: newStatus,
          }
        );

      const updatedRequest =
        response.data.reorderRequest;

      const updatedRequests =
        reorderRequests.map(
          (request) =>
            request.id === requestId
              ? updatedRequest
              : request
        );

      setReorderRequests(
        updatedRequests
      );

      recalculateSummary(
        updatedRequests
      );

      alert(response.data.message);
    } catch (error) {
      console.error(
        "Review reorder error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to review reorder request"
      );
    }
  };

  // ========================================
  // FORMAT
  // ========================================

  const formatDateTime = (
    value
  ) => {
    if (!value) {
      return "—";
    }

    return new Date(
      value
    ).toLocaleString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }
    );
  };

  // ========================================
  // DERIVED DATA
  // ========================================

  const pendingRequests =
    useMemo(
      () =>
        reorderRequests.filter(
          (request) =>
            request.status ===
            "PENDING"
        ),
      [reorderRequests]
    );

  const historyRequests =
    useMemo(() => {
      const query =
        searchQuery
          .trim()
          .toLowerCase();

      return reorderRequests
        .filter(
          (request) =>
            request.status !==
            "PENDING"
        )
        .filter((request) => {
          const matchesStatus =
            statusFilter === "ALL" ||
            request.status ===
              statusFilter;

          const matchesSearch =
            !query ||
            request.inventoryItem
              ?.name
              ?.toLowerCase()
              .includes(query) ||
            request.createdBy
              ?.name
              ?.toLowerCase()
              .includes(query) ||
            String(request.id)
              .includes(query);

          return (
            matchesStatus &&
            matchesSearch
          );
        });
    }, [
      reorderRequests,
      searchQuery,
      statusFilter,
    ]);

  const visibleHistory =
    historyRequests.slice(
      0,
      historyLimit
    );

  // ========================================
  // STATES
  // ========================================

  if (loading) {
    return (
      <section className="manager-loading-card">
        <span>PROCUREMENT</span>

        <h2>
          Loading procurement pipeline...
        </h2>

        <div className="manager-loading-line">
          <i />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="manager-error-card">
        <span>PROCUREMENT</span>

        <h2>
          Procurement unavailable.
        </h2>

        <p>{error}</p>

        <button
          type="button"
          onClick={fetchReorders}
        >
          Try again
        </button>
      </section>
    );
  }

  // ========================================
  // UI
  // ========================================

  return (
    <section className="manager-module procurement-management">
      {/* HEADER */}

      <div className="manager-section-heading">
        <div>
          <span>
            SUPPLY PIPELINE
          </span>

          <h2>
            Procurement management
          </h2>

          <p>
            Review inventory reorder
            requests and monitor supplier
            deliveries across DineFlow.
          </p>
        </div>

        <div className="live-indicator">
          <i />
          Live
        </div>
      </div>

      {/* SUMMARY */}

      {summary && (
        <div className="procurement-summary-grid">
          <article>
            <span>TOTAL</span>
            <strong>
              {summary.total}
            </strong>
          </article>

          <article className="pending">
            <span>PENDING</span>
            <strong>
              {summary.pending}
            </strong>
          </article>

          <article className="approved">
            <span>APPROVED</span>
            <strong>
              {summary.approved}
            </strong>
          </article>

          <article className="received">
            <span>RECEIVED</span>
            <strong>
              {summary.received}
            </strong>
          </article>

          <article className="rejected">
            <span>REJECTED</span>
            <strong>
              {summary.rejected}
            </strong>
          </article>
        </div>
      )}

      {/* =====================================
          PENDING APPROVALS
      ====================================== */}

      <div className="manager-panel">
        <div className="manager-panel-head">
          <div>
            <span>
              NEEDS REVIEW
            </span>

            <h3>
              Pending approvals
            </h3>
          </div>

          <small>
            {pendingRequests.length}{" "}
            pending
          </small>
        </div>

        {pendingRequests.length ===
        0 ? (
          <div className="all-clear">
            <i>✓</i>

            <div>
              <strong>
                Nothing waiting for
                approval.
              </strong>

              <p>
                New inventory reorder
                requests will appear here
                automatically.
              </p>
            </div>
          </div>
        ) : (
          <div className="procurement-review-list">
            {pendingRequests.map(
              (request) => (
                <article
                  className="procurement-review-card"
                  key={request.id}
                >
                  <div className="procurement-request-id">
                    <span>
                      REQUEST
                    </span>

                    <strong>
                      #{request.id}
                    </strong>
                  </div>

                  <div className="procurement-item-main">
                    <span>
                      INGREDIENT
                    </span>

                    <h4>
                      {
                        request
                          .inventoryItem
                          .name
                      }
                    </h4>

                    <p>
                      Requested by{" "}
                      <strong>
                        {
                          request
                            .createdBy
                            .name
                        }
                      </strong>
                    </p>
                  </div>

                  <div className="procurement-quantity">
                    <span>
                      QUANTITY
                    </span>

                    <strong>
                      {Number(
                        request.quantity
                      ).toFixed(3)}
                    </strong>

                    <small>
                      {
                        request
                          .inventoryItem
                          .unit
                      }
                    </small>
                  </div>

                  <div className="procurement-created">
                    <span>
                      CREATED
                    </span>

                    <strong>
                      {formatDateTime(
                        request.createdAt
                      )}
                    </strong>
                  </div>

                  {request.note && (
                    <div className="procurement-note">
                      <span>
                        REQUEST NOTE
                      </span>

                      <p>
                        {request.note}
                      </p>
                    </div>
                  )}

                  <div className="procurement-review-actions">
                    <button
                      type="button"
                      className="manager-primary-action"
                      onClick={() =>
                        handleReview(
                          request.id,
                          "APPROVED"
                        )
                      }
                    >
                      Approve
                    </button>

                    <button
                      type="button"
                      className="manager-danger-action"
                      onClick={() =>
                        handleReview(
                          request.id,
                          "REJECTED"
                        )
                      }
                    >
                      Reject
                    </button>
                  </div>
                </article>
              )
            )}
          </div>
        )}
      </div>

      {/* =====================================
          PROCUREMENT HISTORY
      ====================================== */}

      <div className="manager-panel">
        <div className="manager-panel-head">
          <div>
            <span>
              HISTORY
            </span>

            <h3>
              Procurement requests
            </h3>
          </div>

          <small>
            {historyRequests.length} shown
          </small>
        </div>

        <div className="procurement-toolbar">
          <div className="manager-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search item, requester or ID..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(
                  e.target.value
                )
              }
            />
          </div>

          <div className="procurement-filters">
            {[
              ["ALL", "All"],
              [
                "APPROVED",
                "Approved",
              ],
              [
                "RECEIVED",
                "Received",
              ],
              [
                "REJECTED",
                "Rejected",
              ],
            ].map(
              ([value, label]) => (
                <button
                  type="button"
                  key={value}
                  className={
                    statusFilter ===
                    value
                      ? "active"
                      : ""
                  }
                  onClick={() => {
                    setStatusFilter(
                      value
                    );

                    setHistoryLimit(
                      8
                    );
                  }}
                >
                  {label}
                </button>
              )
            )}
          </div>
        </div>

        {visibleHistory.length ===
        0 ? (
          <div className="manager-empty-state">
            No procurement history
            matches this filter.
          </div>
        ) : (
          <div className="procurement-history-list">
            {visibleHistory.map(
              (request) => {
                const expanded =
                  expandedId ===
                  request.id;

                return (
                  <article
                    className="procurement-history-card"
                    key={request.id}
                  >
                    <div className="procurement-history-main">
                      <div>
                        <span>
                          #{request.id}
                        </span>

                        <strong>
                          {
                            request
                              .inventoryItem
                              .name
                          }
                        </strong>
                      </div>

                      <div>
                        <span>
                          QUANTITY
                        </span>

                        <strong>
                          {Number(
                            request.quantity
                          ).toFixed(
                            3
                          )}{" "}
                          {
                            request
                              .inventoryItem
                              .unit
                          }
                        </strong>
                      </div>

                      <div>
                        <span>
                          REQUESTED BY
                        </span>

                        <strong>
                          {
                            request
                              .createdBy
                              .name
                          }
                        </strong>
                      </div>

                      <span
                        className={`manager-status procurement-${request.status.toLowerCase()}`}
                      >
                        {
                          request.status
                        }
                      </span>

                      <button
                        type="button"
                        className="manager-table-action"
                        onClick={() =>
                          setExpandedId(
                            expanded
                              ? null
                              : request.id
                          )
                        }
                      >
                        {expanded
                          ? "Hide"
                          : "Details"}
                      </button>
                    </div>

                    {expanded && (
                      <div className="procurement-history-details">
                        <div>
                          <span>
                            CREATED
                          </span>

                          <strong>
                            {formatDateTime(
                              request.createdAt
                            )}
                          </strong>
                        </div>

                        <div>
                          <span>
                            REVIEWED BY
                          </span>

                          <strong>
                            {request
                              .reviewedBy
                              ?.name ||
                              "—"}
                          </strong>
                        </div>

                        <div>
                          <span>
                            NOTE
                          </span>

                          <strong>
                            {request.note ||
                              "No note"}
                          </strong>
                        </div>
                      </div>
                    )}
                  </article>
                );
              }
            )}
          </div>
        )}

        {historyRequests.length >
          8 && (
          <div className="manager-pagination">
            {historyLimit <
            historyRequests.length ? (
              <button
                type="button"
                className="manager-table-action"
                onClick={() =>
                  setHistoryLimit(
                    (current) =>
                      current + 8
                  )
                }
              >
                Show older requests
              </button>
            ) : (
              <button
                type="button"
                className="manager-table-action"
                onClick={() => {
                  setHistoryLimit(8);
                  setExpandedId(null);
                }}
              >
                Show less
              </button>
            )}

            <small>
              Showing{" "}
              {Math.min(
                historyLimit,
                historyRequests.length
              )}{" "}
              of{" "}
              {historyRequests.length}
            </small>
          </div>
        )}
      </div>
    </section>
  );
}

export default ProcurementManagement;