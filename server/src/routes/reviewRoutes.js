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

const upload =
  require(
    "../middleware/uploadMiddleware"
  );

const {
  createReview,
  uploadReviewPhoto,
  getMyReviews,
  getMenuItemReviews,
  getAllReviews,
  moderateReview,
} = require(
  "../controllers/reviewController"
);

const router =
  express.Router();

// ========================================
// CUSTOMER — UPLOAD REVIEW PHOTO
// ========================================

router.post(
  "/upload-photo",
  protect,
  authorizeRoles(
    "CUSTOMER"
  ),
  upload.single(
    "photo"
  ),
  uploadReviewPhoto
);

// ========================================
// CUSTOMER — CREATE REVIEW
// ========================================

router.post(
  "/",
  protect,
  authorizeRoles(
    "CUSTOMER"
  ),
  createReview
);

// ========================================
// CUSTOMER — MY REVIEWS
// ========================================

router.get(
  "/my",
  protect,
  authorizeRoles(
    "CUSTOMER"
  ),
  getMyReviews
);

// ========================================
// APPROVED DISH REVIEWS
// ========================================

router.get(
  "/menu-item/:menuItemId",
  protect,
  authorizeRoles(
    "CUSTOMER",
    "MANAGER"
  ),
  getMenuItemReviews
);

// ========================================
// MANAGER — ALL REVIEWS
// ========================================

router.get(
  "/admin/all",
  protect,
  authorizeRoles(
    "MANAGER"
  ),
  getAllReviews
);

// ========================================
// MANAGER — MODERATION
// ========================================

router.patch(
  "/admin/:reviewId/status",
  protect,
  authorizeRoles(
    "MANAGER"
  ),
  moderateReview
);

module.exports = router;