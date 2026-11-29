# Ostigt

A self-hosted cheese journal. `backend/` is the Spring Boot API and `web/` is the React frontend. They are built and hosted separately.

## Frontend

React 19, TypeScript, Vite, React-Bootstrap (themed from the design in `cheese-ratings.pen`), TanStack Query, react-hook-form + Zod, axios. Node 24 and pnpm.

```
web/src/
  config/clients/  httpClient (axios + CSRF), OstigtClient (typed API calls), ClientHelper (errors)
  dto/<Feature>/   I<Name>DTO wire types + mapping to/from domain (toCheese, from)
  domain/<Feature>/ domain types used by the UI (Cheese, Tasting, SaveCheese, CheeseFilter, …)
  hooks/           react-query hooks: call the client, map DTO <-> domain
  forms/           Zod schemas and form <-> domain conversion
  components/, pages/, constants/, utils/, styles/
```

Request DTOs always contain every field. "No value" is `null`, never `undefined`.

The app is served under `/ostigt/` (Vite `base` in `vite.config.ts`; the router's `basename` follows it).

### Run locally

Start the backend with the `dev` profile first, then:

```bash
cd web && pnpm install && pnpm dev
```

Open http://localhost:5173/ostigt/ and log in as `admin` / `admin`. Vite proxies `/api` to `localhost:8080`, so cookies are same-origin in dev.

### Checks

```bash
cd web && pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

### Production build

Set `VITE_API_URL` to the API's address when building, e.g. `VITE_API_URL=https://api.tenje.se pnpm build`. Production builds are done by GitHub Actions (see Hosting).

## Backend

Spring Boot 4.2, Java 21, Postgres 17, Gradle (Kotlin DSL). There is no JPA: data access is plain SQL through Spring's `JdbcClient`. Code is split by feature, then by layer:

```
backend/src/main/java/app/ostigt/
  auth/    api/controller, api/dto, config, domain, repository, repository/mapper, service
  cheese/  api/controller, api/dto, api/validation, domain, repository, repository/mapper, service
  common/  api (error handling), exception, sql (SqlFile loader)
backend/src/main/resources/
  sql/{user,cheese,type,tasting}/*.sql      one query per file
  db/migration/                             Flyway schema migrations
```

- **domain:** plain Java records (`Cheese`, `Tasting`, `AppUser`).
- **repository:** loads its queries with `SqlFile.load("cheese/find-by-id")` and binds parameters by name (`:ownerId`).
- **repository/mapper:** `RowMapper`s that turn result rows into domain records.

To add a query, create the `.sql` file, load it into a constant in the repository, and map the result with a row mapper.

### Run locally

Docker must be running.

```bash
cd backend && ./gradlew bootRun --args='--spring.profiles.active=dev'
```

The `dev` profile starts Postgres from `docker-compose.yml`, runs the Flyway migrations, and creates the user `admin` / `admin`. It also allows CORS from `http://localhost:5173` and turns off the `Secure` cookie flag.

### Tests

```bash
cd backend && ./gradlew test
```

These are integration tests against a Postgres Testcontainer, so they also need Docker.

### Run in Docker

```bash
OSTIGT_ADMIN_USERNAME=me OSTIGT_ADMIN_PASSWORD='something-long' docker compose --profile app up --build
```

| Env var | Purpose |
|---|---|
| `OSTIGT_ADMIN_USERNAME`, `OSTIGT_ADMIN_PASSWORD` | Create the first user when the user table is empty. Startup fails if no users exist and these are unset. You can remove them once the user exists. |
| `OSTIGT_CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins, e.g. `https://tenje.se`. |
| `OSTIGT_COOKIE_SECURE` | Defaults to `true`. Only set it to `false` for plain-HTTP testing. |
| `OSTIGT_COOKIE_DOMAIN` | Parent domain shared by the frontend and API, e.g. `tenje.se`. Applies to both the session and CSRF cookies. Leave unset in dev. |
| `POSTGRES_PASSWORD` | Database password, defaults to `ostigt`. Change it in production. |
| `OSTIGT_API_PORT` | Host port for the API, defaults to `8080`. |

## API

Everything is under `/api` and needs a session, except `/api/auth/csrf`, `/api/auth/login` and `/actuator/health`. Errors come back as RFC 9457 problem details. Validation errors include an extra `errors` map (field → message).

| Method | Path | |
|---|---|---|
| GET | `/api/auth/csrf` | Sets the `XSRF-TOKEN` cookie. Call it once on app start. |
| POST | `/api/auth/login` | Form-encoded `username`, `password`. Returns 204 with a `SESSION` cookie, or 401. |
| POST | `/api/auth/logout` | 204 |
| GET | `/api/auth/me` | `{ username }` |
| GET | `/api/cheeses?q=&milk=&type=&sort=` | `milk`: `COW` `GOAT` `SHEEP` `BUFFALO` `MIXED`. `type` can be repeated; a cheese matches if it has any of them. `sort`: `rating` (default), `name` (Swedish order) or `recent`. |
| GET | `/api/cheeses/{id}` | Detail, with tastings newest first. |
| POST | `/api/cheeses` | Only `name` is required. Optional `firstTasting` saves the first tasting in the same request. |
| PUT | `/api/cheeses/{id}` | Replaces the cheese fields and types. |
| DELETE | `/api/cheeses/{id}` | Also deletes its tastings. |
| POST | `/api/cheeses/{id}/tastings` | `{ tastedOn?, rating?, notes?, price?, whereBought? }`. `rating` is 0.5–5 in steps of 0.5. `tastedOn` defaults to today. |
| PUT / DELETE | `/api/tastings/{id}` | |

A cheese can have several **types** from a fixed list. In API and database order they are `FRESH` (färskost), `BLOOMY_RIND` (vitmögel), `WASHED_RIND` (kittost), `BLUE` (blåmögel), `SEMI_SOFT`, `SEMI_HARD`, `HARD`, `EXTRA_HARD` (grana), `PASTA_FILATA`, `BRINED` (saltlagrad) and `WHEY` (mesost). The Swedish labels live in `web/src/constants/cheese.ts`.

The DTOs are in `*/api/dto/*DTO.java`. Mirror them by hand in the frontend.

### Calling it from the frontend

- Send every request with `credentials: 'include'`.
- For POST, PUT and DELETE, copy the `XSRF-TOKEN` cookie value into an `X-XSRF-TOKEN` header. The token changes after login, so read the cookie on each request rather than caching it.
- Host the frontend and API under the same parent domain, e.g. `tenje.se` and `api.tenje.se`, and set `OSTIGT_COOKIE_DOMAIN=tenje.se`. This keeps the cookies first-party (`SameSite=Lax`) and lets the frontend read the CSRF cookie. Alternatively, have the web server proxy `/api` to the backend so everything is same-origin.

## Hosting

| Part | Where | How |
|---|---|---|
| Start page `tenje.se/` | `bjorntp/bjorntp.github.io` (user site, custom domain `tenje.se`) | Separate repo. |
| Journal `tenje.se/ostigt/` | GitHub Pages project site of this repo | `.github/workflows/pages.yml` runs lint, tests and the build on every push to `main` that touches `web/`. Because `tenje.se` is the user site's custom domain, this project site is served at `tenje.se/ostigt/`. `404.html` is a copy of `index.html` so deep links work. |
| API `api.tenje.se` | Docker on `systemet-vm` (192.168.1.39), in `~/ostigt`, host port `3002` | `git pull && docker compose --profile app up -d --build`. The home nginx terminates TLS for `api.tenje.se` and proxies to `192.168.1.39:3002`. |

DNS: `api.tenje.se` is a CNAME to `api.bjorntp.com` (dynamic DNS). The reverse proxy must accept the host `api.tenje.se` and have a certificate for it.

Production environment for the API (e.g. in a `.env` next to `docker-compose.yml`, which is gitignored):

```bash
OSTIGT_ADMIN_USERNAME=…
OSTIGT_ADMIN_PASSWORD=…
OSTIGT_CORS_ALLOWED_ORIGINS=https://tenje.se
OSTIGT_COOKIE_DOMAIN=tenje.se
POSTGRES_PASSWORD=…
```

### Not done yet

- Photo upload. The `cheese.photo_key` column is reserved; the plan is presigned uploads to object storage such as Cloudflare R2.
- Managing users through the API.
- Rate limiting on login. Do this at the reverse proxy for now.
- Pagination. The list is filtered in memory, which is fine for a personal journal.
