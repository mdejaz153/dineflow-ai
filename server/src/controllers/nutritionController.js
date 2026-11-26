const prisma = require(
  "../config/prisma"
);

const {
  searchUsdaFoods,
  getUsdaFoodDetails,
  findBestUsdaMatch,
} = require(
  "../services/nutritionService"
);

// ========================================
// NORMALIZE NUTRIENT
// ========================================

const normalizeNutrient = (
  foodNutrient
) => {
  const nutrient =
    foodNutrient.nutrient || {};

  return {
    name:
      nutrient.name ||
      foodNutrient.nutrientName ||
      "",

    amount:
      Number(
        foodNutrient.amount ??
          foodNutrient.value ??
          0
      ),

    unit:
      nutrient.unitName ||
      foodNutrient.unitName ||
      "",
  };
};

// ========================================
// FIND NUTRIENT
// ========================================

const findNutrient = (
  foodNutrients,
  possibleNames
) => {
  const normalized =
    (foodNutrients || []).map(
      normalizeNutrient
    );

  const found =
    normalized.find(
      (nutrient) => {
        const nutrientName =
          nutrient.name
            .trim()
            .toLowerCase();

        return possibleNames.some(
          (name) =>
            nutrientName ===
            name.toLowerCase()
        );
      }
    );

  if (!found) {
    return null;
  }

  return {
    value: Number(
      found.amount.toFixed(2)
    ),

    unit: found.unit,
  };
};

// ========================================
// BUILD NUTRITION SUMMARY
// ========================================

const buildNutritionSummary = (
  food
) => {
  const nutrients =
    food.foodNutrients || [];

  return {
    fdcId:
      food.fdcId,

    description:
      food.description ||
      "Unknown food",

    dataType:
      food.dataType ||
      null,

    brandOwner:
      food.brandOwner ||
      null,

    servingSize:
      food.servingSize ??
      null,

    servingSizeUnit:
      food.servingSizeUnit ||
      null,

    nutrients: {
      calories: findNutrient(
        nutrients,
        [
          "Energy",
          "Energy (Atwater General Factors)",
          "Energy (Atwater Specific Factors)",
        ]
      ),

      protein: findNutrient(
        nutrients,
        ["Protein"]
      ),

      carbohydrates:
        findNutrient(
          nutrients,
          [
            "Carbohydrate, by difference",
            "Carbohydrate, by summation",
          ]
        ),

      fat: findNutrient(
        nutrients,
        [
          "Total lipid (fat)",
          "Total fat (NLEA)",
        ]
      ),

      fiber: findNutrient(
        nutrients,
        [
          "Fiber, total dietary",
          "Total dietary fiber (AOAC 2011.25)",
        ]
      ),

      sugars: findNutrient(
        nutrients,
        [
          "Sugars, total including NLEA",
          "Total Sugars",
          "Sugars, total",
        ]
      ),

      sodium: findNutrient(
        nutrients,
        [
          "Sodium, Na",
          "Sodium",
        ]
      ),
    },
  };
};

// ========================================
// COMMON USDA ERROR RESPONSE
// ========================================

const handleUsdaError = (
  error,
  res,
  fallbackMessage
) => {
  console.error(
    "USDA nutrition error:",
    error.response?.data ||
      error.message
  );

  if (
    error.message ===
    "USDA_API_KEY_NOT_CONFIGURED"
  ) {
    return res.status(500).json({
      success: false,

      message:
        "Nutrition API is not configured",
    });
  }

  if (
    error.response?.status ===
    429
  ) {
    return res.status(429).json({
      success: false,

      message:
        "Nutrition API rate limit reached. Please try again later.",
    });
  }

  return res.status(502).json({
    success: false,
    message: fallbackMessage,
  });
};

// ========================================
// SEARCH NUTRITION
//
// GET /api/nutrition/search?q=paneer
// ========================================

const searchNutrition = async (
  req,
  res
) => {
  try {
    const query =
      req.query.q?.trim();

    if (!query) {
      return res.status(400).json({
        success: false,

        message:
          "Food search query is required",
      });
    }

    const data =
      await searchUsdaFoods(
        query
      );

    const results =
      (data.foods || []).map(
        (food) =>
          buildNutritionSummary(
            food
          )
      );

    return res.status(200).json({
      success: true,

      query,

      count:
        results.length,

      results,

      source:
        "USDA FoodData Central",
    });
  } catch (error) {
    return handleUsdaError(
      error,
      res,
      "Unable to retrieve nutrition data from USDA"
    );
  }
};

// ========================================
// GET FOOD DETAILS
//
// GET /api/nutrition/:fdcId
// ========================================

