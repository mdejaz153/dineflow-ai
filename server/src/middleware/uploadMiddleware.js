const multer = require("multer");

// ========================================
// MEMORY STORAGE
// ========================================

const storage =
  multer.memoryStorage();

// ========================================
// IMAGE FILTER
// ========================================

const fileFilter = (
  req,
  file,
  cb
) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (
    allowedTypes.includes(
      file.mimetype
    )
  ) {
    return cb(null, true);
  }

  const error =
    new Error(
      "Only JPG, PNG and WEBP images are allowed"
    );

  error.statusCode = 400;

  return cb(
    error,
    false
  );
};

// ========================================
// UPLOAD
// MAXIMUM 15 MB
// ========================================

const upload = multer({
  storage,

  limits: {
    fileSize:
      15 * 1024 * 1024,
  },

  fileFilter,
});

module.exports = upload;