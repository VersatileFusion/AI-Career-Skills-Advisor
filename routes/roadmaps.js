const express = require("express");
const router = express.Router();
const axios = require("axios");
const mongoose = require("mongoose");
const Roadmap = require("../models/Roadmap");

// POST /api/roadmaps - Generate AI career roadmap
router.post("/", async (req, res) => {
  try {
    const { career, skills, jobMarketData, courseRecommendations } = req.body;

    if (!career) {
      return res.status(400).json({ error: "Career is required" });
    }

    console.log(`🤖 Generating AI roadmap for: ${career}`);

    // Generate AI roadmap using Hugging Face Inference API
    let aiGeneratedPlan = "";

    try {
      const aiResponse = await axios.post(
        "https://api-inference.huggingface.co/models/gpt2",
        {
          inputs: `Create a step-by-step career roadmap for becoming a ${career}. Include specific skills to learn, projects to build, and timeline estimates.`,
          parameters: {
            max_length: 500,
            temperature: 0.7,
            do_sample: true,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (
        aiResponse.data &&
        aiResponse.data[0] &&
        aiResponse.data[0].generated_text
      ) {
        aiGeneratedPlan = aiResponse.data[0].generated_text;
      }
    } catch (aiError) {
      console.log("AI API failed, using fallback roadmap");
    }

    // Fallback roadmap if AI fails
    if (!aiGeneratedPlan) {
      aiGeneratedPlan = generateFallbackRoadmap(career, skills);
    }

    // Create roadmap object
    const roadmap = {
      career,
      skills: skills || getDefaultSkills(career),
      aiGeneratedPlan,
      jobMarketData: jobMarketData || {},
      courseRecommendations: courseRecommendations || [],
      userId: "demo-user", // For demo purposes
    };

    console.log(`✅ Successfully generated roadmap for ${career}`);
    res.json({
      success: true,
      roadmap,
    });
  } catch (error) {
    console.error(`❌ Error generating roadmap:`, error.message);
    res.status(500).json({
      error: "Failed to generate roadmap",
      message: error.message,
    });
  }
});

// POST /api/roadmaps/save - Save roadmap to database
router.post("/save", async (req, res) => {
  try {
    const roadmapData = req.body;

    if (!roadmapData.career || !roadmapData.aiGeneratedPlan) {
      return res.status(400).json({ error: "Career and AI plan are required" });
    }

    console.log(`💾 Saving roadmap for: ${roadmapData.career}`);

    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      console.log("⚠️ MongoDB not connected, returning success without saving");
      return res.json({
        success: true,
        message: "Roadmap processed successfully (demo mode - not saved)",
        roadmapId: "demo-" + Date.now(),
        note: "Running in demo mode without database",
      });
    }

    // Create new roadmap document
    const roadmap = new Roadmap(roadmapData);
    await roadmap.save();

    console.log(`✅ Successfully saved roadmap for ${roadmapData.career}`);
    res.json({
      success: true,
      message: "Roadmap saved successfully",
      roadmapId: roadmap._id,
    });
  } catch (error) {
    console.error(`❌ Error saving roadmap:`, error.message);
    res.status(500).json({
      error: "Failed to save roadmap",
      message: error.message,
    });
  }
});

// GET /api/roadmaps - Get all saved roadmaps for user
router.get("/", async (req, res) => {
  try {
    const userId = req.query.userId || "demo-user";

    console.log(`📋 Fetching roadmaps for user: ${userId}`);

    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      console.log("⚠️ MongoDB not connected, returning demo data");
      return res.json({
        success: true,
        roadmaps: [],
        note: "Running in demo mode without database",
      });
    }

    const roadmaps = await Roadmap.find({ userId })
      .sort({ dateSaved: -1 })
      .select("-__v");

    console.log(`✅ Successfully fetched ${roadmaps.length} roadmaps`);
    res.json({
      success: true,
      roadmaps,
    });
  } catch (error) {
    console.error(`❌ Error fetching roadmaps:`, error.message);
    res.status(500).json({
      error: "Failed to fetch roadmaps",
      message: error.message,
    });
  }
});

// GET /api/roadmaps/:id - Get specific roadmap by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`🔍 Fetching roadmap with ID: ${id}`);

    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(404).json({
        error: "Roadmap not found",
        note: "Running in demo mode without database",
      });
    }

    const roadmap = await Roadmap.findById(id).select("-__v");

    if (!roadmap) {
      return res.status(404).json({ error: "Roadmap not found" });
    }

    console.log(`✅ Successfully fetched roadmap: ${roadmap.career}`);
    res.json({
      success: true,
      roadmap,
    });
  } catch (error) {
    console.error(`❌ Error fetching roadmap:`, error.message);
    res.status(500).json({
      error: "Failed to fetch roadmap",
      message: error.message,
    });
  }
});

