const {
  getMarketIntelligence,
} = require(
  "../services/marketIntelligenceService"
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
      return res
        .status(400)
        .json({
          success: false,

          message:
            "Dish search query is required",
        });
    }

    const intelligence =
      await getMarketIntelligence(
        query,
        10
      );

    return res
      .status(200)
      .json({
        success: true,

        query:
          intelligence.query,

        count:
          intelligence.matchedCount,

        totalExternalResults:
          intelligence.totalExternalResults,

        matchStrategy:
          intelligence.matchStrategy,

        marketSummary:
          intelligence.marketSummary,

        results:
          intelligence.results,

        source:
          intelligence.source,

        sourceNote:
          intelligence.sourceNote,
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
      return res
        .status(429)
        .json({
          success: false,

          message:
            "Indian food API rate limit reached. Please try again later.",
        });
    }

    return res
      .status(502)
      .json({
        success: false,

        message:
          "Unable to retrieve Indian food market data",
      });
  }
};

module.exports = {
  searchIndianFood,
};