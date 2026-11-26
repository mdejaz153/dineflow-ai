import {
  useMemo,
  useState,
} from "react";

import api from "../../services/api";
import "../../styles/foodIntelligence.css";

function MenuSection({
  menuItems,
  loading,
  error,
  onAddToCart,
}) {
  // ========================================
  // FOOD INTELLIGENCE
  // ========================================

  const [
    intelligenceData,
    setIntelligenceData,
  ] = useState({});

  const [
    loadingIntelligenceId,
    setLoadingIntelligenceId,
  ] = useState(null);

  // ========================================
  // SEARCH / CATEGORY
  // ========================================

  const [searchQuery, setSearchQuery] =
    useState("");

  const [
    activeCategory,
    setActiveCategory,
  ] = useState("All");

  // ========================================
  // LOAD FOOD INTELLIGENCE
  // ========================================

  const handleViewIntelligence =
    async (item) => {
      // Toggle already loaded panel
      if (
        intelligenceData[item.id]
      ) {
        setIntelligenceData(
          (prev) => {
            const updated = {
              ...prev,
            };

            delete updated[
              item.id
            ];

            return updated;
          }
        );

        return;
      }

      try {
        setLoadingIntelligenceId(
          item.id
        );

        const response =
          await api.get(
            `/food-intelligence/menu-item/${item.id}`
          );

        setIntelligenceData(
          (prev) => ({
            ...prev,

            [item.id]:
              response.data,
          })
        );
      } catch (error) {
        console.error(
          "Food intelligence fetch error:",
          error
        );

        setIntelligenceData(
          (prev) => ({
            ...prev,

            [item.id]: {
              fetchError:
                error.response?.data
                  ?.message ||
                "Unable to load food intelligence",
            },
          })
        );
      } finally {
        setLoadingIntelligenceId(
          null
        );
      }
    };

  // ========================================
  // DISPLAY NUTRIENT
  // ========================================

  const displayNutrient = (
    nutrient
  ) => {
    if (!nutrient) {
      return "—";
    }

    return `${nutrient.value} ${nutrient.unit}`;
  };

  // ========================================
  // PRICE POSITION
  // ========================================

  const getPricePositionLabel = (
    position
  ) => {
    switch (position) {
      case "BELOW_MARKET":
        return "Below market";

      case "ABOVE_MARKET":
        return "Above market";

      case "AT_MARKET":
        return "At market";

      default:
        return "No comparison";
    }
  };

  // ========================================
  // CATEGORIES
  // ========================================

  const categories = useMemo(
    () => {
      const values =
        menuItems
          .map(
            (item) =>
              item.category
                ?.name
          )
          .filter(Boolean);

      return [
        "All",
        ...new Set(values),
      ];
    },
    [menuItems]
  );

  // ========================================
  // FILTERED ITEMS
  // ========================================

  const filteredItems =
    useMemo(() => {
      const query =
        searchQuery
          .trim()
          .toLowerCase();

      return menuItems.filter(
        (item) => {
          const category =
            item.category?.name ||
            "";

          const matchesCategory =
            activeCategory ===
              "All" ||
            category ===
              activeCategory;

          const matchesSearch =
            !query ||
            item.name
              .toLowerCase()
              .includes(query) ||
            (
              item.description ||
              ""
            )
              .toLowerCase()
              .includes(query) ||
            category
              .toLowerCase()
              .includes(query);

          return (
            matchesCategory &&
            matchesSearch
          );
        }
      );
    }, [
      menuItems,
      searchQuery,
      activeCategory,
    ]);

  // ========================================
  // DISH INITIAL
  // ========================================

  const getDishInitial = (
    name
  ) => {
    return (
      name
        ?.trim()
        ?.charAt(0)
        ?.toUpperCase() ||
      "D"
    );
  };

  // ========================================
  // STATES
  // ========================================

  if (loading) {
    return (
      <div className="menu-state">
        <span>
          THE CARTE
        </span>

        <h3>
          Preparing today's menu...
        </h3>
      </div>
    );
  }

  if (error) {
    return (
      <div className="menu-state menu-error">
        <span>
          MENU UNAVAILABLE
        </span>

        <h3>{error}</h3>
      </div>
    );
  }

  if (
    menuItems.length === 0
  ) {
    return (
      <div className="menu-state">
        <span>
          THE CARTE
        </span>

        <h3>
          No dishes are available
          right now.
        </h3>
      </div>
    );
  }

  // ========================================
  // UI
  // ========================================

  return (
    <section className="menu-component">
      {/* SEARCH */}

      <div className="menu-toolbar">
        <div className="menu-search">
          <span
            aria-hidden="true"
          >
            ⌕
          </span>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) =>
              setSearchQuery(
                e.target.value
              )
            }
            placeholder="Search dishes..."
            aria-label="Search menu"
          />
        </div>

        <div className="menu-count">
          {filteredItems.length}{" "}
          {filteredItems.length ===
          1
            ? "dish"
            : "dishes"}
        </div>
      </div>

      {/* CATEGORY */}

      <div className="menu-tabs">
        {categories.map(
          (category) => (
            <button
              type="button"
              key={category}
              className={
                activeCategory ===
                category
                  ? "menu-tab active"
                  : "menu-tab"
              }
              onClick={() =>
                setActiveCategory(
                  category
                )
              }
            >
              {category}
            </button>
          )
        )}
      </div>

      {/* EMPTY SEARCH */}

      {filteredItems.length ===
        0 && (
        <div className="menu-no-results">
          <span>
            NO MATCHES
          </span>

          <h3>
            Nothing found for{" "}
            “{searchQuery}”
          </h3>

          <button
            type="button"
            className="pill"
            onClick={() => {
              setSearchQuery("");
              setActiveCategory(
                "All"
              );
            }}
          >
            Clear search
          </button>
        </div>
      )}

      {/* MENU GRID */}

      <div className="menu-grid">
        {filteredItems.map(
          (item) => {
            const intelligence =
              intelligenceData[
                item.id
              ];

            const intelligenceLoading =
              loadingIntelligenceId ===
              item.id;

            const market =
              intelligence
                ?.intelligence
                ?.market;

            const nutrition =
              intelligence
                ?.intelligence
                ?.nutrition;

            const pricePosition =
              intelligence
                ?.intelligence
                ?.pricePosition;

            return (
              <article
                className="dish-card rv"
                key={item.id}
              >
                {/* ART */}

                <div className="dish-art">
                  <div
                    className={`dish-availability ${
                      item.isAvailable
                        ? "available"
                        : "unavailable"
                    }`}
                    title={
                      item.isAvailable
                        ? "Available"
                        : "Unavailable"
                    }
                  >
                    <i />
                  </div>

                  <div className="dish-art-ring">
                    <span>
                      {getDishInitial(
                        item.name
                      )}
                    </span>
                  </div>

                  <small>
                    {item.category
                      ?.name ||
                      "DineFlow"}
                  </small>
                </div>

                {/* BODY */}

                <div className="dish-body">
                  <div className="dish-title-row">
                    <h3>
                      {item.name}
                    </h3>

                    <span className="dish-price">
                      ₹
                      {Number(
                        item.price
                      ).toFixed(0)}
                    </span>
                  </div>

                  <p className="dish-description">
                    {item.description ||
                      "Prepared fresh by the DineFlow kitchen."}
                  </p>

                  <div className="dish-meta">
                    <span>
                      {item.prepTime
                        ? `${item.prepTime} min`
                        : "Freshly prepared"}
                    </span>

                    <i />

                    <span>
                      {item.isAvailable
                        ? "Available"
                        : "Unavailable"}
                    </span>
                  </div>

                  {/* ACTIONS */}

                  <div className="dish-actions">
                    <button
                      type="button"
                      className="dish-add-button"
                      onClick={() =>
                        onAddToCart(
                          item
                        )
                      }
                      disabled={
                        !item.isAvailable
                      }
                    >
                      {item.isAvailable
                        ? "Add"
                        : "Unavailable"}
                    </button>

                    <button
                      type="button"
                      className="nutrition-button"
                      onClick={() =>
                        handleViewIntelligence(
                          item
                        )
                      }
                      disabled={
                        intelligenceLoading
                      }
                    >
                      {intelligenceLoading
                        ? "Loading..."
                        : intelligence
                          ? "Hide insights"
                          : "Food insights"}
                    </button>
                  </div>

                  {/* =================================
                      FOOD INTELLIGENCE
                  ================================= */}

                  {intelligence && (
                    <div className="food-intelligence-panel">
                      {intelligence.fetchError ? (
                        <p className="nutrition-message">
                          {
                            intelligence.fetchError
                          }
                        </p>
                      ) : (
                        <>
                          {/* HEADER */}

                          <div className="food-intelligence-heading">
                            <div>
                              <span>
                                FOOD
                                INTELLIGENCE
                              </span>

                              <h4>
                                Dish insights
                              </h4>
                            </div>

                            <small>
                              LIVE DATA
                            </small>
                          </div>

                          {/* PRICE */}

                          <div className="food-intelligence-price">
                            <div>
                              <span>
                                YOUR PRICE
                              </span>

                              <strong>
                                ₹
                                {Number(
                                  intelligence
                                    .dish
                                    .price
                                ).toFixed(
                                  0
                                )}
                              </strong>
                            </div>

                            {pricePosition ? (
                              <>
                                <div>
                                  <span>
                                    MARKET AVG
                                  </span>

                                  <strong>
                                    ₹
                                    {Number(
                                      pricePosition
                                        .marketAverage
                                    ).toFixed(
                                      0
                                    )}
                                  </strong>
                                </div>

                                <div>
                                  <span>
                                    POSITION
                                  </span>

                                  <strong
                                    className={`food-price-position ${pricePosition.position.toLowerCase()}`}
                                  >
                                    {getPricePositionLabel(
                                      pricePosition.position
                                    )}
                                  </strong>
                                </div>
                              </>
                            ) : (
                              <div>
                                <span>
                                  MARKET
                                </span>

                                <strong>
                                  No reliable
                                  comparison
                                </strong>
                              </div>
                            )}
                          </div>

                          {/* MARKET */}

                          <div className="food-intelligence-section">
                            <div className="food-intelligence-section-head">
                              <span>
                                MARKET
                              </span>

                              <small>
                                IndiaRestros
                              </small>
                            </div>

                            {market?.available &&
                            market.summary
                              ?.price ? (
                              <div className="market-intelligence-grid">
                                <div>
                                  <span>
                                    Samples
                                  </span>

                                  <strong>
                                    {
                                      market
                                        .summary
                                        .price
                                        .samples
                                    }
                                  </strong>
                                </div>

                                <div>
                                  <span>
                                    Low
                                  </span>

                                  <strong>
                                    ₹
                                    {
                                      market
                                        .summary
                                        .price
                                        .minimum
                                    }
                                  </strong>
                                </div>

                                <div>
                                  <span>
                                    Average
                                  </span>

                                  <strong>
                                    ₹
                                    {
                                      market
                                        .summary
                                        .price
                                        .average
                                    }
                                  </strong>
                                </div>

                                <div>
                                  <span>
                                    High
                                  </span>

                                  <strong>
                                    ₹
                                    {
                                      market
                                        .summary
                                        .price
                                        .maximum
                                    }
                                  </strong>
                                </div>
                              </div>
                            ) : (
                              <p className="food-intelligence-message">
                                No reliable
                                market price
                                comparison is
                                currently
                                available.
                              </p>
                            )}

                            {market?.available &&
                              market
                                .summary
                                ?.price
                                ?.samples ===
                                1 && (
                                <p className="food-intelligence-warning">
                                  Market
                                  comparison
                                  currently uses
                                  one exact
                                  external
                                  sample.
                                </p>
                              )}
                          </div>

                          {/* NUTRITION */}

                          <div className="food-intelligence-section">
                            <div className="food-intelligence-section-head">
                              <span>
                                NUTRITION
                              </span>

                              <small>
                                USDA
                              </small>
                            </div>

                            {nutrition?.available &&
                            nutrition.data ? (
                              <>
                                <p className="nutrition-reference">
                                  Closest
                                  reference:{" "}
                                  <strong>
                                    {
                                      nutrition
                                        .data
                                        .description
                                    }
                                  </strong>
                                </p>

                                <div className="nutrition-grid">
                                  <div>
                                    <span>
                                      Calories
                                    </span>

                                    <strong>
                                      {displayNutrient(
                                        nutrition
                                          .data
                                          .nutrients
                                          .calories
                                      )}
                                    </strong>
                                  </div>

                                  <div>
                                    <span>
                                      Protein
                                    </span>

                                    <strong>
                                      {displayNutrient(
                                        nutrition
                                          .data
                                          .nutrients
                                          .protein
                                      )}
                                    </strong>
                                  </div>

                                  <div>
                                    <span>
                                      Carbs
                                    </span>

                                    <strong>
                                      {displayNutrient(
                                        nutrition
                                          .data
                                          .nutrients
                                          .carbohydrates
                                      )}
                                    </strong>
                                  </div>

                                  <div>
                                    <span>
                                      Fat
                                    </span>

                                    <strong>
                                      {displayNutrient(
                                        nutrition
                                          .data
                                          .nutrients
                                          .fat
                                      )}
                                    </strong>
                                  </div>

                                  <div>
                                    <span>
                                      Fiber
                                    </span>

                                    <strong>
                                      {displayNutrient(
                                        nutrition
                                          .data
                                          .nutrients
                                          .fiber
                                      )}
                                    </strong>
                                  </div>

                                  <div>
                                    <span>
                                      Sodium
                                    </span>

                                    <strong>
                                      {displayNutrient(
                                        nutrition
                                          .data
                                          .nutrients
                                          .sodium
                                      )}
                                    </strong>
                                  </div>
                                </div>

                                <div className="nutrition-confidence">
                                  <span>
                                    MATCH
                                    CONFIDENCE
                                  </span>

                                  <strong
                                    className={`confidence-${(
                                      nutrition
                                        .match
                                        ?.confidence ||
                                      "low"
                                    ).toLowerCase()}`}
                                  >
                                    {nutrition
                                      .match
                                      ?.confidence ||
                                      "LOW"}
                                  </strong>
                                </div>
                              </>
                            ) : (
                              <p className="food-intelligence-message">
                                Nutrition
                                reference is
                                currently
                                unavailable.
                              </p>
                            )}
                          </div>

                          {/* DISCLAIMER */}

                          <p className="food-intelligence-disclaimer">
                            Market prices
                            and nutrition
                            values are
                            external
                            estimates and
                            may differ from
                            the exact
                            DineFlow recipe
                            or current
                            restaurant
                            pricing.
                          </p>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          }
        )}
      </div>
    </section>
  );
}

export default MenuSection;