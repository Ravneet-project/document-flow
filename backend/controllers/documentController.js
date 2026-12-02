
import Document from "../models/Document.js";
import User from "../models/User.js";
import ActivityLog from "../models/ActivityLog.js";

import generateFileHash from "../utils/fileHash.js";
import extractPdfData from "../utils/pdfExtractor.js";
import { sendDocumentProcessedEmail } from "../utils/emailService.js";

// Helper function to create activity logs
const createActivityLog = async ({
  userId,
  documentId = null,
  event,
  level = "info",
  message,
  meta = {}
}) => {
  await ActivityLog.create({
    userId,
    documentId,
    event,
    level,
    message,
    meta,
    timestamp: new Date()
  });
};

// Upload and process PDF
export const uploadDocument = async (req, res) => {
  let document = null;

  try {
    // 1. Check uploaded file
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF file"
      });
    }

    const file = req.file;

    // 2. Log upload received
    await createActivityLog({
      userId: req.userId,
      event: "upload_received",
      message: "PDF upload received",
      meta: {
        originalName: file.originalname,
        sizeBytes: file.size
      }
    });

    // 3. Validate actual PDF signature
    const pdfSignature = file.buffer.subarray(0, 5).toString();

    if (pdfSignature !== "%PDF-") {
      await createActivityLog({
        userId: req.userId,
        event: "validation_failed",
        level: "warn",
        message: "PDF validation failed",
        meta: {
          originalName: file.originalname,
          reason: "Invalid PDF signature"
        }
      });

      return res.status(400).json({
        success: false,
        message: "Invalid PDF file"
      });
    }

    // 4. Log successful validation
    await createActivityLog({
      userId: req.userId,
      event: "validation_passed",
      message: "PDF validation passed"
    });

    // 5. Generate SHA-256 hash
    const sha256 = generateFileHash(file.buffer);

    // 6. Check duplicate document
    const existingDocument = await Document.findOne({
      userId: req.userId,
      sha256
    });

    if (existingDocument) {
      return res.status(409).json({
        success: false,
        message: "You have already uploaded this PDF"
      });
    }

    // 7. Save initial document
    document = await Document.create({
      userId: req.userId,
      originalName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      sha256,
      status: "processing"
    });

    try {
      // 8. Log extraction started
      await createActivityLog({
        userId: req.userId,
        documentId: document._id,
        event: "extraction_started",
        message: "PDF text extraction started"
      });

      // 9. Extract PDF data
      const extractedData = await extractPdfData(file.buffer);

      // 10. Save extracted data
      document.pageCount = extractedData.pageCount;
      document.wordCount = extractedData.wordCount;
      document.text = extractedData.text;
      document.emails = extractedData.emails;
      document.dates = extractedData.dates;

      document.status = "completed";
      document.processedAt = new Date();

      await document.save();

      // 11. Log extraction completed
      await createActivityLog({
        userId: req.userId,
        documentId: document._id,
        event: "extraction_completed",
        message: "PDF text extraction completed",
        meta: {
          pageCount: document.pageCount,
          wordCount: document.wordCount,
          emailCount: document.emails.length,
          dateCount: document.dates.length
        }
      });

      // 12. Log database save
      await createActivityLog({
        userId: req.userId,
        documentId: document._id,
        event: "db_saved",
        message: "Document data saved successfully in database"
      });

    } catch (extractionError) {
      document.status = "failed";
      document.error = extractionError.message;
      document.processedAt = new Date();

      await document.save();

      await createActivityLog({
        userId: req.userId,
        documentId: document._id,
        event: "extraction_failed",
        level: "error",
        message: "PDF text extraction failed",
        meta: {
          error: extractionError.message
        }
      });

      console.error("PDF extraction error:", extractionError);

      return res.status(500).json({
        success: false,
        message: "PDF uploaded but processing failed",
        documentId: document._id
      });
    }

    // 13. Send email after successful database save
    let emailEvent = "email_failed";
    let emailLevel = "error";
    let emailMessage = "Email notification failed";

    try {
      const user = await User.findById(req.userId).select("email");

      if (!user?.email) {
        throw new Error("User email not found");
      }

      await sendDocumentProcessedEmail({
        to: user.email,
        originalName: document.originalName,
        pageCount: document.pageCount,
        wordCount: document.wordCount
      });

      document.emailStatus = "sent";

      emailEvent = "email_sent";
      emailLevel = "info";
      emailMessage = "Document processing email sent successfully";

    } catch (emailError) {
      document.emailStatus = "failed";

      console.error("Email sending error:", emailError);
    }

    // 14. Save email status
    await document.save();

    // 15. Log email result
    try {
      await createActivityLog({
        userId: req.userId,
        documentId: document._id,
        event: emailEvent,
        level: emailLevel,
        message: emailMessage,
        meta: {
          emailStatus: document.emailStatus
        }
      });
    } catch (logError) {
      console.error("Email activity log error:", logError);
    }

    // 16. Final success response
    return res.status(201).json({
      success: true,
      message: "PDF uploaded and processed successfully",
      document
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already uploaded this PDF"
      });
    }

    console.error("Upload error:", error);

    return res.status(500).json({
      success: false,
      message: "PDF upload failed"
    });
  }
};

// Get all documents of logged-in user
export const getAllDocuments = async (req, res) => {
  try {
    const documents = await Document.find({
      userId: req.userId
    })
      .select("-text -sha256")
      .sort({ _id: -1 });

    return res.status(200).json({
      success: true,
      totalDocuments: documents.length,
      documents
    });

  } catch (error) {
    console.error("Fetch documents error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch documents"
    });
  }
};

// Get single document details of logged-in user
export const getDocumentById = async (req, res) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      userId: req.userId
    }).select("-sha256");

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    return res.status(200).json({
      success: true,
      document
    });

  } catch (error) {
    console.error("Fetch document error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch document details"
    });
  }
};
