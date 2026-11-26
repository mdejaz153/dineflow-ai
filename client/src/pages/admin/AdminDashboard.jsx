import {
  useEffect,
  useState,
} from "react";
import "../../styles/manager.css";
import LogoutButton from "../../components/LogoutButton";

import StaffManagement from "../../components/admin/StaffManagement";
import MenuManagement from "../../components/admin/MenuManagement";
import TableManagement from "../../components/admin/TableManagement";
import InventoryManagement from "../../components/admin/InventoryManagement";
import ProcurementManagement from "../../components/admin/ProcurementManagement";
import RecipeManagement from "../../components/admin/RecipeManagement";
import OperationsAnalytics from "../../components/admin/OperationsAnalytics";

import InventoryAlerts from "../../components/inventory/InventoryAlerts";
import WasteAnalytics from "../../components/inventory/WasteAnalytics";
import ConsumptionAnalytics from "../../components/inventory/ConsumptionAnalytics";
import DemandForecast from "../../components/inventory/DemandForecast";

function AdminDashboard() {
  const [activeSection, setActiveSection] =
    useState("overview");

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [showIntro, setShowIntro] =
    useState(true);

  // ========================================
  // MANAGER ENTRY ANIMATION
  // ========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 900);

    return () => clearTimeout(timer);
  }, []);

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
  // NAVIGATION
  // ========================================

  const sections = [
    {
      id: "overview",
      label: "Overview",
      number: "01",
      group: "OPERATIONS",
    },
    {
      id: "menu",
      label: "Menu",
      number: "02",
      group: "OPERATIONS",
    },
    {
      id: "recipes",
      label: "Recipes",
      number: "03",
      group: "OPERATIONS",
    },
    {
      id: "staff",
      label: "Staff",
      number: "04",
      group: "MANAGEMENT",
    },
    {
      id: "tables",
      label: "Tables",
      number: "05",
      group: "MANAGEMENT",
    },
    {
      id: "alerts",
      label: "Stock Alerts",
      number: "06",
      group: "INVENTORY",
    },
    {
      id: "procurement",
      label: "Procurement",
      number: "07",
      group: "INVENTORY",
    },
    {
      id: "forecast",
      label: "Demand Forecast",
      number: "08",
      group: "INTELLIGENCE",
    },
    {
      id: "consumption",
      label: "Consumption",
      number: "09",
      group: "INTELLIGENCE",
    },
    {
      id: "waste",
      label: "Waste",
      number: "10",
      group: "INTELLIGENCE",
    },
    {
      id: "inventory",
      label: "Inventory",
      number: "11",
      group: "INVENTORY",
    },
  ];

  const activeConfig =
    sections.find(
      (section) =>
        section.id === activeSection
    ) || sections[0];

  const handleSectionChange = (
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
  // MODULE RENDERER
  // ========================================

  const renderActiveSection = () => {
    switch (activeSection) {
      case "menu":
        return <MenuManagement />;

      case "recipes":
        return <RecipeManagement />;

      case "staff":
        return <StaffManagement />;

      case "tables":
        return <TableManagement />;

      case "alerts":
        return <InventoryAlerts />;

      case "procurement":
        return <ProcurementManagement />;

      case "forecast":
        return <DemandForecast />;

      case "consumption":
        return <ConsumptionAnalytics />;

      case "waste":
        return <WasteAnalytics />;

      case "inventory":
        return <InventoryManagement />;

      case "overview":
      default:
        return <OperationsAnalytics />;
    }
  };

  // ========================================
  // UI
  // ========================================

  return (
    <>
      {/* MANAGER INTRO */}

      {showIntro && (
        <div className="manager-intro">
          <div className="manager-intro-content">
            <span>
              DINEFLOW
            </span>

            <h1>
              Manager
              <em> Console</em>
            </h1>

            <i />

            <p>
              RESTAURANT OPERATIONS
            </p>
          </div>
        </div>
      )}

      <div className="manager-console">
        {/* MOBILE OVERLAY */}

        {sidebarOpen && (
          <button
            type="button"
            className="manager-sidebar-overlay"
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
              ? "manager-sidebar open"
              : "manager-sidebar"
          }
        >
          <div className="manager-sidebar-brand">
            <button
              type="button"
              onClick={() =>
                handleSectionChange(
                  "overview"
                )
              }
            >
              DINE<span>FLOW</span>
            </button>

            <small>
              MANAGER CONSOLE
            </small>
          </div>

          <nav className="manager-nav">
            {[
              "OPERATIONS",
              "MANAGEMENT",
              "INVENTORY",
              "INTELLIGENCE",
            ].map((group) => {
              const groupItems =
                sections.filter(
                  (section) =>
                    section.group ===
                    group
                );

              return (
                <div
                  className="manager-nav-group"
                  key={group}
                >
                  <span>
                    {group}
                  </span>

                  {groupItems.map(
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
                          handleSectionChange(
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

                        <i>
                          →
                        </i>
                      </button>
                    )
                  )}
                </div>
              );
            })}
          </nav>

          <div className="manager-sidebar-footer">
            <div className="manager-profile-mini">
              <div>
                {user?.name
                  ?.charAt(0)
                  ?.toUpperCase() ||
                  "M"}
              </div>

              <span>
                <strong>
                  {user?.name ||
                    "DineFlow Manager"}
                </strong>

                <small>
                  Manager
                </small>
              </span>
            </div>

            <div className="manager-sidebar-logout">
              <LogoutButton />
            </div>
          </div>
        </aside>

        {/* CONTENT */}

        <div className="manager-workspace">
          {/* TOP BAR */}

          <header className="manager-topbar">
            <div className="manager-topbar-left">
              <button
                type="button"
                className="manager-mobile-menu"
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

            <div className="manager-topbar-right">
              <div className="manager-system-status">
                <i />

                <span>
                  System online
                </span>
              </div>

              <div className="manager-topbar-profile">
                <span>
                  {user?.name ||
                    "Manager"}
                </span>

                <small>
                  ADMIN
                </small>
              </div>
            </div>
          </header>

          {/* PAGE */}

          <main className="manager-content">
            {activeSection ===
              "overview" && (
              <div className="manager-welcome">
                <div>
                  <span>
                    DINEFLOW MANAGEMENT
                  </span>

                  <h1>
                    Welcome back
                    {user?.name
                      ? `, ${user.name.split(
                          " "
                        )[0]}`
                      : ""}
                    .
                  </h1>

                  <p>
                    Here's what's
                    happening across
                    your restaurant.
                  </p>
                </div>

                <div className="manager-welcome-mark">
                  DF
                </div>
              </div>
            )}

            <div
              key={activeSection}
              className="manager-module-transition"
            >
              {renderActiveSection()}
            </div>
          </main>

          <footer className="manager-footer">
            <span>
              DINEFLOW
            </span>

            <p>
              Restaurant Intelligence
              System
            </p>

            <small>
              Manager Console · 2026
            </small>
          </footer>
        </div>
      </div>
    </>
  );
}

export default AdminDashboard;