const getNutritionDetails =
  async (req, res) => {
    try {
      const fdcId =
        Number(
          req.params.fdcId
        );

      if (
        !Number.isInteger(
          fdcId
        ) ||
        fdcId <= 0
      ) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Invalid USDA food ID",
          });
      }

      const food =
        await getUsdaFoodDetails(
          fdcId
        );

      const nutrition =
        buildNutritionSummary(
          food
        );

      return res
        .status(200)
        .json({
          success: true,

          nutrition,

          source:
            "USDA FoodData Central",
        });
    } catch (error) {
      console.error(
        "Nutrition details error:",
        error.response?.data ||
          error.message
      );

      if (
        error.message ===
        "USDA_API_KEY_NOT_CONFIGURED"
      ) {
        return res
          .status(500)
          .json({
            success: false,

            message:
              "Nutrition API is not configured",
          });
      }

      if (
        error.response?.status ===
        404
      ) {
        return res
          .status(404)
          .json({
            success: false,

            message:
              "Nutrition record not found",
          });
      }

      if (
        error.response?.status ===
        429
      ) {
        return res
          .status(429)
          .json({
            success: false,

            message:
              "Nutrition API rate limit reached. Please try again later.",
          });
      }

      return res
        .status(502)
        .json({
          success: false,

          message:
            "Unable to retrieve nutrition details from USDA",
        });
    }
  };

// ========================================
// MENU ITEM NUTRITION
//
// GET
// /api/nutrition/menu-item/:menuItemId
//
// DineFlow:
// MenuItem -> USDA search ->
// best result -> unified nutrition
// ========================================

const getMenuItemNutrition =
  async (req, res) => {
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
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Invalid menu item ID",
          });
      }

      // Get actual DineFlow dish
      const menuItem =
        await prisma.menuItem.findUnique(
          {
            where: {
              id: menuItemId,
            },

            select: {
              id: true,
              name: true,
              description: true,
              price: true,
              isAvailable: true,

              category: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          }
        );

      if (!menuItem) {
        return res
          .status(404)
          .json({
            success: false,

            message:
              "Menu item not found",
          });
      }

      // Search USDA using the
      // restaurant's real dish name.
      const data =
        await searchUsdaFoods(
          menuItem.name,
          15
        );

      const foods =
        data.foods || [];

      if (
        foods.length === 0
      ) {
        return res
          .status(404)
          .json({
            success: false,

            message:
              "No nutrition match found for this menu item",

            dish: {
              id:
                menuItem.id,

              name:
                menuItem.name,
            },
          });
      }

      // Rank results instead of
      // blindly selecting USDA #1.
      const bestMatch =
        findBestUsdaMatch(
          menuItem.name,
          foods
        );

      if (
        !bestMatch ||
        bestMatch.score <= 0
      ) {
        return res
          .status(404)
          .json({
            success: false,

            message:
              "No reliable nutrition match found for this menu item",

            dish: {
              id:
                menuItem.id,

              name:
                menuItem.name,
            },
          });
      }

      /*
        Search result already contains
        nutrients, but requesting the
        selected record's detail gives
        us the canonical USDA record.
      */

      let selectedFood =
        bestMatch.food;

      try {
        selectedFood =
          await getUsdaFoodDetails(
            bestMatch.food.fdcId
          );
      } catch (
        detailError
      ) {
        /*
          Search result is still useful
          if detail request fails.
        */
        console.warn(
          "USDA detail fallback:",
          detailError.message
        );
      }

      const nutrition =
        buildNutritionSummary(
          selectedFood
        );

      return res
        .status(200)
        .json({
          success: true,

          dish: {
            id:
              menuItem.id,

            name:
              menuItem.name,

            description:
              menuItem.description,

            category:
              menuItem.category
                ?.name ||
              null,

            price:
              Number(
                menuItem.price
              ),

            isAvailable:
              menuItem.isAvailable,
          },

          nutrition,

          match: {
            query:
              menuItem.name,

            matchedFood:
              nutrition.description,

            score:
              bestMatch.score,

            dataType:
              nutrition.dataType,

            confidence:
              bestMatch.score >=
              100
                ? "HIGH"
                : bestMatch.score >=
                    60
                  ? "MEDIUM"
                  : "LOW",
          },

          source:
            "USDA FoodData Central",

          note:
            "Nutrition values are estimates based on the closest USDA FoodData Central match and may differ from the restaurant's exact recipe.",
        });
    } catch (error) {
      return handleUsdaError(
        error,
        res,
        "Unable to retrieve nutrition data for this menu item"
      );
    }
  };

module.exports = {
  searchNutrition,
  getNutritionDetails,
  getMenuItemNutrition,
};