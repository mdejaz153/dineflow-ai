import { useEffect, useState } from "react";
import api from "../../services/api";

function DemandForecast({
  allowReorder = false,
}) {
  const [methodology, setMethodology] =
    useState(null);

  const [summary, setSummary] =
    useState(null);

  const [insight, setInsight] =
    useState(null);

  const [forecasts, setForecasts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [
    activeReorders,
    setActiveReorders,
  ] = useState([]);

  const [
    creatingReorderFor,
    setCreatingReorderFor,
  ] = useState(null);

  // ========================================
  // FETCH FORECAST
  // ========================================

  const fetchForecast = async () => {
    try {
      setError("");

      const response = await api.get(
        "/forecast/demand"
      );

      setMethodology(
        response.data.methodology
      );

      setSummary(
        response.data.summary
      );

      setInsight(
        response.data.insight
      );

      setForecasts(
        response.data.forecasts
      );
    } catch (error) {
      console.error(
        "Demand forecast fetch error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load demand forecast"
      );
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // ACTIVE PROCUREMENT
  // Inventory staff only
  // ========================================

  const fetchActiveReorders =
    async () => {
      if (!allowReorder) {
        return;
      }

      try {
        const response =
          await api.get(
            "/reorders/my-requests"
          );

        const active =
          response.data.reorderRequests.filter(
            (request) =>
              request.status ===
                "PENDING" ||
              request.status ===
                "APPROVED"
          );

        setActiveReorders(active);
      } catch (error) {
        console.error(
          "Active reorder fetch error:",
          error
        );
      }
    };

  // ========================================
  // AUTO SYNC
  // ========================================

  useEffect(() => {
    fetchForecast();

    if (allowReorder) {
      fetchActiveReorders();
    }

    const interval = setInterval(
      () => {
        fetchForecast();

        if (allowReorder) {
          fetchActiveReorders();
        }
      },
      5000
    );

    return () =>
      clearInterval(interval);
  }, [allowReorder]);

  // ========================================
  // ACTIVE REORDER
  // ========================================

  const getActiveReorder = (
    inventoryItemId
  ) => {
    return activeReorders.find(
      (request) =>
        request.inventoryItemId ===
        inventoryItemId
    );
  };

  // ========================================
  // CREATE FORECAST REORDER
  // ========================================

  const handleCreateForecastReorder =
    async (forecast) => {
      if (
        !forecast.recommendedReorder ||
        forecast.recommendedReorder <= 0
      ) {
        alert(
          "No reorder is currently recommended for this item"
        );

        return;
      }

      const existingActiveRequest =
        getActiveReorder(
          forecast.inventoryItemId
        );

      if (existingActiveRequest) {
        alert(
          "An active reorder request already exists for this inventory item"
        );

        return;
      }

      try {
        setCreatingReorderFor(
          forecast.inventoryItemId
        );

        const response =
          await api.post(
            "/reorders",
            {
              inventoryItemId:
                forecast.inventoryItemId,

              quantity:
                forecast.recommendedReorder,

              note:
                `7-day demand forecast reorder — ${forecast.riskLevel} risk`,
            }
          );

        alert(
          response.data.message
        );

        await fetchActiveReorders();
      } catch (error) {
        console.error(
          "Forecast reorder error:",
          error
        );

        alert(
          error.response?.data
            ?.message ||
            "Failed to create forecast reorder request"
        );
      } finally {
        setCreatingReorderFor(
          null
        );
      }
    };

  // ========================================
  // HELPERS
  // ========================================

  const riskLabel = (risk) => {
    switch (risk) {
      case "HIGH":
        return "High risk";

      case "MEDIUM":
        return "Medium risk";

      case "LOW":
        return "Low risk";

      default:
        return "No data";
    }
  };

  // ========================================
  // STATES
  // ========================================

  if (loading) {
    return (
      <section className="manager-loading-card">
        <span>PREDICTIVE PLANNING</span>

        <h2>
          Generating demand forecast...
        </h2>
      </section>
    );
  }

  if (error) {
    return (
      <section className="manager-error-card">
        <span>FORECAST</span>

        <h2>
          Forecast unavailable.
        </h2>

        <p>{error}</p>

        <button
          type="button"
          onClick={fetchForecast}
        >
          Try again
        </button>
      </section>
    );
  }

  if (!summary || !methodology) {
    return null;
  }

  // ========================================
  // UI
  // ========================================

  return (
    <section className="manager-module demand-forecast">
      <div className="manager-section-heading">
        <div>
          <span>
            PREDICTIVE PLANNING
          </span>

          <h2>
            Demand forecast
          </h2>

          <p>
            Consumption-based inventory
            planning for upcoming demand
            and shortage risk.
          </p>
        </div>

        <div className="live-indicator">
          <i />
          Live
        </div>
      </div>

      {/* SUMMARY */}

      <div className="forecast-summary-grid">
        <article>
          <span>TOTAL ITEMS</span>

          <strong>
            {summary.totalItems}
          </strong>
        </article>

        <article className="danger">
          <span>HIGH RISK</span>

          <strong>
            {summary.highRiskItems}
          </strong>
        </article>

        <article className="warning">
          <span>MEDIUM RISK</span>

          <strong>
            {summary.mediumRiskItems}
          </strong>
        </article>

        <article className="healthy">
          <span>LOW RISK</span>

          <strong>
            {summary.lowRiskItems}
          </strong>
        </article>

        <article>
          <span>REORDER ADVISED</span>

          <strong>
            {
              summary.reorderRecommendedItems
            }
          </strong>
        </article>
      </div>

      {/* MODEL */}

      <div className="forecast-method-grid">
        <div>
          <span>ANALYSIS WINDOW</span>

          <strong>
            {
              methodology.analysisWindowDays
            }{" "}
            days
          </strong>
        </div>

        <div>
          <span>FORECAST HORIZON</span>

          <strong>
            {methodology.forecastDays}{" "}
            days
          </strong>
        </div>

        <div>
          <span>MODEL</span>

          <strong>
            Recent Average Consumption
          </strong>
        </div>

        <div>
          <span>SAFETY STOCK</span>

          <strong>
            Inventory Minimum Stock
          </strong>
        </div>
      </div>

      {/* INSIGHT */}

      {insight && (
        <div
          className={`manager-insight-card insight-${insight.level.toLowerCase()}`}
        >
          <div className="insight-dot" />

          <div>
            <span>
              FORECAST INSIGHT ·{" "}
              {insight.level}
            </span>

            <p>
              {insight.message}
            </p>
          </div>
        </div>
      )}

      {/* FORECAST TABLE */}

      <div className="manager-panel">
        <div className="manager-panel-head">
          <div>
            <span>
              INGREDIENT FORECAST
            </span>

            <h3>
              Upcoming demand
            </h3>
          </div>

          <small>
            {forecasts.length} items
          </small>
        </div>

        {forecasts.length === 0 ? (
          <div className="manager-empty-state">
            No forecast data available.
          </div>
        ) : (
          <div className="manager-table-wrap">
            <table className="manager-table forecast-table">
              <thead>
                <tr>
                  <th>Ingredient</th>
                  <th>Current</th>
                  <th>Avg / Day</th>
                  <th>
                    Forecast Demand
                  </th>
                  <th>
                    Projected Stock
                  </th>
                  <th>
                    Safety Stock
                  </th>
                  <th>
                    Shortage
                  </th>
                  <th>
                    Recommended
                  </th>
                  <th>Risk</th>

                  {allowReorder && (
                    <th>
                      Procurement
                    </th>
                  )}
                </tr>
              </thead>

              <tbody>
                {forecasts.map(
                  (forecast) => {
                    const activeReorder =
                      getActiveReorder(
                        forecast.inventoryItemId
                      );

                    return (
                      <tr
                        key={
                          forecast.inventoryItemId
                        }
                      >
                        <td>
                          <strong>
                            {
                              forecast.name
                            }
                          </strong>
                        </td>

                        <td>
                          {Number(
                            forecast.currentStock
                          ).toFixed(3)}{" "}
                          {forecast.unit}
                        </td>

                        <td>
                          {Number(
                            forecast.averageDailyConsumption
                          ).toFixed(3)}{" "}
                          {forecast.unit}
                          /day
                        </td>

                        <td>
                          {Number(
                            forecast.forecastDemand
                          ).toFixed(3)}{" "}
                          {forecast.unit}
                        </td>

                        <td>
                          {Number(
                            forecast.projectedStockAfterForecast
                          ).toFixed(3)}{" "}
                          {forecast.unit}
                        </td>

                        <td>
                          {Number(
                            forecast.safetyStock
                          ).toFixed(3)}{" "}
                          {forecast.unit}
                        </td>

                        <td>
                          {Number(
                            forecast.expectedShortage
                          ).toFixed(3)}{" "}
                          {forecast.unit}
                        </td>

                        <td>
                          <strong>
                            {Number(
                              forecast.recommendedReorder
                            ).toFixed(3)}{" "}
                            {
                              forecast.unit
                            }
                          </strong>
                        </td>

                        <td>
                          <span
                            className={`manager-status risk-${forecast.riskLevel.toLowerCase()}`}
                          >
                            {riskLabel(
                              forecast.riskLevel
                            )}
                          </span>
                        </td>

                        {allowReorder && (
                          <td>
                            {activeReorder
                              ?.status ===
                            "PENDING" ? (
                              <span className="manager-status warning">
                                Pending
                              </span>
                            ) : activeReorder
                                ?.status ===
                              "APPROVED" ? (
                              <span className="manager-status success">
                                Awaiting
                                delivery
                              </span>
                            ) : forecast.recommendedReorder >
                              0 ? (
                              <button
                                type="button"
                                className="manager-table-action"
                                disabled={
                                  creatingReorderFor ===
                                  forecast.inventoryItemId
                                }
                                onClick={() =>
                                  handleCreateForecastReorder(
                                    forecast
                                  )
                                }
                              >
                                {creatingReorderFor ===
                                forecast.inventoryItemId
                                  ? "Creating..."
                                  : "Create reorder"}
                              </button>
                            ) : (
                              "—"
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}

        <p className="forecast-disclaimer">
          Forecast accuracy improves as
          more recent operational
          consumption data becomes
          available.
        </p>
      </div>
    </section>
  );
}

export default DemandForecast;