// AI Career & Skills Advisor - Frontend JavaScript

// Global variables
let currentCareer = "";
let currentRoadmap = null;

// DOM Elements
const elements = {
  // Navigation
  navLinks: document.querySelectorAll(".nav-link"),

  // Pages
  pages: {
    home: document.getElementById("home-page"),
    "career-explorer": document.getElementById("career-explorer-page"),
    "my-roadmap": document.getElementById("my-roadmap-page"),
    about: document.getElementById("about-page"),
    "job-search": document.getElementById("job-search-page"),
  },

  // Search elements
  careerSearch: document.getElementById("career-search"),
  searchBtn: document.getElementById("search-btn"),
  explorerSearch: document.getElementById("explorer-search"),
  explorerSearchBtn: document.getElementById("explorer-search-btn"),

  // Results elements
  loadingState: document.getElementById("loading-state"),
  resultsSection: document.getElementById("results-section"),

  // Job market stats
  totalJobs: document.getElementById("total-jobs"),
  avgSalary: document.getElementById("avg-salary"),
  demandTrend: document.getElementById("demand-trend"),
  topLocation: document.getElementById("top-location"),

  // Skills and courses
  skillsList: document.getElementById("skills-list"),
  coursesList: document.getElementById("courses-list"),

  // Roadmap
  roadmapContent: document.getElementById("roadmap-content"),
  saveRoadmapBtn: document.getElementById("save-roadmap-btn"),

  // Saved roadmaps
  savedRoadmaps: document.getElementById("saved-roadmaps"),
};

// Initialize the application
document.addEventListener("DOMContentLoaded", function () {
  initializeApp();
});

// Initialize application
function initializeApp() {
  setupEventListeners();
  loadSavedRoadmaps();
  console.log("🚀 AI Career Advisor initialized successfully!");
}

// Setup event listeners
function setupEventListeners() {
  // Navigation
  elements.navLinks.forEach((link) => {
    link.addEventListener("click", handleNavigation);
  });

  // Search functionality
  elements.searchBtn.addEventListener("click", handleHomeSearch);
  elements.explorerSearchBtn.addEventListener("click", handleExplorerSearch);

  // Enter key support for search inputs
  elements.careerSearch.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleHomeSearch();
  });

  elements.explorerSearch.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleExplorerSearch();
  });

  // Save roadmap button
  elements.saveRoadmapBtn.addEventListener("click", saveRoadmap);

  // Test API button
  const testApiBtn = document.getElementById("test-api-btn");
  if (testApiBtn) {
    testApiBtn.addEventListener("click", testAPI);
  }

  // Demo mode button
  const demoModeBtn = document.getElementById("demo-mode-btn");
  if (demoModeBtn) {
    demoModeBtn.addEventListener("click", enableDemoMode);
  }
}

// Navigation handler
function handleNavigation(e) {
  e.preventDefault();
  const targetPage = e.currentTarget.getAttribute("data-page");

  // Update active navigation
  elements.navLinks.forEach((link) => link.classList.remove("active"));
  e.currentTarget.classList.add("active");

  // Show target page
  showPage(targetPage);
}

// Show specific page
function showPage(pageName) {
  console.log("🔄 Showing page:", pageName);

  // Hide all pages
  Object.values(elements.pages).forEach((page) => {
    if (page) {
      console.log("👻 Hiding page:", page.id, "display:", page.style.display);
      page.style.display = "none";
    }
  });

  // Show target page
  if (elements.pages[pageName]) {
    console.log(
      "✅ Showing target page:",
      pageName,
      "element:",
      elements.pages[pageName].id
    );
    elements.pages[pageName].style.display = "block";
    elements.pages[pageName].classList.add("fade-in");

    // Debug: Check if job results section exists and its state
    const jobResults = document.getElementById("job-results");
    if (jobResults) {
      console.log("🔍 Job results section found:", {
        id: jobResults.id,
        display: jobResults.style.display,
        visibility: jobResults.style.visibility,
        opacity: jobResults.style.opacity,
        height: jobResults.offsetHeight,
        width: jobResults.offsetWidth,
        hidden: jobResults.hidden,
      });
    } else {
      console.log("❌ Job results section not found");
    }
  } else {
    console.log("❌ Target page not found:", pageName);
  }

  // Special handling for specific pages
  if (pageName === "my-roadmap") {
    loadSavedRoadmaps();
  }
}

