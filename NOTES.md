# Developer Notes

## Project Overview
This expense tracker was built primarily with Java. It uses Spring Boot and JPA for business logic and data persistence, exposing REST endpoints that feed a JavaScript/HTML front-end interface.

## Month 1 Recap
* **Initial Concept:** This project originally started as just a simple CLI application. My purpose was to learn and demonstrate back-end logic, as well as some programming concepts like loose coupling, separation of responsibilities, etc.
* **Overhaul:** After adding extra functionality and migrating a lot of the verbose logic to Spring Boot, I started seeing this application as more than just an exercise in back-end programming. That's when I decided to simplify the user experience by containerizing the whole thing in Docker and even adding a Web UI.
* **Current State:** The app now handles CRUD operations through a visual interface. All the information is available at a glance, including an expense table and a category chart (using MariaDB, Chart.js, and Tailwind CSS). It features optional user accounts with JWT, custom category, monthly budgets with progress tracking, pagination, recurring expenses, exporting/importing, dark mode, EN/PT-BR localization, and USD/BRL currency switching. Data flows from the front-end UI, through REST endpoints, down to the repository layer. 
* **AI Usage Note:** Built with AI assistance for code implementation and boilerplate generation. But the architecture, data modeling, feature scope and debugging are directed manually.

---

## Dev Log

### [January 2 2027] - Security: Escaping User-Provided Text (XSS)
* **The issue:** Expense rows, budgets and toasts built HTML strings with `innerHTML` and pasted in values typed by users (descriptions, custom category names, server messages). A description like `<img src=x onerror=...>` ran JavaScript in the page, which could read the login token from `localStorage`.
* **The fix:** A tiny `html` tagged template escapes every interpolated value by default, with `rawHtml` as an explicit opt-out for my own markup. The inline `onclick` handler for deleting expenses became an event listener.
* **Verification:** Reproduced the attack locally with an expense description, an attribute breakout, an imported CSV and a custom category name. After the fix, the same text renders literally.
* **Lesson learned:** Encode on output, not input, and make the safe path the default.

### [December 12–31 2026] - Admin Role and Panel
* **What changed:** Added an `ADMIN` role and an admin panel. Admins can list users (id, username, role only), promote or demote them, delete a user with all their data, and trigger recurring-expense generation. A bootstrap admin is created from `ADMIN_USERNAME`/`ADMIN_PASSWORD` on startup.
* **Design decisions:**
  * **Least privilege:** an admin manages accounts but can't see anyone's expenses or other personal data.
  * **Rules in one place:** `/api/admin/**` and `/api/recurring/**` require `ADMIN` in `SecurityConfig`, with `@PreAuthorize` as a second lock. 401 and 403 responses go through the existing exception handler, so they share the standard JSON shape.
  * **Roles come from the database on every request,** so a demotion applies immediately, without logging in again. I removed an unused `roles` claim from the JWT so nothing could mistakenly trust it.
  * **Guard rails:** admins can't change or delete their own account, and other admins must be demoted before being deleted. Deleting a user removes their expenses, recurring expenses, budgets and custom categories in one transaction, children first because of the foreign keys.
  * **The bootstrap admin only creates, never modifies,** so someone can't register a name in advance and be promoted. It requires a 12+ character password, and never logs it.
* **Front-end:** An Admin button visible only to admins opens a panel with a paginated user list, promote/demote, delete (you must type the username to confirm), and a button to generate recurring expenses. Usernames are rendered with `textContent`, never `innerHTML`.
* **Security hardening along the way:**
  * `JwtUtils` now validates the secret at startup (32+ bytes) and the public fallback was removed. Found because a fresh clone failed to log in: the dev default was only 24 bytes, hidden on my machine by my override file.
  * Swagger UI got an Authorize button.
* **Lessons learned:**
  * Security is twice as important when dealing with roles, which is why I added `@PreAuthorize` as a second lock to critical operations.
  * A bad secret should stop the app at startup, not on someone's first login.
  * "Works on my machine" hid a bug: I should test the README's quick start on a clean setup.

### [December 11 2026] - Bugfix: Invalid Tokens No Longer Fall Back to Guest
* **The issue:** A stale token (expired, signed with another secret, or for a user that no longer exists) was silently treated as "no token", so the UI showed me as logged in while the API served guest data, and writes could land in the guest bucket. An earlier `catch (Exception)` and a 90-day lifetime only hid the problem. It was just a band-aid on a real issue.
* **The fix:** The JWT filter now rejects a present-but-bad token with 401 in the standard error shape and catches only token-related exceptions. The front-end wraps `fetch` in `apiFetch`, which logs out, shows a "session expired" message and reloads as a guest on any 401 when a token was sent. The token lifetime went from 90 to 7 days.
* **Verification:** Integration tests forge garbage, expired, wrongly signed and deleted-user tokens. I reproduced the old bug by rotating the JWT secret locally and confirmed it is gone.
* **Lesson learned:** Failing silently is a bug generator. A bad credential should fail loudly, and the layer that can see the problem (the server) must tell the layer that can fix the user's situation (the UI).

