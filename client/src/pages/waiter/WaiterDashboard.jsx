import {
  useEffect,
  useState,
} from "react";

import LogoutButton from "../../components/LogoutButton";

import ReadyOrders from "../../components/waiter/ReadyOrders";
import ReservationManagement from "../../components/waiter/ReservationManagement";

import "../../styles/waiter.css";

function WaiterDashboard() {
  const [activeSection, setActiveSection] =
    useState("orders");

  const [showIntro, setShowIntro] =
    useState(true);

  let user = null;

  try {
    user = JSON.parse(
      localStorage.getItem("user")
    );
  } catch {
    user = null;
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 800);

    return () =>
      clearTimeout(timer);
  }, []);

  return (
    <>
      {showIntro && (
        <div className="waiter-intro">
          <div>
            <span>DINEFLOW</span>

            <h1>
              Service
              <em> Floor</em>
            </h1>

            <i />

            <p>
              PICKUP · SEAT · SERVE
            </p>
          </div>
        </div>
      )}

      <div className="waiter-console">
        <header className="waiter-header">
          <button
            type="button"
            className="waiter-brand"
            onClick={() =>
              setActiveSection(
                "orders"
              )
            }
          >
            DINE<span>FLOW</span>
          </button>

          <nav className="waiter-navigation">
            <button
              type="button"
              className={
                activeSection ===
                "orders"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setActiveSection(
                  "orders"
                )
              }
            >
              Ready Orders
            </button>

            <button
              type="button"
              className={
                activeSection ===
                "service"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setActiveSection(
                  "service"
                )
              }
            >
              Reservations & Tables
            </button>
          </nav>

          <div className="waiter-header-user">
            <div>
              <span>
                {user?.name ||
                  "DineFlow Waiter"}
              </span>

              <small>
                SERVICE
              </small>
            </div>

            <LogoutButton />
          </div>
        </header>

        <main className="waiter-content">
          <section className="waiter-welcome">
            <div>
              <span>
                DINEFLOW SERVICE
              </span>

              <h1>
                Dining room in motion.
              </h1>

              <p>
                Welcome
                {user?.name
                  ? `, ${user.name.split(
                      " "
                    )[0]}`
                  : ""}
                . Coordinate kitchen
                pickup, guest arrivals
                and table turnover.
              </p>
            </div>

            <div className="waiter-service-symbol">
              <span>DF</span>
              <i />
            </div>
          </section>

          <div
            key={activeSection}
            className="waiter-view-transition"
          >
            {activeSection ===
            "orders" ? (
              <ReadyOrders />
            ) : (
              <ReservationManagement />
            )}
          </div>
        </main>

        <footer className="waiter-footer">
          <span>DINEFLOW</span>

          <p>
            Dining Room Service
          </p>

          <small>
            Service Console · 2026
          </small>
        </footer>
      </div>
    </>
  );
}

export default WaiterDashboard;