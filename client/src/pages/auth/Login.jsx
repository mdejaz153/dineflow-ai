import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import api from "../../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loggingIn, setLoggingIn] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [showIntro, setShowIntro] =
    useState(true);

  // ========================================
  // LOGIN INTRO
  // ========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  // ========================================
  // LOGIN
  // ========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loggingIn) {
      return;
    }

    try {
      setLoggingIn(true);
      setErrorMessage("");

      const response = await api.post(
        "/auth/login",
        {
          email,
          password,
        }
      );

      const { token, user } =
        response.data;

      localStorage.setItem(
        "token",
        token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );

      if (user.role === "CUSTOMER") {
        navigate("/customer");
      } else if (
        user.role === "CHEF"
      ) {
        navigate("/staff/kitchen");
      } else if (
        user.role === "WAITER"
      ) {
        navigate("/staff/tables");
      } else if (
        user.role ===
        "INVENTORY_STAFF"
      ) {
        navigate("/staff/inventory");
      } else if (
        user.role === "MANAGER"
      ) {
        navigate("/admin/dashboard");
      } else {
        setErrorMessage(
          "Dashboard for this role is not available."
        );
      }
    } catch (error) {
      console.error(
        "Login error:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Login failed. Please check your credentials."
      );
    } finally {
      setLoggingIn(false);
    }
  };

  // ========================================
  // UI
  // ========================================

  return (
    <>
      {/* =====================================
          OPENING ANIMATION
      ====================================== */}

      {showIntro && (
        <div className="login-intro">
          <div className="login-intro-content">
            <span className="login-intro-small">
              WELCOME TO
            </span>

            <h1>
              DINE<span>FLOW</span>
            </h1>

            <div className="login-intro-line">
              <i />
            </div>

            <p>
              RESTAURANT INTELLIGENCE
            </p>
          </div>
        </div>
      )}

      {/* =====================================
          LOGIN PAGE
      ====================================== */}

      <main className="login-page">
        {/* DECORATIVE BACKGROUND */}

        <div
          className="login-atmosphere"
          aria-hidden="true"
        >
          <i className="login-orb login-orb-one" />

          <i className="login-orb login-orb-two" />

          <i className="login-line login-line-one" />

          <i className="login-line login-line-two" />
        </div>

        {/* =====================================
            BRAND SIDE
        ====================================== */}

        <section className="login-story">
          <div className="login-brand">
            DINE<span>FLOW</span>
          </div>

          <div className="login-story-copy">
            <p className="login-eyebrow">
              SMART RESTAURANT MANAGEMENT
            </p>

            <h1>
              One restaurant.
              <br />

              <em>
                Every role,
              </em>

              <br />

              beautifully connected.
            </h1>

            <p className="login-description">
              From the dining table to the
              kitchen, inventory and management —
              DineFlow keeps the entire restaurant
              experience connected.
            </p>
          </div>

          <div className="login-role-strip">
            <span>Customer</span>

            <i />

            <span>Manager</span>

            <i />

            <span>Chef</span>

            <i />

            <span>Waiter</span>

            <i />

            <span>Inventory</span>
          </div>

          <small className="login-story-footer">
            DineFlow · Restaurant Intelligence
          </small>
        </section>

        {/* =====================================
            LOGIN PANEL
        ====================================== */}

        <section className="login-panel">
          <div className="login-card">
            <div className="login-card-heading">
              <p>
                WELCOME BACK
              </p>

              <h2>
                Sign in to DineFlow.
              </h2>

              <span>
                Use your restaurant account to
                continue to your workspace.
              </span>
            </div>

            <form
              className="login-form"
              onSubmit={handleSubmit}
            >
              {/* EMAIL */}

              <div className="login-field">
                <label htmlFor="login-email">
                  Email address
                </label>

                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@dineflow.com"
                  value={email}
                  onChange={(e) =>
                    setEmail(
                      e.target.value
                    )
                  }
                  required
                />
              </div>

              {/* PASSWORD */}

              <div className="login-field">
                <label htmlFor="login-password">
                  Password
                </label>

                <div className="password-field">
                  <input
                    id="login-password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) =>
                      setPassword(
                        e.target.value
                      )
                    }
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowPassword(
                        (current) =>
                          !current
                      )
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword
                      ? "Hide"
                      : "Show"}
                  </button>
                </div>
              </div>

              {/* ERROR */}

              {errorMessage && (
                <div
                  className="login-error"
                  role="alert"
                >
                  <span>
                    !
                  </span>

                  <p>
                    {errorMessage}
                  </p>
                </div>
              )}

              {/* LOGIN BUTTON */}

              <button
                type="submit"
                className="login-submit"
                disabled={loggingIn}
              >
                <span>
                  {loggingIn
                    ? "Signing in..."
                    : "Sign in"}
                </span>

                {!loggingIn && (
                  <i aria-hidden="true">
                    →
                  </i>
                )}
              </button>
            </form>

            <div className="login-security">
              <i />

              <span>
                Secure role-based access
              </span>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default Login;
