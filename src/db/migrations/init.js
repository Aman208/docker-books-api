const pool = require("../pool");

// This runs once on app startup
// Creates the books table if it doesn't already exist
// Safe to run multiple times — IF NOT EXISTS prevents errors
const migrate = async () => {
  const createBooksTable = `
    CREATE TABLE IF NOT EXISTS books (
      id        SERIAL PRIMARY KEY,
      title     VARCHAR(255)  NOT NULL,
      author    VARCHAR(255)  NOT NULL,
      genre     VARCHAR(100)  NOT NULL DEFAULT 'General',
      year      INTEGER       NOT NULL DEFAULT EXTRACT(YEAR FROM NOW()),
      available BOOLEAN       NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
    );
  `;

  // Seed data — only insert if table is empty
  const seedBooks = `
    INSERT INTO books (title, author, genre, year, available)
    SELECT * FROM (VALUES
      ('Clean Code',              'Robert C. Martin', 'Programming', 2008, TRUE),
      ('The Pragmatic Programmer','Andrew Hunt',      'Programming', 1999, TRUE),
      ('Design Patterns',         'Gang of Four',     'Programming', 1994, FALSE),
      ('You Don''t Know JS',      'Kyle Simpson',     'JavaScript',  2015, TRUE)
    ) AS seed(title, author, genre, year, available)
    WHERE NOT EXISTS (SELECT 1 FROM books LIMIT 1);
  `;

  try {
    console.log("Migration started:");
    await pool.query(createBooksTable);
    console.log("Migration complete: books table ready");
    await pool.query(seedBooks);
    console.log("Seed complete: initial books loaded");
  } catch (err) {
    console.error("Migration failed:", err.message);
    throw err;
  }
};

module.exports = migrate;