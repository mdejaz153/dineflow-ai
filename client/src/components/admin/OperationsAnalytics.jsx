import { useEffect, useState } from "react";
import api from "../../services/api";

function OperationsAnalytics() {
  // ========================================
  // STATE
  // ========================================

  const [data, setData] = useState(null);
  const [loading, setLoading] =
    useState(true);
  const [error, setError] =
    useState("");

  // ========================================
  // FETCH OPERATIONS ANALYTICS
  // ========================================

  const fetchOperations = async () => {
    try {
      setError("");

      const response = await api.get(
        "/analytics/operations"
      );

      setData(response.data);
    } catch (error) {
      console.error(
        "Operations analytics error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load operations analytics"
      );
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // AUTO SYNC - EVERY 5 SECONDS
  // ========================================

  useEffect(() => {
    fetchOperations();

    const interval = setInterval(() => {
      fetchOperations();
    }, 5000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  // ========================================
  // HELPERS
  // ========================================

  const formatMoney = (value) => {
    return `₹${Number(value || 0).toFixed(2)}`;
  };

  const getAttentionClass = (level) => {
    switch (level) {
      case "HIGH":
        return "high";

      case "MEDIUM":
        return "medium";

      default:
        return "low";
    }
  };

  // ========================================
  // STATES
  // ========================================

  if (loading) {
    return (
      <section className="manager-loading-card">
        <span>LIVE OPERATIONS</span>

        <h2>
          Preparing your dashboard...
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
        <span>OPERATIONS</span>

        <h2>
          Analytics unavailable.
        </h2>

        <p>{error}</p>

        <button
          type="button"
          onClick={fetchOperations}
        >
          Try again
        </button>
      </section>
    );
  }

  if (!data) {
    return null;
  }

  const {
    orders,
    menu,
    reservations,
    inventory,
    procurement,
    attention,
  } = data;

  const activeOrders =
    Number(orders.pending || 0) +
    Number(orders.accepted || 0) +
    Number(orders.preparing || 0) +
    Number(orders.ready || 0);

  const activeReservations =
    Number(reservations.confirmed || 0) +
    Number(reservations.seated || 0);

  const inventoryIssues =
    Number(inventory.lowStockItems || 0) +
    Number(inventory.outOfStockItems || 0);

  const topDishes = [
    ...(menu.performance || []),
  ]
    .sort(
      (a, b) =>
        Number(b.revenue) -
        Number(a.revenue)
    )
    .slice(0, 5);

  return (
    <section className="operations-dashboard">
      {/* =====================================
          OVERVIEW HEADING
      ====================================== */}

      <div className="manager-section-heading">
        <div>
          <span>LIVE OPERATIONS</span>

          <h2>
            Restaurant overview
          </h2>

          <p>
            Live operational data refreshes
            automatically every five seconds.
          </p>
        </div>

        <div className="live-indicator">
          <i />
          Live
        </div>
      </div>

      {/* =====================================
          PRIMARY KPIs
      ====================================== */}

      <div className="manager-kpi-grid">
        <article className="manager-kpi-card">
          <div className="kpi-top">
            <span>ACTIVE ORDERS</span>
            <i>01</i>
          </div>

          <strong>{activeOrders}</strong>

          <p>
            {orders.total} total orders
          </p>
        </article>

        <article className="manager-kpi-card">
          <div className="kpi-top">
            <span>SERVED REVENUE</span>
            <i>02</i>
          </div>

          <strong className="money-kpi">
            {formatMoney(
              orders.servedRevenue
            )}
          </strong>

          <p>
            {orders.served} served orders
          </p>
        </article>

        <article className="manager-kpi-card">
          <div className="kpi-top">
            <span>RESERVATIONS</span>
            <i>03</i>
          </div>

          <strong>
            {activeReservations}
          </strong>

          <p>
            {reservations.total} total
            reservations
          </p>
        </article>

        <article
          className={`manager-kpi-card ${
            inventoryIssues > 0
              ? "needs-attention"
              : ""
          }`}
        >
          <div className="kpi-top">
            <span>INVENTORY ISSUES</span>
            <i>04</i>
          </div>

          <strong>
            {inventoryIssues}
          </strong>

          <p>
            {inventory.outOfStockItems} out
            of stock
          </p>
        </article>
      </div>

      {/* =====================================
          ATTENTION
      ====================================== */}

      <div className="manager-panel attention-panel">
        <div className="manager-panel-head">
          <div>
            <span>ATTENTION</span>

            <h3>
              Operational attention
            </h3>
          </div>

          <small>
            {attention.length === 0
              ? "All clear"
              : `${attention.length} ${
                  attention.length === 1
                    ? "item"
                    : "items"
                }`}
          </small>
        </div>

        {attention.length === 0 ? (
          <div className="all-clear">
            <i>✓</i>

            <div>
              <strong>
                Operations look healthy.
              </strong>

              <p>
                No immediate operational
                issues require manager
                attention.
              </p>
            </div>
          </div>
        ) : (
          <div className="attention-list">
            {attention.map(
              (item, index) => (
                <article
                  key={`${item.type}-${index}`}
                  className={`attention-item ${getAttentionClass(
                    item.level
                  )}`}
                >
                  <i />

                  <div>
                    <span>
                      {item.level}
                    </span>

                    <strong>
                      {item.type}
                    </strong>

                    <p>
                      {item.message}
                    </p>
                  </div>
                </article>
              )
            )}
          </div>
        )}
      </div>

      {/* =====================================
          ORDER + RESERVATION STATUS
      ====================================== */}

      <div className="manager-two-column">
        <div className="manager-panel">
          <div className="manager-panel-head">
            <div>
              <span>ORDERS</span>

              <h3>
                Kitchen flow
              </h3>
            </div>

            <strong>
              {orders.total}
            </strong>
          </div>

          <div className="metric-list">
            <div>
              <span>Pending</span>
              <strong>
                {orders.pending}
              </strong>
            </div>

            <div>
              <span>Accepted</span>
              <strong>
                {orders.accepted}
              </strong>
            </div>

            <div>
              <span>Preparing</span>
              <strong>
                {orders.preparing}
              </strong>
            </div>

            <div>
              <span>Ready</span>
              <strong>
                {orders.ready}
              </strong>
            </div>

            <div>
              <span>Served</span>
              <strong>
                {orders.served}
              </strong>
            </div>

            <div>
              <span>Cancelled</span>
              <strong>
                {orders.cancelled}
              </strong>
            </div>
          </div>

          <div className="manager-finance-row">
            <div>
              <span>
                ACTIVE REVENUE
              </span>

              <strong>
                {formatMoney(
                  orders.totalRevenue
                )}
              </strong>
            </div>

            <div>
              <span>
                SERVED REVENUE
              </span>

              <strong>
                {formatMoney(
                  orders.servedRevenue
                )}
              </strong>
            </div>
          </div>
        </div>

        <div className="manager-panel">
          <div className="manager-panel-head">
            <div>
              <span>RESERVATIONS</span>

              <h3>
                Dining room
              </h3>
            </div>

            <strong>
              {reservations.total}
            </strong>
          </div>

          <div className="metric-list">
            <div>
              <span>Confirmed</span>
              <strong>
                {reservations.confirmed}
              </strong>
            </div>

            <div>
              <span>Seated</span>
              <strong>
                {reservations.seated}
              </strong>
            </div>

            <div>
              <span>Completed</span>
              <strong>
                {reservations.completed}
              </strong>
            </div>

            <div>
              <span>Cancelled</span>
              <strong>
                {reservations.cancelled}
              </strong>
            </div>

            <div>
              <span>No show</span>
              <strong>
                {reservations.noShow}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================
          MENU PERFORMANCE
      ====================================== */}

      <div className="manager-panel">
        <div className="manager-panel-head">
          <div>
            <span>MENU PERFORMANCE</span>

            <h3>
              Best performing dishes
            </h3>
          </div>

          {menu.mostOrderedDish && (
            <small>
              Top:{" "}
              {menu.mostOrderedDish.name}
            </small>
          )}
        </div>

        {menu.mostOrderedDish ? (
          <>
            <div className="top-dish-card">
              <div className="top-dish-rank">
                01
              </div>

              <div>
                <span>
                  MOST ORDERED
                </span>

                <h4>
                  {
                    menu
                      .mostOrderedDish
                      .name
                  }
                </h4>
              </div>

              <div>
                <span>
                  UNITS SOLD
                </span>

                <strong>
                  {
                    menu
                      .mostOrderedDish
                      .unitsSold
                  }
                </strong>
              </div>

              <div>
                <span>
                  REVENUE
                </span>

                <strong>
                  {formatMoney(
                    menu
                      .mostOrderedDish
                      .revenue
                  )}
                </strong>
              </div>
            </div>

            {topDishes.length > 0 && (
              <div className="manager-table-wrap">
                <table className="manager-table">
                  <thead>
                    <tr>
                      <th>Dish</th>
                      <th>Units</th>
                      <th>Orders</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>

                  <tbody>
                    {topDishes.map(
                      (item) => (
                        <tr
                          key={
                            item.menuItemId
                          }
                        >
                          <td>
                            {item.name}
                          </td>

                          <td>
                            {
                              item.unitsSold
                            }
                          </td>

                          <td>
                            {
                              item.orderAppearances
                            }
                          </td>

                          <td>
                            {formatMoney(
                              item.revenue
                            )}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <div className="manager-empty-state">
            No menu sales data yet.
          </div>
        )}
      </div>

      {/* =====================================
          INVENTORY + PROCUREMENT
      ====================================== */}

      <div className="manager-two-column">
        <div className="manager-panel">
          <div className="manager-panel-head">
            <div>
              <span>INVENTORY</span>

              <h3>
                Stock health
              </h3>
            </div>

            <strong>
              {inventory.totalItems}
            </strong>
          </div>

          <div className="inventory-health">
            <div className="health-item healthy">
              <span>Healthy</span>

              <strong>
                {inventory.healthyItems}
              </strong>
            </div>

            <div className="health-item low">
              <span>Low stock</span>

              <strong>
                {inventory.lowStockItems}
              </strong>
            </div>

            <div className="health-item out">
              <span>Out of stock</span>

              <strong>
                {
                  inventory.outOfStockItems
                }
              </strong>
            </div>
          </div>
        </div>

        <div className="manager-panel">
          <div className="manager-panel-head">
            <div>
              <span>PROCUREMENT</span>

              <h3>
                Reorder pipeline
              </h3>
            </div>

            <strong>
              {procurement.totalRequests}
            </strong>
          </div>

          <div className="metric-list">
            <div>
              <span>Active</span>

              <strong>
                {
                  procurement.activeRequests
                }
              </strong>
            </div>

            <div>
              <span>
                Pending approval
              </span>

              <strong>
                {procurement.pending}
              </strong>
            </div>

            <div>
              <span>
                Awaiting delivery
              </span>

              <strong>
                {procurement.approved}
              </strong>
            </div>

            <div>
              <span>Received</span>

              <strong>
                {procurement.received}
              </strong>
            </div>

            <div>
              <span>Rejected</span>

              <strong>
                {procurement.rejected}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default OperationsAnalytics;