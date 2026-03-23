// tests/books.api.test.js
// Integration tests — test the full HTTP layer
// Mocks the DB so no real Postgres needed

jest.mock("../src/db/pool", () => ({
  query: jest.fn(),
}));

jest.mock("../src/db/migrations/init", () => jest.fn().mockResolvedValue());

const request = require("supertest");
const pool = require("../src/db/pool");
const app = require("../src/app");

beforeEach(() => {
  jest.clearAllMocks();
});

const mockBooks = [
  { id: 1, title: "Clean Code", author: "Robert C. Martin", genre: "Programming", year: 2008, available: true },
  { id: 2, title: "Design Patterns", author: "Gang of Four", genre: "Programming", year: 1994, available: false },
];

// ── GET /api/books ────────────────────────────────────────────
describe("GET /api/books", () => {
  test("returns 200 with list of books", async () => {
    pool.query.mockResolvedValue({ rows: mockBooks });

    const res = await request(app).get("/api/books");

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(2);
    expect(res.body.books).toHaveLength(2);
  });

  test("returns 200 with empty array when no books", async () => {
    pool.query.mockResolvedValue({ rows: [] });

    const res = await request(app).get("/api/books");

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(0);
  });

  test("returns 500 when DB throws error", async () => {
    pool.query.mockRejectedValue(new Error("DB connection lost"));

    const res = await request(app).get("/api/books");

    expect(res.status).toBe(500);
    expect(res.body.error).toBe("Failed to fetch books");
  });
});

// ── GET /api/books/:id ────────────────────────────────────────
describe("GET /api/books/:id", () => {
  test("returns 200 with book when found", async () => {
    pool.query.mockResolvedValue({ rows: [mockBooks[0]] });

    const res = await request(app).get("/api/books/1");

    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Clean Code");
  });

  test("returns 404 when book not found", async () => {
    pool.query.mockResolvedValue({ rows: [] });

    const res = await request(app).get("/api/books/999");

    expect(res.status).toBe(404);
    expect(res.body.error).toContain("not found");
  });
});

// ── POST /api/books ───────────────────────────────────────────
describe("POST /api/books", () => {
  test("creates book and returns 201", async () => {
    const newBook = { id: 5, title: "Docker Deep Dive", author: "Nigel Poulton", genre: "DevOps", year: 2023, available: true };
    pool.query.mockResolvedValue({ rows: [newBook] });

    const res = await request(app)
      .post("/api/books")
      .send({ title: "Docker Deep Dive", author: "Nigel Poulton", genre: "DevOps", year: 2023 });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Docker Deep Dive");
    expect(res.body.id).toBe(5);
  });

  test("returns 400 when title is missing", async () => {
    const res = await request(app)
      .post("/api/books")
      .send({ author: "Someone" });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("title and author are required");
  });

  test("returns 400 when author is missing", async () => {
    const res = await request(app)
      .post("/api/books")
      .send({ title: "Some Book" });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("title and author are required");
  });
});

// ── PUT /api/books/:id ────────────────────────────────────────
describe("PUT /api/books/:id", () => {
  test("updates book and returns 200", async () => {
    const updated = { ...mockBooks[0], available: false };
    pool.query.mockResolvedValue({ rows: [updated] });

    const res = await request(app)
      .put("/api/books/1")
      .send({ available: false });

    expect(res.status).toBe(200);
    expect(res.body.available).toBe(false);
  });

  test("returns 404 when book not found", async () => {
    pool.query.mockResolvedValue({ rows: [] });

    const res = await request(app)
      .put("/api/books/999")
      .send({ available: false });

    expect(res.status).toBe(404);
  });
});

// ── DELETE /api/books/:id ─────────────────────────────────────
describe("DELETE /api/books/:id", () => {
  test("deletes book and returns 200", async () => {
    pool.query.mockResolvedValue({ rowCount: 1 });

    const res = await request(app).delete("/api/books/1");

    expect(res.status).toBe(200);
    expect(res.body.message).toContain("deleted successfully");
  });

  test("returns 404 when book not found", async () => {
    pool.query.mockResolvedValue({ rowCount: 0 });

    const res = await request(app).delete("/api/books/999");

    expect(res.status).toBe(404);
  });
});

// ── GET /health ───────────────────────────────────────────────
describe("GET /health", () => {
  test("returns 200 when DB is connected", async () => {
    pool.query.mockResolvedValue({ rows: [{ "?column?": 1 }] });

    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("UP");
    expect(res.body.database).toBe("connected");
  });

  test("returns 503 when DB is down", async () => {
    pool.query.mockRejectedValue(new Error("connection refused"));

    const res = await request(app).get("/health");

    expect(res.status).toBe(503);
    expect(res.body.status).toBe("DOWN");
    expect(res.body.database).toBe("unreachable");
  });
});

// ── 404 handler ───────────────────────────────────────────────
describe("Unknown routes", () => {
  test("returns 404 for unknown route", async () => {
    const res = await request(app).get("/api/unknown");

    expect(res.status).toBe(404);
    expect(res.body.error).toContain("not found");
  });
});