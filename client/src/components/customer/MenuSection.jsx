import { useMemo, useState } from "react";
import api from "../../services/api";

function MenuSection({
  menuItems,
  loading,
  error,
  onAddToCart,
}) {
  const [nutritionData, setNutritionData] =
    useState({});

  const [
    loadingNutritionId,
    setLoadingNutritionId,
  ] = useState(null);

  const [searchQuery, setSearchQuery] =
    useState("");

  const [activeCategory, setActiveCategory] =
    useState("All");

  // ========================================
  // NUTRITION SEARCH QUERY
  // ========================================

  const getNutritionSearchQuery = (item) => {
    const name = item.name.toLowerCase();

    if (name.includes("margherita")) {
      return "cheese pizza";
    }

    if (name.includes("veg supreme")) {
      return "vegetable pizza";
    }

    return item.name;
  };

  // ========================================
  // NUTRITION
  // ========================================

  const handleViewNutrition = async (item) => {
    if (nutritionData[item.id]) {
      setNutritionData((prev) => {
        const updated = { ...prev };
        delete updated[item.id];
        return updated;
      });

      return;
    }

    try {
      setLoadingNutritionId(item.id);

      const query =
        getNutritionSearchQuery(item);

      const response = await api.get(
        "/nutrition/search",
        {
          params: {
            q: query,
          },
        }
      );

      const results =
        response.data.results || [];

      if (results.length === 0) {
        setNutritionData((prev) => ({
          ...prev,

          [item.id]: {
            notFound: true,
          },
        }));

        return;
      }

      const bestMatch = results[0];

      setNutritionData((prev) => ({
        ...prev,

        [item.id]: {
          ...bestMatch,
          source: response.data.source,
        },
      }));
    } catch (error) {
      console.error(
        "Nutrition fetch error:",
        error
      );

      setNutritionData((prev) => ({
        ...prev,

        [item.id]: {
          fetchError:
            error.response?.data?.message ||
            "Unable to load nutrition information",
        },
      }));
    } finally {
      setLoadingNutritionId(null);
    }
  };

  const displayNutrient = (nutrient) => {
    if (!nutrient) {
      return "—";
    }

    return `${nutrient.value} ${nutrient.unit}`;
  };

  // ========================================
  // CATEGORY + SEARCH
  // ========================================

  const categories = useMemo(() => {
    const values = menuItems
      .map((item) => item.category?.name)
      .filter(Boolean);

    return [
      "All",
      ...new Set(values),
    ];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    const query =
      searchQuery.trim().toLowerCase();

    return menuItems.filter((item) => {
      const category =
        item.category?.name || "";

      const matchesCategory =
        activeCategory === "All" ||
        category === activeCategory;

      const matchesSearch =
        !query ||
        item.name
          .toLowerCase()
          .includes(query) ||
        (item.description || "")
          .toLowerCase()
          .includes(query) ||
        category
          .toLowerCase()
          .includes(query);

      return (
        matchesCategory &&
        matchesSearch
      );
    });
  }, [
    menuItems,
    searchQuery,
    activeCategory,
  ]);

  // ========================================
  // CARD INITIAL
  // ========================================

  const getDishInitial = (name) => {
    return name
      ?.trim()
      ?.charAt(0)
      ?.toUpperCase() || "D";
  };

  // ========================================
  // STATES
  // ========================================

  if (loading) {
    return (
      <div className="menu-state">
        <span>THE CARTE</span>

        <h3>
          Preparing today's menu...
        </h3>
      </div>
    );
  }

  if (error) {
    return (
      <div className="menu-state menu-error">
        <span>MENU UNAVAILABLE</span>

        <h3>
          {error}
        </h3>
      </div>
    );
  }

  if (menuItems.length === 0) {
    return (
      <div className="menu-state">
        <span>THE CARTE</span>

        <h3>
          No dishes are available right now.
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
          <span aria-hidden="true">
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
          {filteredItems.length === 1
            ? "dish"
            : "dishes"}
        </div>
      </div>

      {/* CATEGORY PILLS */}

      <div className="menu-tabs">
        {categories.map((category) => (
          <button
            type="button"
            key={category}
            className={
              activeCategory === category
                ? "menu-tab active"
                : "menu-tab"
            }
            onClick={() =>
              setActiveCategory(category)
            }
          >
            {category}
          </button>
        ))}
      </div>

      {/* EMPTY SEARCH */}

      {filteredItems.length === 0 && (
        <div className="menu-no-results">
          <span>NO MATCHES</span>

          <h3>
            Nothing found for
            {" "}
            “{searchQuery}”
          </h3>

          <button
            type="button"
            className="pill"
            onClick={() => {
              setSearchQuery("");
              setActiveCategory("All");
            }}
          >
            Clear search
          </button>
        </div>
      )}

      {/* MENU GRID */}

      <div className="menu-grid">
        {filteredItems.map((item) => {
          const nutrition =
            nutritionData[item.id];

          const nutritionLoading =
            loadingNutritionId ===
            item.id;

          return (
            <article
              className="dish-card rv"
              key={item.id}
            >
              {/* ART AREA */}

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
                  {item.category?.name ||
                    "DineFlow"}
                </small>
              </div>

              {/* CARD BODY */}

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
                      onAddToCart(item)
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
                      handleViewNutrition(
                        item
                      )
                    }
                    disabled={
                      nutritionLoading
                    }
                  >
                    {nutritionLoading
                      ? "Loading..."
                      : nutrition
                        ? "Hide nutrition"
                        : "Nutrition"}
                  </button>
                </div>

                {/* NUTRITION */}

                {nutrition && (
                  <div className="nutrition-panel">
                    <div className="nutrition-heading">
                      <div>
                        <span>
                          NUTRITION
                        </span>

                        <h4>
                          Reference profile
                        </h4>
                      </div>

                      {!nutrition.fetchError &&
                        !nutrition.notFound && (
                          <small>
                            USDA
                          </small>
                        )}
                    </div>

                    {nutrition.fetchError ? (
                      <p className="nutrition-message">
                        {
                          nutrition.fetchError
                        }
                      </p>
                    ) : nutrition.notFound ? (
                      <p className="nutrition-message">
                        Nutrition information
                        could not be found for
                        this dish.
                      </p>
                    ) : (
                      <>
                        <p className="nutrition-reference">
                          Based on{" "}
                          <strong>
                            {
                              nutrition.description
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
                                  .nutrients
                                  .sodium
                              )}
                            </strong>
                          </div>
                        </div>

                        <p className="nutrition-disclaimer">
                          Reference values may
                          differ from DineFlow's
                          exact recipe and
                          serving size.
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default MenuSection;