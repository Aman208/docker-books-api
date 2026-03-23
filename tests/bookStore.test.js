// tests/bookStore.test.js
// Unit tests — test the store functions directly
// We mock the DB pool so no real Postgres is needed

jest.mock("../src/db/pool", () => ({
  query: jest.fn(),
}));

const pool = require("../src/db/pool");
const store = require("../src/data/bookStore");

// Reset all mocks before each test — clean slate every time
beforeEach(() => {
  jest.clearAllMocks();
});

// ── getAll ────────────────────────────────────────────────────
describe("getAll", () => {
  test("returns all books when no filters applied", async () => {
    const mockBooks = [
      { id: 1, title: "Clean Code", author: "Robert C. Martin" },
      { id: 2, title: "Design Patterns", author: "Gang of Four" },
    ];
    pool.query.mockResolvedValue({ rows: mockBooks });

    const result = await store.getAll();

    expect(result).toEqual(mockBooks);
    expect(pool.query).toHaveBeenCalledTimes(1);
  });

  test("applies genre filter when provided", async () => {
    pool.query.mockResolvedValue({ rows: [] });

    await store.getAll({ genre: "Programming" });

    const [query, params] = pool.query.mock.calls[0];
    expect(query).toContain("WHERE");
    expect(query).toContain("LOWER(genre)");
    expect(params).toContain("Programming");
  });

  test("applies available filter when provided", async () => {
    pool.query.mockResolvedValue({ rows: [] });

    await store.getAll({ available: true });

    const [query, params] = pool.query.mock.calls[0];
    expect(query).toContain("available");
    expect(params).toContain(true);
  });
});

// ── getById ───────────────────────────────────────────────────
describe("getById", () => {
  test("returns book when found", async () => {
    const mockBook = { id: 1, title: "Clean Code" };
    pool.query.mockResolvedValue({ rows: [mockBook] });

    const result = await store.getById(1);

    expect(result).toEqual(mockBook);
    expect(pool.query).toHaveBeenCalledWith(
      "SELECT * FROM books WHERE id = $1",
      [1]
    );
  });

  test("returns null when book not found", async () => {
    pool.query.mockResolvedValue({ rows: [] });

    const result = await store.getById(999);

    expect(result).toBeNull();
  });
});

// ── create ────────────────────────────────────────────────────
describe("create", () => {
  test("inserts a new book and returns it", async () => {
    const newBook = {
      id: 5,
      title: "Docker Deep Dive",
      author: "Nigel Poulton",
      genre: "DevOps",
      year: 2023,
      available: true,
    };
    pool.query.mockResolvedValue({ rows: [newBook] });

    const result = await store.create({
      title: "Docker Deep Dive",
      author: "Nigel Poulton",
      genre: "DevOps",
      year: 2023,
    });

    expect(result).toEqual(newBook);
    expect(pool.query).toHaveBeenCalledTimes(1);
    const [query] = pool.query.mock.calls[0];
    expect(query).toContain("INSERT INTO books");
    expect(query).toContain("RETURNING *");
  });

  test("defaults genre to General when not provided", async () => {
    pool.query.mockResolvedValue({ rows: [{ id: 6 }] });

    await store.create({ title: "Test", author: "Author" });

    const [, params] = pool.query.mock.calls[0];
    expect(params).toContain("General");
  });
});

// ── update ────────────────────────────────────────────────────
describe("update", () => {
  test("updates book fields and returns updated row", async () => {
    const updated = { id: 1, title: "Clean Code", available: false };
    pool.query.mockResolvedValue({ rows: [updated] });

    const result = await store.update(1, { available: false });

    expect(result).toEqual(updated);
    const [query] = pool.query.mock.calls[0];
    expect(query).toContain("UPDATE books");
    expect(query).toContain("RETURNING *");
  });

  test("returns null when book not found", async () => {
    pool.query.mockResolvedValue({ rows: [] });

    const result = await store.update(999, { available: false });

    expect(result).toBeNull();
  });
});

// ── remove ────────────────────────────────────────────────────
describe("remove", () => {
  test("returns true when book deleted", async () => {
    pool.query.mockResolvedValue({ rowCount: 1 });

    const result = await store.remove(1);

    expect(result).toBe(true);
    expect(pool.query).toHaveBeenCalledWith(
      "DELETE FROM books WHERE id = $1 RETURNING id",
      [1]
    );
  });

  test("returns false when book not found", async () => {
    pool.query.mockResolvedValue({ rowCount: 0 });

    const result = await store.remove(999);

    expect(result).toBe(false);
  });
});