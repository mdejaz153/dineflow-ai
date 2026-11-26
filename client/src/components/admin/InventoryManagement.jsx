import {
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../../services/api";

function InventoryManagement() {
  const [items, setItems] =
    useState([]);

  const [
    lowStockCount,
    setLowStockCount,
  ] = useState(0);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [formData, setFormData] =
    useState({
      name: "",
      unit: "",
      currentStock: "",
      minimumStock: "",
    });

  const [
    minimumInputs,
    setMinimumInputs,
  ] = useState({});

  const [searchQuery, setSearchQuery] =
    useState("");

  const [stockFilter, setStockFilter] =
    useState("ALL");

  // ========================================
  // FETCH
  // ========================================

  const fetchInventory = async () => {
    try {
      setError("");

      const response =
        await api.get(
          "/inventory"
        );

      setItems(
        response.data.items
      );

      setLowStockCount(
        response.data.lowStockCount
      );
    } catch (error) {
      console.error(
        "Manager inventory fetch error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load inventory"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  // ========================================
  // FORM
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
  // CREATE INGREDIENT
  // ========================================

  const handleCreateItem =
    async (e) => {
      e.preventDefault();

      try {
        const response =
          await api.post(
            "/inventory",
            {
              name:
                formData.name,

              unit:
                formData.unit,

              currentStock:
                Number(
                  formData.currentStock
                ),

              minimumStock:
                Number(
                  formData.minimumStock
                ),
            }
          );

        const newItem =
          response.data.item;

        const updatedItems = [
          ...items,
          newItem,
        ];

        setItems(
          updatedItems
        );

        setLowStockCount(
          updatedItems.filter(
            (item) =>
              item.stockStatus ===
              "LOW_STOCK"
          ).length
        );

        setFormData({
          name: "",
          unit: "",
          currentStock: "",
          minimumStock: "",
        });

        alert(
          response.data.message
        );
      } catch (error) {
        console.error(
          "Create inventory item error:",
          error
        );

        alert(
          error.response?.data
            ?.message ||
            "Failed to create inventory item"
        );
      }
    };

  // ========================================
  // UPDATE MINIMUM STOCK
  // ========================================

  const handleMinimumStockUpdate =
    async (itemId) => {
      const value =
        minimumInputs[itemId];

      if (
        value === undefined ||
        value === ""
      ) {
        alert(
          "Enter minimum stock"
        );

        return;
      }

      const minimumStock =
        Number(value);

      if (
        Number.isNaN(
          minimumStock
        ) ||
        minimumStock < 0
      ) {
        alert(
          "Minimum stock must be a valid non-negative number"
        );

        return;
      }

      try {
        const response =
          await api.patch(
            `/inventory/${itemId}/minimum-stock`,
            {
              minimumStock,
            }
          );

        const updatedItem =
          response.data.item;

        const updatedItems =
          items.map((item) =>
            item.id === itemId
              ? updatedItem
              : item
          );

        setItems(
          updatedItems
        );

        setLowStockCount(
          updatedItems.filter(
            (item) =>
              item.stockStatus ===
              "LOW_STOCK"
          ).length
        );

        setMinimumInputs(
          (prev) => ({
            ...prev,
            [itemId]: "",
          })
        );

        alert(
          response.data.message
        );
      } catch (error) {
        console.error(
          "Minimum stock update error:",
          error
        );

        alert(
          error.response?.data
            ?.message ||
            "Failed to update minimum stock"
        );
      }
    };

  // ========================================
  // FILTER
  // ========================================

  const filteredItems =
    useMemo(() => {
      const query =
        searchQuery
          .trim()
          .toLowerCase();

      return items.filter(
        (item) => {
          const matchesSearch =
            !query ||
            item.name
              ?.toLowerCase()
              .includes(query) ||
            item.unit
              ?.toLowerCase()
              .includes(query);

          const matchesStatus =
            stockFilter === "ALL" ||
            item.stockStatus ===
              stockFilter;

          return (
            matchesSearch &&
            matchesStatus
          );
        }
      );
    }, [
      items,
      searchQuery,
      stockFilter,
    ]);

  const healthyCount =
    items.filter(
      (item) =>
        item.stockStatus !==
        "LOW_STOCK"
    ).length;

  // ========================================
  // UI
  // ========================================

  return (
    <section className="manager-module inventory-management">
      <div className="manager-section-heading">
        <div>
          <span>
            INVENTORY CONTROL
          </span>

          <h2>
            Inventory management
          </h2>

          <p>
            Create ingredients and
            configure stock thresholds
            used by DineFlow's inventory
            intelligence.
          </p>
        </div>

        <div className="module-stat">
          <strong>
            {items.length}
          </strong>

          <span>
            ingredients
          </span>
        </div>
      </div>

      {/* SUMMARY */}

      <div className="inventory-management-summary">
        <article>
          <span>
            TOTAL ITEMS
          </span>

          <strong>
            {items.length}
          </strong>
        </article>

        <article className="healthy">
          <span>
            HEALTHY
          </span>

          <strong>
            {healthyCount}
          </strong>
        </article>

        <article
          className={
            lowStockCount > 0
              ? "danger"
              : ""
          }
        >
          <span>
            LOW STOCK
          </span>

          <strong>
            {lowStockCount}
          </strong>
        </article>
      </div>

      {/* CREATE */}

      <div className="manager-panel">
        <div className="manager-panel-head">
          <div>
            <span>
              NEW INGREDIENT
            </span>

            <h3>
              Add inventory item
            </h3>
          </div>

          <small>
            Manager control
          </small>
        </div>

        <form
          className="inventory-create-form"
          onSubmit={
            handleCreateItem
          }
        >
          <div className="manager-form-field">
            <label>
              Ingredient name
            </label>

            <input
              type="text"
              name="name"
              placeholder="e.g. Chicken"
              value={
                formData.name
              }
              onChange={
                handleChange
              }
              required
            />
          </div>

          <div className="manager-form-field">
            <label>
              Unit
            </label>

            <input
              type="text"
              name="unit"
              placeholder="kg / g / L / pcs"
              value={
                formData.unit
              }
              onChange={
                handleChange
              }
              required
            />
          </div>

          <div className="manager-form-field">
            <label>
              Current stock
            </label>

            <input
              type="number"
              min="0"
              step="0.001"
              name="currentStock"
              placeholder="5"
              value={
                formData.currentStock
              }
              onChange={
                handleChange
              }
              required
            />
          </div>

          <div className="manager-form-field">
            <label>
              Minimum stock
            </label>

            <input
              type="number"
              min="0"
              step="0.001"
              name="minimumStock"
              placeholder="2"
              value={
                formData.minimumStock
              }
              onChange={
                handleChange
              }
              required
            />
          </div>

          <div className="inventory-create-submit">
            <button
              type="submit"
              className="manager-primary-action"
            >
              Add ingredient
            </button>
          </div>
        </form>
      </div>

      {/* INVENTORY */}

      <div className="manager-panel">
        <div className="manager-panel-head">
          <div>
            <span>
              STOCK CONTROL
            </span>

            <h3>
              Inventory overview
            </h3>
          </div>

          <small>
            {filteredItems.length} shown
          </small>
        </div>

        <div className="inventory-toolbar">
          <div className="manager-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search ingredients..."
              value={
                searchQuery
              }
              onChange={(e) =>
                setSearchQuery(
                  e.target.value
                )
              }
            />
          </div>

          <div className="inventory-filter">
            {[
              ["ALL", "All"],
              [
                "LOW_STOCK",
                "Low stock",
              ],
            ].map(
              ([value, label]) => (
                <button
                  type="button"
                  key={value}
                  className={
                    stockFilter ===
                    value
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setStockFilter(
                      value
                    )
                  }
                >
                  {label}
                </button>
              )
            )}
          </div>
        </div>

        {loading && (
          <div className="manager-empty-state">
            Loading inventory...
          </div>
        )}

        {error && (
          <div className="manager-error-inline">
            {error}
          </div>
        )}

        {!loading &&
          !error &&
          filteredItems.length ===
            0 && (
            <div className="manager-empty-state">
              No inventory items
              found.
            </div>
          )}

        {!loading &&
          !error &&
          filteredItems.length >
            0 && (
            <div className="manager-table-wrap">
              <table className="manager-table inventory-table">
                <thead>
                  <tr>
                    <th>Ingredient</th>
                    <th>Current</th>
                    <th>Minimum</th>
                    <th>Status</th>
                    <th>
                      Change Minimum
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredItems.map(
                    (item) => (
                      <tr
                        key={
                          item.id
                        }
                      >
                        <td>
                          <div className="inventory-item-name">
                            <div>
                              {item.name
                                ?.charAt(0)
                                ?.toUpperCase()}
                            </div>

                            <span>
                              <strong>
                                {
                                  item.name
                                }
                              </strong>

                              <small>
                                {
                                  item.unit
                                }
                              </small>
                            </span>
                          </div>
                        </td>

                        <td>
                          {Number(
                            item.currentStock
                          ).toFixed(3)}{" "}
                          {item.unit}
                        </td>

                        <td>
                          {Number(
                            item.minimumStock
                          ).toFixed(3)}{" "}
                          {item.unit}
                        </td>

                        <td>
                          <span
                            className={`manager-status ${
                              item.stockStatus ===
                              "LOW_STOCK"
                                ? "danger"
                                : "success"
                            }`}
                          >
                            {item.stockStatus ===
                            "LOW_STOCK"
                              ? "Low stock"
                              : "Healthy"}
                          </span>
                        </td>

                        <td>
                          <div className="minimum-stock-control">
                            <input
                              type="number"
                              min="0"
                              step="0.001"
                              placeholder="New minimum"
                              value={
                                minimumInputs[
                                  item.id
                                ] || ""
                              }
                              onChange={(e) =>
                                setMinimumInputs(
                                  (
                                    prev
                                  ) => ({
                                    ...prev,

                                    [item.id]:
                                      e
                                        .target
                                        .value,
                                  })
                                )
                              }
                            />

                            <button
                              type="button"
                              className="manager-table-action"
                              onClick={() =>
                                handleMinimumStockUpdate(
                                  item.id
                                )
                              }
                            >
                              Update
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </section>
  );
}

export default InventoryManagement;