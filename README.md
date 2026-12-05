# Basic AI Chat

A simple full-stack starter with a **React** frontend, a **Hono** API, and a **Postgres** database. Postgres runs in Docker so you do not need to install it directly on your machine.

## Project Structure

- `api` - Hono backend API, Drizzle ORM, PostgreSQL
- `ui` - React frontend, Vite, TanStack Router, Tailwind CSS, shadcn/ui
- `api/docker-compose.yml` - Local Postgres database for development

## Prerequisites

Install these once:

- [Node.js](https://nodejs.org/) 24 LTS
- npm
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) or Docker Engine with Docker Compose

You do not need to install Postgres locally.

This repo includes `.nvmrc` files in `api` and `ui` with `v24`, so tools like `nvm` and `fnm` can switch Node versions automatically when you enter those folders.

## Quick Start

From the project root, run:

```bash
./run.sh
```

The script creates missing environment files, installs dependencies, starts Postgres, prepares and seeds the database, and opens the UI in your browser. Press Ctrl+C to stop the API and UI. Postgres stays running in Docker.

### Manual setup

### 1. Clone the Repository

```bash
git clone https://github.com/souravsaraf123/basic-ai-chat.git
cd basic-ai-chat
```

### 2. Start Postgres

From the project root, enter `api/`, copy the example settings if `.env` does not exist, and start Postgres:

```bash
cd api
test -f .env || cp .env.example .env
docker compose up -d
```

Compose automatically loads `.env` when run from `api/`. It publishes Postgres on local loopback using `DB_PORT` and stores its data in a Docker volume. Use `DB_HOST=localhost` for the API running on your machine.

The default local database credentials are:

```env
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=test1
```

### 3. Start the API

In the same terminal, from `api/`:

```bash
npm install
npm run seedDatabase
npm start
```

The API runs at `http://localhost:3000`.

### 4. Start the UI

In a second terminal:

```bash
cd ui
npm install
cp .env.start.example .env.start
npm start
```

The UI runs at `http://localhost:5173`.

## Mental Model

Yes, during local development you still have two app servers:

- The API server: `http://localhost:3000`
- The UI dev server: `http://localhost:5173`

Docker is only running the database:

```text
Browser -> Vite UI -> Hono API -> Docker Postgres
```

This keeps the beginner workflow easy to debug. You get normal Node/Vite hot reload locally, while Docker removes the need to install and manage Postgres on your machine.

## Daily Development

After the first setup, start the database and API from `api/`:

```bash
cd api
docker compose up -d
npm start
```

And start the UI in another terminal:

```bash
cd ui
npm start
```

To stop Postgres, run this from `api/`:

```bash
docker compose down
```

To stop Postgres and delete the local database data:

```bash
docker compose down -v
```

Postgres uses `DB_USER`, `DB_PASSWORD`, and `DB_NAME` to initialize an empty volume. If you change these settings for an existing volume, update the database directly to preserve its data. Use `down -v` only when you intend to delete the local database and initialize it again.

## Environment Files

The repository includes safe example files:

- `api/.env.example`
- `ui/.env.start.example`

Copy them to real env files during setup. Real env files are ignored by git.

## Available Scripts

### API

- `npm start` - Start the API server in watch mode
- `npm run compile` - Type-check the TypeScript code
- `npm run format` - Format code using Prettier
- `npm run test` - Run tests
- `npm run db:push` - Push the Drizzle schema to the database
- `npm run db:generate` - Generate database migrations
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Drizzle Studio
- `npm run seedDatabase` - Push schema changes and seed initial data
- `npm test` - Run the service usage API tests against the configured Postgres database. Start Postgres and seed the dataset first.

### UI

- `npm start` - Start the Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview the production build
- `npm run compile` - Type-check the TypeScript code
- `npm run format` - Format code using Prettier

## What's Included

- Type-safe API client wiring between React and Hono
- Drizzle ORM with PostgreSQL
- Zod validation
- TanStack Router
- Tailwind CSS and shadcn/ui components
- API request logging, CORS, compression, and rate limiting
- Hot reload for API and UI development

## Full Docker Later

This setup intentionally Dockerizes only Postgres. A full Docker Compose stack for Postgres, API, and UI can be added later for demos or deployment-like local testing, but it adds more moving parts for day-to-day development.

## License

MIT License - you are free to use, modify, and distribute this project.
