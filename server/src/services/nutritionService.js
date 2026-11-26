const axios = require("axios");

const USDA_BASE_URL =
  "https://api.nal.usda.gov/fdc/v1";

// ========================================
// GET API KEY
// ========================================

const getApiKey = () => {
  const apiKey =
    process.env.USDA_API_KEY;

  if (!apiKey) {
    throw new Error(
      "USDA_API_KEY_NOT_CONFIGURED"
    );
  }

  return apiKey;
};

// ========================================
// NORMALIZE TEXT
// ========================================

const normalizeText = (value = "") => {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

// ========================================
// SEARCH USDA
// ========================================

const searchUsdaFoods = async (
  query,
  pageSize = 10
) => {
  const response = await axios.get(
    `${USDA_BASE_URL}/foods/search`,
    {
      params: {
        api_key: getApiKey(),
        query,
        pageSize,
      },

      timeout: 10000,
    }
  );

  return response.data;
};

// ========================================
// GET USDA FOOD DETAILS
// ========================================

const getUsdaFoodDetails = async (
  fdcId
) => {
  const response = await axios.get(
    `${USDA_BASE_URL}/food/${fdcId}`,
    {
      params: {
        api_key: getApiKey(),
      },

      timeout: 10000,
    }
  );

  return response.data;
};

// ========================================
// SCORE USDA RESULT
//
// We don't blindly use result #1.
//
// Higher score when:
// - exact name matches
// - all dish words appear
// - description starts with dish
// - Survey/Foundation data preferred
//
// Branded records are still allowed.
// ========================================

const scoreFoodMatch = (
  query,
  food
) => {
  const normalizedQuery =
    normalizeText(query);

  const description =
    normalizeText(
      food.description || ""
    );

  if (
    !normalizedQuery ||
    !description
  ) {
    return 0;
  }

  let score = 0;

  // Exact match
  if (
    description ===
    normalizedQuery
  ) {
    score += 100;
  }

  // Description starts with query
  if (
    description.startsWith(
      normalizedQuery
    )
  ) {
    score += 40;
  }

  // Query appears anywhere
  if (
    description.includes(
      normalizedQuery
    )
  ) {
    score += 30;
  }

  const queryWords =
    normalizedQuery
      .split(" ")
      .filter(
        (word) =>
          word.length > 1
      );

  const descriptionWords =
    new Set(
      description.split(" ")
    );

  let matchedWords = 0;

  for (
    const word of queryWords
  ) {
    if (
      descriptionWords.has(word)
    ) {
      matchedWords++;
      score += 12;
    }
  }

  // Reward full word coverage
  if (
    queryWords.length > 0 &&
    matchedWords ===
      queryWords.length
  ) {
    score += 25;
  }

  // Penalize weak partial matches
  if (
    queryWords.length > 1 &&
    matchedWords <
      Math.ceil(
        queryWords.length / 2
      )
  ) {
    score -= 30;
  }

  // Prefer general food records
  // over random commercial brands
  const dataType =
    (
      food.dataType || ""
    ).toLowerCase();

  if (
    dataType.includes(
      "survey"
    )
  ) {
    score += 15;
  }

  if (
    dataType.includes(
      "foundation"
    )
  ) {
    score += 12;
  }

  if (
    dataType.includes(
      "sr legacy"
    )
  ) {
    score += 10;
  }

  // Small branded penalty.
  // Branded remains usable when
  // it is the strongest match.
  if (
    dataType.includes(
      "branded"
    )
  ) {
    score -= 3;
  }

  return score;
};

// ========================================
// FIND BEST USDA MATCH
// ========================================

const findBestUsdaMatch = (
  query,
  foods = []
) => {
  if (
    !Array.isArray(foods) ||
    foods.length === 0
  ) {
    return null;
  }

  const ranked =
    foods
      .map((food) => ({
        food,
        score:
          scoreFoodMatch(
            query,
            food
          ),
      }))
      .sort(
        (a, b) =>
          b.score - a.score
      );

  return ranked[0] || null;
};

module.exports = {
  searchUsdaFoods,
  getUsdaFoodDetails,
  scoreFoodMatch,
  findBestUsdaMatch,
};