const express = require(
  "express"
);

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
  searchNutrition,
  getNutritionDetails,
  getMenuItemNutrition,
} = require(
  "../controllers/nutritionController"
);

const router =
  express.Router();

// ========================================
// NUTRITION SEARCH
// ========================================

router.get(
  "/search",

  protect,

  authorizeRoles(
    "CUSTOMER",
    "MANAGER"
  ),

  searchNutrition
);

// ========================================
// DINEFLOW MENU ITEM NUTRITION
//
// IMPORTANT:
// Must stay before /:fdcId
// ========================================

router.get(
  "/menu-item/:menuItemId",

  protect,

  authorizeRoles(
    "CUSTOMER",
    "MANAGER"
  ),

  getMenuItemNutrition
);

// ========================================
// USDA FOOD DETAIL
// ========================================

router.get(
  "/:fdcId",

  protect,

  authorizeRoles(
    "CUSTOMER",
    "MANAGER"
  ),

  getNutritionDetails
);

module.exports = router;