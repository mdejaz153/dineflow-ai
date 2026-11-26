const axios = require("axios");

const INDIA_RESTROS_BASE_URL =
  "https://indiarestros.com/api/v1";

// ========================================
// SEARCH INDIAN DISHES
// ========================================

const searchIndianDishes = async (
  query,
  limit = 10
) => {
  const response = await axios.get(
    `${INDIA_RESTROS_BASE_URL}/dishes`,
    {
      params: {
        q: query,
        limit,
      },

      timeout: 10000,
    }
  );

  return response.data;
};

module.exports = {
  searchIndianDishes,
};