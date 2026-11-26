import {
  useState,
} from "react";

import api from "../../services/api";

import "../../styles/dineFlowAssistant.css";

function DineFlowAssistant({
  onAddToCart,
  menuItems = [],
}) {
  const [message, setMessage] =
    useState("");

  const [result, setResult] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  // ========================================
  // EXAMPLE PROMPTS
  // ========================================

  const examples = [
    "₹300 ke andar veg mein kya khaun?",
    "Mujhe dairy avoid karni hai",
    "15 min ke andar kuch suggest karo",
  ];

  // ========================================
  // ASK ASSISTANT
  // ========================================

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    const trimmed =
      message.trim();

    if (!trimmed || loading) {
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const response =
        await api.post(
          "/ai/food-assistant",
          {
            message:
              trimmed,
          }
        );

      setResult(
        response.data
      );
    } catch (error) {
      console.error(
        "DineFlow AI error:",
        error
      );

      setError(
        error.response?.data
          ?.message ||
          "DineFlow AI is temporarily unavailable."
      );
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // ADD RECOMMENDATION TO CART
  // ========================================

  const handleAddRecommendation =
    (recommendation) => {
      const menuItem =
        menuItems.find(
          (item) =>
            item.id ===
            recommendation.id
        );

      if (
        menuItem &&
        onAddToCart
      ) {
        onAddToCart(
          menuItem
        );
      }
    };

  // ========================================
  // PROVIDER LABEL
  // ========================================

  const getProviderLabel = () => {
    if (
      !result?.assistant
        ?.aiAvailable
    ) {
      return "DINEFLOW ENGINE";
    }

    return "AI ASSISTED";
  };

  return (
    <div className="df-ai">
      {/* =====================================
          HEADER
      ====================================== */}

      <div className="df-ai-header">
        <div className="df-ai-mark">
          <span>
            DF
          </span>

          <i />
        </div>

        <div className="df-ai-heading">
          <span>
            SMART DINING
          </span>

          <h3>
            Ask DineFlow
          </h3>

          <p>
            Tell us your budget,
            preference, time or
            ingredients you need to
            avoid.
          </p>
        </div>

        <div className="df-ai-status">
          <i />

          <span>
            {result
              ? getProviderLabel()
              : "READY"}
          </span>
        </div>
      </div>

      {/* =====================================
          EXAMPLES
      ====================================== */}

      {!result && (
        <div className="df-ai-examples">
          {examples.map(
            (example) => (
              <button
                type="button"
                key={example}
                onClick={() =>
                  setMessage(
                    example
                  )
                }
              >
                {example}
              </button>
            )
          )}
        </div>
      )}

      {/* =====================================
          INPUT
      ====================================== */}

      <form
        className="df-ai-form"
        onSubmit={
          handleSubmit
        }
      >
        <input
          type="text"
          value={message}
          onChange={(event) =>
            setMessage(
              event.target.value
            )
          }
          placeholder="e.g. ₹300 ke andar veg mein kya khaun?"
          disabled={loading}
          aria-label="Ask DineFlow for a food recommendation"
        />

        <button
          type="submit"
          disabled={
            loading ||
            !message.trim()
          }
        >
          {loading
            ? "Thinking"
            : "Ask"}
        </button>
      </form>

      {/* =====================================
          THINKING
      ====================================== */}

      {loading && (
        <div className="df-ai-thinking">
          <div>
            <i />
            <i />
            <i />
          </div>

          <span>
            Reading your preferences
            and checking today's
            menu...
          </span>
        </div>
      )}

      {/* =====================================
          ERROR
      ====================================== */}

      {error && (
        <div className="df-ai-error">
          <strong>
            Unable to complete
            recommendation
          </strong>

          <p>
            {error}
          </p>
        </div>
      )}

      {/* =====================================
          RESULT
      ====================================== */}

      {result &&
        !loading && (
          <div className="df-ai-result">
            {/* ANSWER */}

            <div className="df-ai-answer">
              <span>
                DINEFLOW SUGGESTS
              </span>

              <p>
                {
                  result
                    .assistant
                    .answer
                }
              </p>
            </div>

            {/* UNDERSTOOD */}

            <div className="df-ai-understood">
              <span>
                UNDERSTOOD
              </span>

              <div>
                {result
                  .preferences
                  .budget && (
                  <small>
                    Under ₹
                    {
                      result
                        .preferences
                        .budget
                    }
                  </small>
                )}

                {result
                  .preferences
                  .preference !==
                  "ANY" && (
                  <small>
                    {
                      result
                        .preferences
                        .preference
                        .replace(
                          "_",
                          "-"
                        )
                    }
                  </small>
                )}

                {result
                  .preferences
                  .maxPrepTime && (
                  <small>
                    ≤{" "}
                    {
                      result
                        .preferences
                        .maxPrepTime
                    }{" "}
                    min
                  </small>
                )}

                {result
                  .preferences
                  .avoidAllergens
                  .map(
                    (
                      allergen
                    ) => (
                      <small
                        className="avoid"
                        key={
                          allergen
                        }
                      >
                        No{" "}
                        {allergen.replace(
                          "_",
                          " "
                        )}
                      </small>
                    )
                  )}
              </div>
            </div>

            {/* RECOMMENDATIONS */}

            {result
              .recommendations
              .length >
            0 ? (
              <div className="df-ai-recommendations">
                {result.recommendations.map(
                  (
                    item,
                    index
                  ) => (
                    <article
                      key={
                        item.id
                      }
                      className={
                        index ===
                        0
                          ? "top"
                          : ""
                      }
                    >
                      <div className="df-ai-rank">
                        <span>
                          {String(
                            item.rank
                          ).padStart(
                            2,
                            "0"
                          )}
                        </span>
                      </div>

                      <div className="df-ai-dish">
                        <div>
                          <span>
                            {index ===
                            0
                              ? "BEST MATCH"
                              : "ALTERNATIVE"}
                          </span>

                          <h4>
                            {
                              item.name
                            }
                          </h4>
                        </div>

                        <p>
                          {
                            item.description
                          }
                        </p>

                        <div className="df-ai-dish-meta">
                          <span>
                            ₹
                            {
                              item.price
                            }
                          </span>

                          {item.prepTime && (
                            <span>
                              {
                                item.prepTime
                              }{" "}
                              min
                            </span>
                          )}

                          <span>
                            {
                              item.dietaryType
                            }
                          </span>
                        </div>

                        {item
                          .allergens
                          .length >
                          0 && (
                          <small className="df-ai-allergens">
                            Contains:{" "}
                            {item.allergens
                              .map(
                                (
                                  value
                                ) =>
                                  value.replace(
                                    "_",
                                    " "
                                  )
                              )
                              .join(
                                ", "
                              )}
                          </small>
                        )}
                      </div>

                      <button
                        type="button"
                        className="df-ai-add"
                        onClick={() =>
                          handleAddRecommendation(
                            item
                          )
                        }
                      >
                        Add
                      </button>
                    </article>
                  )
                )}
              </div>
            ) : (
              <div className="df-ai-no-match">
                <span>
                  NO SUITABLE MATCH
                </span>

                <strong>
                  Your constraints
                  were kept intact.
                </strong>

                <p>
                  Try changing your
                  budget or preference,
                  but never ignore an
                  allergen restriction
                  just to get a result.
                </p>
              </div>
            )}

            {/* ALLERGY WARNING */}

            {result
              .preferences
              .avoidAllergens
              .length >
              0 && (
              <div className="df-ai-safety">
                <span>
                  ALLERGEN NOTICE
                </span>

                <p>
                  {
                    result.allergenWarning
                  }
                </p>
              </div>
            )}

            {/* FOOT */}

            <div className="df-ai-footer">
              <span>
                {getProviderLabel()}
              </span>

              <button
                type="button"
                onClick={() => {
                  setResult(
                    null
                  );

                  setError(
                    ""
                  );
                }}
              >
                Ask something else
              </button>
            </div>
          </div>
        )}
    </div>
  );
}

export default DineFlowAssistant;