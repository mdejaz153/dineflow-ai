const prisma = require("../config/prisma");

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

const VALID_PREFERENCES = [
  "ANY",
  "VEG",
  "NON_VEG",
];

// ========================================
// VALIDATE + NORMALIZE PREFERENCES
// ========================================

const normalizeRecommendationPreferences = (
  input = {}
) => {
  const {
    budget,
    preference = "ANY",
    avoidAllergens = [],
    maxPrepTime,
  } = input;

  const normalizedPreference =
    String(preference)
      .trim()
      .toUpperCase();

  if (
    !VALID_PREFERENCES.includes(
      normalizedPreference
    )
  ) {
    const error =
      new Error(
        "Preference must be ANY, VEG or NON_VEG"
      );

    error.statusCode = 400;

    throw error;
  }

  let numericBudget = null;

  if (
    budget !== undefined &&
    budget !== null &&
    budget !== ""
  ) {
    numericBudget =
      Number(budget);

    if (
      !Number.isFinite(
        numericBudget
      ) ||
      numericBudget <= 0
    ) {
      const error =
        new Error(
          "Budget must be a positive number"
        );

      error.statusCode = 400;

      throw error;
    }
  }

  let numericMaxPrepTime =
    null;

  if (
    maxPrepTime !==
      undefined &&
    maxPrepTime !== null &&
    maxPrepTime !== ""
  ) {
    numericMaxPrepTime =
      Number(maxPrepTime);

    if (
      !Number.isFinite(
        numericMaxPrepTime
      ) ||
      numericMaxPrepTime <= 0
    ) {
      const error =
        new Error(
          "Maximum prep time must be a positive number"
        );

      error.statusCode = 400;

      throw error;
    }
  }

  if (
    !Array.isArray(
      avoidAllergens
    )
  ) {
    const error =
      new Error(
        "avoidAllergens must be an array"
      );

    error.statusCode = 400;

    throw error;
  }

  const normalizedAllergens = [
    ...new Set(
      avoidAllergens.map(
        (value) =>
          String(value)
            .trim()
            .toUpperCase()
      )
    ),
  ];

  const invalidAllergens =
    normalizedAllergens.filter(
      (allergen) =>
        !VALID_ALLERGENS.includes(
          allergen
        )
    );

  if (
    invalidAllergens.length > 0
  ) {
    const error =
      new Error(
        "Invalid allergen type"
      );

    error.statusCode = 400;
    error.invalidAllergens =
      invalidAllergens;

    throw error;
  }

  return {
    budget:
      numericBudget,

    preference:
      normalizedPreference,

    avoidAllergens:
      normalizedAllergens,

    maxPrepTime:
      numericMaxPrepTime,
  };
};

// ========================================
// GENERATE RECOMMENDATIONS
// ========================================

