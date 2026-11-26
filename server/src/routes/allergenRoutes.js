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
  getInventoryAllergens,
  setInventoryAllergens,
  getMenuItemAllergens,
} = require(
  "../controllers/allergenController"
);

const router = express.Router();

// ========================================
// MANAGER CONFIGURATION
// ========================================

router.get(
  "/inventory",
  protect,
  authorizeRoles("MANAGER"),
  getInventoryAllergens
);

router.put(
  "/inventory/:itemId",
  protect,
  authorizeRoles("MANAGER"),
  setInventoryAllergens
);

// ========================================
// CUSTOMER / MANAGER DISH INFORMATION
// ========================================

router.get(
  "/menu-item/:menuItemId",
  protect,
  authorizeRoles(
    "CUSTOMER",
    "MANAGER"
  ),
  getMenuItemAllergens
);

module.exports = router;