// Handle home page search
function handleHomeSearch() {
  const career = elements.careerSearch.value.trim();
  if (career) {
    // Navigate to career explorer and search
    showPage("career-explorer");
    elements.explorerSearch.value = career;
    exploreCareer(career);

    // Update navigation
    elements.navLinks.forEach((link) => link.classList.remove("active"));
    document
      .querySelector('[data-page="career-explorer"]')
      .classList.add("active");
  }
}

// Handle explorer search
function handleExplorerSearch() {
  const career = elements.explorerSearch.value.trim();
  if (career) {
    exploreCareer(career);
  }
}

// Explore career function
async function exploreCareer(career) {
  currentCareer = career;

  // Show loading state
  showLoading(true);
  hideResults();

  try {
    console.log(`🔍 Exploring career: ${career}`);

    // Fetch job market data
    const jobData = await fetchJobData(career);

    // Fetch course recommendations
    const courseData = await fetchCourseData(career);

    // Generate AI roadmap
    const roadmapData = await generateRoadmap(career, jobData, courseData);

    // Display results
    displayResults(jobData, courseData, roadmapData);
  } catch (error) {
    console.error("❌ Error exploring career:", error);
    showError("Failed to explore career. Please try again.");
  } finally {
    showLoading(false);
  }
}

// Fetch job market data
async function fetchJobData(career) {
  try {
    const response = await fetch(`/api/jobs/${encodeURIComponent(career)}`);
    const data = await response.json();

    if (response.ok) {
      console.log("✅ Job data fetched successfully");
      return data;
    } else {
      // Even if response is not ok, check if we have fallback data
      if (data && data.totalJobs > 0) {
        console.log("⚠️ Using fallback data from API");
        return data;
      }
      throw new Error(data.error || "Failed to fetch job data");
    }
  } catch (error) {
    console.error("❌ Error fetching job data:", error);
    // Return fallback data
    return {
      career: career,
      totalJobs: 0,
      averageSalary: "Data unavailable",
      topLocations: ["Data unavailable"],
      demandTrend: "Data unavailable",
      recentJobs: [],
    };
  }
}

// Fetch course data
async function fetchCourseData(career) {
  try {
    const response = await fetch(
      `/api/courses/career/${encodeURIComponent(career)}`
    );
    const data = await response.json();

    if (response.ok) {
      console.log("✅ Course data fetched successfully");
      return data;
    } else {
      throw new Error(data.error || "Failed to fetch course data");
    }
  } catch (error) {
    console.error("❌ Error fetching course data:", error);
    // Return fallback data
    return {
      career: career,
      skills: ["programming", "problem solving"],
      totalCourses: 0,
      courses: [],
    };
  }
}

// Generate AI roadmap
async function generateRoadmap(career, jobData, courseData) {
  try {
    const response = await fetch("/api/roadmaps", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        career: career,
        skills: courseData.skills,
        jobMarketData: jobData,
        courseRecommendations: courseData.courses,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      console.log("✅ Roadmap generated successfully");
      currentRoadmap = data.roadmap;
      return data.roadmap;
    } else {
      throw new Error(data.error || "Failed to generate roadmap");
    }
  } catch (error) {
    console.error("❌ Error generating roadmap:", error);
    // Return fallback roadmap
    return {
      career: career,
      skills: courseData.skills || [],
      aiGeneratedPlan: generateFallbackRoadmapText(career),
      jobMarketData: jobData,
      courseRecommendations: courseData.courses || [],
    };
  }
}

// Generate fallback roadmap text
function generateFallbackRoadmapText(career) {
  return `Step 1: Research and understand the ${career} role and responsibilities

Step 2: Assess your current skills and identify knowledge gaps

Step 3: Learn fundamental skills through online courses and tutorials

Step 4: Build practical projects to apply your knowledge

Step 5: Create a portfolio showcasing your work

Step 6: Network with professionals in the field

Step 7: Apply for entry-level positions or internships

Step 8: Continue learning and stay updated with industry trends`;
}

