const express = require("express");
const router = express.Router();
const controller = require("../controllers/bookController");

// GET  /api/books          — list all (supports ?genre=&available= filters)
// POST /api/books          — create a new book
router.route("/").get(controller.getAllBooks).post(controller.createBook);

// GET    /api/books/:id    — get one book
// PUT    /api/books/:id    — update a book
// DELETE /api/books/:id    — delete a book
router
  .route("/:id")
  .get(controller.getBookById)
  .put(controller.updateBook)
  .delete(controller.deleteBook);

module.exports = router;