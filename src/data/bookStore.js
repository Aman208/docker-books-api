const pool = require("../db/pool");

// GET all books — supports optional genre and available filters
const getAll = async ({ genre, available } = {}) => {
  let query = "SELECT * FROM books";
  const params = [];
  const conditions = [];

  if (genre) {
    params.push(genre);
    conditions.push(`LOWER(genre) = LOWER($${params.length})`);
  }

  if (available !== undefined) {
    params.push(available);
    conditions.push(`available = $${params.length}`);
  }

  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }

  query += " ORDER BY id ASC";

  const result = await pool.query(query, params);
  return result.rows;
};

// GET single book by id
const getById = async (id) => {
  const result = await pool.query("SELECT * FROM books WHERE id = $1", [id]);
  return result.rows[0] || null;
};

// INSERT a new book
const create = async ({ title, author, genre, year, available }) => {
  const result = await pool.query(
    `INSERT INTO books (title, author, genre, year, available)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      title,
      author,
      genre || "General",
      year || new Date().getFullYear(),
      available !== undefined ? available : true,
    ]
  );
  return result.rows[0];
};

// UPDATE existing book — only updates provided fields
const update = async (id, fields) => {
  const keys = Object.keys(fields);
  if (keys.length === 0) return getById(id);

  const setClauses = keys.map((key, i) => `${key} = $${i + 1}`).join(", ");
  const values = [...keys.map((k) => fields[k]), id];

  const result = await pool.query(
    `UPDATE books SET ${setClauses} WHERE id = $${values.length} RETURNING *`,
    values
  );
  return result.rows[0] || null;
};

// DELETE a book
const remove = async (id) => {
  const result = await pool.query(
    "DELETE FROM books WHERE id = $1 RETURNING id",
    [id]
  );
  return result.rowCount > 0;
};

module.exports = { getAll, getById, create, update, remove };