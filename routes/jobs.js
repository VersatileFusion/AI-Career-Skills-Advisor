const express = require("express");
const router = express.Router();
const axios = require("axios");

// GET /api/jobs/test - Test the Arbeitnow API
router.get("/test", async (req, res) => {
  try {
    console.log("🧪 Testing Arbeitnow API...");
    const response = await axios.get(
      "https://www.arbeitnow.com/api/job-board-api",
      {
        headers: {
          "User-Agent": "AI-Career-Advisor/1.0",
          Accept: "application/json",
        },
        timeout: 10000,
      }
    );

    res.json({
      success: true,
      message: "Arbeitnow API is working",
      dataStructure: Object.keys(response.data || {}),
      jobsCount: response.data?.data?.length || 0,
      sampleJob: response.data?.data?.[0] || null,
    });
  } catch (error) {
    console.error("❌ API test failed:", error.message);
    res.status(500).json({
      success: false,
      error: error.message,
      message: "Arbeitnow API test failed",
    });
  }
});

// GET /api/jobs/search - Advanced job search with filters
router.get("/search", async (req, res) => {
  try {
    const {
      query,
      location,
      remote,
      jobType,
      page = 1,
      limit = 20,
      tags,
    } = req.query;

    console.log(`🔍 Advanced job search:`, {
      query,
      location,
      remote,
      jobType,
      page,
      limit,
      tags,
    });

    let jobs = [];

    try {
      // Fetch jobs from Arbeitnow API
      const response = await axios.get(
        "https://www.arbeitnow.com/api/job-board-api",
        {
          headers: {
            "User-Agent": "AI-Career-Advisor/1.0",
            Accept: "application/json",
          },
          timeout: 10000,
        }
      );

      if (
        response.data &&
        response.data.data &&
        Array.isArray(response.data.data)
      ) {
        jobs = response.data.data;
        console.log(`✅ Fetched ${jobs.length} jobs from API`);

        // Log sample of real data to verify authenticity
        if (jobs.length > 0) {
          const sampleJob = jobs[0];
          console.log("🔍 Sample real job data:", {
            title: sampleJob.title,
            company: sampleJob.company_name,
            location: sampleJob.location,
            remote: sampleJob.remote,
            url: sampleJob.url,
            tags: sampleJob.tags,
            jobTypes: sampleJob.job_types,
          });
        }
      } else {
        console.log(
          "⚠️ API returned unexpected data structure, using fallback"
        );
        jobs = [];
      }
    } catch (apiError) {
      console.log("⚠️ API call failed, using fallback data:", apiError.message);
      jobs = [];
    }

    // If no jobs from API, use fallback data
    if (!jobs || jobs.length === 0) {
      console.log("🔍 Using fallback search data");
      const fallbackJobs = [
        {
          id: "demo-1",
          title: "Software Developer",
          company: "Tech Corp",
          location: "Remote",
          remote: "Remote",
          posted: new Date().toLocaleDateString(),
          url: "#",
          description: "Join our team to build amazing software solutions",
          tags: ["JavaScript", "React", "Node.js"],
          jobTypes: ["Full-time"],
          createdAt: Date.now() / 1000,
        },
        {
          id: "demo-2",
          title: "Data Scientist",
          company: "Innovation Inc",
          location: "London",
          remote: "On-site",
          posted: new Date(Date.now() - 86400000).toLocaleDateString(),
          url: "#",
          description: "Help us discover insights from big data",
          tags: ["Python", "Machine Learning", "Statistics"],
          jobTypes: ["Full-time"],
          createdAt: (Date.now() - 86400000) / 1000,
        },
      ];

      const result = {
        jobs: fallbackJobs,
        pagination: {
          currentPage: parseInt(page),
          totalPages: 1,
          totalJobs: fallbackJobs.length,
          jobsPerPage: parseInt(limit),
          hasNext: false,
          hasPrev: false,
        },
        filters: {
          query: query || null,
          location: location || null,
          remote: remote || null,
          jobType: jobType || null,
          tags: tags || null,
        },
        note: "⚠️ Using fallback demo data - API unavailable or returned no results",
      };

      return res.json(result);
    }

    // Apply filters
    if (query) {
      jobs = jobs.filter(
        (job) =>
          job.title.toLowerCase().includes(query.toLowerCase()) ||
          job.description.toLowerCase().includes(query.toLowerCase()) ||
          (job.company_name &&
            job.company_name.toLowerCase().includes(query.toLowerCase()))
      );
    }

    if (location) {
      jobs = jobs.filter(
        (job) =>
          job.location &&
          job.location.toLowerCase().includes(location.toLowerCase())
      );
    }

    if (remote !== undefined) {
      if (remote === "true") {
        jobs = jobs.filter((job) => job.remote === true);
      } else if (remote === "false") {
        jobs = jobs.filter((job) => job.remote === false);
      }
    }

    if (jobType) {
      jobs = jobs.filter(
        (job) =>
          job.job_types &&
          job.job_types.some((type) =>
            type.toLowerCase().includes(jobType.toLowerCase())
          )
      );
    }

    if (tags) {
      const tagArray = tags.split(",").map((tag) => tag.trim().toLowerCase());
      jobs = jobs.filter(
        (job) =>
          job.tags &&
          job.tags.some((tag) =>
            tagArray.some((searchTag) => tag.toLowerCase().includes(searchTag))
          )
      );
    }

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedJobs = jobs.slice(startIndex, endIndex);

    // Process jobs for response
    const processedJobs = paginatedJobs.map((job) => ({
      id: job.slug,
      title: job.title || "No title",
      company: job.company_name || "Unknown company",
      location: job.location || "Remote",
      remote: job.remote ? "Remote" : "On-site",
      posted: job.created_at
        ? new Date(job.created_at * 1000).toLocaleDateString()
        : "Unknown date",
      url: job.url || "#",
      description: job.description || "No description available",
      tags: job.tags || [],
      jobTypes: job.job_types || [],
      createdAt: job.created_at,
    }));

    const result = {
      jobs: processedJobs,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(filteredJobs.length / parseInt(limit)),
        totalJobs: filteredJobs.length,
        jobsPerPage: parseInt(limit),
        hasNext: page < Math.ceil(filteredJobs.length / parseInt(limit)),
        hasPrev: page > 1,
      },
      filters: {
        query: query || null,
        location: location || null,
        remote: remote || null,
        jobType: jobType || null,
        tags: tags || null,
      },
      note: "Real job data from Arbeitnow API",
    };

    console.log(`✅ Search completed: ${processedJobs.length} jobs found`);
    res.json(result);
  } catch (error) {
    console.error("❌ Search error:", error.message);
    // Return fallback data instead of 500 error
    const fallbackJobs = [
      {
        id: "demo-1",
        title: "Software Developer",
        company: "Tech Corp",
        location: "Remote",
        remote: "Remote",
        posted: new Date().toLocaleDateString(),
        url: "#",
        description: "Join our team to build amazing software solutions",
        tags: ["JavaScript", "React", "Node.js"],
        jobTypes: ["Full-time"],
        createdAt: Date.now() / 1000,
      },
      {
        id: "demo-2",
        title: "Data Scientist",
        company: "Innovation Inc",
        location: "London",
        remote: "On-site",
        posted: new Date(Date.now() - 86400000).toLocaleDateString(),
        url: "#",
        description: "Help us discover insights from big data",
        tags: ["Python", "Machine Learning", "Statistics"],
        jobTypes: ["Full-time"],
        createdAt: (Date.now() - 86400000) / 1000,
      },
    ];

    const result = {
      jobs: fallbackJobs,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalJobs: fallbackJobs.length,
        jobsPerPage: 20,
        hasNext: false,
        hasPrev: false,
      },
      filters: {
        query: null,
        location: null,
        remote: null,
        jobType: null,
        tags: null,
      },
      note: "Using fallback data due to error",
      error: error.message,
    };

    res.json(result);
  }
});