// Display results
function displayResults(jobData, courseData, roadmapData) {
  console.log("🎯 Displaying career exploration results");

  // Check job results section before displaying career results
  const jobResults = document.getElementById("job-results");
  if (jobResults) {
    console.log("🔍 Job results section before career results:", {
      display: jobResults.style.display,
      visibility: jobResults.style.visibility,
      opacity: jobResults.style.opacity,
      height: jobResults.offsetHeight,
      width: jobResults.offsetWidth,
      hidden: jobResults.hidden,
    });

    // Preserve the job results visibility - don't let career exploration hide it
    if (jobResults.style.display === "block") {
      console.log(
        "🛡️ Preserving job results visibility during career exploration"
      );
    }
  }

  // Display job market data
  displayJobMarketData(jobData);

  // Display skills
  displaySkills(courseData.skills);

  // Display courses
  displayCourses(courseData.courses);

  // Display roadmap
  displayRoadmap(roadmapData.aiGeneratedPlan);

  // Show results section
  showResults();

  // Check job results section after displaying career results
  if (jobResults) {
    console.log("🔍 Job results section after career results:", {
      display: jobResults.style.display,
      visibility: jobResults.style.visibility,
      opacity: jobResults.style.opacity,
      height: jobResults.offsetHeight,
      width: jobResults.offsetWidth,
      hidden: jobResults.hidden,
    });

    // Ensure job results remain visible
    if (jobResults.style.display !== "block") {
      console.log(
        "🛡️ Restoring job results visibility after career exploration"
      );
      jobResults.style.display = "block";
      jobResults.style.visibility = "visible";
      jobResults.style.opacity = "1";

      // Restore the visual indicators
      jobResults.style.border = "3px solid red";
      jobResults.style.backgroundColor = "#fff3cd";
      jobResults.style.padding = "20px";
      jobResults.style.margin = "20px 0";
    }
  }
}

// Display job market data
function displayJobMarketData(jobData) {
  elements.totalJobs.textContent = jobData.totalJobs || "0";
  elements.avgSalary.textContent = jobData.averageSalary || "Data unavailable";
  elements.demandTrend.textContent = jobData.demandTrend || "Data unavailable";
  elements.topLocation.textContent =
    jobData.topLocations?.[0] || "Data unavailable";
}

// Display skills
function displaySkills(skills) {
  if (!skills || skills.length === 0) {
    elements.skillsList.innerHTML =
      '<p class="text-muted">No skills data available</p>';
    return;
  }

  const skillsHTML = skills
    .map((skill) => {
      const level =
        typeof skill === "string"
          ? "Intermediate"
          : skill.level || "Intermediate";
      const importance =
        typeof skill === "string"
          ? "Important"
          : skill.importance || "Important";
      const skillName = typeof skill === "string" ? skill : skill.name;

      const levelWidth = getLevelWidth(level);
      const importanceClass = getImportanceClass(importance);

      return `
            <div class="skill-item slide-in">
                <h6>${skillName}</h6>
                <div class="skill-level">
                    <div class="skill-progress" style="width: ${levelWidth}%; background-color: ${getLevelColor(
        level
      )};"></div>
                </div>
                <div class="d-flex justify-content-between align-items-center">
                    <small class="text-muted">Level: ${level}</small>
                    <span class="skill-importance ${importanceClass}">${importance}</span>
                </div>
            </div>
        `;
    })
    .join("");

  elements.skillsList.innerHTML = skillsHTML;
}

// Display courses
function displayCourses(courses) {
  if (!courses || courses.length === 0) {
    elements.coursesList.innerHTML =
      '<p class="text-muted">No courses available</p>';
    return;
  }

  const coursesHTML = courses
    .slice(0, 5)
    .map(
      (course) => `
        <div class="course-item slide-in">
            <h6 class="course-title">${course.title}</h6>
            <p class="course-platform">${course.platform} • ${
        course.instructor
      }</p>
            <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="course-rating">⭐ ${course.rating}</span>
                <span class="course-students">${formatNumber(
                  course.students
                )} students</span>
            </div>
            <div class="d-flex justify-content-between align-items-center">
                <span class="course-price">${course.price}</span>
                <a href="${
                  course.url
                }" target="_blank" class="btn btn-sm btn-outline-primary">
                    <i class="bi bi-external-link me-1"></i>View Course
                </a>
            </div>
        </div>
    `
    )
    .join("");

  elements.coursesList.innerHTML = coursesHTML;
}

// Display roadmap
function displayRoadmap(roadmapText) {
  const steps = roadmapText.split("\n\n").filter((step) => step.trim());

  const roadmapHTML = `
        <div class="roadmap-content">
            ${steps
              .map(
                (step, index) => `
                <div class="roadmap-step slide-in" style="animation-delay: ${
                  index * 0.1
                }s">
                    <p class="mb-0"><strong>${step}</strong></p>
                </div>
            `
              )
              .join("")}
        </div>
    `;

  elements.roadmapContent.innerHTML = roadmapHTML;
}

