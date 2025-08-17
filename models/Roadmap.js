const mongoose = require("mongoose");

const roadmapSchema = new mongoose.Schema({
  career: {
    type: String,
    required: true,
    trim: true,
  },
  skills: [
    {
      name: String,
      level: {
        type: String,
        enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
        default: "Beginner",
      },
      importance: {
        type: String,
        enum: ["Essential", "Important", "Nice to Have"],
        default: "Important",
      },
    },
  ],
  aiGeneratedPlan: {
    type: String,
    required: true,
  },
  jobMarketData: {
    averageSalary: String,
    topLocations: [String],
    demandTrend: String,
  },
  courseRecommendations: [
    {
      title: String,
      platform: String,
      url: String,
      skill: String,
    },
  ],
  dateSaved: {
    type: Date,
    default: Date.now,
  },
  userId: {
    type: String,
    default: "demo-user", // For demo purposes, in production this would be a real user ID
  },
});

// Index for faster queries
roadmapSchema.index({ career: 1, userId: 1 });
roadmapSchema.index({ dateSaved: -1 });

module.exports = mongoose.model("Roadmap", roadmapSchema);
