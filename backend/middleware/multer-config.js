const multer = require("multer");

const MIME_TYPES = {
  "image/jpg": "jpg",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "images"),
  filename: (req, file, cb) => {
    const ext = MIME_TYPES[file.mimetype];
    const safeName = file.originalname.split(" ").join("_").replace(/\.[^/.]+$/, "");
    cb(null, `${safeName}_${Date.now()}.${ext}`);
  },
});

module.exports = multer({ storage }).single("image");