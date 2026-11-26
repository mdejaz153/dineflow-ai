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

const {
  getMarketIntelligence,
} = require(
  "../services/marketIntelligenceService"
);

// ========================================
// NUTRIENT HELPERS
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
        const name =
          nutrient.name
            .trim()
            .toLowerCase();

        return possibleNames.some(
          (possibleName) =>
            name ===
            possibleName.toLowerCase()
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

    unit:
      found.unit,
  };
};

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

    servingSize:
      food.servingSize ??
      null,

    servingSizeUnit:
      food.servingSizeUnit ||
      null,

    nutrients: {
      calories:
        findNutrient(
          nutrients,
          [
            "Energy",
            "Energy (Atwater General Factors)",
            "Energy (Atwater Specific Factors)",
          ]
        ),

      protein:
        findNutrient(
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

      fat:
        findNutrient(
          nutrients,
          [
            "Total lipid (fat)",
            "Total fat (NLEA)",
          ]
        ),

      fiber:
        findNutrient(
          nutrients,
          [
            "Fiber, total dietary",
            "Total dietary fiber (AOAC 2011.25)",
          ]
        ),

      sugars:
        findNutrient(
          nutrients,
          [
            "Sugars, total including NLEA",
            "Total Sugars",
            "Sugars, total",
          ]
        ),

      sodium:
        findNutrient(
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
// FOOD INTELLIGENCE
//
// GET
// /api/food-intelligence/menu-item/:menuItemId
// ========================================

const getMenuItemFoodIntelligence =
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

      // ========================================
      // DINEFLOW DISH
      // ========================================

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
              prepTime: true,
              isAvailable: true,

              category: {
                select: {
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

      // ========================================
      // MARKET + NUTRITION
      // Run independently.
      //
      // One external provider failing should
      // not destroy the entire response.
      // ========================================

      const [
        marketResult,
        nutritionResult,
      ] =
        await Promise.allSettled([
          getMarketIntelligence(
            menuItem.name,
            10
          ),

          searchUsdaFoods(
            menuItem.name,
            15
          ),
        ]);

      // ========================================
      // MARKET
      // ========================================

      let market = {
        available: false,

        summary: null,

        results: [],

        source:
          "IndiaRestros",

        error: null,
      };

      if (
        marketResult.status ===
        "fulfilled"
      ) {
        const data =
          marketResult.value;

        market = {
          available:
            data.matchedCount >
            0,

          matchStrategy:
            data.matchStrategy,

          matchedCount:
            data.matchedCount,

          summary:
            data.marketSummary,

          results:
            data.results,

          source:
            data.source,

          sourceNote:
            data.sourceNote,

          error: null,
        };
      } else {
        market.error =
          "Market intelligence temporarily unavailable";
      }

      // ========================================
      // NUTRITION
      // ========================================

      let nutrition = {
        available: false,

        data: null,

        match: null,

        source:
          "USDA FoodData Central",

        error: null,
      };

      if (
        nutritionResult.status ===
        "fulfilled"
      ) {
        const foods =
          nutritionResult.value
            .foods || [];

        const bestMatch =
          findBestUsdaMatch(
            menuItem.name,
            foods
          );

        if (
          bestMatch &&
          bestMatch.score > 0
        ) {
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
            console.warn(
              "Food intelligence USDA detail fallback:",
              detailError.message
            );
          }

          const summary =
            buildNutritionSummary(
              selectedFood
            );

          nutrition = {
            available: true,

            data:
              summary,

            match: {
              query:
                menuItem.name,

              matchedFood:
                summary.description,

              score:
                bestMatch.score,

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
              "Nutrition values are estimates based on the closest USDA FoodData Central match.",

            error: null,
          };
        }
      } else {
        nutrition.error =
          "Nutrition intelligence temporarily unavailable";
      }

      // ========================================
      // PRICE POSITION
      // ========================================

      let pricePosition = null;

      const marketPrice =
        market.summary?.price;

      const ourPrice =
        Number(
          menuItem.price
        );

      if (
        marketPrice &&
        marketPrice.average > 0
      ) {
        const difference =
          Number(
            (
              ourPrice -
              marketPrice.average
            ).toFixed(2)
          );

        const differencePercent =
          Number(
            (
              (
                difference /
                marketPrice.average
              ) *
              100
            ).toFixed(2)
          );

        let position =
          "AT_MARKET";

        if (
          differencePercent <
          -5
        ) {
          position =
            "BELOW_MARKET";
        } else if (
          differencePercent >
          5
        ) {
          position =
            "ABOVE_MARKET";
        }

        pricePosition = {
          ourPrice,

          marketAverage:
            marketPrice.average,

          difference,

          differencePercent,

          position,
        };
      }

      // ========================================
      // RESPONSE
      // ========================================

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
              ourPrice,

            prepTime:
              menuItem.prepTime,

            isAvailable:
              menuItem.isAvailable,
          },

          intelligence: {
            pricePosition,

            market,

            nutrition,
          },

          generatedAt:
            new Date().toISOString(),

          disclaimer:
            "Market prices and nutrition values are external estimates and may differ from current restaurant menus or the exact DineFlow recipe.",
        });
    } catch (error) {
      console.error(
        "Food intelligence error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Failed to generate food intelligence",
        });
    }
  };

module.exports = {
  getMenuItemFoodIntelligence,
};