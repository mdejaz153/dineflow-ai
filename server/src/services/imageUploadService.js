const cloudinary =
  require(
    "../config/cloudinary"
  );

// ========================================
// UPLOAD BUFFER TO CLOUDINARY
// ========================================

const uploadImageBuffer = (
  buffer,
  options = {}
) => {
  if (!buffer) {
    throw new Error(
      "IMAGE_BUFFER_REQUIRED"
    );
  }

  return new Promise(
    (resolve, reject) => {
      const stream =
        cloudinary.uploader.upload_stream(
          {
            folder:
              options.folder ||
              "dineflow/reviews",

            resource_type:
              "image",

            transformation: [
              {
                width: 1200,
                height: 1200,
                crop: "limit",
              },

              {
                quality: "auto",
                fetch_format:
                  "auto",
              },
            ],
          },

          (
            error,
            result
          ) => {
            if (error) {
              return reject(
                error
              );
            }

            resolve({
              url:
                result.secure_url,

              publicId:
                result.public_id,

              width:
                result.width,

              height:
                result.height,

              format:
                result.format,
            });
          }
        );

      stream.end(buffer);
    }
  );
};

module.exports = {
  uploadImageBuffer,
};