import { useEffect, useState } from "react";
import api from "../../services/api";

function WasteAnalytics() {
  const [summary, setSummary] =
    useState(null);

  const [insight, setInsight] =
    useState(null);

  const [itemWaste, setItemWaste] =
    useState([]);

  const [recentWaste, setRecentWaste] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const fetchWasteAnalytics =
    async () => {
      try {
        setError("");

        const response = await api.get(
          "/analytics/waste"
        );

        setSummary(
          response.data.summary
        );

        setInsight(
          response.data.insight
        );

        setItemWaste(
          response.data.itemWaste
        );

        setRecentWaste(
          response.data.recentWaste
        );
      } catch (error) {
        console.error(
          "Waste analytics fetch error:",
          error
        );

        setError(
          error.response?.data?.message ||
            "Failed to load waste analytics"
        );
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    fetchWasteAnalytics();

    const interval = setInterval(
      fetchWasteAnalytics,
      5000
    );

    return () =>
      clearInterval(interval);
  }, []);

  const formatDateTime = (value) => {
    if (!value) {
      return "—";
    }

    return new Date(value).toLocaleString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      }
    );
  };

  if (loading) {
    return (
      <section className="manager-loading-card">
        <span>WASTE INTELLIGENCE</span>
        <h2>Analysing waste activity...</h2>
      </section>
    );
  }

  if (error) {
    return (
      <section className="manager-error-card">
        <span>WASTE</span>
        <h2>Analytics unavailable.</h2>
        <p>{error}</p>
      </section>
    );
  }

  if (!summary) {
    return null;
  }

  return (
    <section className="manager-module waste-management">
      <div className="manager-section-heading">
        <div>
          <span>WASTE INTELLIGENCE</span>

          <h2>Waste analytics</h2>

          <p>
            Monitor ingredient loss and
            identify recurring waste
            patterns.
          </p>
        </div>

        <div className="live-indicator">
          <i />
          Live
        </div>
      </div>

      <div className="analytics-summary-grid">
        <article>
          <span>WASTE EVENTS</span>
          <strong>
            {summary.totalWasteEvents}
          </strong>
        </article>

        <article>
          <span>ITEMS WITH WASTE</span>
          <strong>
            {summary.itemsWithWaste}
          </strong>
        </article>

        {summary.highestWasteItem && (
          <article className="warning wide">
            <span>HIGHEST FREQUENCY</span>

            <strong>
              {
                summary.highestWasteItem
                  .name
              }
            </strong>

            <small>
              {
                summary.highestWasteItem
                  .wasteEvents
              }{" "}
              events ·{" "}
              {Number(
                summary.highestWasteItem
                  .totalWaste
              ).toFixed(3)}{" "}
              {
                summary.highestWasteItem
                  .unit
              }
            </small>
          </article>
        )}
      </div>

      {insight && (
        <div
          className={`manager-insight-card insight-${insight.level.toLowerCase()}`}
        >
          <div className="insight-dot" />

          <div>
            <span>
              SMART WASTE INSIGHT ·{" "}
              {insight.level}
            </span>

            <p>{insight.message}</p>
          </div>
        </div>
      )}

      <div className="manager-two-column">
        <div className="manager-panel">
          <div className="manager-panel-head">
            <div>
              <span>BY INGREDIENT</span>
              <h3>Waste totals</h3>
            </div>

            <small>
              {itemWaste.length} items
            </small>
          </div>

          {itemWaste.length === 0 ? (
            <div className="all-clear">
              <i>✓</i>

              <div>
                <strong>
                  No waste recorded.
                </strong>

                <p>
                  Waste events will appear
                  here automatically.
                </p>
              </div>
            </div>
          ) : (
            <div className="waste-item-list">
              {itemWaste.map(
                (item, index) => (
                  <div
                    key={
                      item.inventoryItemId
                    }
                  >
                    <span>
                      {String(
                        index + 1
                      ).padStart(2, "0")}
                    </span>

                    <strong>
                      {item.name}
                    </strong>

                    <p>
                      {Number(
                        item.totalWaste
                      ).toFixed(3)}{" "}
                      {item.unit}
                    </p>

                    <small>
                      {item.wasteEvents}{" "}
                      events
                    </small>
                  </div>
                )
              )}
            </div>
          )}
        </div>

        <div className="manager-panel">
          <div className="manager-panel-head">
            <div>
              <span>RECENT ACTIVITY</span>
              <h3>Latest waste events</h3>
            </div>

            <small>
              {recentWaste.length} events
            </small>
          </div>

          {recentWaste.length === 0 ? (
            <div className="manager-empty-state">
              No recent waste activity.
            </div>
          ) : (
            <div className="waste-activity-list">
              {recentWaste
                .slice(0, 8)
                .map(
                  (transaction) => (
                    <article
                      key={
                        transaction.id
                      }
                    >
                      <div>
                        <strong>
                          {
                            transaction.name
                          }
                        </strong>

                        <span>
                          {formatDateTime(
                            transaction.createdAt
                          )}
                        </span>
                      </div>

                      <p>
                        {Number(
                          transaction.quantity
                        ).toFixed(3)}{" "}
                        {transaction.unit}
                      </p>

                      <small>
                        {transaction.note ||
                          "No reason provided"}
                      </small>

                      <span>
                        {
                          transaction
                            .performedBy
                            .name
                        }
                      </span>
                    </article>
                  )
                )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default WasteAnalytics;