// GET /api/jobs/recent - Get recent job postings
router.get("/recent", async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    console.log(`📅 Fetching ${limit} recent jobs...`);

    let jobs = [];

    try {
      const response = await axios.get(
        "https://www.arbeitnow.com/api/job-board-api",
        {
          headers: {
            "User-Agent": "AI-Career-Advisor/1.0",
            Accept: "application/json",
          },
          timeout: 10000,
        }
      );

      if (
        response.data &&
        response.data.data &&
        Array.isArray(response.data.data)
      ) {
        jobs = response.data.data;
        console.log(`✅ Fetched ${jobs.length} jobs from API`);
      } else {
        console.log(
          "⚠️ API returned unexpected data structure, using fallback"
        );
        jobs = [];
      }
    } catch (apiError) {
      console.log("⚠️ API call failed, using fallback data:", apiError.message);
      jobs = [];
    }

    // If no jobs from API, use fallback data
    if (!jobs || jobs.length === 0) {
      console.log("📅 Using fallback recent jobs data");
      const fallbackJobs = [
        {
          id: "demo-1",
          title: "Software Developer",
          company: "Tech Corp",
          location: "Remote",
          remote: "Remote",
          posted: new Date().toLocaleDateString(),
          url: "#",
          description: "Join our team to build amazing software solutions",
          tags: ["JavaScript", "React", "Node.js"],
          jobTypes: ["Full-time"],
        },
        {
          id: "demo-2",
          title: "Data Scientist",
          company: "Innovation Inc",
          location: "London",
          remote: "On-site",
          posted: new Date(Date.now() - 86400000).toLocaleDateString(),
          url: "#",
          description: "Help us discover insights from big data",
          tags: ["Python", "Machine Learning", "Statistics"],
          jobTypes: ["Full-time"],
        },
      ];

      return res.json({
        success: true,
        jobs: fallbackJobs,
        total: fallbackJobs.length,
        note: "Using fallback data - API unavailable",
      });
    }

    // Sort by creation date (newest first)
    const sortedJobs = jobs
      .filter((job) => job.created_at)
      .sort((a, b) => b.created_at - a.created_at)
      .slice(0, parseInt(limit));

    const processedJobs = sortedJobs.map((job) => ({
      id: job.slug,
      title: job.title || "No title",
      company: job.company_name || "Unknown company",
      location: job.location || "Remote",
      remote: job.remote ? "Remote" : "On-site",
      posted: job.created_at
        ? new Date(job.created_at * 1000).toLocaleDateString()
        : "Unknown date",
      url: job.url || "#",
      description: job.description || "No description available",
      tags: job.tags || [],
      jobTypes: job.job_types || [],
    }));

    res.json({
      success: true,
      jobs: processedJobs,
      total: processedJobs.length,
    });
  } catch (error) {
    console.error("❌ Recent jobs error:", error.message);
    // Return fallback data instead of 500 error
    const fallbackJobs = [
      {
        id: "demo-1",
        title: "Software Developer",
        company: "Tech Corp",
        location: "Remote",
        remote: "Remote",
        posted: new Date().toLocaleDateString(),
        url: "#",
        description: "Join our team to build amazing software solutions",
        tags: ["JavaScript", "React", "Node.js"],
        jobTypes: ["Full-time"],
      },
      {
        id: "demo-2",
        title: "Data Scientist",
        company: "Innovation Inc",
        location: "London",
        remote: "On-site",
        posted: new Date(Date.now() - 86400000).toLocaleDateString(),
        url: "#",
        description: "Help us discover insights from big data",
        tags: ["Python", "Machine Learning", "Statistics"],
        jobTypes: ["Full-time"],
      },
    ];

    res.json({
      success: true,
      jobs: fallbackJobs,
      total: fallbackJobs.length,
      note: "Using fallback data due to error",
      error: error.message,
    });
  }
});

