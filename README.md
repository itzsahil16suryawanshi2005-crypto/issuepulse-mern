IssuePulse — Lightweight Bug & Incident Triage Tracker (MERN)

IssuePulse is a full-stack bug and incident triage application built with MongoDB, Express.js, React (Vite), and Node.js. It solves the everyday problem of tracking, prioritizing, and resolving engineering bugs and security incidents without the overhead of bloated enterprise ticketing systems.

Core Features

Full CRUD Issue Lifecycle: Create, view, edit, and delete issues with inline confirmation and real-time UI updates.

Live KPI Dashboard (MongoDB Aggregation): Displays Total, Open, In Progress, Resolved, and Active Critical issue counts computed in a single MongoDB $facet aggregation pipeline (GET /api/issues/stats).

Server-Side Filtering & Debounced Search: Filter by Status, Priority, and Category, or search across title, description, and reporter (300ms debounced regex search with metacharacter escaping).

Inline Status Triage: Update an issue's status (Open → In Progress → Resolved) directly from its card with immediate metric recalculation.

End-to-End Validation & Error Handling: Both client-side and Mongoose schema validation, plus centralized Express error middleware handling 400 (ValidationError, CastError, malformed JSON), 404, and 500 responses consistently.

Automated API Smoke Test Suite: Zero-dependency Node.js test runner (server/tests/api-test.mjs) verifying all CRUD routes, aggregation stats, and error edge cases.

Technologies Used

Layer

Technologies

Frontend

React 19, Vite, Axios, Lucide React, Responsive CSS3

Backend

Node.js, Express.js, CORS, Dotenv

Database

MongoDB Atlas, Mongoose ODM (Schemas, Validation, Compound Indexes, $facet Aggregation)

Testing & Tooling

Node assert/strict + Fetch API (api-test.mjs), Nodemon, ESLint, Git

AI Development Tool

Code0 (frigga.code0) VS Code Extension

Application Architecture

+-------------------------------------------------------------------+
|                     React Frontend (Vite :5173)                   |
|  App.jsx  -->  StatsBar | FilterBar | IssueForm | IssueCard       |
|                     |                                             |
|             services/api.js (Axios + Error Extractor)             |
+---------------------------------+---------------------------------+
                                  | HTTP / JSON (REST API)
                                  v
+-------------------------------------------------------------------+
|                  Node.js + Express API (:5000)                    |
|  server.js --> routes/issueRoutes.js --> controllers/issue...js   |
|                     |                                             |
|         middleware/errorMiddleware.js (400 / 404 / 500)           |
+---------------------------------+---------------------------------+
                                  | Mongoose ODM
                                  v
+-------------------------------------------------------------------+
|                  MongoDB Atlas (issuepulse DB)                    |
|  Collection: issues  (Compound Index: status, priority, createdAt)|
+-------------------------------------------------------------------+

Project Structure

issuepulse-mern/
├── server/
│   ├── config/db.js                  # MongoDB Atlas connection handler
│   ├── controllers/issueController.js # CRUD, filtering & $facet stats aggregation
│   ├── middleware/errorMiddleware.js  # Centralized 400/404/500 error handling
│   ├── models/Issue.js               # Mongoose schema, enums & indexes
│   ├── routes/issueRoutes.js         # REST route definitions
│   ├── tests/api-test.mjs            # 8-case automated API smoke test suite
│   ├── .env.example                  # Environment variable template
│   └── server.js                     # Express app entry point
├── client/
│   ├── src/
│   │   ├── components/               # StatsBar, FilterBar, IssueForm, IssueCard
│   │   ├── services/api.js           # Axios client & error parser
│   │   ├── App.jsx                   # Main state & dashboard orchestration
│   │   └── App.css                   # Responsive styling
│   └── package.json
├── docs/screenshots/                 # Application & test evidence screenshots
├── .gitignore
└── README.md

API Reference

Method

Endpoint

Description

GET

/api/health

Service health check

GET

/api/issues

List issues (supports ?status=, ?priority=, ?category=, ?search=)

GET

/api/issues/stats

Aggregated KPI counts (total, open, inProgress, resolved, critical)

GET

/api/issues/:id

Fetch a single issue by MongoDB ObjectId

POST

/api/issues

Create a new validated issue (201 Created)

PUT

/api/issues/:id

Update issue fields or status with schema validators enabled

DELETE

/api/issues/:id