### [December 8–9 2026] - Refactor: Package Structure by Layer
* **The issue:** All 24 main classes lived in a single package, so the structure of the application wasn't visible from the project tree.
* **The fix:** Moved the classes into `controller`, `service`, `repository`, `model`, `dto`, `exception` and `security`, one layer at a time, with `mvn test` and a commit after each move. Unit tests moved to mirrored packages in `src/test`, together with the classes they test.
* **What I learned:**
  * A package is a name, not a folder: tests in `src/test` can share a package with the code they test, so they need no import and can see package-private members.
  * Moving a class and its test in the same commit keeps every commit compiling.
* **Result:** Behavior unchanged, and the project tree looks much nicer and more organized now.

### [December 1–5 2026] - Upgrade: Spring Boot 3.3 → 3.5 → 4.1
* **The issue:** Spring Boot 3.3.2 was past the end of its open-source support (June 2025), so it no longer received security fixes. Even 3.5 had reached its end in June 2026.
* **The plan:** Two hops. First 3.5.16 (clear deprecations, `@MockBean` → `@MockitoBean`), then 4.1 following Spring's migration guide.
* **What changed:**
  * Modular starters (`webmvc`, `flyway`, per-technology test starters), Testcontainers 2 (renamed artifacts, relocated non-generic container classes), Jackson 3 in tests (annotations keep their package), springdoc 3.2.1 and jjwt 0.13.
  * Used the properties migrator once (nothing needed renaming) and removed it.
  * Returned my own `PageResponse` DTO instead of Spring's `Page`, because Spring Data warned its JSON isn't stable.
  * Removed the redundant Hibernate dialect setting and the Testcontainers version override.
* **Verification:** The full suite (85 tests, MariaDB and Postgres via Testcontainers) passes, warnings were compared before and after each hop.
* **Lesson learned:** Upgrading in two small hops with a good test suite made a risky major upgrade much safer. I learned to fix only the first error (when there are any), read the coordinates in a Maven message carefully, and treat "version is missing" as "I don't recognize this dependency".

### [November 29 2026] - Performance: Composite Index for Expense Queries
* **The issue:** The expense list, date-ranged totals and budget spending all filter by user and date and sort newest first. Without a matching index the database had to read and sort all of the user's rows on every request (`Using filesort` in `EXPLAIN`), and Postgres had no index on `expenses.user_id` at all.
* **The fix:** `V2__expense_indexes.sql` (both vendor folders) adds `idx_expenses_user_date` on `(user_id, expense_date, id)`. It was my first real Flyway migration after the V1 baseline.
* **Result:** With 100,000 seeded rows, `EXPLAIN` went from a full filesort to an index range scan, and the list request from 155–200ms to 14–24ms (with most requests being below 20ms), roughly a 10x improvement.
* **Lesson learned:** Indexes are a trade-off (slower writes, more storage), so I added one that matches the actual queries instead of indexing every column. I confirmed it with `EXPLAIN`, not by guessing.

### [November 25–28 2026] - Database Migrations: Flyway Replaces ddl-auto=update
* **The issue:** `ddl-auto=update` can only add things to a schema. It never removes constraints, keeps no history and can't be reviewed.
* **The fix:**
  * Added Flyway with a baseline `V1__init_schema.sql` for each database (`db/migration/mariadb` and `db/migration/postgresql`, chosen automatically through `{vendor}`), matching the schema Hibernate generated, including its constraint names.
  * `ddl-auto` is now `validate`: Hibernate only checks that the entities match the tables.
  * Existing databases are baselined at version 1 (`baseline-on-migrate`), so V1 isn't re-run on them. Empty databases run V1 normally.
* **Safety net:** Tests that violate each constraint directly with SQL, run against a real MariaDB container and a real Postgres container (so the Postgres V1 is exercised too). I also rehearsed both paths locally: an existing volume got a `BASELINE` row in `flyway_schema_history`, a fresh one got a `SQL` row.
* **Lesson learned:** Schema changes belong in version control like code. Flyway makes the whole process smoother.
* **Why still use two RDBMS:** When I first started this project, I only used MariaDB. Later, when deploying a live demo on Render, I saw that Render doesn't offer managed MariaDB, so I had to fall back to PostgreSQL. Despite their SQL dialect differences, I didn't want to migrate the whole project mid-stream, and figured that maintaining compatibility with two database systems would be a good learning experience. It forced me to pay much closer attention to my schema design and queries instead of just working on autopilot.