// Save roadmap
async function saveRoadmap() {
  if (!currentRoadmap) {
    showError("No roadmap to save. Please explore a career first.");
    return;
  }

  try {
    const response = await fetch("/api/roadmaps/save", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(currentRoadmap),
    });

    const data = await response.json();

    if (response.ok) {
      showSuccess("Roadmap saved successfully!");
      loadSavedRoadmaps(); // Refresh saved roadmaps
    } else {
      throw new Error(data.error || "Failed to save roadmap");
    }
  } catch (error) {
    console.error("❌ Error saving roadmap:", error);
    showError("Failed to save roadmap. Please try again.");
  }
}

// Load saved roadmaps
async function loadSavedRoadmaps() {
  try {
    const response = await fetch("/api/roadmaps?userId=demo-user");
    const data = await response.json();

    if (response.ok && data.roadmaps) {
      displaySavedRoadmaps(data.roadmaps);
    }
  } catch (error) {
    console.error("❌ Error loading saved roadmaps:", error);
    elements.savedRoadmaps.innerHTML =
      '<p class="text-muted">Failed to load saved roadmaps</p>';
  }
}

// Display saved roadmaps
function displaySavedRoadmaps(roadmaps) {
  if (!roadmaps || roadmaps.length === 0) {
    elements.savedRoadmaps.innerHTML = `
            <div class="text-center text-muted">
                <i class="bi bi-map" style="font-size: 3rem;"></i>
                <p class="mt-3">No saved roadmaps yet. Explore a career to create your first roadmap!</p>
            </div>
        `;
    return;
  }

  const roadmapsHTML = roadmaps
    .map((roadmap) => {
      const date = new Date(roadmap.dateSaved).toLocaleDateString();
      const preview =
        roadmap.aiGeneratedPlan.split("\n\n")[0] || "No preview available";

      return `
            <div class="saved-roadmap slide-in">
                <div class="roadmap-header">
                    <h5 class="roadmap-career">${roadmap.career}</h5>
                    <span class="roadmap-date">${date}</span>
                </div>
                <p class="roadmap-preview">${preview}</p>
                <div class="roadmap-actions">
                    <button class="btn btn-primary btn-sm" onclick="viewRoadmap('${roadmap._id}')">
                        <i class="bi bi-eye me-1"></i>View
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteRoadmap('${roadmap._id}')">
                        <i class="bi bi-trash me-1"></i>Delete
                    </button>
                </div>
            </div>
        `;
    })
    .join("");

  elements.savedRoadmaps.innerHTML = roadmapsHTML;
}

// View roadmap
async function viewRoadmap(roadmapId) {
  try {
    const response = await fetch(`/api/roadmaps/${roadmapId}`);
    const data = await response.json();

    if (response.ok) {
      currentRoadmap = data.roadmap;
      showPage("career-explorer");
      displayResults(
        data.roadmap.jobMarketData || {},
        {
          skills: data.roadmap.skills,
          courses: data.roadmap.courseRecommendations,
        },
        data.roadmap
      );

      // Update navigation
      elements.navLinks.forEach((link) => link.classList.remove("active"));
      document
        .querySelector('[data-page="career-explorer"]')
        .classList.add("active");
    }
  } catch (error) {
    console.error("❌ Error viewing roadmap:", error);
    showError("Failed to load roadmap");
  }
}

// Delete roadmap
async function deleteRoadmap(roadmapId) {
  if (!confirm("Are you sure you want to delete this roadmap?")) {
    return;
  }

  try {
    const response = await fetch(`/api/roadmaps/${roadmapId}`, {
      method: "DELETE",
    });

    if (response.ok) {
      showSuccess("Roadmap deleted successfully!");
      loadSavedRoadmaps();
    } else {
      throw new Error("Failed to delete roadmap");
    }
  } catch (error) {
    console.error("❌ Error deleting roadmap:", error);
    showSuccess("Failed to delete roadmap");
  }
}

// Utility functions
function showLoading(show) {
  elements.loadingState.style.display = show ? "block" : "none";
}

function showResults() {
  elements.resultsSection.style.display = "block";
  elements.resultsSection.classList.add("fade-in");
}

function hideResults() {
  elements.resultsSection.style.display = "none";
}

function showSuccess(message) {
  showNotification(message, "success");
}

function showError(message) {
  showNotification(message, "danger");
}