Delete an issue by ID

Setup & Installation

Prerequisites

Node.js v18+ and npm

A MongoDB Atlas free M0 cluster (or a local MongoDB instance)

1. Clone the Repository

git clone https://github.com/itzsahil16suryawanshi2005-crypto/issuepulse-mern.git
cd issuepulse-mern

2. Configure & Install Backend

cd server
npm install

Create a server/.env file based on server/.env.example:

PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/issuepulse?retryWrites=true&w=majority

3. Install Frontend

cd ../client
npm install

Running the Application

Open two terminals from the project root:

Terminal 1 — Start the Backend API (http://localhost:5000)

cd server
npm run dev

Terminal 2 — Start the React Frontend (http://localhost:5173)

cd client
npm run dev

Running Automated API Tests

With the backend server running, execute the smoke test suite from server/:

cd server
npm test

Screenshots & Demonstration


Dashboard & Live KPIs

Create / Edit & Validation





Filtering & Search

Automated API Smoke Tests (8/8 Passing)





AI Development Experience (Code0 VS Code Extension)

During development, I used the Code0 (frigga.code0) VS Code extension to assist with schema design, aggregation logic, React component refactoring, and error-handling verification. Because I used Code0 with a rate-limited OpenRouter free tier, I scoped prompts to single target files to keep context focused and independently verified every suggestion against live MongoDB and browser behavior.

1. Mongoose Schema Validation & Indexing (server/models/Issue.js)

How Code0 Helped: Reviewed the initial Issue schema and recommended strict enum error messages, field length bounds (minlength/maxlength), and a compound index ({ status: 1, priority: 1, createdAt: -1 }) to optimize filtered list queries.

Independent Verification: Tested invalid enum values and short titles via POST /api/issues and verified HTTP 400 responses with field-specific error arrays in api-test.mjs.

Outcome: Finalized a self-validating schema that prevents malformed documents from entering MongoDB Atlas.

2. Single-Query KPI Aggregation (server/controllers/issueController.js)

How Code0 Helped: Assisted in structuring getIssueStats using MongoDB's $facet pipeline so total counts, per-status counts, and active critical counts are computed in one database round-trip rather than multiple countDocuments() calls.

Independent Verification: Created issues across all statuses and priorities, called GET /api/issues/stats, and cross-checked the returned JSON counts against MongoDB Atlas.

Outcome: Reduced dashboard stats overhead to a single aggregation query and verified /stats is mounted before /:id in issueRoutes.js.

3. React Form Validation & Duplicate-Submit Prevention (client/src/components/IssueForm.jsx)

How Code0 Helped: Helped refactor form submission state so client-side checks, backend validation arrays, and a submitting lock work together cleanly in both Create and Edit modes.

Independent Verification: Manually tested empty submissions, 2-character titles, and rapid double-clicks on the submit button in Chrome DevTools Network tab.

Outcome: Eliminated duplicate POST requests and surfaced clear inline validation feedback to users.

4. Error Middleware & Edge-Case Test Coverage (server/middleware/errorMiddleware.js, server/tests/api-test.mjs)

How Code0 Helped: Audited centralized error handling to ensure Mongoose CastError (invalid ObjectId) and ValidationError consistently return HTTP 400 instead of 500, and suggested adding a malformed ObjectId test case.

Independent Verification: Executed npm test in server/ and confirmed all 8 automated assertions pass (GET /health, invalid POST, valid POST, filtered GET, GET /stats, PUT, malformed ID 400, and DELETE + 404 check).

Outcome: Confirmed predictable, JSON-formatted error responses across all API failure paths.

Testing Summary & Known Limitations

Verified Workflows

Full CRUD cycle persisted in MongoDB Atlas (POST, GET, PUT, DELETE).

Live KPI updates via /api/issues/stats after create, inline status change, and delete.

Multi-filter + debounced search queries and graceful error banners when the backend is unreachable.

8/8 passing automated API smoke tests (server/tests/api-test.mjs).

Known Limitations

No User Authentication / RBAC: Reporter names are entered manually; JWT authentication and role-based permissions were intentionally scoped out to keep the MVP focused on core triage workflows.

No Pagination: GET /api/issues currently returns all matching documents; cursor or page-based pagination would be the next step for datasets exceeding a few hundred issues.

Single-Workspace Deployment: Designed for local/single-team use without real-time WebSocket push updates across concurrent browser tabs.
