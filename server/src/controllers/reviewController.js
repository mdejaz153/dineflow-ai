const prisma = require("../config/prisma");

const {
  uploadImageBuffer,
} = require(
  "../services/imageUploadService"
);

// ========================================
// CREATE VERIFIED REVIEW
// CUSTOMER ONLY
// ========================================

const createReview = async (req, res) => {
  try {
    const customerId = req.user.id;

    const {
      orderId,
      menuItemId,
      rating,
      comment,
      photoUrl,
    } = req.body;

    const numericOrderId =
      Number(orderId);

    const numericMenuItemId =
      Number(menuItemId);

    const numericRating =
      Number(rating);

    if (
      !Number.isInteger(
        numericOrderId
      ) ||
      !Number.isInteger(
        numericMenuItemId
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Valid order ID and menu item ID are required",
      });
    }

    if (
      !Number.isInteger(
        numericRating
      ) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Rating must be between 1 and 5",
      });
    }

    if (
      comment &&
      comment.trim().length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Review comment cannot exceed 1000 characters",
      });
    }

    // ========================================
    // VERIFY SERVED ORDER + DISH
    // ========================================

    const order =
      await prisma.order.findFirst({
        where: {
          id:
            numericOrderId,

          customerId,
        },

        include: {
          items: {
            where: {
              menuItemId:
                numericMenuItemId,
            },

            include: {
              menuItem: true,
            },
          },
        },
      });

    if (!order) {
      return res.status(404).json({
        success: false,
        message:
          "Order not found for this customer",
      });
    }

    if (
      order.status !==
      "SERVED"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "You can review dishes only after the order has been served",
      });
    }

    if (
      order.items.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This dish was not part of the selected order",
      });
    }

    // ========================================
    // DUPLICATE CHECK
    // ========================================

    const existing =
      await prisma.review.findUnique({
        where: {
          customerId_menuItemId_orderId:
            {
              customerId,

              menuItemId:
                numericMenuItemId,

              orderId:
                numericOrderId,
            },
        },
      });

    if (existing) {
      return res.status(409).json({
        success: false,
        message:
          "You have already reviewed this dish from this order",
      });
    }

    // ========================================
    // CREATE REVIEW
    // ========================================

    const review =
      await prisma.review.create({
        data: {
          customerId,

          orderId:
            numericOrderId,

          menuItemId:
            numericMenuItemId,

          rating:
            numericRating,

          comment:
            comment?.trim() ||
            null,

          photoUrl:
            photoUrl?.trim() ||
            null,

          status:
            "PENDING",
        },

        include: {
          menuItem: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

    return res.status(201).json({
      success: true,

      message:
        "Review submitted successfully and is awaiting approval",

      review,
    });
  } catch (error) {
    console.error(
      "Create review error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to submit review",
    });
  }
};

// ========================================
// UPLOAD REVIEW PHOTO
// CUSTOMER ONLY
// ========================================

const uploadReviewPhoto = async (
  req,
  res
) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message:
          "Review photo is required",
      });
    }

    const uploaded =
      await uploadImageBuffer(
        req.file.buffer,
        {
          folder:
            "dineflow/reviews",
        }
      );

    return res.status(201).json({
      success: true,

      message:
        "Review photo uploaded successfully",

      image: {
        url:
          uploaded.url,

        width:
          uploaded.width,

        height:
          uploaded.height,

        format:
          uploaded.format,
      },
    });
  } catch (error) {
    console.error(
      "Review photo upload error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to upload review photo",
    });
  }
};

// ========================================
// CUSTOMER REVIEW HISTORY
// ========================================

const getMyReviews = async (
  req,
  res
) => {
  try {
    const reviews =
      await prisma.review.findMany({
        where: {
          customerId:
            req.user.id,
        },

        include: {
          menuItem: {
            select: {
              id: true,
              name: true,
            },
          },
        },

        orderBy: {
          createdAt:
            "desc",
        },
      });

    return res.status(200).json({
      success: true,
      count:
        reviews.length,
      reviews,
    });
  } catch (error) {
    console.error(
      "Get my reviews error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to load reviews",
    });
  }
};

