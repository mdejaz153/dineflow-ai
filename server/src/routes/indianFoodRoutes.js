const express = require("express");

const {
  protect,
} = require(
  "../middleware/authMiddleware"
);

const {
  authorizeRoles,
} = require(
  "../middleware/roleMiddleware"
);

const {
  searchIndianFood,
} = require(
  "../controllers/indianFoodController"
);

const router =
  express.Router();

// ========================================
// INDIAN FOOD / MARKET INTELLIGENCE
//
// Customer:
// future recommendation enrichment
//
// Manager:
// menu / price intelligence
// ========================================

router.get(
  "/search",
  protect,
  authorizeRoles(
    "CUSTOMER",
    "MANAGER"
  ),
  searchIndianFood
);

module.exports = router;