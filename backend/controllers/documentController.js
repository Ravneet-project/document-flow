
import Document from "../models/Document.js";
import generateFileHash from "../utils/fileHash.js";
import extractPdfData from "../utils/pdfExtractor.js";

export const uploadDocument = async (req, res) => {
  let document = null;

  try {
    // 1. Check whether file is uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF file"
      });
    }

    const file = req.file;

    // 2. Validate actual PDF signature
    const pdfSignature = file.buffer
      .subarray(0, 5)
      .toString();

    if (pdfSignature !== "%PDF-") {
      return res.status(400).json({
        success: false,
        message: "Invalid PDF file"
      });
    }

    // 3. Generate SHA-256 hash
    const sha256 = generateFileHash(file.buffer);

    // 4. Check duplicate for this user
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

    // 5. Save document details in MongoDB
    document = await Document.create({
      userId: req.userId,
      originalName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      sha256,
      status: "processing"
    });

    try {
      // 6. Extract data from uploaded PDF
      const extractedData = await extractPdfData(file.buffer);

      // 7. Save extracted data in MongoDB
      document.pageCount = extractedData.pageCount;
      document.wordCount = extractedData.wordCount;
      document.text = extractedData.text;
      document.emails = extractedData.emails;
      document.dates = extractedData.dates;

      // 8. Mark processing as completed
      document.status = "completed";
      document.processedAt = new Date();

      await document.save();

      return res.status(201).json({
        success: true,
        message: "PDF uploaded and processed successfully",
        document
      });

    } catch (extractionError) {
      // 9. Handle PDF extraction failure
      document.status = "failed";
      document.error = extractionError.message;
      document.processedAt = new Date();

      await document.save();

      console.error("PDF extraction error:", extractionError);

      return res.status(500).json({
        success: false,
        message: "PDF uploaded but processing failed",
        documentId: document._id
      });
    }

  } catch (error) {
    // 10. Handle duplicate index conflict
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
