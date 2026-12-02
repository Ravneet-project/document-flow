
import express from "express";

import {
  uploadDocument,
  getAllDocuments,
  getDocumentById
} from "../controllers/documentController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Get all documents
router.get("/", protect, getAllDocuments);

// Upload PDF
router.post(
  "/upload",
  protect,
  upload.single("document"),
  uploadDocument
);

// Get single document details
router.get("/:id", protect, getDocumentById);

export default router;
