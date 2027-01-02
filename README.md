# Expense Tracker REST API & Dashboard
![CI Status](https://github.com/felipeaugdev/expense-tracker/actions/workflows/ci.yml/badge.svg)

**Live Demo:** [https://expense-tracker-4d81.onrender.com](https://expense-tracker-4d81.onrender.com)  
*(May take 30–60 seconds to wake up on first visit. For the best performance, run the program locally instead.)*
*(The demo runs on Render's free tier and its data can be reset at any time, so please don't enter real information. See [Live Demo Database](#live-demo-database).)*

A full-stack personal expense tracking application with real-time analytics. Built with Java 21, Spring Boot, MariaDB/PostgreSQL, Docker, and a modern Vanilla JS/Tailwind CSS dashboard.

## Screenshots

### Dashboard (Dark Mode)
![Dashboard Dark](screenshots/dashboard-dark.png)

### Dashboard (Light Mode)
![Dashboard Light](screenshots/dashboard-light.png)

### Authentication Modal
![Auth Modal](screenshots/auth-modal.png)

### Admin Panel
![Admin Panel](screenshots/admin-panel.png)

## Features

- **Web Dashboard:** Interactive single-page dashboard displaying real-time monthly metrics, spending category charts, and a transaction table.
- **Expense Management:** Full CRUD operations for creating, viewing, editing, and deleting expense records, with database-side pagination and sorting (by date, amount, description or category).
- **Date Range Filtering:** Filter transactions by rolling time windows (e.g., last 30, 14, or 7 days).
- **Category Breakdown:** Aggregated spending totals grouped by expense category. Also supports custom categories (requires login).
- **Month-over-Month Reports:** Comparative analysis between current and previous calendar month spending.
- **Recurring Expenses:** Mark an expense as recurring (every 30, 14 or 7 days). Future occurrences are generated automatically. A small icon indicates recurring items in the transaction list.
- **Optional User Accounts:** Register / login with JWT authentication. Expenses are isolated per user while guest mode remains fully functional, and one user can never see or modify another user's data.
- **Monthly Budgets:** Set per-category spending limits, track progress with visual bars, and get warned when a limit is reached (requires login).
- **CSV Export / Import:** Download all expenses as a CSV file or import expenses from a CSV. Custom categories that don’t belong to the current user fall back to "Other".
- **Consistent Error Responses:** Every error returns the same JSON shape with a clear message (see [Error Responses](#error-responses)).
- **Versioned Database Schema:** Flyway migrations for both MariaDB and PostgreSQL.
- **Dockerized Environment:** Multi-stage Docker build packaging both Spring Boot backend and MariaDB database via Docker Compose.
- **Secure API:** Spring Security + JJWT protect authenticated endpoints while keeping public access for guests.
- **API Documentation:** Interactive Swagger UI generated via SpringDoc OpenAPI.
- **Admin Panel:** An optional admin account (created from environment variables) can list users, promote or demote them, delete a user together with all their data, and trigger recurring-expense generation. Admins manage accounts, not data: they cannot see anyone's expenses.

## Tech Stack

- **Language & Framework:** Java 21 LTS, Spring Boot 4.1 (Spring Web, Spring Data JPA, Spring Security)
- **Authentication:** JWT (JJWT library)
- **Frontend:** HTML5, Tailwind CSS (CDN), Vanilla JavaScript (ES6+), Chart.js
- **Database:** MariaDB 11 (local) / PostgreSQL (live demo on Render), with schema migrations managed by Flyway
- **Build & Package:** Maven, Docker, Docker Compose
- **Testing:** JUnit 5, Mockito, MockMvc, Testcontainers
- **Documentation:** SpringDoc OpenAPI

## Architecture

```mermaid
flowchart LR
    Browser["Browser<br/>(Vanilla JS + Tailwind)"] -->|REST + JWT| Filter["JWT filter<br/>(Spring Security)"]
    Filter --> Controllers["Controllers<br/>validation, DTOs"]
    Controllers --> Services["Services<br/>business rules, ownership"]
    Services --> Repositories["Spring Data repositories<br/>derived and JPQL queries"]
    Repositories --> DB[("MariaDB / PostgreSQL")]
    Flyway["Flyway migrations"] -.->|versions the schema| DB
```

### Data Model

```mermaid
erDiagram
    USERS ||--o{ CATEGORIES : "owns custom"
    USERS ||--o{ EXPENSES : owns
    USERS ||--o{ BUDGETS : owns
    USERS ||--o{ RECURRING_EXPENSES : owns
    CATEGORIES ||--o{ EXPENSES : classifies
    CATEGORIES ||--o{ BUDGETS : limits
    CATEGORIES ||--o{ RECURRING_EXPENSES : classifies
    RECURRING_EXPENSES |o--o{ EXPENSES : generates
```

A `NULL` `user_id` means a system category or guest data.

### Project Structure

```
src/main/java/com/felipeaugdev/
├── Main.java
├── config/        OpenAPI (Swagger) configuration
├── controller/    REST endpoints: request handling and validation
├── service/       Business rules, ownership checks, scheduled jobs and seeding
├── repository/    Spring Data repositories and query projections
├── model/         JPA entities
├── dto/           Request/response objects (the API contract)
├── exception/     Domain exceptions and the global error handler
└── security/      JWT filter, token utilities, security configuration, 401/403 handlers

src/test/java/com/felipeaugdev/
├── controller/ service/ exception/ security/   unit and web-slice tests, mirroring the main packages
└── integration/                                end-to-end and schema tests (Testcontainers)
```

The layers depend in one direction: controllers call services, services call repositories, and repositories work on entities. Entities never depend on the layers above them.

### Key Design Decisions

- **Optional accounts:** guests and registered users share the same tables. Ownership is a nullable `user_id`.
- **Database-side work:** pagination, sorting, totals and budget spending are SQL queries, so a request costs roughly one page of data instead of the whole table. A composite index on `expenses (user_id, expense_date, id)` backs the main queries.
- **Versioned schema:** Flyway migrations are the single source of truth for the database structure, and Hibernate only validates it.
- **Consistent errors:** one exception handler turns domain exceptions into a uniform JSON body. Requests for another user's data return 404 instead of 403, so identifiers can't be probed.
- **DTOs:** API responses are DTOs, so internal fields (such as a password hash) can't leak.
- **Least-privilege roles:** admins manage accounts but never see expenses. Permission rules live in one place (`SecurityConfig` requires `ADMIN` for `/api/admin/**` and `/api/recurring/**`), with `@PreAuthorize` as a second lock. The role is read from the database on every request, so a demotion takes effect immediately.
- **Fail-fast configuration:** the app refuses to start without a JWT secret of at least 32 characters, instead of falling back to a public default.

## API Endpoints

Full interactive documentation is available in Swagger UI (`/swagger-ui.html`). Endpoints marked *Guest or user* work without logging in (guests only see guest data). To act as a user, send `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET`    | `/api/expenses`           | Guest or user  | Paginated list of your expenses, newest first by default. Optional params: `page`, `size`, `sort` (`field,asc` or `field,desc`; fields: `date`, `amount`, `description`, `category`, `id`) and `days` (only the last N days) |
| `POST`   | `/api/expenses`           | Guest or user  | Create an expense (set `recurring` and `frequencyDays` for a repeating one) |
| `PUT`    | `/api/expenses/{id}`      | Guest or user  | Update one of your expenses |
| `DELETE` | `/api/expenses/{id}`      | Guest or user  | Delete one of your expenses |
| `GET`    | `/api/expenses/category-totals` | Guest or user | Spending aggregated by category (optional `days`) |
| `GET`    | `/api/expenses/monthly-report`  | Guest or user | Month-over-month report metrics |
| `GET`    | `/api/expenses/export`    | Guest or user  | Download your expenses as a CSV file |
| `POST`   | `/api/expenses/import`    | Guest or user  | Import expenses from a CSV (multipart field `file`) |
| `GET`    | `/api/categories`         | Guest or user  | List system categories plus your own |
| `POST`   | `/api/categories`         | Login required | Create a custom category |
| `GET`    | `/api/budgets`            | Login required | List your budgets with spent, remaining and percentage for the current month (guests get an empty list) |
| `POST`   | `/api/budgets`            | Login required | Create or update the budget for a category |
| `DELETE` | `/api/budgets/{id}`       | Login required | Delete one of your budgets |
| `POST`   | `/api/recurring/generate` | Admin          | Manually trigger generation of due recurring expenses (it also runs automatically every night) |
| `GET`    | `/api/admin/users`        | Admin          | Paginated list of users (only id, username and role). Optional `page` and `size` (max 100) |
| `PUT`    | `/api/admin/users/{id}/role` | Admin       | Promote or demote a user. Body: `{"role": "USER"}` or `{"role": "ADMIN"}`. Admins cannot change their own role |
| `DELETE` | `/api/admin/users/{id}`   | Admin          | Delete a user and all their data. Admins cannot delete themselves, and other admins must be demoted first |

### Authentication Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Create a new user account |
| `POST` | `/api/auth/login`    | Obtain a JWT token |

*(A request without a token is treated as a guest. A request with an invalid or expired token is rejected with 401.)*

### Error Responses

Errors share one JSON shape:

```json
{
  "status": 404,
  "error": "Not Found",
  "message": "Budget not found",
  "timestamp": "2026-11-23T14:02:11.482Z"
}
```

Validation errors (400) also include a `fieldErrors` object mapping each invalid field to its message.

| Status | Meaning |
| :--- | :--- |
| `400` | Invalid input (validation failure, unknown category, empty upload) |
| `401` | Login required, or the token is missing, invalid or expired |
| `403` | Logged in but not allowed (for example a regular user calling an admin endpoint, or an admin changing their own role) |
| `404` | Not found, or it belongs to another user |
| `409` | Conflict with existing data (for example a duplicate category name) |

## Getting Started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows/macOS, includes Docker Compose) or [Docker Engine + Docker Compose](https://docs.docker.com/engine/install/) (Linux). Make sure Docker is running before using the commands or scripts below.

### Running the Application

1. **Clone the repository:**
   ```bash
   git clone https://github.com/felipeaugdev/expense-tracker.git
   cd expense-tracker
   ```

2. **Start the stack:**
   ```bash
   docker compose up -d
   ```

3. **Access the application:**
   - **Web Dashboard:** `http://localhost:8080/`
   - **Swagger UI:** `http://localhost:8080/swagger-ui.html`
   - **REST API Base:** `http://localhost:8080/api/expenses`
   *(Local SQL logs: Activate the `dev` Spring profile (`SPRING_PROFILES_ACTIVE=dev` or `--spring.profiles.active=dev`) to log SQL statements and bound parameters.)*

4. **Stop the stack:**
   ```bash
   docker compose down
   ```
   *(Run `docker compose down -v` to also remove the persistent database volume.)*

### Alternative: One-click start scripts

Instead of typing Docker commands, you can use the provided scripts:

- **Windows:** double-click `start.bat`
- **Linux:** run `./start.sh` in a terminal (or right-click → “Run in Terminal”)

The script starts the stack, waits until the app is ready, opens the browser, and stops everything automatically when you press any key (Windows) or Enter (Linux) in the terminal. The scripts are wrappers around Docker Compose, so the same prerequisite applies.

### Configuration

Settings are environment variables. With Docker Compose, put them in a `.env` file (copy `.env.example`).

| Variable | Required | Description |
| :--- | :--- | :--- |
| `JWT_SECRET` | Yes (Compose provides a dev-only default) | Random string of at least 32 characters that signs login tokens, for example `openssl rand -hex 32`. Anyone who knows it can forge logins, so use a unique value for every public deployment and never commit it |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | No | Creates an admin account on startup if the username is free (password: 12+ characters) |
| `DB_URL`, `DB_USER`, `DB_PASS` | When not using Compose | Database connection |
| `DB_PORT`, `APP_PORT` | No | Host ports for the database (default 3306) and the app (default 8080) |
| `DB_DRIVER` | Only for PostgreSQL | JDBC driver class. Defaults to MariaDB (`org.mariadb.jdbc.Driver`). Set it to `org.postgresql.Driver` when `DB_URL` points to PostgreSQL, as on the live demo |

The app refuses to start if `JWT_SECRET` is missing or shorter than 32 characters. When running outside Docker Compose, set `JWT_SECRET` in your environment.

### Admin account (optional)

Registration only creates regular users. To get an admin, set `ADMIN_USERNAME` and `ADMIN_PASSWORD` (12+ characters) in your `.env` file (see `.env.example`). The account is created on startup if the username is free. Existing accounts are never modified. Admins can list users, change roles, delete users with their data, and trigger recurring-expense generation, but they cannot see anyone's expenses.

The live demo has no public admin credentials.

## Troubleshooting

- **"ports are not available" when starting the stack:** another program already uses the database port. Copy `.env.example` to `.env` and set a different one, for example `DB_PORT=3307`. The application itself is not affected, because it reaches the database inside Docker's network.
- **The page does not load, or the app container keeps restarting:** read the application log with `docker compose logs app` and look for the last `Caused by:` line.
- **The app fails to start after pulling updates:** the persistent database volume may come from an older version. For a throwaway local database, reset it with `docker compose down -v`. Backup your expenses to a CSV file with the Export button if you want to preserve them.

## Database & Migrations

The database schema is versioned with [Flyway](https://flywaydb.org/). Migration scripts live in `src/main/resources/db/migration/`, with one folder per supported database (`mariadb/` and `postgresql/`); the right one is chosen automatically. Migrations run on startup, and Hibernate only validates that the entities match the schema (`ddl-auto=validate`).

**To change the schema,** add `V<next number>__short_description.sql` to both folders. Never edit a migration that has already been applied; add a new one instead.

**Existing databases:** a database created before Flyway was introduced is baselined at version 1 automatically, so there's nothing to do. If you created your local database before custom categories became per-user and see "Failed to create category" when two users pick the same name, reset it with `docker compose down -v` (after backing up your data).

### Live Demo Database

The live demo uses a PostgreSQL database on Render's free tier. Free databases expire periodically. When that happens, a new empty one is created and Flyway rebuilds the schema on the next start. Demo data can disappear at any time, so don't enter anything real.

## Testing

Most of what can break in this app lives in SQL, constraints and security, so the suite favors a real database over mocks.

| Layer | Tools | What it proves |
| :--- | :--- | :--- |
| Unit | JUnit 5, Mockito | Service rules in isolation |
| Web slice | `@WebMvcTest`, MockMvc | Controller wiring, JSON and status codes |
| Integration | `@SpringBootTest`, MockMvc, Testcontainers (MariaDB) | Real behavior through the security filters: ownership, pagination, sorting, totals, budgets and error responses |
| Schema | Testcontainers (MariaDB and PostgreSQL) | Migrations build the schema, constraints and indexes on both databases |

### Running Tests

Requires JDK 21+ and a running Docker daemon (Testcontainers starts throwaway MariaDB and PostgreSQL containers; the first run downloads their images):

```bash
mvn test
```

The same suite runs on GitHub Actions (see the badge above).