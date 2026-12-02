
import ActivityLog from "../models/ActivityLog.js";

export const getActivityLogs = async (req, res) => {
  try {
    // Get only the logged-in user's activity logs
    const logs = await ActivityLog.find({
      userId: req.userId
    })
      .sort({ timestamp: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      count: logs.length,
      logs
    });

  } catch (error) {
    console.error("Activity logs error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch activity logs"
    });
  }
};