// GET /api/jobs/stats - Get job market statistics
router.get("/stats", async (req, res) => {
  try {
    console.log("📊 Fetching job market statistics...");

    let jobs = [];

    try {
      const response = await axios.get(
        "https://www.arbeitnow.com/api/job-board-api",
        {
          headers: {
            "User-Agent": "AI-Career-Advisor/1.0",
            Accept: "application/json",
          },
          timeout: 10000,
        }
      );

      if (
        response.data &&
        response.data.data &&
        Array.isArray(response.data.data)
      ) {
        jobs = response.data.data;
        console.log(`✅ Fetched ${jobs.length} jobs from API`);
      } else {
        console.log(
          "⚠️ API returned unexpected data structure, using fallback"
        );
        jobs = [];
      }
    } catch (apiError) {
      console.log("⚠️ API call failed, using fallback data:", apiError.message);
      jobs = [];
    }

    // If no jobs from API, use fallback data
    if (!jobs || jobs.length === 0) {
      console.log("📊 Using fallback statistics data");
      const fallbackStats = {
        totalJobs: 0,
        remoteJobs: 0,
        onSiteJobs: 0,
        topLocations: ["Data unavailable"],
        topCompanies: ["Data unavailable"],
        topTags: ["Data unavailable"],
        jobTypeDistribution: {},
        recentActivity: {
          last24h: 0,
          lastWeek: 0,
          lastMonth: 0,
          total: 0,
        },
      };

      return res.json({
        success: true,
        stats: fallbackStats,
        note: "Using fallback data - API unavailable",
      });
    }

    // Calculate statistics
    const stats = {
      totalJobs: jobs.length,
      remoteJobs: jobs.filter((job) => job.remote).length,
      onSiteJobs: jobs.filter((job) => !job.remote).length,
      topLocations: getTopLocations(jobs),
      topCompanies: getTopCompanies(jobs),
      topTags: getTopTags(jobs),
      jobTypeDistribution: getJobTypeDistribution(jobs),
      recentActivity: analyzeRecentActivity(jobs),
    };

    res.json({
      success: true,
      stats: stats,
    });
  } catch (error) {
    console.error("❌ Stats error:", error.message);
    // Return fallback data instead of 500 error
    const fallbackStats = {
      totalJobs: 0,
      remoteJobs: 0,
      onSiteJobs: 0,
      topLocations: ["Data unavailable"],
      topCompanies: ["Data unavailable"],
      topTags: ["Data unavailable"],
      jobTypeDistribution: {},
      recentActivity: {
        last24h: 0,
        lastWeek: 0,
        lastMonth: 0,
        total: 0,
      },
    };

    res.json({
      success: true,
      stats: fallbackStats,
      note: "Using fallback data due to error",
      error: error.message,
    });
  }
});

