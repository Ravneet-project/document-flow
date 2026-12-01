
import mongoose from "mongoose";

const dateSchema = new mongoose.Schema(
  {
    raw: { type: String, required: true },
    iso: { type: String, default: null }
  },
  { _id: false }
);

const documentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  sizeBytes: { type: Number, required: true },
  sha256: { type: String, required: true },
  status: { type: String, enum: ["processing", "completed", "failed"], default: "processing" },
  pageCount: { type: Number, default: null},
  wordCount: { type: Number, default: null },
  text: { type: String, default: "" },
  emails: { type: [String], default: [] },
  dates: { type: [dateSchema], default: [] },
  emailStatus: { type: String, enum: ["pending", "sent", "failed"], default: "pending" },
  error: { type: String, default: null},
  createdAt: { type: Date, default: Date.now },
  processedAt: { type: Date, default: null }
});

// Prevent duplicate uploads by the same user
documentSchema.index( { userId: 1, sha256: 1 }, { unique: true });

const Document = mongoose.model("Document", documentSchema);

export default Document;
