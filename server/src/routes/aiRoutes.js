const express =
  require("express");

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
  parseRecommendationRequest,
  foodAssistant,
} = require(
  "../controllers/aiController"
);

const router =
  express.Router();

// Parser/debug endpoint
router.post(
  "/parse-food-request",

  protect,

  authorizeRoles(
    "CUSTOMER",
    "MANAGER"
  ),

  parseRecommendationRequest
);

// Actual customer-facing assistant
router.post(
  "/food-assistant",

  protect,

  authorizeRoles(
    "CUSTOMER",
    "MANAGER"
  ),

  foodAssistant
);

module.exports = router;