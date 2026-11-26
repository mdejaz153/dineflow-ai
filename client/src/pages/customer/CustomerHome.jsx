import {
  useEffect,
  useRef,
  useState,
} from "react";

import api from "../../services/api";
import DineFlowAssistant from "../../components/customer/DineFlowAssistant";
import LogoutButton from "../../components/LogoutButton";

import MenuSection from "../../components/customer/MenuSection";
import CartSection from "../../components/customer/CartSection";
import OrderTracking from "../../components/customer/OrderTracking";
import ReservationSection from "../../components/customer/ReservationSection";
import RestaurantLocation from "../../components/customer/RestaurantLocation";

function CustomerHome() {
  // ========================================
  // MENU
  // ========================================

  const [menuItems, setMenuItems] =
    useState([]);

  const [menuLoading, setMenuLoading] =
    useState(true);

  const [menuError, setMenuError] =
    useState("");

  // ========================================
  // CART
  // ========================================

  const [cart, setCart] =
    useState([]);

  const [placingOrder, setPlacingOrder] =
    useState(false);

  // ========================================
  // ORDERS
  // ========================================

  const [orders, setOrders] =
    useState([]);

  const [ordersLoading, setOrdersLoading] =
    useState(true);

  const [ordersError, setOrdersError] =
    useState("");

  // ========================================
  // UI
  // ========================================

  const [headerScrolled, setHeaderScrolled] =
    useState(false);

  const heroRef = useRef(null);

  // ========================================
  // INITIAL DATA
  // ========================================

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response =
          await api.get("/menu/items");

        setMenuItems(
          response.data.menuItems
        );
      } catch (error) {
        console.error(
          "Menu fetch error:",
          error
        );

        setMenuError(
          error.response?.data?.message ||
            "Failed to load menu"
        );
      } finally {
        setMenuLoading(false);
      }
    };

    const fetchMyOrders = async () => {
      try {
        const response =
          await api.get(
            "/orders/my-orders"
          );

        setOrders(
          response.data.orders
        );
      } catch (error) {
        console.error(
          "Orders fetch error:",
          error
        );

        setOrdersError(
          error.response?.data?.message ||
            "Failed to load your orders"
        );
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchMenu();
    fetchMyOrders();
  }, []);

  // ========================================
  // HEADER SCROLL EFFECT
  // ========================================

  useEffect(() => {
    const handleScroll = () => {
      setHeaderScrolled(
        window.scrollY > 30
      );
    };

    handleScroll();

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };
  }, []);

  // ========================================
  // HERO SPOTLIGHT
  // ========================================

  const handleHeroPointerMove = (event) => {
    const hero = heroRef.current;

    if (!hero) {
      return;
    }

    const rect =
      hero.getBoundingClientRect();

    hero.style.setProperty(
      "--mx",
      `${event.clientX - rect.left}px`
    );

    hero.style.setProperty(
      "--my",
      `${event.clientY - rect.top}px`
    );
  };

  // ========================================
  // CART ACTIONS
  // ========================================

  const addToCart = (item) => {
    if (!item.isAvailable) {
      alert(
        "This dish is currently unavailable"
      );

      return;
    }

    setCart((prev) => {
      const existingItem =
        prev.find(
          (cartItem) =>
            cartItem.id === item.id
        );

      if (existingItem) {
        return prev.map(
          (cartItem) =>
            cartItem.id === item.id
              ? {
                  ...cartItem,

                  quantity:
                    cartItem.quantity +
                    1,
                }
              : cartItem
        );
      }

      return [
        ...prev,

        {
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: 1,
        },
      ];
    });
  };

  const increaseQuantity = (
    itemId
  ) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,

              quantity:
                item.quantity + 1,
            }
          : item
      )
    );
  };

  const decreaseQuantity = (
    itemId
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === itemId
            ? {
                ...item,

                quantity:
                  item.quantity - 1,
              }
            : item
        )
        .filter(
          (item) =>
            item.quantity > 0
        )
    );
  };

  const removeFromCart = (
    itemId
  ) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          item.id !== itemId
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  // ========================================
  // PLACE ORDER
  // ========================================

  const handlePlaceOrder =
    async () => {
      if (cart.length === 0) {
        alert(
          "Your cart is empty"
        );

        return;
      }

      if (placingOrder) {
        return;
      }

      try {
        setPlacingOrder(true);

        const orderItems =
          cart.map((item) => ({
            menuItemId: item.id,
            quantity:
              item.quantity,
          }));

        const response =
          await api.post(
            "/orders",
            {
              items:
                orderItems,
            }
          );

        const newOrder =
          response.data.order;

        setOrders((prev) => [
          newOrder,
          ...prev,
        ]);

        setCart([]);

        alert(
          response.data.message
        );
      } catch (error) {
        console.error(
          "Place order error:",
          error
        );

        alert(
          error.response?.data
            ?.message ||
            "Failed to place order"
        );
      } finally {
        setPlacingOrder(false);
      }
    };

  // ========================================
  // HELPERS
  // ========================================

  const cartCount =
    cart.reduce(
      (total, item) =>
        total + item.quantity,
      0
    );

  const activeOrders =
    orders.filter((order) =>
      [
        "PENDING",
        "ACCEPTED",
        "PREPARING",
        "READY",
      ].includes(order.status)
    ).length;

  const scrollTo = (id) => {
    document
      .getElementById(id)
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  // ========================================
  // UI
  // ========================================

  return (
    <div className="dineflow-site">
      {/* =====================================
          INTRO CURTAIN
      ====================================== */}

      <div
        className="intro-curtain"
        aria-hidden="true"
      >
        <b>
          DINE<span>FLOW</span>
        </b>

        <i />
      </div>

      {/* =====================================
          HEADER
      ====================================== */}

      <header
        className={
          headerScrolled
            ? "site-header scrolled"
            : "site-header"
        }
      >
        <button
          type="button"
          className="nav-pill menu-pill"
          onClick={() =>
            scrollTo("menu")
          }
        >
          ☰ Menu
        </button>

        <button
          type="button"
          className="site-logo"
          onClick={() =>
            scrollTo("home")
          }
        >
          DINE<span>FLOW</span>
        </button>

        <nav className="site-navigation">
          <button
            type="button"
            onClick={() =>
              scrollTo("orders")
            }
          >
            Orders
          </button>

          <button
            type="button"
            onClick={() =>
              scrollTo(
                "reservations"
              )
            }
          >
            Reserve
          </button>

          <button
            type="button"
            onClick={() =>
              scrollTo("location")
            }
          >
            Visit
          </button>
        </nav>

        <button
          type="button"
          className="nav-pill cart-header-pill"
          onClick={() =>
            scrollTo("cart")
          }
        >
          Cart ·{" "}
          <span>
            {cartCount}
          </span>
        </button>

        <div className="header-logout">
          <LogoutButton />
        </div>
      </header>

      {/* =====================================
          MAIN
      ====================================== */}

      <main className="site-main">
        {/* HERO */}

        <section
          id="home"
          ref={heroRef}
          className="maison-hero"
          onPointerMove={
            handleHeroPointerMove
          }
        >
          <div
            className="hero-orbs"
            aria-hidden="true"
          >
            <i className="hero-orb hero-orb-one" />
            <i className="hero-orb hero-orb-two" />
          </div>

          <div className="hero-copy">
            <p className="hero-eyebrow">
              DINEFLOW · SMART
              RESTAURANT EXPERIENCE
            </p>

            <h1>
              Good food.
              <br />

              <em>
                Beautifully
              </em>{" "}
              managed.
            </h1>

            <p className="hero-lead">
              Order with ease, explore
              nutrition, reserve your
              table and follow every
              meal from kitchen to
              service.
            </p>

            <div className="hero-buttons">
              <button
                type="button"
                className="pill dark-pill"
                onClick={() =>
                  scrollTo("menu")
                }
              >
                Explore the menu
              </button>

              <button
                type="button"
                className="pill"
                onClick={() =>
                  scrollTo(
                    "reservations"
                  )
                }
              >
                Reserve a table
              </button>
            </div>
          </div>

          {/* DINEFLOW EXPERIENCE BOX */}

          <div className="concierge-card">
            <div className="concierge-heading">
              <div>
                <h3>
                  Your DineFlow
                  experience
                </h3>

                <p>
                  Everything you need
                  for a smoother meal.
                </p>
              </div>

              <span className="ai-tag">
                LIVE
              </span>
            </div>

            <div className="concierge-grid">
              <button
                type="button"
                onClick={() =>
                  scrollTo("assistant")
                }
              >
                <span>
                  Ask
                </span>
              
                <strong>
                  DineFlow AI
                </strong>
              </button>
              <button
                type="button"
                onClick={() =>
                  scrollTo("menu")
                }
              >
                <span>
                  Explore
                </span>

                <strong>
                  Menu
                </strong>
              </button>

              <button
                type="button"
                onClick={() =>
                  scrollTo("orders")
                }
              >
                <span>
                  Track
                </span>

                <strong>
                  {activeOrders > 0
                    ? `${activeOrders} active`
                    : "Orders"}
                </strong>
              </button>

              <button
                type="button"
                onClick={() =>
                  scrollTo(
                    "reservations"
                  )
                }
              >
                <span>
                  Plan
                </span>

                <strong>
                  Reserve
                </strong>
              </button>

              <button
                type="button"
                onClick={() =>
                  scrollTo("location")
                }
              >
                <span>
                  Find
                </span>

                <strong>
                  DineFlow
                </strong>
              </button>
            </div>
          </div>
          {/* =====================================
              DINEFLOW AI
          ====================================== */}
          
          <section
            id="assistant"
            className="site-section"
          >
            <div className="section-intro">
              <p>
                YOUR DINING CONCIERGE
              </p>
          
              <h2 className="section-title">
                Not sure what to order?
              </h2>
          
              <span>
                Tell DineFlow your budget,
                dietary preference, time or
                ingredients you need to avoid.
              </span>
            </div>
          
            <DineFlowAssistant
              menuItems={menuItems}
              onAddToCart={addToCart}
            />
          </section>
        </section>

        {/* =====================================
            MENU
        ====================================== */}

        <section
          id="menu"
          className="site-section"
        >
          <div className="section-intro">
            <p>
              THE CARTE
            </p>

            <h2 className="section-title">
              Made for the moment.
            </h2>

            <span>
              Explore the DineFlow menu,
              check nutrition and add
              your favourites to cart.
            </span>
          </div>

          <MenuSection
            menuItems={menuItems}
            loading={menuLoading}
            error={menuError}
            onAddToCart={addToCart}
          />
        </section>

        {/* =====================================
            CART
        ====================================== */}

        <section
          id="cart"
          className="site-section"
        >
          <div className="section-intro">
            <p>
              YOUR SELECTION
            </p>

            <h2 className="section-title">
              Your table,
              your choices.
            </h2>

            <span>
              Review quantities before
              sending your order to the
              DineFlow kitchen.
            </span>
          </div>

          <CartSection
            cart={cart}
            placingOrder={
              placingOrder
            }
            onIncrease={
              increaseQuantity
            }
            onDecrease={
              decreaseQuantity
            }
            onRemove={
              removeFromCart
            }
            onClear={clearCart}
            onPlaceOrder={
              handlePlaceOrder
            }
          />
        </section>

        {/* =====================================
            ORDERS
        ====================================== */}

        <section
          id="orders"
          className="site-section"
        >
          <div className="section-intro">
            <p>
              LIVE FROM THE KITCHEN
            </p>

            <h2 className="section-title">
              Follow your order.
            </h2>

            <span>
              Active orders stay visible
              while older orders remain
              compact in your history.
            </span>
          </div>

          <OrderTracking
            orders={orders}
            loading={
              ordersLoading
            }
            error={
              ordersError
            }
          />
        </section>

        {/* =====================================
            RESERVATIONS
        ====================================== */}

        <section
          id="reservations"
          className="site-section"
        >
          <div className="section-intro">
            <p>
              YOUR NEXT TABLE
            </p>

            <h2 className="section-title">
              Make time for dinner.
            </h2>

            <span>
              Check availability,
              choose your table and
              keep reservation history
              organised.
            </span>
          </div>

          <ReservationSection />
        </section>

        {/* =====================================
            LOCATION
        ====================================== */}

        <section
          id="location"
          className="site-section location-section"
        >
          <RestaurantLocation />
        </section>
      </main>

      {/* =====================================
          FOOTER
      ====================================== */}

      <footer className="site-footer">
        <button
          type="button"
          className="site-logo footer-logo"
          onClick={() =>
            scrollTo("home")
          }
        >
          DINE<span>FLOW</span>
        </button>

        <p>
          Smart Restaurant Management
          & Dining Intelligence
        </p>

        <small>
          © 2026 DineFlow ·
          Dehradun, Uttarakhand
        </small>
      </footer>
    </div>
  );
}

export default CustomerHome;