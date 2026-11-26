import {
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../../services/api";

import LogoutButton from "../../components/LogoutButton";

import InventoryAlerts from "../../components/inventory/InventoryAlerts";
import ReorderManagement from "../../components/inventory/ReorderManagement";
import WasteAnalytics from "../../components/inventory/WasteAnalytics";
import ConsumptionAnalytics from "../../components/inventory/ConsumptionAnalytics";
import DemandForecast from "../../components/inventory/DemandForecast";

import "../../styles/inventory.css";

function InventoryDashboard() {
  // ========================================
  // NAVIGATION
  // ========================================

  const [activeSection, setActiveSection] =
    useState("stock");

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [showIntro, setShowIntro] =
    useState(true);

  // ========================================
  // INVENTORY
  // ========================================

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

  const [
    actionForms,
    setActionForms,
  ] = useState({});

  // ========================================
  // HISTORY
  // ========================================

  const [history, setHistory] =
    useState([]);

  const [
    historyItem,
    setHistoryItem,
  ] = useState(null);

  const [
    historyLoading,
    setHistoryLoading,
  ] = useState(false);

  // ========================================
  // FILTER
  // ========================================

  const [searchQuery, setSearchQuery] =
    useState("");

  const [stockFilter, setStockFilter] =
    useState("ALL");

  // ========================================
  // USER
  // ========================================

  let user = null;

  try {
    user = JSON.parse(
      localStorage.getItem("user")
    );
  } catch {
    user = null;
  }

  // ========================================
  // INTRO
  // ========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 850);

    return () =>
      clearTimeout(timer);
  }, []);

  // ========================================
  // FETCH INVENTORY
  // ========================================

  const fetchInventory = async () => {
    try {
      setError("");

      const response =
        await api.get("/inventory");

      setItems(
        response.data.items
      );

      setLowStockCount(
        response.data.lowStockCount
      );
    } catch (error) {
      console.error(
        "Inventory fetch error:",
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

  // ========================================
  // AUTO SYNC
  // ========================================

  useEffect(() => {
    fetchInventory();

    const interval = setInterval(
      fetchInventory,
      5000
    );

    return () =>
      clearInterval(interval);
  }, []);

  // ========================================
  // UPDATE LOCAL ITEM
  // ========================================

  const updateItemInState = (
    updatedItem
  ) => {
    setItems((prev) => {
      const updatedItems =
        prev.map((item) =>
          item.id === updatedItem.id
            ? updatedItem
            : item
        );

      const newLowStockCount =
        updatedItems.filter(
          (item) =>
            item.stockStatus ===
            "LOW_STOCK"
        ).length;

      setLowStockCount(
        newLowStockCount
      );

      return updatedItems;
    });
  };

  // ========================================
  // ACTION FORM
  // ========================================

  const handleActionChange = (
    itemId,
    field,
    value
  ) => {
    setActionForms((prev) => ({
      ...prev,

      [itemId]: {
        ...prev[itemId],
        [field]: value,
      },
    }));
  };

  const clearActionForm = (
    itemId
  ) => {
    setActionForms((prev) => ({
      ...prev,

      [itemId]: {
        quantity: "",
        newStock: "",
        note: "",
      },
    }));
  };

  // ========================================
  // ADD STOCK
  // ========================================

  const handleAddStock = async (
    itemId
  ) => {
    const form =
      actionForms[itemId] || {};

    const quantity =
      Number(form.quantity);

    if (
      !quantity ||
      quantity <= 0
    ) {
      alert(
        "Enter a valid stock quantity"
      );

      return;
    }

    try {
      const response =
        await api.patch(
          `/inventory/${itemId}/add-stock`,
          {
            quantity,
            note:
              form.note || "",
          }
        );

      updateItemInState(
        response.data.item
      );

      clearActionForm(itemId);

      alert(
        response.data.message
      );
    } catch (error) {
      console.error(
        "Add stock error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to add stock"
      );
    }
  };

  // ========================================
  // WASTE
  // ========================================

  const handleWaste = async (
    itemId
  ) => {
    const form =
      actionForms[itemId] || {};

    const quantity =
      Number(form.quantity);

    if (
      !quantity ||
      quantity <= 0
    ) {
      alert(
        "Enter a valid waste quantity"
      );

      return;
    }

    try {
      const response =
        await api.patch(
          `/inventory/${itemId}/waste`,
          {
            quantity,
            note:
              form.note || "",
          }
        );

      updateItemInState(
        response.data.item
      );

      clearActionForm(itemId);

      alert(
        response.data.message
      );
    } catch (error) {
      console.error(
        "Waste error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to record waste"
      );
    }
  };

  // ========================================
  // PHYSICAL ADJUSTMENT
  // ========================================

  const handleAdjustment = async (
    itemId
  ) => {
    const form =
      actionForms[itemId] || {};

    if (
      form.newStock === undefined ||
      form.newStock === ""
    ) {
      alert(
        "Enter the new stock quantity"
      );

      return;
    }

    const newStock =
      Number(form.newStock);

    if (
      Number.isNaN(newStock) ||
      newStock < 0
    ) {
      alert(
        "Enter a valid non-negative stock"
      );

      return;
    }

    try {
      const response =
        await api.patch(
          `/inventory/${itemId}/adjust`,
          {
            newStock,
            note:
              form.note || "",
          }
        );

      updateItemInState(
        response.data.item
      );

      clearActionForm(itemId);

      alert(
        response.data.message
      );
    } catch (error) {
      console.error(
        "Stock adjustment error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to adjust stock"
      );
    }
  };

  // ========================================
  // HISTORY
  // ========================================

  const handleViewHistory = async (
    item
  ) => {
    try {
      setHistoryLoading(true);
      setHistoryItem(item);

      const response =
        await api.get(
          `/inventory/${item.id}/history`
        );

      setHistory(
        response.data.transactions
      );
    } catch (error) {
      console.error(
        "Inventory history error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to load inventory history"
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  const closeHistory = () => {
    setHistoryItem(null);
    setHistory([]);
  };

  // ========================================
  // DERIVED INVENTORY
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

          const matchesFilter =
            stockFilter === "ALL" ||
            item.stockStatus ===
              stockFilter;

          return (
            matchesSearch &&
            matchesFilter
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
  // NAVIGATION
  // ========================================

  const sections = [
    {
      id: "stock",
      label: "Stock Control",
      number: "01",
      group: "INVENTORY",
    },
    {
      id: "alerts",
      label: "Smart Alerts",
      number: "02",
      group: "INVENTORY",
    },
    {
      id: "reorders",
      label: "Procurement",
      number: "03",
      group: "SUPPLY",
    },
    {
      id: "forecast",
      label: "Demand Forecast",
      number: "04",
      group: "INTELLIGENCE",
    },
    {
      id: "consumption",
      label: "Consumption",
      number: "05",
      group: "INTELLIGENCE",
    },
    {
      id: "waste",
      label: "Waste Analytics",
      number: "06",
      group: "INTELLIGENCE",
    },
  ];

  const activeConfig =
    sections.find(
      (section) =>
        section.id === activeSection
    ) || sections[0];

  const changeSection = (
    sectionId
  ) => {
    setActiveSection(sectionId);
    setSidebarOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ========================================
  // STOCK CONTROL
  // ========================================

  const renderStockControl = () => {
    return (
      <section className="inventory-module">
        <div className="inventory-section-heading">
          <div>
            <span>
              LIVE STOCK CONTROL
            </span>

            <h2>
              Current inventory
            </h2>

            <p>
              Receive stock, record
              waste, reconcile physical
              counts and inspect the
              complete audit trail.
            </p>
          </div>

          <div className="inventory-live">
            <i />
            Live
          </div>
        </div>

        {/* SUMMARY */}

        <div className="inventory-kpi-grid">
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
                ? "warning"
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

        {/* INVENTORY PANEL */}

        <div className="inventory-panel">
          <div className="inventory-panel-head">
            <div>
              <span>
                INGREDIENTS
              </span>

              <h3>
                Stock operations
              </h3>
            </div>

            <small>
              {filteredItems.length} shown
            </small>
          </div>

          <div className="inventory-toolbar">
            <div className="inventory-search">
              <span>⌕</span>

              <input
                type="search"
                placeholder="Search ingredients..."
                value={searchQuery}
                onChange={(e) =>
                  setSearchQuery(
                    e.target.value
                  )
                }
              />
            </div>

            <div className="inventory-stock-filter">
              <button
                type="button"
                className={
                  stockFilter === "ALL"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setStockFilter(
                    "ALL"
                  )
                }
              >
                All
              </button>

              <button
                type="button"
                className={
                  stockFilter ===
                  "LOW_STOCK"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setStockFilter(
                    "LOW_STOCK"
                  )
                }
              >
                Low stock
              </button>
            </div>
          </div>

          {loading && (
            <div className="inventory-empty">
              Loading inventory...
            </div>
          )}

          {error && (
            <div className="inventory-error">
              {error}
            </div>
          )}

          {!loading &&
            !error &&
            filteredItems.length ===
              0 && (
              <div className="inventory-empty">
                No matching inventory
                items.
              </div>
            )}

          {!loading &&
            !error &&
            filteredItems.length >
              0 && (
              <div className="inventory-stock-grid">
                {filteredItems.map(
                  (item) => {
                    const form =
                      actionForms[
                        item.id
                      ] || {};

                    return (
                      <article
                        className={`inventory-stock-card ${
                          item.stockStatus ===
                          "LOW_STOCK"
                            ? "low-stock"
                            : ""
                        }`}
                        key={
                          item.id
                        }
                      >
                        {/* CARD HEADER */}

                        <div className="stock-card-head">
                          <div className="stock-item-identity">
                            <div>
                              {item.name
                                ?.charAt(0)
                                ?.toUpperCase()}
                            </div>

                            <span>
                              <small>
                                INGREDIENT
                              </small>

                              <h3>
                                {
                                  item.name
                                }
                              </h3>
                            </span>
                          </div>

                          <span
                            className={`inventory-status ${
                              item.stockStatus ===
                              "LOW_STOCK"
                                ? "warning"
                                : "healthy"
                            }`}
                          >
                            {item.stockStatus ===
                            "LOW_STOCK"
                              ? "Low stock"
                              : "Healthy"}
                          </span>
                        </div>

                        {/* STOCK NUMBERS */}

                        <div className="stock-numbers">
                          <div>
                            <span>
                              CURRENT
                            </span>

                            <strong>
                              {Number(
                                item.currentStock
                              ).toFixed(
                                3
                              )}
                            </strong>

                            <small>
                              {
                                item.unit
                              }
                            </small>
                          </div>

                          <div>
                            <span>
                              MINIMUM
                            </span>

                            <strong>
                              {Number(
                                item.minimumStock
                              ).toFixed(
                                3
                              )}
                            </strong>

                            <small>
                              {
                                item.unit
                              }
                            </small>
                          </div>
                        </div>

                        {/* ADD / WASTE */}

                        <div className="stock-operation-block">
                          <span className="stock-operation-label">
                            STOCK MOVEMENT
                          </span>

                          <div className="stock-input-row">
                            <div>
                              <label>
                                Quantity
                              </label>

                              <div className="inventory-suffix-input">
                                <input
                                  type="number"
                                  min="0"
                                  step="0.001"
                                  placeholder="0.000"
                                  value={
                                    form.quantity ||
                                    ""
                                  }
                                  onChange={(
                                    e
                                  ) =>
                                    handleActionChange(
                                      item.id,
                                      "quantity",
                                      e.target
                                        .value
                                    )
                                  }
                                />

                                <span>
                                  {
                                    item.unit
                                  }
                                </span>
                              </div>
                            </div>

                            <div>
                              <label>
                                Note
                              </label>

                              <input
                                type="text"
                                placeholder="Supplier / reason"
                                value={
                                  form.note ||
                                  ""
                                }
                                onChange={(
                                  e
                                ) =>
                                  handleActionChange(
                                    item.id,
                                    "note",
                                    e.target
                                      .value
                                  )
                                }
                              />
                            </div>
                          </div>

                          <div className="stock-operation-actions">
                            <button
                              type="button"
                              className="inventory-primary-action"
                              onClick={() =>
                                handleAddStock(
                                  item.id
                                )
                              }
                            >
                              + Add stock
                            </button>

                            <button
                              type="button"
                              className="inventory-waste-action"
                              onClick={() =>
                                handleWaste(
                                  item.id
                                )
                              }
                            >
                              Record waste
                            </button>
                          </div>
                        </div>

                        {/* ADJUSTMENT */}

                        <div className="stock-adjustment-block">
                          <div>
                            <span>
                              PHYSICAL COUNT
                            </span>

                            <p>
                              Reconcile system
                              stock with the
                              actual quantity.
                            </p>
                          </div>

                          <div className="stock-adjustment-controls">
                            <div className="inventory-suffix-input">
                              <input
                                type="number"
                                min="0"
                                step="0.001"
                                placeholder="Actual stock"
                                value={
                                  form.newStock ||
                                  ""
                                }
                                onChange={(
                                  e
                                ) =>
                                  handleActionChange(
                                    item.id,
                                    "newStock",
                                    e.target
                                      .value
                                  )
                                }
                              />

                              <span>
                                {
                                  item.unit
                                }
                              </span>
                            </div>

                            <button
                              type="button"
                              className="inventory-secondary-action"
                              onClick={() =>
                                handleAdjustment(
                                  item.id
                                )
                              }
                            >
                              Adjust
                            </button>
                          </div>
                        </div>

                        {/* HISTORY */}

                        <button
                          type="button"
                          className="inventory-history-button"
                          onClick={() =>
                            handleViewHistory(
                              item
                            )
                          }
                        >
                          View stock history
                          <span>→</span>
                        </button>
                      </article>
                    );
                  }
                )}
              </div>
            )}
        </div>

        {/* HISTORY DRAWER */}

        {historyItem && (
          <div className="inventory-history-overlay">
            <button
              type="button"
              className="inventory-history-backdrop"
              aria-label="Close history"
              onClick={
                closeHistory
              }
            />

            <aside className="inventory-history-drawer">
              <div className="history-drawer-head">
                <div>
                  <span>
                    STOCK AUDIT TRAIL
                  </span>

                  <h3>
                    {
                      historyItem.name
                    }
                  </h3>

                  <p>
                    Complete inventory
                    transaction history.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={
                    closeHistory
                  }
                >
                  ×
                </button>
              </div>

              {historyLoading ? (
                <div className="inventory-empty">
                  Loading history...
                </div>
              ) : history.length ===
                0 ? (
                <div className="inventory-empty">
                  No stock transactions
                  found.
                </div>
              ) : (
                <div className="inventory-history-list">
                  {history.map(
                    (
                      transaction
                    ) => (
                      <article
                        key={
                          transaction.id
                        }
                      >
                        <div className="history-transaction-head">
                          <span
                            className={`history-type history-${transaction.type.toLowerCase()}`}
                          >
                            {
                              transaction.type
                            }
                          </span>

                          <small>
                            {new Date(
                              transaction.createdAt
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </small>
                        </div>

                        <div className="history-quantity">
                          <strong>
                            {Number(
                              transaction.quantity
                            ).toFixed(
                              3
                            )}
                          </strong>

                          <span>
                            {
                              historyItem.unit
                            }
                          </span>
                        </div>

                        <p>
                          {transaction.note ||
                            "No note"}
                        </p>

                        <small>
                          By{" "}
                          <strong>
                            {
                              transaction
                                .performedBy
                                .name
                            }
                          </strong>
                          {" · "}
                          {
                            transaction
                              .performedBy
                              .role
                          }
                        </small>
                      </article>
                    )
                  )}
                </div>
              )}
            </aside>
          </div>
        )}
      </section>
    );
  };

  // ========================================
  // ACTIVE MODULE
  // ========================================

  const renderSection = () => {
    switch (activeSection) {
      case "alerts":
        return <InventoryAlerts />;

      case "reorders":
        return <ReorderManagement />;

      case "forecast":
        return (
          <DemandForecast
            allowReorder
          />
        );

      case "consumption":
        return (
          <ConsumptionAnalytics />
        );

      case "waste":
        return <WasteAnalytics />;

      case "stock":
      default:
        return renderStockControl();
    }
  };

  // ========================================
  // UI
  // ========================================

  return (
    <>
      {/* ENTRY */}

      {showIntro && (
        <div className="inventory-intro">
          <div>
            <span>
              DINEFLOW
            </span>

            <h1>
              Inventory
              <em> Control</em>
            </h1>

            <i />

            <p>
              STOCK · SUPPLY · INTELLIGENCE
            </p>
          </div>
        </div>
      )}

      <div className="inventory-console">
        {sidebarOpen && (
          <button
            type="button"
            className="inventory-sidebar-overlay"
            aria-label="Close navigation"
            onClick={() =>
              setSidebarOpen(false)
            }
          />
        )}

        {/* SIDEBAR */}

        <aside
          className={
            sidebarOpen
              ? "inventory-sidebar open"
              : "inventory-sidebar"
          }
        >
          <div className="inventory-sidebar-brand">
            <button
              type="button"
              onClick={() =>
                changeSection(
                  "stock"
                )
              }
            >
              DINE<span>FLOW</span>
            </button>

            <small>
              INVENTORY CONTROL
            </small>
          </div>

          <nav className="inventory-nav">
            {[
              "INVENTORY",
              "SUPPLY",
              "INTELLIGENCE",
            ].map((group) => (
              <div
                className="inventory-nav-group"
                key={group}
              >
                <span>
                  {group}
                </span>

                {sections
                  .filter(
                    (section) =>
                      section.group ===
                      group
                  )
                  .map(
                    (section) => (
                      <button
                        type="button"
                        key={
                          section.id
                        }
                        className={
                          activeSection ===
                          section.id
                            ? "active"
                            : ""
                        }
                        onClick={() =>
                          changeSection(
                            section.id
                          )
                        }
                      >
                        <small>
                          {
                            section.number
                          }
                        </small>

                        <strong>
                          {
                            section.label
                          }
                        </strong>

                        <i>→</i>
                      </button>
                    )
                  )}
              </div>
            ))}
          </nav>

          <div className="inventory-sidebar-footer">
            <div className="inventory-profile">
              <div>
                {user?.name
                  ?.charAt(0)
                  ?.toUpperCase() ||
                  "I"}
              </div>

              <span>
                <strong>
                  {user?.name ||
                    "Inventory Staff"}
                </strong>

                <small>
                  INVENTORY STAFF
                </small>
              </span>
            </div>

            <div className="inventory-logout">
              <LogoutButton />
            </div>
          </div>
        </aside>

        {/* WORKSPACE */}

        <div className="inventory-workspace">
          <header className="inventory-topbar">
            <div className="inventory-topbar-left">
              <button
                type="button"
                className="inventory-mobile-menu"
                onClick={() =>
                  setSidebarOpen(
                    (current) =>
                      !current
                  )
                }
              >
                ☰
              </button>

              <div>
                <span>
                  {
                    activeConfig.group
                  }
                </span>

                <strong>
                  {
                    activeConfig.label
                  }
                </strong>
              </div>
            </div>

            <div className="inventory-topbar-right">
              <div className="inventory-sync-status">
                <i />
                Auto-sync
              </div>

              <div className="inventory-topbar-profile">
                <span>
                  {user?.name ||
                    "Inventory Staff"}
                </span>

                <small>
                  INVENTORY
                </small>
              </div>
            </div>
          </header>

          <main className="inventory-content">
            {activeSection ===
              "stock" && (
              <div className="inventory-welcome">
                <div>
                  <span>
                    DINEFLOW INVENTORY
                  </span>

                  <h1>
                    Stock at a glance.
                  </h1>

                  <p>
                    Keep ingredients,
                    movements and physical
                    counts in sync.
                  </p>
                </div>

                <div className="inventory-welcome-count">
                  <strong>
                    {lowStockCount}
                  </strong>

                  <span>
                    NEED ATTENTION
                  </span>
                </div>
              </div>
            )}

            <div
              key={activeSection}
              className="inventory-module-transition"
            >
              {renderSection()}
            </div>
          </main>

          <footer className="inventory-footer">
            <span>DINEFLOW</span>

            <p>
              Inventory Intelligence
            </p>

            <small>
              Stock Control · 2026
            </small>
          </footer>
        </div>
      </div>
    </>
  );
}

export default InventoryDashboard;