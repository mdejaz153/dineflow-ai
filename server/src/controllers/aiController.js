const {
  parseFoodRequest,
} = require(
  "../services/aiRecommendationService"
);

const {
  generateRecommendations,
} = require(
  "../services/recommendationService"
);

// ========================================
// PARSER TEST ENDPOINT
// ========================================

const parseRecommendationRequest =
  async (req, res) => {
    try {
      const { message } =
        req.body;

      if (
        !message ||
        !String(message).trim()
      ) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Customer message is required",
          });
      }

      const result =
        await parseFoodRequest(
          message
        );

      return res
        .status(200)
        .json({
          success: true,

          originalMessage:
            message,

          preferences:
            result.preferences,

          provider:
            result.provider,

          aiAvailable:
            result.aiAvailable,

          fallbackUsed:
            result.fallbackUsed,
        });
    } catch (error) {
      console.error(
        "AI parser error:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Unable to process food request",
        });
    }
  };

// ========================================
// BUILD CUSTOMER-FRIENDLY ANSWER
//
// Important:
// This response is generated from
// deterministic recommendation results,
// not invented by the LLM.
// ========================================

const buildAssistantAnswer = (
  parsed,
  recommendationResult
) => {
  const recommendations =
    recommendationResult
      .recommendations;

  const hasAllergyConstraint =
    parsed.preferences
      .avoidAllergens
      .length > 0;

  if (
    recommendations.length ===
    0
  ) {
    if (
      hasAllergyConstraint
    ) {
      return (
        "I couldn't find a suitable dish matching all of your current preferences. " +
        "I won't ignore the allergen restriction you provided. " +
        "You can try changing your budget, dietary preference, or preparation-time requirement. " +
        "For allergies, please also confirm ingredients and cross-contact risk with restaurant staff."
      );
    }

    return (
      "I couldn't find a dish matching all of those preferences right now. " +
      "Try increasing your budget or relaxing one of the filters."
    );
  }

  const top =
    recommendations[0];

  let answer =
    `My top match is ${top.name} for ₹${top.price}`;

  if (top.prepTime) {
    answer +=
      `, with approximately ${top.prepTime} minutes preparation time`;
  }

  answer += ".";

  if (
    recommendations.length > 1
  ) {
    const alternatives =
      recommendations
        .slice(1, 3)
        .map(
          (item) =>
            `${item.name} (₹${item.price})`
        )
        .join(", ");

    answer +=
      ` Other options are ${alternatives}.`;
  }

  if (
    hasAllergyConstraint
  ) {
    answer +=
      " These suggestions passed DineFlow's configured recipe-allergen filter for the allergens you selected, but this does not guarantee they are allergen-free. Please confirm ingredients and cross-contact risk with restaurant staff.";
  }

  return answer;
};

// ========================================
// AI FOOD ASSISTANT
//
// POST /api/ai/food-assistant
//
// Natural language
//       ↓
// Gemini/OpenAI/local parser
//       ↓
// deterministic recommendation engine
//       ↓
// grounded customer answer
// ========================================

const foodAssistant =
  async (req, res) => {
    try {
      const { message } =
        req.body;

      if (
        !message ||
        !String(message).trim()
      ) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Customer message is required",
          });
      }

      // ========================================
      // 1. UNDERSTAND USER
      // ========================================

      const parsed =
        await parseFoodRequest(
          message
        );

      // ========================================
      // 2. REAL DINEFLOW RECOMMENDATION
      // ========================================

      const recommendations =
        await generateRecommendations({
          budget:
            parsed.preferences
              .budget,

          preference:
            parsed.preferences
              .preference,

          avoidAllergens:
            parsed.preferences
              .avoidAllergens,

          maxPrepTime:
            parsed.preferences
              .maxPrepTime,
        });

      // ========================================
      // 3. GROUNDED ANSWER
      // ========================================

      const answer =
        buildAssistantAnswer(
          parsed,
          recommendations
        );

      return res
        .status(200)
        .json({
          success: true,

          message,

          assistant: {
            answer,

            interpretation:
              parsed.preferences
                .interpretation,

            provider:
              parsed.provider,

            aiAvailable:
              parsed.aiAvailable,

            fallbackUsed:
              parsed.fallbackUsed,
          },

          preferences:
            recommendations
              .preferences,

          recommendations:
            recommendations
              .recommendations,

          summary:
            recommendations
              .summary,

          allergenWarning:
            recommendations
              .allergenWarning,
        });
    } catch (error) {
      console.error(
        "AI food assistant error:",
        error
      );

      return res
        .status(
          error.statusCode ||
            500
        )
        .json({
          success: false,

          message:
            error.statusCode ===
            400
              ? error.message
              : "DineFlow Food Assistant is temporarily unavailable",
        });
    }
  };

module.exports = {
  parseRecommendationRequest,
  foodAssistant,
};