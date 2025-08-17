const express = require("express");
const router = express.Router();
const axios = require("axios");

// GET /api/courses/:skill - Fetch course recommendations for a specific skill
router.get("/:skill", async (req, res) => {
  try {
    const { skill } = req.params;

    // Validate input
    if (!skill || skill.trim().length < 2) {
      return res
        .status(400)
        .json({ error: "Skill name must be at least 2 characters long" });
    }

    console.log(`📚 Fetching course data for skill: ${skill}`);

    // Udemy API call for course search
    const options = {
      method: "GET",
      url: "https://www.udemy.com/api-2.0/courses/",
      params: {
        search: skill,
        page_size: 10,
        ordering: "highest-rated",
      },
      headers: {
        Authorization: `Basic ${Buffer.from(
          process.env.UDEMY_CLIENT_ID + ":" + process.env.UDEMY_CLIENT_SECRET
        ).toString("base64")}`,
      },
    };

    const response = await axios.request(options);

    if (!response.data || !response.data.results) {
      throw new Error("No course data received from API");
    }

    // Process and structure the course data
    const courses = response.data.results;
    const processedCourses = courses.map((course) => ({
      id: course.id,
      title: course.title,
      platform: "Udemy",
      instructor: course.visible_instructors[0]?.display_name || "Unknown",
      rating: course.rating || 0,
      students: course.num_subscribers || 0,
      price: course.price || "Free",
      url: `https://www.udemy.com${course.url}`,
      skill: skill,
      thumbnail: course.image_480x270,
      duration: course.content_info || "Not specified",
    }));

    console.log(
      `✅ Successfully fetched ${processedCourses.length} courses for ${skill}`
    );
    res.json({
      skill: skill,
      totalCourses: processedCourses.length,
      courses: processedCourses,
    });
  } catch (error) {
    console.error(`❌ Error fetching course data:`, error.message);

    // Return fallback data if API fails
    const fallbackCourses = getFallbackCourses(skill);

    res.status(500).json({
      skill: skill,
      totalCourses: fallbackCourses.length,
      courses: fallbackCourses,
      note: "Using fallback data due to API unavailability",
    });
  }
});

// GET /api/courses/career/:career - Fetch courses for multiple skills related to a career
router.get("/career/:career", async (req, res) => {
  try {
    const { career } = req.params;

    // Define common skills for different careers
    const careerSkills = getCareerSkills(career);

    if (careerSkills.length === 0) {
      return res
        .status(400)
        .json({ error: "Career not found in our database" });
    }

    console.log(
      `🎯 Fetching courses for career: ${career} with skills: ${careerSkills.join(
        ", "
      )}`
    );

    // For demo purposes, return fallback courses for each skill
    const allCourses = [];
    careerSkills.forEach((skill) => {
      const skillCourses = getFallbackCourses(skill);
      allCourses.push(...skillCourses);
    });

    res.json({
      career: career,
      skills: careerSkills,
      totalCourses: allCourses.length,
      courses: allCourses,
    });
  } catch (error) {
    console.error(`❌ Error fetching career courses:`, error.message);
    res.status(500).json({ error: "Failed to fetch career courses" });
  }
});

// Helper function to get fallback course data
function getFallbackCourses(skill) {
  const fallbackData = {
    python: [
      {
        id: "fallback-1",
        title: `Complete Python Bootcamp: Go from Zero to Hero`,
        platform: "Udemy",
        instructor: "Jose Portilla",
        rating: 4.6,
        students: 1500000,
        price: "$29.99",
        url: "https://www.udemy.com/course/complete-python-bootcamp/",
        skill: skill,
        thumbnail:
          "https://img-c.udemycdn.com/course/480x270/394676_ce3d_5.jpg",
        duration: "22 hours",
      },
      {
        id: "fallback-2",
        title: `Python for Data Science and Machine Learning`,
        platform: "Coursera",
        instructor: "University of Michigan",
        rating: 4.5,
        students: 500000,
        price: "Free",
        url: "https://www.coursera.org/learn/python-data-science",
        skill: skill,
        thumbnail:
          "https://d3njjcbhbojbot.cloudfront.net/web/images/icons/icon-coursera.svg",
        duration: "8 weeks",
      },
    ],
    javascript: [
      {
        id: "fallback-3",
        title: `The Complete JavaScript Course 2023`,
        platform: "Udemy",
        instructor: "Jonas Schmedtmann",
        rating: 4.7,
        students: 1200000,
        price: "$34.99",
        url: "https://www.udemy.com/course/the-complete-javascript-course/",
        skill: skill,
        thumbnail:
          "https://img-c.udemycdn.com/course/480x270/851712_fc61_6.jpg",
        duration: "69 hours",
      },
    ],
    "data-science": [
      {
        id: "fallback-4",
        title: `Data Science Specialization`,
        platform: "Coursera",
        instructor: "Johns Hopkins University",
        rating: 4.6,
        students: 800000,
        price: "Free",
        url: "https://www.coursera.org/specializations/jhu-data-science",
        skill: skill,
        thumbnail:
          "https://d3njjcbhbojbot.cloudfront.net/web/images/icons/icon-coursera.svg",
        duration: "10 months",
      },
    ],
  };

  return (
    fallbackData[skill.toLowerCase()] || [
      {
        id: "fallback-generic",
        title: `Learn ${skill} - Complete Course`,
        platform: "Multiple Platforms",
        instructor: "Various Instructors",
        rating: 4.5,
        students: 100000,
        price: "Varies",
        url: "#",
        skill: skill,
        thumbnail:
          "https://via.placeholder.com/480x270/007bff/ffffff?text=Course",
        duration: "Self-paced",
      },
    ]
  );
}

// Helper function to get skills for different careers
function getCareerSkills(career) {
  const careerSkillMap = {
    "data scientist": [
      "python",
      "statistics",
      "machine learning",
      "sql",
      "data visualization",
    ],
    "software engineer": ["javascript", "python", "java", "git", "algorithms"],
    "web developer": ["html", "css", "javascript", "react", "node.js"],
    "data analyst": ["excel", "sql", "python", "tableau", "statistics"],
    "machine learning engineer": [
      "python",
      "machine learning",
      "deep learning",
      "tensorflow",
      "pytorch",
    ],
    "frontend developer": ["html", "css", "javascript", "react", "vue.js"],
    "backend developer": ["python", "node.js", "java", "sql", "api design"],
    "full stack developer": [
      "html",
      "css",
      "javascript",
      "python",
      "node.js",
      "sql",
    ],
    "devops engineer": ["linux", "docker", "kubernetes", "aws", "ci/cd"],
    "ui/ux designer": [
      "figma",
      "adobe xd",
      "sketch",
      "user research",
      "prototyping",
    ],
  };

  const normalizedCareer = career.toLowerCase();
  return (
    careerSkillMap[normalizedCareer] || [
      "programming",
      "problem solving",
      "communication",
    ]
  );
}

module.exports = router;
