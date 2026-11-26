import {
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../../services/api";

function TableManagement() {
  // ========================================
  // STATE
  // ========================================

  const [tables, setTables] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [formData, setFormData] =
    useState({
      number: "",
      capacity: "",
    });

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  // ========================================
  // FETCH TABLES
  // ========================================

  const fetchTables = async () => {
    try {
      setError("");

      const response =
        await api.get("/tables");

      setTables(
        response.data.tables
      );
    } catch (error) {
      console.error(
        "Fetch tables error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load restaurant tables"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  // ========================================
  // FORM CHANGE
  // ========================================

  const handleChange = (e) => {
    const { name, value } =
      e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ========================================
  // CREATE TABLE
  // ========================================

  const handleCreateTable =
    async (e) => {
      e.preventDefault();

      try {
        const response =
          await api.post(
            "/tables",
            {
              number:
                formData.number,

              capacity: Number(
                formData.capacity
              ),
            }
          );

        const newTable =
          response.data.table;

        setTables((prev) => [
          ...prev,
          newTable,
        ]);

        setFormData({
          number: "",
          capacity: "",
        });

        alert(
          response.data.message
        );
      } catch (error) {
        console.error(
          "Create table error:",
          error
        );

        alert(
          error.response?.data
            ?.message ||
            "Failed to create restaurant table"
        );
      }
    };

  // ========================================
  // STATUS
  // ========================================

  const handleStatusChange =
    async (
      tableId,
      newStatus
    ) => {
      try {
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
          error.response?.data
            ?.message ||
            "Failed to update table status"
        );
      }
    };

  // ========================================
  // DERIVED DATA
  // ========================================

  const tableStats = {
    available:
      tables.filter(
        (table) =>
          table.status ===
          "AVAILABLE"
      ).length,

    reserved:
      tables.filter(
        (table) =>
          table.status ===
          "RESERVED"
      ).length,

    occupied:
      tables.filter(
        (table) =>
          table.status ===
          "OCCUPIED"
      ).length,

    cleaning:
      tables.filter(
        (table) =>
          table.status ===
          "CLEANING"
      ).length,

    disabled:
      tables.filter(
        (table) =>
          table.status ===
          "DISABLED"
      ).length,
  };

  const filteredTables =
    useMemo(() => {
      if (
        statusFilter === "ALL"
      ) {
        return tables;
      }

      return tables.filter(
        (table) =>
          table.status ===
          statusFilter
      );
    }, [
      tables,
      statusFilter,
    ]);

  const totalSeats =
    tables.reduce(
      (total, table) =>
        total +
        Number(
          table.capacity || 0
        ),
      0
    );

  // ========================================
  // STATUS LABEL
  // ========================================

  const formatStatus = (
    status
  ) => {
    if (!status) {
      return "";
    }

    return (
      status.charAt(0) +
      status
        .slice(1)
        .toLowerCase()
    );
  };

  // ========================================
  // UI
  // ========================================

  return (
    <section className="manager-module table-management">
      {/* HEADER */}

      <div className="manager-section-heading">
        <div>
          <span>
            DINING ROOM
          </span>

          <h2>
            Table management
          </h2>

          <p>
            Manage restaurant seating,
            capacity and the live
            physical state of every
            table.
          </p>
        </div>

        <div className="module-stat">
          <strong>
            {tables.length}
          </strong>

          <span>
            tables
          </span>
        </div>
      </div>

      {/* =====================================
          SUMMARY
      ====================================== */}

      <div className="table-summary-grid">
        <article>
          <span>
            TOTAL SEATS
          </span>

          <strong>
            {totalSeats}
          </strong>
        </article>

        <article className="available">
          <span>
            AVAILABLE
          </span>

          <strong>
            {
              tableStats.available
            }
          </strong>
        </article>

        <article className="reserved">
          <span>
            RESERVED
          </span>

          <strong>
            {
              tableStats.reserved
            }
          </strong>
        </article>

        <article className="occupied">
          <span>
            OCCUPIED
          </span>

          <strong>
            {
              tableStats.occupied
            }
          </strong>
        </article>

        <article className="cleaning">
          <span>
            CLEANING
          </span>

          <strong>
            {
              tableStats.cleaning
            }
          </strong>
        </article>
      </div>

      {/* =====================================
          CREATE TABLE
      ====================================== */}

      <div className="manager-panel">
        <div className="manager-panel-head">
          <div>
            <span>
              FLOOR SETUP
            </span>

            <h3>
              Add restaurant table
            </h3>
          </div>

          <small>
            Physical seating
          </small>
        </div>

        <form
          className="table-create-form"
          onSubmit={
            handleCreateTable
          }
        >
          <div className="manager-form-field">
            <label>
              Table number
            </label>

            <input
              type="text"
              name="number"
              placeholder="e.g. T4"
              value={
                formData.number
              }
              onChange={
                handleChange
              }
              required
            />
          </div>

          <div className="manager-form-field">
            <label>
              Capacity
            </label>

            <div className="suffix-input">
              <input
                type="number"
                name="capacity"
                min="1"
                max="20"
                placeholder="4"
                value={
                  formData.capacity
                }
                onChange={
                  handleChange
                }
                required
              />

              <span>
                guests
              </span>
            </div>
          </div>

          <div className="table-create-submit">
            <button
              type="submit"
              className="manager-primary-action"
            >
              Add table
            </button>
          </div>
        </form>
      </div>

      {/* =====================================
          FLOOR OVERVIEW
      ====================================== */}

      <div className="manager-panel">
        <div className="manager-panel-head">
          <div>
            <span>
              FLOOR STATUS
            </span>

            <h3>
              Restaurant tables
            </h3>
          </div>

          <small>
            Live physical state
          </small>
        </div>

        {/* FILTER */}

        <div className="table-status-filter">
          {[
            ["ALL", "All"],
            [
              "AVAILABLE",
              "Available",
            ],
            [
              "RESERVED",
              "Reserved",
            ],
            [
              "OCCUPIED",
              "Occupied",
            ],
            [
              "CLEANING",
              "Cleaning",
            ],
            [
              "DISABLED",
              "Disabled",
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
                onClick={() =>
                  setStatusFilter(
                    value
                  )
                }
              >
                {label}
              </button>
            )
          )}
        </div>

        {/* STATES */}

        {loading && (
          <div className="manager-empty-state">
            Loading tables...
          </div>
        )}

        {error && (
          <div className="manager-error-inline">
            {error}
          </div>
        )}

        {!loading &&
          !error &&
          filteredTables.length ===
            0 && (
            <div className="manager-empty-state">
              No tables match this
              status.
            </div>
          )}

        {/* TABLE CARDS */}

        {!loading &&
          !error &&
          filteredTables.length >
            0 && (
            <div className="restaurant-table-grid">
              {filteredTables.map(
                (table) => (
                  <article
                    className={`restaurant-table-card status-${table.status.toLowerCase()}`}
                    key={table.id}
                  >
                    <div className="restaurant-table-visual">
                      <i />

                      <span>
                        {table.number}
                      </span>

                      <b />
                      <b />
                      <b />
                      <b />
                    </div>

                    <div className="restaurant-table-info">
                      <div>
                        <span>
                          TABLE
                        </span>

                        <h4>
                          {
                            table.number
                          }
                        </h4>
                      </div>

                      <span
                        className={`manager-status table-status-${table.status.toLowerCase()}`}
                      >
                        {formatStatus(
                          table.status
                        )}
                      </span>
                    </div>

                    <p>
                      Seats up to{" "}
                      <strong>
                        {
                          table.capacity
                        }
                      </strong>{" "}
                      {table.capacity ===
                      1
                        ? "guest"
                        : "guests"}
                    </p>

                    <div className="table-status-control">
                      <label>
                        Change status
                      </label>

                      <select
                        value={
                          table.status
                        }
                        onChange={(
                          e
                        ) =>
                          handleStatusChange(
                            table.id,
                            e.target
                              .value
                          )
                        }
                      >
                        <option value="AVAILABLE">
                          Available
                        </option>

                        <option value="RESERVED">
                          Reserved
                        </option>

                        <option value="OCCUPIED">
                          Occupied
                        </option>

                        <option value="CLEANING">
                          Cleaning
                        </option>

                        <option value="DISABLED">
                          Disabled
                        </option>
                      </select>
                    </div>
                  </article>
                )
              )}
            </div>
          )}
      </div>
    </section>
  );
}

export default TableManagement;