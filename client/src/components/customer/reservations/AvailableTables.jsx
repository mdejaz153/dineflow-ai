function AvailableTables({
  availabilityChecked,
  availableTables,
  onReserve,
}) {
  if (!availabilityChecked) {
    return null;
  }

  if (availableTables.length === 0) {
    return (
      <section className="available-tables">
        <div className="availability-empty">
          <span>AVAILABILITY</span>

          <h3>
            No tables found.
          </h3>

          <p>
            No table currently matches this
            guest count and time. Try another
            dining time above.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="available-tables">
      <div className="available-tables-head">
        <div>
          <span>
            AVAILABLE NOW
          </span>

          <h3>
            Choose your table.
          </h3>
        </div>

        <p>
          {availableTables.length}{" "}
          {availableTables.length === 1
            ? "table fits"
            : "tables fit"}{" "}
          your selection.
        </p>
      </div>

      <div className="available-table-grid">
        {availableTables.map((table) => (
          <article
            className="available-table-card"
            key={table.id}
          >
            <div className="table-visual">
              <span>
                {table.number}
              </span>

              <i />
            </div>

            <div className="table-info">
              <span>
                TABLE
              </span>

              <h4>
                {table.number}
              </h4>

              <p>
                Up to {table.capacity}{" "}
                {table.capacity === 1
                  ? "guest"
                  : "guests"}
              </p>
            </div>

            <button
              type="button"
              className="reserve-table-button"
              onClick={() =>
                onReserve(table.id)
              }
            >
              Reserve
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export default AvailableTables;