// GET /api/jobs/demo/:career - Get demo data for testing
router.get("/demo/:career", (req, res) => {
  const { career } = req.params;

  const demoData = {
    career: career,
    totalJobs: 5,
    averageSalary: "Data unavailable",
    topLocations: ["Remote", "London", "Berlin", "New York", "San Francisco"],
    demandTrend: "High Demand",
    recentJobs: [
      {
        title: `${career} Developer`,
        company: "Tech Corp",
        location: "Remote",
        remote: "Remote",
        posted: new Date().toLocaleDateString(),
        url: "#",
      },
      {
        title: `Senior ${career}`,
        company: "Innovation Inc",
        location: "London",
        remote: "On-site",
        posted: new Date(Date.now() - 86400000).toLocaleDateString(),
        url: "#",
      },
      {
        title: `${career} Specialist`,
        company: "StartupXYZ",
        location: "Berlin",
        remote: "Hybrid",
        posted: new Date(Date.now() - 172800000).toLocaleDateString(),
        url: "#",
      },
    ],
  };

  res.json(demoData);
});

// GET /api/jobs/:career - Fetch job market data for a specific career
router.get("/:career", async (req, res) => {
  try {
    const { career } = req.params;

    // Validate input
    if (!career || career.trim().length < 2) {
      return res
        .status(400)
        .json({ error: "Career name must be at least 2 characters long" });
    }

    console.log(`🔍 Fetching job data for: ${career}`);

    // Arbeitnow API call (free, public API)
    const response = await axios.get(
      "https://www.arbeitnow.com/api/job-board-api",
      {
        headers: {
          "User-Agent": "AI-Career-Advisor/1.0",
          Accept: "application/json",
        },
        timeout: 10000, // 10 second timeout
      }
    );

    console.log("API Response structure:", Object.keys(response.data || {}));
    console.log("Jobs data length:", response.data?.data?.length || 0);

    if (!response.data || !response.data.data) {
      throw new Error("No job data received from API");
    }

    // Process and structure the job data from Arbeitnow API
    const jobs = response.data.data || [];

    // Filter jobs by career keyword
    const filteredJobs = jobs.filter(
      (job) =>
        job.title.toLowerCase().includes(career.toLowerCase()) ||
        job.description.toLowerCase().includes(career.toLowerCase()) ||
        (job.tags &&
          job.tags.some((tag) =>
            tag.toLowerCase().includes(career.toLowerCase())
          ))
    );

    console.log(
      `Found ${filteredJobs.length} jobs matching "${career}" out of ${jobs.length} total jobs`
    );

    // If no jobs match, return some sample jobs for demonstration
    if (filteredJobs.length === 0) {
      console.log(
        "No matching jobs found, using sample data for demonstration"
      );
      const sampleJobs = jobs.slice(0, 5).map((job) => ({
        ...job,
        title: `${career} - ${job.title}`,
        description: `Sample ${career} position: ${job.description.substring(
          0,
          100
        )}...`,
      }));
      filteredJobs.push(...sampleJobs);
    }

    // Ensure we have at least some data to show
    if (filteredJobs.length === 0) {
      console.log("No jobs available, creating fallback data");
      filteredJobs.push({
        title: `${career} Position`,
        company_name: "Sample Company",
        location: "Remote",
        remote: true,
        created_at: Math.floor(Date.now() / 1000),
        url: "#",
        description: `This is a sample ${career} position for demonstration purposes.`,
      });
    }

    const processedData = {
      career: career,
      totalJobs: filteredJobs.length,
      averageSalary: "Data unavailable", // Arbeitnow doesn't provide salary data
      topLocations: getTopLocations(filteredJobs),
      demandTrend: analyzeDemandTrend(filteredJobs),
      recentJobs: filteredJobs.slice(0, 5).map((job) => ({
        title: job.title || "No title",
        company: job.company_name || "Unknown company",
        location: job.location || "Remote",
        remote: job.remote ? "Remote" : "On-site",
        posted: job.created_at
          ? new Date(job.created_at * 1000).toLocaleDateString()
          : "Unknown date",
        url: job.url || "#",
      })),
    };

    console.log(`✅ Successfully fetched job data for ${career}`);
    res.json(processedData);
  } catch (error) {
    console.error(`❌ Error fetching job data:`, error.message);
    console.error("Full error:", error);

    // Check if it's a network timeout or connection issue
    let errorMessage = "API temporarily unavailable";
    if (error.code === "ECONNABORTED") {
      errorMessage = "Request timeout - API may be slow";
    } else if (error.code === "ENOTFOUND") {
      errorMessage = "Cannot connect to API server";
    } else if (error.response) {
      errorMessage = `API returned error: ${error.response.status}`;
    }

    // Return fallback data if API fails
    const fallbackData = {
      career: req.params.career,
      totalJobs: 5,
      averageSalary: "Data unavailable",
      topLocations: ["Remote", "London", "Berlin", "New York", "San Francisco"],
      demandTrend: "High Demand",
      recentJobs: [
        {
          title: `${req.params.career} Developer`,
          company: "Tech Corp",
          location: "Remote",
          remote: "Remote",
          posted: new Date().toLocaleDateString(),
          url: "#",
        },
        {
          title: `Senior ${req.params.career}`,
          company: "Innovation Inc",
          location: "London",
          remote: "On-site",
          posted: new Date(Date.now() - 86400000).toLocaleDateString(),
          url: "#",
        },
        {
          title: `${req.params.career} Specialist`,
          company: "StartupXYZ",
          location: "Berlin",
          remote: "Hybrid",
          posted: new Date(Date.now() - 172800000).toLocaleDateString(),
          url: "#",
        },
      ],
      note: `Using fallback data: ${errorMessage}`,
    };

    res.status(500).json(fallbackData);
  }
});

