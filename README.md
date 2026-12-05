# Safe AI Take Home Assignment

## 1. Clone the Repository

```bash
git clone https://github.com/souravsaraf123/basic-ai-chat.git
cd basic-ai-chat
```

## 2. Start the Web App

With Node.js 24, npm, curl, and Docker with Compose available, run:

```bash
./run.sh
```

The script creates missing environment files, installs dependencies, starts Postgres, seeds the dataset, and opens the app at `http://127.0.0.1:5173`. Press Ctrl+C to stop the API and UI. Postgres stays running for the tests.

## 3. Run Tests

After `./run.sh` has seeded Postgres, run this from the repository root:

```bash
./test.sh
```

The API tests cover invalid filters, an empty result, 30 rows for one service, and six rows for three services over two dates.

## Final Anomalies

The [final data notes](anomalies%20in%20the%20data.txt) identify four anomalies in [service-usage.json](service-usage.json).

- **Duplicate record** — The October 12 `payments-api` row appears twice, bringing the source file to 241 rows instead of 240.
- **Missing latency** — `p95_ms` is null for `media-resize` on October 5 and `auth-api` on October 15.
- **Negative cost** — `search` has a cost of −$130.28 on October 9.
- **Mislabeled service** — On October 19, `Payments-API` appears alongside `payments-api`, and `web-gateway` is missing. The seed script treats the mislabeled row as `web-gateway`.

## Tech Stack

- Type-safe API client wiring between React and Hono
- Drizzle ORM with PostgreSQL
- Zod validation
- TanStack Router
- Tailwind CSS and shadcn/ui components
- API request logging, CORS, compression, and rate limiting
- Hot reload for API and UI development

## Project Structure

- [`api/`](api/) contains the Hono API and database code. Run `npm start` from `api/` to start the server at `http://localhost:3000` by default.
- [`ui/`](ui/) contains the React frontend. Run `npm start` from `ui/` to start the Vite dev server at `http://localhost:5173` by default.

## License

MIT License - you are free to use, modify, and distribute this project.
