import mongoose from "mongoose";
const activityLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: "Document", default: null },
  event: { type: String, enum: [ "login", "upload_received", "validation_passed", "validation_failed", "extraction_started", 
        "extraction_completed", "extraction_failed", "db_saved",
         "email_sent", "email_failed" ], required: true },
 level: { type: String, enum: ["info", "warn", "error"], default: "info" },
 message: { type: String, required: true  },
 meta: { type: mongoose.Schema.Types.Mixed, default: {}  },
 timestamp: { type: Date, default: Date.now }
});

// Fetch user's newest activity first
activityLogSchema.index({ userId: 1, timestamp: -1 });

const ActivityLog = mongoose.model( "ActivityLog", activityLogSchema );

export default ActivityLog;
