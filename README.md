# Fundoo Notes Frontend

A responsive **React 19 + Vite** single-page web application for personal note management, asynchronous reminder scheduling with live browser alerts, Redis-backed email OTP recovery workflows, and bulk Excel note imports powered by the companion [Fundoo Notes Backend](https://github.com/Deepanwitha06/Fundoo_Notes_Backend).

> [!IMPORTANT]
> **Repository Branching Layout**
> - `main` contains **only** this `README.md` project documentation.
> - `develop` holds the complete, refactored, production-ready React source code, configuration files, and [MIGRATION_NOTES.md](MIGRATION_NOTES.md) integrated from structured `feature/*` branches.
> - To inspect or run the application locally, check out the `develop` branch after cloning.

---

## A. Project Introduction

**Fundoo Notes Frontend** is the client-side user interface for the Fundoo Notes productivity platform (modeled after Google Keep). It provides an intuitive, real-time workspace where authenticated users can capture notes, pin high-priority items, organize archived and trashed records, filter notes instantaneously, schedule time-based reminders with live countdown badges and browser chimes, verify accounts via Redis email OTPs, and upload Excel spreadsheets for Spring Batch ingestion.

### Why This Project Matters
Modern productivity applications must make complex distributed backend capabilities—such as JWT authentication, RabbitMQ scheduled reminders, Redis ephemeral caches, and Spring Batch bulk processing—feel effortless to everyday users. This frontend bridges Spring Boot microservices with an approachable, clean single-page interface that responds in real time in the browser.

---

## B. Problem Statement

Restful backends alone are accessible only to developers using HTTP clients like Postman or `curl`. Without a dedicated browser interface:
- Non-technical users cannot create, search, pin, archive, or restore notes visually.
- Asynchronous reminders queued through RabbitMQ require a UI to pick local date/time values, display live countdown timers, and play immediate desktop/audio alerts when due.
- Multi-step administrative actions—such as uploading `.xlsx` spreadsheets and triggering Spring Batch jobs—are cumbersome without drag-and-drop or file-picker feedback and job execution status indicators.

**Fundoo Notes Frontend** solves these usability gaps by providing a modular, authenticated React SPA tailored directly to every endpoint exposed by the Fundoo Notes Spring Boot API.

---

## C. Project Objectives

1. **Intuitive Note Workspace:** Deliver fast note creation, pinning, archiving, trashing, and instant title/description search across views.
2. **Proactive Client-Side Reminder Experience:** Pair backend reminder scheduling (`/api/reminders`) with local timezone handling, live per-second countdown badges, Web Audio API major-triad chimes, desktop browser notifications, and an interactive toast/alert banner.
3. **Resilient Authentication & Route Protection:** Manage JWT persistence cleanly in `localStorage`, attach `Authorization: Bearer <token>` headers automatically via Axios interceptors, and clear expired sessions on `401 Unauthorized` responses.
4. **Operational Self-Service Tools:** Expose dedicated UI pages for Redis OTP email verification/password-recovery flows and multipart Excel batch imports.
5. **Clean Maintainable Engineering:** Maintain consistent naming conventions, zero-warning `oxlint` static analysis, zero leaked environment secrets, and strict Git Flow traceability across feature branches.

---

## D. Key Features

| Feature | How It Works | Why It Is Important |
|---|---|---|
| **JWT Authentication & Route Guards** | `LoginPage` and `RegisterPage` validate inputs via `validators.js`, call `authService.js`, store tokens via `token.js`, and enforce `ProtectedRoute` / `PublicOnlyRoute` wrappers. | Prevents unauthenticated access to user notes and automatically redirects authenticated sessions away from auth forms. |
| **Dashboard Note Creation & Pinning** | `NoteEditor` creates notes via `POST /api/notes`; `NoteList` separates pinned and unpinned notes; `NoteCard` toggles pin/archive/trash state using `PATCH` endpoints. | Keeps important notes anchored at the top while maintaining a clutter-free masonry/grid workspace. |
| **Live Client-Side Search Filtering** | Navbar search state flows through `DashboardLayout` (`Outlet` context) and filters rendered lists via `filterNotesByQuery` in `noteService.js`. | Lets users locate notes by title or description instantly across Dashboard, Reminders, Archive, and Trash views. |
| **Archive & Trash Lifecycle** | Dedicated `ArchivePage` and `TrashPage` views let users toggle notes out of archive or restore trashed items back to the active workspace. | Protects against accidental deletion while keeping long-term reference notes out of the primary view. |
| **Scheduled Reminders & Live Alerts** | `ReminderModal` captures future local date/times; `scheduleNoteReminder` notifies `/api/reminders`; `reminderManager.js` and `ReminderNotification` compute per-second countdowns (`computeCountdownState`), trigger `Notification` popups, and synthesize a C5–E5–G5 chime with Web Audio API (`playAlertChime`). | Ensures reminders do not go unnoticed even if the user navigates between pages inside the workspace. |
| **Redis Email OTP Workflow** | `ForgotPasswordPage` integrates with `redisService.js` (`/api/redis/otp/generate` and `/api/redis/otp/verify`) without exposing raw OTP codes in the UI. | Supports time-bound OTP verification backed by Redis TTLs without leaking development secrets in production views. |
| **Excel Bulk Import & Batch Trigger** | `BatchImportPage` sends multipart Excel uploads to `/api/batch/import/notes` and runs Spring Batch jobs via `/api/batch/run`, rendering status badges with `renderExecutionBadge`. | Enables non-technical operators to bulk-load notes from spreadsheets in a single click. |

---

## E. Technology Stack

| Category | Technology | Purpose |
|---|---|---|
| **Programming Language** | JavaScript (ES Modules / JSX) | Component logic, async service calls, and browser API orchestration |
| **UI Framework** | React (`^19.3.1`), React DOM (`^19.3.1`) | Declarative component rendering, hooks, and Outlet context state |
| **Routing** | React Router DOM (`^7.18.7`) | Nested protected/public routes and client-side navigation |
| **HTTP Client** | Axios (`^1.21.1`) | REST API requests, JWT request interceptor, and `401` response handling |
| **Build Tool & Dev Server** | Vite (`^8.4.0`), `@vitejs/plugin-react` (`^6.3.0`) | Fast HMR development server (port `5173`) with `/api` proxy and production bundling |
| **Code Quality & Linting** | Oxlint (`^1.94.0`), `@types/react` (`^19.3.0`), `@types/react-dom` (`^19.3.0`) | Fast static analysis (104 rules across React, hooks, and JS best practices) |
| **Browser APIs** | Web Audio API, Notification API, `localStorage`, `FormData` | Audio unlock & reminder chimes, OS desktop popups, session/reminder storage, multipart upload |
| **Backend Services Consumed** | Spring Boot REST API (`http://localhost:8082`) | JWT Auth, Notes CRUD, RabbitMQ Reminders, Redis OTP, Spring Batch Excel ingestion |

---

## F. System Architecture

The frontend follows a clean layered structure separating **Presentation (Pages & Components)**, **Routing & Guards**, **API Services**, and **Cross-Cutting Utilities**:

```mermaid
flowchart LR
    User["Browser User"] --> Router["AppRoutes (react-router-dom)"]
    Router -->|Public Only| PublicPages["LoginPage / RegisterPage / ForgotPasswordPage"]
    Router -->|Authenticated| Layout["DashboardLayout (Navbar + Sidebar + ReminderNotification)"]
    Layout --> Pages["DashboardPage / ReminderPage / ArchivePage / TrashPage / BatchImportPage"]
    Pages --> Components["NoteEditor / NoteList / NoteCard / ReminderModal"]
    Pages & Components --> Services["authService / noteService / reminderService / redisService / batchService"]
    Pages & Components --> ReminderMgr["reminderManager (Countdown, Notifications, Web Audio)"]
    Services --> ApiClient["apiClient (Axios + JWT Interceptor + Error Extractor)"]
    ApiClient --> TokenUtil["token.js (localStorage)"]
    ApiClient -->|"/api/* (port 8082)"| Backend["Fundoo Notes Spring Boot Backend"]
```

### Architectural Highlights
- **Centralized HTTP Configuration (`src/utils/apiClient.js`):** Configures `baseURL` from `VITE_API_BASE_URL` (default `http://localhost:8082`), automatically injects `Authorization: Bearer <token>` via `readAuthToken()`, clears stale auth state on HTTP `401`, and standardizes API error parsing through `extractApiErrorMessage()`.
- **Shared Workspace Shell (`src/components/DashboardLayout.jsx`):** Renders the top `Navbar`, collapsible `Sidebar`, active route `<Outlet context={...} />`, global `ReminderNotification` alert banner, and shared search/reminder modal triggers.
- **Pure Helper Separation:** Search filtering (`filterNotesByQuery`), validation (`validateEmailAddress`, `validatePasswordStrength`, `validateDisplayName`), local timestamp formatting (`formatLocalDateTimeValue`), and countdown computation (`computeCountdownState`) are decoupled from JSX components for testability and reuse.

---

## G. Complete Folder Structure

> Note: `main` tracks only `README.md`. The full application structure below lives on the `develop` branch.

```text
Fundoo_Notes_Frontend/
├── .env.example                       # Environment template (VITE_API_BASE_URL)
├── .gitignore                         # Ignores node_modules, dist, local .env secrets
├── .oxlintrc.json                     # Oxlint static analysis configuration
├── MIGRATION_NOTES.md                 # Refactoring log, privacy notes, and build verification summary
├── index.html                         # SPA HTML shell mounting #root
├── package.json                       # Project manifest, dependencies, and npm scripts
├── package-lock.json                  # Exact dependency lockfile
├── vite.config.js                     # Vite React plugin + port 5173 + /api -> :8082 proxy
├── public/
│   ├── favicon.svg                    # Application favicon
│   └── icons.svg                      # Static SVG icon assets
└── src/
    ├── App.css                        # Starter App styles preserved for structure compatibility
    ├── App.jsx                        # Root component mounting BrowserRouter & AppRoutes
    ├── index.css                      # Base root styling entry
    ├── main.jsx                       # React 19 createRoot mount entrypoint
    ├── assets/
    │   ├── hero.png                   # Static visual asset
    │   ├── react.svg                  # React logo asset
    │   └── vite.svg                   # Vite logo asset
    ├── components/
    │   ├── .gitkeep
    │   ├── DashboardLayout.jsx        # Protected workspace layout, search context & notification host
    │   ├── Navbar.jsx                 # Top navigation bar with sidebar toggle, search bar & sign-out
    │   ├── NoteCard.jsx               # Single note card with pin, archive, trash, reminder & countdown badge
    │   ├── NoteEditor.jsx             # Expandable quick-note creation form
    │   ├── NoteList.jsx               # Responsive pinned/unpinned grid layout for NoteCard items
    │   ├── ProtectedRoute.jsx         # Auth guard redirecting unauthenticated users to /login
    │   ├── PublicOnlyRoute.jsx        # Guest guard redirecting signed-in users to /dashboard
    │   ├── ReminderModal.jsx          # Local datetime picker + quick presets for scheduling reminders
    │   ├── ReminderNotification.jsx   # Global due-reminder toast/banner with chime & dismiss actions
    │   └── Sidebar.jsx                # Navigation rail (Notes, Reminders, Archive, Trash, Batch Import)
    ├── hooks/
    │   └── .gitkeep                   # Reserved hooks directory
    ├── pages/
    │   ├── .gitkeep
    │   ├── ArchivePage.jsx            # Archived notes management view
    │   ├── BatchImportPage.jsx        # Excel multipart upload & Spring Batch job runner UI
    │   ├── DashboardPage.jsx          # Primary notes workspace with pin/other sections & editor
    │   ├── ForgotPasswordPage.jsx     # Redis email OTP generation & verification view
    │   ├── LoginPage.jsx              # User sign-in page with validation
    │   ├── RegisterPage.jsx           # User registration page with validation
    │   ├── ReminderPage.jsx           # Notes filtered to scheduled/active reminders
    │   └── TrashPage.jsx              # Soft-deleted notes restore view
    ├── router/
    │   ├── .gitkeep
    │   └── AppRoutes.jsx              # PublicOnlyRoute and ProtectedRoute route table
    ├── services/
    │   ├── .gitkeep
    │   ├── authService.js             # registerAccount, authenticateAccount, signOutAccount
    │   ├── batchService.js            # importNotesFromExcel, triggerBatchProcessingJob
    │   ├── noteService.js             # fetchAllNotes, createNoteRecord, toggleNotePin/Archive/Trash, filterNotesByQuery
    │   ├── redisService.js            # requestEmailOtp, verifyEmailOtp, storeCacheValue, fetchCacheValue, removeCacheValue
    │   └── reminderService.js         # scheduleNoteReminder
    ├── styles/
    │   └── global.css                 # Application styling (auth, layout, notes, modals, countdowns, mobile)
    └── utils/
        ├── .gitkeep
        ├── apiClient.js               # Axios instance, Bearer/401 interceptors & extractApiErrorMessage
        ├── reminderManager.js         # Local reminder storage, Web Audio chimes, Desktop Notification & countdown helpers
        ├── token.js                   # readAuthToken, storeAuthToken, clearAuthSession, hasActiveSession, user profile storage
        └── validators.js              # validateEmailAddress, validatePasswordStrength, validateDisplayName
```

---

## H. Implementation Details

### 1. Core Utilities (`src/utils/`)
- **`token.js`:** Uses storage keys `fundoo_token` and `fundoo_user` via `readAuthToken`, `storeAuthToken`, `clearAuthSession`, `hasActiveSession`, `readStoredUser`, and `storeUserProfile`.
- **`apiClient.js`:** Exposes `apiClient` and `extractApiErrorMessage(apiError, fallbackMessage)` to normalize server validation and exception payloads across pages.
- **`validators.js`:** Provides client-side rules (`MIN_PASSWORD_LENGTH = 6`, `MIN_NAME_LENGTH = 2`, email regex) via `validateEmailAddress`, `validatePasswordStrength`, and `validateDisplayName`.
- **`reminderManager.js`:**
  - Automatically registers capture listeners on `click`, `touchstart`, and `keydown` to unlock browser `AudioContext` on the first user gesture.
  - Exposes `formatLocalDateTimeValue(dateObj)` so HTML `<input type="datetime-local">` `min` attributes use local time instead of UTC `toISOString()`.
  - Exposes `computeCountdownState(reminderTime)` returning `{ isDue: true, text: 'DUE NOW' }`, second/minute countdowns (`in 42s`, `in 12m 5s`), or formatted future dates.
  - Synthesizes a Web Audio major triad (`523.25 Hz`, `659.25 Hz`, `783.99 Hz`) in `playAlertChime()` and displays desktop notifications via `showDesktopNotification()`.

### 2. Data Fetching & Clean React 19 Effects
Data-loading effects in `DashboardPage`, `ArchivePage`, `TrashPage`, and `ReminderPage` use cancellation flags (`isCancelled`) inside async loaders, while `ReminderModal` initializes `minAllowedDateTime` lazily in `useState(() => formatLocalDateTimeValue(new Date()))` and `NoteCard` derives countdown badges cleanly from tick state—eliminating `oxlint` `react(set-state-in-effect)` and `react(purity)` warnings.

---

## I. Application Workflow

```mermaid
flowchart TD
    Start["User Opens App (/)"] --> AuthCheck{"hasActiveSession()?"}
    AuthCheck -->|No| Login["/login or /register or /forgot-password"]
    Login -->|POST /api/users/login| SaveToken["Store JWT + Profile in localStorage"]
    SaveToken --> Dashboard["/dashboard Workspace"]
    AuthCheck -->|Yes| Dashboard

    Dashboard --> CreateNote["NoteEditor -> POST /api/notes"]
    Dashboard --> ToggleState["NoteCard -> PATCH pin / archive / trash"]
    Dashboard --> SetRem["ReminderModal -> POST /api/reminders + localStorage"]
    SetRem --> Poll["ReminderNotification + NoteCard Countdown Ticker"]
    Poll -->|Time Reached| Alert["Toast Banner + Web Audio Chime + Desktop Notification"]

    Dashboard --> OtherViews["Sidebar Views: /reminders, /archive, /trash, /batch-import"]
    OtherViews -->|"Multipart Upload / Trigger"| BatchApi["POST /api/batch/import/notes & POST /api/batch/run"]
```

---

## J. Installation & Setup

### Prerequisites
- **Node.js** `v20+` (verified on `v24.19.0`) and **npm** (`v11.17.0`)
- Running instance of **[Fundoo_Notes_Backend](https://github.com/Deepanwitha06/Fundoo_Notes_Backend)** on `http://localhost:8082` (for full live API flows)

### Steps
1. **Clone the repository and check out `develop`:**
   ```bash
   git clone https://github.com/Deepanwitha06/Fundoo_Notes_Frontend.git
   cd Fundoo_Notes_Frontend
   git switch develop
   ```
2. **Create your local environment file (optional if targeting a non-default backend URL):**
   ```bash
   cp .env.example .env
   ```
   `.env.example` contains:
   ```env
   VITE_API_BASE_URL=http://localhost:8082
   ```
3. **Install dependencies:**
   ```bash
   npm install
   ```

---

## K. Running the Application

| Command | Description |
|---|---|
| `npm run dev` | Starts Vite development server on `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:8082` |
| `npm run lint` | Runs `oxlint` static analysis across project source files |
| `npm run build` | Bundles production assets into `dist/` via Vite |
| `npm run preview` | Serves the production `dist/` bundle locally for verification |

---

## L. API Integration & Client Routes

### Client Routes (`src/router/AppRoutes.jsx`)
| Route | Access | Component |
|---|---|---|
| `/login` | Public only | `LoginPage` |
| `/register` | Public only | `RegisterPage` |
| `/forgot-password` | Public only | `ForgotPasswordPage` |
| `/dashboard` | Protected | `DashboardPage` |
| `/reminders` | Protected | `ReminderPage` |
| `/archive` | Protected | `ArchivePage` |
| `/trash` | Protected | `TrashPage` |
| `/batch-import` | Protected | `BatchImportPage` |

### Consumed Backend Endpoints
| Service Module | Method | Endpoint |
|---|---|---|
| `authService.js` | `POST` | `/api/users/register`, `/api/users/login` |
| `noteService.js` | `GET`, `POST` | `/api/notes` |
| `noteService.js` | `PATCH` | `/api/notes/{noteId}/pin`, `/api/notes/{noteId}/archive`, `/api/notes/{noteId}/trash` |
| `reminderService.js` | `POST` | `/api/reminders` |
| `redisService.js` | `POST`, `GET`, `DELETE` | `/api/redis/otp/generate`, `/api/redis/otp/verify`, `/api/redis/save`, `/api/redis/get/{key}`, `/api/redis/delete/{key}` |
| `batchService.js` | `POST` | `/api/batch/import/notes`, `/api/batch/run` |

---

## M. Linting, Build & Verification

Verification results recorded after refactoring on the `develop` branch:
- **Static Analysis (`npm run lint`):** `Found 0 warnings and 0 errors` (`31` files scanned with `104` `oxlint` rules).
- **Production Bundle (`npm run build`):** Transformed `110` modules and generated `dist/index.html`, CSS, and JS bundles cleanly with `0` build errors.
- **Utility Verification:** Validated `validators.js` and `reminderManager.js` helper logic (`UTILITY_ASSERTIONS_PASSED`), including local datetime formatting and countdown state transitions.
- **Production Preview (`npm run preview`):** Confirmed static serving returns HTTP `200` on `index.html`.

*(End-to-end interactive UI calls against the Spring Boot API require running the companion backend service alongside Vite.)*

---

## N. Git Flow Branching & Repository Conventions

This repository follows strict branch separation:
- `main` contains **only** `README.md` (comprehensive project documentation).
- `develop` integrates completed features via `--no-ff` merges from dedicated `feature/<name>` branches:
  1. `feature/project-setup`
  2. `feature/api-client`
  3. `feature/authentication`
  4. `feature/dashboard-layout`
  5. `feature/notes-management`
  6. `feature/archive-trash`
  7. `feature/search-reminders`
  8. `feature/redis-otp`
  9. `feature/batch-excel-import`
  10. `feature/ui-polish`
  11. `feature/vite-proxy`
  12. `feature/reminders-live-alerts`
  13. `feature/audio-unlock-and-countdown`
  14. `feature/hide-otp-frontend`
  15. `feature/lint-and-migration-docs`
- All commits and merge messages consistently follow `[Deepanwitha]: <description>`.

---

## O. Future Enhancements

- Add rich note editing (inline edit modal, custom labels/tags, and color swatches).
- Add automated component and end-to-end test suites using Vitest, React Testing Library, and Playwright.
- Support password reset completion UI wired to dedicated backend password-update endpoints once enabled.
- Add dark/light theme persistence toggle in `DashboardLayout`.

---

## P. Author, Attribution & License

- **Maintainer & Refactored Implementation:** **Deepanwitha** ([Deepanwitha06/Fundoo_Notes_Frontend](https://github.com/Deepanwitha06/Fundoo_Notes_Frontend))
- **Companion Backend Repository:** [Deepanwitha06/Fundoo_Notes_Backend](https://github.com/Deepanwitha06/Fundoo_Notes_Backend)
- **Original Authorship Attribution:** Original BridgeLabz Fundoo Notes Frontend application architecture and baseline workflows authored by **Asher Mustafa** ([AsherMustafa7/Bridgelabz_Fundoo_Notes_Frontend](https://github.com/AsherMustafa7/Bridgelabz_Fundoo_Notes_Frontend)). See [MIGRATION_NOTES.md](MIGRATION_NOTES.md) on the `develop` branch for a full summary of inherited components, refactored symbols, security sanitization, and bug fixes.
