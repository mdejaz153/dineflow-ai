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
  getMenuItemFoodIntelligence,
} = require(
  "../controllers/foodIntelligenceController"
);

const router =
  express.Router();

router.get(
  "/menu-item/:menuItemId",

  protect,

  authorizeRoles(
    "CUSTOMER",
    "MANAGER"
  ),

  getMenuItemFoodIntelligence
);

module.exports = router;