function showNotification(message, type) {
  const notification = document.createElement("div");
  notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
  notification.style.cssText =
    "top: 20px; right: 20px; z-index: 9999; min-width: 300px;";
  notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

  document.body.appendChild(notification);

  // Auto-remove after 5 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.remove();
    }
  }, 5000);
}

function getLevelWidth(level) {
  const levels = { Beginner: 25, Intermediate: 50, Advanced: 75, Expert: 100 };
  return levels[level] || 50;
}

function getLevelColor(level) {
  const colors = {
    Beginner: "#28a745",
    Intermediate: "#ffc107",
    Advanced: "#fd7e14",
    Expert: "#dc3545",
  };
  return colors[level] || "#ffc107";
}

function getImportanceClass(importance) {
  const classes = {
    Essential: "importance-essential",
    Important: "importance-important",
    "Nice to Have": "importance-nice",
  };
  return classes[importance] || "importance-important";
}

function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}

// Test API function
async function testAPI() {
  try {
    console.log("🧪 Testing API endpoints...");

    // Test health endpoint
    const healthResponse = await fetch("/health");
    const healthData = await healthResponse.json();
    console.log("Health check:", healthData);

    // Test jobs API
    const jobsResponse = await fetch("/api/jobs/test");
    const jobsData = await jobsResponse.json();
    console.log("Jobs API test:", jobsData);

    // Test demo endpoint
    const demoResponse = await fetch("/api/jobs/demo/data-scientist");
    const demoData = await demoResponse.json();
    console.log("Demo data:", demoData);

    showSuccess("API test completed! Check console for details.");
  } catch (error) {
    console.error("❌ API test failed:", error);
    showError("API test failed: " + error.message);
  }
}

// Enable demo mode
async function enableDemoMode() {
  try {
    const career = elements.careerSearch.value.trim() || "Data Scientist";

    // Navigate to career explorer
    showPage("career-explorer");
    elements.explorerSearch.value = career;

    // Update navigation
    elements.navLinks.forEach((link) => link.classList.remove("active"));
    document
      .querySelector('[data-page="career-explorer"]')
      .classList.add("active");

    // Show loading state
    showLoading(true);
    hideResults();

    // Use demo data
    const jobData = await fetchDemoJobData(career);
    const courseData = await fetchCourseData(career);
    const roadmapData = await generateRoadmap(career, jobData, courseData);

    // Display results
    displayResults(jobData, courseData, roadmapData);

    showLoading(false);
    showSuccess("Demo mode enabled! Using sample data.");
  } catch (error) {
    console.error("❌ Demo mode failed:", error);
    showError("Demo mode failed: " + error.message);
    showLoading(false);
  }
}

