import {
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../../services/api";

function ReservationManagement() {
  const [
    reservations,
    setReservations,
  ] = useState([]);

  const [tables, setTables] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [
    reservationFilter,
    setReservationFilter,
  ] = useState("ALL");

  const [
    updatingReservation,
    setUpdatingReservation,
  ] = useState(null);

  const [
    updatingTable,
    setUpdatingTable,
  ] = useState(null);

  // ========================================
  // FETCH SERVICE DATA
  // ========================================

  const fetchServiceData = async () => {
    try {
      setError("");

      const [
        reservationResponse,
        tableResponse,
      ] = await Promise.all([
        api.get(
          "/waiter/reservations"
        ),

        api.get("/tables"),
      ]);

      setReservations(
        reservationResponse.data
          .reservations
      );

      setTables(
        tableResponse.data.tables
      );
    } catch (error) {
      console.error(
        "Fetch waiter reservation data error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load reservation data"
      );
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // LIVE SYNC
  // ========================================

  useEffect(() => {
    fetchServiceData();

    const interval = setInterval(
      fetchServiceData,
      5000
    );

    return () =>
      clearInterval(interval);
  }, []);

  // ========================================
  // RESERVATION STATUS
  // ========================================

  const handleReservationStatus =
    async (
      reservationId,
      newStatus
    ) => {
      try {
        setUpdatingReservation(
          reservationId
        );

        const response =
          await api.patch(
            `/waiter/reservations/${reservationId}/status`,
            {
              status: newStatus,
            }
          );

        alert(
          response.data.message
        );

        await fetchServiceData();
      } catch (error) {
        console.error(
          "Update reservation error:",
          error
        );

        alert(
          error.response?.data
            ?.message ||
            "Failed to update reservation"
        );
      } finally {
        setUpdatingReservation(
          null
        );
      }
    };

  // ========================================
  // TABLE STATUS
  // ========================================

  const handleTableStatus = async (
    tableId,
    newStatus
  ) => {
    try {
      setUpdatingTable(tableId);

      const response =
        await api.patch(
          `/tables/${tableId}/status`,
          {
            status: newStatus,
          }
        );

      const updatedTable =
        response.data.table;

      setTables((prev) =>
        prev.map((table) =>
          table.id === tableId
            ? updatedTable
            : table
        )
      );

      alert(
        response.data.message
      );
    } catch (error) {
      console.error(
        "Update table status error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to update table status"
      );
    } finally {
      setUpdatingTable(null);
    }
  };

  // ========================================
  // HELPERS
  // ========================================

  const formatDateTime = (
    value
  ) => {
    return new Date(
      value
    ).toLocaleString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      }
    );
  };

  const filteredReservations =
    useMemo(() => {
      if (
        reservationFilter === "ALL"
      ) {
        return reservations;
      }

      return reservations.filter(
        (reservation) =>
          reservation.status ===
          reservationFilter
      );
    }, [
      reservations,
      reservationFilter,
    ]);

  const reservationCounts = {
    confirmed:
      reservations.filter(
        (reservation) =>
          reservation.status ===
          "CONFIRMED"
      ).length,

    seated:
      reservations.filter(
        (reservation) =>
          reservation.status ===
          "SEATED"
      ).length,
  };

  const tableCounts = {
    available:
      tables.filter(
        (table) =>
          table.status ===
          "AVAILABLE"
      ).length,

    occupied:
      tables.filter(
        (table) =>
          table.status ===
          "OCCUPIED"
      ).length,

    reserved:
      tables.filter(
        (table) =>
          table.status ===
          "RESERVED"
      ).length,

    cleaning:
      tables.filter(
        (table) =>
          table.status ===
          "CLEANING"
      ).length,
  };

  // ========================================
  // UI
  // ========================================

  return (
    <section className="waiter-reservations">
      <div className="waiter-section-heading">
        <div>
          <span>
            DINING ROOM
          </span>

          <h2>
            Reservations & tables
          </h2>

          <p>
            Seat arriving guests,
            complete dining visits and
            keep physical tables ready
            for service.
          </p>
        </div>

        <div className="waiter-live">
          <i />
          Auto-sync
        </div>
      </div>

      {/* KPIs */}

      <div className="waiter-service-kpis">
        <article>
          <span>
            ARRIVING
          </span>

          <strong>
            {
              reservationCounts.confirmed
            }
          </strong>
        </article>

        <article>
          <span>
            SEATED
          </span>

          <strong>
            {
              reservationCounts.seated
            }
          </strong>
        </article>

        <article className="available">
          <span>
            TABLES FREE
          </span>

          <strong>
            {tableCounts.available}
          </strong>
        </article>

        <article className="cleaning">
          <span>
            CLEANING
          </span>

          <strong>
            {tableCounts.cleaning}
          </strong>
        </article>
      </div>

      {error && (
        <div className="waiter-error">
          {error}
        </div>
      )}

      {/* RESERVATIONS */}

      <div className="waiter-panel">
        <div className="waiter-panel-head">
          <div>
            <span>
              GUEST ARRIVALS
            </span>

            <h3>
              Active reservations
            </h3>
          </div>

          <small>
            {filteredReservations.length}{" "}
            shown
          </small>
        </div>

        <div className="waiter-reservation-filters">
          {[
            ["ALL", "All"],
            [
              "CONFIRMED",
              "Arriving",
            ],
            ["SEATED", "Seated"],
          ].map(
            ([value, label]) => (
              <button
                type="button"
                key={value}
                className={
                  reservationFilter ===
                  value
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setReservationFilter(
                    value
                  )
                }
              >
                {label}
              </button>
            )
          )}
        </div>

        {loading ? (
          <div className="waiter-state">
            Loading reservations...
          </div>
        ) : filteredReservations.length ===
          0 ? (
          <div className="waiter-clear compact">
            <div>✓</div>

            <h3>
              No matching reservations.
            </h3>
          </div>
        ) : (
          <div className="waiter-reservation-grid">
            {filteredReservations.map(
              (reservation) => (
                <article
                  className="waiter-reservation-card"
                  key={
                    reservation.id
                  }
                >
                  <div className="waiter-reservation-head">
                    <div>
                      <span>
                        RESERVATION
                      </span>

                      <h4>
                        #
                        {
                          reservation.id
                        }
                      </h4>
                    </div>

                    <span
                      className={`waiter-reservation-status status-${reservation.status.toLowerCase()}`}
                    >
                      {
                        reservation.status
                      }
                    </span>
                  </div>

                  <div className="waiter-guest">
                    <div>
                      {reservation.customer
                        .name
                        ?.charAt(0)
                        ?.toUpperCase()}
                    </div>

                    <span>
                      <strong>
                        {
                          reservation
                            .customer
                            .name
                        }
                      </strong>

                      <small>
                        {reservation
                          .customer
                          .phone ||
                          "No phone"}
                      </small>
                    </span>
                  </div>

                  <div className="waiter-reservation-meta">
                    <div>
                      <span>
                        TABLE
                      </span>

                      <strong>
                        {
                          reservation
                            .table
                            .number
                        }
                      </strong>
                    </div>

                    <div>
                      <span>
                        GUESTS
                      </span>

                      <strong>
                        {
                          reservation.guestCount
                        }
                      </strong>
                    </div>

                    <div>
                      <span>
                        ARRIVAL
                      </span>

                      <strong>
                        {formatDateTime(
                          reservation.startTime
                        )}
                      </strong>
                    </div>
                  </div>

                  <div className="waiter-reservation-actions">
                    {reservation.status ===
                      "CONFIRMED" && (
                      <>
                        <button
                          type="button"
                          className="waiter-primary-action"
                          disabled={
                            updatingReservation ===
                            reservation.id
                          }
                          onClick={() =>
                            handleReservationStatus(
                              reservation.id,
                              "SEATED"
                            )
                          }
                        >
                          Seat guests
                        </button>

                        <button
                          type="button"
                          className="waiter-danger-action"
                          disabled={
                            updatingReservation ===
                            reservation.id
                          }
                          onClick={() =>
                            handleReservationStatus(
                              reservation.id,
                              "NO_SHOW"
                            )
                          }
                        >
                          No show
                        </button>
                      </>
                    )}

                    {reservation.status ===
                      "SEATED" && (
                      <button
                        type="button"
                        className="waiter-primary-action"
                        disabled={
                          updatingReservation ===
                          reservation.id
                        }
                        onClick={() =>
                          handleReservationStatus(
                            reservation.id,
                            "COMPLETED"
                          )
                        }
                      >
                        Complete visit
                      </button>
                    )}
                  </div>
                </article>
              )
            )}
          </div>
        )}
      </div>

      {/* TABLE FLOOR */}

      <div className="waiter-panel">
        <div className="waiter-panel-head">
          <div>
            <span>
              FLOOR STATUS
            </span>

            <h3>
              Dining tables
            </h3>
          </div>

          <small>
            {tables.length} tables
          </small>
        </div>

        {tables.length === 0 ? (
          <div className="waiter-state">
            No tables found.
          </div>
        ) : (
          <div className="waiter-table-grid">
            {tables.map((table) => (
              <article
                className={`waiter-table-card table-${table.status.toLowerCase()}`}
                key={table.id}
              >
                <div className="waiter-table-visual">
                  <span>
                    {table.number}
                  </span>

                  <i />
                </div>

                <div className="waiter-table-info">
                  <div>
                    <span>
                      TABLE
                    </span>

                    <strong>
                      {table.number}
                    </strong>
                  </div>

                  <span
                    className={`waiter-table-status status-${table.status.toLowerCase()}`}
                  >
                    {table.status}
                  </span>
                </div>

                <p>
                  Capacity{" "}
                  <strong>
                    {table.capacity}
                  </strong>{" "}
                  guests
                </p>

                {table.status ===
                  "CLEANING" && (
                  <button
                    type="button"
                    className="waiter-clean-action"
                    disabled={
                      updatingTable ===
                      table.id
                    }
                    onClick={() =>
                      handleTableStatus(
                        table.id,
                        "AVAILABLE"
                      )
                    }
                  >
                    {updatingTable ===
                    table.id
                      ? "Updating..."
                      : "Cleaning done"}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ReservationManagement;