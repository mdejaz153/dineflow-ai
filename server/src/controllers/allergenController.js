const prisma = require("../config/prisma");

// ========================================
// VALID ALLERGENS
// ========================================

const VALID_ALLERGENS = [
  "DAIRY",
  "GLUTEN",
  "PEANUT",
  "TREE_NUT",
  "EGG",
  "SOY",
  "SESAME",
  "SHELLFISH",
  "FISH",
];

// ========================================
// GET ALL INVENTORY ALLERGEN MAPPINGS
//
// Manager can use this to configure
// ingredient allergen information.
// ========================================

const getInventoryAllergens = async (
  req,
  res
) => {
  try {
    const items =
      await prisma.inventoryItem.findMany({
        orderBy: {
          name: "asc",
        },

        select: {
          id: true,
          name: true,
          unit: true,

          allergens: {
            select: {
              id: true,
              allergen: true,
            },
          },
        },
      });

    const results = items.map((item) => ({
      id: item.id,
      name: item.name,
      unit: item.unit,

      allergens:
        item.allergens.map(
          (entry) => entry.allergen
        ),
    }));

    return res.status(200).json({
      success: true,
      count: results.length,
      allergens: VALID_ALLERGENS,
      items: results,
    });
  } catch (error) {
    console.error(
      "Get inventory allergens error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to load allergen configuration",
    });
  }
};

// ========================================
// SET INGREDIENT ALLERGENS
//
// PUT /api/allergens/inventory/:itemId
//
// Body:
// {
//   "allergens": ["DAIRY"]
// }
//
// Replaces the ingredient's current
// allergen configuration.
// ========================================

const setInventoryAllergens = async (
  req,
  res
) => {
  try {
    const itemId =
      Number(req.params.itemId);

    if (
      !Number.isInteger(itemId) ||
      itemId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid inventory item ID",
      });
    }

    const requestedAllergens =
      req.body.allergens;

    if (
      !Array.isArray(
        requestedAllergens
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "allergens must be an array",
      });
    }

    const allergens = [
      ...new Set(
        requestedAllergens.map(
          (value) =>
            String(value)
              .trim()
              .toUpperCase()
        )
      ),
    ];

    const invalid =
      allergens.filter(
        (allergen) =>
          !VALID_ALLERGENS.includes(
            allergen
          )
      );

    if (invalid.length > 0) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid allergen type",

        invalidAllergens:
          invalid,

        allowedAllergens:
          VALID_ALLERGENS,
      });
    }

    const inventoryItem =
      await prisma.inventoryItem.findUnique({
        where: {
          id: itemId,
        },

        select: {
          id: true,
          name: true,
          unit: true,
        },
      });

    if (!inventoryItem) {
      return res.status(404).json({
        success: false,
        message:
          "Inventory item not found",
      });
    }

    /*
      Transaction prevents a half-updated
      configuration.

      Delete existing tags, then recreate
      the requested set.
    */

    await prisma.$transaction(
      async (tx) => {
        await tx.inventoryItemAllergen.deleteMany({
          where: {
            inventoryItemId:
              itemId,
          },
        });

        if (allergens.length > 0) {
          await tx.inventoryItemAllergen.createMany({
            data:
              allergens.map(
                (allergen) => ({
                  inventoryItemId:
                    itemId,

                  allergen,
                })
              ),
          });
        }
      }
    );

    return res.status(200).json({
      success: true,

      message:
        "Ingredient allergen configuration updated",

      item: {
        ...inventoryItem,
        allergens,
      },
    });
  } catch (error) {
    console.error(
      "Set inventory allergens error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update allergen configuration",
    });
  }
};

// ========================================
// GET DISH ALLERGEN INTELLIGENCE
//
// Allergens are NOT manually stored
// against dishes.
//
// Dish
//   -> RecipeIngredient
//   -> InventoryItem
//   -> InventoryItemAllergen
//
// Therefore changing a recipe automatically
// changes the derived allergen profile.
// ========================================

const getMenuItemAllergens = async (
  req,
  res
) => {
  try {
    const menuItemId =
      Number(
        req.params.menuItemId
      );

    if (
      !Number.isInteger(
        menuItemId
      ) ||
      menuItemId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid menu item ID",
      });
    }

    const menuItem =
      await prisma.menuItem.findUnique({
        where: {
          id: menuItemId,
        },

        select: {
          id: true,
          name: true,
          description: true,

          recipeIngredients: {
            select: {
              quantity: true,

              inventoryItem: {
                select: {
                  id: true,
                  name: true,
                  unit: true,

                  allergens: {
                    select: {
                      allergen: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message:
          "Menu item not found",
      });
    }

    // ========================================
    // BUILD UNIQUE ALLERGEN LIST
    // ========================================

    const allergenSet =
      new Set();

    const ingredientAnalysis =
      menuItem.recipeIngredients.map(
        (recipeItem) => {
          const ingredientAllergens =
            recipeItem.inventoryItem
              .allergens.map(
                (entry) =>
                  entry.allergen
              );

          for (
            const allergen of
            ingredientAllergens
          ) {
            allergenSet.add(
              allergen
            );
          }

          return {
            inventoryItemId:
              recipeItem
                .inventoryItem.id,

            name:
              recipeItem
                .inventoryItem.name,

            quantity:
              Number(
                recipeItem.quantity
              ),

            unit:
              recipeItem
                .inventoryItem.unit,

            allergens:
              ingredientAllergens,
          };
        }
      );

    const allergens =
      Array.from(
        allergenSet
      ).sort();

    return res.status(200).json({
      success: true,

      dish: {
        id:
          menuItem.id,

        name:
          menuItem.name,

        description:
          menuItem.description,
      },

      recipeConfigured:
        menuItem
          .recipeIngredients
          .length > 0,

      containsAllergens:
        allergens.length > 0,

      allergens,

      ingredients:
        ingredientAnalysis,

      warning:
        "Allergen information is derived only from configured recipe ingredients. Cross-contact, supplier substitutions, and incomplete recipe data are not represented. Customers with allergies should confirm with restaurant staff.",
    });
  } catch (error) {
    console.error(
      "Menu item allergen error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to generate allergen information",
    });
  }
};

module.exports = {
  getInventoryAllergens,
  setInventoryAllergens,
  getMenuItemAllergens,
};