import { useEffect, useState } from "react";
import api from "../../services/api";

function ConsumptionAnalytics() {
  const [summary, setSummary] =
    useState(null);

  const [insight, setInsight] =
    useState(null);

  const [items, setItems] =
    useState([]);

  const [
    analysisWindowDays,
    setAnalysisWindowDays,
  ] = useState(30);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const fetchConsumptionAnalytics =
    async () => {
      try {
        setError("");

        const response = await api.get(
          "/analytics/consumption"
        );

        setSummary(
          response.data.summary
        );

        setInsight(
          response.data.insight
        );

        setItems(
          response.data.items
        );

        setAnalysisWindowDays(
          response.data.analysisWindowDays
        );
      } catch (error) {
        console.error(
          "Consumption analytics fetch error:",
          error
        );

        setError(
          error.response?.data?.message ||
            "Failed to load consumption analytics"
        );
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    fetchConsumptionAnalytics();

    const interval = setInterval(
      fetchConsumptionAnalytics,
      5000
    );

    return () =>
      clearInterval(interval);
  }, []);

  const coverageLabel = (status) => {
    switch (status) {
      case "URGENT":
        return "Urgent";

      case "LOW_COVERAGE":
        return "Low coverage";

      case "HEALTHY":
        return "Healthy";

      default:
        return "No usage data";
    }
  };

  if (loading) {
    return (
      <section className="manager-loading-card">
        <span>CONSUMPTION</span>
        <h2>Analysing ingredient usage...</h2>
      </section>
    );
  }

  if (error) {
    return (
      <section className="manager-error-card">
        <span>CONSUMPTION</span>
        <h2>Analytics unavailable.</h2>
        <p>{error}</p>
      </section>
    );
  }

  if (!summary) {
    return null;
  }

  return (
    <section className="manager-module consumption-management">
      <div className="manager-section-heading">
        <div>
          <span>DEMAND INTELLIGENCE</span>

          <h2>Consumption analytics</h2>

          <p>
            Ingredient usage and stock
            coverage across the last{" "}
            {analysisWindowDays} days.
          </p>
        </div>

        <div className="live-indicator">
          <i />
          Live
        </div>
      </div>

      <div className="analytics-summary-grid">
        <article>
          <span>INVENTORY ITEMS</span>
          <strong>
            {summary.totalInventoryItems}
          </strong>
        </article>

        <article>
          <span>WITH USAGE DATA</span>
          <strong>
            {summary.itemsWithConsumption}
          </strong>
        </article>

        <article className="danger">
          <span>URGENT COVERAGE</span>
          <strong>
            {summary.urgentItems}
          </strong>
        </article>

        <article className="warning">
          <span>LOW COVERAGE</span>
          <strong>
            {summary.lowCoverageItems}
          </strong>
        </article>
      </div>

      {summary.fastestMovingItem && (
        <div className="manager-highlight-card">
          <div>
            <span>FASTEST MOVING</span>

            <h3>
              {
                summary.fastestMovingItem
                  .name
              }
            </h3>
          </div>

          <div>
            <span>AVERAGE USAGE</span>

            <strong>
              {Number(
                summary.fastestMovingItem
                  .averageDailyConsumption
              ).toFixed(3)}{" "}
              {
                summary.fastestMovingItem
                  .unit
              }
              /day
            </strong>
          </div>
        </div>
      )}

      {insight && (
        <div
          className={`manager-insight-card insight-${insight.level.toLowerCase()}`}
        >
          <div className="insight-dot" />

          <div>
            <span>
              STOCK COVERAGE INSIGHT ·{" "}
              {insight.level}
            </span>

            <p>{insight.message}</p>
          </div>
        </div>
      )}

      <div className="manager-panel">
        <div className="manager-panel-head">
          <div>
            <span>INGREDIENTS</span>
            <h3>Consumption detail</h3>
          </div>

          <small>
            Last {analysisWindowDays} days
          </small>
        </div>

        {items.length === 0 ? (
          <div className="manager-empty-state">
            No consumption data available.
          </div>
        ) : (
          <div className="manager-table-wrap">
            <table className="manager-table analytics-table">
              <thead>
                <tr>
                  <th>Ingredient</th>
                  <th>Stock</th>
                  <th>Consumed</th>
                  <th>Events</th>
                  <th>Avg / Day</th>
                  <th>Days Left</th>
                  <th>Waste</th>
                  <th>Waste Rate</th>
                  <th>Coverage</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr
                    key={
                      item.inventoryItemId
                    }
                  >
                    <td>
                      <strong>
                        {item.name}
                      </strong>
                    </td>

                    <td>
                      {Number(
                        item.currentStock
                      ).toFixed(3)}{" "}
                      {item.unit}
                    </td>

                    <td>
                      {Number(
                        item.totalConsumed
                      ).toFixed(3)}{" "}
                      {item.unit}
                    </td>

                    <td>
                      {
                        item.consumptionEvents
                      }
                    </td>

                    <td>
                      {Number(
                        item.averageDailyConsumption
                      ).toFixed(3)}{" "}
                      {item.unit}/day
                    </td>

                    <td>
                      {item.estimatedDaysRemaining ===
                      null
                        ? "—"
                        : `${item.estimatedDaysRemaining} days`}
                    </td>

                    <td>
                      {Number(
                        item.totalWaste
                      ).toFixed(3)}{" "}
                      {item.unit}
                    </td>

                    <td>
                      {Number(
                        item.wasteRate
                      ).toFixed(1)}
                      %
                    </td>

                    <td>
                      <span
                        className={`manager-status coverage-${item.stockCoverageStatus.toLowerCase()}`}
                      >
                        {coverageLabel(
                          item.stockCoverageStatus
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default ConsumptionAnalytics;