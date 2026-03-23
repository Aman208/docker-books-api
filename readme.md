# Books API — Node.js Docker Example

A simple Books REST API built with Express.js, fully containerised with Docker.

### Key Docker Concepts Applied in This Project
- Multi-stage build — Stage 1 installs deps, Stage 2 is the clean runtime. Final image is only ~180MB instead of 600MB+.

- Layer caching — package.json is copied and npm install runs before COPY src — so dependencies are cached and only rebuilt when package.json changes, not every time you change code.

- Non-root user — appuser is created and the app runs as them, not as root. Security best practice.

- HEALTHCHECK — Docker pings /health every 30 seconds. Container gets marked unhealthy if it fails 3 times.

- Graceful shutdown — server.js listens for SIGTERM (sent by docker stop) and closes the HTTP server cleanly before exiting — you saw this in the test output: SIGTERM received. Shutting down gracefully...

- ENTRYPOINT exec form — ["node", "src/server.js"] instead of "node src/server.js" — ensures the process is PID 1 and receives signals directly from Docker.

- .dockerignore — node_modules, .env, logs, and editor files are excluded so they never enter the build context.

---

## Project Structure

```
nodejs-docker-app/
├── src/
│   ├── server.js              # Entry point — starts HTTP server
│   ├── app.js                 # Express app setup, middleware, routes
│   ├── routes/
│   │   └── bookRoutes.js      # Route definitions
│   ├── controllers/
│   │   └── bookController.js  # Request handlers
│   └── data/
│       └── bookStore.js       # In-memory data store
├── Dockerfile                 # Multi-stage Docker build
├── .dockerignore              # Files excluded from build context
├── docker-compose.yml         # Run with one command
└── package.json
```

---

## Run Locally (without Docker)

```bash
npm install
npm start
# Server on http://localhost:3000
```

---

## Docker Commands

### Build the image
```bash
docker build -t books-api:1.0 .
```

### Run the container
```bash
docker run -d \
  --name books-api \
  -p 3000:3000 \
  books-api:1.0
```

### Run with Docker Compose
```bash
docker compose up -d          # start
docker compose logs -f        # stream logs
docker compose down           # stop and remove
```

### Useful commands
```bash
docker ps                          # see running containers
docker logs books-api              # see app logs
docker exec -it books-api sh       # open shell inside container
docker inspect books-api           # full container metadata
docker image history books-api:1.0 # see image layers and sizes
```

---

## API Reference

| Method | Endpoint             | Description              |
|--------|----------------------|--------------------------|
| GET    | /health              | Health check             |
| GET    | /api/books           | Get all books            |
| GET    | /api/books?genre=X   | Filter by genre          |
| GET    | /api/books?available=true | Filter by availability|
| GET    | /api/books/:id       | Get book by ID           |
| POST   | /api/books           | Create a new book        |
| PUT    | /api/books/:id       | Update a book            |
| DELETE | /api/books/:id       | Delete a book            |

### Example Requests

```bash
# Health check
curl http://localhost:3000/health

# Get all books
curl http://localhost:3000/api/books

# Filter books
curl "http://localhost:3000/api/books?genre=Programming"
curl "http://localhost:3000/api/books?available=true"

# Get single book
curl http://localhost:3000/api/books/1

# Create a book
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title":"Docker Deep Dive","author":"Nigel Poulton","genre":"DevOps","year":2023}'

# Update a book
curl -X PUT http://localhost:3000/api/books/1 \
  -H "Content-Type: application/json" \
  -d '{"available": false}'

# Delete a book
curl -X DELETE http://localhost:3000/api/books/2
```