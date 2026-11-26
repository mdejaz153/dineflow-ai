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
  getSmartRecommendations,
} = require(
  "../controllers/recommendationController"
);

const router =
  express.Router();

router.post(
  "/smart",

  protect,

  authorizeRoles(
    "CUSTOMER",
    "MANAGER"
  ),

  getSmartRecommendations
);

module.exports = router;