// ========================================
// APPROVED DISH REVIEWS
// ========================================

const getMenuItemReviews =
  async (req, res) => {
    try {
      const menuItemId =
        Number(
          req.params.menuItemId
        );

      if (
        !Number.isInteger(
          menuItemId
        ) ||
        menuItemId <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid menu item ID",
        });
      }

      const menuItem =
        await prisma.menuItem.findUnique({
          where: {
            id:
              menuItemId,
          },

          select: {
            id: true,
            name: true,
          },
        });

      if (!menuItem) {
        return res.status(404).json({
          success: false,
          message:
            "Menu item not found",
        });
      }

      const reviews =
        await prisma.review.findMany({
          where: {
            menuItemId,

            status:
              "APPROVED",
          },

          select: {
            id: true,
            rating: true,
            comment: true,
            photoUrl: true,
            createdAt: true,

            customer: {
              select: {
                name: true,
              },
            },
          },

          orderBy: {
            createdAt:
              "desc",
          },
        });

      const averageRating =
        reviews.length > 0
          ? Number(
              (
                reviews.reduce(
                  (
                    sum,
                    review
                  ) =>
                    sum +
                    review.rating,
                  0
                ) /
                reviews.length
              ).toFixed(1)
            )
          : null;

      return res.status(200).json({
        success: true,

        menuItem,

        summary: {
          reviewCount:
            reviews.length,

          averageRating,
        },

        reviews,
      });
    } catch (error) {
      console.error(
        "Get menu reviews error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to load dish reviews",
      });
    }
  };

// ========================================
// MANAGER — ALL REVIEWS
// ========================================

const getAllReviews = async (
  req,
  res
) => {
  try {
    const status =
      req.query.status
        ?.trim()
        .toUpperCase();

    const allowed = [
      "PENDING",
      "APPROVED",
      "REJECTED",
    ];

    if (
      status &&
      !allowed.includes(
        status
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid review status",
      });
    }

    const reviews =
      await prisma.review.findMany({
        where: status
          ? {
              status,
            }
          : {},

        include: {
          customer: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },

          menuItem: {
            select: {
              id: true,
              name: true,
            },
          },
        },

        orderBy: {
          createdAt:
            "desc",
        },
      });

    return res.status(200).json({
      success: true,
      count:
        reviews.length,
      reviews,
    });
  } catch (error) {
    console.error(
      "Manager reviews error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to load reviews",
    });
  }
};

// ========================================
// MANAGER — MODERATE REVIEW
// ========================================

const moderateReview = async (
  req,
  res
) => {
  try {
    const reviewId =
      Number(
        req.params.reviewId
      );

    const status =
      String(
        req.body.status ||
          ""
      )
        .trim()
        .toUpperCase();

    if (
      !Number.isInteger(
        reviewId
      ) ||
      reviewId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid review ID",
      });
    }

    if (
      ![
        "APPROVED",
        "REJECTED",
      ].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Status must be APPROVED or REJECTED",
      });
    }

    const existing =
      await prisma.review.findUnique({
        where: {
          id:
            reviewId,
        },
      });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message:
          "Review not found",
      });
    }

    const review =
      await prisma.review.update({
        where: {
          id:
            reviewId,
        },

        data: {
          status,
        },

        include: {
          customer: {
            select: {
              name: true,
            },
          },

          menuItem: {
            select: {
              name: true,
            },
          },
        },
      });

    return res.status(200).json({
      success: true,

      message:
        status ===
        "APPROVED"
          ? "Review approved"
          : "Review rejected",

      review,
    });
  } catch (error) {
    console.error(
      "Moderate review error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to moderate review",
    });
  }
};

module.exports = {
  createReview,
  uploadReviewPhoto,
  getMyReviews,
  getMenuItemReviews,
  getAllReviews,
  moderateReview,
};