// Fetch demo job data
async function fetchDemoJobData(career) {
  try {
    const response = await fetch(
      `/api/jobs/demo/${encodeURIComponent(career)}`
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("❌ Error fetching demo job data:", error);
    throw error;
  }
}

// Export functions for global access
window.viewRoadmap = viewRoadmap;
window.deleteRoadmap = deleteRoadmap;

// ===== JOB SEARCH FUNCTIONALITY =====

// Job search state
let currentJobSearch = {
  page: 1,
  limit: 20,
  filters: {},
};

// Global flag to track if job results are currently displayed
let jobResultsDisplayed = false;

// Hide job results and reset flag
function hideJobResults() {
  const jobResults = document.getElementById("job-results");
  if (jobResults) {
    jobResults.style.display = "none";
    jobResults.style.visibility = "hidden";
    jobResults.style.opacity = "0";
    jobResults.style.border = "";
    jobResults.style.backgroundColor = "";
    jobResults.style.padding = "";
    jobResults.style.margin = "";
  }
  jobResultsDisplayed = false;
  console.log("👻 Job results hidden and flag reset");
}

// Preserve job results visibility
function preserveJobResultsVisibility() {
  const jobResults = document.getElementById("job-results");
  if (jobResults && jobResultsDisplayed) {
    // If job results are supposed to be visible, ensure they stay that way
    if (
      jobResults.style.display !== "block" ||
      jobResults.style.visibility === "hidden"
    ) {
      console.log("🛡️ Restoring job results visibility");
      jobResults.style.display = "block";
      jobResults.style.visibility = "visible";
      jobResults.style.opacity = "1";
    }
  }
}

// Initialize job search functionality
function initializeJobSearch() {
  // Setup job search event listeners
  setupJobSearchEventListeners();

  // Load initial data
  loadJobMarketStats();
  loadRecentJobs();

  // Only perform initial job search if we're not already exploring a career
  if (!currentCareer) {
    setTimeout(() => {
      console.log("🚀 Performing initial job search...");
      performJobSearch("career-explorer");
    }, 1000);
  } else {
    console.log(
      "⚠️ Skipping initial job search - career exploration in progress"
    );
  }

  // Set up periodic visibility check to ensure job results stay visible
  setInterval(preserveJobResultsVisibility, 1000);
}

// Setup job search event listeners
function setupJobSearchEventListeners() {
  // Job search buttons
  const jobSearchBtn = document.getElementById("job-search-btn");
  const standaloneJobSearchBtn = document.getElementById(
    "standalone-job-search-btn"
  );
  const jobStatsBtn = document.getElementById("job-stats-btn");
  const refreshStatsBtn = document.getElementById("refresh-stats-btn");

  if (jobSearchBtn) {
    jobSearchBtn.addEventListener("click", () =>
      performJobSearch("career-explorer")
    );
  }

  if (standaloneJobSearchBtn) {
    standaloneJobSearchBtn.addEventListener("click", () =>
      performJobSearch("standalone")
    );
  }

  if (jobStatsBtn) {
    jobStatsBtn.addEventListener("click", () =>
      performJobSearch("career-explorer")
    );
  }

  if (refreshStatsBtn) {
    refreshStatsBtn.addEventListener("click", loadJobMarketStats);
  }

  // Pagination buttons
  const prevPageBtn = document.getElementById("prev-page-btn");
  const nextPageBtn = document.getElementById("next-page-btn");
  const standalonePrevPageBtn = document.getElementById(
    "standalone-prev-page-btn"
  );
  const standaloneNextPageBtn = document.getElementById(
    "standalone-next-page-btn"
  );

  if (prevPageBtn) {
    prevPageBtn.addEventListener("click", () =>
      changePage("career-explorer", -1)
    );
  }

  if (nextPageBtn) {
    nextPageBtn.addEventListener("click", () =>
      changePage("career-explorer", 1)
    );
  }

  if (standalonePrevPageBtn) {
    standalonePrevPageBtn.addEventListener("click", () =>
      changePage("standalone", -1)
    );
  }

  if (standaloneNextPageBtn) {
    standaloneNextPageBtn.addEventListener("click", () =>
      changePage("standalone", 1)
    );
  }
}

// Perform job search
async function performJobSearch(context = "standalone") {
  try {
    console.log("🚀 Starting job search for context:", context);

    const filters = getJobSearchFilters(context);
    console.log("🔍 Job search filters:", filters);

    // Build query string
    const queryParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) queryParams.append(key, value);
    });
    queryParams.append("page", currentJobSearch.page);
    queryParams.append("limit", currentJobSearch.limit);

    const queryString = queryParams.toString();
    console.log("🔗 Query string:", queryString);

    const response = await fetch(`/api/jobs/search?${queryString}`);
    console.log("📡 API response status:", response.status);

    const data = await response.json();
    console.log("📊 API response data:", data);

    if (response.ok) {
      console.log("✅ Job search successful, displaying results");
      console.log("📊 Data source:", data.note || "No note provided");
      displayJobSearchResults(data, context);
      currentJobSearch.filters = filters;
    } else {
      throw new Error(data.message || "Job search failed");
    }
  } catch (error) {
    console.error("❌ Job search error:", error);
    showError("Job search failed: " + error.message);
  }
}

// Get job search filters from form
function getJobSearchFilters(context) {
  const prefix = context === "standalone" ? "standalone-" : "";
  console.log("🔍 Getting filters for context:", context, "prefix:", prefix);

  const filters = {
    query: document.getElementById(`${prefix}job-query`)?.value?.trim() || "",
    location:
      document.getElementById(`${prefix}job-location`)?.value?.trim() || "",
    remote: document.getElementById(`${prefix}job-remote`)?.value || "",
    jobType: document.getElementById(`${prefix}job-type`)?.value || "",
    tags: document.getElementById(`${prefix}job-tags`)?.value?.trim() || "",
  };

  console.log("📋 Extracted filters:", filters);
  return filters;
}

