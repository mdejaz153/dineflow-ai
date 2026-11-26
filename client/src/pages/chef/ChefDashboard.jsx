import {
  useEffect,
  useState,
} from "react";

import LogoutButton from "../../components/LogoutButton";
import KitchenOrders from "../../components/chef/KitchenOrders";

import "../../styles/chef.css";

function ChefDashboard() {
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
        <div className="chef-intro">
          <div>
            <span>DINEFLOW</span>

            <h1>
              Kitchen
              <em> Live</em>
            </h1>

            <i />

            <p>
              ACCEPT · PREPARE · SERVE
            </p>
          </div>
        </div>
      )}

      <div className="chef-console">
        <header className="chef-header">
          <button
            type="button"
            className="chef-brand"
          >
            DINE<span>FLOW</span>
          </button>

          <div className="chef-header-center">
            <i />

            <span>
              KITCHEN LIVE
            </span>
          </div>

          <div className="chef-header-user">
            <div>
              <span>
                {user?.name ||
                  "DineFlow Chef"}
              </span>

              <small>
                CHEF
              </small>
            </div>

            <LogoutButton />
          </div>
        </header>

        <main className="chef-content">
          <section className="chef-welcome">
            <div>
              <span>
                DINEFLOW KITCHEN
              </span>

              <h1>
                Service in motion.
              </h1>

              <p>
                Welcome
                {user?.name
                  ? `, ${user.name.split(
                      " "
                    )[0]}`
                  : ""}
                . Keep every order moving
                from ticket to pickup.
              </p>
            </div>

            <div
              className="chef-service-mark"
              aria-hidden="true"
            >
              <i />
              <i />
              <i />
            </div>
          </section>

          <KitchenOrders />
        </main>

        <footer className="chef-footer">
          <span>DINEFLOW</span>

          <p>
            Kitchen Operations
          </p>

          <small>
            Live Service · 2026
          </small>
        </footer>
      </div>
    </>
  );
}

export default ChefDashboard;