### [November 14 2026] - Bugfix: Scope Category Lookups to the Current User
* **The issue:** Two users couldn't create custom categories with the same name. `categories.name` had a global unique constraint, so the database rejected the second insert.
* **Why not just drop the constraint:** `CategoryRepository.findByName` returns a single `Optional<Category>`. Once two users own a category with the same name, it matches two rows and throws, which would break expense creation, CSV import and budgets. Categories were being identified by name alone.
* **The fix:**
  * Replaced the unique constraint on `name` with a composite unique constraint on `(name, user_id)`.
  * Removed `findByName`; added `findByNameAndUserIsNull`, `findByNameAndUserId` and a `findVisibleByName(name, user)` default method (system category first, then the user's own). Updated `ExpenseService`, `BudgetService` and `CategorySeeder`.
  * `createCategory` now rejects reserved and duplicate names with 401/409. A new `ResponseStatusException` handler lets the front-end show the server's message.
  * Updated the affected tests.
* **Lesson learned:** Hibernate can add constraints but never remove them, which is why Flyway is on the roadmap. Also, identify records by id, or by name plus owner, never by name alone.

### [November 12–13 2026] - Export / Import and Toast Notifications
* **What changed:** Added the ability to export and import expenses in CSV format. Also added a new toast notification system that can be reused to display alerts such as successful operations, errors, information, etc.
* **Why:** Being able to export and import expenses is good for portability and backups. All information is preserved, so you don't lose any data (nonexistent custom categories fall back to "Other"). Toast notifications replace the old browser alerts for a cleaner, more modern feedback experience.

### [November 1–7 2026] - Recurring Expenses
* **What changed:** Added full support for recurring expenses (weekly / bi-weekly / monthly). New `RecurringExpense` entity, automatic generation via `@Scheduled` job + startup, optional "stop series" on delete, and UI controls (checkbox + frequency selector) on both Add and Edit forms. Also includes a small recurring icon in the transaction table.
* **Why:** Recurring transactions are a core feature of any real expense tracker. This also demonstrates scheduled tasks, more complex entity relationships, and keeping the front-end and back-end in sync when the template changes.

### [October 20–28, 2026] - Categories as Entity + Monthly Budgets + UX polish
* **What changed:** Categories moved from a fixed enum to a real `Category` table (system categories + user-created ones). Added monthly budget limits per category with progress bars and over-budget warnings. Implemented progressive "Show more" pagination, improved date/amount localization, completed Portuguese translations, and added one-click start scripts for Windows and Linux.
* **Why:** This update is huge. I polished the back-end, added some much needed pagination to the front-end, and improved the user experienced with several useful features.

### [October 16-19, 2026] - Pagination and Sorting (Backend)
* **What changed:** The REST Controller now accepts pagination and sorting parameters. The Service layer was also refactored appropriately. All parameters can be easily viewed and changed in Swagger.
* **Why:** This improvement makes the backend more robust. Instead of storing the expenses and presenting them in their raw form by order of insertion, this update introduces real sorting and custom pagination in the backend.

### [October 13, 2026] - Live Demo on Render
* **What changed:** Deployed the application to Render (free tier) using PostgreSQL. Added environment-variable based configuration so the same codebase works with both MariaDB (local) and Postgres (production).
* **Why:** To provide a public live demo for easy access and testing.

### [October 2–3, 2026] - Optional User Accounts & JWT Authentication
* **What changed:** Added Spring Security + JJWT. Users can now optionally register and log in. Expenses are fully isolated per account while still allowing anonymous (guest) usage. Introduced an ExpenseResponse DTO for cleaner API responses.
* **Why:** To demonstrate authentication, authorization, and multi-user data separation. This is good for shared machines, and it's also a staple of financial apps.

### [September 24, 2026] - UI Personalization & Dark Mode
* **What changed:** Added a dark mode toggle (with OS system color scheme auto-detection and `localStorage` persistence), a multi-currency switcher (USD/BRL), and full localization for English and Portuguese. Updated Chart.js to match the active theme.
* **Why:** Dark mode is important for accessibility, and currency/language switchers are crucial for localization, especially for banking/analytics apps.

### [September 14–16, 2026] - Web UI Implementation
* **What changed:** Added a visual interface that handles adding, deleting, viewing and filtering expenses.
* **Why:** The back-end functionality was complete when I finished the REST endpoints, but the program didn't feel like a real expense tracker without a visual UI. My main priority was making all crucial information accessible in a single modern dashboard.