// Display job search results
function displayJobSearchResults(data, context) {
  console.log("🎯 Displaying job search results:", { data, context });

  const resultsContainer =
    context === "standalone"
      ? document.getElementById("standalone-job-results")
      : document.getElementById("job-results");

  const jobsList =
    context === "standalone"
      ? document.getElementById("standalone-jobs-list")
      : document.getElementById("jobs-list");

  const resultsCount =
    context === "standalone"
      ? document.getElementById("standalone-job-results-count")
      : document.getElementById("job-results-count");

  const pageInfo =
    context === "standalone"
      ? document.getElementById("standalone-page-info")
      : document.getElementById("page-info");

  console.log("🔍 Found elements:", {
    resultsContainer,
    jobsList,
    resultsCount,
    pageInfo,
  });

  if (!resultsContainer || !jobsList || !resultsCount || !pageInfo) {
    console.error("❌ Missing required elements for job display");
    return;
  }

  // Debug element properties
  console.log("🔍 Results container before display:", {
    display: resultsContainer.style.display,
    visibility: resultsContainer.style.visibility,
    opacity: resultsContainer.style.opacity,
    height: resultsContainer.offsetHeight,
    width: resultsContainer.offsetWidth,
    hidden: resultsContainer.hidden,
    className: resultsContainer.className,
  });

  // Show results container
  resultsContainer.style.display = "block";
  resultsContainer.style.visibility = "visible";
  resultsContainer.style.opacity = "1";

  // Add a temporary visible indicator
  resultsContainer.style.border = "3px solid red";
  resultsContainer.style.backgroundColor = "#fff3cd";
  resultsContainer.style.padding = "20px";
  resultsContainer.style.margin = "20px 0";

  // Set global flag to indicate job results are displayed
  jobResultsDisplayed = true;

  console.log("✅ Results container displayed");

  // Debug element properties after display
  console.log("🔍 Results container after display:", {
    display: resultsContainer.style.display,
    visibility: resultsContainer.style.visibility,
    opacity: resultsContainer.style.opacity,
    height: resultsContainer.offsetHeight,
    width: resultsContainer.offsetWidth,
    hidden: resultsContainer.hidden,
  });

  // Update results count
  resultsCount.textContent = `${data.jobs.length} jobs found (${data.pagination.totalJobs} total)`;

  // Add data source indicator
  if (data.note) {
    const dataSourceDiv = document.createElement("div");
    dataSourceDiv.className = "alert alert-info mb-3";
    dataSourceDiv.innerHTML = `<i class="bi bi-info-circle me-2"></i>${data.note}`;
    resultsContainer.insertBefore(dataSourceDiv, resultsContainer.firstChild);
  }

  // Update page info
  pageInfo.textContent = `Page ${data.pagination.currentPage} of ${data.pagination.totalPages}`;

  // Display jobs
  const jobsHTML = data.jobs
    .map(
      (job) => `
        <div class="col-md-6 col-lg-4">
            <div class="card h-100 border-0 shadow-sm job-card">
                <div class="card-body">
                    <h6 class="card-title text-primary">${job.title}</h6>
                    <p class="card-text text-muted mb-2">
                        <i class="bi bi-building me-1"></i>${job.company}
                    </p>
                    <p class="card-text text-muted mb-2">
                        <i class="bi bi-geo-alt me-1"></i>${job.location}
                    </p>
                    <div class="mb-2">
                        <span class="badge bg-${
                          job.remote === "Remote" ? "success" : "secondary"
                        } me-1">
                            ${job.remote}
                        </span>
                        ${job.jobTypes
                          .map(
                            (type) =>
                              `<span class="badge bg-info me-1">${type}</span>`
                          )
                          .join("")}
                    </div>
                    <p class="card-text small text-muted">
                        ${job.description.substring(0, 100)}...
                    </p>
                    <div class="d-flex justify-content-between align-items-center">
                        <small class="text-muted">Posted: ${job.posted}</small>
                        <a href="${
                          job.url
                        }" target="_blank" class="btn btn-sm btn-outline-primary">
                            <i class="bi bi-external-link me-1"></i>Apply
                        </a>
                    </div>
                </div>
            </div>
        </div>
    `
    )
    .join("");

  console.log("📝 Generated jobs HTML:", jobsHTML.substring(0, 200) + "...");
  jobsList.innerHTML = jobsHTML;
  console.log("✅ Jobs HTML inserted into DOM");

  // Debug jobs list after insertion
  console.log("🔍 Jobs list after insertion:", {
    innerHTML: jobsList.innerHTML.substring(0, 200) + "...",
    children: jobsList.children.length,
    height: jobsList.offsetHeight,
    width: jobsList.offsetWidth,
    display: jobsList.style.display,
    visibility: jobsList.style.visibility,
  });

  // Update pagination buttons
  updatePaginationButtons(data.pagination, context);

  // Force a reflow to ensure the display changes take effect
  resultsContainer.offsetHeight;
  jobsList.offsetHeight;

  console.log("🎯 Job display complete. Container should now be visible.");
}