const generateRecommendations =
  async (input = {}) => {
    const preferences =
      normalizeRecommendationPreferences(
        input
      );

    const {
      budget,
      preference,
      avoidAllergens,
      maxPrepTime,
    } = preferences;

    const menuItems =
      await prisma.menuItem.findMany({
        include: {
          category: true,

          recipeIngredients: {
            include: {
              inventoryItem: {
                include: {
                  allergens: true,
                },
              },
            },
          },
        },

        orderBy: {
          name: "asc",
        },
      });

    const eligible = [];
    const excluded = [];

    for (
      const item of menuItems
    ) {
      const price =
        Number(item.price);

      const allergenSet =
        new Set();

      for (
        const recipeItem of
        item.recipeIngredients
      ) {
        for (
          const allergenEntry of
          recipeItem
            .inventoryItem
            .allergens
        ) {
          allergenSet.add(
            allergenEntry.allergen
          );
        }
      }

      const dishAllergens =
        Array.from(
          allergenSet
        ).sort();

      const matchedAllergens =
        dishAllergens.filter(
          (allergen) =>
            avoidAllergens.includes(
              allergen
            )
        );

      const reasons = [];

      if (!item.isAvailable) {
        reasons.push(
          "UNAVAILABLE"
        );
      }

      if (
        budget !== null &&
        price > budget
      ) {
        reasons.push(
          "OVER_BUDGET"
        );
      }

      if (
        preference !== "ANY" &&
        item.dietaryType !==
          preference
      ) {
        reasons.push(
          "DIETARY_MISMATCH"
        );
      }

      if (
        maxPrepTime !== null &&
        (
          item.prepTime ===
            null ||
          item.prepTime >
            maxPrepTime
        )
      ) {
        reasons.push(
          "PREP_TIME_EXCEEDED"
        );
      }

      if (
        matchedAllergens.length >
        0
      ) {
        reasons.push(
          "ALLERGEN_MATCH"
        );
      }

      const recipeConfigured =
        item.recipeIngredients
          .length > 0;

      const analysis = {
        id:
          item.id,

        name:
          item.name,

        description:
          item.description,

        category:
          item.category?.name ||
          null,

        price,

        prepTime:
          item.prepTime,

        dietaryType:
          item.dietaryType,

        isAvailable:
          item.isAvailable,

        recipeConfigured,

        allergens:
          dishAllergens,

        matchedAvoidedAllergens:
          matchedAllergens,
      };

      if (
        reasons.length > 0
      ) {
        excluded.push({
          ...analysis,
          reasons,
        });

        continue;
      }

      // ========================================
      // RANKING SCORE
      // ========================================

      let score = 100;

      if (
        budget !== null
      ) {
        const budgetRatio =
          price / budget;

        score +=
          Math.max(
            0,
            (1 - budgetRatio) *
              20
          );
      }

      if (
        item.prepTime !==
          null
      ) {
        score +=
          Math.max(
            0,
            20 -
              item.prepTime
          );
      }

      if (
        preference !== "ANY" &&
        item.dietaryType ===
          preference
      ) {
        score += 10;
      }

      if (
        recipeConfigured
      ) {
        score += 5;
      }

      eligible.push({
        ...analysis,

        score:
          Number(
            score.toFixed(2)
          ),
      });
    }

    eligible.sort(
      (a, b) =>
        b.score - a.score
    );

    const recommendations =
      eligible
        .slice(0, 5)
        .map(
          (
            item,
            index
          ) => {
            const reasons = [];

            if (
              budget !== null
            ) {
              reasons.push(
                `₹${item.price} fits your ₹${budget} budget`
              );
            }

            if (
              item.prepTime
            ) {
              reasons.push(
                `approximately ${item.prepTime} min preparation`
              );
            }

            if (
              preference !==
              "ANY"
            ) {
              reasons.push(
                `${item.dietaryType.replace(
                  "_",
                  "-"
                )} preference match`
              );
            }

            if (
              avoidAllergens.length >
              0
            ) {
              if (
                item.recipeConfigured
              ) {
                reasons.push(
                  "none of the selected allergens were identified in the configured recipe"
                );
              } else {
                reasons.push(
                  "recipe allergen information is incomplete"
                );
              }
            }

            return {
              rank:
                index + 1,

              ...item,

              recommendationReasons:
                reasons,
            };
          }
        );

    return {
      preferences,

      summary: {
        menuItemsAnalyzed:
          menuItems.length,

        eligible:
          eligible.length,

        excluded:
          excluded.length,

        recommendationsReturned:
          recommendations.length,
      },

      recommendations,

      excluded,

      allergenWarning:
        "Allergen filtering uses configured recipe ingredients only. A recommendation does not guarantee a dish is allergen-free. Cross-contact, supplier substitutions, and incomplete recipe information may not be represented. Customers with allergies should confirm with restaurant staff.",
    };
  };

module.exports = {
  generateRecommendations,
  normalizeRecommendationPreferences,
};