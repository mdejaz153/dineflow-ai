import {
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../../services/api";

function RecipeManagement() {
  // ========================================
  // STATE
  // ========================================

  const [menuItems, setMenuItems] =
    useState([]);

  const [inventoryItems, setInventoryItems] =
    useState([]);

  const [
    selectedMenuItemId,
    setSelectedMenuItemId,
  ] = useState("");

  const [
    recipeIngredients,
    setRecipeIngredients,
  ] = useState([]);

  const [
    selectedInventoryItemId,
    setSelectedInventoryItemId,
  ] = useState("");

  const [quantity, setQuantity] =
    useState("");

  const [loadingRecipe, setLoadingRecipe] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  // ========================================
  // FETCH BASE DATA
  // ========================================

  const fetchBaseData = async () => {
    try {
      setError("");

      const [
        menuResponse,
        inventoryResponse,
      ] = await Promise.all([
        api.get("/menu/items"),
        api.get("/inventory"),
      ]);

      setMenuItems(
        menuResponse.data.menuItems
      );

      setInventoryItems(
        inventoryResponse.data.items
      );
    } catch (error) {
      console.error(
        "Recipe base data error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load recipe management data"
      );
    }
  };

  useEffect(() => {
    fetchBaseData();
  }, []);

  // ========================================
  // FETCH SELECTED RECIPE
  // ========================================

  const fetchRecipe = async (
    menuItemId
  ) => {
    if (!menuItemId) {
      setRecipeIngredients([]);
      return;
    }

    try {
      setLoadingRecipe(true);
      setError("");

      const response = await api.get(
        `/recipes/${menuItemId}`
      );

      setRecipeIngredients(
        response.data.recipeIngredients
      );
    } catch (error) {
      console.error(
        "Recipe fetch error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load recipe"
      );
    } finally {
      setLoadingRecipe(false);
    }
  };

  // ========================================
  // DISH SELECTION
  // ========================================

  const handleMenuItemChange = (e) => {
    const value = e.target.value;

    setSelectedMenuItemId(value);

    setSelectedInventoryItemId("");
    setQuantity("");

    fetchRecipe(value);
  };

  // ========================================
  // INGREDIENT SELECTION
  // ========================================

  const handleInventoryItemChange = (
    e
  ) => {
    const value = e.target.value;

    setSelectedInventoryItemId(value);

    const existingIngredient =
      recipeIngredients.find(
        (ingredient) =>
          ingredient.inventoryItemId ===
          Number(value)
      );

    if (existingIngredient) {
      setQuantity(
        String(
          existingIngredient.quantity
        )
      );
    } else {
      setQuantity("");
    }
  };

  // ========================================
  // SAVE INGREDIENT
  // ========================================

  const handleSaveIngredient =
    async (e) => {
      e.preventDefault();

      const menuItemId =
        Number(selectedMenuItemId);

      const inventoryItemId =
        Number(
          selectedInventoryItemId
        );

      const parsedQuantity =
        Number(quantity);

      if (!menuItemId) {
        alert(
          "Please select a menu item"
        );
        return;
      }

      if (!inventoryItemId) {
        alert(
          "Please select an inventory item"
        );
        return;
      }

      if (
        Number.isNaN(parsedQuantity) ||
        parsedQuantity <= 0
      ) {
        alert(
          "Enter a valid ingredient quantity"
        );
        return;
      }

      try {
        setSaving(true);

        const response =
          await api.put(
            `/recipes/${menuItemId}/ingredients`,
            {
              inventoryItemId,
              quantity:
                parsedQuantity,
            }
          );

        await fetchRecipe(
          menuItemId
        );

        setSelectedInventoryItemId(
          ""
        );

        setQuantity("");

        alert(response.data.message);
      } catch (error) {
        console.error(
          "Save recipe ingredient error:",
          error
        );

        alert(
          error.response?.data
            ?.message ||
            "Failed to save recipe ingredient"
        );
      } finally {
        setSaving(false);
      }
    };

  // ========================================
  // REMOVE INGREDIENT
  // ========================================

  const handleRemoveIngredient =
    async (recipeIngredientId) => {
      try {
        const response =
          await api.delete(
            `/recipes/ingredients/${recipeIngredientId}`
          );

        setRecipeIngredients(
          (prev) =>
            prev.filter(
              (ingredient) =>
                ingredient.id !==
                recipeIngredientId
            )
        );

        alert(response.data.message);
      } catch (error) {
        console.error(
          "Remove recipe ingredient error:",
          error
        );

        alert(
          error.response?.data
            ?.message ||
            "Failed to remove recipe ingredient"
        );
      }
    };

  // ========================================
  // DERIVED DATA
  // ========================================

  const selectedMenuItem =
    useMemo(
      () =>
        menuItems.find(
          (item) =>
            item.id ===
            Number(
              selectedMenuItemId
            )
        ),
      [
        menuItems,
        selectedMenuItemId,
      ]
    );

  const selectedInventoryItem =
    useMemo(
      () =>
        inventoryItems.find(
          (item) =>
            item.id ===
            Number(
              selectedInventoryItemId
            )
        ),
      [
        inventoryItems,
        selectedInventoryItemId,
      ]
    );

  const existingSelectedIngredient =
    recipeIngredients.find(
      (ingredient) =>
        ingredient.inventoryItemId ===
        Number(
          selectedInventoryItemId
        )
    );

  // ========================================
  // UI
  // ========================================

  return (
    <section className="manager-module recipe-management">
      {/* HEADER */}

      <div className="manager-section-heading">
        <div>
          <span>
            KITCHEN CONFIGURATION
          </span>

          <h2>
            Recipe management
          </h2>

          <p>
            Define the inventory
            ingredients required to
            prepare one unit of each
            menu item.
          </p>
        </div>

        <div className="module-stat">
          <strong>
            {menuItems.length}
          </strong>

          <span>
            menu items
          </span>
        </div>
      </div>

      {error && (
        <div className="manager-error-inline">
          {error}
        </div>
      )}

      {/* =====================================
          DISH SELECTOR
      ====================================== */}

      <div className="manager-panel recipe-selector-panel">
        <div className="manager-panel-head">
          <div>
            <span>
              SELECT DISH
            </span>

            <h3>
              Choose a recipe
            </h3>
          </div>

          {selectedMenuItem && (
            <small>
              {recipeIngredients.length}{" "}
              {recipeIngredients.length ===
              1
                ? "ingredient"
                : "ingredients"}
            </small>
          )}
        </div>

        <div className="recipe-dish-selector">
          <label htmlFor="recipe-menu-item">
            Menu item
          </label>

          <select
            id="recipe-menu-item"
            value={
              selectedMenuItemId
            }
            onChange={
              handleMenuItemChange
            }
          >
            <option value="">
              Select menu item
            </option>

            {menuItems.map(
              (item) => (
                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </option>
              )
            )}
          </select>
        </div>

        {!selectedMenuItemId && (
          <div className="recipe-start-state">
            <div className="recipe-start-mark">
              R
            </div>

            <div>
              <strong>
                Select a dish to begin.
              </strong>

              <p>
                Its current recipe will
                appear here and can be
                updated ingredient by
                ingredient.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* =====================================
          SELECTED RECIPE
      ====================================== */}

      {selectedMenuItemId && (
        <div className="recipe-workspace">
          {/* CURRENT RECIPE */}

          <div className="manager-panel">
            <div className="manager-panel-head">
              <div>
                <span>
                  CURRENT RECIPE
                </span>

                <h3>
                  {selectedMenuItem?.name ||
                    "Selected dish"}
                </h3>
              </div>

              <small>
                Per dish
              </small>
            </div>

            {loadingRecipe ? (
              <div className="manager-empty-state">
                Loading recipe...
              </div>
            ) : recipeIngredients.length ===
              0 ? (
              <div className="recipe-empty">
                <div>
                  +
                </div>

                <strong>
                  No ingredients yet.
                </strong>

                <p>
                  Add the first
                  ingredient using the
                  editor.
                </p>
              </div>
            ) : (
              <div className="recipe-ingredient-list">
                {recipeIngredients.map(
                  (
                    ingredient,
                    index
                  ) => (
                    <article
                      className="recipe-ingredient"
                      key={
                        ingredient.id
                      }
                    >
                      <span className="recipe-index">
                        {String(
                          index + 1
                        ).padStart(
                          2,
                          "0"
                        )}
                      </span>

                      <div className="recipe-ingredient-name">
                        <strong>
                          {
                            ingredient
                              .inventoryItem
                              .name
                          }
                        </strong>

                        <small>
                          Inventory
                          ingredient
                        </small>
                      </div>

                      <div className="recipe-quantity">
                        <strong>
                          {Number(
                            ingredient.quantity
                          ).toFixed(
                            3
                          )}
                        </strong>

                        <span>
                          {
                            ingredient
                              .inventoryItem
                              .unit
                          }
                        </span>
                      </div>

                      <button
                        type="button"
                        className="manager-danger-action"
                        onClick={() =>
                          handleRemoveIngredient(
                            ingredient.id
                          )
                        }
                      >
                        Remove
                      </button>
                    </article>
                  )
                )}
              </div>
            )}
          </div>

          {/* INGREDIENT EDITOR */}

          <div className="manager-panel recipe-editor">
            <div className="manager-panel-head">
              <div>
                <span>
                  INGREDIENT EDITOR
                </span>

                <h3>
                  {existingSelectedIngredient
                    ? "Update ingredient"
                    : "Add ingredient"}
                </h3>
              </div>

              {existingSelectedIngredient && (
                <small className="edit-mode-badge">
                  Existing
                </small>
              )}
            </div>

            <form
              className="recipe-editor-form"
              onSubmit={
                handleSaveIngredient
              }
            >
              <div className="manager-form-field">
                <label htmlFor="recipe-inventory-item">
                  Inventory item
                </label>

                <select
                  id="recipe-inventory-item"
                  value={
                    selectedInventoryItemId
                  }
                  onChange={
                    handleInventoryItemChange
                  }
                  required
                >
                  <option value="">
                    Select ingredient
                  </option>

                  {inventoryItems.map(
                    (item) => (
                      <option
                        key={item.id}
                        value={item.id}
                      >
                        {item.name}
                        {" — "}
                        {item.unit}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="manager-form-field">
                <label htmlFor="recipe-quantity">
                  Quantity per dish
                </label>

                <div className="recipe-quantity-input">
                  <input
                    id="recipe-quantity"
                    type="number"
                    min="0.001"
                    step="0.001"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(
                        e.target.value
                      )
                    }
                    placeholder="0.150"
                    required
                  />

                  <span>
                    {selectedInventoryItem
                      ?.unit ||
                      "unit"}
                  </span>
                </div>
              </div>

              {selectedInventoryItem && (
                <div className="recipe-editor-note">
                  <span>
                    SELECTED INGREDIENT
                  </span>

                  <strong>
                    {
                      selectedInventoryItem.name
                    }
                  </strong>

                  <p>
                    Quantity is stored
                    per single prepared
                    dish.
                  </p>
                </div>
              )}

              <button
                type="submit"
                className="manager-primary-action"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : existingSelectedIngredient
                    ? "Update ingredient"
                    : "Add ingredient"}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default RecipeManagement;