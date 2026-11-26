const {
  generateRecommendations,
} = require(
  "../services/recommendationService"
);

const getSmartRecommendations =
  async (req, res) => {
    try {
      const result =
        await generateRecommendations(
          req.body
        );

      return res
        .status(200)
        .json({
          success: true,
          ...result,
        });
    } catch (error) {
      console.error(
        "Smart recommendation error:",
        error
      );

      if (
        error.statusCode ===
        400
      ) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              error.message,

            ...(error
              .invalidAllergens
              ? {
                  invalidAllergens:
                    error.invalidAllergens,
                }
              : {}),
          });
      }

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Failed to generate smart recommendations",
        });
    }
  };

module.exports = {
  getSmartRecommendations,
};