// Update pagination buttons
function updatePaginationButtons(pagination, context) {
  const prevBtn =
    context === "standalone"
      ? document.getElementById("standalone-prev-page-btn")
      : document.getElementById("prev-page-btn");

  const nextBtn =
    context === "standalone"
      ? document.getElementById("standalone-next-page-btn")
      : document.getElementById("next-page-btn");

  if (prevBtn) {
    prevBtn.disabled = !pagination.hasPrev;
  }

  if (nextBtn) {
    nextBtn.disabled = !pagination.hasNext;
  }
}

// Change page
function changePage(context, direction) {
  const newPage = currentJobSearch.page + direction;
  if (newPage < 1) return;

  currentJobSearch.page = newPage;
  performJobSearch(context);
}

// Load job market statistics
async function loadJobMarketStats() {
  try {
    const response = await fetch("/api/jobs/stats");
    const data = await response.json();

    if (response.ok) {
      displayJobMarketStats(data.stats);
    } else {
      throw new Error(data.message || "Failed to load stats");
    }
  } catch (error) {
    console.error("❌ Error loading job market stats:", error);
    showError("Failed to load job market statistics");
  }
}

// Display job market statistics
function displayJobMarketStats(stats) {
  const totalJobsStats = document.getElementById("total-jobs-stats");
  const remoteJobsStats = document.getElementById("remote-jobs-stats");
  const onsiteJobsStats = document.getElementById("onsite-jobs-stats");
  const recentJobsStats = document.getElementById("recent-jobs-stats");

  if (totalJobsStats) totalJobsStats.textContent = stats.totalJobs || "0";
  if (remoteJobsStats) remoteJobsStats.textContent = stats.remoteJobs || "0";
  if (onsiteJobsStats) onsiteJobsStats.textContent = stats.onSiteJobs || "0";
  if (recentJobsStats)
    recentJobsStats.textContent = stats.recentActivity?.last24h || "0";
}

// Load recent jobs
async function loadRecentJobs() {
  try {
    const response = await fetch("/api/jobs/recent?limit=6");
    const data = await response.json();

    if (response.ok) {
      displayRecentJobs(data.jobs);
    } else {
      throw new Error(data.message || "Failed to load recent jobs");
    }
  } catch (error) {
    console.error("❌ Error loading recent jobs:", error);
    showError("Failed to load recent jobs");
  }
}

// Display recent jobs
function displayRecentJobs(jobs) {
  const recentJobsList = document.getElementById("recent-jobs-list");
  if (!recentJobsList) return;

  if (!jobs || jobs.length === 0) {
    recentJobsList.innerHTML =
      '<p class="text-muted text-center">No recent jobs available</p>';
    return;
  }

  const jobsHTML = jobs
    .map(
      (job) => `
        <div class="recent-job-item mb-3 p-3 border rounded">
            <div class="d-flex justify-content-between align-items-start">
                <div>
                    <h6 class="mb-1">${job.title}</h6>
                    <p class="text-muted mb-1 small">
                        <i class="bi bi-building me-1"></i>${job.company}
                    </p>
                    <p class="text-muted mb-1 small">
                        <i class="bi bi-geo-alt me-1"></i>${job.location}
                    </p>
                </div>
                <span class="badge bg-${
                  job.remote === "Remote" ? "success" : "secondary"
                }">
                    ${job.remote}
                </span>
            </div>
            <div class="mt-2">
                <a href="${
                  job.url
                }" target="_blank" class="btn btn-sm btn-outline-primary">
                    <i class="bi bi-external-link me-1"></i>View Job
                </a>
                <small class="text-muted ms-2">Posted: ${job.posted}</small>
            </div>
        </div>
    `
    )
    .join("");

  recentJobsList.innerHTML = jobsHTML;
}

// Initialize job search when DOM is loaded
document.addEventListener("DOMContentLoaded", function () {
  // Initialize job search after main app initialization
  setTimeout(() => {
    initializeJobSearch();
  }, 100);
});
