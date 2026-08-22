# Employee CRUD

[![CI](https://github.com/kavix/becs31213-springboot-employee-crud/actions/workflows/ci.yml/badge.svg)](https://github.com/kavix/becs31213-springboot-employee-crud/actions/workflows/ci.yml)

A clean, versioned Spring Boot REST API and responsive static frontend for managing employee records. The application uses Spring Data JPA for persistence, validates incoming requests, and returns consistent HTTP responses for common error cases.

## Highlights

- Versioned REST endpoints under `/api/v1/employees`.
- Explicit request and response DTOs so the persistence model is not exposed as the public API.
- Constructor-based dependency injection and transaction boundaries.
- Validation for names and email addresses, including case-insensitive duplicate protection.
- Consistent `ProblemDetail` responses for validation, not-found, malformed-request, and conflict errors.
- Deterministic employee ordering by last name, first name, and ID.
- Responsive, accessible frontend with loading, empty, success, and error states.
- Repeatable tests using an isolated in-memory H2 database.
- Environment-driven database configuration for local development and deployment.

## Technology

| Layer | Technology |
| --- | --- |
| Backend | Java 17+, Spring Boot 4, Spring Web MVC |
| Persistence | Spring Data JPA, Hibernate, MySQL |
| Testing | JUnit, Spring Boot Test, MockMvc, H2 |
| Frontend | Semantic HTML, modern CSS, vanilla JavaScript |
| Build | Maven Wrapper |

## Requirements

Install Java 17 or newer. A local MySQL instance is only required when running the backend outside the test profile; the automated test suite uses H2.

## Run locally

### 1. Start the backend

Set the database values if they differ from the defaults:

```bash
export DB_URL='jdbc:mysql://localhost:3306/crud_db?createDatabaseIfNotExist=true&serverTimezone=UTC'
export DB_USERNAME='root'
export DB_PASSWORD='your-password'

./mvnw spring-boot:run
```

The API starts on `http://localhost:8080`.

### 2. Run everything with Docker Compose

For a reproducible API and MySQL setup, copy the environment template, replace the placeholder passwords, and start the stack:

```bash
cp .env.example .env
docker compose up --build
```

The included frontend remains a static site and can be served separately as described below.

### Pull the published GHCR image

Every push to `master` or `main` publishes the backend image to GitHub Container Registry. Version tags are also published when a Git tag matching `v*.*.*` is pushed.

```bash
docker pull ghcr.io/kavix/becs31213-springboot-employee-crud:latest

docker run --rm -p 8080:8080 \
  -e DB_URL='jdbc:mysql://host.docker.internal:3306/crud_db?serverTimezone=UTC' \
  -e DB_USERNAME='root' \
  -e DB_PASSWORD='your-password' \
  ghcr.io/kavix/becs31213-springboot-employee-crud:latest
```

Available tags include `latest` on the default branch, the branch or release tag name, and an immutable `sha-<commit>` tag. The package page is available at [GHCR](https://github.com/kavix/becs31213-springboot-employee-crud/pkgs/container/becs31213-springboot-employee-crud).

### 3. Start the frontend

In a second terminal, serve the static frontend over HTTP:

```bash
python3 -m http.server 5500 --directory frontend
```

Open `http://localhost:5500` in a browser. The frontend uses the local API by default. To point it at another backend, define `window.APP_API_BASE_URL` before loading `script.js`; the value should be the backend origin, such as `https://api.example.com`.

### 4. Run the test suite

```bash
./mvnw test
```

Tests activate the `test` profile and do not require MySQL.

## Configuration

The backend reads deployment-sensitive values from environment variables. Defaults are suitable for a local MySQL installation, but credentials should always be supplied through the deployment environment rather than committed to source control.

| Variable | Default | Purpose |
| --- | --- | --- |
| `DB_URL` | `jdbc:mysql://localhost:3306/crud_db?...` | JDBC connection URL |
| `DB_USERNAME` | `root` | Database username |
| `DB_PASSWORD` | empty | Database password |
| `JPA_DDL_AUTO` | `update` | Hibernate schema strategy |
| `JPA_SHOW_SQL` | `false` | Enable SQL logging when troubleshooting |
| `APP_CORS_ALLOWED_ORIGINS` | `http://localhost:5500,http://127.0.0.1:5500` | Allowed frontend origins |

For production, use a migration-based schema strategy and set `JPA_DDL_AUTO=validate` after the schema has been provisioned.

## API reference

All endpoints accept and return JSON. The request payload for create and update operations is:

```json
{
  "firstName": "Ada",
  "lastName": "Lovelace",
  "email": "ada@example.com"
}
```

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| `POST` | `/api/v1/employees` | Create an employee | `201 Created` |
| `GET` | `/api/v1/employees` | List all employees | `200 OK` |
| `GET` | `/api/v1/employees/{id}` | Retrieve one employee | `200 OK` |
| `PUT` | `/api/v1/employees/{id}` | Replace an employee | `200 OK` |
| `DELETE` | `/api/v1/employees/{id}` | Delete an employee | `204 No Content` |

Example request:

```bash
curl -i -X POST http://localhost:8080/api/v1/employees \
  -H 'Content-Type: application/json' \
  -d '{"firstName":"Ada","lastName":"Lovelace","email":"ada@example.com"}'
```

A missing employee returns `404 Not Found`. An invalid payload returns `400 Bad Request`, and a duplicate email returns `409 Conflict` with a [Problem Details](https://www.rfc-editor.org/rfc/rfc9457) response.

## Project structure

```text
src/main/java/com/kodegas/employeecrud/
├── controller/      HTTP endpoints and request validation
├── dto/             API request and response records
├── exception/       Typed exceptions and global error handling
├── model/           JPA entities
├── repository/      Spring Data persistence interfaces
└── service/         Application use cases and business rules

frontend/             Static employee directory UI
.github/workflows/    Continuous integration workflow
```

## License

No license has been selected for this repository yet. Add one before distributing the project publicly if you want to define reuse and contribution permissions.
