const {
  searchIndianDishes,
} = require(
  "../services/indianFoodService"
);

// ========================================
// SEARCH INDIAN FOOD MARKET DATA
// ========================================

const searchIndianFood = async (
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
          "Dish search query is required",
      });
    }

    const data =
      await searchIndianDishes(
        query,
        10
      );

    const rawResults =
      data.results || [];

    // ========================================
    // NORMALIZE EXTERNAL DATA
    // ========================================

    const results =
      rawResults.map(
        (item) => ({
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
        })
      );

    // ========================================
    // PRICE INTELLIGENCE
    // ========================================

    const pricedResults =
      results.filter(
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

    // ========================================
    // VEG CLASSIFICATION SUMMARY
    // ========================================

    const vegetarianResults =
      results.filter(
        (item) =>
          item.vegetarian ===
          true
      ).length;

    const nonVegetarianResults =
      results.filter(
        (item) =>
          item.vegetarian ===
          false
      ).length;

    return res.status(200).json({
      success: true,

      query,

      count:
        results.length,

      marketSummary: {
        price:
          priceSummary,

        vegetarianResults,

        nonVegetarianResults,
      },

      results,

      source:
        "IndiaRestros",

      sourceNote:
        data.note ||
        "External restaurant menu data may change over time.",
    });
  } catch (error) {
    console.error(
      "Indian food search error:",
      error.response?.data ||
        error.message
    );

    if (
      error.response?.status ===
      429
    ) {
      return res.status(429).json({
        success: false,

        message:
          "Indian food API rate limit reached. Please try again later.",
      });
    }

    return res.status(502).json({
      success: false,

      message:
        "Unable to retrieve Indian food market data",
    });
  }
};

module.exports = {
  searchIndianFood,
};