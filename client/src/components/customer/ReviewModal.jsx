import {
  useEffect,
  useState,
} from "react";

import api from "../../services/api";

function ReviewModal({
  reviewTarget,
  onClose,
  onSubmitted,
}) {
  const [rating, setRating] =
    useState(0);

  const [hoverRating, setHoverRating] =
    useState(0);

  const [comment, setComment] =
    useState("");

  const [photo, setPhoto] =
    useState(null);

  const [preview, setPreview] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  // ========================================
  // PHOTO PREVIEW
  // ========================================

  useEffect(() => {
    if (!photo) {
      setPreview("");
      return;
    }

    const objectUrl =
      URL.createObjectURL(photo);

    setPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(
        objectUrl
      );
    };
  }, [photo]);

  if (!reviewTarget) {
    return null;
  }

  // ========================================
  // SELECT PHOTO
  // ========================================

  const handlePhotoChange = (
    event
  ) => {
    const file =
      event.target.files?.[0];

    setError("");

    if (!file) {
      setPhoto(null);
      return;
    }

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (
      !allowed.includes(
        file.type
      )
    ) {
      setError(
        "Please choose a JPG, PNG or WEBP image."
      );

      event.target.value = "";
      return;
    }

    if (
      file.size >
      50* 1024 * 1024
    ) {
      setError(
        "Photo must be smaller than 50 MB."
      );

      event.target.value = "";
      return;
    }

    setPhoto(file);
  };

  // ========================================
  // SUBMIT
  // ========================================

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    if (
      rating < 1 ||
      rating > 5
    ) {
      setError(
        "Please choose a rating."
      );

      return;
    }

    if (submitting) {
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      let photoUrl = null;

      // Upload optional photo first
      if (photo) {
        const formData =
          new FormData();

        formData.append(
          "photo",
          photo
        );

        const uploadResponse =
          await api.post(
            "/reviews/upload-photo",
            formData
          );

        photoUrl =
          uploadResponse.data
            .image.url;
      }

      // Create verified review
      const response =
        await api.post(
          "/reviews",
          {
            orderId:
              reviewTarget.orderId,

            menuItemId:
              reviewTarget.menuItemId,

            rating,

            comment:
              comment.trim() ||
              null,

            photoUrl,
          }
        );

      onSubmitted?.(
        response.data.review
      );

      onClose();
    } catch (error) {
      console.error(
        "Review submit error:",
        error
      );

      setError(
        error.response?.data
          ?.message ||
          "Failed to submit review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const visibleRating =
    hoverRating || rating;

  return (
    <div
      className="review-modal-backdrop"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <div
        className="review-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
      >
        {/* HEADER */}

        <div className="review-modal-head">
          <div>
            <span>
              VERIFIED DINING
            </span>

            <h3
              id="review-modal-title"
            >
              How was{" "}
              {reviewTarget.name}?
            </h3>

            <p>
              Your review is linked
              to served order #
              {reviewTarget.orderId}.
            </p>
          </div>

          <button
            type="button"
            className="review-modal-close"
            onClick={onClose}
            aria-label="Close review form"
          >
            ×
          </button>
        </div>

        <form
          onSubmit={
            handleSubmit
          }
        >
          {/* RATING */}

          <div className="review-form-block">
            <label>
              YOUR RATING
            </label>

            <div
              className="review-stars"
              onMouseLeave={() =>
                setHoverRating(0)
              }
            >
              {[1, 2, 3, 4, 5].map(
                (star) => (
                  <button
                    key={star}
                    type="button"
                    className={
                      star <=
                      visibleRating
                        ? "active"
                        : ""
                    }
                    onMouseEnter={() =>
                      setHoverRating(
                        star
                      )
                    }
                    onClick={() =>
                      setRating(
                        star
                      )
                    }
                    aria-label={`${star} star rating`}
                  >
                    ★
                  </button>
                )
              )}
            </div>

            <small>
              {rating
                ? `${rating} out of 5`
                : "Choose 1–5 stars"}
            </small>
          </div>

          {/* COMMENT */}

          <div className="review-form-block">
            <label
              htmlFor="review-comment"
            >
              YOUR REVIEW
            </label>

            <textarea
              id="review-comment"
              value={comment}
              maxLength={1000}
              onChange={(event) =>
                setComment(
                  event.target.value
                )
              }
              placeholder="What did you enjoy about the dish?"
              rows={4}
            />

            <small>
              {comment.length}/1000
            </small>
          </div>

          {/* PHOTO */}

          <div className="review-form-block">
            <label>
              ADD A PHOTO
              <span>
                {" "}OPTIONAL
              </span>
            </label>

            {!preview ? (
              <label className="review-photo-picker">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={
                    handlePhotoChange
                  }
                />

                <strong>
                  ＋
                </strong>

                <span>
                  Choose a food photo
                </span>

                <small>
                  JPG, PNG or WEBP ·
                  max 50 MB
                </small>
              </label>
            ) : (
              <div className="review-photo-preview">
                <img
                  src={preview}
                  alt="Review preview"
                />

                <button
                  type="button"
                  onClick={() =>
                    setPhoto(null)
                  }
                >
                  Remove photo
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="review-form-error">
              {error}
            </div>
          )}

          {/* FOOT */}

          <div className="review-modal-foot">
            <p>
              Reviews are published
              after moderation.
            </p>

            <div>
              <button
                type="button"
                className="review-cancel-button"
                onClick={onClose}
                disabled={
                  submitting
                }
              >
                Cancel
              </button>

              <button
                type="submit"
                className="review-submit-button"
                disabled={
                  submitting ||
                  rating === 0
                }
              >
                {submitting
                  ? "Submitting..."
                  : "Submit review"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReviewModal;