# Migration Notes — Fundoo Notes Frontend

**Target Repository:** `https://github.com/Deepanwitha06/Fundoo_Notes_Frontend`  
**Source Repository:** `https://github.com/AsherMustafa7/Bridgelabz_Fundoo_Notes_Frontend`  
**Maintainer:** Deepanwitha  
**Original Author Attribution:** Asher Mustafa (original BridgeLabz Fundoo Notes Frontend implementation)

---

## 1. Inherited Architecture & Migrated Components

The complete Vite + React 19 single-page application directory hierarchy and module structure were preserved on `develop` while keeping `main` dedicated exclusively to `README.md`:

- **Root & Tooling:** `.env.example`, `.gitignore`, `.oxlintrc.json`, `index.html`, `package.json`, `package-lock.json`, `vite.config.js`
- **Public & Static Assets:** `public/favicon.svg`, `public/icons.svg`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`
- **Core Entry & Routing:** `src/main.jsx`, `src/App.jsx`, `src/router/AppRoutes.jsx`, `src/index.css`, `src/App.css`, `src/styles/global.css`
- **Utilities (`src/utils/`):** `apiClient.js`, `token.js`, `validators.js`, `reminderManager.js`
- **Services (`src/services/`):** `authService.js`, `noteService.js`, `reminderService.js`, `redisService.js`, `batchService.js`
- **Components (`src/components/`):** `ProtectedRoute.jsx`, `PublicOnlyRoute.jsx`, `DashboardLayout.jsx`, `Navbar.jsx`, `Sidebar.jsx`, `NoteEditor.jsx`, `NoteCard.jsx`, `NoteList.jsx`, `ReminderModal.jsx`, `ReminderNotification.jsx`
- **Pages (`src/pages/`):** `LoginPage.jsx`, `RegisterPage.jsx`, `ForgotPasswordPage.jsx`, `DashboardPage.jsx`, `ReminderPage.jsx`, `ArchivePage.jsx`, `TrashPage.jsx`, `BatchImportPage.jsx`

All migration work on `develop` was replayed across dedicated `feature/*` branches merged with `--no-ff` using `[Deepanwitha]: ...` commit messages.

---

## 2. Variable, Method, and Style Refactoring (Deepanwitha's Modifications)

### Utility & Service Renaming
| Module | Original Name | Refactored Name |
|---|---|---|
| `src/utils/token.js` | `getToken`, `setToken`, `removeToken`, `isAuthenticated`, `getUser`, `setUser` | `readAuthToken`, `storeAuthToken`, `clearAuthSession`, `hasActiveSession`, `readStoredUser`, `storeUserProfile` |
| `src/utils/validators.js` | `validateEmail`, `validatePassword`, `validateName` | `validateEmailAddress`, `validatePasswordStrength`, `validateDisplayName` |
| `src/utils/apiClient.js` | `baseURL`, `config` | `apiBaseUrl`, `requestConfig`, plus new `extractApiErrorMessage` helper |
| `src/services/authService.js` | `registerUser`, `loginUser`, `logoutUser` | `registerAccount`, `authenticateAccount`, `signOutAccount` |
| `src/services/noteService.js` | `getAllNotes`, `createNote`, `togglePin`, `toggleArchive`, `toggleTrash` | `fetchAllNotes`, `createNoteRecord`, `toggleNotePin`, `toggleNoteArchive`, `toggleNoteTrash`, plus `filterNotesByQuery` helper |
| `src/services/reminderService.js` | `createReminder` | `scheduleNoteReminder` |
| `src/services/redisService.js` | `generateOtp`, `verifyOtp`, `saveRedisData`, `getRedisData`, `deleteRedisData` | `requestEmailOtp`, `verifyEmailOtp`, `storeCacheValue`, `fetchCacheValue`, `removeCacheValue` |
| `src/services/batchService.js` | `uploadExcelNotes`, `runBatchProcessingJob` | `importNotesFromExcel`, `triggerBatchProcessingJob` |
| `src/utils/reminderManager.js` | `initAudioContext`, `getReminders`, `saveReminder`, `removeReminder`, `getDismissedReminders`, `dismissReminderAlert`, `requestNotificationPermission`, `triggerDesktopNotification`, `playReminderChime`, `getCountdownInfo` | `initializeAudioContext`, `loadScheduledReminders`, `saveScheduledReminder`, `deleteScheduledReminder`, `loadDismissedReminderMap`, `markReminderDismissed`, `requestDesktopNotificationPermission`, `showDesktopNotification`, `playAlertChime`, `computeCountdownState`, plus `formatLocalDateTimeValue` helper |

### Component & Page Cleanups
- Standardized state/handler naming (`loading` -> `isLoading`/`isSubmitting`, `error` -> `loadError`/`formError`/`serverError`, `notes` -> `notesList`, `reminders` -> `scheduledReminders`, `handleSave` -> `handleSaveNote`, `handleLogout` -> `handleSignOut`).
- Extracted `filterNotesByQuery(...)` in `src/services/noteService.js` to remove duplicated title/description search filtering across `DashboardPage`, `ArchivePage`, `TrashPage`, and `ReminderPage`.
- Extracted `extractApiErrorMessage(...)` in `src/utils/apiClient.js` to replace repeated `err.response?.data?.message || err.response?.data` parsing across 5 pages/modals.
- Extracted `renderExecutionBadge(...)` in `src/pages/BatchImportPage.jsx` to deduplicate job execution status cards.
- Added consistent JSDoc headers (`@author Deepanwitha`) across utilities, services, components, and pages.

---

## 3. Privacy & Security Sanitization

- **Removed Tracked `.env` File:** The source repository tracked `.env` in Git. Excluded `.env` and `.env.*` in `.gitignore` (keeping `!.env.example`) so local environment overrides are never committed.
- **Personalized Placeholder (`RegisterPage.jsx`):** Replaced `placeholder="e.g. Asher"` with `placeholder="e.g. Deepanwitha"`.

---

## 4. Bugs Fixed & Lint/Build Verification

1. **Fixed `ReminderModal.jsx` UTC `min` Attribute Bug:** `new Date().toISOString().slice(0, 19)` produced UTC timestamps instead of local time required by `<input type="datetime-local">`. Replaced with `formatLocalDateTimeValue(...)` initialized lazily via `useState` (eliminating `oxlint` `react(purity)` warning as well).
2. **Eliminated All `oxlint` `react(set-state-in-effect)` & Hook Warnings:**
   - Refactored `useEffect` data loaders in `DashboardPage`, `ArchivePage`, `TrashPage`, and `ReminderPage` with cancellation guards (`isCancelled`) so no synchronous `setState` runs inside `useEffect`.
   - Wrapped `handleSaveNote` in `useCallback` in `NoteEditor.jsx`.
   - Replaced synchronous `setCountdown(null)` inside `useEffect` in `NoteCard.jsx` with a clean tick counter + derived `computeCountdownState(...)`.
3. **Linter (`npm run lint` -> `oxlint`):** `Found 0 warnings and 0 errors` across 31 files with 104 rules.
4. **Production Build (`npm run build` -> `vite build`):** Transformed 110 modules and built `dist/` (`index.html`, CSS, and JS bundles) cleanly in 239 ms.
5. **Utility & Preview Verification:** Verified `validators.js` and `reminderManager.js` assertions via Node (`UTILITY_ASSERTIONS_PASSED`) and verified `vite preview` HTTP serving on port `14174` (HTTP 200, 475 bytes).
