import { useState } from "react";

function MyReservations({
  reservations,
  loading,
  onCancel,
}) {
  const [expandedId, setExpandedId] =
    useState(null);

  const [visibleHistory, setVisibleHistory] =
    useState(5);

  // ========================================
  // FORMAT DATE / TIME
  // ========================================

  const formatDate = (value) => {
    return new Date(value).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  const formatTime = (value) => {
    return new Date(value).toLocaleTimeString(
      "en-IN",
      {
        hour: "numeric",
        minute: "2-digit",
      }
    );
  };

  const formatDateTime = (value) => {
    return new Date(value).toLocaleString(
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
  // ACTIVE / HISTORY
  // ========================================

  const activeStatuses = [
    "PENDING",
    "CONFIRMED",
    "SEATED",
  ];

  const activeReservations =
    reservations.filter((reservation) =>
      activeStatuses.includes(
        reservation.status
      )
    );

  const reservationHistory =
    reservations.filter(
      (reservation) =>
        !activeStatuses.includes(
          reservation.status
        )
    );

  const visibleHistoryItems =
    reservationHistory.slice(
      0,
      visibleHistory
    );

  const toggleDetails = (id) => {
    setExpandedId((current) =>
      current === id ? null : id
    );
  };

  // ========================================
  // RESERVATION CARD
  // ========================================

  const renderReservation = (
    reservation,
    active = false
  ) => {
    const expanded =
      expandedId === reservation.id;

    return (
      <article
        className={`reservation-card ${
          active
            ? "reservation-card-active"
            : ""
        }`}
        key={reservation.id}
      >
        <div className="reservation-card-head">
          <div className="reservation-main">
            <span className="reservation-number">
              RESERVATION #{reservation.id}
            </span>

            <h3>
              Table {reservation.table.number}
            </h3>

            <p>
              {formatDate(
                reservation.startTime
              )}
              {" · "}
              {formatTime(
                reservation.startTime
              )}
              {" · "}
              {reservation.guestCount}{" "}
              {reservation.guestCount === 1
                ? "guest"
                : "guests"}
            </p>
          </div>

          <div className="reservation-actions">
            <span
              className={`reservation-status reservation-status-${reservation.status.toLowerCase()}`}
            >
              {reservation.status}
            </span>

            <button
              type="button"
              className="reservation-details-button"
              onClick={() =>
                toggleDetails(
                  reservation.id
                )
              }
            >
              {expanded
                ? "Hide details"
                : "View details"}
            </button>
          </div>
        </div>

        {/* Full details only when requested */}

        {expanded && (
          <div className="reservation-details">
            <div>
              <span>Table</span>
              <strong>
                {reservation.table.number}
              </strong>
            </div>

            <div>
              <span>Guests</span>
              <strong>
                {reservation.guestCount}
              </strong>
            </div>

            <div>
              <span>Start</span>
              <strong>
                {formatDateTime(
                  reservation.startTime
                )}
              </strong>
            </div>

            <div>
              <span>End</span>
              <strong>
                {formatDateTime(
                  reservation.endTime
                )}
              </strong>
            </div>

            {reservation.specialRequest && (
              <div className="reservation-request">
                <span>
                  Special request
                </span>

                <strong>
                  {
                    reservation.specialRequest
                  }
                </strong>
              </div>
            )}

            {reservation.status ===
              "CONFIRMED" && (
              <div className="reservation-cancel-row">
                <button
                  type="button"
                  className="reservation-cancel-button"
                  onClick={() =>
                    onCancel(
                      reservation.id
                    )
                  }
                >
                  Cancel Reservation
                </button>
              </div>
            )}
          </div>
        )}
      </article>
    );
  };

  // ========================================
  // STATES
  // ========================================

  if (loading) {
    return (
      <div className="reservation-state">
        Loading reservations...
      </div>
    );
  }

  if (reservations.length === 0) {
    return (
      <div className="reservation-empty">
        <span>YOUR TABLE</span>

        <h3>
          No reservations yet.
        </h3>

        <p>
          Choose your preferred date and time
          above to reserve a table.
        </p>
      </div>
    );
  }

  // ========================================
  // UI
  // ========================================

  return (
    <section className="my-reservations">
      {/* ACTIVE */}

      {activeReservations.length > 0 && (
        <div className="reservation-group">
          <div className="reservation-group-heading">
            <div>
              <span>
                UPCOMING
              </span>

              <h3>
                Your reservations
              </h3>
            </div>

            <small>
              {activeReservations.length} active
            </small>
          </div>

          <div className="reservation-list">
            {activeReservations.map(
              (reservation) =>
                renderReservation(
                  reservation,
                  true
                )
            )}
          </div>
        </div>
      )}

      {/* HISTORY */}

      {reservationHistory.length > 0 && (
        <div className="reservation-group reservation-history">
          <div className="reservation-group-heading">
            <div>
              <span>
                HISTORY
              </span>

              <h3>
                Past reservations
              </h3>
            </div>

            <small>
              {reservationHistory.length} total
            </small>
          </div>

          <div className="reservation-list">
            {visibleHistoryItems.map(
              (reservation) =>
                renderReservation(
                  reservation
                )
            )}
          </div>

          {reservationHistory.length > 5 && (
            <div className="reservation-pagination">
              {visibleHistory <
              reservationHistory.length ? (
                <button
                  type="button"
                  className="pill"
                  onClick={() =>
                    setVisibleHistory(
                      (current) =>
                        current + 5
                    )
                  }
                >
                  Show older reservations
                </button>
              ) : (
                <button
                  type="button"
                  className="pill"
                  onClick={() => {
                    setVisibleHistory(5);
                    setExpandedId(null);
                  }}
                >
                  Show less
                </button>
              )}

              <small>
                Showing{" "}
                {Math.min(
                  visibleHistory,
                  reservationHistory.length
                )}{" "}
                of{" "}
                {reservationHistory.length}
              </small>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default MyReservations;