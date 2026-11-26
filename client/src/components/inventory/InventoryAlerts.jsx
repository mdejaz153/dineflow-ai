import { useEffect, useState } from "react";
import api from "../../services/api";

function InventoryAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAlerts = async () => {
    try {
      setError("");

      const response = await api.get(
        "/inventory-alerts"
      );

      setAlerts(response.data.alerts);
      setSummary(response.data.summary);
    } catch (error) {
      console.error(
        "Inventory alerts fetch error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load inventory alerts"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();

    const interval = setInterval(
      fetchAlerts,
      5000
    );

    return () =>
      clearInterval(interval);
  }, []);

  const formatSeverity = (severity) => {
    if (severity === "OUT_OF_STOCK") {
      return "Out of stock";
    }

    if (severity === "CRITICAL") {
      return "Critical";
    }

    if (severity === "LOW") {
      return "Low stock";
    }

    return "Healthy";
  };

  if (loading) {
    return (
      <section className="manager-loading-card">
        <span>INVENTORY INTELLIGENCE</span>
        <h2>Checking stock health...</h2>
      </section>
    );
  }

  if (error) {
    return (
      <section className="manager-error-card">
        <span>INVENTORY</span>
        <h2>Alerts unavailable.</h2>
        <p>{error}</p>
      </section>
    );
  }

  if (!summary) {
    return null;
  }

  return (
    <section className="manager-module inventory-alerts">
      <div className="manager-section-heading">
        <div>
          <span>SMART STOCK MONITORING</span>

          <h2>Inventory alerts</h2>

          <p>
            Live stock health, shortage
            severity and replenishment
            suggestions.
          </p>
        </div>

        <div className="live-indicator">
          <i />
          Live
        </div>
      </div>

      <div className="inventory-alert-summary">
        <article>
          <span>TOTAL ITEMS</span>
          <strong>{summary.totalItems}</strong>
        </article>

        <article className="healthy">
          <span>HEALTHY</span>
          <strong>{summary.healthyItems}</strong>
        </article>

        <article className="low">
          <span>LOW</span>
          <strong>{summary.lowItems}</strong>
        </article>

        <article className="critical">
          <span>CRITICAL</span>
          <strong>{summary.criticalItems}</strong>
        </article>

        <article className="out">
          <span>OUT OF STOCK</span>
          <strong>
            {summary.outOfStockItems}
          </strong>
        </article>
      </div>

      <div className="manager-panel">
        <div className="manager-panel-head">
          <div>
            <span>ATTENTION</span>
            <h3>Stock requiring action</h3>
          </div>

          <small>
            {summary.totalAlerts} alerts
          </small>
        </div>

        {alerts.length === 0 ? (
          <div className="all-clear">
            <i>✓</i>

            <div>
              <strong>
                Inventory is healthy.
              </strong>

              <p>
                No ingredients currently
                require immediate action.
              </p>
            </div>
          </div>
        ) : (
          <div className="inventory-alert-list">
            {alerts.map((alert) => (
              <article
                key={alert.id}
                className={`inventory-alert-card severity-${alert.severity.toLowerCase()}`}
              >
                <div className="alert-severity-mark">
                  <i />
                </div>

                <div className="alert-item">
                  <span>INGREDIENT</span>
                  <h4>{alert.name}</h4>
                  <p>{alert.message}</p>
                </div>

                <div className="alert-stock">
                  <span>CURRENT</span>

                  <strong>
                    {Number(
                      alert.currentStock
                    ).toFixed(3)}
                  </strong>

                  <small>{alert.unit}</small>
                </div>

                <div className="alert-stock">
                  <span>MINIMUM</span>

                  <strong>
                    {Number(
                      alert.minimumStock
                    ).toFixed(3)}
                  </strong>

                  <small>{alert.unit}</small>
                </div>

                <div className="alert-stock">
                  <span>SUGGESTED REORDER</span>

                  <strong>
                    {Number(
                      alert.suggestedReorder
                    ).toFixed(3)}
                  </strong>

                  <small>{alert.unit}</small>
                </div>

                <span
                  className={`manager-status severity-${alert.severity.toLowerCase()}`}
                >
                  {formatSeverity(
                    alert.severity
                  )}
                </span>

                {alert.stockPercentage !==
                  null && (
                  <div className="stock-level-bar">
                    <div>
                      <i
                        style={{
                          width: `${Math.min(
                            Number(
                              alert.stockPercentage
                            ),
                            100
                          )}%`,
                        }}
                      />
                    </div>

                    <small>
                      {Number(
                        alert.stockPercentage
                      ).toFixed(1)}
                      % of minimum
                    </small>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default InventoryAlerts;