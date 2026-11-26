const {
  GoogleGenAI,
  Type,
} = require("@google/genai");

const OpenAI = require("openai");

// ========================================
// CONSTANTS
// ========================================

const ALLERGENS = [
  "DAIRY",
  "GLUTEN",
  "PEANUT",
  "TREE_NUT",
  "EGG",
  "SOY",
  "SESAME",
  "SHELLFISH",
  "FISH",
];

const PREFERENCES = [
  "ANY",
  "VEG",
  "NON_VEG",
];

const PROVIDER_TIMEOUT = 8000;

// ========================================
// TIMEOUT HELPER
// ========================================

const withTimeout = (
  promise,
  ms,
  provider
) => {
  let timeoutId;

  const timeoutPromise =
    new Promise(
      (_, reject) => {
        timeoutId =
          setTimeout(() => {
            const error =
              new Error(
                `${provider}_TIMEOUT`
              );

            error.status = 408;

            reject(error);
          }, ms);
      }
    );

  return Promise.race([
    promise,
    timeoutPromise,
  ]).finally(() => {
    clearTimeout(timeoutId);
  });
};

// ========================================
// SAFE JSON PARSER
// ========================================

const parseJsonResponse = (
  text,
  providerName
) => {
  if (!text) {
    throw new Error(
      `${providerName}_EMPTY_RESPONSE`
    );
  }

  const cleaned =
    String(text)
      .trim()
      .replace(
        /^```json\s*/i,
        ""
      )
      .replace(
        /^```\s*/i,
        ""
      )
      .replace(
        /\s*```$/,
        ""
      )
      .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new Error(
      `${providerName}_INVALID_JSON`
    );
  }
};

// ========================================
// COMMON PROMPT
// ========================================

const buildPrompt = (
  message
) => `
You are the preference parser for DineFlow,
a restaurant recommendation system.

Your ONLY job is to extract dining constraints
from the customer's message.

Return ONLY valid JSON.

Required JSON structure:

{
  "budget": number | null,
  "preference": "ANY" | "VEG" | "NON_VEG",
  "avoidAllergens": string[],
  "maxPrepTime": number | null,
  "intent": "RECOMMENDATION" | "ALLERGY_QUERY" | "GENERAL_FOOD_QUERY",
  "interpretation": string
}

Rules:

1. Never recommend dishes.
2. Never invent restaurant information.
3. Currency is Indian Rupees (INR).
4. No budget stated => budget null.
5. No dietary preference => ANY.
6. Vegetarian => VEG.
7. Explicit non-vegetarian => NON_VEG.
8. Only include allergens explicitly requested
   to be avoided.
9. Milk, dairy, lactose avoidance => DAIRY.
10. Gluten/wheat avoidance => GLUTEN.
11. Peanut avoidance => PEANUT.
12. Tree nut avoidance => TREE_NUT.
13. Egg avoidance => EGG.
14. Soy/soya avoidance => SOY.
15. Sesame avoidance => SESAME.
16. Fish avoidance => FISH.
17. Shellfish/prawn/shrimp/crab/lobster
    avoidance => SHELLFISH.
18. Do not convert ambiguous "nut allergy"
    automatically into PEANUT or TREE_NUT.
19. No exact preparation time stated =>
    maxPrepTime null.
20. Words like quick, jaldi or fast do not
    create an invented minute limit.
21. Do not make medical claims.
22. interpretation must be one short sentence.
23. Do not include markdown or code fences.

Customer message:

${String(message).trim()}
`;

// ========================================
// NORMALIZE OUTPUT
// ========================================

const normalizePreferences = (
  parsed,
  parser
) => {
  const rawPreference =
    String(
      parsed?.preference ||
        "ANY"
    )
      .trim()
      .toUpperCase();

  const preference =
    PREFERENCES.includes(
      rawPreference
    )
      ? rawPreference
      : "ANY";

  const avoidAllergens =
    Array.isArray(
      parsed?.avoidAllergens
    )
      ? [
          ...new Set(
            parsed.avoidAllergens
              .map((value) =>
                String(value)
                  .trim()
                  .toUpperCase()
              )
              .filter((value) =>
                ALLERGENS.includes(
                  value
                )
              )
          ),
        ]
      : [];

  const budget =
    parsed?.budget === null ||
    parsed?.budget === undefined
      ? null
      : Number(
          parsed.budget
        );

  const maxPrepTime =
    parsed?.maxPrepTime ===
      null ||
    parsed?.maxPrepTime ===
      undefined
      ? null
      : Number(
          parsed.maxPrepTime
        );

  const intents = [
    "RECOMMENDATION",
    "ALLERGY_QUERY",
    "GENERAL_FOOD_QUERY",
  ];

  return {
    budget:
      Number.isFinite(
        budget
      ) &&
      budget > 0
        ? budget
        : null,

    preference,

    avoidAllergens,

    maxPrepTime:
      Number.isFinite(
        maxPrepTime
      ) &&
      maxPrepTime > 0
        ? maxPrepTime
        : null,

    intent:
      intents.includes(
        parsed?.intent
      )
        ? parsed.intent
        : avoidAllergens.length >
            0
          ? "ALLERGY_QUERY"
          : "RECOMMENDATION",

    interpretation:
      parsed?.interpretation ||
      "Customer requested a food recommendation.",

    parser,
  };
};

// ========================================
// OPENAI-COMPATIBLE CLIENT
//
// Used for:
// Groq
// OpenRouter
// OpenAI
// ========================================

const createCompatibleClient = ({
  apiKey,
  baseURL,
}) => {
  if (!apiKey) {
    throw new Error(
      "AI_API_KEY_NOT_CONFIGURED"
    );
  }

  return new OpenAI({
    apiKey,

    ...(baseURL
      ? {
          baseURL,
        }
      : {}),

    timeout:
      PROVIDER_TIMEOUT,

    maxRetries: 0,
  });
};

// ========================================
// GROQ
// PRIORITY 1
// ========================================

const parseWithGroq = async (
  message
) => {
  if (
    !process.env.GROQ_API_KEY
  ) {
    throw new Error(
      "GROQ_API_KEY_NOT_CONFIGURED"
    );
  }

  const groq =
    createCompatibleClient({
      apiKey:
        process.env.GROQ_API_KEY,

      baseURL:
        "https://api.groq.com/openai/v1",
    });

  const model =
    process.env.GROQ_MODEL ||
    "openai/gpt-oss-120b";

  const response =
    await groq.chat.completions.create({
      model,

      temperature: 0.1,

      response_format: {
        type: "json_object",
      },

      messages: [
        {
          role: "system",

          content:
            "You are DineFlow's preference parser. Return only valid JSON.",
        },

        {
          role: "user",

          content:
            buildPrompt(
              message
            ),
        },
      ],
    });

  const text =
    response.choices?.[0]
      ?.message?.content;

  const parsed =
    parseJsonResponse(
      text,
      "GROQ"
    );

  return normalizePreferences(
    parsed,
    "GROQ"
  );
};

// ========================================
// GEMINI
// PRIORITY 2
// ========================================

const getGeminiClient = () => {
  if (
    !process.env.GEMINI_API_KEY
  ) {
    throw new Error(
      "GEMINI_API_KEY_NOT_CONFIGURED"
    );
  }

  return new GoogleGenAI({
    apiKey:
      process.env.GEMINI_API_KEY,
  });
};

const getGeminiModel = () =>
  process.env.GEMINI_MODEL ||
  "gemini-3.8-flash";

const geminiSchema = {
  type: Type.OBJECT,

  properties: {
    budget: {
      type: Type.NUMBER,
      nullable: true,
    },

    preference: {
      type: Type.STRING,
      enum: PREFERENCES,
    },

    avoidAllergens: {
      type: Type.ARRAY,

      items: {
        type: Type.STRING,
        enum: ALLERGENS,
      },
    },

    maxPrepTime: {
      type: Type.NUMBER,
      nullable: true,
    },

    intent: {
      type: Type.STRING,

      enum: [
        "RECOMMENDATION",
        "ALLERGY_QUERY",
        "GENERAL_FOOD_QUERY",
      ],
    },

    interpretation: {
      type: Type.STRING,
    },
  },

  required: [
    "budget",
    "preference",
    "avoidAllergens",
    "maxPrepTime",
    "intent",
    "interpretation",
  ],
};

const parseWithGemini = async (
  message
) => {
  const ai =
    getGeminiClient();

  const response =
    await withTimeout(
      ai.models.generateContent({
        model:
          getGeminiModel(),

        contents:
          buildPrompt(
            message
          ),

        config: {
          temperature: 0.1,

          responseMimeType:
            "application/json",

          responseSchema:
            geminiSchema,
        },
      }),

      PROVIDER_TIMEOUT,

      "GEMINI"
    );

  const parsed =
    parseJsonResponse(
      response.text,
      "GEMINI"
    );

  return normalizePreferences(
    parsed,
    "GEMINI"
  );
};

// ========================================
// OPENROUTER
// PRIORITY 3
// ========================================

const parseWithOpenRouter =
  async (message) => {
    if (
      !process.env
        .OPENROUTER_API_KEY
    ) {
      throw new Error(
        "OPENROUTER_API_KEY_NOT_CONFIGURED"
      );
    }

    const openRouter =
      createCompatibleClient({
        apiKey:
          process.env
            .OPENROUTER_API_KEY,

        baseURL:
          "https://openrouter.ai/api/v1",
      });

    const model =
      process.env
        .OPENROUTER_MODEL ||
      "openrouter/free";

    const response =
      await openRouter.chat.completions.create({
        model,

        temperature: 0.1,

        messages: [
          {
            role: "system",

            content:
              "You are DineFlow's preference parser. Return only valid JSON.",
          },

          {
            role: "user",

            content:
              buildPrompt(
                message
              ),
          },
        ],
      });

    const text =
      response.choices?.[0]
        ?.message?.content;

    const parsed =
      parseJsonResponse(
        text,
        "OPENROUTER"
      );

    return normalizePreferences(
      parsed,
      "OPENROUTER"
    );
  };

// ========================================
// OPENAI
// PRIORITY 4
// ========================================

const parseWithOpenAI = async (
  message
) => {
  if (
    !process.env.OPENAI_API_KEY
  ) {
    throw new Error(
      "OPENAI_API_KEY_NOT_CONFIGURED"
    );
  }

  const model =
    process.env.OPENAI_MODEL;

  if (!model) {
    throw new Error(
      "OPENAI_MODEL_NOT_CONFIGURED"
    );
  }

  const openai =
    createCompatibleClient({
      apiKey:
        process.env.OPENAI_API_KEY,
    });

  const response =
    await openai.responses.create({
      model,

      input:
        buildPrompt(
          message
        ),
    });

  const parsed =
    parseJsonResponse(
      response.output_text,
      "OPENAI"
    );

  return normalizePreferences(
    parsed,
    "OPENAI"
  );
};

// ========================================
// LOCAL FALLBACK
// PRIORITY 5
// ========================================

const parseFoodRequestFallback = (
  message
) => {
  const text =
    String(message)
      .toLowerCase()
      .trim();

  // ========================================
  // BUDGET
  // ========================================

  let budget = null;

  const budgetPatterns = [
    /₹\s*(\d+(?:\.\d+)?)/i,

    /(\d+(?:\.\d+)?)\s*(?:rupaye|rupees|rs)\s*(?:ke\s*)?(?:andar|under|tak)?/i,

    /(?:under|below|budget|andar)\s*₹?\s*(\d+(?:\.\d+)?)/i,

    /(\d+(?:\.\d+)?)\s*(?:ke\s*)?(?:andar|under|tak)/i,
  ];

  for (
    const pattern of
    budgetPatterns
  ) {
    const match =
      text.match(
        pattern
      );

    if (match) {
      budget =
        Number(
          match[1]
        );

      break;
    }
  }

  // ========================================
  // DIETARY PREFERENCE
  // ========================================

  let preference = "ANY";

  if (
    /\b(non[\s-]?veg|nonvegetarian|non vegetarian)\b/i.test(
      text
    )
  ) {
    preference =
      "NON_VEG";
  } else if (
    /\b(veg|vegetarian|shakahari)\b/i.test(
      text
    )
  ) {
    preference =
      "VEG";
  }

  // ========================================
  // ALLERGENS
  // ========================================

  const avoidAllergens = [];

  const avoidanceLanguage =
    /\b(allerg|allergy|allergic|avoid|without|no|nahi|cannot|can't|cant|mat|free)\b/i;

  const add = (
    allergen
  ) => {
    if (
      !avoidAllergens.includes(
        allergen
      )
    ) {
      avoidAllergens.push(
        allergen
      );
    }
  };

  if (
    avoidanceLanguage.test(
      text
    )
  ) {
    if (
      /\b(dairy|milk|doodh|lactose)\b/i.test(
        text
      )
    ) {
      add("DAIRY");
    }

    if (
      /\b(gluten|wheat|gehun)\b/i.test(
        text
      )
    ) {
      add("GLUTEN");
    }

    if (
      /\b(peanut|groundnut|moongfali)\b/i.test(
        text
      )
    ) {
      add("PEANUT");
    }

    if (
      /\b(tree nut|tree nuts|almond|badam|cashew|kaju|walnut|akhrot)\b/i.test(
        text
      )
    ) {
      add("TREE_NUT");
    }

    if (
      /\b(egg|eggs|anda)\b/i.test(
        text
      )
    ) {
      add("EGG");
    }

    if (
      /\b(soy|soya)\b/i.test(
        text
      )
    ) {
      add("SOY");
    }

    if (
      /\b(sesame|til)\b/i.test(
        text
      )
    ) {
      add("SESAME");
    }

    if (
      /\b(shellfish|prawn|prawns|shrimp|crab|lobster)\b/i.test(
        text
      )
    ) {
      add(
        "SHELLFISH"
      );
    }

    if (
      /\b(fish|machli)\b/i.test(
        text
      )
    ) {
      add("FISH");
    }
  }

  // ========================================
  // EXPLICIT PREP TIME
  // ========================================

  let maxPrepTime = null;

  const timeMatch =
    text.match(
      /(\d+)\s*(?:min|mins|minute|minutes)\b/i
    );

  if (timeMatch) {
    maxPrepTime =
      Number(
        timeMatch[1]
      );
  }

  return normalizePreferences(
    {
      budget,

      preference,

      avoidAllergens,

      maxPrepTime,

      intent:
        avoidAllergens.length >
        0
          ? "ALLERGY_QUERY"
          : "RECOMMENDATION",

      interpretation:
        "Dining preferences extracted locally because external AI providers were unavailable.",
    },

    "DINEFLOW_LOCAL"
  );
};

// ========================================
// ERROR HELPERS
// ========================================

const getErrorStatus = (
  error
) => {
  const status =
    Number(
      error?.status
    );

  return Number.isFinite(
    status
  )
    ? status
    : null;
};

const isRetryableProviderError = (
  error
) => {
  return [
    408,
    409,
    429,
    500,
    502,
    503,
    504,
  ].includes(
    getErrorStatus(
      error
    )
  );
};

// ========================================
// PROVIDER ATTEMPT
// ========================================

const attemptProvider = async ({
  provider,
  parser,
  message,
  providerErrors,
  fallbackUsed,
}) => {
  try {
    const preferences =
      await parser(
        message
      );

    return {
      success: true,

      result: {
        preferences,

        provider,

        aiAvailable: true,

        fallbackUsed,

        providerErrors,
      },
    };
  } catch (error) {
    const status =
      getErrorStatus(
        error
      );

    console.error(
      `${provider} parser failed:`,
      status ||
        error.message
    );

    providerErrors.push({
      provider,

      status,

      retryable:
        isRetryableProviderError(
          error
        ),

      reason:
        status
          ? `HTTP ${status}`
          : error.message ||
            "PROVIDER_ERROR",
    });

    return {
      success: false,
    };
  }
};

// ========================================
// MAIN MULTI-PROVIDER PARSER
//
// 1. GROQ
// 2. GEMINI
// 3. OPENROUTER
// 4. OPENAI
// 5. DINEFLOW LOCAL
// ========================================

const parseFoodRequest = async (
  message
) => {
  if (
    !message ||
    !String(
      message
    ).trim()
  ) {
    throw new Error(
      "AI_MESSAGE_REQUIRED"
    );
  }

  const providerErrors = [];

  let attemptedProviders = 0;

  // ========================================
  // GROQ
  // ========================================

  if (
    process.env.GROQ_API_KEY
  ) {
    const attempt =
      await attemptProvider({
        provider:
          "Groq",

        parser:
          parseWithGroq,

        message,

        providerErrors,

        fallbackUsed:
          attemptedProviders >
          0,
      });

    attemptedProviders++;

    if (
      attempt.success
    ) {
      return attempt.result;
    }
  }

  // ========================================
  // GEMINI
  // ========================================

  if (
    process.env.GEMINI_API_KEY
  ) {
    const attempt =
      await attemptProvider({
        provider:
          "Google Gemini",

        parser:
          parseWithGemini,

        message,

        providerErrors,

        fallbackUsed:
          attemptedProviders >
          0,
      });

    attemptedProviders++;

    if (
      attempt.success
    ) {
      return attempt.result;
    }
  }

  // ========================================
  // OPENROUTER
  // ========================================

  if (
    process.env
      .OPENROUTER_API_KEY
  ) {
    const attempt =
      await attemptProvider({
        provider:
          "OpenRouter",

        parser:
          parseWithOpenRouter,

        message,

        providerErrors,

        fallbackUsed:
          attemptedProviders >
          0,
      });

    attemptedProviders++;

    if (
      attempt.success
    ) {
      return attempt.result;
    }
  }

  // ========================================
  // OPENAI
  // ========================================

  if (
    process.env.OPENAI_API_KEY
  ) {
    const attempt =
      await attemptProvider({
        provider:
          "OpenAI",

        parser:
          parseWithOpenAI,

        message,

        providerErrors,

        fallbackUsed:
          attemptedProviders >
          0,
      });

    attemptedProviders++;

    if (
      attempt.success
    ) {
      return attempt.result;
    }
  }

  // ========================================
  // LOCAL FALLBACK
  // ========================================

  return {
    preferences:
      parseFoodRequestFallback(
        message
      ),

    provider:
      "DineFlow Local Parser",

    aiAvailable: false,

    fallbackUsed:
      attemptedProviders >
      0,

    providerErrors,
  };
};

module.exports = {
  parseFoodRequest,

  parseWithGroq,
  parseWithGemini,
  parseWithOpenRouter,
  parseWithOpenAI,

  parseFoodRequestFallback,
};