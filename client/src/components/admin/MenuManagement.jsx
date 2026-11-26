import {
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../../services/api";

function MenuManagement() {
  // ========================================
  // DATA
  // ========================================

  const [categories, setCategories] =
    useState([]);

  const [menuItems, setMenuItems] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // ========================================
  // FORMS
  // ========================================

  const [categoryName, setCategoryName] =
    useState("");

  const [dishForm, setDishForm] =
    useState({
      name: "",
      description: "",
      price: "",
      prepTime: "",
      categoryId: "",
      imageUrl: "",
    });

  const [searchQuery, setSearchQuery] =
    useState("");

  // ========================================
  // FETCH
  // ========================================

  const fetchMenuData = async () => {
    try {
      setError("");

      const [
        categoriesResponse,
        itemsResponse,
      ] = await Promise.all([
        api.get("/menu/categories"),
        api.get("/menu/items"),
      ]);

      setCategories(
        categoriesResponse.data.categories
      );

      setMenuItems(
        itemsResponse.data.menuItems
      );
    } catch (error) {
      console.error(
        "Menu fetch error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load menu"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenuData();
  }, []);

  // ========================================
  // CREATE CATEGORY
  // ========================================

  const handleAddCategory =
    async (e) => {
      e.preventDefault();

      try {
        const response =
          await api.post(
            "/menu/categories",
            {
              name: categoryName,
            }
          );

        setCategories((prev) => [
          ...prev,
          response.data.category,
        ]);

        setCategoryName("");

        alert(response.data.message);
      } catch (error) {
        console.error(
          "Create category error:",
          error
        );

        alert(
          error.response?.data
            ?.message ||
            "Failed to create category"
        );
      }
    };

  // ========================================
  // DISH FORM
  // ========================================

  const handleDishChange = (e) => {
    const { name, value } =
      e.target;

    setDishForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ========================================
  // CREATE DISH
  // ========================================

  const handleAddDish = async (e) => {
    e.preventDefault();

    try {
      const response =
        await api.post(
          "/menu/items",
          {
            name: dishForm.name,

            description:
              dishForm.description,

            price: Number(
              dishForm.price
            ),

            prepTime:
              dishForm.prepTime
                ? Number(
                    dishForm.prepTime
                  )
                : null,

            categoryId: Number(
              dishForm.categoryId
            ),

            imageUrl:
              dishForm.imageUrl,
          }
        );

      setMenuItems((prev) => [
        ...prev,
        response.data.menuItem,
      ]);

      setDishForm({
        name: "",
        description: "",
        price: "",
        prepTime: "",
        categoryId: "",
        imageUrl: "",
      });

      alert(response.data.message);
    } catch (error) {
      console.error(
        "Create dish error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to create dish"
      );
    }
  };

  // ========================================
  // AVAILABILITY
  // ========================================

  const handleToggleAvailability =
    async (itemId) => {
      try {
        const response =
          await api.patch(
            `/menu/items/${itemId}/availability`
          );

        const updatedItem =
          response.data.menuItem;

        setMenuItems((prev) =>
          prev.map((item) =>
            item.id === itemId
              ? updatedItem
              : item
          )
        );

        alert(response.data.message);
      } catch (error) {
        console.error(
          "Toggle availability error:",
          error
        );

        alert(
          error.response?.data
            ?.message ||
            "Failed to update dish availability"
        );
      }
    };

  // ========================================
  // SEARCH
  // ========================================

  const filteredItems =
    useMemo(() => {
      const query =
        searchQuery
          .trim()
          .toLowerCase();

      if (!query) {
        return menuItems;
      }

      return menuItems.filter(
        (item) =>
          item.name
            .toLowerCase()
            .includes(query) ||
          item.category?.name
            ?.toLowerCase()
            .includes(query)
      );
    }, [menuItems, searchQuery]);

  const availableCount =
    menuItems.filter(
      (item) => item.isAvailable
    ).length;

  // ========================================
  // UI
  // ========================================

  return (
    <section className="manager-module menu-management">
      {/* HEADING */}

      <div className="manager-section-heading">
        <div>
          <span>MENU CONTROL</span>

          <h2>
            Menu management
          </h2>

          <p>
            Organise categories, create
            dishes and control live menu
            availability.
          </p>
        </div>

        <div className="module-stat">
          <strong>
            {menuItems.length}
          </strong>

          <span>
            dishes
          </span>
        </div>
      </div>

      {/* =====================================
          CATEGORIES
      ====================================== */}

      <div className="manager-panel">
        <div className="manager-panel-head">
          <div>
            <span>CATEGORIES</span>

            <h3>
              Menu sections
            </h3>
          </div>

          <small>
            {categories.length} total
          </small>
        </div>

        <form
          className="category-create-form"
          onSubmit={
            handleAddCategory
          }
        >
          <input
            type="text"
            placeholder="New category name"
            value={categoryName}
            onChange={(e) =>
              setCategoryName(
                e.target.value
              )
            }
            required
          />

          <button type="submit">
            Add category
          </button>
        </form>

        {categories.length === 0 ? (
          <div className="manager-empty-state">
            No categories found.
          </div>
        ) : (
          <div className="category-chip-list">
            {categories.map(
              (category) => (
                <span
                  key={category.id}
                >
                  {category.name}
                </span>
              )
            )}
          </div>
        )}
      </div>

      {/* =====================================
          ADD DISH
      ====================================== */}

      <div className="manager-panel">
        <div className="manager-panel-head">
          <div>
            <span>NEW DISH</span>

            <h3>
              Add to the menu
            </h3>
          </div>

          <small>
            Create menu item
          </small>
        </div>

        <form
          className="manager-dish-form"
          onSubmit={handleAddDish}
        >
          <div className="manager-form-field dish-name-field">
            <label>
              Dish name
            </label>

            <input
              type="text"
              name="name"
              placeholder="e.g. Veg Supreme Pizza"
              value={dishForm.name}
              onChange={
                handleDishChange
              }
              required
            />
          </div>

          <div className="manager-form-field">
            <label>
              Category
            </label>

            <select
              name="categoryId"
              value={
                dishForm.categoryId
              }
              onChange={
                handleDishChange
              }
              required
            >
              <option value="">
                Select category
              </option>

              {categories.map(
                (category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="manager-form-field">
            <label>
              Price
            </label>

            <div className="money-input">
              <span>₹</span>

              <input
                type="number"
                min="0.01"
                step="0.01"
                name="price"
                placeholder="349"
                value={
                  dishForm.price
                }
                onChange={
                  handleDishChange
                }
                required
              />
            </div>
          </div>

          <div className="manager-form-field">
            <label>
              Preparation time
            </label>

            <div className="suffix-input">
              <input
                type="number"
                min="0"
                name="prepTime"
                placeholder="15"
                value={
                  dishForm.prepTime
                }
                onChange={
                  handleDishChange
                }
              />

              <span>min</span>
            </div>
          </div>

          <div className="manager-form-field manager-description-field">
            <label>
              Description
            </label>

            <textarea
              name="description"
              rows="3"
              placeholder="Short dish description..."
              value={
                dishForm.description
              }
              onChange={
                handleDishChange
              }
            />
          </div>

          <div className="manager-form-field manager-image-field">
            <label>
              Image URL
            </label>

            <input
              type="text"
              name="imageUrl"
              placeholder="Optional image URL"
              value={
                dishForm.imageUrl
              }
              onChange={
                handleDishChange
              }
            />
          </div>

          <div className="manager-form-submit">
            <div>
              <span>
                MENU ITEM
              </span>

              <p>
                The new dish will appear
                immediately in the current
                menu.
              </p>
            </div>

            <button type="submit">
              Add dish
            </button>
          </div>
        </form>
      </div>

      {/* =====================================
          CURRENT MENU
      ====================================== */}

      <div className="manager-panel">
        <div className="manager-panel-head menu-list-heading">
          <div>
            <span>CURRENT MENU</span>

            <h3>
              Live dishes
            </h3>
          </div>

          <div className="menu-manager-summary">
            <span>
              {availableCount} available
            </span>

            <span>
              {menuItems.length -
                availableCount}{" "}
              unavailable
            </span>
          </div>
        </div>

        <div className="manager-list-toolbar">
          <div className="manager-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search dishes or categories..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(
                  e.target.value
                )
              }
            />
          </div>

          <small>
            {filteredItems.length} shown
          </small>
        </div>

        {loading && (
          <div className="manager-empty-state">
            Loading menu...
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
              No dishes found.
            </div>
          )}

        {!loading &&
          !error &&
          filteredItems.length >
            0 && (
            <div className="manager-table-wrap">
              <table className="manager-table menu-manager-table">
                <thead>
                  <tr>
                    <th>Dish</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Prep</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>

                <tbody>
                  {filteredItems.map(
                    (item) => (
                      <tr
                        key={item.id}
                      >
                        <td>
                          <div className="manager-dish-name">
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

                              {item.description && (
                                <small>
                                  {
                                    item.description
                                  }
                                </small>
                              )}
                            </span>
                          </div>
                        </td>

                        <td>
                          {
                            item.category
                              ?.name
                          }
                        </td>

                        <td>
                          ₹
                          {Number(
                            item.price
                          ).toFixed(2)}
                        </td>

                        <td>
                          {item.prepTime
                            ? `${item.prepTime} min`
                            : "—"}
                        </td>

                        <td>
                          <span
                            className={`manager-status ${
                              item.isAvailable
                                ? "success"
                                : "danger"
                            }`}
                          >
                            {item.isAvailable
                              ? "Available"
                              : "Unavailable"}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="manager-table-action"
                            onClick={() =>
                              handleToggleAvailability(
                                item.id
                              )
                            }
                          >
                            {item.isAvailable
                              ? "Disable"
                              : "Enable"}
                          </button>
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

export default MenuManagement;