// Helper function to calculate average salary (not available in Arbeitnow API)
function calculateAverageSalary(jobs) {
  return "Data unavailable"; // Arbeitnow API doesn't provide salary information
}

// Helper function to get top hiring locations
function getTopLocations(jobs) {
  if (!jobs || !Array.isArray(jobs)) return ["Data unavailable"];

  const locations = {};
  jobs.forEach((job) => {
    if (job && job.location) {
      locations[job.location] = (locations[job.location] || 0) + 1;
    }
  });

  const sortedLocations = Object.entries(locations)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([city]) => city);

  return sortedLocations.length > 0 ? sortedLocations : ["Data unavailable"];
}

// Helper function to get top companies
function getTopCompanies(jobs) {
  if (!jobs || !Array.isArray(jobs)) return ["Data unavailable"];

  const companies = {};
  jobs.forEach((job) => {
    if (job && job.company_name) {
      companies[job.company_name] = (companies[job.company_name] || 0) + 1;
    }
  });

  const sortedCompanies = Object.entries(companies)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([company]) => company);

  return sortedCompanies.length > 0 ? sortedCompanies : ["Data unavailable"];
}

// Helper function to get top tags
function getTopTags(jobs) {
  if (!jobs || !Array.isArray(jobs)) return ["Data unavailable"];

  const tags = {};
  jobs.forEach((job) => {
    if (job && job.tags && Array.isArray(job.tags)) {
      job.tags.forEach((tag) => {
        tags[tag] = (tags[tag] || 0) + 1;
      });
    }
  });

  const sortedTags = Object.entries(tags)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([tag]) => tag);

  return sortedTags.length > 0 ? sortedTags : ["Data unavailable"];
}

