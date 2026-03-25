const express = require("express");
const fs = require("fs");
const path = require("path");
 
const app = express();
const PORT = process.env.PORT || 3000;

const DATA_FILE = path.join(__dirname, "courses.json");
const VALID_STATUSES = ["Not Started", "In Progress", "Completed"];

if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({}, null, 2), "utf-8");
}

app.use(express.json()); // Parse incoming JSON request bodies

function readCourses() {
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(raw); // Parse the JSON string into a JavaScript array
}
 
/**
 * Writes the courses array back to the JSON file.
 * Uses pretty-printing (2-space indent) so the file stays human-readable.
 */
function writeCourses(courses) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(courses, null, 2), "utf-8");
}
 
/**
 * Generates a simple unique ID based on the current timestamp.
 * Good enough for a local JSON-file store — no library needed.
 */
function generateId() {
  return Date.now().toString();
}

app.post("/api/courses", (req, res) => {
    const {name, description, targetDate, status} = req.body;
    // ── Validation ──────────────────────────────────────────────────────────────
  const errors = [];
 
  if (!name || name.trim() === "") {
    errors.push("'name' is required");
  }
  if (!description || description.trim() === "") {
    errors.push("'description' is required");
  }
  if (!targetDate) {
    errors.push("'targetDate' is required (format: YYYY-MM-DD)");
  } else if (isNaN(Date.parse(targetDate))) {
    errors.push("'targetDate' must be a valid date (format: YYYY-MM-DD)");
  }
  if (status && !VALID_STATUSES.includes(status)) {
    errors.push(`'status' must be one of: ${VALID_STATUSES.join(", ")}`);
  }
 
  if (errors.length > 0) {
    return res.status(400).json({ error: "Validation failed", details: errors });
  }
 
  // ── Build & save new course ─────────────────────────────────────────────────
  const newCourse = {
    id: generateId(),
    name: name.trim(),
    description: description.trim(),
    target_date: targetDate,   // if you prefer snake_case
    status: status || "Not Started",
    created_at: new Date().toISOString(),
  };
  const courses = readCourses();
  courses.push(newCourse);
  writeCourses(courses);
 
  // 201 Created is the correct status code when a new resource is created
  res.status(201).json(newCourse);
  });

app.get("/api/courses", (req, res) => {
  let courses = readCourses();
  res.json({
    total: courses.length,
    courses,
  });
});

// ── GET /courses/:id ──────────────────────────────────────────────────────────
// Returns a single course by its ID
app.get("/api/courses/:id", (req, res) => {
    const courses = readCourses();
    const course = courses.find((c) => c.id === req.params.id);
   
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
   
    res.json(course);
  });

// ── PUT /courses/:id ──────────────────────────────────────────────────────────
// Replaces an entire course record (full update)
// All fields must be supplied (name, description, targetDate, status)
app.put("/courses/:id", (req, res) => {
    const courses = readCourses();
    const index = courses.findIndex((c) => c.id === req.params.id);
   
    if (index === -1) {
      return res.status(404).json({ error: "Course not found" });
    }
   
    const { name, description, targetDate, status } = req.body;
   
    // ── Validation ──────────────────────────────────────────────────────────────
    const errors = [];
   
    if (!name || name.trim() === "") errors.push("'name' is required");
    if (!description || description.trim() === "")
      errors.push("'description' is required");
    if (!targetDate) {
      errors.push("'targetDate' is required");
    } else if (isNaN(Date.parse(targetDate))) {
      errors.push("'targetDate' must be a valid date (YYYY-MM-DD)");
    }
    if (!status) {
      errors.push("'status' is required");
    } else if (!VALID_STATUSES.includes(status)) {
      errors.push(`'status' must be one of: ${VALID_STATUSES.join(", ")}`);
    }
   
    if (errors.length > 0) {
      return res.status(400).json({ error: "Validation failed", details: errors });
    }
   
    // Preserve the original id and createdAt, update everything else
    courses[index] = {
      ...courses[index],
      name: name.trim(),
      description: description.trim(),
      targetDate,
      status,
      updatedAt: new Date().toISOString(),
    };
   
    writeCourses(courses);
    res.json(courses[index]);
  });

// ── DELETE /courses/:id ───────────────────────────────────────────────────────
// Permanently removes a course by ID
app.delete("/courses/:id", (req, res) => {
    const courses = readCourses();
    const index = courses.findIndex((c) => c.id === req.params.id);
   
    if (index === -1) {
      return res.status(404).json({ error: "Course not found" });
    }
   
    const deleted = courses.splice(index, 1)[0]; // Remove 1 item at index
    writeCourses(courses);
   
    res.json({ message: "Course deleted successfully", course: deleted });
  });

  app.get("/stats", (req, res) => {
    const courses = readCourses();
   
    // Count courses in each status bucket
    const stats = {
      total: courses.length,
      notStarted: courses.filter((c) => c.status === "Not Started").length,
      inProgress: courses.filter((c) => c.status === "In Progress").length,
      completed: courses.filter((c) => c.status === "Completed").length,
    };
   
    // Calculate completion percentage (avoid dividing by zero)
    stats.completionRate =
      stats.total > 0
        ? `${Math.round((stats.completed / stats.total) * 100)}%`
        : "0%";
   
    res.json(stats);
  });

  // ── GET /api/courses/search?q=term ────────────────────────────────────────────
// Searches courses by name or description
// Example: /api/courses/search?q=python
app.get("/courses/search", (req, res) => {
    const { q } = req.query;
  
    if (!q || q.trim() === "") {
      return res.status(400).json({ error: "Search term 'q' is required" });
    }
  
    const courses = readCourses();
    const term = q.toLowerCase().trim();
  
    const results = courses.filter(
      (c) =>
        c.name.toLowerCase().includes(term) ||
        c.description.toLowerCase().includes(term)
    );
  
    res.json({
      query: q,
      total: results.length,
      courses: results,
    });
  });

app.listen(PORT, () => {
    console.log(`
    ╔══════════════════════════════════════╗
    ║        CodeCraftHub is live!         ║
    ╚══════════════════════════════════════╝
    → Local:  http://localhost:${PORT}
    → Data:   ${DATA_FILE}
   
    Available endpoints:
      GET    /courses            — list all courses
      GET    /courses?status=... — filter by status
      GET    /courses/:id        — get one course
      POST   /courses            — add a new course
      PUT    /courses/:id        — replace a course
      PATCH  /courses/:id        — update course fields
      DELETE /courses/:id        — remove a course
      GET    /stats              — view learning progress
    `);
  });