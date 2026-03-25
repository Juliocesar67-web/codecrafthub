# CodeCraftHub 🚀

> A simple REST API to track your personal learning goals and courses.

---

## Project Overview

**CodeCraftHub** is a lightweight Learning Management System (LMS) built for developers who want to keep track of courses and learning goals. Built with **Node.js** and **Express**, it provides a clean REST API for managing your learning journey — no database required.

---

## Features

- ✅ Full **CRUD operations** for course management (Create, Read, Update, Delete)
- 💾 **JSON file-based storage** — no database setup needed
- 🔗 **RESTful API** design following standard HTTP conventions
- 🛡️ **Proper error handling** for missing fields, invalid values, and file errors
- 🆔 **Auto-generated IDs and timestamps** for every course
- 📋 **Status tracking** — `Not Started`, `In Progress`, or `Completed`

---

## Installation

### Prerequisites

- [Node.js](https://nodejs.org/) v14 or higher
- npm (comes bundled with Node.js)

### Steps

1. **Clone or download the project:**

   ```bash
   git clone https://github.com/your-username/codecrafthub.git
   cd codecrafthub
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

> 💡 This will install **Express** and all other required packages listed in `package.json`.

---

## How to Run the Application

Start the Express server with:

```bash
npm start
```

You should see:

```
✅ Server is running at http://localhost:5000
📚 Courses API ready at http://localhost:5000/api/courses
💾 Data stored in: /your/path/courses.json
```

The API is now live at **`http://localhost:5000`**.

> 💡 `courses.json` is created **automatically** the first time you make a request — no manual setup needed.

---

## API Endpoint Documentation

### Base URL

```
http://localhost:5000
```

### Course Object Structure

| Field         | Type   | Description                                                    |
| ------------- | ------ | -------------------------------------------------------------- |
| `id`          | Number | Auto-generated unique identifier                               |
| `name`        | String | Course name _(required)_                                       |
| `description` | String | Short course description _(required)_                          |
| `target_date` | String | Completion goal in `YYYY-MM-DD` format _(required)_            |
| `status`      | String | One of: `Not Started`, `In Progress`, `Completed` _(required)_ |
| `created_at`  | String | Auto-generated ISO timestamp                                   |

---

### 1. Add a Course

**`POST /api/courses`**

Creates a new course and saves it to `courses.json`.

**Request body:**

```json
{
  "name": "Python Basics",
  "description": "Learn Python fundamentals",
  "target_date": "2025-12-31",
  "status": "Not Started"
}
```

**Example (curl):**

```bash
curl -X POST http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -d '{"name":"Python Basics","description":"Learn Python fundamentals","target_date":"2025-12-31","status":"Not Started"}'
```

**Success response `201 Created`:**

```json
{
  "id": 1,
  "name": "Python Basics",
  "description": "Learn Python fundamentals",
  "target_date": "2025-12-31",
  "status": "Not Started",
  "created_at": "2025-06-01T10:30:00.000Z"
}
```

---

### 2. Get All Courses

**`GET /api/courses`**

Returns an array of all stored courses.

**Example (curl):**

```bash
curl http://localhost:5000/api/courses
```

**Success response `200 OK`:**

```json
[
  {
    "id": 1,
    "name": "Python Basics",
    "description": "Learn Python fundamentals",
    "target_date": "2025-12-31",
    "status": "Not Started",
    "created_at": "2025-06-01T10:30:00.000Z"
  }
]
```

---

### 3. Get a Specific Course

**`GET /api/courses/:id`**

Returns a single course by its ID.

**Example (curl):**

```bash
curl http://localhost:5000/api/courses/1
```

**Success response `200 OK`:**

```json
{
  "id": 1,
  "name": "Python Basics",
  "description": "Learn Python fundamentals",
  "target_date": "2025-12-31",
  "status": "Not Started",
  "created_at": "2025-06-01T10:30:00.000Z"
}
```

**Error response `404 Not Found`:**

```json
{
  "error": "Course with ID 99 not found."
}
```

---

### 4. Update a Course

**`PUT /api/courses/:id`**

Updates all fields of an existing course. All fields are required in the request body.

**Request body:**

```json
{
  "name": "Python Basics",
  "description": "Learn Python fundamentals",
  "target_date": "2025-12-31",
  "status": "In Progress"
}
```

**Example (curl):**

```bash
curl -X PUT http://localhost:5000/api/courses/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Python Basics","description":"Learn Python fundamentals","target_date":"2025-12-31","status":"In Progress"}'
```

**Success response `200 OK`:**

```json
{
  "id": 1,
  "name": "Python Basics",
  "description": "Learn Python fundamentals",
  "target_date": "2025-12-31",
  "status": "In Progress",
  "created_at": "2025-06-01T10:30:00.000Z"
}
```

---

### 5. Delete a Course

**`DELETE /api/courses/:id`**

Permanently removes a course from storage.

**Example (curl):**

```bash
curl -X DELETE http://localhost:5000/api/courses/1
```

**Success response `200 OK`:**

```json
{
  "message": "Course \"Python Basics\" deleted successfully.",
  "deleted": {
    "id": 1,
    "name": "Python Basics",
    "description": "Learn Python fundamentals",
    "target_date": "2025-12-31",
    "status": "In Progress",
    "created_at": "2025-06-01T10:30:00.000Z"
  }
}
```

---

### HTTP Status Code Reference

| Code | Meaning                              |
| ---- | ------------------------------------ |
| 200  | OK — request succeeded               |
| 201  | Created — new resource created       |
| 400  | Bad Request — validation failed      |
| 404  | Not Found — course doesn't exist     |
| 500  | Internal Server Error — server fault |

---

## Project Structure

```
codecrafthub/
├── app.js           # Main Express application & all API routes
├── courses.json     # JSON data storage (auto-created on first request)
├── package.json     # Project metadata and dependencies
└── README.md        # You are here
```

---

## Troubleshooting

### ❌ `Cannot find module 'express'`

Express is not installed. Run:

```bash
npm install
```

---

### ❌ `Error: listen EADDRINUSE: address already in use :::5000`

Port 5000 is occupied by another process. You have two options:

- **Option A** — Find and stop the process using port 5000:

  ```bash
  # macOS/Linux
  lsof -i :5000
  kill -9 <PID>

  # Windows
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  ```

- **Option B** — Change the port in `app.js`:
  ```js
  const PORT = 3000; // or any available port
  ```

---

### ❌ `SyntaxError: Unexpected token in JSON`

The `courses.json` file has been corrupted. Delete it and restart the server — it will be recreated automatically:

```bash
rm courses.json
npm start
```

---

### ❌ `400 Bad Request` on POST or PUT

All four fields are required: `name`, `description`, `target_date`, and `status`. Also check that:

- `target_date` uses the format `YYYY-MM-DD` (e.g. `2025-12-31`)
- `status` is exactly one of: `Not Started`, `In Progress`, `Completed`

---

## License

Licensed under the [Apache 2.0 License](https://www.apache.org/licenses/LICENSE-2.0).

> **Disclaimer:** Responses from your LLM may vary from the examples shown in this documentation.