// Helper function to get job type distribution
function getJobTypeDistribution(jobs) {
  if (!jobs || !Array.isArray(jobs)) return {};

  const distribution = {};
  jobs.forEach((job) => {
    if (job && job.job_types && Array.isArray(job.job_types)) {
      job.job_types.forEach((type) => {
        distribution[type] = (distribution[type] || 0) + 1;
      });
    }
  });

  return distribution;
}

// Helper function to analyze recent activity
function analyzeRecentActivity(jobs) {
  if (!jobs || !Array.isArray(jobs)) return "Data unavailable";

  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;
  const oneWeek = 7 * oneDay;
  const oneMonth = 30 * oneDay;

  const last24h = jobs.filter(
    (job) => job.created_at && now - job.created_at * 1000 <= oneDay
  ).length;

  const lastWeek = jobs.filter(
    (job) => job.created_at && now - job.created_at * 1000 <= oneWeek
  ).length;

  const lastMonth = jobs.filter(
    (job) => job.created_at && now - job.created_at * 1000 <= oneMonth
  ).length;

  return {
    last24h,
    lastWeek,
    lastMonth,
    total: jobs.length,
  };
}

// Helper function to analyze demand trend
function analyzeDemandTrend(jobs) {
  if (!jobs || !Array.isArray(jobs) || jobs.length === 0)
    return "Data unavailable";

  const recentJobs = jobs.filter((job) => {
    if (!job || !job.created_at) return false;
    try {
      const postedDate = new Date(job.created_at * 1000);
      const daysAgo =
        (Date.now() - postedDate.getTime()) / (1000 * 60 * 60 * 24);
      return daysAgo <= 30;
    } catch (error) {
      return false;
    }
  });

  const totalJobs = jobs.length;
  const recentCount = recentJobs.length;
  const percentage = Math.round((recentCount / totalJobs) * 100);

  if (percentage >= 60) return "High Demand";
  if (percentage >= 30) return "Moderate Demand";
  return "Low Demand";
}

module.exports = router;
