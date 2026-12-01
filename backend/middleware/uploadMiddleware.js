
import multer from "multer";

// File ko temporarily memory mein store karenge
const storage = multer.memoryStorage();

// PDF validation
const fileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new Error("Only PDF files are allowed!"), false);
  }
};

// Multer configuration
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // Maximum 5 MB
  }
});

export default upload;
