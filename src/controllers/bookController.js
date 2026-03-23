const store = require("../data/bookStore");

// GET /api/books
const getAllBooks = async (req, res) => {
  try {
    const { genre, available } = req.query;

    // Convert "true"/"false" string to actual boolean for SQL
    const availableFilter =
      available !== undefined ? available === "true" : undefined;

    const books = await store.getAll({ genre, available: availableFilter });
    res.json({ count: books.length, books });
  } catch (err) {
    console.error("getAllBooks error:", err.message);
    res.status(500).json({ error: "Failed to fetch books" });
  }
};

// GET /api/books/:id
const getBookById = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const book = await store.getById(id);

    if (!book) {
      return res.status(404).json({ error: `Book with id ${id} not found` });
    }
    res.json(book);
  } catch (err) {
    console.error("getBookById error:", err.message);
    res.status(500).json({ error: "Failed to fetch book" });
  }
};

// POST /api/books
const createBook = async (req, res) => {
  try {
    const { title, author, genre, year, available } = req.body;

    if (!title || !author) {
      return res.status(400).json({ error: "title and author are required" });
    }

    const book = await store.create({ title, author, genre, year, available });
    res.status(201).json(book);
  } catch (err) {
    console.error("createBook error:", err.message);
    res.status(500).json({ error: "Failed to create book" });
  }
};

// PUT /api/books/:id
const updateBook = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const updated = await store.update(id, req.body);

    if (!updated) {
      return res.status(404).json({ error: `Book with id ${id} not found` });
    }
    res.json(updated);
  } catch (err) {
    console.error("updateBook error:", err.message);
    res.status(500).json({ error: "Failed to update book" });
  }
};

// DELETE /api/books/:id
const deleteBook = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const deleted = await store.remove(id);

    if (!deleted) {
      return res.status(404).json({ error: `Book with id ${id} not found` });
    }
    res.status(200).json({ message: `Book ${id} deleted successfully` });
  } catch (err) {
    console.error("deleteBook error:", err.message);
    res.status(500).json({ error: "Failed to delete book" });
  }
};

module.exports = { getAllBooks, getBookById, createBook, updateBook, deleteBook };