// DELETE /api/roadmaps/:id - Delete roadmap
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`🗑️ Deleting roadmap with ID: ${id}`);

    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        success: true,
        message: "Roadmap deleted successfully (demo mode)",
        note: "Running in demo mode without database",
      });
    }

    const roadmap = await Roadmap.findByIdAndDelete(id);

    if (!roadmap) {
      return res.status(404).json({ error: "Roadmap not found" });
    }

    console.log(`✅ Successfully deleted roadmap: ${roadmap.career}`);
    res.json({
      success: true,
      message: "Roadmap deleted successfully",
    });
  } catch (error) {
    console.error(`❌ Error deleting roadmap:`, error.message);
    res.status(500).json({
      error: "Failed to delete roadmap",
      message: error.message,
    });
  }
});

// Helper function to generate fallback roadmap
function generateFallbackRoadmap(career, skills) {
  const defaultSteps = [
    `Step 1: Research and understand the ${career} role and responsibilities`,
    `Step 2: Assess your current skills and identify knowledge gaps`,
    `Step 3: Learn fundamental skills through online courses and tutorials`,
    `Step 4: Build practical projects to apply your knowledge`,
    `Step 5: Create a portfolio showcasing your work`,
    `Step 6: Network with professionals in the field`,
    `Step 7: Apply for entry-level positions or internships`,
    `Step 8: Continue learning and stay updated with industry trends`,
  ];

  if (skills && skills.length > 0) {
    const skillSteps = skills.map(
      (skill, index) =>
        `Step ${index + 3}: Master ${skill.name} (${skill.level} level)`
    );
    return [
      ...defaultSteps.slice(0, 2),
      ...skillSteps,
      ...defaultSteps.slice(5),
    ].join("\n\n");
  }

  return defaultSteps.join("\n\n");
}

// Helper function to get default skills for a career
function getDefaultSkills(career) {
  const careerSkillMap = {
    "data scientist": [
      { name: "Python", level: "Advanced", importance: "Essential" },
      { name: "Statistics", level: "Intermediate", importance: "Essential" },
      {
        name: "Machine Learning",
        level: "Intermediate",
        importance: "Essential",
      },
      { name: "SQL", level: "Intermediate", importance: "Important" },
      {
        name: "Data Visualization",
        level: "Intermediate",
        importance: "Important",
      },
    ],
    "software engineer": [
      { name: "Programming", level: "Advanced", importance: "Essential" },
      {
        name: "Data Structures",
        level: "Intermediate",
        importance: "Essential",
      },
      { name: "Algorithms", level: "Intermediate", importance: "Essential" },
      {
        name: "Version Control",
        level: "Intermediate",
        importance: "Important",
      },
      { name: "System Design", level: "Intermediate", importance: "Important" },
    ],
    "web developer": [
      { name: "HTML/CSS", level: "Advanced", importance: "Essential" },
      { name: "JavaScript", level: "Advanced", importance: "Essential" },
      {
        name: "Frontend Framework",
        level: "Intermediate",
        importance: "Essential",
      },
      {
        name: "Backend Development",
        level: "Intermediate",
        importance: "Important",
      },
      {
        name: "Database Design",
        level: "Intermediate",
        importance: "Important",
      },
    ],
  };

  const normalizedCareer = career.toLowerCase();
  return (
    careerSkillMap[normalizedCareer] || [
      {
        name: "Problem Solving",
        level: "Intermediate",
        importance: "Essential",
      },
      { name: "Communication", level: "Intermediate", importance: "Important" },
      {
        name: "Continuous Learning",
        level: "Beginner",
        importance: "Essential",
      },
    ]
  );
}

module.exports = router;
