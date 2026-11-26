const {
  searchIndianDishes,
} = require(
  "./indianFoodService"
);

// ========================================
// NORMALIZE MARKET RESULT
// ========================================

const normalizeMarketResult = (
  item
) => {
  return {
    externalId:
      item.id,

    restaurantId:
      item.rid,

    name:
      item.name,

    section:
      item.section ||
      null,

    price:
      item.price === null ||
      item.price === undefined
        ? null
        : Number(
            item.price
          ),

    currency:
      item.currency ||
      "INR",

    vegetarian:
      item.veg,

    dishSlug:
      item.dish ||
      null,

    description:
      item.desc ||
      null,

    restaurant: {
      name:
        item.r_name,

      type:
        item.r_kind ||
        null,

      locality:
        item.locality ||
        null,

      city:
        item.city ||
        null,

      url:
        item.restaurant_url ||
        null,
    },
  };
};

// ========================================
// NORMALIZE MATCH TEXT
// ========================================

const normalizeText = (
  value = ""
) => {
  return value
    .toLowerCase()
    .replace(
      /[^a-z0-9\s]/g,
      " "
    )
    .replace(
      /\s+/g,
      " "
    )
    .trim();
};

// ========================================
// SCORE MARKET MATCH
//
// Avoids:
// butter chicken pizza
// butter chicken meal
// etc. distorting the market average
// for "Butter Chicken".
// ========================================

const scoreMarketMatch = (
  query,
  item
) => {
  const normalizedQuery =
    normalizeText(query);

  const normalizedName =
    normalizeText(
      item.name
    );

  if (
    !normalizedQuery ||
    !normalizedName
  ) {
    return 0;
  }

  if (
    normalizedName ===
    normalizedQuery
  ) {
    return 100;
  }

  let score = 0;

  if (
    normalizedName.startsWith(
      normalizedQuery
    )
  ) {
    score += 35;
  }

  if (
    normalizedName.includes(
      normalizedQuery
    )
  ) {
    score += 25;
  }

  const queryWords =
    normalizedQuery
      .split(" ")
      .filter(Boolean);

  const itemWords =
    normalizedName
      .split(" ")
      .filter(Boolean);

  const itemWordSet =
    new Set(itemWords);

  let matchedWords = 0;

  for (
    const word of queryWords
  ) {
    if (
      itemWordSet.has(word)
    ) {
      matchedWords++;
      score += 15;
    }
  }

  if (
    queryWords.length > 0 &&
    matchedWords ===
      queryWords.length
  ) {
    score += 20;
  }

  /*
    Penalize extra words.

    Example:
    Butter Chicken Pizza
    should rank below
    Butter Chicken.
  */

  const extraWords =
    Math.max(
      itemWords.length -
        queryWords.length,
      0
    );

  score -=
    extraWords * 8;

  return Math.max(
    score,
    0
  );
};

// ========================================
// BUILD MARKET INTELLIGENCE
// ========================================

const getMarketIntelligence =
  async (
    query,
    limit = 10
  ) => {
    const data =
      await searchIndianDishes(
        query,
        limit
      );

    const rawResults =
      data.results || [];

    const allResults =
      rawResults.map(
        normalizeMarketResult
      );

    // Add internal score
    const scored =
      allResults.map(
        (item) => ({
          item,
          score:
            scoreMarketMatch(
              query,
              item
            ),
        })
      );

    /*
      Exact matches first.

      If exact matches exist, use only
      exact matches for price intelligence.

      This prevents Pizza / Meal / Combo
      variants from distorting averages.
    */

    const exactMatches =
      scored.filter(
        ({ score }) =>
          score === 100
      );

    let selectedScored;

    if (
      exactMatches.length > 0
    ) {
      selectedScored =
        exactMatches;
    } else {
      /*
        No exact match:
        keep reasonably close matches.
      */

      selectedScored =
        scored
          .filter(
            ({ score }) =>
              score >= 40
          )
          .sort(
            (a, b) =>
              b.score -
              a.score
          );
    }

    const matchedResults =
      selectedScored.map(
        ({ item, score }) => ({
          ...item,
          matchScore:
            score,
        })
      );

    // ========================================
    // PRICE SUMMARY
    // ========================================

    const pricedResults =
      matchedResults.filter(
        (item) =>
          Number.isFinite(
            item.price
          ) &&
          item.price > 0
      );

    let priceSummary = null;

    if (
      pricedResults.length >
      0
    ) {
      const prices =
        pricedResults.map(
          (item) =>
            item.price
        );

      const total =
        prices.reduce(
          (sum, price) =>
            sum + price,
          0
        );

      priceSummary = {
        samples:
          prices.length,

        minimum:
          Math.min(
            ...prices
          ),

        maximum:
          Math.max(
            ...prices
          ),

        average:
          Number(
            (
              total /
              prices.length
            ).toFixed(2)
          ),
      };
    }

    const vegetarianResults =
      matchedResults.filter(
        (item) =>
          item.vegetarian ===
          true
      ).length;

    const nonVegetarianResults =
      matchedResults.filter(
        (item) =>
          item.vegetarian ===
          false
      ).length;

    return {
      query,

      totalExternalResults:
        allResults.length,

      matchedCount:
        matchedResults.length,

      matchStrategy:
        exactMatches.length >
        0
          ? "EXACT_NAME"
          : "CLOSE_MATCH",

      marketSummary: {
        price:
          priceSummary,

        vegetarianResults,

        nonVegetarianResults,
      },

      results:
        matchedResults,

      source:
        "IndiaRestros",

      sourceNote:
        data.note ||
        "External restaurant menu data may change over time.",
    };
  };

module.exports = {
  normalizeMarketResult,
  scoreMarketMatch,
  getMarketIntelligence,
};